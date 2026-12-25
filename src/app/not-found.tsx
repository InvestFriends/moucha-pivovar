import type { Metadata } from "next";
import Link from "next/link";
import Arrow from "@/components/Arrow";
import { FlyMark } from "@/components/Fly";
import Kerned from "@/components/Kerned";
import { site } from "@/lib/content";
import { typo } from "@/lib/format";

export const metadata: Metadata = {
  title: `${site.notFound.kicker} | ${site.name}`,
};

/** Adresa, která na webu není: stejný list, jen se značkou a cestou zpět na úvod. */
export default function NotFound() {
  const { notFound } = site;

  return (
    <>
      <header className="hlavicka">
        <div className="list flex h-(--hlavicka) items-center">
          <Link href="/" className="znacka">
            <FlyMark className="znacka-moucha" />
            <span>{site.name}</span>
          </Link>
        </div>
      </header>

      <main className="list nenalezeno">
        <div className="border-t-4 border-cern pt-3 lg:pt-4">
          <p className="popisek">
            <span className="text-rumelka">404</span>
            <span aria-hidden="true"> — </span>
            {notFound.kicker}
          </p>
          <h1 className="font-titulek text-oddil mt-3 lg:mt-5">
            <Kerned>{typo(notFound.heading)}</Kerned>
          </h1>
          <p className="text-perex mt-6 max-w-[34rem] lg:mt-8">{typo(notFound.text)}</p>
          <p className="mt-8 lg:mt-10">
            <Link href="/" className="tlacitko">
              {notFound.back}
              <Arrow />
            </Link>
          </p>
        </div>
      </main>
    </>
  );
}
