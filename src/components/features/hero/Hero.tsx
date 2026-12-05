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

          <p className={styles.headline}>{IDENTITY.headline}</p>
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
          <div className={styles.cardHead}>
            <div className={styles.photo}>
              <Image
                src={portrait}
                alt={IDENTITY.photoAlt}
                width={72}
                height={72}
                sizes="72px"
                quality={90}
                placeholder="blur"
                preload
              />
            </div>
            <div>
              <p className={styles.cardName}>{IDENTITY.name}</p>
              <p className={styles.cardHandle}>@{IDENTITY.handle}</p>
            </div>
          </div>

          <dl className={styles.facts}>
            {HERO_FACTS.map((fact) => (
              <div key={fact.label} className={styles.fact}>
                <dt>{fact.label}</dt>
                <dd>{fact.value}</dd>
              </div>
            ))}
            <div className={styles.fact}>
              <dt>Local time</dt>
              <dd>
                <LocalTime zone={LOCAL_TIME.zone} offset={LOCAL_TIME.offset} />
              </dd>
            </div>
          </dl>
        </aside>
      </Container>
    </section>
  );
}
