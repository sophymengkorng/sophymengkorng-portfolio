"use client";

import { useEffect } from "react";
import { SECTION_IDS, SECTION_ORDER } from "@/modules/portfolio/constants";

/**
 * Marks the nav link of the section crossing the middle of the viewport with
 * `aria-current`, and flags the header once the page has scrolled (it then
 * shows its bottom border). Two IntersectionObservers, no scroll listeners.
 */
export function ScrollSpy() {
  useEffect(() => {
    const header = document.querySelector<HTMLElement>("[data-nav]");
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

    // A zero-height sentinel at the very top: once it leaves, the page has scrolled.
    const sentinel = document.createElement("div");
    sentinel.setAttribute("aria-hidden", "true");
    sentinel.style.cssText = "position:absolute;top:0;left:0;width:1px;height:1px;pointer-events:none";
    document.body.prepend(sentinel);
    const top = new IntersectionObserver(([entry]) => {
      if (!header || !entry) return;
      header.toggleAttribute("data-scrolled", !entry.isIntersecting);
    });
    top.observe(sentinel);

    return () => {
      spy.disconnect();
      top.disconnect();
      sentinel.remove();
    };
  }, []);

  return null;
}
