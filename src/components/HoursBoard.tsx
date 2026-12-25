"use client";

import type { CSSProperties } from "react";
import type { HoursRule } from "@/lib/content";
import { formatDays, formatDaysLong, formatTimeRange, formatTimeRangeLong } from "@/lib/format";
import { closedDays, todayRow } from "@/lib/hours-board";
import { useOpeningStatus } from "@/lib/use-opening-status";
import Fly from "./Fly";
import OpeningStatus from "./OpeningStatus";

type Props = {
  heading: string;
  rules: HoursRule[];
  /** today: značka dnešního řádku pro čtečky; closed: text u dnů, kdy je zavřeno */
  labels: { today: string; closed: string };
  /** šířka nejširšího řádku ve čtverčících titulkového písma; podle ní se řídí velikost písma tabule */
  width: number;
};

/**
 * Otevírací doba jako výčepní tabule: řádek na každé pravidlo a na konci řádek pro dny, kdy je
 * zavřeno. Tabule je úplná už v předem vygenerované stránce; v prohlížeči si na řádek
 * s dnešním dnem sedne moucha.
 */
export default function HoursBoard({ heading, rules, labels, width }: Props) {
  const opening = useOpeningStatus(rules);
  const today = opening ? todayRow(rules, opening.prague.weekday, opening.prague.minutes) : null;
  const closed = closedDays(rules);

  const days = (list: number[], isToday: boolean) => (
    <dt>
      {/* Zkratky jsou pro oko, čtečka dostane dny celými slovy. */}
      <span aria-hidden="true">{formatDays(list)}</span>
      <span className="sr-only">
        {formatDaysLong(list)}
        {isToday && ` (${labels.today})`}
      </span>
      {isToday && <Fly className="moucha-na-cerne tabule-moucha" />}
    </dt>
  );

  return (
    <div className="tabule">
      <div className="tabule-hlava">
        <h3 className="tabule-nadpis">{heading}</h3>
        <div className="tabule-stav">
          <OpeningStatus rules={rules} />
        </div>
      </div>
      <dl className="tabule-radky" style={{ "--sirka": width } as CSSProperties}>
        {rules.map((rule, index) => (
          <div key={rule.days.join()} className="tabule-radek" data-today={today === index || undefined}>
            {days(rule.days, today === index)}
            <dd>
              <span aria-hidden="true">{formatTimeRange(rule.open, rule.close)}</span>
              <span className="sr-only">{formatTimeRangeLong(rule.open, rule.close)}</span>
            </dd>
          </div>
        ))}
        {closed.length > 0 && (
          <div className="tabule-radek tabule-radek-zavreno" data-today={today === "closed" || undefined}>
            {days(closed, today === "closed")}
            <dd>{labels.closed}</dd>
          </div>
        )}
      </dl>
    </div>
  );
}
