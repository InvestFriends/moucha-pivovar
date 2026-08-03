import Nav from "@/components/Nav";

const beers = [
  {
    name: "Moucha 11°",
    style: "Světlý ležák",
    abv: "4.5%",
    ibu: 28,
    description:
      "Klasický český světlý ležák chmelený Žateckým chmelem. Zlatavá barva, jemná hořkost a osvěžující finish — pivo, které tady vaříme od začátku.",
    color: "bg-amber-500",
  },
  {
    name: "Temná Moucha",
    style: "Tmavý ležák",
    abv: "5.2%",
    ibu: 22,
    description:
      "Plné tmavé pivo s tóny pražených sladů, čokolády a sušeného ovoce. Hedvábně hladké, bez přílišné sladkosti.",
    color: "bg-amber-900",
  },
  {
    name: "Brána IPA",
    style: "India Pale Ale",
    abv: "6.1%",
    ibu: 55,
    description:
      "Moderní IPA s výraznou citrusovou a tropickou aromatizací. Americké chmelové odrůdy Citra a Mosaic kombinované s lehkým karamelickým základem.",
    color: "bg-amber-600",
  },
  {
    name: "Moucha Weizen",
    style: "Pšeničné pivo",
    abv: "4.8%",
    ibu: 14,
    description:
      "Bavorský weizen plný banánových a hřebíčkových tónů. Nefiltrovaný, zakalený a svěží — ideální na letní odpoledne.",
    color: "bg-yellow-300",
  },
];

