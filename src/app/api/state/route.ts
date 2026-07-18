// État complet du store — utilisé par le dashboard et le simulateur (polling).

import { NextResponse } from "next/server";
import { getDb, resetDb } from "@/lib/store";
import { config, isSimulation } from "@/lib/config";

export const dynamic = "force-dynamic";

export async function GET() {
  return NextResponse.json({
    ...getDb(),
    config: {
      restaurantName: config.restaurantName,
      ownerPhone: config.ownerPhone,
      twilioPhone: config.twilioPhone,
      simulation: isSimulation,
    },
  });
}

export async function DELETE() {
  resetDb();
  return NextResponse.json({ ok: true });
}
