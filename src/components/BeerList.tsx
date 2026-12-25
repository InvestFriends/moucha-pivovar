import type { CSSProperties } from "react";
import { legiblePair } from "@/lib/color";
import { type Beer, beerId, site } from "@/lib/content";
import { type FitOptions, fitLine, widestWord } from "@/lib/fit";
import { formatAbv, typo } from "@/lib/format";
import { palette } from "@/lib/palette";
import SectionTitle from "./SectionTitle";

const DISPLAY: FitOptions = { uppercase: true };
/** Jednotka hořkosti stojí vedle čísla menším písmem (viz .pivo-jednotka v globals.css). */
const UNIT_SCALE = 0.36;

/** Horní mez stupnice hořkosti: nejhořčí pivo na lístku zaokrouhlené nahoru na desítky. */
function ibuScale(beers: Beer[]): number {
  return Math.ceil(Math.max(...beers.map((beer) => beer.ibu)) / 10) * 10;
}

/** Kolik čtverčíků místa potřebuje nejširší údaj na lístku (alkohol, nebo hořkost s jednotkou). */
function widestFigure(beers: Beer[], unit: string): number {
  const unitWidth = UNIT_SCALE * fitLine(` ${unit}`, DISPLAY).advance;
  return Math.max(
    ...beers.flatMap((beer) => [
      fitLine(formatAbv(beer.abv), DISPLAY).advance,
      fitLine(String(beer.ibu), DISPLAY).advance + unitWidth,
    ]),
  );
}

function BeerRow({ beer, index, scale }: { beer: Beer; index: number; scale: number }) {
  const { labels } = site.beers;
  const name = typo(beer.name);
  // Plocha má barvu piva z obsahu; text na ní je tuš, nebo pěna, podle toho, co je čitelnější.
  // Barvu, na které by nebylo dobře čitelné ani jedno, legiblePair o kousek posune.
  const { background, ink } = legiblePair(beer.color, [palette.tus, palette.pena]);

  return (
    <li
      id={beerId(beer.slug)}
      className="pivo"
      data-plocha={ink === palette.pena ? "tmava" : "svetla"}
      style={{ "--barva": background } as CSSProperties}
    >
      <div className="sazba pivo-mrizka">
        <p className="pivo-cislo" aria-hidden="true">
          {String(index + 1).padStart(2, "0")}
        </p>
        <div className="pivo-text">
          <div className="pivo-nazev-obal">
            <h3 className="pivo-nazev" style={{ "--slovo": widestWord(name, DISPLAY) } as CSSProperties}>
              {name}
            </h3>
          </div>
          <p className="popisek pivo-styl">{beer.style}</p>
          <p className="pivo-popis">{typo(beer.description)}</p>
        </div>
        <dl className="pivo-udaje">
          <div>
            <dt className="popisek">{labels.abv}</dt>
            <dd>{formatAbv(beer.abv)}</dd>
          </div>
          <div>
            <dt className="popisek">
              {labels.ibu}
              <span className="pivo-horkost" aria-hidden="true" style={{ "--podil": beer.ibu / scale } as CSSProperties} />
            </dt>
            <dd>
              {beer.ibu}{" "}
              <abbr className="pivo-jednotka" title={labels.ibuUnitLong}>
                {labels.ibuUnit}
              </abbr>
            </dd>
          </div>
        </dl>
      </div>
    </li>
  );
}

/** Piva jako výčepní lístek: každé pivo má pruh ve své barvě. */
export default function BeerList() {
  const { beers, contact } = site;
  const scale = ibuScale(beers.items);
  const figure = Math.round(widestFigure(beers.items, beers.labels.ibuUnit) * 1000) / 1000;

  return (
    <section id="piva" aria-labelledby="piva-nadpis">
      <div className="sazba piva-hlava">
        <SectionTitle id="piva-nadpis" kicker={beers.kicker}>
          {beers.heading}
        </SectionTitle>
        <p className="perex">{typo(beers.intro)}</p>
      </div>

      <ol className="listek" role="list" style={{ "--udaj": figure } as CSSProperties}>
        {beers.items.map((beer, index) => (
          <BeerRow key={beer.slug} beer={beer} index={index} scale={scale} />
        ))}
      </ol>

      <div className="sezona">
        <div className="sazba sezona-radek">
          <svg className="sezona-plus" viewBox="0 0 10 10" aria-hidden="true" focusable="false">
            <path d="M3.5 0h3v3.5H10v3H6.5V10h-3V6.5H0v-3h3.5z" />
          </svg>
          <p className="heslo">
            {typo(beers.seasonal.text)} <a href={contact.instagram.url}>{beers.seasonal.linkLabel}</a>.
          </p>
        </div>
      </div>
    </section>
  );
}
