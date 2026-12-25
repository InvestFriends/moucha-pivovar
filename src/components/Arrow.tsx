const PATHS = {
  down: "M12 3v17M5 13l7 7 7-7",
  up: "M12 21V4M5 11l7-7 7 7",
  right: "M3 12h17M13 5l7 7-7 7",
} as const;

/** Šipka u odkazů a tlačítek: dolů k odkazům níž na stránce. Jen ozdoba, význam nese text odkazu. */
export default function Arrow({ direction = "down" }: { direction?: keyof typeof PATHS }) {
  return (
    <svg className="sipka" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <path d={PATHS[direction]} fill="none" stroke="currentColor" strokeWidth="3.5" />
    </svg>
  );
}
