import type { CSSProperties } from "react";

// Běžící pás pod úvodem: co je na čepu. Skupina položek se opakuje, aby pás navazoval
// i na širokém monitoru; pro čtečky je určena jen první, ostatní jsou skryté.
// Zastavuje se zaškrtávacím polem (funguje i bez JavaScriptu) a najetím myší;
// při prefers-reduced-motion stojí a ovladač mizí (viz .pas v globals.css).

type Item = { name: string; style: string };

type Props = {
  /** štítek na začátku pásu: „Na čepu“ */
  label: string;
  /** popisek ovladače, který pás zastavuje */
  pauseLabel: string;
  items: Item[];
};

/**
 * Kolikrát se skupina opakuje. Pás se posouvá o jednu skupinu a zbylé musí zakrýt i široký
 * monitor, proto krátký lístek potřebuje opakování víc.
 */
export function tickerCopies(count: number): number {
  return Math.max(4, 1 + Math.ceil(10 / Math.max(count, 1)));
}

function Group({ label, items, hidden }: { label: string; items: Item[]; hidden: boolean }) {
  return (
    <div className="pas-skupina" aria-hidden={hidden || undefined}>
      <span className="pas-stitek" aria-hidden="true">
        {label}
      </span>
      <ul aria-label={label}>
        {items.map((item, index) => (
          <li key={index}>
            <Star />
            <strong>{item.name}</strong> <span>{item.style}</span>
          </li>
        ))}
      </ul>
      <Star />
    </div>
  );
}

function Star() {
  return (
    <svg className="pas-hvezda" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <path d="M12 2v20M3.3 7l17.4 10M3.3 17 20.7 7" fill="none" stroke="currentColor" strokeWidth="4.5" />
    </svg>
  );
}

export default function Ticker({ label, pauseLabel, items }: Props) {
  const copies = tickerCopies(items.length);

  return (
    <div className="pas" style={{ "--kopii": copies, "--polozek": items.length } as CSSProperties}>
      <input type="checkbox" id="pas-stop" className="pas-prepinac" />
      <label htmlFor="pas-stop" className="pas-ovladac">
        <span className="sr-only">{pauseLabel}</span>
        <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
          <path className="pas-ikona-stop" d="M6 4h4.5v16H6zM13.5 4H18v16h-4.5z" />
          <path className="pas-ikona-start" d="M7 4l12 8-12 8z" />
        </svg>
      </label>
      <div className="pas-okno">
        <div className="pas-stopa">
          {Array.from({ length: copies }, (_, index) => (
            <Group key={index} label={label} items={items} hidden={index > 0} />
          ))}
        </div>
      </div>
    </div>
  );
}
