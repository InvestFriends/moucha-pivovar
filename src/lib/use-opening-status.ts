"use client";

import type { HoursRule } from "./content";
import { describeOpeningStatus, getOpeningStatus, pragueTime, type OpeningStatusText, type PragueTime } from "./opening-hours";
import { useNow } from "./use-now";

export type CurrentOpening = {
  /** Stav slovy: „Otevřeno“ a „do 22:00“. */
  text: OpeningStatusText;
  /** Den v týdnu a čas v Praze. */
  prague: PragueTime;
};

/** Stav otevření právě teď. Na serveru a před oživením stránky vrací null, protože čas ještě není znám. */
export function useOpeningStatus(rules: HoursRule[]): CurrentOpening | null {
  const now = useNow();
  if (!now) return null;
  return { text: describeOpeningStatus(getOpeningStatus(rules, now)), prague: pragueTime(now) };
}
