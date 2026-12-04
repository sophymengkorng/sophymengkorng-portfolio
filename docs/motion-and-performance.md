# Motion & performance

Visitors reported the site **lagged because it had too much animation**
(2026-12-04). The motion was cut back to a small, cheap set. This page is the
rulebook, so new animation doesn't bring the lag back.

## The rules

1. **Animate only `transform` and `opacity`.** They run on the compositor.
   Anything else (`width`, `top`, `box-shadow`, `filter`, colours on many
   elements) repaints. One-element hover transitions of colour or shadow are fine.
2. **Nothing scrubbed to the scroll position**, except the one-element XP
   progress bar. Scrubbed tweens run on every scrolled frame.
3. **Play once.** Reveals fire when an element enters and are done. No
   replays on hover, no loops on many elements.
4. **No infinite animations on repeated elements** (every skill icon, every
   card…). A single small element may loop (the splash pulse, the cursor blink).
5. **Never create DOM for decoration.** No per-letter spans, no block grids,
   no text splitting. Count the nodes an effect adds per card × cards.
6. **Don't hijack scrolling.** Native scroll only. No smooth-scroll libraries.
7. **No `backdrop-filter`, no `mix-blend-mode` overlays, no permanent
   `will-change`.** Each forces work on every frame or pins GPU memory.
8. **Respect `prefers-reduced-motion`.** Decorative effects don't start;
   `globals.css` kills all CSS animation and transition under it.
9. **No WebGL or canvas for decoration.** The hero art is a static SVG
   rendered on the server (see [Features](./features.md#the-hero-2d-pixel-island)).
   A few large, slow, transform-only loops in the hero are allowed (the island
   float, the cloud sway); don't add more without checking the Performance panel.

## How animation is wired

Sections are server components. They only mark elements with `data-*`
attributes; **`components/shared/MotionDirector.tsx`** (the one client
component that animates) applies the matching effect from
**`modules/motion/effects.ts`**. GSAP comes from `modules/motion/gsap.ts`,
which registers only `ScrollTrigger`.

| Hook | Effect | Runs when |
|---|---|---|
| `data-reveal` | fade up 16px, 0.6 s, staggered batches | motion allowed |
| `data-project-reveal` | project card fades up 20px, 0.6 s, stagger 0.08 s | motion allowed |
| `data-projects` | stack filter + "Show all" fold; list fades out 0.15 s / in 0.35 s around a change | always (it's function); the fade only with motion allowed |
| `data-hotbar` | scroll/hover moves the selected slot; the name fades up | motion allowed |
| `data-scroll-progress` | XP bar fills with page progress (the one scrub) | always |
| `data-nav-link` | marks the nav link for the section at mid-screen | always |
| `data-xp-level` | XP level = current section number | always |

Reveals listen for `onEnter`, `onEnterBack` **and** `onLeave`, so jumping
past an element (deep link, command bar) never leaves it hidden.

### CSS-only motion

| Where | What |
|---|---|
| Hero | each block fades up 12px, 0.6 s, staggered; finished at about 1 s |
| Hero splash | pops in, then pulses (one element, transform only) |
| Hero island | floats 12px up and down, 6 s (one element) |
| Hero clouds | sway 48px, 26–34 s (three elements; hidden on phones) |
| Navbar / command bar | one-time drop / rise on load |
| Project card hover | lifts 3px with a bigger shadow; screenshot zooms 3% (0.4 s) |
| Skill slot hover | icon lifts 3px; tooltip fades in |
| Buttons | sink into their shadow when pressed |
| Theme switch | view transition circle (see [Features](./features.md#day--night-theme)) |

## Adding a new effect

1. Write it in `effects.ts` as a function bound to a new `data-*` hook.
2. Call it from `MotionDirector`, inside `media.add(MOTION_OK, …)` if it's decorative.
3. Tweens made later (in click handlers) must go through `context.add(...)`,
   so unmounting reverts them.
4. Check it against the rules above, then scroll the page with the browser's
   Performance panel open: no long frames while scrolling.

## What was removed on 2026-12-04, and why

| Removed | Why it lagged |
|---|---|
| **Lenis smooth scroll** | Took over the wheel and ran an interpolation every frame; scrolling felt "heavy" and everything tied to scroll ran late. |
| **Stone-block wall on screenshots** (`data-blocks`) | 96–168 extra DOM nodes per card, scrubbed against scroll, plus a hover ripple across all of them. |
| **Scrambling text** (`data-scramble`, ScrambleText) | Rewrote text content every frame on enter and on every card hover, which forces layout. |
| **Scroll-filled headings** (`data-fill`) | Every letter of every heading was its own span with a scrubbed opacity tween. |
| **Line-by-line slide-up** (`data-lines`, SplitText) | Split text in the browser and re-split on every resize/font load. |
| **Per-letter hero name drop** | One CSS animation per letter. |
| **Floating skill icons** | Two infinite animations per skill, on every slot, plus a 3D spin on hover. |
| **Bouncing scroll cue** | Infinite loop. |
| **Magnetic buttons** (`data-magnetic`) | `pointermove` handlers moving buttons. |
| **Slot pop-in** (`data-pop`) | Scale-from-0 stagger on every skill. |
| **Hero copy drift-out** | Scrubbed against scroll. |
| **Card drop-in with bounce + Flip filter** | `back.out` scale on large image cards, and a Flip layout animation with absolute positioning on every filter change. |
| **Island pointer tilt + scroll lift** | Kept the WebGL loop busy reacting to every pointer move and scroll event. |
| **The 3D island itself** (later the same day) | Even capped to 30 fps, a full-screen WebGL canvas redrew constantly and pulled in three.js. Replaced by a static 2D SVG island: no frame loop at all. |
