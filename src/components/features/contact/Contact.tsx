import { Button } from "@/components/ui/Button";
import { ArrowUpRightIcon, MailIcon } from "@/components/ui/Icons";
import { Section } from "@/components/ui/Section";
import { SocialIcon } from "@/components/ui/SocialIcon";
import { SECTION_IDS } from "@/modules/portfolio/constants";
import { CONTACT_COPY, DISCORD, EMAIL, SECTION_COPY, SOCIAL_LINKS } from "@/modules/portfolio/content";
import { CopyEmail } from "./CopyEmail";
import styles from "./Contact.module.css";

/** Email first — that is the call to action — then the other places to find me. */
export function Contact() {
  return (
    <Section id={SECTION_IDS.contact} copy={SECTION_COPY.contact}>
      <div className={styles.panel} data-reveal>
        <div className={styles.primary}>
          <p className={styles.lead}>{CONTACT_COPY.lead}</p>
          <a className={styles.email} href={EMAIL.href}>
            {EMAIL.handle}
          </a>
          <div className={styles.actions}>
            <Button href={EMAIL.href} variant="solid">
              <MailIcon />
              {CONTACT_COPY.primaryCta}
            </Button>
            <CopyEmail
              email={EMAIL.handle}
              label={CONTACT_COPY.copyLabel}
              copiedLabel={CONTACT_COPY.copiedLabel}
            />
          </div>
        </div>

        <ul className={styles.links} aria-label="Elsewhere">
          {SOCIAL_LINKS.map((link) => (
            <li key={link.label}>
              <a className={styles.row} href={link.href} target="_blank" rel="noopener noreferrer">
                <span className={styles.icon}>
                  <SocialIcon label={link.label} />
                </span>
                <span className={styles.label}>{link.label}</span>
                <span className={styles.handle}>{link.handle}</span>
                <ArrowUpRightIcon className={styles.arrow} />
                <span className="sr-only"> (opens in a new tab)</span>
              </a>
            </li>
          ))}
          <li>
            <div className={styles.row}>
              <span className={styles.icon}>
                <SocialIcon label={DISCORD.label} />
              </span>
              <span className={styles.label}>{DISCORD.label}</span>
              <span className={styles.handle}>{DISCORD.handle}</span>
            </div>
          </li>
        </ul>
      </div>
    </Section>
  );
}
