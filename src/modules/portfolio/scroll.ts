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

function shouldReduceMotion(immediate: boolean): boolean {
  return immediate || window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function sectionTop(element: HTMLElement): number {
  const headerHeight = document.querySelector<HTMLElement>("header")?.offsetHeight ?? 0;
  return Math.max(0, element.getBoundingClientRect().top + window.scrollY - headerHeight - 8);
}

let activeAnimation = 0;

function animateScrollTo(target: number): void {
  cancelAnimationFrame(activeAnimation);
  const start = window.scrollY;
  const distance = target - start;
  const startedAt = performance.now();
  const duration = 650;

  function frame(now: number) {
    const progress = Math.min(1, (now - startedAt) / duration);
    const eased = 1 - (1 - progress) ** 3;
    window.scrollTo(0, start + distance * eased);
    if (progress < 1) activeAnimation = requestAnimationFrame(frame);
  }

  activeAnimation = requestAnimationFrame(frame);
}

export const nativeScroller: Scroller = {
  toElement(element, immediate = false) {
    const target = sectionTop(element);
    if (shouldReduceMotion(immediate)) window.scrollTo(0, target);
    else animateScrollTo(target);
  },
  toTop(immediate = false) {
    if (shouldReduceMotion(immediate)) window.scrollTo(0, 0);
    else animateScrollTo(0);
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
