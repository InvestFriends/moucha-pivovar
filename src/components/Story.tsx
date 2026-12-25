import type { CSSProperties } from "react";
import { site } from "@/lib/content";
import { type FitOptions, fitLine } from "@/lib/fit";
import { typo } from "@/lib/format";
import { splitFirstSentence } from "@/lib/text";
import SectionTitle from "./SectionTitle";

const DISPLAY: FitOptions = { uppercase: true };

/** Příběh pivovaru na tmavé ploše a pod ním údaje jako výsledková tabule. */
export default function Story() {
  const { about } = site;
  const lastParagraph = about.paragraphs.length - 1;
  // Údaje se sázejí co největší: na telefonu se řídí nejširším z nich, na počítači jejich součtem.
  const widths = about.facts.map((fact) => fitLine(fact.value, DISPLAY).advance);
  const factsStyle = {
    "--nejsirsi": Math.round(Math.max(...widths) * 1000) / 1000,
    "--soucet": Math.round(widths.reduce((sum, width) => sum + width, 0) * 1000) / 1000,
    "--pocet": about.facts.length,
  } as CSSProperties;

  return (
    <section id="o-nas" className="oddil na-tmave" aria-labelledby="o-nas-nadpis">
      <div className="sazba">
        <SectionTitle id="o-nas-nadpis" kicker={about.kicker}>
          {about.heading}
        </SectionTitle>

        <div className="pribeh">
          {about.paragraphs.map((paragraph, index) => {
            // Poslední odstavec je heslo; jeho první věta stojí na vlastním řádku.
            if (index === lastParagraph && index > 1) {
              const [first, rest] = splitFirstSentence(paragraph);
              return (
                <p key={paragraph} className="heslo">
                  <span>{typo(first)}</span>
                  {rest && (
                    <>
                      {" "}
                      <span>{typo(rest)}</span>
                    </>
                  )}
                </p>
              );
            }
            return (
              <p key={paragraph} className={index === 0 ? "perex" : "odstavec"}>
                {typo(paragraph)}
              </p>
            );
          })}
        </div>

        <dl className="cisla" style={factsStyle}>
          {about.facts.map((fact) => (
            <div key={fact.label}>
              <dt className="popisek">{typo(fact.label)}</dt>
              <dd>{fact.value}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
