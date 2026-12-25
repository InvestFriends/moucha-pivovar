# Pivovar Moucha – web

Jednostránkový web pivovaru: úvodní plakát se stavem „otevřeno právě teď“, běžící pás s pivy na čepu,
výčepní lístek, příběh, otevírací doba a kontakt.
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
| `src/components/` | oddíly stránky: hlavička, úvodní plakát, běžící pás, lístek piv, příběh, pozvánka, návštěva s tabulí otevírací doby, kontakt, patička |
| `src/lib/` | výpočty bez vzhledu: otevírací doba, formáty, barvy a kontrast, sazba velkých titulků |
| `scripts/sirky-pisma.py` | jednorázový nástroj: míry titulkového písma (viz [Velké titulky](#velké-titulky)) |

## Úprava obsahu

Mění se jen `content/site.json`. V kódu zůstávají jen názvy dnů a věty o stavu otevření („Otevřeno · do
22:00“, „Zavřeno · otevíráme zítra od 14:00“), které se skládají podle času (`src/lib/format.ts`,
`src/lib/opening-hours.ts`). Testy stránky čtou tentýž soubor, po výměně obsahu se nemusejí upravovat.

- **Název** (`name`, `shortName`): v úvodu stojí velkými písmeny přes celou šířku. Končí-li plný název
  krátkým („Pivovar Moucha“ a „Moucha“), je na horním řádku to, co krátkému předchází, a pod ním
  krátký název. Dlouhá část se sama rozdělí na dva až tři řádky.
- **Nálepka** v úvodu (`hero.sticker`): krátké heslo, nejvýš 32 znaků.
- **Piva** (`beers.items`): název, styl, alkohol v procentech (`abv`, nealkoholické má `0`), hořkost (`ibu`),
  popis a barva piva jako `#rrggbb`. Barvou piva se vybarví celý pruh piva na lístku; text na něm je
  tmavý, nebo světlý podle toho, co je čitelnější. Středně tmavou barvu, na které by nebylo dobře čitelné
  ani jedno, web o malý, okem sotva znatelný kousek zesvětlí nebo ztmaví. `slug` (malá písmena, číslice,
  pomlčky) musí být u každého piva jiný; tvoří adresu piva na stránce, například `#pivo-moucha-11`.
  Počet piv není omezený. Názvy a styly piv jezdí i v pásu pod úvodem (jeho nadpis je `hero.onTap`).
- **Příběh** (`about.paragraphs`): první odstavec je úvodní, větším písmem. Má-li příběh aspoň tři
  odstavce, poslední se vysází jako heslo titulkovým písmem a jeho první věta dostane vlastní řádek.
- **Údaje o pivovaru** (`about.facts`): jeden až čtyři.
- **Otevírací doba** (`visit.hours.rules`): každé pravidlo má dny (`1` = pondělí … `7` = neděle) a časy
  `HH:MM`. Zavírá-li se o půlnoci, pište `24:00`; celý den je `00:00`–`24:00`. Jako otevírací čas web
  `24:00` odmítne. Zavírací čas dřívější než otevírací znamená „do rána dalšího dne“ (například
  `20:00`–`02:00`). Dny, které v žádném pravidle nejsou, jsou zavírací a na tabuli
  mají vlastní řádek s textem `visit.hours.labels.closed`. Každý den smí být jen v jednom pravidle.
  Svátky a mimořádná zavření web nezná.
- **Adresa** (`visit.address.lines`): první řádek je název, další řádky místo. Místo se objeví i v záhlaví
  úvodního plakátu.
- **Navigace a tlačítka**: odkazy musí být kotvy na stránce (`#piva`, `#o-nas`, `#navstivte`, `#kontakt`).
- **Jednopísmenné předložky** na konci řádku ohlídá web sám, pevné mezery do textů psát nemusíte.

Stav „otevřeno / zavřeno“ se počítá v prohlížeči podle pražského času, ať je návštěvník kdekoli.
Navazuje-li otevírací doba bez přestávky na další den (pátek do `24:00`, sobota od `00:00`), řekne stav
až skutečný konec: „Otevřeno · do soboty do půlnoci“.
V předem sestavené stránce záměrně není, aby nikdy neukazovala zastaralý údaj. Na tabuli otevírací doby
si v prohlížeči sedne na dnešní řádek moucha.

## Vzhled

Směr „Plakát“: sítotisk ve třech barvách na krémovém papíře. Žlutá je pivo, krémová pěna a papír, čerň
tisková tuš; rumělka je úder navíc (nálepka, muší oči, pozvánka). Jiné barvy web nemá, jen barvy piv
z obsahu. Barvy, velikosti a mezery jsou proměnné na začátku `src/app/globals.css` (`@theme`), stejné
hodnoty barev drží `src/lib/palette.ts` a test hlídá, že se obě místa shodují a že jsou dvojice barev
čitelné. Třídy mají česká jména podle toho, co na stránce jsou.

Písma jsou uložená v repozitáři (`src/app/fonts/`) i s licencemi SIL Open Font License, web proto
nenačítá nic z cizích adres:

- **Bricolage Grotesque**, zúžený tučný řez – titulky, názvy piv, velké číslice
- **Instrument Sans** – odstavce, popisky, navigace

Co web dělá sám:

- **Běžící pás** se zastaví najetím myší nebo ovladačem na jeho konci (funguje i bez JavaScriptu).
  Kdo má v systému omezený pohyb, má pás zastavený a nic se nehýbe ani jinde.
- **Bez JavaScriptu** je stránka celá čitelná. Chybí jen to, co potřebuje znát čas nebo reagovat:
  stav otevření, moucha u dnešního dne, označení oddílu v navigaci a menu na telefonu (navigace je
  i v patičce).
- **Tisk**: stránka jde na papír jen tuší, s menšími titulky a bez ovládání.
- **Režim vysokého kontrastu** (vynucené barvy ve Windows) má vlastní pravidla na konci `globals.css`.

### Velké titulky

Název v úvodu a řádky v kontaktu se sázejí přesně na šířku sloupce, ať je text jakkoli dlouhý. Nadpisy
oddílů, názvy piv, čísla na lístku, údaje o pivovaru a tabule otevírací doby mají největší velikost,
při které se jejich nejdelší slovo nebo řádek ještě vejde. Stránka proto zná šířku textu už při
sestavení: `src/lib/fit.ts` ji spočítá z měr písma v `src/lib/display-metrics.ts`, sazbu názvu
(řádky, místo pro háčky, kam si sedne moucha) počítá `src/lib/poster.ts` a styl pak velikost písma
odvodí z šířky sloupce.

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
