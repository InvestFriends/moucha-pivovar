// Veřejná adresa webu. Nastavuje se proměnnou prostředí SITE_URL (např. https://www.example.cz).
// Čte se při sestavení: stránka, robots.txt i mapa webu jsou vygenerované předem, proměnná nastavená
// až běžícímu serveru se do nich nedostane.
// Dokud nastavená není, web se vyhledávačům nenabízí: robots.txt zakáže procházení
// a stránka nese značku noindex. Náhled nebo rozpracovaná verze se tak nedostane do vyhledávání omylem.

function publicUrl(): string | null {
  const value = process.env.SITE_URL?.trim();
  if (!value) return null;
  let url: URL;
  try {
    url = new URL(value);
  } catch {
    throw new Error(`SITE_URL není platná adresa: ${value}`);
  }
  if (url.protocol !== "https:") throw new Error(`SITE_URL musí začínat https://, je ${value}`);
  return url.origin;
}

function fallbackUrl(): string {
  const vercel = process.env.VERCEL_PROJECT_PRODUCTION_URL ?? process.env.VERCEL_URL;
  return vercel ? `https://${vercel}` : "http://localhost:3000";
}

const explicit = publicUrl();

/** Je web určený pro veřejnost (má nastavenou adresu)? */
export const isPublic = explicit !== null;

/** Adresa pro absolutní odkazy v metadatech. */
export const siteUrl = explicit ?? fallbackUrl();
