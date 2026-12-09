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
export const ALTERNATE_NAMES = ["Sophy", "Mengkorng"] as const;

export const LOCATION = { city: "Phnom Penh", country: "Cambodia", countryCode: "KH" } as const;

/** Job titles as people type them into a search box. */
export const JOB_TITLES = ["Junior Frontend Developer", "Frontend Developer", "MIS Student"] as const;

/** The current employer, for `worksFor`. */
export const EMPLOYER = { name: "SETEC Institute" } as const;

const SKILLS = SKILL_GROUPS.flatMap((group) => group.items.map((item) => item.name));

export const KEYWORDS: readonly string[] = [
  IDENTITY.name,
  ...ALTERNATE_NAMES,
  "Sophy Mengkorng portfolio",
  "frontend developer Cambodia",
  "MIS student Phnom Penh",
  "junior frontend developer",
  "frontend developer portfolio",
  "SETEC Institute student",
  ...SKILLS,
];

export const SEO_DESCRIPTION =
  `${IDENTITY.name} is a junior frontend developer and Management Information Systems student from ` +
  `${LOCATION.country}, building thoughtful responsive web experiences with Next.js, Angular, Supabase and APIs. ` +
  "Open to internships and collaborations.";

/** Per-route `<title>`s. The sections share one document, so the canonical stays `/`. */
export const SECTION_TITLES = {
  about: `About ${IDENTITY.name} — Frontend Developer in ${LOCATION.country}`,
  experience: `Experience — ${IDENTITY.name}, Frontend Developer`,
  skills: `Skills — ${IDENTITY.name}, React, Next.js & Angular`,
  projects: `Projects — ${IDENTITY.name}'s Frontend Portfolio`,
  contact: `Contact ${IDENTITY.name} — Frontend Developer`,
} as const satisfies Record<SectionId, string>;

export const HOME_TITLE = `${IDENTITY.name} — Frontend Developer, ${LOCATION.country}`;

function absolute(path: string): string {
  return new URL(path, siteConfig.url).toString();
}

/**
 * schema.org graph: the person, the site, and the profile page that ties them
 * together. `sameAs` is what lets Google and AI answer engines merge the
 * public profiles into one entity named Sophy Mengkorng.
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
        givenName: "Sophy",
        familyName: "Mengkorng",
        alternateName: [...ALTERNATE_NAMES],
        url: home,
        image: absolute("/opengraph-image"),
        email: EMAIL.handle,
        jobTitle: JOB_TITLES[0],
        description: SEO_DESCRIPTION,
        homeLocation: { "@type": "Country", name: LOCATION.country },
        address: { "@type": "PostalAddress", addressLocality: LOCATION.city, addressCountry: LOCATION.countryCode },
        alumniOf: { "@type": "EducationalOrganization", name: "SETEC Institute" },
        knowsLanguage: SPOKEN_LANGUAGES.map((language) => language.name),
        knowsAbout: [...SKILLS, ...PRACTICES, "Frontend development", "Management Information Systems"],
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
    "Open to internships, collaborations and meaningful frontend projects.",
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
