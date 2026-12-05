import type { SectionId } from "./types";

/**
 * DOM ids for the scrollable sections. The nav, the scroll spy and the section
 * router all resolve to these, so they live in one place.
 */
export const SECTION_IDS = {
  about: "about",
  experience: "experience",
  skills: "skills",
  projects: "projects",
  contact: "contact",
} as const satisfies Record<SectionId, string>;

export const SECTION_ORDER = ["about", "experience", "skills", "projects", "contact"] as const satisfies readonly SectionId[];
