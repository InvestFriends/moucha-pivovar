import { site } from "@/lib/content";
import { typo } from "@/lib/format";
import { FlyMark } from "./Fly";

/** Tiráž: značka, navigace a povinné upozornění. */
export default function SiteFooter() {
  const { footer } = site;
  return (
    <footer className="paticka">
      <div className="list">
        <div className="grid gap-x-(--mezera) gap-y-10 border-t-4 border-cern pt-6 md:grid-cols-12">
          <div className="md:col-span-5 lg:col-span-6">
            <p className="znacka znacka-velka">
              <FlyMark className="znacka-moucha" />
              <span>{site.shortName}</span>
            </p>
            <p className="mt-3 max-w-[24rem] text-sed">{typo(footer.blurb)}</p>
          </div>

          <nav aria-labelledby="paticka-navigace" className="md:col-span-3">
            <h2 id="paticka-navigace" className="popisek">
              {footer.navHeading}
            </h2>
            <ul className="mt-2">
              {site.nav.map((item) => (
                <li key={item.href}>
                  <a href={item.href} className="paticka-odkaz">
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <div className="flex items-start gap-4 md:col-span-4 lg:col-span-3">
            <span className="vek" aria-hidden="true">
              {footer.ageMark}
            </span>
            <p className="max-w-[16rem]">{typo(footer.legal)}</p>
          </div>
        </div>

        <p className="popisek mt-12 border-t border-cern py-4 text-sed">
          © {site.name}. {footer.rights}
        </p>
      </div>
    </footer>
  );
}
