import type { CSSProperties } from "react";
import { site } from "@/lib/content";
import { formatAbv, typo } from "@/lib/format";
import Arrow from "./Arrow";
import { FlyEngraving } from "./Fly";
import OpeningStamp from "./OpeningStamp";

/**
 * Úvod jako titulní strana listu: řádek s údaji, název přes celou šířku (na jednom písmenu sedí
 * moucha), dvojitá linka a pod ní titulní zpráva, denní razítko a přehled piv na čepu.
 */
export default function Masthead() {
  const { hero, beers, visit } = site;
  // První řádek adresy je název podniku, zbytek je místo.
  const place = visit.address.lines.slice(1).join(" · ");

  return (
    <section className="uvod" aria-labelledby="titul">
      <div className="list">
        <div className="popisek flex flex-wrap justify-between gap-x-6 gap-y-1 py-3">
          <p>{site.tagline}</p>
          <p className="max-sm:hidden">{place}</p>
          <p>
            {hero.established} {site.founded}
          </p>
        </div>

        <div className="titul-obal">
          <h1 id="titul" className="titul" style={{ "--znaku": site.shortName.length } as CSSProperties}>
            {site.shortName}
            <span className="titul-moucha" aria-hidden="true">
              <FlyEngraving />
            </span>
          </h1>
        </div>

        <div className="linka-dvojita" />

        <div className="uvod-mrizka">
          <p className="uvod-zprava font-titulek text-titulni">{typo(site.claim)}</p>

          <div className="uvod-akce">
            <a href={hero.primaryCta.href} className="tlacitko">
              {hero.primaryCta.label}
              <Arrow direction="down" />
            </a>
            <a href={hero.secondaryCta.href} className="odkaz-sipka">
              {hero.secondaryCta.label}
              <Arrow direction="down" />
            </a>
          </div>

          <OpeningStamp rules={visit.hours.rules} place={place} className="uvod-razitko" />

          <div className="uvod-cep">
            <p className="popisek border-b border-cern pb-2">{hero.onTap}</p>
            <ol>
              {beers.items.map((beer, index) => (
                <li key={beer.slug}>
                  <a href={`#${beer.slug}`} className="cep-polozka">
                    <span className="cep-cislo" aria-hidden="true">
                      {index + 1}
                    </span>
                    <span className="cep-nazev lining-nums">{beer.name}</span>
                    <span className="cep-udaj">{formatAbv(beer.abv)}</span>
                    <span className="cep-styl">{beer.style}</span>
                  </a>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </div>
    </section>
  );
}
