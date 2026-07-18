// Envoi de SMS : Twilio en production, journal local en mode simulation.

import { config, isSimulation } from "./config";
import { logMessage } from "./store";

export async function sendSms(to: string, body: string): Promise<void> {
  // Toujours journaliser (alimente le dashboard et le simulateur)
  logMessage({ from: config.twilioPhone, to, body, direction: "outbound" });

  if (isSimulation) {
    console.log(`[SIMULATION] SMS → ${to}: ${body}`);
    return;
  }

  const url = `https://api.twilio.com/2010-04-01/Accounts/${config.twilioAccountSid}/Messages.json`;
  const auth = Buffer.from(`${config.twilioAccountSid}:${config.twilioAuthToken}`).toString("base64");

  const res = await fetch(url, {
    method: "POST",
    headers: {
      Authorization: `Basic ${auth}`,
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: new URLSearchParams({ To: to, From: config.twilioPhone, Body: body }),
  });

  if (!res.ok) {
    console.error("Erreur Twilio:", res.status, await res.text());
  }
}
