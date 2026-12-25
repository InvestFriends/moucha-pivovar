import type { CSSProperties } from "react";
import { site } from "@/lib/content";
import { fitLine } from "@/lib/fit";
import { sectionNumber } from "@/lib/numbering";
import Arrow from "./Arrow";
import SectionHead from "./SectionHead";

/** Prostrkání velkých odkazů v em. */
const TRACKING = -0.025;
/** Šipka u odkazu ven: mezera 0,2 em a šipka 0,5 em (viz .velky-odkaz v globals.css). */
const ARROW = 0.7;

/** Kontakt: e-mail a Instagram vysázené tak velké, jak dovolí šířka listu. */
export default function Contact() {
  const { contact } = site;
  const handle = `@${contact.instagram.handle}`;
  // Oba odkazy mají stejně velké písmo; velikost určuje ten širší.
  const linksStyle = {
    "--sirka": Math.max(
      fitLine(contact.email, { tracking: TRACKING }).width,
      fitLine(handle, { tracking: TRACKING }).width + ARROW,
    ),
    "--prostrkani": TRACKING,
  } as CSSProperties;

  return (
    <section id="kontakt" className="oddil" aria-labelledby="kontakt-nadpis">
      <div className="list">
        <SectionHead
          id="kontakt-nadpis"
          number={sectionNumber(site.nav, "#kontakt")}
          kicker={contact.kicker}
          title={contact.heading}
        />

        <ul className="kontakty" style={linksStyle}>
          <li>
            <span className="popisek">{contact.emailLabel}</span>
            <p className="kontakt-obal">
              <a href={`mailto:${contact.email}`} className="velky-odkaz">
                {contact.email}
              </a>
            </p>
          </li>
          <li>
            <span className="popisek">{contact.instagram.label}</span>
            <p className="kontakt-obal">
              <a href={contact.instagram.url} className="velky-odkaz">
                {handle}
                <Arrow direction="up-right" />
              </a>
            </p>
          </li>
        </ul>
      </div>
    </section>
  );
}
