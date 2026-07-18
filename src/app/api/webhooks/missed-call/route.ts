// Webhook Twilio "voix" : appelé quand quelqu'un téléphone au restaurant.
// On répond un message vocal court, on raccroche, et on envoie
// immédiatement le SMS d'accueil au client.
// Côté Twilio : configurer ce endpoint comme "A call comes in" webhook.

import { NextRequest, NextResponse } from "next/server";
import { sendSms } from "@/lib/sms";
import { upsertConversation, logMessage } from "@/lib/store";
import { config } from "@/lib/config";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  const form = await req.formData().catch(() => null);
  const from = (form?.get("From") as string) ?? "";

  if (!from) {
    return NextResponse.json({ error: "Paramètre 'From' manquant" }, { status: 400 });
  }

  // Journaliser l'appel manqué
  logMessage({
    from,
    to: config.twilioPhone,
    body: "📞 Appel manqué",
    direction: "inbound",
  });

  // Ouvrir la conversation et envoyer le SMS d'accueil
  upsertConversation({
    phone: from,
    state: "AWAITING_DETAILS",
    updatedAt: new Date().toISOString(),
  });

  await sendSms(
    from,
    `Désolé, nous sommes en plein service au ${config.restaurantName} 🙏 ` +
      `Que désirez-vous ? Une table ? ` +
      `Répondez avec : nom, prénom, nombre de couverts et heure souhaitée.`
  );

  // Réponse TwiML : message vocal puis raccrochage
  const twiml =
    `<?xml version="1.0" encoding="UTF-8"?>` +
    `<Response>` +
    `<Say language="fr-FR" voice="alice">` +
    `Bonjour, nous sommes en plein service. Vous allez recevoir un SMS pour votre réservation. À très vite !` +
    `</Say>` +
    `<Hangup/>` +
    `</Response>`;

  return new NextResponse(twiml, { headers: { "Content-Type": "text/xml" } });
}
