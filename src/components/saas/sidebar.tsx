"use client";

import * as React from "react";
import {
  LayoutDashboard,
  Store,
  CalendarCheck,
  Star,
  CreditCard,
  Settings,
  LifeBuoy,
  UtensilsCrossed,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

const NAV = [
  {
    section: "Pilotage",
    items: [
      { label: "Vue d'ensemble", icon: LayoutDashboard, active: true },
      { label: "Restaurants", icon: Store },
      { label: "Réservations", icon: CalendarCheck },
      { label: "Avis Google", icon: Star },
    ],
  },
  {
    section: "Compte",
    items: [
      { label: "Facturation", icon: CreditCard },
      { label: "Paramètres", icon: Settings },
      { label: "Support", icon: LifeBuoy },
    ],
  },
];

export function Sidebar({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  return (
    <>
      {/* Voile mobile */}
      {open && (
        <div
          className="fixed inset-0 z-40 bg-black/40 lg:hidden"
          onClick={onClose}
          aria-hidden
        />
      )}

      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r border-hairline bg-card transition-transform lg:static lg:translate-x-0",
          open ? "translate-x-0" : "-translate-x-full"
        )}
      >
        {/* Logo */}
        <div className="flex h-14 items-center justify-between border-b border-hairline px-4">
          <div className="flex items-center gap-2">
            <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-primary text-primary-foreground">
              <UtensilsCrossed className="h-4 w-4" />
            </div>
            <span className="text-sm font-semibold tracking-tight">RestoBot</span>
          </div>
          <Button variant="ghost" size="icon" className="lg:hidden" onClick={onClose} aria-label="Fermer le menu">
            <X className="h-4 w-4" />
          </Button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 overflow-y-auto p-3">
          {NAV.map((group) => (
            <div key={group.section} className="mb-4">
              <p className="px-3 pb-1 text-[11px] font-medium uppercase tracking-wider text-faint">
                {group.section}
              </p>
              {group.items.map((item) => (
                <a
                  key={item.label}
                  href="#"
                  className={cn(
                    "flex items-center gap-3 rounded-lg px-3 py-2 text-sm text-muted transition-colors hover:bg-accent hover:text-foreground",
                    item.active && "bg-accent font-medium text-foreground"
                  )}
                >
                  <item.icon className="h-4 w-4" />
                  {item.label}
                </a>
              ))}
            </div>
          ))}
        </nav>

        {/* Carte upgrade */}
        <div className="m-3 rounded-xl border border-hairline bg-background p-4">
          <p className="text-xs font-semibold">Passez en Premium</p>
          <p className="mt-1 text-xs text-muted">
            Bot anti no-show + campagnes SMS illimitées.
          </p>
          <Button size="sm" className="mt-3 w-full">
            Découvrir
          </Button>
        </div>
      </aside>
    </>
  );
}
