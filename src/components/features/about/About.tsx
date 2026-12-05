import { Section } from "@/components/ui/Section";
import { SECTION_IDS } from "@/modules/portfolio/constants";
import { ABOUT_PARAGRAPHS, ABOUT_STRENGTHS, SECTION_COPY } from "@/modules/portfolio/content";
import styles from "./About.module.css";

/** A short narrative, then what I bring to a team as four plain cards. */
export function About() {
  return (
    <Section id={SECTION_IDS.about} copy={SECTION_COPY.about}>
      <div className={styles.prose} data-reveal>
        {ABOUT_PARAGRAPHS.map((paragraph) => (
          <p key={paragraph.slice(0, 32)}>{paragraph}</p>
        ))}
      </div>

      <h3 className={styles.subheading}>What I bring</h3>
      <ul className={styles.strengths}>
        {ABOUT_STRENGTHS.map((strength, index) => (
          <li key={strength.title} className={styles.strength} data-reveal>
            <span className={styles.num} aria-hidden="true">
              {String(index + 1).padStart(2, "0")}
            </span>
            <h4 className={styles.title}>{strength.title}</h4>
            <p className={styles.body}>{strength.body}</p>
          </li>
        ))}
      </ul>
    </Section>
  );
}
