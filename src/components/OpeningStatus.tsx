"use client";

import type { HoursRule } from "@/lib/content";
import { useOpeningStatus } from "@/lib/use-opening-status";

/**
 * Řádek se stavem „Otevřeno · do 22:00“. Zobrazí se až v prohlížeči, kde je znám aktuální čas;
 * místo mu drží obal, aby stránka neposkočila.
 */
export default function OpeningStatus({ rules, className = "" }: { rules: HoursRule[]; className?: string }) {
  const opening = useOpeningStatus(rules);
  return (
    <div className={`stav ${className}`}>
      {opening && (
        <p data-open={opening.text.open}>
          <span className="stav-znacka" aria-hidden="true" />
          <strong>{opening.text.label}</strong>
          {opening.text.detail && <> · {opening.text.detail}</>}
        </p>
      )}
    </div>
  );
}
