// Déclenche les demandes d'avis post-repas.
// - En production : appelé par un cron (ex. Vercel Cron toutes les 30 min) —
//   envoie pour les réservations confirmées dont l'heure + 2h est passée.
// - En démo/simulateur : POST { force: true } envoie immédiatement pour
//   toutes les réservations confirmées en attente.

import { NextRequest, NextResponse } from "next/server";
import { sendSms } from "@/lib/sms";
import { config } from "@/lib/config";
import {
  confirmedReservationsAwaitingReview,
  markReviewRequested,
  addReview,
  getConversation,
  upsertConversation,
} from "@/lib/store";
import { Reservation } from "@/lib/types";

export const dynamic = "force-dynamic";

const MEAL_DURATION_MS = 2 * 60 * 60 * 1000; // repas terminé ~2h après l'heure de la table

function mealEnded(r: Reservation): boolean {
  const m = r.time.match(/(\d{1,2})h(\d{2})?/);
  if (!m) return true;
  const mealTime = new Date(r.createdAt);
  mealTime.setHours(parseInt(m[1], 10), parseInt(m[2] ?? "0", 10), 0, 0);
  return Date.now() >= mealTime.getTime() + MEAL_DURATION_MS;
}

export async function POST(req: NextRequest) {
  const { force } = await req.json().catch(() => ({ force: false }));

  const due = confirmedReservationsAwaitingReview().filter((r) => force || mealEnded(r));
  const sent: string[] = [];

  for (const r of due) {
    markReviewRequested(r.id);
    addReview({ reservationId: r.id, phone: r.phone, name: r.name });

    const conv = getConversation(r.phone);
    upsertConversation({
      ...(conv ?? { phone: r.phone, updatedAt: new Date().toISOString() }),
      state: "AWAITING_RATING",
    });

    await sendSms(
      r.phone,
      `${r.name.split(" ")[0]}, merci de votre visite au ${config.restaurantName} ! 😊 ` +
        `Comment s'est passé votre repas ? Répondez avec une note de 1 à 5.`
    );
    sent.push(r.id);
  }

  return NextResponse.json({ sent });
}
