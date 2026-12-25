// Kontrast barev podle WCAG 2.2, aby text na barevné ploše zůstal čitelný.

function channel(value: number): number {
  const c = value / 255;
  return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
}

/** Relativní jas barvy zapsané jako #rrggbb (0 = černá, 1 = bílá). */
export function luminance(hex: string): number {
  const n = parseInt(hex.slice(1), 16);
  return 0.2126 * channel(n >> 16) + 0.7152 * channel((n >> 8) & 255) + 0.0722 * channel(n & 255);
}

/** Kontrastní poměr dvou barev, 1–21. */
export function contrast(a: string, b: string): number {
  const [light, dark] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (light + 0.05) / (dark + 0.05);
}

/** Z nabídnutých barev písma vybere tu, která je na daném podkladu čitelnější. */
export function readableOn<T extends string>(background: string, options: Record<T, string>): T {
  const names = Object.keys(options) as T[];
  return names.reduce((best, name) =>
    contrast(options[name], background) > contrast(options[best], background) ? name : best,
  );
}
