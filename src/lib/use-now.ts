"use client";

import { useSyncExternalStore } from "react";

// Čas se zjišťuje až v prohlížeči. Stránka je předem vygenerovaná, takže čas ze sestavení
// by byl u návštěvníka dávno neplatný.

function subscribe(onChange: () => void): () => void {
  const timer = window.setInterval(onChange, 20_000);
  document.addEventListener("visibilitychange", onChange);
  return () => {
    window.clearInterval(timer);
    document.removeEventListener("visibilitychange", onChange);
  };
}

const currentMinute = (): number | null => Math.floor(Date.now() / 60_000);
const unknown = (): number | null => null;

/** Aktuální čas s přesností na minuty. Na serveru a před oživením stránky vrací null. */
export function useNow(): Date | null {
  const minute = useSyncExternalStore(subscribe, currentMinute, unknown);
  return minute === null ? null : new Date(minute * 60_000);
}
