import { type CSSProperties, Fragment } from "react";
import { site } from "@/lib/content";
import { type FitOptions, widestWord } from "@/lib/fit";
import { typo } from "@/lib/format";
import { POSTER_LINE_HEIGHT, posterTitle } from "@/lib/poster";
import Arrow from "./Arrow";
import Fly from "./Fly";
import OpeningStatus from "./OpeningStatus";

const DISPLAY: FitOptions = { uppercase: true };
/** Do nálepky se vejde slovo široké nejvýš tolik čtverčíků; delší slovo písmo v nálepce zmenší. */
const STICKER_WORD = 4.7;

/**
 * Úvod: plakát. Název stojí verzálkami na řádcích roztažených přesně na šířku sloupce. Kde je
 * okno na celý název nízké, zmenší se všechny řádky stejným poměrem a blok zůstane vlevo.
 */
export default function Poster() {
  const { hero, visit } = site;
  // První řádek adresy je název podniku, zbytek je místo.
  const [, ...locality] = visit.address.lines;
  const { lines, ratio, landing } = posterTitle(site.name, site.shortName);
  const last = lines[lines.length - 1];
  const sticker = typo(hero.sticker);
  const stickerScale = Math.round(Math.max(widestWord(sticker, DISPLAY) / STICKER_WORD, 1) * 1000) / 1000;

  return (
    <section className="plakat" aria-labelledby="nazev">
      <div className="sazba plakat-arch" style={{ "--pomer": ratio, "--radkovani": POSTER_LINE_HEIGHT } as CSSProperties}>
        <div className="plakat-zahlavi">
          <p>{site.tagline}</p>
          <p>{locality.join(" · ")}</p>
          <div className="plakat-stav">
            <OpeningStatus rules={visit.hours.rules} href="#navstivte" />
          </div>
        </div>

        <h1 id="nazev" className="napis">
          {lines.map((line, index) => (
            <Fragment key={index}>
              <span
                className="napis-radek"
                style={{ "--sirka": line.width, "--odsazeni": line.inset, "--nad": line.above } as CSSProperties}
              >
                {line.text}
                {line === last && landing && (
                  <span
                    className="pristani"
                    aria-hidden="true"
                    style={{ "--vlevo": landing.left, "--shora": landing.top } as CSSProperties}
                  >
                    <Fly />
                  </span>
                )}
              </span>{" "}
            </Fragment>
          ))}
        </h1>

        <div className="plakat-pata">
          <div className="plakat-heslo">
            <p className="nalepka" style={{ "--slovo": stickerScale } as CSSProperties}>
              <span>{sticker}</span>
            </p>
            <p className="heslo">{typo(site.claim)}</p>
          </div>
          <div className="plakat-tlacitka">
            <a href={hero.primaryCta.href} className="tlacitko tlacitko-plne">
              {hero.primaryCta.label}
              <Arrow />
            </a>
            <a href={hero.secondaryCta.href} className="tlacitko">
              {hero.secondaryCta.label}
              <Arrow />
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
