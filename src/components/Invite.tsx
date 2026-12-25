import { site } from "@/lib/content";
import { typo } from "@/lib/format";
import Arrow from "./Arrow";
import Fly from "./Fly";
import SectionTitle from "./SectionTitle";

/** Pozvánka do taproomu: rumělkový pruh s velkou mouchou. */
export default function Invite() {
  const { invite } = site;

  return (
    <section className="pozvanka" aria-labelledby="pozvanka-nadpis">
      <div className="sazba pozvanka-arch">
        <SectionTitle id="pozvanka-nadpis">{invite.heading}</SectionTitle>
        <p className="perex">{typo(invite.text)}</p>
        <a href={invite.cta.href} className="tlacitko tlacitko-plne">
          {invite.cta.label}
          <Arrow />
        </a>
        <Fly className="moucha-na-cervene pozvanka-moucha" />
      </div>
    </section>
  );
}
