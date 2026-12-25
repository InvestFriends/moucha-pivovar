import { useId, type SVGProps } from "react";

// Značka pivovaru: moucha domácí shora, kreslená jako dvoubarevný linoryt.
// Tělo se tiskne barvou písma (currentColor), oči přímou barvou. Barvy jdou změnit proměnnými
// --moucha-oko (oči) a --moucha-papir (podklad, kterým jsou „vyryté“ linky a vyplněná křídla).

const PAPER = "var(--moucha-papir, var(--color-papir))";
const EYE = "var(--moucha-oko, var(--color-rumelka))";

const ABDOMEN =
  "M50 50C42.4 50 38.6 56.6 38.6 64.6C38.6 74.6 42.4 83 46.4 86.2C48.6 87.9 51.4 87.9 53.6 86.2C57.6 83 61.4 74.6 61.4 64.6C61.4 56.6 57.6 50 50 50Z";
const WINGS =
  "M43.5 34C36 38.5 22.5 58.5 17.6 77C15.4 85.5 18.4 92.6 25 91.6C33.4 90.2 43.4 72.5 47.2 52.5C48.4 45.5 47.2 38.8 43.5 34Z" +
  "M56.5 34C64 38.5 77.5 58.5 82.4 77C84.6 85.5 81.6 92.6 75 91.6C66.6 90.2 56.6 72.5 52.8 52.5C51.6 45.5 52.8 38.8 56.5 34Z";
const THORAX =
  "M50 21.5C43.6 21.5 37.6 24.6 36.2 31.6C35.2 37.6 36.6 43.6 40.2 47C41.6 48.3 43.6 48.6 45 49.6C46.6 51.2 47.8 53.8 50 54.8C52.2 53.8 53.4 51.2 55 49.6C56.4 48.6 58.4 48.3 59.8 47C63.4 43.6 64.8 37.6 63.8 31.6C62.4 24.6 56.4 21.5 50 21.5Z";

type Props = Omit<SVGProps<SVGSVGElement>, "children" | "viewBox">;

