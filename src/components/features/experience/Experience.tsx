import { Section } from "@/components/ui/Section";
import { SECTION_IDS } from "@/modules/portfolio/constants";
import { SECTION_COPY, SPOKEN_LANGUAGES, TIMELINE, TIMELINE_KINDS } from "@/modules/portfolio/content";
import type { TimelineBranch, TimelineNode } from "@/modules/portfolio/types";
import styles from "./Experience.module.css";

/** A list of branches with tree connectors; a sub-project's points nest one level. */
function Branches({ branches }: { branches: readonly TimelineBranch[] }) {
  return (
    <ul className={styles.branches}>
      {branches.map((branch) => (
        <li key={branch.title ?? branch.text} className={styles.branch}>
          <p className={styles.leaf}>
            {branch.title && <strong className={styles.leafTitle}>{branch.title}</strong>}
            {branch.title && branch.text && <span className={styles.dash}> — </span>}
            {branch.text}
          </p>
          {branch.points && branch.points.length > 0 && (
            <Branches branches={branch.points.map((point) => ({ text: point }))} />
          )}
        </li>
      ))}
    </ul>
  );
}

function Node({ node }: { node: TimelineNode }) {
  return (
    <li className={styles.node} data-kind={node.kind} data-current={node.current || undefined} data-reveal>
      <p className={styles.period}>{node.period}</p>
      <span className={styles.rail} aria-hidden="true">
        <span className={styles.dot} />
      </span>
      <div className={styles.body}>
        <p className={styles.meta}>
          <span className={styles.kind}>{TIMELINE_KINDS[node.kind]}</span>
          {node.status && <span className={styles.status}>{node.status}</span>}
          <span className={styles.periodInline}>{node.period}</span>
        </p>
        <h3 className={styles.title}>{node.title}</h3>
        <p className={styles.org}>
          {node.orgHref ? (
            <a href={node.orgHref} target="_blank" rel="noopener noreferrer">
              {node.org}
              <span className="sr-only"> (opens in a new tab)</span>
            </a>
          ) : (
            node.org
          )}
        </p>
        {node.summary && <p className={styles.summary}>{node.summary}</p>}
        {node.branches && node.branches.length > 0 && <Branches branches={node.branches} />}
        {node.stack && node.stack.length > 0 && (
          <p className={styles.stack}>
            <span className="sr-only">Stack: </span>
            {node.stack.map((tech) => (
              <span key={tech} className={styles.tag}>
                {tech}
              </span>
            ))}
          </p>
        )}
      </div>
    </li>
  );
}

/**
 * The experience tree: one trunk, a node per chapter (work, own products,
 * training, education), newest first. Each node's details branch off it with
 * tree connectors; current chapters have a filled dot.
 */
export function Experience() {
  return (
    <Section id={SECTION_IDS.experience} copy={SECTION_COPY.experience}>
      <ol className={styles.tree}>
        {TIMELINE.map((node) => (
          <Node key={`${node.org}-${node.title}`} node={node} />
        ))}
      </ol>

      <p className={styles.languages}>
        <span className={styles.languagesLabel}>Languages</span>
        {SPOKEN_LANGUAGES.map((language) => (
          <span key={language.name}>
            {language.name} <span className={styles.languageLevel}>({language.level})</span>
          </span>
        ))}
      </p>
    </Section>
  );
}
