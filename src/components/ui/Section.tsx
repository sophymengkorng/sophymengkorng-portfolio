import type { SectionCopy } from "@/modules/portfolio/types";
import { Container } from "./Container";
import { SectionHeader } from "./SectionHeader";
import styles from "./Section.module.css";

interface SectionProps {
  id: string;
  copy: SectionCopy;
  children: React.ReactNode;
}

/** A content band: the label in a narrow left column, the body beside it. Stacked on small screens. */
export function Section({ id, copy, children }: SectionProps) {
  return (
    <section id={id} className={styles.section} aria-labelledby={`${id}-title`}>
      <Container className={styles.grid}>
        <SectionHeader id={`${id}-title`} copy={copy} />
        <div className={styles.body}>{children}</div>
      </Container>
    </section>
  );
}
