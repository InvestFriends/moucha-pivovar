import type { CSSProperties } from "react";
import { site } from "@/lib/content";
import { typo } from "@/lib/format";
import { sectionNumber } from "@/lib/numbering";
import { FlyEngraving } from "./Fly";
import SectionHead from "./SectionHead";

/** Příběh pivovaru: perex s iniciálou, text ve sloupci a pod ním čtyři údaje velkými číslicemi. */
export default function Story() {
  const { about } = site;
  const last = about.paragraphs.length - 1;
  // Všechny údaje mají stejně velké písmo; velikost určuje ten nejdelší, aby se vešel do sloupce.
  const longest = Math.max(...about.facts.map((fact) => fact.value.length));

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

        <dl className="cisla" style={{ "--znaku": longest } as CSSProperties}>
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
