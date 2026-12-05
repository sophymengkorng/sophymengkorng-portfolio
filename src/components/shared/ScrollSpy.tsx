"use client";

import { useEffect } from "react";
import { SECTION_IDS, SECTION_ORDER } from "@/modules/portfolio/constants";

/**
 * Marks the nav link of the section crossing the middle of the viewport with
 * `aria-current`. One IntersectionObserver, no scroll listeners.
 */
export function ScrollSpy() {
  useEffect(() => {
    const links = new Map<string, HTMLElement | null>(
      SECTION_ORDER.map((section) => [
        SECTION_IDS[section],
        document.querySelector<HTMLElement>(`[data-nav-link="${section}"]`),
      ]),
    );

    // A one-pixel band across the middle of the screen: whichever section
    // overlaps it is the one being read.
    const spy = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const link = links.get(entry.target.id);
          if (!link) continue;
          if (entry.isIntersecting) link.setAttribute("aria-current", "location");
          else link.removeAttribute("aria-current");
        }
      },
      { rootMargin: "-50% 0px -50% 0px" },
    );

    for (const section of SECTION_ORDER) {
      const element = document.getElementById(SECTION_IDS[section]);
      if (element) spy.observe(element);
    }

    return () => {
      spy.disconnect();
    };
  }, []);

  return null;
}
