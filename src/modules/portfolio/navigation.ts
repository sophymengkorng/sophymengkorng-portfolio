import { SECTION_IDS } from "./constants";
import type { SectionId } from "./types";

function isSectionId(value: string): value is SectionId {
  return Object.hasOwn(SECTION_IDS, value);
}

/** The route a section lives at. Sections are bands on one page, not separate
 *  documents, but each gets a real hash-free URL that is served statically. */
export function sectionHref(section: SectionId): string {
  return `/${section}`;
}

/** The inverse: `/projects`, `/projects/`, `/PROJECTS` → `"projects"`. */
export function sectionFromPath(pathname: string): SectionId | null {
  const segment = pathname.replace(/^\/+/, "").replace(/\/+$/, "").toLowerCase();

  return isSectionId(segment) ? segment : null;
}
