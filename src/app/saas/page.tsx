"use client";

// Dashboard SaaS "RestoBot" — vue d'ensemble du business de bots restaurants.
// Style minimaliste premium (Linear / Raycast / Stripe), responsive, dark mode.

import * as React from "react";
import { Sidebar } from "@/components/saas/sidebar";
import { Topbar } from "@/components/saas/topbar";
import { StatCards } from "@/components/saas/stat-cards";
import { ActivityChart, MrrChart } from "@/components/saas/charts";
import { ClientsTable } from "@/components/saas/clients-table";

export default function SaasDashboard() {
  const [sidebarOpen, setSidebarOpen] = React.useState(false);

  return (
    <div className="flex min-h-screen bg-background text-foreground">
      <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <div className="flex min-w-0 flex-1 flex-col">
        <Topbar onMenuClick={() => setSidebarOpen(true)} />

        <main className="mx-auto w-full max-w-6xl flex-1 space-y-6 p-4 sm:p-6">
          {/* En-tête */}
          <div>
            <h1 className="text-xl font-semibold tracking-tight">Vue d&apos;ensemble</h1>
            <p className="text-sm text-muted">
              Votre flotte de bots, samedi 18 juillet 2026
            </p>
          </div>

          {/* Cartes statistiques */}
          <StatCards />

          {/* Graphiques */}
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            <ActivityChart />
            <MrrChart />
          </div>

          {/* Tableau des données */}
          <ClientsTable />
        </main>
      </div>
    </div>
  );
}
