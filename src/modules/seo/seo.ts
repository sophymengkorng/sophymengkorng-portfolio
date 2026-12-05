import { siteConfig } from "@/config/site";
import {
  EMAIL,
  SPOKEN_LANGUAGES,
  TIMELINE,
  IDENTITY,
  OTHER_PROFILES,
  PRACTICES,
  SKILL_GROUPS,
  SKILL_LEVELS,
  SOCIAL_LINKS,
} from "@/modules/portfolio/content";
import type { SectionId } from "@/modules/portfolio/types";

/**
 * Search (SEO) and generative-engine (GEO) facts in one place. Search engines
 * read the metadata and the JSON-LD; AI assistants read the JSON-LD and
 * `/llms.txt`. All of it is built from `content.ts`, so a renamed skill or a new
 * social link reaches every crawler without a second edit.
 *
 * Pure — no `window`, no request — so it is unit-testable and every consumer
 * stays statically generated.
 */

/** The other ways people search for the name: Khmer order (family name first), then the handle. */
export const ALTERNATE_NAMES = ["Hong Somonor", "CacheWraith", "cachewraith"] as const;

export const LOCATION = { city: "Phnom Penh", country: "Cambodia", countryCode: "KH" } as const;

/** Job titles as people type them into a search box. */
export const JOB_TITLES = [
  "Backend Software Engineer",
  "Backend Developer",
  "Software Engineer",
  "Freelance Backend Developer",
] as const;

/** The current employer, for `worksFor`. */
export const EMPLOYER = { name: "Scholarar Cambodia" } as const;

const SKILLS = SKILL_GROUPS.flatMap((group) => group.items.map((item) => item.name));

export const KEYWORDS: readonly string[] = [
  IDENTITY.name,
  ...ALTERNATE_NAMES,
  "Somonor Hong portfolio",
  "backend developer Cambodia",
  "software engineer Cambodia",
  "developer Cambodia",
  "freelance developer Cambodia",
  "freelancer Cambodia",
  "backend developer portfolio",
  "freelance backend developer",
  "Laravel developer",
  "NestJS developer",
  "Spring Boot developer",
  "Rust developer",
  "Next.js developer",
  "hire backend developer Cambodia",
  ...SKILLS,
];

export const SEO_DESCRIPTION =
  `${IDENTITY.name} (${ALTERNATE_NAMES[0]}, aka ${ALTERNATE_NAMES[2]}) is a backend software engineer from ` +
  `${LOCATION.country} at ${EMPLOYER.name}, building APIs, real-time services and microservices with ` +
  "Laravel, NestJS and Spring Boot. Open to backend roles and freelance work.";

/** Per-route `<title>`s. The sections share one document, so the canonical stays `/`. */
export const SECTION_TITLES = {
  about: `About ${IDENTITY.name} — Backend Software Engineer in ${LOCATION.country}`,
  experience: `Experience — ${IDENTITY.name}, Backend Software Engineer`,
  skills: `Skills — ${IDENTITY.name}, Laravel, NestJS & Spring Boot`,
  projects: `Projects — ${IDENTITY.name}'s Backend Portfolio`,
  contact: `Hire ${IDENTITY.name} — Backend Software Engineer`,
} as const satisfies Record<SectionId, string>;

export const HOME_TITLE = `${IDENTITY.name} — Backend Software Engineer, ${LOCATION.country}`;

function absolute(path: string): string {
  return new URL(path, siteConfig.url).toString();
}

/**
 * schema.org graph: the person, the site, and the profile page that ties them
 * together. `sameAs` is what lets Google and AI answer engines merge the
 * GitHub, LinkedIn and X accounts into one entity named Somonor Hong.
 */
export function buildJsonLd() {
  const home = absolute("/");
  const personId = `${home}#person`;
  const websiteId = `${home}#website`;

  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Person",
        "@id": personId,
        name: IDENTITY.name,
        givenName: "Somonor",
        familyName: "Hong",
        alternateName: [...ALTERNATE_NAMES],
        url: home,
        image: absolute("/opengraph-image"),
        email: EMAIL.handle,
        jobTitle: JOB_TITLES[0],
        description: SEO_DESCRIPTION,
        homeLocation: { "@type": "Country", name: LOCATION.country },
        address: { "@type": "PostalAddress", addressLocality: LOCATION.city, addressCountry: LOCATION.countryCode },
        alumniOf: { "@type": "CollegeOrUniversity", name: "Royal University of Phnom Penh" },
        knowsLanguage: SPOKEN_LANGUAGES.map((language) => language.name),
        knowsAbout: [...SKILLS, ...PRACTICES, "Backend development"],
        worksFor: { "@type": "Organization", name: EMPLOYER.name },
        hasOccupation: JOB_TITLES.map((name) => ({
          "@type": "Occupation",
          name,
          occupationLocation: { "@type": "Country", name: LOCATION.country },
        })),
        sameAs: [...SOCIAL_LINKS.map((link) => link.href), ...OTHER_PROFILES],
      },
      {
        "@type": "WebSite",
        "@id": websiteId,
        url: home,
        name: siteConfig.name,
        alternateName: [IDENTITY.name, ...ALTERNATE_NAMES],
        inLanguage: "en",
        publisher: { "@id": personId },
      },
      {
        "@type": "ProfilePage",
        "@id": `${home}#profile`,
        url: home,
        name: HOME_TITLE,
        isPartOf: { "@id": websiteId },
        mainEntity: { "@id": personId },
        about: { "@id": personId },
      },
    ],
  };
}

/**
 * JSON for an inline `<script type="application/ld+json">`. `<` is escaped so a
 * string can never close the script tag (per the Next.js JSON-LD guide).
 */
export function serializeJsonLd(data: unknown): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}

/**
 * `/llms.txt` (llmstxt.org): a plain-Markdown brief for AI assistants, which
 * would otherwise have to dig the facts out of a heavily styled page.
 */
export function buildLlmsTxt(): string {
  const links = SOCIAL_LINKS.map((link) => `- [${link.label}](${link.href}): ${link.handle}`);
  const skills = SKILL_GROUPS.map(
    (group) =>
      `- ${group.heading}: ${group.items.map((item) => `${item.name} (${SKILL_LEVELS[item.level].label.toLowerCase()})`).join(", ")}`,
  );
  const experience = TIMELINE.flatMap((node) => [
    `### ${node.title} — ${node.org} (${node.period})`,
    "",
    ...(node.summary ? [node.summary, ""] : []),
    ...(node.branches ?? []).flatMap((branch) => [
      `- ${[branch.title, branch.text].filter(Boolean).join(": ")}`,
      ...(branch.points ?? []).map((point) => `  - ${point}`),
    ]),
    "",
  ]);

  return [
    `# ${IDENTITY.name}`,
    "",
    `> ${SEO_DESCRIPTION}`,
    "",
    `Also known as: ${ALTERNATE_NAMES.join(", ")}.`,
    `Based in: ${LOCATION.country}.`,
    `Roles: ${JOB_TITLES.join(", ")}.`,
    `Currently: ${EMPLOYER.name}.`,
    `Languages: ${SPOKEN_LANGUAGES.map((language) => `${language.name} (${language.level})`).join(", ")}.`,
    "Open to full-time backend roles, remote positions and freelance work.",
    "",
    "## Experience",
    "",
    ...experience,
    "## Skills",
    "",
    ...skills,
    "",
    "## Contact",
    "",
    `- Email: ${EMAIL.handle}`,
    ...links,
    "",
    "## Pages",
    "",
    `- [Portfolio](${absolute("/")}): about, experience, skills, projects and contact on one page`,
    "",
  ].join("\n");
}
