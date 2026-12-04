import { SECTION_IDS } from "./constants";
import { sectionHref } from "./navigation";
import type { SectionId } from "./types";

/**
 * The browser half of section navigation: scrolling and the address bar. Kept
 * apart from `navigation.ts` — that module stays pure and unit-tested; this one
 * touches `window` and is only ever imported by client components.
 *
 * Every URL written here is built by `sectionHref` from the `SectionId` union,
 * never from a clicked element's own href, so nothing a document contains can
 * steer `pushState` at a path this app did not author (A01).
 */

/** How the page is moved: the browser's own scrolling, smooth unless reduced motion is on. */
export interface Scroller {
  toElement(element: HTMLElement, immediate?: boolean): void;
  toTop(immediate?: boolean): void;
}

function nativeBehavior(immediate: boolean): ScrollBehavior {
  return immediate || window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ? "auto"
    : "smooth";
}

export const nativeScroller: Scroller = {
  toElement(element, immediate = false) {
    element.scrollIntoView({ behavior: nativeBehavior(immediate), block: "start" });
  },
  toTop(immediate = false) {
    window.scrollTo({ top: 0, behavior: nativeBehavior(immediate) });
  },
};

export function revealSection(scroller: Scroller, section: SectionId, immediate = false): void {
  const element = document.getElementById(SECTION_IDS[section]);
  if (element) scroller.toElement(element, immediate);
}

/** Scroll to a section and put its route in the address bar, with no reload. */
export function navigateToSection(scroller: Scroller, section: SectionId): void {
  window.history.pushState(null, "", sectionHref(section));
  revealSection(scroller, section);
}

export function navigateToTop(scroller: Scroller): void {
  window.history.pushState(null, "", "/");
  scroller.toTop();
}
