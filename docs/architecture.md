# Architecture

## Stack

Next.js 16 (App Router, statically generated) · React 19 · TypeScript ·
CSS Modules · `next/font/google` · Vitest · Bun (package manager). No
animation library.

## One page, six routes

`/`, `/about`, `/experience`, `/skills`, `/projects` and `/contact` all serve **the same
document**: `src/app/[[...section]]/page.tsx`. The sections are bands on one
long scroll; the route only decides where the page lands.

- `generateStaticParams` lists the six routes and `dynamicParams = false`, so
  any other path is a real 404 (`not-found.tsx`), not another copy of the page.
- Each route gets its own `<title>` (`generateMetadata`), but the canonical
  stays `/`, so search engines index one page (see [SEO](./seo.md)).
- Section links are plain `<a href="/projects">`. `SectionRouter` catches the
  click, scrolls to the band and `pushState`s the URL, with no reload. With JS
  off the link still works because the route is statically generated.
- `next/link` is deliberately **not** used for them: it would scroll to the top
  and push the route itself, leaving nothing for `SectionRouter` to do.
- Section DOM ids are `about`, `experience`, `skills`, `projects`, `contact`
  (`SECTION_IDS` in `modules/portfolio/constants.ts`), so `#projects` also works.

## Folder map

```
src/
├── app/                         routes only
│   ├── [[...section]]/page.tsx  the one page, six routes
│   ├── layout.tsx               fonts, metadata, theme boot script, JSON-LD
│   ├── error.tsx, global-error.tsx, not-found.tsx
│   ├── opengraph-image.tsx      generated 1200x630 share card (with the portrait)
│   ├── icon.svg, apple-icon.tsx tab icon + iOS home-screen icon ("SH" monogram)
│   ├── robots.ts, sitemap.ts, llms.txt/route.ts
├── assets/                      somonor-hong.png (the portrait)
├── components/
│   ├── ui/                      primitives: Button, Container, Section, SectionHeader,
│   │                            Icons (line icons), SocialIcon (brand marks, server-only)
│   ├── shared/                  page chrome and client controllers:
│   │                            Navbar, ScrollSpy, ThemeToggle, Footer, SectionRouter
│   └── features/                one folder per section:
│                                hero, about, experience, skills,
│                                projects (Projects, ProjectFilter, ProjectClickTracker),
│                                contact (Contact, CopyEmail)
├── modules/                     logic, no JSX
│   ├── portfolio/               content, types, constants, console API, project
│   │                            filters, click tracking, section routes,
│   │                            scrolling, skill icons
│   ├── seo/                     keywords, JSON-LD, llms.txt builder
│   └── theme/                   light/dark: pure resolver + boot script, and the DOM half
├── config/                      site.ts (site metadata), console.ts (API address)
├── styles/                      tokens.css (design tokens), globals.css
└── tests/unit/                  Vitest
```

Rule of thumb: **`modules/` holds logic that can be unit-tested without a
DOM; `components/` holds markup.** Anything that touches `window` lives in a
client component or a module only client components import (`scroll.ts`,
`theme/dom.ts`).

## Server components first

Every section is a **server component**. The client islands are listed in
[Features](./features.md#client-islands); each is small and renders little
or nothing. Interactive behaviour over server markup (the project filter, the
scroll spy) works through `data-*` hooks, so the sections themselves never
become client components.

## Page composition

```tsx
<>
  <a className="skip-link" href="#main">Skip to content</a>
  <Navbar />          // sticky; links, theme toggle, "Hire me"; contains <ScrollSpy />
  <main id="main">
    <Hero /> <About /> <Experience /> <Skills /> <Projects /> <Contact />
  </main>
  <Footer />
  <SectionRouter />   // renders nothing; handles links + back/forward
</>
```

## Scrolling

Scrolling is the **browser's native scrolling**. Every programmatic jump
(nav links, "Hire me", back/forward, landing on `/projects`) goes through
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
- **Tokens** (`styles/tokens.css`): two palettes, light and dark, switched by
  `data-theme` on `<html>`. Warm neutrals, one teal accent (`--accent`) used
  sparingly, hairline borders, almost no shadow, 14px card radius. Every text
  colour passes WCAG AA contrast on the page background. `--container` is
  the one content width (`min(100% - 2 * gutter, 1120px)`).
- **Section frame** (`ui/Section`): from 900px up, each section is a two-column
  grid: a plain `<h2>` label in a 180px column (sticky while you scroll that
  section) and the content beside it. A hairline on the content measure
  separates sections. Below 900px the label sits above the content.
- **Type**: Geist for everything, at a few sizes; Geist Mono is loaded but
  only used sparingly. No display serif, no uppercase eyebrow labels. Loaded
  with `next/font/google`, so fonts are self-hosted at build time.
- **Breakpoints**: 900px (hero and section frame stack), 860px (nav links
  hide, contact stacks), 800/600px (project cards), 640px (two-column lists
  and the timeline's date column stack).
- `html` has `scroll-padding-top` equal to the nav height, so in-page jumps
  land below the sticky bar.

## Design history

The site started from the pixel/CRT terminal design in
`design_handoff_cachewraith_portfolio/`, became "Developer × Minecraft", and
on 2026-12-05 was redesigned as a clean, professional résumé page aimed at
recruiters (see the [changelog](./changelog.md)). The handoff folder is kept
for reference only; nothing imports it.
