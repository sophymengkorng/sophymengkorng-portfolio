"use client";

import {
  activeNavLink,
  hotbar,
  projectFilter,
  revealOnEnter,
  revealProjects,
  scrollProgress,
  xpLevel,
} from "@/modules/motion/effects";
import { gsap, ScrollTrigger, useGSAP } from "@/modules/motion/gsap";

const MOTION_OK = "(prefers-reduced-motion: no-preference)";

/**
 * The page's one animation client component. Sections stay server components
 * and only mark elements with `data-*` hooks; this applies the matching effect
 * to each. The rejected alternative — a `useGSAP` per section — would have
 * made every section a client component for a few lines of animation each.
 *
 * `gsap.matchMedia` gates the decorative effects on the motion preference and
 * reverts them when it stops matching.
 */
export function MotionDirector() {
  useGSAP((context) => {
    const media = gsap.matchMedia();

    // Before any trigger is measured: it folds the project grid. It filters
    // for everyone; only the fade between states needs motion.
    const stopProjects = projectFilter(context, () => window.matchMedia(MOTION_OK).matches);

    media.add(MOTION_OK, () => {
      revealOnEnter();
      revealProjects();
      return hotbar();
    });

    // Not motion in the vestibular sense — both just track scroll position.
    scrollProgress();
    activeNavLink();
    xpLevel();

    // Web fonts change line heights, which moves every trigger below the fold.
    document.fonts.ready.then(() => ScrollTrigger.refresh());

    return () => {
      stopProjects();
      media.revert();
    };
  });

  return null;
}
