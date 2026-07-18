"use client";

// Graphiques Recharts — couleurs via CSS variables (palette validée
// light/dark, ΔE CVD > 12), traits fins, grille discrète, tooltip au survol.

import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { activity, mrr } from "./data";

const axisStyle = { fontSize: 11, fill: "var(--faint)" };

function ChartTooltip({
  active,
  payload,
  label,
  unit = "",
}: {
  active?: boolean;
  payload?: { name: string; value: number; color?: string }[];
  label?: string;
  unit?: string;
}) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-lg border border-hairline bg-card px-3 py-2 shadow-lg">
      <p className="text-xs font-medium">{label}</p>
      {payload.map((p) => (
        <p key={p.name} className="flex items-center gap-1.5 text-xs text-muted">
          <span className="h-2 w-2 rounded-full" style={{ background: p.color }} />
          {p.name} : <span className="font-medium text-foreground">{p.value.toLocaleString("fr-FR")}{unit}</span>
        </p>
      ))}
    </div>
  );
}

export function ActivityChart() {
  const last = activity[activity.length - 1];
  return (
    <Card>
      <CardHeader>
        <CardTitle>Activité des bots</CardTitle>
        <CardDescription>
          Réservations récupérées et avis collectés, 8 derniers mois
        </CardDescription>
      </CardHeader>
      <CardContent className="h-64">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={activity} margin={{ top: 10, right: 12, left: -18, bottom: 0 }}>
            <defs>
              <linearGradient id="gradResa" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="var(--chart-1)" stopOpacity={0.25} />
                <stop offset="100%" stopColor="var(--chart-1)" stopOpacity={0} />
              </linearGradient>
              <linearGradient id="gradAvis" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="var(--chart-2)" stopOpacity={0.25} />
                <stop offset="100%" stopColor="var(--chart-2)" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid stroke="var(--grid)" strokeWidth={1} vertical={false} />
            <XAxis dataKey="month" tick={axisStyle} tickLine={false} axisLine={{ stroke: "var(--grid)" }} />
            <YAxis tick={axisStyle} tickLine={false} axisLine={false} />
            <Tooltip content={<ChartTooltip />} cursor={{ stroke: "var(--faint)", strokeWidth: 1 }} />
            <Area
              type="monotone"
              dataKey="reservations"
              name="Réservations"
              stroke="var(--chart-1)"
              strokeWidth={2}
              fill="url(#gradResa)"
              dot={false}
              activeDot={{ r: 4 }}
            />
            <Area
              type="monotone"
              dataKey="avis"
              name="Avis collectés"
              stroke="var(--chart-2)"
              strokeWidth={2}
              fill="url(#gradAvis)"
              dot={false}
              activeDot={{ r: 4 }}
            />
          </AreaChart>
        </ResponsiveContainer>
      </CardContent>
      {/* Légende + labels directs (relief exigé par la palette en mode clair) */}
      <div className="flex items-center gap-4 px-5 pb-4 text-xs text-muted">
        <span className="flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full" style={{ background: "var(--chart-1)" }} />
          Réservations · <span className="font-medium text-foreground">{last.reservations.toLocaleString("fr-FR")}</span>
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full" style={{ background: "var(--chart-2)" }} />
          Avis collectés · <span className="font-medium text-foreground">{last.avis}</span>
        </span>
      </div>
    </Card>
  );
}

export function MrrChart() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Revenu mensuel récurrent</CardTitle>
        <CardDescription>MRR en euros, 8 derniers mois</CardDescription>
      </CardHeader>
      <CardContent className="h-64">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={mrr} margin={{ top: 10, right: 12, left: -10, bottom: 0 }}>
            <CartesianGrid stroke="var(--grid)" strokeWidth={1} vertical={false} />
            <XAxis dataKey="month" tick={axisStyle} tickLine={false} axisLine={{ stroke: "var(--grid)" }} />
            <YAxis tick={axisStyle} tickLine={false} axisLine={false} />
            <Tooltip content={<ChartTooltip unit=" €" />} cursor={{ fill: "var(--accent)" }} />
            <Bar
              dataKey="value"
              name="MRR"
              fill="var(--chart-1)"
              radius={[4, 4, 0, 0]}
              maxBarSize={28}
            />
          </BarChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}
