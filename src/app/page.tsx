"use client";

// Dashboard du restaurateur : réservations en temps réel + journal des SMS.

import { useEffect, useState } from "react";
import Link from "next/link";

interface Reservation {
  id: string;
  phone: string;
  name: string;
  covers: number;
  time: string;
  status: "pending" | "confirmed" | "refused";
  createdAt: string;
}

interface Message {
  id: string;
  from: string;
  to: string;
  body: string;
  direction: "inbound" | "outbound";
  at: string;
}

interface Review {
  id: string;
  reservationId: string;
  phone: string;
  name: string;
  rating?: number;
  feedback?: string;
  state: "awaiting_rating" | "google_sent" | "awaiting_feedback" | "intercepted";
  createdAt: string;
}

interface State {
  reservations: Reservation[];
  messages: Message[];
  reviews: Review[];
  config: { restaurantName: string; simulation: boolean };
}

const STATUS_UI: Record<Reservation["status"], { label: string; cls: string }> = {
  pending: { label: "⏳ En attente", cls: "bg-amber-100 text-amber-800" },
  confirmed: { label: "✅ Confirmée", cls: "bg-emerald-100 text-emerald-800" },
  refused: { label: "❌ Refusée", cls: "bg-rose-100 text-rose-800" },
};

const REVIEW_UI: Record<Review["state"], { label: string; cls: string }> = {
  awaiting_rating: { label: "⏳ Note demandée", cls: "bg-slate-100 text-slate-700" },
  google_sent: { label: "🌟 Envoyé sur Google", cls: "bg-emerald-100 text-emerald-800" },
  awaiting_feedback: { label: "📝 Détail demandé", cls: "bg-amber-100 text-amber-800" },
  intercepted: { label: "🛡️ Intercepté", cls: "bg-rose-100 text-rose-800" },
};

export default function Dashboard() {
  const [state, setState] = useState<State | null>(null);

  useEffect(() => {
    const load = () =>
      fetch("/api/state")
        .then((r) => r.json())
        .then(setState)
        .catch(() => {});
    load();
    const t = setInterval(load, 2000);
    return () => clearInterval(t);
  }, []);

  const reservations = state?.reservations ?? [];
  const messages = state?.messages ?? [];
  const reviews = state?.reviews ?? [];

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <header className="bg-slate-900 text-white px-6 py-4 flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold">
            🍽️ {state?.config.restaurantName ?? "Restaurant"} — Assistant appels manqués
          </h1>
          <p className="text-slate-400 text-sm">
            {state?.config.simulation
              ? "Mode simulation (aucun identifiant Twilio configuré)"
              : "Connecté à Twilio"}
          </p>
        </div>
        <Link
          href="/simulator"
          className="bg-emerald-500 hover:bg-emerald-400 text-white font-semibold px-4 py-2 rounded-lg text-sm"
        >
          📱 Ouvrir le simulateur
        </Link>
      </header>

      <main className="max-w-5xl mx-auto p-6 grid gap-6 md:grid-cols-2">
        {/* Réservations */}
        <section className="bg-white rounded-xl shadow-sm border border-slate-200 p-4">
          <h2 className="font-bold mb-3">Réservations ({reservations.length})</h2>
          {reservations.length === 0 ? (
            <p className="text-slate-500 text-sm">
              Aucune réservation pour l&apos;instant. Testez le flux dans le{" "}
              <Link href="/simulator" className="text-emerald-600 underline">
                simulateur
              </Link>
              .
            </p>
          ) : (
            <ul className="space-y-2">
              {[...reservations].reverse().map((r) => (
                <li
                  key={r.id}
                  className="border border-slate-200 rounded-lg p-3 flex items-center justify-between"
                >
                  <div>
                    <p className="font-semibold">
                      {r.name} · {r.covers} couvert(s) · {r.time}
                    </p>
                    <p className="text-xs text-slate-500">
                      {r.id} · {r.phone} · {new Date(r.createdAt).toLocaleString("fr-FR")}
                    </p>
                  </div>
                  <span
                    className={`text-xs font-semibold px-2 py-1 rounded-full ${STATUS_UI[r.status].cls}`}
                  >
                    {STATUS_UI[r.status].label}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>

        {/* Avis clients */}
        <section className="bg-white rounded-xl shadow-sm border border-slate-200 p-4">
          <h2 className="font-bold mb-3">🌟 Avis clients ({reviews.length})</h2>
          {reviews.length === 0 ? (
            <p className="text-slate-500 text-sm">
              Aucune demande d&apos;avis envoyée. Après un repas (réservation confirmée),
              le bot demande une note : 4-5 → lien Google, 1-3 → intercepté en privé.
            </p>
          ) : (
            <ul className="space-y-2">
              {[...reviews].reverse().map((r) => (
                <li key={r.id} className="border border-slate-200 rounded-lg p-3">
                  <div className="flex items-center justify-between">
                    <p className="font-semibold">
                      {r.name}
                      {r.rating != null && (
                        <span className="ml-2 text-amber-500">
                          {"★".repeat(r.rating)}
                          <span className="text-slate-300">{"★".repeat(5 - r.rating)}</span>
                        </span>
                      )}
                    </p>
                    <span
                      className={`text-xs font-semibold px-2 py-1 rounded-full ${REVIEW_UI[r.state].cls}`}
                    >
                      {REVIEW_UI[r.state].label}
                    </span>
                  </div>
                  {r.feedback && (
                    <p className="text-sm text-rose-700 mt-1 italic">« {r.feedback} »</p>
                  )}
                  <p className="text-xs text-slate-500 mt-1">
                    {r.id} · {r.reservationId} · {r.phone}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </section>

        {/* Journal SMS */}
        <section className="bg-white rounded-xl shadow-sm border border-slate-200 p-4">
          <h2 className="font-bold mb-3">Journal des SMS ({messages.length})</h2>
          {messages.length === 0 ? (
            <p className="text-slate-500 text-sm">Aucun message pour l&apos;instant.</p>
          ) : (
            <ul className="space-y-2 max-h-[32rem] overflow-y-auto text-sm">
              {[...messages].reverse().map((m) => (
                <li key={m.id} className="border-b border-slate-100 pb-2">
                  <p className="text-xs text-slate-500">
                    {m.direction === "inbound" ? "📥" : "📤"} {m.from} → {m.to} ·{" "}
                    {new Date(m.at).toLocaleTimeString("fr-FR")}
                  </p>
                  <p className="whitespace-pre-wrap">{m.body}</p>
                </li>
              ))}
            </ul>
          )}
        </section>
      </main>
    </div>
  );
}
