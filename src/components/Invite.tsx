import type { CSSProperties } from "react";
import { site } from "@/lib/content";
import { fitLine, widestWord, type FitOptions } from "@/lib/fit";
import { typo } from "@/lib/format";
import Arrow from "./Arrow";
import Kerned from "./Kerned";

/** Sazba nadpisu: prostrkání v em a stažená mezera za ď a ť (komponenta Kerned). */
const HEADING: FitOptions = { tracking: -0.03, carons: true };

/** Pozvánka do taproomu: jediná plocha celá v přímé barvě, sázená jako plakát. */
export default function Invite() {
  const { invite } = site;
  const title = typo(invite.heading);
  // Od tabletu je nadpis na jednom řádku přes celou šířku, na telefonu ho drží nejširší slovo.
  const heading = fitLine(title, HEADING);
  const headingStyle = {
    "--sirka": heading.width,
    "--slovo": widestWord(title, HEADING),
    "--odsazeni": heading.inset,
    "--prostrkani": HEADING.tracking,
  } as CSSProperties;
  return (
    <section className="pozvanka" aria-labelledby="pozvanka-nadpis">
      <div className="list grid gap-x-(--mezera) gap-y-8 lg:grid-cols-12 lg:items-end">
        <div className="pozvanka-obal lg:col-span-12">
          <h2 id="pozvanka-nadpis" className="pozvanka-nadpis font-titulek" style={headingStyle}>
            <Kerned>{title}</Kerned>
          </h2>
        </div>
        <p className="text-perex max-w-[30rem] lg:col-span-5 lg:col-start-4">{typo(invite.text)}</p>
        <p className="lg:col-span-4 lg:justify-self-end">
          <a href={invite.cta.href} className="tlacitko tlacitko-papir">
            {invite.cta.label}
            <Arrow direction="down" />
          </a>
        </p>
      </div>
    </section>
  );
}
