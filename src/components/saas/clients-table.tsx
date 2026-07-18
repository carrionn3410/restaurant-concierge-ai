"use client";

import * as React from "react";
import { AlertTriangle, CheckCircle2, Clock, Search, Star } from "lucide-react";
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { clients, type ClientStatus } from "./data";

// Statut : toujours icône + libellé (jamais la couleur seule)
const STATUS: Record<ClientStatus, { icon: typeof CheckCircle2; variant: "success" | "warning" | "destructive" }> = {
  actif: { icon: CheckCircle2, variant: "success" },
  essai: { icon: Clock, variant: "warning" },
  "à risque": { icon: AlertTriangle, variant: "destructive" },
};

export function ClientsTable() {
  const [query, setQuery] = React.useState("");

  const filtered = clients.filter(
    (c) =>
      c.name.toLowerCase().includes(query.toLowerCase()) ||
      c.city.toLowerCase().includes(query.toLowerCase())
  );

  return (
    <Card>
      <CardHeader className="flex-row items-center justify-between gap-4 space-y-0">
        <div>
          <CardTitle>Restaurants clients</CardTitle>
          <CardDescription>{filtered.length} établissements</CardDescription>
        </div>
        <div className="relative w-56 max-w-full">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-faint" />
          <Input
            placeholder="Filtrer…"
            className="h-8 pl-9 text-xs"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
      </CardHeader>
      <div className="px-2 pb-2">
        <Table>
          <TableHeader>
            <TableRow className="hover:bg-transparent">
              <TableHead>Restaurant</TableHead>
              <TableHead>Offre</TableHead>
              <TableHead>Statut</TableHead>
              <TableHead className="text-right">MRR</TableHead>
              <TableHead className="text-right">Résa / mois</TableHead>
              <TableHead className="text-right">Note Google</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filtered.map((c) => {
              const status = STATUS[c.status];
              return (
                <TableRow key={c.name}>
                  <TableCell>
                    <p className="font-medium">{c.name}</p>
                    <p className="text-xs text-faint">{c.city}</p>
                  </TableCell>
                  <TableCell>
                    <Badge variant={c.plan === "Premium" ? "default" : "outline"}>{c.plan}</Badge>
                  </TableCell>
                  <TableCell>
                    <Badge variant={status.variant}>
                      <status.icon className="h-3 w-3" />
                      {c.status}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right tabular-nums">
                    {c.mrr > 0 ? `${c.mrr} €` : "—"}
                  </TableCell>
                  <TableCell className="text-right tabular-nums">{c.reservations}</TableCell>
                  <TableCell className="text-right">
                    <span className="inline-flex items-center gap-1 tabular-nums">
                      <Star className="h-3.5 w-3.5 fill-warning text-warning" />
                      {c.rating.toLocaleString("fr-FR")}
                    </span>
                  </TableCell>
                </TableRow>
              );
            })}
            {filtered.length === 0 && (
              <TableRow className="hover:bg-transparent">
                <TableCell colSpan={6} className="py-8 text-center text-sm text-faint">
                  Aucun restaurant ne correspond à « {query} »
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
    </Card>
  );
}
