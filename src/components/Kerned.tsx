import { Fragment } from "react";
import { CARON_GAP } from "@/lib/caron";

/**
 * Text titulku se staženou mezerou za ď a ť (viz src/lib/caron.ts). Obsah textu se nemění.
 * Kde se titulek sází na šířku sloupce, počítá se stejným stažením i fitLine s volbou `carons`.
 */
export default function Kerned({ children }: { children: string }) {
  const parts = children.split(CARON_GAP);
  if (parts.length === 1) return children;
  return parts.map((part, index) =>
    index % 2 === 1 ? (
      <span key={index} className="hacek">
        {part}
      </span>
    ) : (
      <Fragment key={index}>{part}</Fragment>
    ),
  );
}
