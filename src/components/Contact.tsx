import type { CSSProperties } from "react";
import { site } from "@/lib/content";
import { fitLine } from "@/lib/fit";
import SectionTitle from "./SectionTitle";

/** Proměnné pro řádek roztažený přesně na šířku sloupce (.rozpal v globals.css). */
function fitStyle(text: string): CSSProperties {
  const { width, inset } = fitLine(text);
  return { "--sirka": width, "--odsazeni": inset } as CSSProperties;
}

/** Kontakt: e-mail a Instagram přes celou šířku žluté plochy. */
export default function Contact() {
  const { contact } = site;
  const handle = `@${contact.instagram.handle}`;

  return (
    <section id="kontakt" className="oddil kontakt" aria-labelledby="kontakt-nadpis">
      <div className="sazba">
        <SectionTitle id="kontakt-nadpis" kicker={contact.kicker}>
          {contact.heading}
        </SectionTitle>
        <ul className="kontakt-radky" role="list">
          <li>
            <span className="popisek">{contact.emailLabel}</span>
            <a href={`mailto:${contact.email}`} className="rozpal" style={fitStyle(contact.email)}>
              {contact.email}
            </a>
          </li>
          <li>
            <span className="popisek">{contact.instagram.label}</span>
            <a href={contact.instagram.url} className="rozpal" style={fitStyle(handle)}>
              {handle}
            </a>
          </li>
        </ul>
      </div>
    </section>
  );
}
