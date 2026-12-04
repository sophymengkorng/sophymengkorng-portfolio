# Architecture

## Stack

Next.js 16 (App Router, statically generated) · React 19 · TypeScript ·
CSS Modules · `next/font/google` · GSAP (ScrollTrigger only) ·
Vitest · Bun (package manager).

## One page, five routes

`/`, `/about`, `/skills`, `/projects` and `/contact` all serve **the same
document**: `src/app/[[...section]]/page.tsx`. The sections are bands on one
long scroll; the route only decides where the page lands.

- `generateStaticParams` lists the five routes and `dynamicParams = false`, so
  any other path is a real 404 (`not-found.tsx`), not another copy of the page.
- Each route gets its own `<title>` (`generateMetadata`), but the canonical
  stays `/`, so search engines index one page (see [SEO](./seo.md)).
- Section links are plain `<a href="/projects">`. `SectionRouter` catches the
  click, scrolls to the band and `pushState`s the URL, with no reload. With JS
  off the link still works because the route is statically generated.
- `next/link` is deliberately **not** used for them: it would scroll to the top
  and push the route itself, leaving nothing for `SectionRouter` to do.
- Section DOM ids are `b-about`, `b-skills`, `b-projects`, `b-contact`
  (`SECTION_IDS` in `modules/portfolio/constants.ts`).

## Folder map

```
src/
├── app/                         routes only
│   ├── [[...section]]/page.tsx  the one page, five routes
│   ├── layout.tsx               fonts, metadata, theme boot script, JSON-LD
│   ├── error.tsx, global-error.tsx, not-found.tsx
│   ├── opengraph-image.tsx      generated 1200x630 share card
│   ├── icon.svg, apple-icon.tsx tab icon + iOS home-screen icon (grass block)
│   ├── robots.ts, sitemap.ts, llms.txt/route.ts
├── components/
│   ├── ui/                      primitives: Button, Container, Section, SectionHeader,
│   │                            HeadingLines, TypedLines, BlinkCursor, Icons
│   ├── shared/                  page chrome and client controllers:
│   │                            Navbar, Footer, Backdrop, ThemeToggle, CommandBar,
│   │                            SectionRouter, MotionDirector
│   └── features/                one folder per section:
│                                hero (Hero, HeroWorld, Splash), about, skills,
│                                projects (Projects, ProjectClickTracker), contact
├── modules/                     logic, no JSX
│   ├── portfolio/               content, types, constants, console API, project
│   │                            filters, click tracking, command resolver,
│   │                            scrolling, skill icons, typewriter state
│   ├── motion/                  GSAP registration + the scroll effects
│   ├── scene/                   the hero's 2D pixel island as data (tile map + textures)
│   ├── seo/                     keywords, JSON-LD, llms.txt builder
│   ├── brand/                   the site icon (grass block) as SVG
│   └── theme/                   day/night: pure resolver + boot script, and the DOM half
├── config/                      site.ts (site metadata), console.ts (API address)
├── styles/                      tokens.css (design tokens), globals.css
└── tests/unit/                  Vitest
```

Rule of thumb: **`modules/` holds logic that can be unit-tested without a
DOM; `components/` holds markup.** Anything that touches `window` lives in a
client component or a module only client components import (`scroll.ts`,
`theme/dom.ts`, `motion/*`).

## Server components first

Every section is a **server component**. Only these are client components
(`"use client"`):

| Component | Why it needs the browser |
|---|---|
| `Splash` | click to cycle the splash text |
| `TypedLines` | the typewriter loop |
| `ThemeToggle` | day/night switch |
| `CommandBar` | the chat input |
| `SectionRouter` | turns section links into in-page scrolls |
| `MotionDirector` | applies every GSAP effect |
| `ProjectClickTracker` | counts project link clicks |

Sections never import GSAP. They mark elements with `data-*` attributes and
**`MotionDirector` is the single client component that animates them** (see
[Motion & performance](./motion-and-performance.md)). The alternative, a
`useGSAP` per section, would turn every section into a client component.

## Page composition

```tsx
<>
  <Backdrop />        // fixed, static pixel grid behind everything
  <Navbar />          // section links + XP-bar scroll progress
  <main className="page">
    <Hero /> <About /> <Skills /> <Projects /> <Contact />
  </main>
  <Footer />
  <CommandBar />      // Minecraft chat, press "/"
  <SectionRouter />   // renders nothing; handles links + back/forward
  <MotionDirector />  // renders nothing; runs the effects
</>
```

## Scrolling

Scrolling is the **browser's native scrolling**. Every programmatic jump
(nav links, command bar, back/forward, landing on `/projects`) goes through
`modules/portfolio/scroll.ts`:

- `nativeScroller.toElement` / `toTop`: smooth, or instant with reduced motion.
- `navigateToSection` / `navigateToTop`: scroll **and** `pushState`, so the
  address bar and the scroll position never disagree.
- Every URL written there comes from `sectionHref(SectionId)`, never from a
  clicked element's `href`, so page content can't steer `pushState`.

There used to be a Lenis smooth-scroll layer. It was removed on 2026-12-04
because it hijacked the wheel and ran every frame (see the [changelog](./changelog.md)).

## Styling

- **CSS Modules**, one per component; globals only in `styles/globals.css`.
- **Tokens** (`styles/tokens.css`): two palettes, day and night, switched by
  `data-theme` on `<html>`; fluid `clamp()` type sizes; `--container` is the
  one content width (`min(100% - 2 * gutter, 1560px)`).
- **Type**: Pixelify Sans for headings/labels/buttons (the Minecraft half),
  Geist for reading text, Geist Mono for code bits. Loaded with
  `next/font/google`, so they are self-hosted at build time.
- **Breakpoint is 900px**, not 760px: media queries include the scrollbar, so
  768/820/834px tablets must land on the single-column layout.
- Hard rules: no `backdrop-filter`, no `mix-blend-mode` overlays, no permanent
  `will-change` (see [Motion & performance](./motion-and-performance.md)).

## Design origin

The site started from the pixel/CRT terminal design in
`design_handoff_cachewraith_portfolio/` (direction 1b, the hybrid page with a
command bar). It was later redesigned as "Developer × Minecraft"; the
`$ shell` eyebrows and the command bar, now Minecraft chat, survive from the
original. Direction 1a (the pure shell) was never built; it could live at a
`/terminal` easter-egg route.
