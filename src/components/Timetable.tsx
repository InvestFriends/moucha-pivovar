"use client";

import type { CSSProperties } from "react";
import type { HoursRule } from "@/lib/content";
import { formatDays, formatDaysLong, formatTimeRange } from "@/lib/format";
import { buildTimetable, timetableNow } from "@/lib/timetable";
import { useOpeningStatus } from "@/lib/use-opening-status";

type Labels = { days: string; time: string; today: string; now: string; closed: string };

const percent = (share: number) => `${(share * 100).toFixed(3)}%`;
/** U krajů osy se popisek rysky zarovná dovnitř, aby z ní nevyčníval. */
const edge = (share: number) => (share < 0.08 ? "zacatek" : share > 0.92 ? "konec" : undefined);

/**
 * Otevírací doba jako jízdní řád: dny, hodiny a pruh na časové ose; dny bez otevírací doby mají
 * na konci vlastní řádek „zavřeno“. Tabulka je úplná už v předem vygenerované stránce;
 * v prohlížeči se k ní přidá jen značka dnešního dne a ryska „teď“.
 */
export default function Timetable({ rules, labels }: { rules: HoursRule[]; labels: Labels }) {
  const table = buildTimetable(rules);
  const opening = useOpeningStatus(rules);
  const weekday = opening?.prague.weekday;
  const mark = opening ? timetableNow(table, opening.prague.weekday, opening.prague.minutes) : null;
  const steps = table.ticks.length - 1;
  const todayMark = <span className="jr-dnes"> {labels.today}</span>;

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
        {table.rows.map(({ rule, start, end }, index) => {
          const today = weekday !== undefined && rule.days.includes(weekday);
          return (
            <div key={rule.days.join()} className="jr-radek" data-dnes={today || undefined}>
              <dt>
                <abbr title={formatDaysLong(rule.days)}>{formatDays(rule.days)}</abbr>
                {today && todayMark}
              </dt>
              <dd>
                <span className="jr-cas">{formatTimeRange(rule.open, rule.close)}</span>
                <span className="jr-graf" aria-hidden="true">
                  <span className="jr-pruh" style={{ left: percent(start), width: percent(end - start) }} />
                  {mark?.row === index && (
                    <span className="jr-ted" style={{ left: percent(mark.position) }} data-kraj={edge(mark.position)}>
                      <span>{labels.now}</span>
                    </span>
                  )}
                </span>
              </dd>
            </div>
          );
        })}
        {table.closed.length > 0 && (
          <div className="jr-radek jr-radek-zavreno">
            <dt>
              <abbr title={formatDaysLong(table.closed)}>{formatDays(table.closed)}</abbr>
              {weekday !== undefined && table.closed.includes(weekday) && todayMark}
            </dt>
            <dd>
              <span className="jr-cas">{labels.closed}</span>
              <span className="jr-graf" aria-hidden="true" />
            </dd>
          </div>
        )}
      </dl>
    </div>
  );
}
