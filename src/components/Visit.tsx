import { site } from "@/lib/content";
import { typo } from "@/lib/format";
import { sectionNumber } from "@/lib/numbering";
import OpeningStatus from "./OpeningStatus";
import SectionHead from "./SectionHead";
import Timetable from "./Timetable";

/** Návštěva taproomu: adresa a rezervace v úzkém sloupci, otevírací doba jako jízdní řád v širokém. */
export default function Visit() {
  const { visit, contact } = site;
  const { address, hours, reservations } = visit;

  return (
    <section id="navstivte" className="oddil" aria-labelledby="navstivte-nadpis">
      <div className="list">
        <SectionHead
          id="navstivte-nadpis"
          number={sectionNumber(site.nav, "#navstivte")}
          kicker={visit.kicker}
          title={visit.heading}
        />

        <div className="navsteva">
          <div className="navsteva-adresa">
            <h3 className="popisek">{address.heading}</h3>
            <address className="font-titulek text-mezititulek mt-3 lining-nums">
              {address.lines.map((line) => (
                <span key={line} className="block">
                  {line}
                </span>
              ))}
            </address>
          </div>

          <div className="navsteva-hodiny">
            <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
              <h3 className="popisek">{hours.heading}</h3>
              <OpeningStatus rules={hours.rules} />
            </div>
            <Timetable rules={hours.rules} labels={hours.labels} />
          </div>

          <div className="navsteva-rezervace">
            <h3 className="popisek">{reservations.heading}</h3>
            <p className="sazba mt-3">{typo(reservations.text)}</p>
            <p className="mt-4">
              <a href={`mailto:${contact.email}`} className="odkaz font-udaje text-udaj">
                {contact.email}
              </a>
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
