"use client";

import { useEffect, useId, useRef, useState } from "react";
import { SECTION_ORDER } from "@/modules/portfolio/constants";
import { NAV_LABELS } from "@/modules/portfolio/content";
import { sectionHref } from "@/modules/portfolio/navigation";
import styles from "./Navbar.module.css";

/**
 * The section links on phones, where the bar has no room for them: a
 * "Menu" button that opens a ruled list under the bar (the disclosure
 * pattern, not a modal). Links stay plain anchors, so `SectionRouter`
 * still does the scrolling; this only closes the panel. It also closes on
 * Escape (focus goes back to the button), on a click outside, and if the
 * window grows past the breakpoint where the inline links come back.
 */
export function MobileMenu() {
  const [open, setOpen] = useState(false);
  const panelId = useId();
  const root = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;

    function onKey(event: KeyboardEvent) {
      if (event.key !== "Escape") return;
      setOpen(false);
      button.current?.focus();
    }
    function onPointer(event: PointerEvent) {
      if (event.target instanceof Node && !root.current?.contains(event.target)) setOpen(false);
    }
    const wide = window.matchMedia("(min-width: 861px)");
    function onWide() {
      if (wide.matches) setOpen(false);
    }

    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onPointer);
    wide.addEventListener("change", onWide);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onPointer);
      wide.removeEventListener("change", onWide);
    };
  }, [open]);

  return (
    <div ref={root} className={styles.menu}>
      <button
        ref={button}
        type="button"
        className={styles.menuButton}
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen((value) => !value)}
      >
        {open ? "Close" : "Menu"}
      </button>
      <div id={panelId} className={styles.panel} hidden={!open}>
        <ul className={styles.panelLinks}>
          {SECTION_ORDER.map((section) => (
            <li key={section}>
              <a className={styles.panelLink} href={sectionHref(section)} onClick={() => setOpen(false)}>
                {NAV_LABELS[section]}
              </a>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
