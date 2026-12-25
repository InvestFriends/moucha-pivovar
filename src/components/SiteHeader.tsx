"use client";

import { useEffect, useRef, useState } from "react";
import type { HoursRule } from "@/lib/content";
import { sectionNumber } from "@/lib/numbering";
import { useCurrentSection } from "@/lib/use-current-section";
import Fly from "./Fly";
import OpeningStatus from "./OpeningStatus";

type NavItem = { label: string; href: string };
/** Popisky ovládání: název navigace pro čtečky a text tlačítka, které ji na telefonu otevírá. */
type Labels = { nav: string; menu: string };

type Props = {
  name: string;
  items: NavItem[];
  labels: Labels;
  /** Otevírací doba: s ní menu na telefonu dole ukáže, jestli je právě otevřeno. */
  rules?: HoursRule[];
};

const MENU_ID = "hlavni-menu";

/**
 * Hlavička s navigací, v níž je označený oddíl, který má čtenář před sebou. Na počítači je menu
 * řádek odkazů, na telefonu ho otevírá tlačítko a zabere celou obrazovku pod hlavičkou. Zavře ho
 * výběr odkazu, klávesa Escape, klepnutí mimo i odchod fokusu.
 */
export default function SiteHeader({ name, items, labels, rules }: Props) {
  const [open, setOpen] = useState(false);
  const current = useCurrentSection(items.map((item) => item.href));
  const header = useRef<HTMLElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;

    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setOpen(false);
      toggle.current?.focus();
    };
    const onPointer = (event: PointerEvent) => {
      if (!header.current?.contains(event.target as Node)) setOpen(false);
    };
    // Na široké obrazovce je navigace vidět celá, otevřený stav tam nemá co dělat.
    const wide = typeof window.matchMedia === "function" ? window.matchMedia("(min-width: 48rem)") : null;
    const onWide = () => {
      if (wide?.matches) setOpen(false);
    };

    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onPointer);
    wide?.addEventListener("change", onWide);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onPointer);
      wide?.removeEventListener("change", onWide);
    };
  }, [open]);

  return (
    <header
      ref={header}
      className="hlavicka"
      onBlur={(event) => {
        if (open && event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) setOpen(false);
      }}
    >
      <div className="sazba hlavicka-radek">
        <a href="#" className="znacka" onClick={() => setOpen(false)}>
          <Fly className="moucha-na-papire" />
          <span>{name}</span>
        </a>

        <nav aria-label={labels.nav}>
          <button
            ref={toggle}
            type="button"
            className="menu-tlacitko"
            aria-expanded={open}
            aria-controls={MENU_ID}
            onClick={() => setOpen((value) => !value)}
          >
            {labels.menu}
            <span className="menu-ikona" aria-hidden="true" />
          </button>

          <div id={MENU_ID} className="menu" data-open={open}>
            <ul>
              {items.map((item) => (
                <li key={item.href}>
                  <a
                    href={item.href}
                    aria-current={current === item.href ? "location" : undefined}
                    onClick={() => setOpen(false)}
                  >
                    <span className="menu-cislo" aria-hidden="true">
                      {sectionNumber(items, item.href)}
                    </span>
                    <span className="menu-nazev">{item.label}</span>
                  </a>
                </li>
              ))}
            </ul>
            {rules && (
              <div className="menu-pata">
                <OpeningStatus rules={rules} />
              </div>
            )}
          </div>
        </nav>
      </div>
    </header>
  );
}
