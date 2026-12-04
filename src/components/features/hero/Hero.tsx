import { Button } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { HeadingLines } from "@/components/ui/HeadingLines";
import { ArrowDownIcon, ArrowUpRightIcon } from "@/components/ui/Icons";
import { TypedLines } from "@/components/ui/TypedLines";
import { IDENTITY, SKILL_GROUPS, SPLASHES } from "@/modules/portfolio/content";
import { sectionHref } from "@/modules/portfolio/navigation";
import { HeroIsland, HeroSky } from "./HeroWorld";
import { Splash } from "./Splash";
import styles from "./Hero.module.css";

const ROLE_LINES = [IDENTITY.role] as const;
const HEADLINE_STACK = SKILL_GROUPS[0]?.items.slice(0, 3) ?? [];

/**
 * Copy on the left, the 2D pixel island on the right (below it on narrow
 * screens), over a flat sky with a square sun or moon. The intro is one short CSS fade-up per block rather than GSAP: it
 * runs on first paint, with no hidden-until-hydrated state, and still works
 * with JS off.
 */
export function Hero() {
  return (
    <section className={styles.hero}>
      <HeroSky />
      <Container>
        <div className={styles.content}>
          <p className={styles.joined}>
            {IDENTITY.joined}
          </p>
          <div className={styles.title}>
            <h1 className={styles.name}>
              <HeadingLines lines={IDENTITY.nameLines} />
            </h1>
            <Splash lines={SPLASHES} />
          </div>
          <div className={styles.role}>
            <span className={styles.prompt} aria-hidden="true">
              &gt;
            </span>
            <TypedLines lines={ROLE_LINES} />
          </div>
          <ul className={styles.stack} aria-label="Main stack">
            {HEADLINE_STACK.map((item) => (
              <li key={item} className={styles.chip}>
                {item}
              </li>
            ))}
            <li className={styles.alias}>{IDENTITY.alias}</li>
          </ul>
          <div className={styles.actions}>
            <Button href={sectionHref("projects")} variant="solid">
              View projects <ArrowUpRightIcon />
            </Button>
            <Button href={sectionHref("contact")}>Get in touch</Button>
          </div>
        </div>
      </Container>
      <HeroIsland />
      <p className={styles.cue} aria-hidden="true">
        scroll <ArrowDownIcon />
      </p>
    </section>
  );
}
