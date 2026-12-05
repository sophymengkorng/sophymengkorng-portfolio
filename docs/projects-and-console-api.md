# Projects & the console API

Projects are **not** in `content.ts`. They are managed in the separate
CacheWraith console app and fetched from its public API at build time and on
regeneration.

## Where they come from

```
GET {CONSOLE_API_URL}/portfolio/projects
→ { "data": [ ConsoleProject, … ] }
```

`CONSOLE_API_URL` defaults to `https://console.cachewraith.com/api/v1`
(`src/config/console.ts`). One item looks like:

```ts
interface ConsoleProject {
  title: string;          // required
  slug: string;           // required, unique
  description: string | null;
  stack: string[];
  liveUrl: string | null;
  repoUrl: string | null;
  coverUrl: string | null; // served from the console's /storage
  isFeatured: boolean;
}
```

The order is whatever order was arranged in the console.

## How a project is mapped (`toProject` in `modules/portfolio/api.ts`)

| Site field | Rule |
|---|---|
| `index` | its position, `01`, `02`, … |
| `href` (the card's link) | `liveUrl`, falling back to `repoUrl` |
| `repoHref` (separate "Source" link) | `repoUrl`, only when the card already links to the live site |
| `hrefLink` | `"live"` or `"repo"`, which link the card is (used for click counting) |
| `coverUrl` | screenshot; `null` shows a plain tile with the first letter of the name |
| `featured` | `isFeatured === true` |

Every URL is re-checked with `httpUrl()`: anything that isn't `http(s)` is
dropped, even though the console only stores http(s) links (defence in depth).
Items missing `title` or `slug` are skipped.

## Caching and outages

- Fetched on the server with `next: { revalidate: 60 }`: the page is rebuilt
  in the background at most once a minute, so visitors never hit the
  console's per-IP rate limit.
- 5-second timeout, so a hung console can't stall a build or regeneration.
- **Console down during a background regeneration** → it throws, Next keeps
  serving the last good page and retries on the next request. An outage never
  replaces real projects with the empty state.
- **Console down during `next build`** → it returns an empty list, so an
  outage can't block a deploy. The first successful regeneration (within a
  minute of the first visit) fills the section in.
- **Misconfigured `CONSOLE_API_URL`** (not https, not a URL) → throws in both
  cases. That's a mistake to fix, not an outage to ride out.

## Cover images

Covers go through `next/image`, so the browser loads them from this site's own
origin (`/_next/image?...`) and the CSP's `img-src 'self'` still holds.
`next.config.ts` only allows the console's host and `/storage/**` path
upstream, https-only outside `next dev`.

On a VPS the optimizer runs inside `next start`, so it uses the server's CPU
and caches resized images in `.next/cache/images`.

## Display rules

Constants in `modules/portfolio/projects.ts`:

| Constant | Value | Meaning |
|---|---|---|
| `COLLAPSED_COUNT` | 6 | index rows shown before **Show all** (when no filter is picked) |
| `FILTER_MIN_PROJECTS` | 4 | fewer projects than this → no filter bar |
| `FILTER_MAX_CHIPS` | 8 | at most this many stack chips |
| `CARD_MAX_TAGS` | 4 | index rows show this many stack items, then `+N` |

- **Featured** projects lead as plates: the screenshot in a hairline frame
  on the left, a "Featured" label, the name (with an arrow), host,
  description, stack and Source link on the right; stacked under 800px. No
  card box: the plate sits on the page.
- The rest form a **ruled index**: one row per project with a 152px
  thumbnail (88px under 600px), the name, host (one line, cut with "…" if
  too long), a two-line description, the
  stack as plain text joined by " · ", and an arrow on the right (hidden on
  phones). The whole row is the link; the Source link sits above it.
- A project with **no cover** shows diagonal hatching (the drawing-sheet
  sign for an empty field), not a fake initial.
- **Stack filter chips** are stacks used by more than one project, most used
  first, case-insensitive (`TypeScript` = `Typescript`).
- Everything is server-rendered and complete without JS: all cards show and
  the toolbar stays hidden. The filter and the fold are applied by the
  `ProjectFilter` client island (`components/features/projects/ProjectFilter.tsx`),
  which toggles each card's `hidden` attribute in place, never re-mounting
  them. Changes are instant, with no fade.
- A **More on GitHub** link always closes the section; when the console
  returns nothing, `PROJECTS_EMPTY` is shown with a GitHub link instead.

## Click counting

Following a project's link is counted in the console:

```
POST {CONSOLE_API_URL}/portfolio/projects/{slug}/clicks
body (form-encoded): link=live | link=repo
```

- `ProjectClickTracker` is one delegated listener on the document, so the cards
  stay server components and a card re-shown by the filter needs nothing re-bound.
- Counted: left click and middle click (`auxclick`, opens a background tab).
  Not counted: right click.
- Links carry `data-project-link="live|repo"`; the card carries
  `data-project-slug`.
- Sent with `navigator.sendBeacon` (falls back to `fetch` with `keepalive`).
  A form-encoded POST is a CORS "simple" request, so no preflight, and the
  browser delivers it even while the link takes over the page.
- Best effort: a blocked or failed beacon is dropped silently and never
  delays navigation. The CSP allows it through `connect-src` for the console's origin.
