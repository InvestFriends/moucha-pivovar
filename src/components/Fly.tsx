const LEGS = "M27 22 17 17 15 7M37 22l10-5 2-10M24 26 11 22l-7 4M40 26l13-4 7 4M25 35 9 37l-6 8M39 35l16 2 6 8";
const WINGS =
  "M27.5 27C16 30 6 42 7 55c.3 4 4 6 8 4 9-4.5 14-15 14.5-28zM36.5 27C48 30 58 42 57 55c-.3 4-4 6-8 4-9-4.5-14-15-14.5-28z";
const BODY = "M32 19a8 8 0 0 1 8 8v19a8 8 0 0 1-16 0V27a8 8 0 0 1 8-8zM32 8a6.5 6.5 0 1 1 0 13 6.5 6.5 0 0 1 0-13z";
const EYES = "M25.5 7.5a5 5 0 1 1 0 10 5 5 0 0 1 0-10zM38.5 7.5a5 5 0 1 1 0 10 5 5 0 0 1 0-10z";

/**
 * Značka pivovaru: moucha shora, složená z plných ploch jako sítotisk ve třech barvách.
 * Barvy řídí proměnné --telo, --kridla a --oci (třída .moucha a její obměny v globals.css).
 * Je vždy jen ozdoba; kde slouží jako logo, stojí vedle ní název.
 */
export default function Fly({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 64 64"
      className={className ? `moucha ${className}` : "moucha"}
      aria-hidden="true"
      focusable="false"
    >
      <path className="moucha-nohy" fill="none" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round" d={LEGS} />
      <path className="moucha-kridla" d={WINGS} />
      <path className="moucha-telo" d={BODY} />
      <path className="moucha-oci" d={EYES} />
    </svg>
  );
}
