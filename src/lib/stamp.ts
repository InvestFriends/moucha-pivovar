// Razítko se stavem otevření má na můstku jen málo místa, proto dostává zkrácený text.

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
