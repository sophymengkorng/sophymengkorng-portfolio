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

/** Three dots, `dots` of them filled. The label is always there for screen readers. */
function Meter({ level, showLabel = false }: { level: SkillLevel; showLabel?: boolean }) {
  const { label, dots } = SKILL_LEVELS[level];

  return (
    <span className={styles.meter} data-level={level} title={label}>
      <span className={styles.dots} aria-hidden="true">
        {[1, 2, 3].map((dot) => (
          <span key={dot} className={styles.dot} data-on={dot <= dots || undefined} />
        ))}
      </span>
      <span className={showLabel ? styles.meterLabel : "sr-only"}>{label}</span>
    </span>
  );
}

/**
 * Core technologies first, each with how it is used — that is what a reader
 * hiring for a role wants to know. Then the wider toolbox and ways of working.
 */
export function Skills() {
  return (
    <Section id={SECTION_IDS.skills} copy={SECTION_COPY.skills}>
      <ul className={styles.core}>
        {CORE_SKILLS.map((skill) => (
          <li key={skill.name} className={styles.coreItem} data-reveal>
            <div className={styles.coreTop}>
              <span className={styles.tile}>
                <Logo name={skill.name} />
              </span>
              <Meter level={skill.level} showLabel />
            </div>
            <h3 className={styles.coreName}>{skill.name}</h3>
            <p className={styles.usage}>{skill.usage}</p>
          </li>
        ))}
      </ul>

      <div className={styles.toolbox} data-reveal>
        <ul className={styles.legend} aria-label="Skill levels">
          {(Object.keys(SKILL_LEVELS) as SkillLevel[]).map((level) => (
            <li key={level}>
              <Meter level={level} showLabel />
            </li>
          ))}
        </ul>
        <dl className={styles.groups}>
          {SKILL_GROUPS.map((group) => (
            <div key={group.heading} className={styles.group}>
              <dt className={styles.groupName}>{group.heading}</dt>
              <dd className={styles.chips}>
                {group.items.map((item) => (
                  <span key={item.name} className={styles.chip}>
                    <Logo name={item.name} className={styles.chipLogo} />
                    {item.name}
                    <Meter level={item.level} />
                  </span>
                ))}
              </dd>
            </div>
          ))}
          <div className={styles.group}>
            <dt className={styles.groupName}>Practices</dt>
            <dd className={styles.chips}>
              {PRACTICES.map((practice) => (
                <span key={practice} className={`${styles.chip} ${styles.plain}`}>
                  {practice}
                </span>
              ))}
            </dd>
          </div>
        </dl>
      </div>
    </Section>
  );
}
