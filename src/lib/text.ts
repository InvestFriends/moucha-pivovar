import { typo } from "./format";

// Dělení textů z obsahu pro sazbu plakátu.

/**
 * Co v plném názvu předchází krátkému: „Pivovar Moucha“ a „Moucha“ → „Pivovar“.
 * Když plný název krátkým nekončí, vrátí prázdný řetězec.
 */
export function namePrefix(name: string, shortName: string): string {
  return name.endsWith(shortName) ? name.slice(0, -shortName.length).trim() : "";
}

/**
 * Oddělí první větu od zbytku odstavce: konec věty je tečka, vykřičník, otazník nebo výpustka,
 * po které následuje velké písmeno. Jednovětý text vrátí celý jako první část.
 */
export function splitFirstSentence(text: string): [first: string, rest: string] {
  const end = text.search(/(?<=[.!?…])\s+(?=\p{Lu})/u);
  return end === -1 ? [text, ""] : [text.slice(0, end), text.slice(end).trimStart()];
}

/** Všechna rozdělení řady slov na daný počet souvislých neprázdných skupin. */
function partitions(words: string[], count: number): string[][][] {
  if (count === 1) return [[words]];
  const result: string[][][] = [];
  for (let size = 1; size <= words.length - (count - 1); size += 1) {
    for (const rest of partitions(words.slice(size), count - 1)) result.push([words.slice(0, size), ...rest]);
  }
  return result;
}

/**
 * Rozdělí text na nejvýš `count` řádků tak, aby byl nejširší z nich co nejužší. Láme se jen
 * v mezerách; jednopísmenná předložka nebo spojka zůstane u slova, ke kterému patří (v řádcích
 * je proto pevná mezera). Šířku řádku měří předaná funkce.
 */
export function balanceLines(text: string, count: number, measure: (line: string) => number): string[] {
  const words = typo(text.trim()).split(/ +/).filter(Boolean);
  if (words.length === 0) return [];
  const lines = Math.max(1, Math.min(count, words.length));

  let best: string[] = [];
  let bestWidth = Infinity;
  for (const groups of partitions(words, lines)) {
    const candidate = groups.map((group) => group.join(" "));
    const width = Math.max(...candidate.map(measure));
    if (width < bestWidth) {
      best = candidate;
      bestWidth = width;
    }
  }
  return best;
}

/**
 * Řádky názvu na plakátu: nejdřív to, co v plném názvu předchází krátkému („Pivovar“), pod tím
 * krátký název („Moucha“). Část širší než `limit` (v jednotkách, které vrací `measure`) se
 * rozdělí na dva, nejvýš tři řádky, aby písmo na úzké obrazovce nevyšlo drobné.
 */
export function posterLines(name: string, shortName: string, measure: (line: string) => number, limit: number): string[] {
  return [namePrefix(name, shortName), shortName]
    .filter(Boolean)
    .flatMap((part) => balanceLines(part, Math.min(3, Math.ceil(measure(part) / limit)), measure));
}
