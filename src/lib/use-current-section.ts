"use client";

import { useEffect, useState } from "react";

/**
 * Poslední z oddílů (v pořadí, v jakém jdou na stránce za sebou), který je právě vidět.
 * Když už je u horního okraje okna další oddíl, předchozí přestává být aktuální.
 */
export function lastVisible(order: string[], visible: ReadonlySet<string>): string | null {
  for (let index = order.length - 1; index >= 0; index -= 1) {
    if (visible.has(order[index])) return order[index];
  }
  return null;
}

/**
 * Oddíl, který má čtenář právě před sebou: vrací odkaz z navigace („#piva“), nebo null, když je
 * nahoře v úvodu či jinde mimo oddíly. Sleduje se horní třetina okna, takže oddíl začne platit
 * ve chvíli, kdy jeho nadpis vyjede pod záhlaví. Jen ozdoba navigace: bez JavaScriptu nic nechybí.
 */
export function useCurrentSection(hrefs: string[]): string | null {
  const [current, setCurrent] = useState<string | null>(null);
  // Seznam odkazů jako řetězec, aby se sledování nezakládalo znovu při každém vykreslení.
  const key = hrefs.join(" ");

  useEffect(() => {
    if (typeof IntersectionObserver !== "function") return;

    const order = key.split(" ");
    const visible = new Set<string>();
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const href = `#${entry.target.id}`;
          if (entry.isIntersecting) visible.add(href);
          else visible.delete(href);
        }
        setCurrent(lastVisible(order, visible));
      },
      { rootMargin: "0px 0px -67% 0px" },
    );

    for (const href of order) {
      const section = document.getElementById(href.slice(1));
      if (section) observer.observe(section);
    }
    return () => observer.disconnect();
  }, [key]);

  return current;
}
