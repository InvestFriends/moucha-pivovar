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

/** Nejmenší kontrast běžného textu vůči podkladu podle WCAG 2 (úroveň AA). */
export const TEXT_CONTRAST = 4.5;

/** Smíchá dvě barvy #rrggbb: `share` = 0 vrátí první, 1 druhou. */
function mix(from: string, to: string, share: number): string {
  const parts = (hex: string) => [1, 3, 5].map((at) => parseInt(hex.slice(at, at + 2), 16));
  const [a, b] = [parts(from), parts(to)];
  return `#${a.map((value, index) => Math.round(value + (b[index] - value) * share).toString(16).padStart(2, "0")).join("")}`;
}

/**
 * Podklad a barva textu, které jsou spolu čitelné. Většina barev projde beze změny. Na středně
 * tmavé barvě ale není dost čitelný tmavý ani světlý text; takový podklad se o nejmenší potřebný
 * kousek ztmaví (pod světlým textem), nebo zesvětlí (pod tmavým).
 */
export function legiblePair<T extends string>(
  background: string,
  inks: readonly [T, ...T[]],
  minimum: number = TEXT_CONTRAST,
): { background: string; ink: T } {
  const ink = readableOn(background, inks);
  const away = luminance(ink) > luminance(background) ? "#000000" : "#ffffff";
  for (let step = 0; step < 100; step += 1) {
    const adjusted = step === 0 ? background.toLowerCase() : mix(background, away, step / 100);
    if (contrast(ink, adjusted) >= minimum) return { background: adjusted, ink };
  }
  return { background: away, ink };
}
