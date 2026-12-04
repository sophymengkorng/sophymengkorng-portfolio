import { SECTION_IDS, SECTION_ORDER } from "@/modules/portfolio/constants";
import { gsap, ScrollTrigger } from "./gsap";

/**
 * Scroll and pointer behaviours, each bound to a declarative `data-*` hook the
 * server-rendered markup carries. `MotionDirector` decides which run (motion
 * preference); each function here only knows how to apply its one effect.
 * Tweens and triggers are created inside the director's GSAP context, so
 * reverting it undoes them; DOM listeners are returned as cleanups.
 *
 * Kept deliberately light: every effect animates only `opacity` and
 * `transform`, plays once per element, and nothing is scrubbed against the
 * scroll position except the one-element progress bar. No text splitting, no
 * per-letter tweens, no DOM created for decoration.
 */

const EASE = "power2.out";

function all<T extends Element = HTMLElement>(selector: string): T[] {
  return gsap.utils.toArray<T>(selector);
}

/**
 * Fades `items` up a little as they enter, in staggered batches. Both
 * directions: a jump past an element (a deep link, the command bar) must not
 * leave it hidden when the reader scrolls back up to it.
 */
function fadeUpOnEnter(items: Element[], { y, stagger }: { y: number; stagger: number }): void {
  if (!items.length) return;

  gsap.set(items, { autoAlpha: 0, y });

  const show = (batch: Element[]) =>
    gsap.to(batch, { autoAlpha: 1, y: 0, duration: 0.6, ease: EASE, stagger, overwrite: true });

  ScrollTrigger.batch(items, {
    start: "top 92%",
    onEnter: show,
    onEnterBack: show,
    onLeave: show,
  });
}

/** `[data-reveal]`: fade up as it enters. */
export function revealOnEnter(): void {
  fadeUpOnEnter(all("[data-reveal]"), { y: 16, stagger: 0.06 });
}

/**
 * `[data-project-reveal]`: project cards fade up in a short stagger. Only
 * cards showing when this runs are set up; one folded away or filtered out
 * arrives through `projectFilter`'s fade instead, so it is never left
 * invisible.
 */
export function revealProjects(): void {
  const items = all("[data-project-reveal]").filter((item) => item.offsetParent !== null);
  fadeUpOnEnter(items, { y: 20, stagger: 0.08 });
}

/**
 * `[data-projects]`: the stack filter and the "Show all" fold over the
 * server-rendered cards. Cards are shown and hidden in place (`display`),
 * never re-mounted.
 *
 * This is function, not decoration, so it runs for everyone; `animate` only
 * decides whether the change is faded. With motion allowed, the lists dip out,
 * the cards are swapped while nothing is visible, and the lists fade back in:
 * two opacity tweens on two elements, however many cards there are. Opacity
 * rather than `autoAlpha`, so a card can take focus while the lists fade in.
 * The page below gets taller or shorter, so every ScrollTrigger is refreshed
 * after each change.
 */
export function projectFilter(context: gsap.Context, animate: () => boolean): () => void {
  const root = document.querySelector<HTMLElement>("[data-projects]");
  if (!root) return () => {};

  const toolbar = root.querySelector<HTMLElement>("[data-projects-toolbar]");
  const status = root.querySelector<HTMLElement>("[data-projects-status]");
  const more = root.querySelector<HTMLElement>("[data-projects-more]");
  const moreButton = more?.querySelector("button");
  const buttons = Array.from(root.querySelectorAll<HTMLButtonElement>("[data-filter]"));
  const items = Array.from(root.querySelectorAll<HTMLElement>("[data-project]"));
  const lists = Array.from(root.querySelectorAll<HTMLElement>("ol"));
  if (!items.length) return () => {};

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
      item.style.display = visible ? "" : "none";
    }

    for (const button of buttons) {
      button.setAttribute("aria-pressed", String(button.dataset.filter === filter));
    }
    if (more) more.hidden = expanded || filter !== "" || matching === shown;
    if (status) {
      status.textContent =
        shown === items.length ? `${shown} projects` : `Showing ${shown} of ${filter ? matching : items.length}`;
    }

    // A card folded away before its scroll-in reveal ran must not come back
    // invisible: anything shown now is fully shown.
    gsap.set(root.querySelectorAll("[data-project-reveal]"), { clearProps: "opacity,visibility,transform" });
    ScrollTrigger.refresh();
  };

  /** Applies the current state, faded when motion is allowed, then runs `after`. */
  const update = (after?: () => void) => {
    const swap = () => {
      apply();
      after?.();
    };
    if (!animate() || !lists.length) {
      swap();
      return;
    }

    // Tweens started from clicks join the director's context, so unmounting
    // it still reverts them. A second click mid-fade overwrites the first; its
    // own swap reads the latest filter, so the last choice always wins.
    context.add(() => {
      gsap.to(lists, {
        opacity: 0,
        duration: 0.15,
        ease: "power1.in",
        overwrite: true,
        onComplete: () =>
          context.add(() => {
            swap();
            gsap.to(lists, { opacity: 1, duration: 0.35, ease: EASE, overwrite: true });
          }),
      });
    });
  };

  const choose = (event: Event) => {
    const next = (event.currentTarget as HTMLButtonElement).dataset.filter ?? "";
    if (next === filter) return;
    filter = next;
    update();
  };
  const expand = () => {
    expanded = true;
    // The button that had focus is gone; land on the first newly shown card.
    update(() => root.querySelector<HTMLElement>("[data-extra] a")?.focus({ preventScroll: true }));
  };

  // Collapse to the folded view before anything is measured.
  apply();
  if (toolbar) toolbar.hidden = false;

  buttons.forEach((button) => button.addEventListener("click", choose));
  moreButton?.addEventListener("click", expand);

  return () => {
    buttons.forEach((button) => button.removeEventListener("click", choose));
    moreButton?.removeEventListener("click", expand);
  };
}

