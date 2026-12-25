import { site } from "@/lib/content";
import { type FitOptions, fitLine } from "@/lib/fit";
import { formatDays, formatTimeRange, typo } from "@/lib/format";
import { closedDays } from "@/lib/hours-board";
import HoursBoard from "./HoursBoard";
import SectionTitle from "./SectionTitle";

const DISPLAY: FitOptions = { uppercase: true };
/** Mezera mezi dny a časem a místo pro mouchu, která si sedá vedle dnešního dne (viz .tabule-moucha). */
const ROW_GAP = 1;

/** Kolik čtverčíků potřebuje nejširší řádek tabule: dny, mezera a hodiny (nebo slovo „zavřeno“). */
function boardWidth(rows: [days: string, hours: string][]): number {
  const widest = Math.max(
    ...rows.map(([days, hours]) => fitLine(days, DISPLAY).advance + fitLine(hours, DISPLAY).advance),
  );
  return Math.round((widest + ROW_GAP) * 1000) / 1000;
}

/** Návštěva: adresa, otevírací doba jako výčepní tabule a rezervace. */
export default function Visit() {
  const { visit, contact } = site;
  const { rules, labels } = visit.hours;
  const closed = closedDays(rules);
  const rows: [string, string][] = rules.map((rule) => [formatDays(rule.days), formatTimeRange(rule.open, rule.close)]);
  if (closed.length > 0) rows.push([formatDays(closed), labels.closed]);

  return (
    <section id="navstivte" className="oddil" aria-labelledby="navstivte-nadpis">
      <div className="sazba">
        <div className="navsteva-hlava">
          <SectionTitle id="navstivte-nadpis" kicker={visit.kicker}>
            {visit.heading}
          </SectionTitle>
          <div className="adresa">
            <h3 className="popisek">{visit.address.heading}</h3>
            <address>
              {visit.address.lines.map((line, index) => (
                <span key={index}>{line}</span>
              ))}
            </address>
          </div>
        </div>

        <HoursBoard heading={visit.hours.heading} rules={rules} labels={labels} width={boardWidth(rows)} />

        <div className="rezervace">
          <h3 className="nadpis">{typo(visit.reservations.heading)}</h3>
          <div>
            <p className="perex">{typo(visit.reservations.text)}</p>
            <a href={`mailto:${contact.email}`} className="odkaz">
              {contact.email}
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
