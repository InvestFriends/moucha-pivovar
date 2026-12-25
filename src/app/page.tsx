import BeerList from "@/components/BeerList";
import Contact from "@/components/Contact";
import Invite from "@/components/Invite";
import Poster from "@/components/Poster";
import SiteFooter from "@/components/SiteFooter";
import SiteHeader from "@/components/SiteHeader";
import Story from "@/components/Story";
import Ticker from "@/components/Ticker";
import Visit from "@/components/Visit";
import { site } from "@/lib/content";
import { isPublic, siteUrl } from "@/lib/site-url";
import { breweryJsonLd, jsonLdScript } from "@/lib/structured-data";

export default function Home() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLdScript(breweryJsonLd(site, isPublic ? siteUrl : null)) }}
      />
      <a href="#obsah" className="preskocit">
        {site.ui.skipToContent}
      </a>
      <SiteHeader
        name={site.name}
        items={site.nav}
        labels={{ nav: site.ui.mainNav, menu: site.ui.menu }}
        rules={site.visit.hours.rules}
      />
      <main id="obsah" tabIndex={-1}>
        <Poster />
        <Ticker label={site.hero.onTap} pauseLabel={site.ui.pauseTicker} items={site.beers.items} />
        <BeerList />
        <Story />
        <Invite />
        <Visit />
        <Contact />
      </main>
      <SiteFooter />
    </>
  );
}
