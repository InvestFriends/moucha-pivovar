import { site } from "@/lib/content";
import { typo } from "@/lib/format";
import Fly from "./Fly";

/** Patička: značka, navigace, upozornění na věk a tiráž. */
export default function SiteFooter() {
  const { footer } = site;

  return (
    <footer className="paticka na-tmave">
      <div className="sazba paticka-mrizka">
        <div>
          <p className="znacka">
            <Fly className="moucha-na-cerne" />
            <span>{site.name}</span>
          </p>
          <p className="paticka-popis">{typo(footer.blurb)}</p>
        </div>
        <nav aria-labelledby="paticka-navigace">
          <h2 id="paticka-navigace" className="popisek">
            {footer.navHeading}
          </h2>
          <ul>
            {site.nav.map((item, index) => (
              <li key={index}>
                <a href={item.href}>{item.label}</a>
              </li>
            ))}
          </ul>
        </nav>
        <div className="paticka-vek">
          <p className="odznak" aria-hidden="true">
            {footer.ageMark}
          </p>
          <p>{typo(footer.legal)}</p>
        </div>
      </div>
      <div className="sazba">
        <div className="paticka-tiraz">
          <p>
            © {site.name}. {footer.rights}
          </p>
          <a href="#" className="paticka-nahoru">
            {footer.toTop}
            <svg className="sipka" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
              <path d="M12 21V4M5 11l7-7 7 7" fill="none" stroke="currentColor" strokeWidth="3.5" />
            </svg>
          </a>
        </div>
      </div>
    </footer>
  );
}
