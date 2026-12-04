import type { SectionCopy } from "@/modules/portfolio/types";
import { HeadingLines } from "./HeadingLines";
import styles from "./SectionHeader.module.css";

/** `[01] $ cat about.md` over a pixel heading; the pair fades up as it enters. */
export function SectionHeader({ copy }: { copy: SectionCopy }) {
  return (
    <header className={styles.header} data-reveal>
      <div className={styles.meta}>
        <span className={styles.index}>{copy.index}</span>
        <span className={styles.kicker}>
          {copy.kicker}
        </span>
      </div>
      <h2 className={styles.title}>
        <HeadingLines lines={copy.title} accentLast={copy.title.length > 1} layout="inline" />
      </h2>
    </header>
  );
}
