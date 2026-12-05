import { Container } from "@/components/ui/Container";
import { ArrowUpIcon } from "@/components/ui/Icons";
import { FOOTER, IDENTITY } from "@/modules/portfolio/content";
import styles from "./Footer.module.css";

export function Footer() {
  return (
    <footer className={styles.footer}>
      <Container className={styles.row}>
        <span>
          © {new Date().getFullYear()} {IDENTITY.name}
        </span>
        <span className={styles.built}>{FOOTER.builtWith}</span>
        {/* A plain anchor on purpose: SectionRouter upgrades it to a smooth scroll to the top (see there for why not next/link). */}
        {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
        <a className={styles.top} href="/">
          Back to top <ArrowUpIcon />
        </a>
      </Container>
    </footer>
  );
}
