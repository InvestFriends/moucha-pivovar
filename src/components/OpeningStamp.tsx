"use client";

import { useId } from "react";
import type { HoursRule } from "@/lib/content";
import { stampFontSize, stampPlaceSize, stampTime } from "@/lib/stamp";
import { useOpeningStatus } from "@/lib/use-opening-status";
import { FlyMark } from "./Fly";

/**
 * Stav otevření jako denní poštovní razítko: nahoře stav, na můstku čas, dole místo.
 * Prázdný otisk je na stránce od začátku, takže po oživení nic neposkočí; stav a čas se do něj
 * doplní až v prohlížeči, kde je znám aktuální čas. Kresba je ozdoba, čtečky čtou větu pod ní.
 */
export default function OpeningStamp({ rules, place, className = "" }: { rules: HoursRule[]; place: string; className?: string }) {
  // Znaky, které React do id přidává, v odkazu na cestu vadí.
  const id = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const text = useOpeningStatus(rules)?.text;
  const time = text ? stampTime(text.detail) : "";

  return (
    <div className={`razitko ${className}`} data-stav={text ? (text.open ? "otevreno" : "zavreno") : undefined}>
      <svg viewBox="0 0 200 200" aria-hidden="true" focusable="false">
        <defs>
          <path id={`${id}-nahore`} d="M28 100A72 72 0 0 1 172 100" />
          <path id={`${id}-dole`} d="M15 100A85 85 0 0 0 185 100" />
        </defs>
        <g fill="none" stroke="currentColor">
          <circle cx="100" cy="100" r="96" strokeWidth="3.5" />
          {/* vnitřní kruh přerušený můstkem */}
          <path strokeWidth="1.5" d="M41.3 80A62 62 0 0 1 158.7 80M41.3 120A62 62 0 0 0 158.7 120" />
          <path strokeWidth="1.5" d="M6.1 80H193.9M6.1 120H193.9" />
        </g>
        <FlyMark className="razitko-moucha" x="87" y="43" width="26" height="26" />
        <text className="razitko-misto" fontSize={stampPlaceSize(place)}>
          <textPath href={`#${id}-dole`} startOffset="50%" textAnchor="middle">
            {place}
          </textPath>
        </text>
        {text && (
          <>
            <text className="razitko-stav">
              <textPath href={`#${id}-nahore`} startOffset="50%" textAnchor="middle">
                {text.label}
              </textPath>
            </text>
            <text
              className="razitko-cas"
              x="100"
              y="100"
              textAnchor="middle"
              dominantBaseline="central"
              fontSize={stampFontSize(time)}
            >
              {time}
            </text>
          </>
        )}
      </svg>
      {text && (
        <p className="sr-only">
          <strong>{text.label}</strong>
          {text.detail && <> · {text.detail}</>}
        </p>
      )}
    </div>
  );
}
