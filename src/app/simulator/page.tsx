"use client";

// Simulateur : deux téléphones côte à côte (client + restaurateur)
// pour tester tout le flux sans compte Twilio.
// Les actions passent par les VRAIS webhooks de l'application.

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";

const CUSTOMER_PHONE = "+33612345678";

interface Message {
  id: string;
  from: string;
  to: string;
  body: string;
  direction: "inbound" | "outbound";
  at: string;
}

interface State {
  messages: Message[];
  config: { restaurantName: string; ownerPhone: string; twilioPhone: string };
}

async function postForm(url: string, fields: Record<string, string>) {
  const body = new URLSearchParams(fields);
  await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body,
  });
}

function Phone({
  title,
  subtitle,
  messages,
  self,
  onSend,
  quickReplies,
  children,
}: {
  title: string;
  subtitle: string;
  messages: Message[];
  self: string; // numéro du propriétaire de ce téléphone
  onSend: (text: string) => void;
  quickReplies?: string[];
  children?: React.ReactNode;
}) {
  const [text, setText] = useState("");
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages.length]);

  const send = () => {
    if (!text.trim()) return;
    onSend(text.trim());
    setText("");
  };

  return (
    <div className="bg-slate-900 rounded-[2rem] p-3 w-full max-w-sm shadow-xl">
      <div className="bg-white rounded-[1.5rem] overflow-hidden flex flex-col h-[34rem]">
        <div className="bg-slate-100 px-4 py-3 border-b border-slate-200">
          <p className="font-bold text-slate-900">{title}</p>
          <p className="text-xs text-slate-500">{subtitle}</p>
        </div>

        <div className="flex-1 overflow-y-auto p-3 space-y-2 bg-slate-50">
          {messages.map((m) => {
            const mine = m.from === self;
            return (
              <div key={m.id} className={`flex ${mine ? "justify-end" : "justify-start"}`}>
                <div
                  className={`max-w-[85%] rounded-2xl px-3 py-2 text-sm whitespace-pre-wrap ${
                    mine
                      ? "bg-emerald-500 text-white rounded-br-sm"
                      : "bg-slate-200 text-slate-900 rounded-bl-sm"
                  }`}
                >
                  {m.body}
                </div>
              </div>
            );
          })}
          <div ref={bottomRef} />
        </div>

        {children}

        {quickReplies && quickReplies.length > 0 && (
          <div className="flex gap-2 px-3 pt-2 flex-wrap">
            {quickReplies.map((q) => (
              <button
                key={q}
                onClick={() => onSend(q)}
                className="text-xs bg-slate-200 hover:bg-slate-300 rounded-full px-3 py-1 text-slate-700"
              >
                {q}
              </button>
            ))}
          </div>
        )}

        <div className="flex gap-2 p-3">
          <input
            value={text}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && send()}
            placeholder="Écrire un SMS…"
            className="flex-1 border border-slate-300 rounded-full px-4 py-2 text-sm outline-none focus:border-emerald-500 text-slate-900"
          />
          <button
            onClick={send}
            className="bg-emerald-500 hover:bg-emerald-400 text-white rounded-full px-4 py-2 text-sm font-semibold"
          >
            ➤
          </button>
        </div>
      </div>
    </div>
  );
}

export default function Simulator() {
  const [state, setState] = useState<State | null>(null);
  const [calling, setCalling] = useState(false);

  const refresh = useCallback(() => {
    fetch("/api/state")
      .then((r) => r.json())
      .then(setState)
      .catch(() => {});
  }, []);

  useEffect(() => {
    refresh();
    const t = setInterval(refresh, 1500);
    return () => clearInterval(t);
  }, [refresh]);

  const ownerPhone = state?.config.ownerPhone ?? "";
  const messages = state?.messages ?? [];

  // Fil du client : ses messages + ceux qui lui sont adressés
  const customerThread = messages.filter(
    (m) => (m.from === CUSTOMER_PHONE || m.to === CUSTOMER_PHONE) && m.body !== "📞 Appel manqué"
  );
  // Fil du restaurateur
  const ownerThread = messages.filter((m) => m.from === ownerPhone || m.to === ownerPhone);

  const simulateCall = async () => {
    setCalling(true);
    await postForm("/api/webhooks/missed-call", { From: CUSTOMER_PHONE });
    setTimeout(() => setCalling(false), 1500);
    refresh();
  };

  const customerSend = async (text: string) => {
    await postForm("/api/webhooks/sms", { From: CUSTOMER_PHONE, Body: text });
    refresh();
  };

  const ownerSend = async (text: string) => {
    await postForm("/api/webhooks/sms", { From: ownerPhone, Body: text });
    refresh();
  };

  const reset = async () => {
    await fetch("/api/state", { method: "DELETE" });
    refresh();
  };

  // Simule la fin du repas : déclenche la demande d'avis pour les
  // réservations confirmées (en prod, un cron s'en charge 2h après la table).
  const triggerReviews = async () => {
    await fetch("/api/reviews/trigger", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ force: true }),
    });
    refresh();
  };

  return (
    <div className="min-h-screen bg-slate-100 text-slate-900">
      <header className="bg-slate-900 text-white px-6 py-4 flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold">📱 Simulateur — flux appel manqué</h1>
          <p className="text-slate-400 text-sm">
            1. Le client appelle → 2. SMS auto → 3. Il répond → 4. Le restaurateur reçoit et confirme
          </p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={triggerReviews}
            className="bg-amber-500 hover:bg-amber-400 text-white font-semibold px-4 py-2 rounded-lg text-sm"
          >
            🍰 Fin du repas → demander un avis
          </button>
          <button
            onClick={reset}
            className="bg-slate-700 hover:bg-slate-600 text-white px-4 py-2 rounded-lg text-sm"
          >
            🗑️ Réinitialiser
          </button>
          <Link
            href="/"
            className="bg-emerald-500 hover:bg-emerald-400 text-white font-semibold px-4 py-2 rounded-lg text-sm"
          >
            📊 Dashboard
          </Link>
        </div>
      </header>

      <main className="max-w-5xl mx-auto p-6 flex flex-wrap gap-8 justify-center items-start">
        {/* Téléphone client */}
        <div className="flex flex-col items-center gap-3">
          <Phone
            title="📞 Client"
            subtitle={`${CUSTOMER_PHONE} — appelle le restaurant`}
            messages={customerThread}
            self={CUSTOMER_PHONE}
            onSend={customerSend}
            quickReplies={["Jean Dupont, 4 couverts, 20h30", "Une table pour 2 à 19h, Marie Martin", "5", "2"]}
          >
            <div className="px-3 pt-2">
              <button
                onClick={simulateCall}
                disabled={calling}
                className={`w-full rounded-xl py-2 text-sm font-semibold text-white ${
                  calling ? "bg-rose-400 animate-pulse" : "bg-rose-500 hover:bg-rose-400"
                }`}
              >
                {calling ? "📞 Appel en cours… (non décroché)" : "📞 Appeler le restaurant (appel manqué)"}
              </button>
            </div>
          </Phone>
        </div>

        {/* Téléphone restaurateur */}
        <div className="flex flex-col items-center gap-3">
          <Phone
            title="👨‍🍳 Restaurateur"
            subtitle={`${ownerPhone} — reçoit les demandes`}
            messages={ownerThread}
            self={ownerPhone}
            onSend={ownerSend}
            quickReplies={["OUI", "NON"]}
          />
        </div>
      </main>
    </div>
  );
}
