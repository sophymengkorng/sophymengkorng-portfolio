import { ArrowRightIcon } from "@/components/ui/Icons";
import { SECTION_ORDER } from "@/modules/portfolio/constants";
import { IDENTITY, NAV_LABELS } from "@/modules/portfolio/content";
import { sectionHref } from "@/modules/portfolio/navigation";
import { MobileMenu } from "./MobileMenu";
import { ScrollSpy } from "./ScrollSpy";
import { ThemeToggle } from "./ThemeToggle";
import styles from "./Navbar.module.css";

/**
 * Sticky top bar, ruled off from the page by a hairline. It stays a server
 * component: `aria-current` on the links is set by the `ScrollSpy` island
 * through the `data-nav-link` hooks, and shows as an accent tab sitting on
 * the bar's bottom rule. The theme toggle and the phone menu are the other
 * islands.
 */
export function Navbar() {
  return (
    <header className={styles.header}>
      <nav className={styles.bar} aria-label="Primary">
        {/* A plain anchor on purpose: SectionRouter upgrades it to a smooth scroll to the top (see there for why not next/link). */}
        {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
        <a href="/" className={styles.brand}>
          <span className={styles.mark} aria-hidden="true" />
          <span className={styles.name}>{IDENTITY.name}</span>
          <span className={styles.role} aria-hidden="true">
            {IDENTITY.role}
          </span>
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
            <ArrowRightIcon className={styles.ctaArrow} />
          </a>
          <MobileMenu />
        </div>
      </nav>
      <ScrollSpy />
    </header>
  );
}
