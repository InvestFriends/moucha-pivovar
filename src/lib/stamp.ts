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
/** Kolik znaků se na oblouk vejde nejmenším písmem. */
const ARC_MAX_CHARS = Math.floor((ARC_CHARS * ARC_SIZE) / ARC_MIN_SIZE);

/**
 * Místo na spodním oblouku razítka. Z částí adresy („Údolní 1“, „Praha 4“) vezme od konce tolik,
 * kolik se jich na oblouk vejde: obec je na razítku důležitější než ulice. Přednost má text, který
 * se vejde plnou velikostí. Když je i poslední část příliš dlouhá, zůstane z ní začátek po čárku
 * („Kostelec nad Černými lesy, náměstí 1“ → „Kostelec nad Černými lesy“); když ani ten, oblouk
 * zůstane prázdný a místo je jen v textu stránky.
 */
export function stampPlace(parts: string[]): string {
  const tails = parts.map((_, from) => parts.slice(from).join(" · "));
  const fits = (limit: number) => tails.find((text) => text.length <= limit);

  const whole = fits(ARC_CHARS) ?? fits(ARC_MAX_CHARS);
  if (whole !== undefined) return whole;

  const clauses = (parts.at(-1) ?? "").split(",").map((clause) => clause.trim());
  let head = "";
  for (const clause of clauses) {
    const longer = head ? `${head}, ${clause}` : clause;
    if (longer.length > ARC_MAX_CHARS) break;
    head = longer;
  }
  return head;
}

/** Velikost písma na oblouku: text delší, než se vejde plnou velikostí, se zmenší. */
export function stampPlaceSize(text: string): number {
  if (text.length <= ARC_CHARS) return ARC_SIZE;
  return Math.max(ARC_MIN_SIZE, Math.floor(((ARC_SIZE * ARC_CHARS) / text.length) * 10) / 10);
}
