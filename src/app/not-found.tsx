import type { Metadata } from "next";
import Link from "next/link";
import Arrow from "@/components/Arrow";
import Fly from "@/components/Fly";
import SectionTitle from "@/components/SectionTitle";
import { site } from "@/lib/content";
import { typo } from "@/lib/format";

export const metadata: Metadata = {
  title: `${site.notFound.kicker} | ${site.name}`,
};

/** Adresa, která na webu není: žlutý arch se značkou, větou a cestou zpět na úvod. */
export default function NotFound() {
  const { notFound } = site;

  return (
    <>
      <header className="hlavicka">
        <div className="sazba hlavicka-radek">
          <Link href="/" className="znacka">
            <Fly className="moucha-na-papire" />
            <span>{site.name}</span>
          </Link>
        </div>
      </header>

      <main className="nenalezeno">
        <div className="sazba nenalezeno-arch">
          <SectionTitle id="nenalezeno-nadpis" kicker={`404 · ${notFound.kicker}`} level={1}>
            {notFound.heading}
          </SectionTitle>
          <p className="perex">{typo(notFound.text)}</p>
          <Link href="/" className="tlacitko tlacitko-plne">
            {notFound.back}
            <Arrow direction="right" />
          </Link>
          <Fly className="nenalezeno-moucha" />
        </div>
      </main>
    </>
  );
}
