import { Fragment } from "react";

// Písmena ď a ť mají háček vedle dříku a titulkové písmo za nimi nechává příliš velkou mezeru
// („Přijď te“). Ve velkých titulcích je to vidět, proto se následující písmeno přitahuje blíž.
const CARON = /([ďť])(?=\p{L})/u;

/** Text titulku s vyrovnanou mezerou za ď a ť. Obsah textu se nemění. */
export default function Kerned({ children }: { children: string }) {
  const parts = children.split(CARON);
  if (parts.length === 1) return children;
  return parts.map((part, index) =>
    index % 2 === 1 ? (
      <span key={index} className="hacek">
        {part}
      </span>
    ) : (
      <Fragment key={index}>{part}</Fragment>
    ),
  );
}
