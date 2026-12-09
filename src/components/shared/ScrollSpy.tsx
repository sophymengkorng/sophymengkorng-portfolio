"use client";

import { useEffect } from "react";
import { SECTION_IDS, SECTION_ORDER } from "@/modules/portfolio/constants";
import type { SectionId } from "@/modules/portfolio/types";

/**
 * Marks the section nearest the top of the reading area with `aria-current`.
 * Position-based tracking also works for the final, short Contact section,
 * which may never reach the exact middle pixel of the viewport.
 */
export function ScrollSpy() {
  useEffect(() => {
    const links = new Map(
      SECTION_ORDER.map((section) => [section, document.querySelector<HTMLElement>(`[data-nav-link="${section}"]`)]),
    );

    function updateActiveSection() {
      const headerHeight = document.querySelector<HTMLElement>("header")?.offsetHeight ?? 0;
      const marker = window.scrollY + headerHeight + 24;
      let active: SectionId = SECTION_ORDER[0];

      for (const section of SECTION_ORDER) {
        const element = document.getElementById(SECTION_IDS[section]);
        if (element && element.offsetTop <= marker) active = section;
      }

      // The last section can be shorter than the viewport, so its heading may
      // never cross the marker before the browser reaches the scroll limit.
      if (window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2) {
        active = SECTION_ORDER[SECTION_ORDER.length - 1]!;
      }

      for (const section of SECTION_ORDER) {
        const link = links.get(section);
        if (!link) continue;
        if (section === active) link.setAttribute("aria-current", "location");
        else link.removeAttribute("aria-current");
      }
    }

    let frame = 0;
    function scheduleUpdate() {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(updateActiveSection);
    }

    updateActiveSection();
    window.addEventListener("scroll", scheduleUpdate, { passive: true });
    window.addEventListener("resize", scheduleUpdate);

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", scheduleUpdate);
      window.removeEventListener("resize", scheduleUpdate);
    };
  }, []);

  return null;
}
