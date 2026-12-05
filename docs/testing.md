# Testing

Unit tests run on [Vitest](https://vitest.dev) and live in `src/tests/unit/`.

```bash
bun run test        # once
bun run test:watch  # re-run on save
```

> Use `bun run test`. Plain `bun test` starts Bun's own runner instead of Vitest.

## What is covered

The tests cover the pure logic in `modules/`, the parts that can break
without anything looking wrong on screen.

| File | Covers |
|---|---|
| `navigation.test.ts` | section routes ↔ paths, including `/experience` and inherited-key safety |
| `projects.test.ts` | featured split, stack filter chips (counting, case, ordering, cap), `data-tags` |
| `projectsApi.test.ts` | URL sanitising, console item → `Project` mapping, `getProjects` success / outage / build-phase behaviour |
| `console.test.ts` | `CONSOLE_API_URL` validation (https only, localhost exception, trailing slashes) |
| `clicks.test.ts` | click endpoint URL, link kinds, beacon → fetch fallback |
| `seo.test.ts` | JSON-LD graph, safe serialisation, keywords, `llms.txt` |
| `theme.test.ts` | stored/OS theme resolution, toggling, the boot script is self-contained |
| `skillIcons.test.ts` | every skill in `SKILL_GROUPS` and `CORE_SKILLS` has a logo; near-black brands fall back to `currentColor`; luminance |

## What is not covered by tests

Rendering and animation. Check those by running the app:

```bash
bun run build && bun run start
```

Then, at 390x844 (phone) and 1440x900 (desktop):

- no horizontal scrollbar;
- every section appears when scrolled to (nothing stuck invisible);
- the nav highlights the section in the middle of the screen; the header
  gets its bottom border once scrolled;
- the project filter and "Show all" work, and focus lands on the first new card;
- `/projects` loads already scrolled to Projects; back/forward work;
- the light/dark toggle works and the choice survives a reload;
- "Copy email" copies the address and shows "Copied";
- with the OS "reduce motion" setting on, nothing animates and nothing is hidden;
- scrolling with the browser's Performance panel open shows no long frames.

## Full pre-push check

```bash
bun run lint && bun run typecheck && bun run test && bun run build
```
