# Motion & performance

**Read this before adding any animation.** The site is meant to feel calm and
professional: motion confirms an action or eases content in, and that's all.

## Rules

1. **No animation library.** GSAP was removed on 2026-12-05; everything left
   is plain CSS. Adding a library for motion needs a very good reason.
2. **Only `opacity` and `transform`** are animated (plus colour/border
   transitions on hover). Nothing that triggers layout.
3. **Hover and press transitions are short**: `--dur` (180 ms) with
   `--ease-out`, defined in `tokens.css`.
4. **No ambient loops.** Nothing on the page animates on its own; motion only
   follows a scroll, hover or click.
5. **No scroll listeners.** Scroll-linked behaviour uses
   `IntersectionObserver` (`ScrollSpy`) or CSS scroll-driven animations.
6. **Reduced motion wins**: `globals.css` turns every animation and transition
   off under `prefers-reduced-motion: reduce`, and the reveal below doesn't
   even start.
7. **Nothing may start hidden in a way JS has to undo.** Content is visible
   without JS and in browsers that don't support the reveal.

## What moves

| Where | What | How |
|---|---|---|
| `[data-reveal]` (section headers, cards, timeline entries) | fades up 14px as it enters the viewport | CSS `animation-timeline: view()`, inside `@supports` and `prefers-reduced-motion: no-preference`; no JS. Browsers without scroll-driven animations show the content as is |
| Project cards | lift 2px + shadow on hover; screenshot scales 2% | CSS transitions |
| Arrows on links | nudge up-right on hover | CSS transitions |
| Theme switch | 220 ms cross-fade | View Transitions API, instant without it |

## Adding a reveal

Put `data-reveal` on the element. That's it. Don't put it on something
`hidden` toggles on and off rapidly, and don't nest reveals (the inner one
runs on its own timeline and looks jittery).

## Removed on 2026-12-05 (professional redesign)

The Minecraft theme's motion went with it: the hero's floating island and
swaying clouds, the splash pulse, the typewriter role line, the command bar's
rise-in, the hotbar selection that tracked scroll, the XP bar scrub, GSAP
scroll-in reveals and the project list's fade between filter states. The
theme toggle's growing-circle reveal became a plain cross-fade.

## Removed on 2026-12-04 (lag)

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
