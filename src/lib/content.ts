import { z } from "zod";
import raw from "../../content/site.json";

// Veškerý obsah webu je v content/site.json. Tady se jen ověří, že je úplný a ve správném
// tvaru; chyba zastaví sestavení i testy s hláškou, které pole opravit.

const text = z.string().trim().min(1);
const anchor = z.string().regex(/^#[a-z0-9-]+$/, "Odkaz musí být kotva na stránce, např. #piva");
const link = z.object({ label: text, href: anchor });
// Otevírá se nejpozději ve 23:59. Půlnoc na konci dne (24:00) dává smysl jen jako zavírací čas;
// jako otevírací by znamenala začátek dalšího dne, ten má vlastní pravidlo.
const openTime = z
  .string()
  .regex(/^(?:[01]\d|2[0-3]):[0-5]\d$/, "Čas otevření musí být ve tvaru HH:MM od 00:00 do 23:59, např. 14:00");
const closeTime = z
  .string()
  .regex(/^(?:[01]\d|2[0-3]):[0-5]\d$|^24:00$/, "Čas zavření musí být ve tvaru HH:MM, např. 22:00 (půlnoc na konci dne je 24:00)");

const beerSchema = z.object({
  // adresa piva na stránce, viz beerId()
  slug: z.string().regex(/^[a-z0-9-]+$/, "Jen malá písmena bez diakritiky, číslice a pomlčky"),
  name: text,
  style: text,
  // nealkoholické pivo má 0
  abv: z.number().min(0).max(20),
  ibu: z.int().positive().max(200),
  description: text,
  color: z.string().regex(/^#[0-9a-f]{6}$/i, "Barva piva jako #rrggbb"),
});

const hoursRuleSchema = z.object({
  // 1 = pondělí … 7 = neděle
  days: z.array(z.int().min(1).max(7)).min(1),
  open: openTime,
  close: closeTime,
});

const siteSchema = z.object({
  name: text,
  shortName: text,
  tagline: text,
  claim: text,
  founded: z.int().min(1000).max(2100),
  seo: z.object({ title: text, description: text, shareDescription: text }),
  nav: z.array(link).min(1),
  hero: z.object({
    primaryCta: link,
    secondaryCta: link,
    // heslo na kulaté nálepce v úvodu; delší by se do ní nevešlo
    sticker: text.max(32, "Heslo na nálepce smí mít nejvýš 32 znaků"),
    // nadpis běžícího pásu s pivy
    onTap: text,
  }),
  beers: z.object({
    kicker: text,
    heading: text,
    intro: text,
    labels: z.object({ abv: text, ibu: text, ibuUnit: text, ibuUnitLong: text }),
    items: z
      .array(beerSchema)
      .min(1)
      .refine((items) => new Set(items.map((b) => b.slug)).size === items.length, "Každé pivo musí mít jiný slug"),
    seasonal: z.object({ text, linkLabel: text }),
  }),
  about: z.object({
    kicker: text,
    heading: text,
    paragraphs: z.array(text).min(1),
    // údaje velkými číslicemi stojí v jedné řadě, víc než čtyři se jich vedle sebe nevejde
    facts: z.array(z.object({ value: text, label: text })).min(1).max(4, "Údaje o pivovaru mohou být nejvýš čtyři"),
  }),
  invite: z.object({ heading: text, text, cta: link }),
  visit: z.object({
    kicker: text,
    heading: text,
    address: z.object({ heading: text, lines: z.array(text).min(1) }),
    hours: z.object({
      heading: text,
      // today: značka dnešního řádku pro čtečky; closed: text u dnů, kdy je zavřeno
      labels: z.object({ today: text, closed: text }),
      rules: z
        .array(hoursRuleSchema)
        .min(1)
        .refine((rules) => {
          const days = rules.flatMap((r) => r.days);
          return new Set(days).size === days.length;
        }, "Každý den smí být v otevírací době jen jednou"),
    }),
    reservations: z.object({ heading: text, text }),
  }),
  contact: z.object({
    kicker: text,
    heading: text,
    emailLabel: text,
    email: z.email(),
    instagram: z.object({ label: text, handle: text, url: z.url({ protocol: /^https$/ }) }),
  }),
  footer: z.object({ blurb: text, navHeading: text, rights: text, legal: text, ageMark: text, toTop: text }),
  // drobné popisky ovládání
  ui: z.object({ skipToContent: text, mainNav: text, menu: text, pauseTicker: text }),
  // stránka pro adresu, která na webu není
  notFound: z.object({ kicker: text, heading: text, text, back: text }),
});

export type Site = z.infer<typeof siteSchema>;
export type Beer = Site["beers"]["items"][number];
export type HoursRule = Site["visit"]["hours"]["rules"][number];

/**
 * Kotva piva na stránce: „moucha-11“ → „pivo-moucha-11“. Předpona zaručí, že se adresa piva
 * nesrazí s oddílem stránky (třeba pivo se slugem „kontakt“) a že nezačíná číslicí.
 */
export function beerId(slug: string): string {
  return `pivo-${slug}`;
}

export function parseSite(data: unknown): Site {
  const result = siteSchema.safeParse(data);
  if (!result.success) {
    throw new Error(`Chyba v content/site.json:\n${z.prettifyError(result.error)}`);
  }
  return result.data;
}

export const site: Site = parseSite(raw);
