export type SectionId = "about" | "experience" | "skills" | "projects" | "contact";

/** Which of a project's links was followed — the console counts clicks per link. */
export type ProjectLink = "live" | "repo";

export interface Project {
  readonly index: string;
  /** Stable across renames — used as the React key. */
  readonly slug: string;
  readonly name: string;
  readonly description: string;
  readonly stack: readonly string[];
  /** Where the card goes: the live site, else the repo. `null` = not linked. */
  readonly href: string | null;
  /** Whether `href` is the live site or the repo. `null` = not linked. */
  readonly hrefLink: ProjectLink | null;
  /** A separate "source" link, only when the card already points elsewhere. */
  readonly repoHref: string | null;
  readonly coverUrl: string | null;
  /** "Feature on homepage" in the console. */
  readonly featured: boolean;
}

/** The eyebrow and heading that open each section. */
export interface SectionCopy {
  /** Short label above the heading, e.g. "About". */
  readonly eyebrow: string;
  readonly title: string;
  /** A phrase inside `title` set in the serif italic. Must appear in `title`. */
  readonly accent?: string;
  /** Optional one-line lead under the heading. */
  readonly lead?: string;
}

/** A small label/value pair, e.g. "Based in" → "Cambodia". */
export interface Fact {
  readonly label: string;
  readonly value: string;
}

/** One card in About's "What I bring" row. */
export interface Strength {
  readonly title: string;
  readonly body: string;
}

/** What kind of chapter a tree node is; shown as a small label. */
export type TimelineKind = "work" | "projects" | "training" | "education";

/**
 * A branch hanging off a node. Plain `text` is a leaf; a `title` with
 * `points` is a sub-project whose points branch off it in turn.
 */
export interface TimelineBranch {
  readonly title?: string;
  readonly text?: string;
  readonly points?: readonly string[];
}

/** One chapter on the experience tree, newest first. */
export interface TimelineNode {
  readonly kind: TimelineKind;
  /** The role, degree or course. */
  readonly title: string;
  /** The company, school or "Open source". */
  readonly org: string;
  readonly orgHref?: string;
  /** Free text: "Present", "Jan – Aug 2024", "2019 – 2022". */
  readonly period: string;
  /** Still going: the node's dot is filled. */
  readonly current?: boolean;
  /** A short status shown beside the kind label, e.g. "Awaiting graduation". */
  readonly status?: string;
  readonly summary?: string;
  readonly branches?: readonly TimelineBranch[];
  readonly stack?: readonly string[];
}

/** A spoken language and how well. */
export interface SpokenLanguage {
  readonly name: string;
  readonly level: string;
}

/** How well a tool is known: advanced (best) › proficient (good) › intermediate (medium). */
export type SkillLevel = "advanced" | "proficient" | "intermediate";

export interface Skill {
  readonly name: string;
  readonly level: SkillLevel;
}

/** A core technology with its level and a sentence on how it is actually used. */
export interface CoreSkill extends Skill {
  readonly usage: string;
}

export interface SkillGroup {
  readonly heading: string;
  readonly items: readonly Skill[];
}

export interface ContactLink {
  readonly label: string;
  readonly href: string;
  /** What the row shows — the address or username. */
  readonly handle: string;
  /** mailto: links must not be opened in a new tab. */
  readonly external: boolean;
}
