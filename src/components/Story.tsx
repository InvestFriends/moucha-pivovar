import type { CSSProperties } from "react";
import { site } from "@/lib/content";
import { widestLine, type FitOptions } from "@/lib/fit";
import { typo } from "@/lib/format";
import { sectionNumber } from "@/lib/numbering";
import { FlyEngraving } from "./Fly";
import SectionHead from "./SectionHead";

/** Sazba velkých údajů: prostrkání v em a verzálkové číslice. */
const FACTS: FitOptions = { tracking: -0.03, lining: true };

/** Příběh pivovaru: perex s iniciálou, text ve sloupci a pod ním údaje velkými číslicemi. */
export default function Story() {
  const { about } = site;
  const last = about.paragraphs.length - 1;
  // Všechny údaje mají stejně velké písmo; velikost určuje ten nejširší, aby se vešel do sloupce.
  const factsStyle = {
    "--sirka": widestLine(
      about.facts.map((fact) => fact.value),
      FACTS,
    ),
    "--prostrkani": FACTS.tracking,
    // údaje stojí v jedné řadě vedle sebe, na telefonu po dvou
    "--sloupcu-uzke": Math.min(about.facts.length, 2),
    "--sloupcu-siroke": about.facts.length,
  } as CSSProperties;

  return (
    <section id="o-nas" className="oddil" aria-labelledby="o-nas-nadpis">
      <div className="list">
        <SectionHead
          id="o-nas-nadpis"
          number={sectionNumber(site.nav, "#o-nas")}
          kicker={about.kicker}
          title={about.heading}
        />

        <div className="pribeh">
          {about.paragraphs.map((paragraph, index) => (
            <p
              key={paragraph}
              className={index === 0 ? "pribeh-perex" : index === last ? "pribeh-zaver" : "pribeh-odstavec sazba"}
            >
              {typo(paragraph)}
            </p>
          ))}
          <figure className="pribeh-rytina" aria-hidden="true">
            <FlyEngraving />
            <figcaption className="popisek">{about.figure}</figcaption>
          </figure>
        </div>

        <dl className="cisla" style={factsStyle}>
          {about.facts.map((fact) => (
            <div key={fact.label}>
              <dt className="popisek">{fact.label}</dt>
              <dd>{fact.value}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
