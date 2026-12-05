import type { SectionCopy } from "@/modules/portfolio/types";
import styles from "./SectionHeader.module.css";

/** Splits `title` around `accent` so that phrase can be set in the serif italic. */
export function AccentTitle({ title, accent }: { title: string; accent?: string }) {
  const at = accent ? title.indexOf(accent) : -1;
  if (!accent || at < 0) return <>{title}</>;

  return (
    <>
      {title.slice(0, at)}
      <span className="serif">{accent}</span>
      {title.slice(at + accent.length)}
    </>
  );
}

/** Eyebrow, heading and an optional lead line. */
export function SectionHeader({ id, copy }: { id: string; copy: SectionCopy }) {
  return (
    <header className={styles.header} data-reveal>
      <p className={styles.eyebrow}>{copy.eyebrow}</p>
      <h2 id={id} className={styles.title}>
        <AccentTitle title={copy.title} accent={copy.accent} />
      </h2>
      {copy.lead && <p className={styles.lead}>{copy.lead}</p>}
    </header>
  );
}
