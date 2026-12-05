"use client";

import { useEffect } from "react";

/**
 * The stack filter and the "Show all" fold over the server-rendered cards in
 * `[data-projects]`. Cards are shown and hidden in place (`hidden`), never
 * re-mounted, so the page works the same with JS off — just unfiltered and
 * unfolded. No animation: the change is instant.
 */
export function ProjectFilter() {
  useEffect(() => {
    const root = document.querySelector<HTMLElement>("[data-projects]");
    if (!root) return;

    const toolbar = root.querySelector<HTMLElement>("[data-projects-toolbar]");
    const status = root.querySelector<HTMLElement>("[data-projects-status]");
    const more = root.querySelector<HTMLButtonElement>("[data-projects-more]");
    const buttons = Array.from(root.querySelectorAll<HTMLButtonElement>("[data-filter]"));
    const items = Array.from(root.querySelectorAll<HTMLElement>("[data-project]"));
    if (!items.length) return;

    let filter = "";
    let expanded = false;

    const apply = () => {
      let shown = 0;
      let matching = 0;

      for (const item of items) {
        const match = !filter || (item.dataset.tags ?? "").split("|").includes(filter);
        const visible = match && (expanded || filter !== "" || !item.hasAttribute("data-extra"));
        if (match) matching += 1;
        if (visible) shown += 1;
        item.hidden = !visible;
      }

      for (const button of buttons) {
        button.setAttribute("aria-pressed", String(button.dataset.filter === filter));
      }
      if (more) more.hidden = expanded || filter !== "" || matching === shown;
      if (status) {
        status.textContent =
          shown === items.length ? `${shown} projects` : `Showing ${shown} of ${filter ? matching : items.length}`;
      }
    };

    const choose = (event: Event) => {
      const next = (event.currentTarget as HTMLButtonElement).dataset.filter ?? "";
      if (next === filter) return;
      filter = next;
      apply();
    };
    const expand = () => {
      expanded = true;
      apply();
      // The button that had focus is gone; land on the first newly shown card.
      root.querySelector<HTMLElement>("[data-extra] a")?.focus({ preventScroll: true });
    };

    // Collapse to the folded view, then reveal the controls.
    apply();
    if (toolbar) toolbar.hidden = false;

    buttons.forEach((button) => button.addEventListener("click", choose));
    more?.addEventListener("click", expand);

    return () => {
      buttons.forEach((button) => button.removeEventListener("click", choose));
      more?.removeEventListener("click", expand);
    };
  }, []);

  return null;
}
