# Changelog

Newest first. Each entry says **what** changed and **why**. Add an entry with
every change that lands on `master`.

## Unreleased (2026-12-05)

### Changed: style cleanup
- **Why:** Somonor found parts of the redesign noisy, hard to read and
  "AI slop": template patterns such as uppercase eyebrow labels, a serif
  italic word in every heading, numbered feature cards, dot meters and
  scroll-in fades. The cleanup follows well-known developer portfolios
  (Brittany Chiang, Lee Robinson, Emil Kowalski): plain headings, dates in a
  column, few boxes, readable contrast.
- **Section frame:** each section is now a plain label ("About",
  "Experience"…) in a left column with the content beside it. Gone: the
  "— ABOUT" eyebrow, the serif-italic phrase, the trailing full stop and the
  lead lines. Instrument Serif is no longer loaded. Section padding is
  smaller, and the divider runs on the content measure, not edge to edge.
- **Contrast:** `--ink-mute` and `--ink-faint` darkened (light) and
  lightened (dark) so small labels pass WCAG AA.
- **Hero:** role in plain text, not mono caps; the headline is one plain
  sentence; no dot-grid texture. The profile card lost its cover band, grid
  pattern, "cachewraith" tag, shadow and footer. It's now photo, name and
  handle, then label/value rows with local time as the last row.
- **About:** "What I bring" is a two-column list, not four numbered cards.
- **Experience:** same single trunk with a dot per entry, but no elbow
  connectors on every bullet, no kind badges and no mono-caps dates.
  Details are a normal bulleted list. `TIMELINE_KINDS` removed.
- **Skills:** nothing listed twice. Core skills are a two-column list with
  the level as a word; the rest of the toolbox is grouped by level
  (Advanced / Proficient / Intermediate). The three-dot meters and legend
  are gone. `SKILL_LEVELS` no longer has `dots`.
- **Projects:** 2-column grid (fits beside the label), no hover lift or
  shadow, plain "Featured" text instead of a pill, and the stack filter only
  shows when there are at least two stacks to choose from.
- **Contact:** no boxed panel and no "Email me" button next to the email
  address, which is already the link. `CONTACT_COPY.primaryCta` removed.
- **Motion:** the scroll-in fade-up (`data-reveal`) removed everywhere.
- **Copy:** em dashes replaced with plain punctuation in `content.ts`.

### Changed: current-job duties in more detail
- **What:** the work node in `TIMELINE` lists concrete duties instead of
  generic lines: API migration from Laravel to NestJS with parity testing,
  Laravel admin-portal features, community features with AI moderation, a
  Spring Boot notification microservice over RabbitMQ, and read-only AI
  tooling. Period set to "Nov 2025 – Present"; `TypeScript` and `Bun` added
  to the node's stack.
- **Why:** the old lines were too vague to show what the job involves.
- **Kept off on purpose:** company policy, so no internal project names,
  codebase figures, endpoint paths or hostnames. Only describe the kind of
  work.

## 2026-12-05: Professional redesign (merged to master)

### Changed: professional redesign
- **Why:** the site's job is to get Somonor hired. The Minecraft theme was fun
  but read as a toy to recruiters, had too much motion, and said too little
  about real experience. The new page is calm, clean and easy to scan.
- **New look:** warm neutral light/dark palettes with one teal accent,
  Geist type with an Instrument Serif italic phrase per heading, hairline
  borders, rounded cards. Pixel font, pixel icons, bevelled buttons, the dot
  grid backdrop and the grass footer are gone. New "SH" monogram favicon.
- **New content** (`content.ts`): availability pill, value statement, a
  profile card with the **photo** (`src/assets/somonor-hong.png`) and key
  facts, a longer About with "What I bring", a new **Experience** section and
  route (`/experience`) — Scholarar Cambodia plus open-source/product work —
  an optional **Education** block (hidden until filled), skills with how each
  one is used, and a Contact panel with a copy-email button. Taken from the
  GitHub profile README, since LinkedIn blocks automated reading.
- **Skill levels:** every language, framework and tool carries a level —
  Advanced / Proficient / Intermediate — shown as a badge on core cards and a
  three-dot meter on chips, with a legend (`SKILL_LEVELS`). Rust and Tauri
  added at Intermediate; Linux set to Proficient.
- **Go removed** everywhere (skills, experience, bio, SEO, share image): Somonor
  hasn't worked in Go. The Share Note project line was dropped from Experience at Somonor's request. FastAPI and Kafka also dropped; Reddit is no longer
  shown on the page (still in JSON-LD `sameAs` via `OTHER_PROFILES`).
