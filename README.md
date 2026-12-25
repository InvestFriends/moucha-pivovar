# Pivovar Moucha – web

Jednostránkový web pivovaru: úvod se stavem „otevřeno právě teď“, nabídka piv, příběh, otevírací doba a kontakt.
Next.js 16 (App Router, stránka se sestaví předem jako statická), React 19, Tailwind CSS 4, TypeScript.

> **Než web zveřejníte:** texty, piva, otevírací doba a kontakty v `content/site.json` pocházejí
> z původní verze webu a nikdo je neověřil. Zkontrolujte je a nahraďte skutečnými údaji.
> Dokud není nastavená proměnná `SITE_URL`, web se vyhledávačům nenabízí (viz [Zveřejnění](#zveřejnění)).

## Spuštění

Potřebujete Node.js 24 a npm.

```bash
npm ci
npm run dev        # vývoj na http://localhost:3000
```

Před pull requestem (stejné kroky spouští GitHub Actions):

```bash
npm run lint && npm run typecheck && npm test && npm run build
```

`npm start` pustí sestavený web místně.

## Kde co je

| Cesta | Co tam je |
| --- | --- |
| `content/site.json` | veškerý obsah webu: texty, piva, otevírací doba, kontakty, popisky |
| `src/lib/content.ts` | kontrola obsahu (zod); chyba zastaví sestavení i testy a řekne, které pole opravit |
| `src/app/` | stránka, stránka pro neexistující adresu, metadata, `robots.txt`, mapa webu, styly (`globals.css`), písma |
| `src/components/` | oddíly stránky: záhlaví, úvod, piva, příběh, pozvánka, návštěva, kontakt, patička |
| `src/lib/` | výpočty bez vzhledu: otevírací doba, formáty, barvy piv, sazba velkých titulků |
| `scripts/sirky-pisma.py` | jednorázový nástroj: míry titulkového písma (viz [Velké titulky](#velké-titulky)) |

## Úprava obsahu

Mění se jen `content/site.json`. V kódu zůstávají jen názvy dnů a věty o stavu otevření („Otevřeno · do
22:00“, „Zavřeno · otevíráme zítra od 14:00“), které se skládají podle času (`src/lib/format.ts`,
`src/lib/opening-hours.ts`). Testy stránky čtou tentýž soubor, po výměně obsahu se nemusejí upravovat.

- **Piva** (`beers.items`): název, styl, alkohol v procentech (`abv`, nealkoholické má `0`), hořkost (`ibu`),
  popis a barva piva jako `#rrggbb`. Barva obarví vzorek u piva; číslice na něm si sama zvolí světlou
  nebo tmavou podle kontrastu. `slug` (malá písmena, číslice, pomlčky) musí být u každého piva jiný;
  tvoří adresu piva na stránce, například `#pivo-moucha-11`. Počet piv není omezený.
- **Otevírací doba** (`visit.hours.rules`): každé pravidlo má dny (`1` = pondělí … `7` = neděle) a časy
  `HH:MM`. Zavírá-li se o půlnoci, pište `24:00`. Zavírací čas dřívější než otevírací znamená „do rána
  dalšího dne“ (například `20:00`–`02:00`). Den, který v žádném pravidle není, je zavírací a v tabulce
  se vypíše jako „zavřeno“. Každý den smí být jen v jednom pravidle. Svátky a mimořádná zavření web nezná.
- **Adresa** (`visit.address.lines`): první řádek je název, další řádky místo. Místo se objeví i v úvodu
  a na razítku; je-li na razítko dlouhé, zkrátí se samo.
- **Údaje o pivovaru** (`about.facts`): jeden až čtyři.
- **Navigace a tlačítka**: odkazy musí být kotvy na stránce (`#piva`, `#o-nas`, `#navstivte`, `#kontakt`).
- **Jednopísmenné předložky** na konci řádku ohlídá web sám, pevné mezery do textů psát nemusíte.

Stav „otevřeno / zavřeno“ se počítá v prohlížeči podle pražského času, ať je návštěvník kdekoli.
V předem sestavené stránce záměrně není, aby nikdy neukazovala zastaralý údaj.

## Vzhled

Směr „Tiskovina“: papír, tiskařská čerň a jediná doplňková barva, rumělka. Barvy, velikosti a mezery jsou
proměnné na začátku `src/app/globals.css` (`@theme`); třídy mají česká jména podle toho, co na stránce jsou.

Písma jsou uložená v repozitáři (`src/app/fonts/`) i s licencemi SIL Open Font License, web proto
nenačítá nic z cizích adres:

- **Young Serif** – titulky, názvy piv, velké číslice
- **Newsreader** – odstavce
- **Chivo Mono** – údaje, popisky, navigace

### Velké titulky

Název v úvodu, pozvánka, kontakty, adresa a údaje o pivovaru se sázejí přesně na šířku sloupce, ať je
text jakkoli dlouhý. Stránka proto zná šířku textu už při sestavení: `src/lib/fit.ts` ji spočítá z měr
písma v `src/lib/display-metrics.ts` a styl pak velikost písma odvodí z šířky sloupce.

`display-metrics.ts` je vygenerovaný soubor. Znovu ho vytvořte jen po výměně titulkového písma:

```bash
pip install fonttools brotli
python3 scripts/sirky-pisma.py > src/lib/display-metrics.ts
```

Znak, který v tabulce není (jiná abeceda), se počítá jako nejširší znak písma: titulek vyjde o něco
menší, ale nepřeteče.

## Zveřejnění

Web je obyčejná aplikace Next.js bez databáze a bez tajných klíčů; lze ho nasadit na Vercel nebo kamkoli,
kde běží Node.js 24.

- **`SITE_URL`** (například `https://www.example.cz`) je jediná proměnná prostředí. Dokud není nastavená,
  `robots.txt` zakazuje procházení, stránka nese `noindex` a mapa webu je prázdná, takže se náhled
  nebo rozpracovaná verze nedostane do vyhledávání omylem. Adresa musí začínat `https://`.
  **Čte se při sestavení** (`npm run build`), ne při spuštění: stránka, `robots.txt` i mapa webu se
  vytvářejí předem. Nastavíte-li ji až běžícímu serveru, web zůstane pro vyhledávače skrytý.
- Bezpečnostní hlavičky (Content-Security-Policy, HSTS a další) nastavuje `next.config.ts`. Politika
  povoluje jen vlastní zdroje; přidáte-li cizí skript, mapu nebo obrázky odjinud, musíte ji rozšířit.
  HSTS platí jen pro doménu webu; rozšíření na subdomény (`includeSubDomains`, `preload`) je na
  rozhodnutí vlastníka domény.
- Stránka nese strukturovaná data schema.org `Brewery` (název, adresa, otevírací doba, kontakt).
