import type { CSSProperties } from "react";
import { site } from "@/lib/content";
import { sectionNumber } from "@/lib/numbering";
import Arrow from "./Arrow";
import SectionHead from "./SectionHead";

/** Kontakt: e-mail a Instagram vysázené tak velké, jak dovolí šířka listu. */
export default function Contact() {
  const { contact } = site;
  const handle = `@${contact.instagram.handle}`;
  // Oba odkazy mají stejně velké písmo; velikost určuje ten delší.
  const longest = Math.max(contact.email.length, handle.length);

  return (
    <section id="kontakt" className="oddil" aria-labelledby="kontakt-nadpis">
      <div className="list">
        <SectionHead
          id="kontakt-nadpis"
          number={sectionNumber(site.nav, "#kontakt")}
          kicker={contact.kicker}
          title={contact.heading}
        />

        <ul className="kontakty" style={{ "--znaku": longest } as CSSProperties}>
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
