type NavItem = { href: string };

/** Číslo oddílu podle pořadí v navigaci: druhá položka → „02“. Oddíl mimo navigaci číslo nemá. */
export function sectionNumber(nav: NavItem[], href: string): string | null {
  const index = nav.findIndex((item) => item.href === href);
  return index === -1 ? null : String(index + 1).padStart(2, "0");
}
