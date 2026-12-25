import Nav from "@/components/Nav";
import OpeningStatus from "@/components/OpeningStatus";
import { site } from "@/lib/content";
import { formatAbv, formatDays, formatDaysLong, formatTimeRange, typo } from "@/lib/format";
import { isPublic, siteUrl } from "@/lib/site-url";
import { breweryJsonLd, jsonLdScript } from "@/lib/structured-data";

export default function Home() {
  const { beers, about, invite, visit, contact, footer } = site;

  return (
    <main>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLdScript(breweryJsonLd(site, isPublic ? siteUrl : null)) }}
      />
      <Nav />

      {/* Hero */}
      <section className="relative min-h-screen flex items-center justify-center overflow-hidden">
        {/* Background pattern */}
        <div
          className="absolute inset-0 opacity-10"
          style={{
            backgroundImage: `radial-gradient(circle at 25px 25px, #d97706 2px, transparent 0), radial-gradient(circle at 75px 75px, #d97706 2px, transparent 0)`,
            backgroundSize: "100px 100px",
          }}
        />
        {/* Gradient overlay */}
        <div className="absolute inset-0 bg-gradient-to-b from-stone-950 via-stone-950/80 to-stone-950" />

        <div className="relative z-10 text-center px-6 max-w-4xl mx-auto">
          {/* Hop icon */}
          <div className="flex justify-center mb-8">
            <svg className="w-16 h-16 text-amber-600" fill="currentColor" viewBox="0 0 100 100" aria-hidden="true">
              <circle cx="50" cy="50" r="12" />
              <ellipse cx="30" cy="30" rx="10" ry="14" transform="rotate(-30 30 30)" />
              <ellipse cx="70" cy="30" rx="10" ry="14" transform="rotate(30 70 30)" />
              <ellipse cx="25" cy="55" rx="10" ry="14" transform="rotate(-10 25 55)" />
              <ellipse cx="75" cy="55" rx="10" ry="14" transform="rotate(10 75 55)" />
              <ellipse cx="40" cy="75" rx="10" ry="14" transform="rotate(20 40 75)" />
              <ellipse cx="62" cy="75" rx="10" ry="14" transform="rotate(-20 62 75)" />
              <line x1="50" y1="10" x2="50" y2="20" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
            </svg>
          </div>

          <div className="text-amber-600 uppercase tracking-[0.4em] text-sm mb-4 font-semibold">
            {site.tagline}
          </div>
          <h1 className="font-serif text-7xl md:text-9xl text-amber-400 mb-6 leading-none">
            {site.shortName}
          </h1>
          <div className="w-24 h-px bg-amber-700 mx-auto mb-6" />
          <p className="text-stone-400 text-xl max-w-xl mx-auto mb-10 leading-relaxed">
            {typo(site.claim)}
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <a href={site.hero.primaryCta.href} className="btn-primary">
              {site.hero.primaryCta.label}
            </a>
            <a href={site.hero.secondaryCta.href} className="btn-outline">
              {site.hero.secondaryCta.label}
            </a>
          </div>
        </div>

        {/* Scroll hint */}
        <div className="absolute bottom-10 left-1/2 -translate-x-1/2 text-stone-600 animate-bounce">
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
          </svg>
        </div>
      </section>

      {/* Beers */}
      <section id="piva" className="py-24 px-6">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <div className="text-amber-600 uppercase tracking-[0.4em] text-xs mb-3">{beers.kicker}</div>
            <h2 className="section-title">{beers.heading}</h2>
            <p className="section-subtitle max-w-xl mx-auto">{typo(beers.intro)}</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {beers.items.map((beer) => (
              <div
                key={beer.slug}
                id={beer.slug}
                className="border border-stone-800 bg-stone-900/50 p-8 hover:border-amber-800 transition-colors group"
              >
                <div className="flex items-start gap-6">
                  <div
                    className="w-14 h-14 rounded-full shrink-0 opacity-80 group-hover:opacity-100 transition-opacity"
                    style={{ backgroundColor: beer.color }}
                  />
                  <div>
                    <div className="flex items-baseline gap-3 mb-1">
                      <h3 className="font-serif text-2xl text-stone-100">{beer.name}</h3>
                    </div>
                    <div className="flex gap-4 text-xs uppercase tracking-widest text-stone-500 mb-4">
                      <span>{beer.style}</span>
                      <span>•</span>
                      <span>{formatAbv(beer.abv)} ABV</span>
                      <span>•</span>
                      <span>{beer.ibu} IBU</span>
                    </div>
                    <p className="text-stone-400 leading-relaxed text-sm">{typo(beer.description)}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <p className="text-center text-stone-500 text-sm mt-12">
            {typo(beers.seasonal.text)}{" "}
            <a href={contact.instagram.url} className="text-amber-600 hover:text-amber-400">
              {beers.seasonal.linkLabel}
            </a>
            .
          </p>
        </div>
      </section>

      {/* Divider */}
      <div className="max-w-6xl mx-auto px-6">
        <div className="border-t border-stone-800" />
      </div>

      {/* About */}
      <section id="o-nas" className="py-24 px-6">
        <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-16 items-center">
          {/* Text */}
          <div>
            <div className="text-amber-600 uppercase tracking-[0.4em] text-xs mb-3">{about.kicker}</div>
            <h2 className="section-title">{about.heading}</h2>
            <div className="space-y-4 text-stone-400 leading-relaxed">
              {about.paragraphs.map((paragraph) => (
                <p key={paragraph}>{typo(paragraph)}</p>
              ))}
            </div>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-2 gap-6">
            {about.facts.map((fact) => (
              <div
                key={fact.label}
                className="border border-stone-800 p-8 text-center hover:border-amber-800 transition-colors"
              >
                <div className="font-serif text-4xl text-amber-400 mb-2">{fact.value}</div>
                <div className="text-stone-500 text-xs uppercase tracking-widest">{fact.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA banner */}
      <section className="py-20 px-6 bg-stone-900 border-y border-stone-800">
        <div className="max-w-3xl mx-auto text-center">
          <h2 className="font-serif text-4xl text-amber-400 mb-4">{invite.heading}</h2>
          <p className="text-stone-400 mb-8">{typo(invite.text)}</p>
          <a href={invite.cta.href} className="btn-primary">
            {invite.cta.label}
          </a>
        </div>
      </section>

      {/* Visit */}
      <section id="navstivte" className="py-24 px-6">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <div className="text-amber-600 uppercase tracking-[0.4em] text-xs mb-3">{visit.kicker}</div>
            <h2 className="section-title">{visit.heading}</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="border border-stone-800 p-8 hover:border-amber-800 transition-colors">
              <div className="text-amber-600 mb-4">
                <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
              </div>
              <h3 className="font-serif text-xl text-stone-100 mb-2">{visit.address.heading}</h3>
              <p className="text-stone-400 text-sm leading-relaxed">
                {visit.address.lines.map((line) => (
                  <span key={line} className="block">
                    {line}
                  </span>
                ))}
              </p>
            </div>

            <div className="border border-stone-800 p-8 hover:border-amber-800 transition-colors">
              <div className="text-amber-600 mb-4">
                <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <h3 className="font-serif text-xl text-stone-100 mb-2">{visit.hours.heading}</h3>
              <dl className="text-stone-400 text-sm space-y-1">
                {visit.hours.rules.map((rule) => (
                  <div key={rule.days.join()} className="flex justify-between">
                    <dt>
                      <abbr title={formatDaysLong(rule.days)} className="no-underline">
                        {formatDays(rule.days)}
                      </abbr>
                    </dt>
                    <dd>{formatTimeRange(rule.open, rule.close)}</dd>
                  </div>
                ))}
              </dl>
              <OpeningStatus rules={visit.hours.rules} className="text-amber-500 text-sm mt-4" />
            </div>

            <div className="border border-stone-800 p-8 hover:border-amber-800 transition-colors">
              <div className="text-amber-600 mb-4">
                <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.948V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                </svg>
              </div>
              <h3 className="font-serif text-xl text-stone-100 mb-2">{visit.reservations.heading}</h3>
              <p className="text-stone-400 text-sm leading-relaxed">{typo(visit.reservations.text)}</p>
            </div>
          </div>
        </div>
      </section>

      {/* Divider */}
      <div className="max-w-6xl mx-auto px-6">
        <div className="border-t border-stone-800" />
      </div>

      {/* Contact / Footer */}
      <footer id="kontakt" className="py-16 px-6">
        <div className="max-w-6xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-10 mb-12">
            <div>
              <div className="font-serif text-3xl text-amber-400 mb-3">{site.shortName}</div>
              <p className="text-stone-500 text-sm leading-relaxed">{typo(footer.blurb)}</p>
            </div>
            <div>
              <h4 className="text-stone-300 uppercase tracking-widest text-xs mb-4">{footer.navHeading}</h4>
              <ul className="space-y-2">
                {site.nav
                  .filter((l) => l.href !== "#kontakt")
                  .map((l) => (
                    <li key={l.href}>
                      <a href={l.href} className="text-stone-500 hover:text-amber-400 text-sm transition-colors">
                        {l.label}
                      </a>
                    </li>
                  ))}
              </ul>
            </div>
            <div>
              <h4 className="text-stone-300 uppercase tracking-widest text-xs mb-4">{contact.heading}</h4>
              <ul className="space-y-2 text-stone-500 text-sm">
                <li>
                  <a href={`mailto:${contact.email}`} className="hover:text-amber-400 transition-colors">
                    {contact.email}
                  </a>
                </li>
                <li>
                  <a href={contact.instagram.url} className="hover:text-amber-400 transition-colors">
                    @{contact.instagram.handle}
                  </a>
                </li>
              </ul>
            </div>
          </div>

          <div className="border-t border-stone-800 pt-8 flex flex-col md:flex-row justify-between items-center gap-4">
            <p className="text-stone-600 text-xs">
              © {site.name}. {footer.rights}
            </p>
            <p className="text-stone-700 text-xs">{typo(footer.legal)}</p>
          </div>
        </div>
      </footer>
    </main>
  );
}
