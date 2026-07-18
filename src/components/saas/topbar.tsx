"use client";

import { Bell, LogOut, Menu, Search, Settings, User } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Avatar } from "@/components/ui/avatar";
import { Dropdown, DropdownItem, DropdownSeparator } from "@/components/ui/dropdown";
import { ThemeToggle } from "./theme-toggle";
import { notifications } from "./data";
import { cn } from "@/lib/utils";

export function Topbar({ onMenuClick }: { onMenuClick: () => void }) {
  const unread = notifications.filter((n) => n.unread).length;

  return (
    <header className="sticky top-0 z-30 flex h-14 items-center gap-3 border-b border-hairline bg-background/80 px-4 backdrop-blur">
      <Button variant="ghost" size="icon" className="lg:hidden" onClick={onMenuClick} aria-label="Ouvrir le menu">
        <Menu className="h-4 w-4" />
      </Button>

      {/* Recherche */}
      <div className="relative hidden w-72 sm:block">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-faint" />
        <Input placeholder="Rechercher un restaurant…" className="pl-9" />
      </div>

      <div className="ml-auto flex items-center gap-1">
        <ThemeToggle />

        {/* Notifications */}
        <Dropdown
          trigger={
            <Button variant="ghost" size="icon" aria-label="Notifications" className="relative">
              <Bell className="h-4 w-4" />
              {unread > 0 && (
                <span className="absolute right-1.5 top-1.5 flex h-2 w-2 rounded-full bg-critical" />
              )}
            </Button>
          }
          width="w-80"
        >
          <div className="flex items-center justify-between px-3 py-2">
            <p className="text-sm font-semibold">Notifications</p>
            <span className="text-xs text-faint">{unread} non lues</span>
          </div>
          <DropdownSeparator />
          <div className="max-h-80 overflow-y-auto">
            {notifications.map((n) => (
              <DropdownItem key={n.id} className="items-start">
                <span
                  className={cn(
                    "mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full",
                    n.unread ? "bg-primary" : "bg-transparent"
                  )}
                />
                <div className="min-w-0">
                  <p className="text-sm font-medium">{n.title}</p>
                  <p className="truncate text-xs text-muted">{n.detail}</p>
                  <p className="mt-0.5 text-[11px] text-faint">{n.time}</p>
                </div>
              </DropdownItem>
            ))}
          </div>
        </Dropdown>

        {/* Profil utilisateur */}
        <Dropdown
          trigger={
            <button className="ml-1 flex items-center gap-2 rounded-lg p-1 hover:bg-accent" aria-label="Profil">
              <Avatar name="Kevin Chapon" />
            </button>
          }
          width="w-56"
        >
          <div className="px-3 py-2">
            <p className="text-sm font-semibold">Kevin Chapon</p>
            <p className="text-xs text-muted">kevin@restobot.fr</p>
          </div>
          <DropdownSeparator />
          <DropdownItem>
            <User className="h-4 w-4 text-faint" /> Mon profil
          </DropdownItem>
          <DropdownItem>
            <Settings className="h-4 w-4 text-faint" /> Préférences
          </DropdownItem>
          <DropdownSeparator />
          <DropdownItem className="text-critical">
            <LogOut className="h-4 w-4" /> Déconnexion
          </DropdownItem>
        </Dropdown>
      </div>
    </header>
  );
}
