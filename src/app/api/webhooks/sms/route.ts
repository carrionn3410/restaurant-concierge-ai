// Webhook Twilio "SMS entrant" : reçoit les réponses des clients
// ET les OUI/NON du restaurateur (même numéro Twilio).
// Côté Twilio : configurer ce endpoint comme "A message comes in" webhook.

import { NextRequest, NextResponse } from "next/server";
import { sendSms } from "@/lib/sms";
import { config } from "@/lib/config";
import { parseReservationSms, missingFields } from "@/lib/parser";
import {
  getConversation,
  upsertConversation,
  addReservation,
  updateReservationStatus,
  latestPendingReservation,
  findReservation,
  reviewByPhone,
  updateReview,
  logMessage,
} from "@/lib/store";

export const dynamic = "force-dynamic";

const ok = () =>
  new NextResponse(`<?xml version="1.0" encoding="UTF-8"?><Response/>`, {
    headers: { "Content-Type": "text/xml" },
  });

export async function POST(req: NextRequest) {
  const form = await req.formData().catch(() => null);
  const from = (form?.get("From") as string) ?? "";
  const body = ((form?.get("Body") as string) ?? "").trim();

  if (!from || !body) {
    return NextResponse.json({ error: "Paramètres 'From'/'Body' manquants" }, { status: 400 });
  }

  logMessage({ from, to: config.twilioPhone, body, direction: "inbound" });

  // ── SMS du restaurateur : OUI / NON (avec ID de réservation optionnel) ──
  if (from === config.ownerPhone) {
    await handleOwnerReply(body);
    return ok();
  }

  // ── SMS d'un client ──
  await handleCustomerReply(from, body);
  return ok();
}

async function handleOwnerReply(body: string) {
  const match = body.match(/^\s*(oui|non)\s*(R\d+)?/i);
  if (!match) {
    await sendSms(
      config.ownerPhone,
      `Je n'ai pas compris. Répondez "OUI R001" ou "NON R001" (l'ID est optionnel : sans ID, la dernière demande en attente est traitée).`
    );
    return;
  }

  const decision = match[1].toLowerCase() === "oui" ? "confirmed" : "refused";
  const reservation = match[2] ? findReservation(match[2]) : latestPendingReservation();

  if (!reservation) {
    await sendSms(config.ownerPhone, `Aucune réservation en attente trouvée.`);
    return;
  }
  if (reservation.status !== "pending") {
    await sendSms(config.ownerPhone, `La réservation ${reservation.id} a déjà été traitée (${reservation.status === "confirmed" ? "confirmée" : "refusée"}).`);
    return;
  }

  updateReservationStatus(reservation.id, decision);

  const conv = getConversation(reservation.phone);
  if (conv) upsertConversation({ ...conv, state: "CLOSED" });

  if (decision === "confirmed") {
    await sendSms(
      reservation.phone,
      `✅ C'est confirmé ! Votre table pour ${reservation.covers} personne(s) à ${reservation.time} au nom de ${reservation.name} vous attend au ${config.restaurantName}. À très vite !`
    );
    await sendSms(config.ownerPhone, `✅ Réservation ${reservation.id} confirmée. Le client a été prévenu.`);
  } else {
    await sendSms(
      reservation.phone,
      `😔 Malheureusement nous sommes complets pour ${reservation.time}. N'hésitez pas à nous proposer un autre créneau en répondant à ce SMS.`
    );
    await sendSms(config.ownerPhone, `❌ Réservation ${reservation.id} refusée. Le client a été prévenu.`);
    // Réouvrir la conversation pour permettre un autre créneau
    const c = getConversation(reservation.phone);
    if (c) upsertConversation({ ...c, state: "AWAITING_DETAILS", time: undefined, reservationId: undefined });
  }
}

