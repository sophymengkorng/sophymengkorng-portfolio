import Image from "next/image";
import portrait from "@/assets/somonor-hong.png";
import { Button } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { ArrowDownIcon, MailIcon } from "@/components/ui/Icons";
import { SocialIcon } from "@/components/ui/SocialIcon";
import { EMAIL, HERO_FACTS, IDENTITY, LOCAL_TIME, SOCIAL_LINKS } from "@/modules/portfolio/content";
import { sectionHref } from "@/modules/portfolio/navigation";
import { LocalTime } from "./LocalTime";
import styles from "./Hero.module.css";

/** Who, what, and how to reach out — everything a recruiter needs above the fold. */
export function Hero() {
  const profiles = SOCIAL_LINKS.filter((link) => link.label === "GitHub" || link.label === "LinkedIn");

  return (
    <section className={styles.hero} aria-labelledby="hero-title">
      <Container className={styles.grid}>
        <div className={styles.copy}>
          <p className={styles.status}>
            <strong>{IDENTITY.availability.label}</strong> {IDENTITY.availability.detail}
          </p>

          <h1 id="hero-title" className={styles.name}>
            {IDENTITY.name}
          </h1>
          <p className={styles.role}>{IDENTITY.role}</p>

          <p className={styles.headline}>
            {IDENTITY.headline.before}
            <span className="serif">{IDENTITY.headline.emphasis}</span>
            {IDENTITY.headline.after}
          </p>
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

        <aside className={styles.card} aria-label="Profile summary">
          <div className={styles.cover} aria-hidden="true">
            <span className={styles.coverTag}>{IDENTITY.handle}</span>
          </div>

          <div className={styles.cardHead}>
            <div className={styles.photo}>
              <Image
                src={portrait}
                alt={IDENTITY.photoAlt}
                width={136}
                height={136}
                sizes="136px"
                quality={90}
                placeholder="blur"
                preload
              />
            </div>
            <p className={styles.cardName}>{IDENTITY.name}</p>
            <p className={styles.cardRole}>{IDENTITY.role}</p>
          </div>

          <dl className={styles.facts}>
            {HERO_FACTS.map((fact) => (
              <div key={fact.label} className={styles.fact}>
                <dt>{fact.label}</dt>
                <dd>{fact.value}</dd>
              </div>
            ))}
          </dl>

          <div className={styles.cardFoot}>
            <LocalTime zone={LOCAL_TIME.zone} offset={LOCAL_TIME.offset} />
            <span className={styles.footHandle}>@{IDENTITY.handle}</span>
          </div>
        </aside>
      </Container>
    </section>
  );
}
