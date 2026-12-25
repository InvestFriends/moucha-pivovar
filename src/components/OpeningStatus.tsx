"use client";

import type { HoursRule } from "@/lib/content";
import { describeOpeningStatus, getOpeningStatus } from "@/lib/opening-hours";
import { useNow } from "@/lib/use-now";

/** Řekne, jestli je právě otevřeno. Zobrazí se až v prohlížeči, kde je znám aktuální čas. */
export default function OpeningStatus({ rules, className }: { rules: HoursRule[]; className?: string }) {
  const now = useNow();
  if (!now) return null;
  const status = describeOpeningStatus(getOpeningStatus(rules, now));
  return (
    <p className={className} data-open={status.open}>
      <strong>{status.label}</strong>
      {status.detail && <> · {status.detail}</>}
    </p>
  );
}
