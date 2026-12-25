import type { ReactNode } from "react";
import { typo } from "@/lib/format";
import Kerned from "./Kerned";

type Props = {
  /** id nadpisu, na které se odkazuje aria-labelledby oddílu */
  id: string;
  number: string | null;
  kicker: string;
  title: string;
  /** úvodní odstavec vedle nadpisu */
  children?: ReactNode;
};

/** Záhlaví číslovaného oddílu: silná linka, v úzkém sloupci číslo a rubrika, v širokém nadpis. */
export default function SectionHead({ id, number, kicker, title, children }: Props) {
  return (
    <header className="grid gap-x-(--mezera) gap-y-3 border-t-4 border-cern pt-3 lg:grid-cols-12 lg:pt-4">
      <p className="popisek lg:col-span-3">
        {number && (
          <>
            <span className="text-rumelka">{number}</span>
            <span aria-hidden="true"> — </span>
          </>
        )}
        {kicker}
      </p>
      <h2 id={id} className="font-titulek text-oddil lg:col-span-9 lg:-mt-2">
        <Kerned>{typo(title)}</Kerned>
      </h2>
      {children && <div className="lg:col-span-6 lg:col-start-4">{children}</div>}
    </header>
  );
}
