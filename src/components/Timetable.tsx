"use client";

import type { CSSProperties } from "react";
import type { HoursRule } from "@/lib/content";
import { formatDays, formatDaysLong, formatTimeRange } from "@/lib/format";
import { buildTimetable, timePosition } from "@/lib/timetable";
import { useOpeningStatus } from "@/lib/use-opening-status";

type Labels = { days: string; time: string; today: string; now: string };

const percent = (share: number) => `${(share * 100).toFixed(3)}%`;
/** U krajů osy se popisek rysky zarovná dovnitř, aby z ní nevyčníval. */
const edge = (share: number) => (share < 0.08 ? "zacatek" : share > 0.92 ? "konec" : undefined);

/**
 * Otevírací doba jako jízdní řád: dny, hodiny a pruh na časové ose. Tabulka je úplná už v předem
 * vygenerované stránce; v prohlížeči se k ní přidá jen značka dnešního dne a ryska „teď“.
 */
export default function Timetable({ rules, labels }: { rules: HoursRule[]; labels: Labels }) {
  const table = buildTimetable(rules);
  const opening = useOpeningStatus(rules);
  const now = opening ? timePosition(table, opening.prague.minutes) : null;
  const steps = table.ticks.length - 1;

  return (
    <div className="jizdni-rad" style={{ "--dilku": steps } as CSSProperties}>
      <div className="jr-hlava" aria-hidden="true">
        <span>{labels.days}</span>
        <span>{labels.time}</span>
        <span className="jr-osa">
          {table.ticks.map((tick) => (
            <span key={tick.label + tick.position} style={{ left: percent(tick.position) }}>
              {tick.label}
            </span>
          ))}
        </span>
      </div>
      <dl>
        {table.rows.map(({ rule, start, end }) => {
          const today = opening ? rule.days.includes(opening.prague.weekday) : false;
          return (
            <div key={rule.days.join()} className="jr-radek" data-dnes={today || undefined}>
              <dt>
                <abbr title={formatDaysLong(rule.days)}>{formatDays(rule.days)}</abbr>
                {today && <span className="jr-dnes"> {labels.today}</span>}
              </dt>
              <dd>
                <span className="jr-cas">{formatTimeRange(rule.open, rule.close)}</span>
                <span className="jr-graf" aria-hidden="true">
                  <span className="jr-pruh" style={{ left: percent(start), width: percent(end - start) }} />
                  {today && now !== null && (
                    <span className="jr-ted" style={{ left: percent(now) }} data-kraj={edge(now)}>
                      <span>{labels.now}</span>
                    </span>
                  )}
                </span>
              </dd>
            </div>
          );
        })}
      </dl>
    </div>
  );
}
