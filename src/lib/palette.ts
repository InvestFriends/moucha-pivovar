// Tiskové barvy plakátu. Stejné hodnoty mají proměnné --color-* v src/app/globals.css;
// shodu hlídá test, aby se obě místa nerozešla.

export const palette = {
  /** sytá ležáková žlutá, hlavní plocha */
  pivo: "#ffc61a",
  /** teplá tisková čerň */
  tus: "#15120e",
  /** papír a pěna */
  pena: "#fffaeb",
  /** rumělka: nálepka, muší oči, pozvánka */
  rumelka: "#d42a12",
} as const;

export type PaletteColor = keyof typeof palette;