- **Availability** is a plain text line above the name (a short accent rule,
  "Available" in the accent colour), not a bordered pill with a pulsing dot —
  that badge style reads as generic template UI.
- **Profile card** restyled: a tinted cover band with a fine grid, the photo
  overlapping its edge, facts as a 2x2 grid with mono labels, and a footer
  showing the live local time (UTC+7) for remote recruiters. **Why:** the
  first version was a plain list and looked too simple.
- **Experience is now a tree** (`TIMELINE`): one trunk with a node per
  chapter — Scholarar, own products, ETEC Center training, Royal University of
  Phnom Penh, high school — and each node's details branching off it, with
  sub-projects branching again. Replaces the separate experience list and the
  empty Education block. **Why:** Somonor asked for a tree style, and one trunk
  tells the whole story (study → training → projects → work) at a glance.
- **Background from Somonor's CV**: university (2023 – present), ETEC Center
  web-development course (Jan – Aug 2024), high school (2019 – 2022), the RUPP
  full-stack team project and the Laravel 10 Blog API, spoken languages (Khmer
  native, English intermediate), and "Phnom Penh" as the location. The phone
  number and street address in the CV were deliberately left off the public site.
  The degree node is marked "Exams passed · awaiting graduation" (new `status`
  field): all final exams are passed and the degree is awarded at graduation.
- **Share image** now shows the photo, name, role, stack and employer.
- **SEO:** JSON-LD `worksFor` Scholarar Cambodia; `llms.txt` lists experience
  and skill levels; titles and description reworded for recruiters.

### Removed
- GSAP and `@gsap/react` (dependencies), `MotionDirector` and every scroll
  effect, the 2D pixel island, splash text, typewriter, command bar, XP bar,
  hotbar/inventory, F3 panel, advancement toasts and server list, plus their
  tests (`pixelIsland`, `typing`, `favicon`, the command half of `navigation`).
- **Why:** none of it helps a recruiter, and less JavaScript means a faster page.
  Section reveals are now a CSS scroll-driven fade (no JS); the project filter
  and the active nav link are small vanilla islands (`ProjectFilter`, `ScrollSpy`).

## Unreleased: branch `chore/apex-domain-vps-20261204` (2026-12-04)
- **Canonical address is now `https://cachewraith.com`** (was `www`); `www`
  301-redirects to it. Changed the fallback in `config/site.ts` and `.env.example`.
- Deployment guide rewritten for the real VPS: shared with other apps, folder
  `/var/www/cachewraith-portfolio-website`, port 3100, Cloudflare DNS (only the
  apex record changes), and removing the portfolio from Vercel without touching
  the wraithgrid subdomains still hosted there.
