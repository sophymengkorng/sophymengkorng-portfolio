# Changelog

Newest first. Each entry says **what** changed and **why**. Add an entry with
every change that lands on `master`.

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