export default function Home() {
  return (
    <main>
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
            <svg className="w-16 h-16 text-amber-600" fill="currentColor" viewBox="0 0 100 100">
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
            Řemeslný pivovar
          </div>
          <h1 className="font-serif text-7xl md:text-9xl text-amber-400 mb-6 leading-none">
            Moucha
          </h1>
          <div className="w-24 h-px bg-amber-700 mx-auto mb-6" />
          <p className="text-stone-400 text-xl max-w-xl mx-auto mb-10 leading-relaxed">
            Vaříme pivo s charakterem v srdci pražského Braníku od roku 2019.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <a href="#piva" className="btn-primary">
              Naše piva
            </a>
            <a href="#navstivte" className="btn-outline">
              Navštivte nás
            </a>
          </div>
        </div>

        {/* Scroll hint */}
        <div className="absolute bottom-10 left-1/2 -translate-x-1/2 text-stone-600 animate-bounce">
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
          </svg>
        </div>
      </section>

      {/* Beers */}
      <section id="piva" className="py-24 px-6">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <div className="text-amber-600 uppercase tracking-[0.4em] text-xs mb-3">Výběr</div>
            <h2 className="section-title">Naše piva</h2>
            <p className="section-subtitle max-w-xl mx-auto">
              Každý várec přinášíme s péčí o každý detail — od výběru surovin až po čepování.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {beers.map((beer) => (
              <div
                key={beer.name}
                className="border border-stone-800 bg-stone-900/50 p-8 hover:border-amber-800 transition-colors group"
              >
                <div className="flex items-start gap-6">
                  <div
                    className={`w-14 h-14 rounded-full flex-shrink-0 ${beer.color} opacity-80 group-hover:opacity-100 transition-opacity`}
                  />
                  <div>
                    <div className="flex items-baseline gap-3 mb-1">
                      <h3 className="font-serif text-2xl text-stone-100">{beer.name}</h3>
                    </div>
                    <div className="flex gap-4 text-xs uppercase tracking-widest text-stone-500 mb-4">
                      <span>{beer.style}</span>
                      <span>•</span>
                      <span>{beer.abv} ABV</span>
                      <span>•</span>
                      <span>{beer.ibu} IBU</span>
                    </div>
                    <p className="text-stone-400 leading-relaxed text-sm">{beer.description}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <p className="text-center text-stone-500 text-sm mt-12">
            Sezónní speciály a limitované edice vyhlašujeme na{" "}
            <a href="#kontakt" className="text-amber-600 hover:text-amber-400">
              Instagramu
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
            <div className="text-amber-600 uppercase tracking-[0.4em] text-xs mb-3">Příběh</div>
            <h2 className="section-title">O pivovaru</h2>
            <div className="space-y-4 text-stone-400 leading-relaxed">
              <p>
                Pivovar Moucha vznikl v roce 2019 z jednoduché touhy po dobrém pivu. Začínali jsme v garáži,
                dnes vaříme v moderním minipivovaru přímo v Braníku — čtvrti s dlouhou pivovarskou tradicí.
              </p>
              <p>
                Braník pivo vaří odjakživa. My na tuto tradici navazujeme a zároveň ji posouváme — hrajeme si
                s novými chmelovými odrůdami, pšeničnými styly i tmavými ležáky. Vždy ale zůstáváme věrní
                jednomu: kvalitním surovinám a trpělivosti.
              </p>
              <p>
                Moucha není jen pivovar. Je to místo, kde se potkáváme, povídáme a pijeme pivo, které nás
                baví vařit.
              </p>
            </div>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-2 gap-6">
            {[
              { num: "2019", label: "Rok založení" },
              { num: "4+", label: "Stálé druhy" },
              { num: "12", label: "Sezónní speciály ročně" },
              { num: "Braník", label: "Praha, s láskou" },
            ].map((s) => (
              <div
                key={s.label}
                className="border border-stone-800 p-8 text-center hover:border-amber-800 transition-colors"
              >
                <div className="font-serif text-4xl text-amber-400 mb-2">{s.num}</div>
                <div className="text-stone-500 text-xs uppercase tracking-widest">{s.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA banner */}
      <section className="py-20 px-6 bg-stone-900 border-y border-stone-800">
        <div className="max-w-3xl mx-auto text-center">
          <h2 className="font-serif text-4xl text-amber-400 mb-4">
            Přijďte ochutnat
          </h2>
          <p className="text-stone-400 mb-8">
            Taproom je otevřen každý týden. Čepujeme přímo z tanků.
          </p>
          <a href="#navstivte" className="btn-primary">
            Kde nás najdete
          </a>
        </div>
      </section>

      {/* Visit */}
      <section id="navstivte" className="py-24 px-6">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <div className="text-amber-600 uppercase tracking-[0.4em] text-xs mb-3">Taproom</div>
            <h2 className="section-title">Navštivte nás</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="border border-stone-800 p-8 hover:border-amber-800 transition-colors">
              <div className="text-amber-600 mb-4">
                <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
              </div>
              <h3 className="font-serif text-xl text-stone-100 mb-2">Adresa</h3>
              <p className="text-stone-400 text-sm leading-relaxed">
                Pivovar Moucha<br />
                Braník<br />
                Praha 4
              </p>
            </div>

            <div className="border border-stone-800 p-8 hover:border-amber-800 transition-colors">
              <div className="text-amber-600 mb-4">
                <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <h3 className="font-serif text-xl text-stone-100 mb-2">Otevírací doba</h3>
              <div className="text-stone-400 text-sm space-y-1">
                <div className="flex justify-between">
                  <span>Po – Čt</span>
                  <span>14:00 – 22:00</span>
                </div>
                <div className="flex justify-between">
                  <span>Pá – So</span>
                  <span>12:00 – 24:00</span>
                </div>
                <div className="flex justify-between">
                  <span>Ne</span>
                  <span>12:00 – 20:00</span>
                </div>
              </div>
            </div>

            <div className="border border-stone-800 p-8 hover:border-amber-800 transition-colors">
              <div className="text-amber-600 mb-4">
                <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.948V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                </svg>
              </div>
              <h3 className="font-serif text-xl text-stone-100 mb-2">Rezervace & akce</h3>
              <p className="text-stone-400 text-sm leading-relaxed">
                Pro větší skupiny a soukromé akce nás kontaktujte předem. Rádi vám připravíme ochutnávku.
              </p>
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
              <div className="font-serif text-3xl text-amber-400 mb-3">Moucha</div>
              <p className="text-stone-500 text-sm leading-relaxed">
                Řemeslný pivovar z pražského Braníku. Pivo s charakterem.
              </p>
            </div>
            <div>
              <h4 className="text-stone-300 uppercase tracking-widest text-xs mb-4">Navigace</h4>
              <ul className="space-y-2">
                {[
                  { href: "#piva", label: "Naše piva" },
                  { href: "#o-nas", label: "O nás" },
                  { href: "#navstivte", label: "Navštivte nás" },
                ].map((l) => (
                  <li key={l.href}>
                    <a href={l.href} className="text-stone-500 hover:text-amber-400 text-sm transition-colors">
                      {l.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h4 className="text-stone-300 uppercase tracking-widest text-xs mb-4">Kontakt</h4>
              <ul className="space-y-2 text-stone-500 text-sm">
                <li>
                  <a href="mailto:info@pivovarmoucha.cz" className="hover:text-amber-400 transition-colors">
                    info@pivovarmoucha.cz
                  </a>
                </li>
                <li>
                  <a href="https://instagram.com/pivovarmoucha" className="hover:text-amber-400 transition-colors">
                    @pivovarmoucha
                  </a>
                </li>
              </ul>
            </div>
          </div>

          <div className="border-t border-stone-800 pt-8 flex flex-col md:flex-row justify-between items-center gap-4">
            <p className="text-stone-600 text-xs">
              © {new Date().getFullYear()} Pivovar Moucha. Všechna práva vyhrazena.
            </p>
            <p className="text-stone-700 text-xs">
              Pijte zodpovědně. Alkohol není pro osoby mladší 18 let.
            </p>
          </div>
        </div>
      </footer>
    </main>
  );
}
