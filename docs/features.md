# Features

The Minecraft-flavoured parts of the site, and how each one works.

## The hero: 2D pixel island

Files: `components/features/hero/HeroWorld.tsx` (+ `HeroWorld.module.css`),
`modules/scene/pixelIsland.ts` (the art as data).

Flat 2D pixel art, no 3D and no WebGL (the three.js island was replaced on
2026-12-04, see the [changelog](./changelog.md)).

- **The island** is a hand-drawn tile map in `ISLAND_MAP`, one character per
  block (`G` grass, `D` dirt, `S` stone, `L` leaves, `W` log, `O` diamond ore,
  `A` gold ore, `X` glowstone, `C` command block, `.` air). Edit the strings to
  change the drawing; `pixelIsland.test.ts` checks every row is the same width,
  uses only known characters, and that glowstone, the command block and the
  trunk stand on something solid.
- **Textures** are 8x8 texels per block, generated from a fixed seed
  (`blockTextures()`), so every render is identical. Colours match the old 3D
  blocks.
- **Rendering**: `HeroIsland` is a **server component** that outputs one
  `<svg>`: each block texture is drawn once in `<defs>` and every tile is a
  `<use>` of it, with `shape-rendering="crispEdges"`. It's in the HTML, so there
  is no client JS, no canvas, no frame loop and nothing to download afterwards.
- **The sky** (`HeroSky`): the hero's CSS gradient, plus a square sun with a
  halo by day, or a square moon with craters and pixel stars by night, and
  three flat two-tier clouds.
- **Motion**: the island floats up and down 12px (6 s) and the clouds sway
  48px (26–34 s). Transform only, on four elements; off under reduced motion.
- **Layout**: on wide screens the island sits right of the copy, vertically
  centred, and the clouds sit in open sky. Under 900px the island drops into
  the page flow below the copy, so it can never cover text, and the clouds are
  hidden because a cloud behind text only hurts reading.

## Day / night theme

Files: `modules/theme/theme.ts` (pure), `modules/theme/dom.ts` (browser),
`components/shared/ThemeToggle.tsx`, `styles/tokens.css`.

- `data-theme="light|dark"` on `<html>` picks one of two palettes in `tokens.css`.
- An inline **boot script** in `<head>` (`THEME_BOOT_SCRIPT`) sets it before
  first paint from `localStorage["theme"]`, or the OS preference, so there's
  no flash of the wrong theme.
- `switchTheme` reveals the new theme with a **view transition**: a circle
  growing from the toggle, one clip-path animated on the compositor rather
  than every colour transitioning.
- The hero follows the theme in pure CSS (`:global([data-theme="dark"])` in
  `HeroWorld.module.css`): the sun is swapped for the moon and stars, clouds
  turn slate, the island dims slightly while glowstone and the command block
  brighten. The view transition covers the change, so nothing tweens.

## Command bar

Files: `components/shared/CommandBar.tsx`, `modules/portfolio/navigation.ts`.

Minecraft chat as a command line. Press **`/`** anywhere (when not typing in a
field) to focus it.

| Input | Does |
|---|---|
| `about`, `skills`, `projects`, `contact` | scroll to that section and update the URL |
| `top`, `~`, `home`, `spawn` | scroll to the top |
| `time set day` / `time set noon` / `theme light` | day theme |
| `time set night` / `time set midnight` / `theme dark` | night theme |
| anything else | "Unknown command: …" |

Input is normalised first: trimmed, lowercased, and a leading `/`, `tp `,
`cd ` or `./` and a trailing `/` are dropped. So `/tp ./projects/`,
`cd projects` and `PROJECTS` all work. `resolveCommand` is a pure function
returning a tagged result, which is what the tests cover.

## Skills: hotbar and inventory

File: `components/features/skills/Skills.tsx`.

- **Hotbar**: every skill in one strip. Scrolling through the section moves the
  selected slot, like the mouse wheel in the game, and the item's name pops up
  above it; hovering a slot selects it too. Decorative (the inventory lists the
  same names), so it's hidden from screen readers. Without JS or with reduced
  motion it rests on the first slot.
- **Inventory**: a grey GUI panel, one row of slots per skill group, each with
  the real logo and its name. Hover shows the in-game tooltip and lifts the item.
- Logos are server-rendered SVG paths from Simple Icons, so they're in the HTML,
  not a client bundle.

## Other details

- **Splash text** next to the name: click it to cycle through `SPLASHES`. It
  pulses like the title screen.
- **Typewriter** role line in the hero loops: type, hold, erase, retype
  (`modules/portfolio/typing.ts` is the pure state machine, with tests).
- **XP bar** under the navbar: fills with page scroll progress; its level
  number is the section you are in (0 on the hero, 1–4 after).
- **Active nav link**: the section holding mid-screen is marked `aria-current`.
- **F3 debug panel** in About, **advancement toasts** on project cards,
  **multiplayer server list** in Contact, and a grass/dirt **footer**.
