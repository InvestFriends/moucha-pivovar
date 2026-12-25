import localFont from "next/font/local";

// Písma jsou uložená v repozitáři (src/app/fonts) i s licencemi OFL, sestavení tak nezávisí na síti.
// Tento soubor smí importovat jen layout.tsx, aby testy stránky písma nenačítaly.

/** Titulky, názvy piv a velké číslice: Young Serif, tučná renesanční antikva se skákavými číslicemi. */
export const titulek = localFont({
  src: "./fonts/young-serif.woff2",
  weight: "400",
  style: "normal",
  display: "swap",
  variable: "--font-young-serif",
  adjustFontFallback: "Times New Roman",
});

/** Odstavce: Newsreader, proměnné písmo s osou optické velikosti (16–72) a duktu (400–700). */
export const text = localFont({
  src: "./fonts/newsreader.woff2",
  weight: "400 700",
  style: "normal",
  display: "swap",
  variable: "--font-newsreader",
  adjustFontFallback: "Times New Roman",
});

/** Údaje, popisky a navigace: Chivo Mono (400–600). */
export const udaje = localFont({
  src: "./fonts/chivo-mono.woff2",
  weight: "400 600",
  style: "normal",
  display: "swap",
  variable: "--font-chivo-mono",
  adjustFontFallback: false,
});
