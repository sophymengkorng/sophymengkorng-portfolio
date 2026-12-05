# SEO & AI discoverability

Goal: searches for "Somonor Hong", "Hong Somonor", "CacheWraith" or "backend
developer Cambodia" find this site, and AI answer engines (ChatGPT, Claude,
Perplexity, Gemini) can describe and cite it. The "GEO" (generative engine
optimisation) half is the JSON-LD, the named AI crawlers and `/llms.txt`.

Everything is built from `content.ts` and `modules/seo/seo.ts` and statically
generated, so a new skill or social link reaches every crawler without a second edit.

## What's emitted

| Output | Source | Notes |
|---|---|---|
| `<title>`, description, keywords | `app/layout.tsx` + `seo.ts` (`HOME_TITLE`, `SEO_DESCRIPTION`, `KEYWORDS`) | Title template: `%s \| Somonor Hong` |
| Per-route titles | `SECTION_TITLES` in `seo.ts`, applied by `generateMetadata` in the page | `/about`, `/experience`, `/skills`, `/projects`, `/contact` |
| Canonical | always `/` | the section routes are the same document, so they all point to `/` |
| Open Graph / Twitter | `layout.tsx` | `og:type=profile` with first/last name and username |
| Share image | `app/opengraph-image.tsx` | 1200x630 PNG, generated at build time: the portrait (`src/assets/somonor-hong.png`), name, role, core stack, employer |
| Tab icon (favicon) | `app/icon.svg` | an "SH" monogram on a near-black rounded square, hand-written SVG |
| Home-screen icon (iOS) | `app/apple-icon.tsx` | the same monogram as a 180x180 PNG, generated at build time (iOS doesn't take SVG icons) |
| JSON-LD | `buildJsonLd()` → `<script type="application/ld+json">` in `layout.tsx` | `Person` + `WebSite` + `ProfilePage` graph; `alternateName` covers every spelling of the name; `sameAs` lists the social profiles plus `OTHER_PROFILES`; `knowsAbout` lists the skills and practices; `worksFor` names the employer (`EMPLOYER` in `seo.ts`); `alumniOf` the university; `knowsLanguage` the spoken languages; `address` includes Phnom Penh |
| `/robots.txt` | `app/robots.ts` | allows everyone, and names the AI crawlers explicitly (GPTBot, OAI-SearchBot, ChatGPT-User, ClaudeBot, Claude-SearchBot, Claude-User, PerplexityBot, Google-Extended, Applebot-Extended) |
| `/sitemap.xml` | `app/sitemap.ts` | only `/`: listing the section routes would hand crawlers duplicates |
| `/llms.txt` | `app/llms.txt/route.ts` → `buildLlmsTxt()` | plain-text brief for AI: description, names, location, roles, current employer, experience, skills, contact, pages |
| Search Console / Bing verification | env `NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION`, `NEXT_PUBLIC_BING_SITE_VERIFICATION` | optional `<meta>` tokens |

Visible on-page text matters more to answer engines than meta tags, which is
why the hero's profile card shows where you're based, your current employer
and what you're open to.

## The site URL

Every absolute URL above uses `siteConfig.url` = `NEXT_PUBLIC_SITE_URL`,
falling back to `https://cachewraith.com`. It falls back to production,
**never localhost**, so a build missing the variable can't publish canonicals
pointing at a dev server. It must be the address the site is actually served
from: `www.cachewraith.com` redirects to the apex `cachewraith.com` (see
[Deployment](./deployment.md#5-nginx-site-http-first)).

## After a deploy

1. Open `https://cachewraith.com/robots.txt`, `/sitemap.xml`, `/llms.txt`
   and `/opengraph-image` and check they load.
2. Paste the home page into Google's Rich Results Test to validate the JSON-LD.
3. In Search Console, submit `https://cachewraith.com/sitemap.xml`.

## Changing SEO wording

- Keywords, alternate names, job titles, location, description: `modules/seo/seo.ts`.
- Name, skills, links: `modules/portfolio/content.ts` (they flow into SEO automatically).
- `seo.test.ts` checks the JSON-LD shape, safe serialisation (`<` is escaped so
  content can't close the `<script>`), keywords and `llms.txt`.
