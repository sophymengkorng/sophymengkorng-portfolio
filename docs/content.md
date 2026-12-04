# Editing content

**All copy lives in `src/modules/portfolio/content.ts`.** Components never
hard-code text, so a wording change is a one-file edit. Projects are the
exception: they come from the console (see
[Projects & console API](./projects-and-console-api.md)).

## What lives where

| Export | Shown in | Notes |
|---|---|---|
| `IDENTITY.name` | page titles, JSON-LD, `llms.txt`, footer | |
| `IDENTITY.nameLines` | hero heading | one entry per line, e.g. `["SOMONOR", "HONG"]` |
| `IDENTITY.role` | hero typewriter line | typed, erased and retyped in a loop |
| `IDENTITY.alias` | hero, next to the stack chips | |
| `IDENTITY.joined` | hero eyebrow (yellow chat line) | |
| `IDENTITY.bio` | About, the large statement | |
| `IDENTITY.pitch` | About, the paragraph | the SEO description is written separately in `seo.ts` |
| `SPLASHES` | yellow splash next to the name | clicking it shows the next one |
| `SECTION_COPY` | each section header | `index` (`01`), `kicker` (`$ cat about.md`), `title` lines; the last title line is painted in the accent colour |
| `DEBUG_TITLE`, `ABOUT_META` | the F3 debug panel in About | `accent: true` colours a value |
| `SKILL_GROUPS` | hotbar + inventory in Skills | the first group's first three items are also the hero's stack chips |
| `EMAIL`, `SOCIAL_LINKS`, `DISCORD` | Contact | `EMAIL` and `SOCIAL_LINKS` also feed JSON-LD (`email`, `sameAs`) and `llms.txt` |
| `PROJECT_TOAST`, `FEATURED_PROJECT_TOAST` | the line above each project name | |
| `PROJECTS_EMPTY` | Projects, when the console returns nothing | |
| `FOOTER` | footer | |

Site-wide metadata (site name, default title/description, canonical URL) is in
`src/config/site.ts`. SEO-specific wording (keywords, alternate names, job
titles, location) is in `src/modules/seo/seo.ts`; see [SEO](./seo.md).

## Adding a skill

1. Add the name to a group in `SKILL_GROUPS`.
2. Map its logo in `src/modules/portfolio/skillIcons.ts`. Logos come from
   [Simple Icons](https://simpleicons.org) (CC0), pinned to an exact version
   (`simple-icons` in `package.json`) so a release can't silently drop one.
   VS Code has no entry in Simple Icons, so it is mapped to a plain `< >`
   glyph in its blue. (At render time a name with no mapping would fall back
   to two letters, e.g. `SB`, but the test below doesn't allow that.)
3. Run `bun run test`: `skillIcons.test.ts` fails if any listed skill has no logo.

The new skill automatically shows up in the hotbar, the inventory, the
keywords and `llms.txt`.

## Adding a social link

Add it to `SOCIAL_LINKS` with `external: true`. It appears in the Contact
server list and in the JSON-LD `sameAs` list, which tells search engines the
profiles belong to the same person.

## Changing the typewriter speed

`TYPING_TIMING` in `src/modules/portfolio/typing.ts` (milliseconds per key,
per backspace, pause at the end, pause before restarting).

## Things that are not content

- The command bar's commands live in `modules/portfolio/navigation.ts`
  (`resolveCommand`), see [Features](./features.md#command-bar).
- The project grid's fold size and filter rules are constants in
  `modules/portfolio/projects.ts`, see
  [Projects](./projects-and-console-api.md#display-rules).
