const ROTATION = { right: 0, down: 90, up: -90, "up-right": -45 } as const;

/** Šipka k odkazům a tlačítkům. Písma webu šipky neobsahují, proto je kreslená. */
export default function Arrow({ direction = "right" }: { direction?: keyof typeof ROTATION }) {
  return (
    <svg className="sipka" data-smer={direction} viewBox="0 0 16 16" aria-hidden="true" focusable="false">
      <path
        transform={`rotate(${ROTATION[direction]} 8 8)`}
        d="M1.5 8H13M8.5 3.5L13 8L8.5 12.5"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
      />
    </svg>
  );
}
