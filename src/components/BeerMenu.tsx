import type { CSSProperties } from "react";
import { readableOn } from "@/lib/color";
import { beerId, site } from "@/lib/content";
import { formatAbv, typo } from "@/lib/format";
import { sectionNumber } from "@/lib/numbering";
import { palette } from "@/lib/palette";
import Kerned from "./Kerned";
import SectionHead from "./SectionHead";

const inks = { cern: palette.cern, papir: palette.papir };

/**
 * Pivní lístek. Každé pivo má vzorek své barvy s proužkem pěny, název, popis a údaje;
 * poslední řádek se šrafovaným vzorkem patří sezónním speciálům.
 */
export default function BeerMenu() {
  const { beers, contact } = site;
  // Stupnice hořkosti končí nejbližší desítkou nad nejhořčím pivem.
  const scale = Math.ceil(Math.max(...beers.items.map((beer) => beer.ibu)) / 10) * 10;

  return (
    <section id="piva" className="oddil" aria-labelledby="piva-nadpis">
      <div className="list">
        <SectionHead
          id="piva-nadpis"
          number={sectionNumber(site.nav, "#piva")}
          kicker={beers.kicker}
          title={beers.heading}
        >
          <p className="text-perex">{typo(beers.intro)}</p>
        </SectionHead>

        <ol className="listek">
          {beers.items.map((beer, index) => (
            <li key={beer.slug} id={beerId(beer.slug)} className="pivo">
              <div
                className="vzorek"
                data-pismo={readableOn(beer.color, inks)}
                style={{ "--pivo": beer.color } as CSSProperties}
                aria-hidden="true"
              >
                <span>{index + 1}</span>
              </div>
              <div className="pivo-text">
                <h3 className="font-titulek text-pivo lining-nums">
                  <Kerned>{typo(beer.name)}</Kerned>
                </h3>
                <p className="popisek mt-3">{beer.style}</p>
                <p className="sazba mt-4 max-w-[34rem]">{typo(beer.description)}</p>
              </div>
              <dl className="udaje">
                <div>
                  <dt className="popisek">{beers.labels.abv}</dt>{" "}
                  <dd>{formatAbv(beer.abv)}</dd>
                </div>{" "}
                <div>
                  <dt className="popisek">{beers.labels.ibu}</dt>{" "}
                  <dd>
                    {beer.ibu}{" "}
                    <abbr className="udaje-jednotka" title={beers.labels.ibuUnitLong}>
                      {beers.labels.ibuUnit}
                    </abbr>
                    <span
                      className="stupnice"
                      style={{ "--podil": beer.ibu / scale } as CSSProperties}
                      aria-hidden="true"
                    />
                  </dd>
                </div>
              </dl>
            </li>
          ))}
        </ol>

        <div className="pivo pivo-sezonni">
          <div className="vzorek vzorek-prazdny" aria-hidden="true">
            <span>+</span>
          </div>
          <p className="pivo-text text-perex">
            {typo(beers.seasonal.text)}{" "}
            <a href={contact.instagram.url} className="odkaz">
              {beers.seasonal.linkLabel}
            </a>
            .
          </p>
        </div>
      </div>
    </section>
  );
}
