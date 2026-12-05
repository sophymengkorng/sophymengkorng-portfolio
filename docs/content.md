# Editing content

**All copy lives in `src/modules/portfolio/content.ts`.** Components never
hard-code text, so a wording change is a one-file edit. Projects are the
exception: they come from the console (see
[Projects & console API](./projects-and-console-api.md)).

## What lives where

| Export | Shown in | Notes |
|---|---|---|
| `IDENTITY.name` | hero `<h1>`, nav, page titles, JSON-LD, `llms.txt`, footer | |
| `IDENTITY.role` | under the name, the nav (from 1080px), share image | |
| `IDENTITY.location` | the hero's top line, before the local time | city, country |
| `IDENTITY.availability` | the line above the name | `label` (in the accent colour) + `detail`; keep it true, it's the first thing a recruiter reads |
| `IDENTITY.headline` | the hero statement | one plain sentence |
| `IDENTITY.intro` | the paragraph under the statement | |
| `IDENTITY.pitch` | one-line summary | the SEO description is written separately in `seo.ts` |
| `HERO_FACTS` | the ruled facts strip that closes the hero | three short pairs (the strip has three columns) |
| `LOCAL_TIME` | the clock on the hero's top line | IANA `zone` + the `offset` shown before the clock loads |
| `SECTION_COPY` | each section's label | `title` only, e.g. "Experience" |
| `NAV_LABELS` | navbar links | |
| `ABOUT_PARAGRAPHS` | About | the first paragraph is shown in the darker text colour |
| `ABOUT_STRENGTHS` | About → "What I bring" list | four reads best (two rows of two) |
| `TIMELINE` | Experience timeline | newest first; one node per chapter: `kind` (`work`/`projects`/`training`/`education`, not shown on the page), `title`, `org`, optional `orgHref`, `period` (free text), `current` (filled dot), `status` (short note after the org), `summary`, `branches`, `stack`. A branch is `{ text }` (a bullet), `{ title, text }`, or `{ title, points }` (a sub-project whose points nest under it). Don't name the employer's internal projects; describe the work |
| `SPOKEN_LANGUAGES` | the line under the tree, `llms.txt`, JSON-LD `knowsLanguage` | |
| `SKILL_LEVELS` | Skills → the level words | `advanced`, `proficient`, `intermediate`; rename the labels here |
| `CORE_SKILLS` | Skills → the core list | `{ name, level, usage }`; the level shows as a word; each name needs a logo |
| `SKILL_GROUPS` | Skills → "Also in the toolbox" (by level), `llms.txt` (by category) | items are `{ name, level }`; items also in `CORE_SKILLS` are skipped on the page; each name needs a logo |
| `PRACTICES` | Skills → "Practices" line | joined with " · " |
| `CONTACT_COPY` | Contact lead text and button labels | |
| `EMAIL`, `SOCIAL_LINKS`, `DISCORD` | Contact (and GitHub/LinkedIn in the hero) | `EMAIL` and `SOCIAL_LINKS` also feed JSON-LD (`email`, `sameAs`) and `llms.txt` |
| `OTHER_PROFILES` | not shown | extra `sameAs` URLs for search engines (Reddit) |
| `PROJECTS_EMPTY` | Projects, when the console returns nothing | followed by a GitHub link |
| `FOOTER` | footer | |

Site-wide metadata (site name, default title/description, canonical URL) is in
`src/config/site.ts`. SEO-specific wording (keywords, alternate names, job
titles, employer, location) is in `src/modules/seo/seo.ts`; see [SEO](./seo.md).

## Changing the photo

The portrait is `src/assets/somonor-hong.png`, statically imported by the hero
(so Next knows its size and makes a blur placeholder) and read from disk by
`app/opengraph-image.tsx` for the share card. Replace the file, keeping the
name, with a square image. **Use at least 600x600**: the current file is
200x200, which looks soft on high-density screens.

## Adding a skill

1. Add `{ name, level }` to a group in `SKILL_GROUPS` (or to `CORE_SKILLS`
   with a `usage` line). `level` is `"advanced"`, `"proficient"` or
   `"intermediate"`. Keep levels honest; interviewers ask about them.
2. Map its logo in `src/modules/portfolio/skillIcons.ts`. Logos come from
   [Simple Icons](https://simpleicons.org) (CC0), pinned to an exact version
   (`simple-icons` in `package.json`) so a release can't silently drop one.
   Near-black brand colours draw in the text colour, so they show in dark mode.
3. Run `bun run test`: `skillIcons.test.ts` fails if any listed skill has no logo.

The new skill automatically shows up in the keywords, JSON-LD `knowsAbout` and `llms.txt`.

## Adding a social link

Add it to `SOCIAL_LINKS` with `external: true`, and give it an icon in
`components/ui/SocialIcon.tsx` (by `label`). It appears in Contact and in the
JSON-LD `sameAs` list, which tells search engines the profiles belong to the
same person. A profile you want search engines to know about but not show
goes in `OTHER_PROFILES`.

## Things that are not content

- The project grid's fold size and filter rules are constants in
  `modules/portfolio/projects.ts`, see
  [Projects](./projects-and-console-api.md#display-rules).
