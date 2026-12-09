import Image from "next/image";
import portrait from "@/assets/sophy-mengkorng.png";
import { Button } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { ArrowDownIcon, MailIcon } from "@/components/ui/Icons";
import { SocialIcon } from "@/components/ui/SocialIcon";
import { EMAIL, HERO_FACTS, IDENTITY, LOCAL_TIME, SOCIAL_LINKS } from "@/modules/portfolio/content";
import { sectionHref } from "@/modules/portfolio/navigation";
import { LocalTime } from "./LocalTime";
import styles from "./Hero.module.css";

/**
 * The page's title block, laid out like the head of a spec sheet: a top line
 * (availability on the left, place and local time on the right), the name
 * set large with the photo beside it, then two ruled bands: the statement
 * with the calls to action, and a strip of facts. The About section's rule
 * closes that strip, so the hero has no bottom padding of its own.
 */
export function Hero() {
  const profiles = SOCIAL_LINKS.filter((link) => link.label === "GitHub" || link.label === "LinkedIn");

  return (
    <section className={styles.hero} aria-labelledby="hero-title">
      <Container>
        <div className={styles.meta}>
          <p className={styles.status}>
            <span className={styles.dot} aria-hidden="true" />
            <strong>{IDENTITY.availability.label}</strong> {IDENTITY.availability.detail}
          </p>
          <p className={styles.where}>
            {IDENTITY.location}
            <span className={styles.sep} aria-hidden="true">
              /
            </span>
            <span className={styles.time}>
              <LocalTime zone={LOCAL_TIME.zone} offset={LOCAL_TIME.offset} />
            </span>
          </p>
        </div>

        <div className={styles.masthead}>
          <div>
            <h1 id="hero-title" className={styles.name}>
              <span>{IDENTITY.firstName}</span> <span>{IDENTITY.lastName}</span>
            </h1>
            <p className={styles.role}>{IDENTITY.role}</p>
          </div>
          <figure className={styles.figure}>
            <div className={styles.photo}>
              <Image
                src={portrait}
                alt={IDENTITY.photoAlt}
                width={128}
                height={128}
                sizes="(max-width: 600px) 88px, 128px"
                quality={90}
                placeholder="blur"
                preload
              />
            </div>
            <figcaption className={styles.caption}>@{IDENTITY.handle}</figcaption>
          </figure>
        </div>

        <div className={`${styles.band} ${styles.lede}`}>
          <p className={styles.headline}>{IDENTITY.headline}</p>
          <div className={styles.side}>
            <p className={styles.intro}>{IDENTITY.intro}</p>
            <div className={styles.actions}>
              <Button href={EMAIL.href} variant="solid">
                <MailIcon />
                Email me
              </Button>
              <Button href={sectionHref("projects")}>
                View projects
                <ArrowDownIcon />
              </Button>
              <ul className={styles.profiles} aria-label="Profiles">
                {profiles.map((link) => (
                  <li key={link.label}>
                    <a className={styles.profile} href={link.href} target="_blank" rel="noopener noreferrer">
                      <SocialIcon label={link.label} />
                      <span className="sr-only">{link.label} (opens in a new tab)</span>
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        <dl className={`${styles.band} ${styles.facts}`}>
          {HERO_FACTS.map((fact) => (
            <div key={fact.label} className={styles.fact}>
              <dt>{fact.label}</dt>
              <dd>{fact.value}</dd>
            </div>
          ))}
        </dl>
      </Container>
    </section>
  );
}
