import { isTheme, THEME_ATTRIBUTE, THEME_STORAGE_KEY, type Theme } from "./theme";

/**
 * The browser half of theming: reading, writing and watching the attribute.
 * Only client components import this.
 */

export function readTheme(): Theme {
  const value = document.documentElement.getAttribute(THEME_ATTRIBUTE);
  return isTheme(value) ? value : "light";
}

export function writeTheme(theme: Theme): void {
  document.documentElement.setAttribute(THEME_ATTRIBUTE, theme);
  try {
    localStorage.setItem(THEME_STORAGE_KEY, theme);
  } catch {
    // Storage blocked: the choice still applies for this visit.
  }
}

/**
 * Applies a theme with a short cross-fade. A view transition snapshots the page
 * once and fades on the compositor — far cheaper than transitioning every
 * colour on every element. Without view transitions, or with reduced motion,
 * the theme simply switches.
 */
export function switchTheme(theme: Theme): void {
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!document.startViewTransition || reduceMotion) {
    writeTheme(theme);
    return;
  }
  document.startViewTransition(() => writeTheme(theme));
}

/** Calls `listener` whenever the theme attribute changes. Returns the unsubscribe. */
export function watchTheme(listener: (theme: Theme) => void): () => void {
  const observer = new MutationObserver(() => listener(readTheme()));
  observer.observe(document.documentElement, { attributes: true, attributeFilter: [THEME_ATTRIBUTE] });
  return () => observer.disconnect();
}
