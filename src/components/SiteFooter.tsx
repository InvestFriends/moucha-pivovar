import { site } from "@/lib/content";
import { typo } from "@/lib/format";
import { sectionNumber } from "@/lib/numbering";
import Arrow from "./Arrow";
import { FlyMark } from "./Fly";

/** Tiráž na patě listu, tištěná negativně: značka, číslovaná navigace a povinné upozornění. */
export default function SiteFooter() {
  const { footer } = site;
  return (
    <footer className="paticka">
      <div className="list">
        <div className="paticka-mrizka">
          <div className="paticka-znacka">
            <p className="znacka znacka-velka">
              <FlyMark className="znacka-moucha" />
              <span>{site.shortName}</span>
            </p>
            <p className="text-linka mt-3 max-w-[24rem]">{typo(footer.blurb)}</p>
          </div>

          <nav aria-labelledby="paticka-navigace" className="paticka-navigace">
            <h2 id="paticka-navigace" className="popisek text-linka">
              {footer.navHeading}
            </h2>
            <ul className="mt-1">
              {site.nav.map((item) => (
                <li key={item.href}>
                  <a href={item.href} className="paticka-odkaz">
                    <span aria-hidden="true">{sectionNumber(site.nav, item.href)}</span>
                    <span>{item.label}</span>
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <div className="paticka-vek flex items-start gap-4">
            <span className="vek" aria-hidden="true">
              {footer.ageMark}
            </span>
            <p className="max-w-[16rem]">{typo(footer.legal)}</p>
          </div>
        </div>

        <div className="paticka-spodek">
          <p className="popisek">
            © {site.name}. {footer.rights}
          </p>
          <a href="#" className="paticka-nahoru popisek">
            {footer.toTop}
            <Arrow direction="up" />
          </a>
        </div>
      </div>
    </footer>
  );
}
