import type { CSSProperties } from "react";
import { site } from "@/lib/content";
import { typo } from "@/lib/format";
import Arrow from "./Arrow";
import Kerned from "./Kerned";

/** Pozvánka do taproomu: jediná plocha celá v přímé barvě, sázená jako plakát. */
export default function Invite() {
  const { invite } = site;
  return (
    <section className="pozvanka" aria-labelledby="pozvanka-nadpis">
      <div className="list grid gap-x-(--mezera) gap-y-8 lg:grid-cols-12 lg:items-end">
        <div className="pozvanka-obal lg:col-span-12">
          <h2
            id="pozvanka-nadpis"
            className="pozvanka-nadpis font-titulek"
            style={{ "--znaku": invite.heading.length } as CSSProperties}
          >
            <Kerned>{invite.heading}</Kerned>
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
