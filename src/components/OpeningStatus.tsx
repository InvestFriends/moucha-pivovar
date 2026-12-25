"use client";

import type { HoursRule } from "@/lib/content";
import { useOpeningStatus } from "@/lib/use-opening-status";

type Props = {
  rules: HoursRule[];
  /** Kam má stav odkazovat (na otevírací dobu). Bez něj je to obyčejný odstavec. */
  href?: string;
};

/**
 * Řekne, jestli je právě otevřeno: „Otevřeno · do 22:00“. Zobrazí se až v prohlížeči, kde je
 * znám aktuální čas; místo pro něj proto musí vyhradit rodič, ať stránka neposkočí.
 */
export default function OpeningStatus({ rules, href }: Props) {
  const opening = useOpeningStatus(rules);
  if (!opening) return null;
  const { open, label, detail } = opening.text;
  const text = (
    <>
      <span className="stav-znak" aria-hidden="true" />
      <strong>{label}</strong>
      {detail && <> · {detail}</>}
    </>
  );
  return (
    <p className="stav" data-open={open}>
      {href ? <a href={href}>{text}</a> : text}
    </p>
  );
}
