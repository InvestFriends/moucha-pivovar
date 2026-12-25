// Barvy palety pro výpočty v kódu (barva lišty prohlížeče, čitelné písmo na barvě piva).
// Zdrojem pravdy je @theme v src/app/globals.css; test v palette.test.ts hlídá, že se hodnoty shodují.
export const palette = {
  papir: "#f4f1ea",
  cern: "#14120f",
  sed: "#5c584f",
  rumelka: "#c9311a",
} as const;

export type PaletteColor = keyof typeof palette;
