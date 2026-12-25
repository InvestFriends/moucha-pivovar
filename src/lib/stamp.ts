// Razítko se stavem otevření má na můstku i na obvodu jen málo místa, proto dostává zkrácené texty.

/** „otevíráme zítra od 12:00“ → „zítra od 12:00“. Celá věta zůstává v textu pro čtečky. */
export function stampTime(detail: string): string {
  return detail.replace(/^otevíráme\s+/, "");
}

/**
 * Velikost písma na můstku (v jednotkách kresby razítka) tak, aby se text vešel na šířku.
 * Písmo je neproporcionální, takže šířku textu určuje jen počet znaků.
 */
export function stampFontSize(text: string, width = 170, max = 24, advance = 0.63): number {
  if (text.length === 0) return max;
  return Math.min(max, Math.floor((width / (text.length * advance)) * 10) / 10);
}

/** Kolik znaků se plnou velikostí vejde na spodní oblouk razítka mezi konce můstku. */
const ARC_CHARS = 24;
/** Velikost písma na oblouku v jednotkách kresby razítka a nejmenší, na kterou se smí zmenšit. */
const ARC_SIZE = 11.5;
const ARC_MIN_SIZE = 8;

/**
 * Místo na spodním oblouku razítka. Z částí adresy („Údolní 1“, „Praha 4“) vezme od konce tolik,
 * kolik se jich na oblouk vejde: obec je na razítku důležitější než ulice.
 */
export function stampPlace(parts: string[]): string {
  for (let from = 0; from < parts.length; from += 1) {
    const text = parts.slice(from).join(" · ");
    if (text.length <= ARC_CHARS) return text;
  }
  return parts.at(-1) ?? "";
}

/** Velikost písma na oblouku: delší text, než se vejde, se zmenší (jen po rozumnou mez). */
export function stampPlaceSize(text: string): number {
  if (text.length <= ARC_CHARS) return ARC_SIZE;
  return Math.max(ARC_MIN_SIZE, Math.floor(((ARC_SIZE * ARC_CHARS) / text.length) * 10) / 10);
}