/**
 * `[data-hotbar]`: scrolling through the hotbar's band moves the selected slot
 * across it, like the mouse wheel in the game, and the item name pops up above
 * it. Hovering a slot selects it as well. The DOM is only touched when the
 * selection actually changes, never on every scrolled frame.
 */
export function hotbar(): () => void {
  const bar = document.querySelector<HTMLElement>("[data-hotbar]");
  const name = bar?.querySelector<HTMLElement>("[data-hotbar-name]");
  const slots = bar ? Array.from(bar.querySelectorAll<HTMLElement>("[data-hotbar-slot]")) : [];
  if (!bar || !name || !slots.length) return () => {};

  let selected = 0;
  const select = (index: number) => {
    if (index === selected) return;
    slots[selected]?.removeAttribute("data-selected");
    slots[index]?.setAttribute("data-selected", "");
    selected = index;
    name.textContent = slots[index]?.dataset.hotbarSlot ?? "";
    gsap.fromTo(name, { autoAlpha: 0, y: 6 }, { autoAlpha: 1, y: 0, duration: 0.25, ease: EASE, overwrite: true });
  };

  ScrollTrigger.create({
    trigger: bar,
    start: "top 85%",
    end: "bottom 15%",
    onUpdate: ({ progress }) => select(Math.min(slots.length - 1, Math.floor(progress * slots.length))),
  });

  const cleanups = slots.map((slot, index) => {
    const hover = () => select(index);
    slot.addEventListener("pointerenter", hover);
    return () => slot.removeEventListener("pointerenter", hover);
  });

  return () => cleanups.forEach((cleanup) => cleanup());
}

/** `[data-scroll-progress]`: a bar that fills with overall page progress. */
export function scrollProgress(): void {
  const bar = document.querySelector("[data-scroll-progress]");
  if (!bar) return;

  gsap.fromTo(
    bar,
    { scaleX: 0 },
    { scaleX: 1, ease: "none", scrollTrigger: { start: 0, end: "max", scrub: true } },
  );
}

/** `[data-nav-link]`: mark the link for whichever section holds mid-screen. */
export function activeNavLink(): void {
  for (const section of SECTION_ORDER) {
    const band = document.getElementById(SECTION_IDS[section]);
    const link = document.querySelector(`[data-nav-link="${section}"]`);
    if (!band || !link) continue;

    ScrollTrigger.create({
      trigger: band,
      start: "top 50%",
      end: "bottom 50%",
      onToggle: ({ isActive }) =>
        isActive ? link.setAttribute("aria-current", "location") : link.removeAttribute("aria-current"),
    });
  }
}

/**
 * `[data-xp-level]`: the XP bar's level is the section you are in — 0 on the
 * hero, 1–4 after. Only written when it changes, never per scrolled frame.
 */
export function xpLevel(): void {
  const label = document.querySelector("[data-xp-level]");
  if (!label) return;

  const show = (level: number) => {
    const text = String(level);
    if (label.textContent !== text) label.textContent = text;
  };

  SECTION_ORDER.forEach((section, index) => {
    const band = document.getElementById(SECTION_IDS[section]);
    if (!band) return;

    ScrollTrigger.create({
      trigger: band,
      start: "top 50%",
      onEnter: () => show(index + 1),
      onLeaveBack: () => show(index),
    });
  });
}