- **Why:** first deploy to our own server, on the bare domain.
- **Automatic deploys with Jenkins**: every push to `master` is linted, tested
  and built in a scratch checkout, then deployed with an automatic rollback,
  with Telegram messages at each end. The pipeline is an inline Jenkins script
  (`Jenkinsfile`) triggered by a Generic Webhook Trigger, so Jenkins needs no
  repo access; the host reports what's on master (`portfolio-deploy info`). See
  [Deployment](./deployment.md#automatic-deploys-jenkins).

## 2026-12-04: lighter motion, 2D hero, bun, favicon, docs (PR #7)

### Removed: Vercel
- Removed the `.vercel` entry from `.gitignore`, the local `.vercel/` project
  link, and the Vercel CLI's `VERCEL_OIDC_TOKEN` from `.env.local`.
- **Why:** the site is moving to our own VPS. See [Deployment](./deployment.md).
  Still to do by hand: delete the Vercel project, and move DNS off Vercel.

### Changed: much lighter motion
- **Why:** visitors reported the site lagged from too much animation.
- Removed Lenis smooth scrolling (native scroll now), the stone-block wall on
  project screenshots, scrambling text, scroll-filled headings, line-by-line
  text reveals, the per-letter hero name drop, floating/spinning skill icons,
  magnetic buttons, the skill pop-in, the hero drift-out and the bouncing
  scroll cue. Dropped the GSAP SplitText, ScrambleText and Flip plugins.
- Project cards now just fade up as they enter; filtering / "Show all" fades
  the list out and back in, instead of the bouncing drop-in and Flip layout
  animation. Card hover is a small lift and a 3% screenshot zoom.
- Capped the voxel island (30 fps, lower pixel ratio, no pointer tilt or scroll
  lift); later the same day it was replaced by a 2D island (see above).
- Hero intro shortened from ~2 s to ~1 s, one fade-up per block.
- Headings are plain text (`ui/HeadingLines`, was `ui/SplitText`), not one span per letter.
- Full list and reasons: [Motion & performance](./motion-and-performance.md#what-was-removed-on-2026-12-04-and-why).

### Added: site icon (favicon)
- The browser tab showed a generic globe because the site had no icon. Added
  the navbar's grass block as `app/icon.svg` (pixel art from the same grass
  texture as the hero island, with a dark outline for light and dark tab bars)
  and a generated 180x180 `app/apple-icon` for iOS home screens.

### Changed: hero is 2D, no 3D
- Replaced the three.js voxel island with a flat 2D pixel-art island: a tile
  map rendered on the server as one static SVG (`HeroWorld`,
  `modules/scene/pixelIsland.ts`), with a square sun by day, a moon and pixel
  stars by night, and flat clouds. Day/night is pure CSS.
- Removed `three` and `@types/three`, `HeroScene`, and `modules/scene/{voxel,textures,world}.ts`
  (and `world.test.ts`; `pixelIsland.test.ts` replaces it).
- Footer now reads "Built with Next.js & GSAP".
- **Why:** asked for a hero with no 3D. It also removes the last frame loop and
  the largest dependency from the page.

### Changed: npm → Bun
- `package-lock.json` replaced by `bun.lock`; `"packageManager": "bun@1.4.3"`.
- The fresh lockfile picked the newest versions allowed by `package.json`:
  Next 16.3.8 → 16.5.0, React 19.2.8 → 19.3.1, GSAP 3.15.0 → 3.15.1.
- Use `bun run test`, not `bun test` (that's Bun's own runner).

### Added: `docs/`
- This documentation folder. The README now points here; its old design notes
  (which still described Lenis and the removed effects) moved into these pages, corrected.
- The VPS update procedure stops the service and builds from a clean `.next/`:
  building under a running server can leave pages linking CSS files that no
  longer exist (the site renders unstyled). See [Deployment](./deployment.md#updating-the-site).

## 2026-10-08: SEO and AI discoverability (PR #6)
- schema.org `Person`/`WebSite`/`ProfilePage` JSON-LD with every spelling of
  the name and `sameAs` links; keywords; profile Open Graph; a generated share
  image; `robots.txt` naming AI crawlers; `sitemap.xml`; `llms.txt`.
- Section routes get their own titles but keep `/` as canonical.
- The site URL falls back to production instead of localhost.
- About panel gained "based: Cambodia" and "status: Open to freelance".
- **Why:** searches for the name had little to match, and AI assistants had
  to scrape facts from a WebGL-heavy page. See [SEO](./seo.md).

## 2026-10-08: Count project link clicks (PR #5)
- Following a project's link or Source link sends a beacon to the console
  (`POST /portfolio/projects/{slug}/clicks`).
- **Why:** shows per project whether anyone is actually looking.
- Same PR: the stone-block wall effect on screenshots (later removed on 2026-12-04 for performance).

## 2026-10-05: Projects from the console API (PR #4)
- Projects come from `GET /api/v1/portfolio/projects` instead of a hard-coded
  list, regenerated every 60 s. Featured spotlights + compact grid, stack
  filter, "Show all" fold.
- Next bumped to 16.3.8 for GHSA-vcvr-r3jv-pc5j (critical RCE in `next/og`
  `ImageResponse`), which the later OG image route would have exposed.

## 2026-09-28: Developer × Minecraft redesign (PR #3)
- Replaced the terminal-window layout with one scrolling page dressed as game
  screens, over a three.js voxel island, with a day/night theme.
- Introduced GSAP via `MotionDirector` and `data-*` hooks, and Lenis smooth
  scrolling (Lenis later removed on 2026-12-04).

## 2026-09-05: DBML Previewer project entry (PR #2)

## 2026-09-03: Fluid layout, looping typewriter, hash-free routes (PR #1)
- Fluid `clamp()` type scale; each section fills the viewport.
- The hero line types, holds, erases and repeats (a client component, since
  pure CSS can't loop the erase).
- Sections are served at `/about`, `/projects`, … instead of `#hashes`.

## 2026-09-03: Initial project
- Built from the pixel/CRT terminal handoff in `design_handoff_cachewraith_portfolio/`.