/** Podrobná rytina pro větší velikosti (zhruba od 56 px). */
export function FlyEngraving(props: Props) {
  // Ořez očí musí mít na stránce jedinečné id; znaky, které React do id přidává, v odkazu vadí.
  const id = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  return (
    <svg viewBox="0 -2 100 100" aria-hidden="true" focusable="false" {...props}>
      <defs>
        <clipPath id={`${id}-l`}>
          <ellipse cx="42.4" cy="16.2" rx="5.2" ry="6.8" transform="rotate(-16 42.4 16.2)" />
        </clipPath>
        <clipPath id={`${id}-p`}>
          <ellipse cx="57.6" cy="16.2" rx="5.2" ry="6.8" transform="rotate(16 57.6 16.2)" />
        </clipPath>
      </defs>

      {/* nohy (stehno, holeň, chodidlo), štětiny a tykadla */}
      <g fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round">
        <path
          strokeWidth="2.7"
          d="M42.5 28.5L35 21M57.5 28.5L65 21M38.5 37L27 33M61.5 37L73 33M40.5 45.5L24 49.5M59.5 45.5L76 49.5"
        />
        <path
          strokeWidth="2"
          d="M35 21L31.5 11.5M65 21L68.5 11.5M27 33L15.5 38.5M73 33L84.5 38.5M24 49.5L11.5 62M76 49.5L88.5 62"
        />
        <path
          strokeWidth="1.3"
          d="M31.5 11.5L28.5 5.5L26.4 3.8M68.5 11.5L71.5 5.5L73.6 3.8M15.5 38.5L8.5 39.5L6 38.6M84.5 38.5L91.5 39.5L94 38.6M11.5 62L7 71L5 72.6M88.5 62L93 71L95 72.6"
        />
        <path
          strokeWidth="0.9"
          d="M37.2 29.5L33.6 27.6M62.8 29.5L66.4 27.6M36.2 33.6L32.4 33M63.8 33.6L67.6 33M36.3 41.5L32.8 42.8M63.7 41.5L67.2 42.8"
        />
        <path strokeWidth="1.2" d="M47.8 11.4L46.6 7.6L44.6 5.6M52.2 11.4L53.4 7.6L55.4 5.6" />
      </g>

      {/* zadeček: oblý, jen s vlasovými články (výrazné pruhy by z mouchy udělaly vosu) */}
      <path fill="currentColor" d={ABDOMEN} />
      <path
        fill="none"
        stroke={PAPER}
        strokeWidth="0.7"
        strokeLinecap="round"
        d="M43.4 63.4Q50 66.4 56.6 63.4M44 71.4Q50 74.4 56 71.4M45.6 79Q50 81.4 54.4 79"
      />

      {/* křídla a žilky */}
      <path fill={PAPER} stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" d={WINGS} />
      <path
        fill="none"
        stroke="currentColor"
        strokeWidth="0.85"
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M42.6 38.6C35 51 25.6 68 20.6 84.6M43.8 40C39 55 31.4 73 25.6 88.4M45.2 42C43.8 56 39.5 70 34 80L30.4 87.6M29.6 66.4L35.2 69.8M38.2 60L41.6 62M57.4 38.6C65 51 74.4 68 79.4 84.6M56.2 40C61 55 68.6 73 74.4 88.4M54.8 42C56.2 56 60.5 70 66 80L69.6 87.6M70.4 66.4L64.8 69.8M61.8 60L58.4 62"
      />

      {/* hruď se štítkem a třemi rytými pruhy */}
      <path fill="currentColor" d={THORAX} />
      <path
        fill="none"
        stroke={PAPER}
        strokeWidth="1.25"
        strokeLinecap="round"
        d="M50 26L50 43.6M44.4 27.6C43.2 32.6 43.2 38 44.4 42.6M55.6 27.6C56.8 32.6 56.8 38 55.6 42.6"
      />
      <path fill="none" stroke={PAPER} strokeWidth="0.8" strokeLinecap="round" d="M45.4 47.6Q50 45.6 54.6 47.6" />

      {/* hlava a složené oči s jemnou mřížkou faset */}
      <circle fill="currentColor" cx="50" cy="16.6" r="6" />
      <g fill={EYE} stroke={PAPER} strokeWidth="0.9">
        <ellipse cx="42.4" cy="16.2" rx="5.2" ry="6.8" transform="rotate(-16 42.4 16.2)" />
        <ellipse cx="57.6" cy="16.2" rx="5.2" ry="6.8" transform="rotate(16 57.6 16.2)" />
      </g>
      <g fill="none" stroke={PAPER} strokeWidth="0.45">
        <path
          clipPath={`url(#${id}-l)`}
          d="M34 7L50 15M34 9.5L50 17.5M34 12L50 20M34 14.5L50 22.5M34 17L50 25M34 19.5L50 27.5"
        />
        <path
          clipPath={`url(#${id}-p)`}
          d="M66 7L50 15M66 9.5L50 17.5M66 12L50 20M66 14.5L50 22.5M66 17L50 25M66 19.5L50 27.5"
        />
      </g>
    </svg>
  );
}

/** Táž moucha zjednodušená pro malé velikosti: logo v hlavičce a patičce, razítko. */
export function FlyMark(props: Props) {
  return (
    <svg viewBox="0 -2 100 100" aria-hidden="true" focusable="false" {...props}>
      <path
        fill="none"
        stroke="currentColor"
        strokeWidth="4.2"
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M42.5 28.5L34.5 20.5L30 7.5M57.5 28.5L65.5 20.5L70 7.5M38.5 37L26 32.5L9 39M61.5 37L74 32.5L91 39M40.5 45.5L23 50L8 68M59.5 45.5L77 50L92 68"
      />
      <path fill="currentColor" d={ABDOMEN} />
      <path fill={PAPER} stroke="currentColor" strokeWidth="3.4" strokeLinejoin="round" d={WINGS} />
      <path fill="currentColor" d={THORAX} />
      <circle fill="currentColor" cx="50" cy="16.6" r="6.4" />
      <g fill={EYE}>
        <ellipse cx="42" cy="16" rx="6" ry="7.4" transform="rotate(-16 42 16)" />
        <ellipse cx="58" cy="16" rx="6" ry="7.4" transform="rotate(16 58 16)" />
      </g>
    </svg>
  );
}
