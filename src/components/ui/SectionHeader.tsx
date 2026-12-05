import type { SectionCopy } from "@/modules/portfolio/types";
import styles from "./SectionHeader.module.css";

/** The section's plain label. On wide screens it sits in the left column and stays in view. */
export function SectionHeader({ id, copy }: { id: string; copy: SectionCopy }) {
  return (
    <header className={styles.header}>
      <h2 id={id} className={styles.title}>
        {copy.title}
      </h2>
    </header>
  );
}
