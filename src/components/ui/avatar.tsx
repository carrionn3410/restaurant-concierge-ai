import * as React from "react";
import { cn } from "@/lib/utils";

// Avatar à initiales — pas d'image externe, premium et léger.
function Avatar({
  name,
  className,
}: {
  name: string;
  className?: string;
}) {
  const initials = name
    .split(" ")
    .map((w) => w[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
  return (
    <div
      className={cn(
        "flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary/15 text-xs font-semibold text-primary",
        className
      )}
      aria-label={name}
    >
      {initials}
    </div>
  );
}

export { Avatar };
