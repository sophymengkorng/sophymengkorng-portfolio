import { Section } from "@/components/ui/Section";
import { SECTION_IDS } from "@/modules/portfolio/constants";
import { CORE_SKILLS, PRACTICES, SECTION_COPY, SKILL_GROUPS, SKILL_LEVELS } from "@/modules/portfolio/content";
import { skillIcon } from "@/modules/portfolio/skillIcons";
import type { SkillLevel } from "@/modules/portfolio/types";
import styles from "./Skills.module.css";

/** A skill's logo; near-black brands draw in the text colour so they show in dark mode. */
function Logo({ name, className }: { name: string; className?: string }) {
  const icon = skillIcon(name);
  if (!icon) return null;

  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      width="1em"
      height="1em"
      fill={icon.color ?? "currentColor"}
      aria-hidden="true"
    >
      <path d={icon.path} />
    </svg>
  );
}

const LEVELS = Object.keys(SKILL_LEVELS) as SkillLevel[];
const CORE_NAMES = new Set(CORE_SKILLS.map((skill) => skill.name));

/** Everything in the toolbox that isn't a core skill, grouped by level. */
const OTHER_BY_LEVEL = LEVELS.map((level) => ({
  level,
  items: SKILL_GROUPS.flatMap((group) => group.items).filter(
    (item) => item.level === level && !CORE_NAMES.has(item.name),
  ),
})).filter((row) => row.items.length > 0);

/**
 * Core technologies first, each with its level and how it is used — that is
 * what a reader hiring for a role wants to know. Then the rest of the toolbox
 * by level, and the ways of working as one line. Nothing is listed twice.
 */
export function Skills() {
  return (
    <Section id={SECTION_IDS.skills} copy={SECTION_COPY.skills}>
      <ul className={styles.core}>
        {CORE_SKILLS.map((skill) => (
          <li key={skill.name} className={styles.coreItem}>
            <p className={styles.coreTop}>
              <Logo name={skill.name} className={styles.coreLogo} />
              <span className={styles.coreName}>{skill.name}</span>
              <span className={styles.level} data-level={skill.level}>
                {SKILL_LEVELS[skill.level].label}
              </span>
            </p>
            <p className={styles.usage}>{skill.usage}</p>
          </li>
        ))}
      </ul>

      <h3 className={styles.subheading}>Also in the toolbox</h3>
      <dl className={styles.groups}>
        {OTHER_BY_LEVEL.map((row) => (
          <div key={row.level} className={styles.group}>
            <dt className={styles.groupName}>{SKILL_LEVELS[row.level].label}</dt>
            <dd className={styles.chips}>
              {row.items.map((item) => (
                <span key={item.name} className={styles.chip}>
                  <Logo name={item.name} className={styles.chipLogo} />
                  {item.name}
                </span>
              ))}
            </dd>
          </div>
        ))}
        <div className={styles.group}>
          <dt className={styles.groupName}>Practices</dt>
          <dd className={styles.practices}>{PRACTICES.join(" · ")}</dd>
        </div>
      </dl>
    </Section>
  );
}
