import { ArrowDownRight, ArrowUpRight } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { kpis } from "./data";

export function StatCards() {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {kpis.map((kpi) => (
        <Card key={kpi.label}>
          <CardContent className="p-5">
            <p className="text-xs font-medium text-muted">{kpi.label}</p>
            <div className="mt-2 flex items-end justify-between gap-2">
              <p className="text-2xl font-semibold tracking-tight">{kpi.value}</p>
              <span
                className={cn(
                  "flex items-center gap-0.5 text-xs font-medium",
                  kpi.up ? "text-good-text" : "text-critical"
                )}
              >
                {kpi.up ? (
                  <ArrowUpRight className="h-3.5 w-3.5" />
                ) : (
                  <ArrowDownRight className="h-3.5 w-3.5" />
                )}
                {kpi.delta}
              </span>
            </div>
            <p className="mt-1 text-[11px] text-faint">vs mois précédent</p>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
