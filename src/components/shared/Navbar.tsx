import { SECTION_ORDER } from "@/modules/portfolio/constants";
import { IDENTITY, NAV_LABELS } from "@/modules/portfolio/content";
import { sectionHref } from "@/modules/portfolio/navigation";
import { ScrollSpy } from "./ScrollSpy";
import { ThemeToggle } from "./ThemeToggle";
import styles from "./Navbar.module.css";

/**
 * Sticky top bar. It stays a server component: `aria-current` on the links and
 * the bar's bottom border are set by the `ScrollSpy` island through the
 * `data-nav-link` and `data-nav` hooks; the theme toggle is the other island.
 */
export function Navbar() {
  return (
    <header className={styles.header} data-nav>
      <nav className={styles.bar} aria-label="Primary">
        {/* A plain anchor on purpose: SectionRouter upgrades it to a smooth scroll to the top (see there for why not next/link). */}
        {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
        <a href="/" className={styles.brand}>
          <span className={styles.mark} aria-hidden="true">
            SH
          </span>
          <span className={styles.name}>{IDENTITY.name}</span>
          <span className="sr-only">, back to top</span>
        </a>
        <ul className={styles.links}>
          {SECTION_ORDER.map((section) => (
            <li key={section}>
              <a className={styles.link} href={sectionHref(section)} data-nav-link={section}>
                {NAV_LABELS[section]}
              </a>
            </li>
          ))}
        </ul>
        <div className={styles.actions}>
          <ThemeToggle />
          <a className={styles.cta} href={sectionHref("contact")}>
            Hire me
          </a>
        </div>
      </nav>
      <ScrollSpy />
    </header>
  );
}
