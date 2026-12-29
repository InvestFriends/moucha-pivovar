import type { CSSProperties } from "react";
import { widestWord } from "@/lib/fit";
import { typo } from "@/lib/format";

type Props = {
  /** id nadpisu, na které se odkazuje aria-labelledby oddílu */
  id: string;
  /** rubrika nad nadpisem */
  kicker?: string;
  /** úroveň nadpisu; hlavní nadpis (1) má jen stránka, která nemá úvodní plakát */
  level?: 1 | 2;
  children: string;
};

/**
 * Nadpis oddílu verzálkami titulkového písma. Smí se zalomit jen v mezerách, proto se jeho
 * velikost řídí nejdelším slovem: to se do sloupce musí vejít celé, ať je nadpis jakýkoli.
 */
export default function SectionTitle({ id, kicker, level = 2, children }: Props) {
  const title = typo(children);
  const Heading = level === 1 ? "h1" : "h2";
  return (
    <div className="titul-obal">
      {kicker && <p className="popisek popisek-linka">{kicker}</p>}
      <Heading id={id} className="titul" style={{ "--slovo": widestWord(title, { uppercase: true }) } as CSSProperties}>
        {title}
      </Heading>
    </div>
  );
}
