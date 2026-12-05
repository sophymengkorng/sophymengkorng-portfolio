# Features

How each part of the page works. Everything is a server component unless
listed under [Client islands](#client-islands).

## Sections, top to bottom

Every section after the hero uses the same frame (`ui/Section`): a plain
label on the left, content on the right (see [Architecture → Styling](./architecture.md#styling)).

1. **Hero** (`features/hero/Hero.tsx`): laid out like the title block of a
   spec sheet. A top line: availability (green dot) on the left,
   `IDENTITY.location` and the local time (`LocalTime`, mono) on the right.
   Then the name as the `<h1>`, set very large on two lines (first / last),
   the role under it, and the 200px photo (shown at 128px) bottom-aligned on
   the right with the handle as its caption. Two ruled bands follow: the
   one-sentence statement beside the intro and calls to action (Email me,
   View projects, GitHub, LinkedIn), then a three-cell facts strip from
   `HERO_FACTS` split by vertical hairlines. The hero has no bottom padding:
   the About section's top rule closes the strip. Under 900px the statement
   band stacks; under 640px the facts become label/value rows; under 600px
   the photo moves above the name at 88px.
2. **About** (`features/about`): the narrative paragraphs, then "What I
   bring" as a two-column list separated by hairlines.
3. **Experience** (`features/experience`): a timeline. One trunk runs down
   the left of the entries with a dot per chapter (work, own products,
   training, education), newest first; current chapters have a filled accent
   dot. Dates sit in their own column (above the title on phones). Details
   are a plain bulleted list; a sub-project (e.g. the Laravel Blog API) nests
   one level with hollow bullets. Spoken languages close the section.
4. **Skills** (`features/skills`): the eight core technologies as a
   two-column list, each with a logo, its level as a word (Advanced in the
   accent) and how it is used. Then "Also in the toolbox": every other item
   from `SKILL_GROUPS`, grouped by level, and the practices as one line.
   Nothing is listed twice.
5. **Projects** (`features/projects`): from the console. Featured projects are
   framed plates (screenshot beside the details); the rest form a ruled
   index, one row per project (thumbnail, name, host, two-line description,
   stack as plain text, Source link, arrow). The stack filter only appears
   when there are at least two stacks to pick from. See
   [Projects & console API](./projects-and-console-api.md).
6. **Contact** (`features/contact`): lead text, the email address large (it
   is the mailto link), a Copy email button, and a list of profiles: GitHub,
   LinkedIn, Telegram (`t.me/somonor`, opens the Telegram profile), X,
   Bluesky, Facebook, Instagram, and Discord as a plain row (it has no
   profile URL). Long handles wrap rather than overflow.

## Navbar

Sticky and solid: the same paper (and grain) as the page, ruled off by a
hairline. No frosted glass, so nothing ghosts through. On the left a small
accent square, the name and, from 1080px, the role after a hairline. Section
links fill the bar's height; the active one (`aria-current`) gets a 2px
accent tab sitting on the bar's bottom rule. Then the theme toggle and the
**Hire me** button, which jumps to Contact. It is the only accent-filled
button on the page (white on `#b5390a` light, near-black on `#ff7a45` dark,
both AA), with an arrow that slides 3px right on hover; hover darkens
(light) or lightens (dark) the fill to `--accent-strong`. The header's
buttons are 40px tall.

Under 860px the inline links hide and a **Menu** button
(`shared/MobileMenu.tsx`, a client island) opens a full-width ruled list of
the sections under the bar. It's a disclosure (`aria-expanded` /
`aria-controls`), not a modal. It closes on a link click, Escape (focus
returns to the button), a click outside, or the window growing past 860px.
The links are plain anchors, so `SectionRouter` still does the scrolling.
Under 400px "Hire me" hides (Contact is in the menu).

## Scroll spy

`components/shared/ScrollSpy.tsx`. One `IntersectionObserver` with a
one-pixel band across the middle of the viewport (`rootMargin: -50% 0 -50% 0`)
puts `aria-current="location"` on the link of the section being read. No
scroll listeners. (The nav's bottom rule is always shown now, so the old
`data-scrolled` sentinel is gone.)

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
| `ScrollSpy` | active nav link |
| `MobileMenu` | opens and closes the phone menu |
| `SectionRouter` | turns section links into in-page scrolls |
| `ProjectFilter` | stack filter + fold |
| `ProjectClickTracker` | counts project link clicks |
| `CopyEmail` | clipboard |
| `LocalTime` | the profile card's clock (the server only knows the offset; it ticks every 30 s) |