async function handleReviewReply(from: string, body: string, state: "AWAITING_RATING" | "AWAITING_FEEDBACK") {
  const review = reviewByPhone(from);
  const conv = getConversation(from);
  if (!review || !conv) return;

  if (state === "AWAITING_RATING") {
    const ratingMatch = body.match(/[1-5]/);
    if (!ratingMatch) {
      await sendSms(from, `Répondez simplement avec une note de 1 à 5 🙂`);
      return;
    }
    const rating = parseInt(ratingMatch[0], 10);

    if (rating >= 4) {
      // Client content → on l'envoie sur Google
      updateReview(review.id, { rating, state: "google_sent" });
      upsertConversation({ ...conv, state: "CLOSED" });
      await sendSms(
        from,
        `Merci beaucoup ! 🙏 Ça nous aiderait énormément si vous laissiez un petit avis ici : ${config.googleReviewLink} — à très bientôt au ${config.restaurantName} !`
      );
    } else {
      // Client mécontent → on intercepte AVANT l'avis public
      updateReview(review.id, { rating, state: "awaiting_feedback" });
      upsertConversation({ ...conv, state: "AWAITING_FEEDBACK" });
      await sendSms(
        from,
        `Nous sommes sincèrement désolés 😔 Pouvez-vous nous dire ce qui n'a pas été ? Le patron vous lira personnellement.`
      );
    }
    return;
  }

  // AWAITING_FEEDBACK : on capte le détail et on alerte le restaurateur
  updateReview(review.id, { feedback: body, state: "intercepted" });
  upsertConversation({ ...conv, state: "CLOSED" });

  await sendSms(
    from,
    `Merci pour votre franchise, votre message a été transmis directement au patron. Nous ferons mieux la prochaine fois 🙏`
  );
  await sendSms(
    config.ownerPhone,
    `⚠️ Avis négatif intercepté (${review.id})\n` +
      `Client : ${review.name}\n` +
      `Note : ${review.rating}/5\n` +
      `Problème : « ${body} »\n` +
      `Tél : ${from}\n` +
      `👉 Rappelez-le pour rattraper le coup avant qu'il ne poste sur Google.`
  );
}

async function handleCustomerReply(from: string, body: string) {
  let conv = getConversation(from);

  // ── Flux avis post-repas ──
  if (conv?.state === "AWAITING_RATING" || conv?.state === "AWAITING_FEEDBACK") {
    await handleReviewReply(from, body, conv.state);
    return;
  }

  // Client inconnu qui écrit spontanément : on ouvre une conversation
  if (!conv || conv.state === "CLOSED") {
    conv = { phone: from, state: "AWAITING_DETAILS", updatedAt: new Date().toISOString() };
  }

  if (conv.state === "AWAITING_OWNER") {
    await sendSms(
      from,
      `Votre demande est en cours de validation par le restaurant, vous recevrez une réponse très vite 🙂`
    );
    return;
  }

  // Fusionner les nouveaux détails avec ceux déjà connus
  const parsed = parseReservationSms(body);
  const details = {
    name: parsed.name ?? conv.name,
    covers: parsed.covers ?? conv.covers,
    time: parsed.time ?? conv.time,
  };

  const missing = missingFields(details);

  if (missing.length > 0) {
    upsertConversation({ ...conv, ...details });
    await sendSms(
      from,
      `Presque ! Il me manque encore : ${missing.join(", ")}. ` +
        `Exemple : "Jean Dupont, 4 couverts, 20h30"`
    );
    return;
  }

  // Détails complets → créer la réservation et notifier le restaurateur
  const reservation = addReservation({
    phone: from,
    name: details.name!,
    covers: details.covers!,
    time: details.time!,
  });

  upsertConversation({
    ...conv,
    ...details,
    state: "AWAITING_OWNER",
    reservationId: reservation.id,
  });

  await sendSms(
    from,
    `Merci ${details.name} ! Je transmets votre demande de table pour ${details.covers} personne(s) à ${details.time} au restaurant. Vous recevrez une confirmation très vite 🤞`
  );

  await sendSms(
    config.ownerPhone,
    `🍽️ Nouvelle demande ${reservation.id}\n` +
      `Nom : ${details.name}\n` +
      `Couverts : ${details.covers}\n` +
      `Heure : ${details.time}\n` +
      `Tél : ${from}\n` +
      `Répondez OUI ${reservation.id} ou NON ${reservation.id}`
  );
}
