# Features

How each part of the page works. Everything is a server component unless
listed under [Client islands](#client-islands).

## Sections, top to bottom

Every section after the hero uses the same frame (`ui/Section`): a plain
label on the left, content on the right (see [Architecture → Styling](./architecture.md#styling)).

1. **Hero** (`features/hero/Hero.tsx`): availability line, name as the `<h1>`,
   role, a one-sentence statement, intro, and the calls to action (Email me,
   View projects, GitHub, LinkedIn). On the right a plain profile card: the
   photo with name and handle, then label/value rows from `HERO_FACTS` and a
   "Local time" row (`LocalTime`). Under 900px the card drops below the copy.
2. **About** (`features/about`): the narrative paragraphs, then "What I
   bring" as a two-column list separated by hairlines.
3. **Experience** (`features/experience`): a timeline. One trunk runs down
   the left of the entries with a dot per chapter (work, own products,
   training, education), newest first; current chapters have a filled teal
   dot. Dates sit in their own column (above the title on phones). Details
   are a plain bulleted list; a sub-project (e.g. the Laravel Blog API) nests
   one level with hollow bullets. Spoken languages close the section.
4. **Skills** (`features/skills`): the eight core technologies as a
   two-column list, each with a logo, its level as a word (Advanced in the
   accent) and how it is used. Then "Also in the toolbox": every other item
   from `SKILL_GROUPS`, grouped by level, and the practices as one line.
   Nothing is listed twice.
5. **Projects** (`features/projects`): from the console. Featured projects are
   wide two-column spotlights; the rest are cards in a 2/1-column grid. The
   stack filter only appears when there are at least two stacks to pick
   from. See [Projects & console API](./projects-and-console-api.md).
6. **Contact** (`features/contact`): lead text, the email address large (it
   is the mailto link), a Copy email button, and a list of profiles.

## Navbar

Sticky, translucent (a `backdrop-filter` blur over the page — one element,
only repainted when content scrolls under it). Brand mark + name on the left,
section links, the theme toggle and a "Hire me" button that jumps to Contact.
Under 860px the section links hide; the brand, toggle and "Hire me" stay.

## Scroll spy

`components/shared/ScrollSpy.tsx`. One `IntersectionObserver` with a
one-pixel band across the middle of the viewport (`rootMargin: -50% 0 -50% 0`)
puts `aria-current="location"` on the link of the section being read. A second
observer watches a sentinel at the top of `<body>` and sets `data-scrolled` on
the header, which shows its bottom border. No scroll listeners.

## Light / dark

- **Source of truth**: `data-theme` on `<html>`. The boot script in `<head>`
  sets it before the first paint from the stored choice, else the OS setting,
  so there's no flash. `modules/theme/theme.ts` is the pure half (tested);
  `modules/theme/dom.ts` reads, writes and watches the attribute.
- **Switching** (`ThemeToggle`) uses a view transition with the default
  220 ms cross-fade; without view transitions, or with reduced motion, it
  switches instantly. The choice is saved to `localStorage`.

## Project filter and "Show all"

`components/features/projects/ProjectFilter.tsx`. With enough projects the
server renders a stack-filter bar (hidden) and every card. The island then
folds the grid to `COLLAPSED_COUNT` cards, reveals the bar and the "Show all"
button, and on each click toggles the cards' `hidden` attribute. No fades.
After "Show all", focus moves to the first newly shown card.

## Copy email

`components/features/contact/CopyEmail.tsx` writes the address to the
clipboard and flips the label to "Copied" for two seconds (announced through
`aria-live`). If the clipboard is blocked, nothing happens; the address is on
screen to select.

## Client islands

| Component | Why it needs the browser |
|---|---|
| `ThemeToggle` | light/dark switch |
| `ScrollSpy` | active nav link + header border |
| `SectionRouter` | turns section links into in-page scrolls |
| `ProjectFilter` | stack filter + fold |
| `ProjectClickTracker` | counts project link clicks |
| `CopyEmail` | clipboard |
| `LocalTime` | the profile card's clock (the server only knows the offset; it ticks every 30 s) |
