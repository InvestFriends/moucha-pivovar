// Kontrast barev podle WCAG 2. Plochy v barvě piva přicházejí z obsahu, takže barvu textu
// na nich nejde určit předem: vybírá se výpočtem.

function channel(value: number): number {
  const v = value / 255;
  return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
}

/** Relativní jas barvy zapsané jako #rrggbb (0 = černá, 1 = bílá). */
export function luminance(hex: string): number {
  const match = /^#([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i.exec(hex);
  if (!match) throw new Error(`Barva musí být ve tvaru #rrggbb, je ${hex}`);
  const [r, g, b] = match.slice(1).map((part) => channel(parseInt(part, 16)));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** Kontrastní poměr dvou barev, od 1 (stejné) do 21 (černá na bílé). */
export function contrast(a: string, b: string): number {
  const [lighter, darker] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (lighter + 0.05) / (darker + 0.05);
}

/** Z nabízených barev textu vybere tu, která je na daném podkladu nejčitelnější. */
export function readableOn<T extends string>(background: string, options: readonly [T, ...T[]]): T {
  return options.reduce((best, option) => (contrast(option, background) > contrast(best, background) ? option : best));
}
