// Písmena ď a ť mají háček vedle dříku a titulkové písmo za nimi nechává příliš velkou mezeru
// („Přijď te“). Ve velkých titulcích je to vidět, proto se následující písmeno přitahuje blíž.

/** Místo, kde se mezera stahuje: ď nebo ť, za kterým následuje písmeno. */
export const CARON_GAP = /([ďť])(?=\p{L})/u;

/** Prostrkání za ď a ť v em. Stejnou hodnotu má třída .hacek v globals.css (hlídá test). */
export const CARON_TRACKING = -0.1;
