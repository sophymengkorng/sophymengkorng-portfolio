import type { SectionCopy } from "@/modules/portfolio/types";
import { Container } from "./Container";
import { SectionHeader } from "./SectionHeader";
import styles from "./Section.module.css";

interface SectionProps {
  id: string;
  copy: SectionCopy;
  children: React.ReactNode;
}

/** A content band: the header, then the body, both on the container measure. */
export function Section({ id, copy, children }: SectionProps) {
  return (
    <section id={id} className={styles.section} aria-labelledby={`${id}-title`}>
      <Container>
        <SectionHeader id={`${id}-title`} copy={copy} />
        {children}
      </Container>
    </section>
  );
}
