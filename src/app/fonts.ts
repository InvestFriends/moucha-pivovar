import localFont from "next/font/local";

// Písma jsou uložená v repozitáři (src/app/fonts, licence OFL vedle nich), sestavení tak
// nezávisí na síti. Tenhle soubor importuje jen layout, testy stránky písma nenačítají.

/** Titulky: Bricolage Grotesque, zúžený tučný řez pro velké velikosti (šířka 75, tučnost 800, opsz 96). */
const display = localFont({
  src: "./fonts/bricolage-grotesque-plakat.woff2",
  weight: "800",
  style: "normal",
  display: "swap",
  variable: "--font-bricolage",
  fallback: ["Arial Narrow", "Impact", "sans-serif"],
});

/** Běžný text a popisky: Instrument Sans, tučnost 400–700. */
const text = localFont({
  src: "./fonts/instrument-sans.woff2",
  weight: "400 700",
  style: "normal",
  display: "swap",
  variable: "--font-instrument",
  fallback: ["system-ui", "sans-serif"],
});

/** Třídy pro <html>: zpřístupní proměnné --font-bricolage a --font-instrument. */
export const fontVariables = `${display.variable} ${text.variable}`;
