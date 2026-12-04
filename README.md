# cachewraith-portfolio

Personal portfolio for **Somonor Hong (CacheWraith)**, Developer × Minecraft: a
floating 2D pixel-art island under a square sun or moon that follows the day/night theme,
pixel headings over clean body type, and sections dressed as game screens (an F3
debug panel, an inventory, advancement toasts, a multiplayer server list). Press
`/` anywhere for Minecraft chat: `tp projects`, `spawn`, `time set night`.

**Live:** https://www.cachewraith.com

## Stack

Next.js 16 (App Router, static) · React 19 · TypeScript · CSS Modules ·
GSAP (ScrollTrigger) · Vitest · Bun

## Quick start

```bash
bun install
cp .env.example .env.local   # optional; defaults work
bun run dev                  # http://localhost:3000
```

| Command | Does |
|---|---|
| `bun run dev` | dev server |
| `bun run build` / `bun run start` | production build / serve it |
| `bun run lint` | eslint |
| `bun run typecheck` | `tsc --noEmit` |
| `bun run test` | vitest (not `bun test`, which is Bun's own runner) |

## Documentation

Everything else is in [`docs/`](./docs/README.md):

- [Getting started](./docs/getting-started.md): requirements, env vars, workflow
- [Architecture](./docs/architecture.md): folder map, one page / five routes, server vs client components
- [Editing content](./docs/content.md): where every piece of text lives
- [Projects & console API](./docs/projects-and-console-api.md): where projects come from, caching, click counting
- [Features](./docs/features.md): the island, day/night, command bar, hotbar
- [Motion & performance](./docs/motion-and-performance.md): animation rules (read before adding any)
- [SEO & AI discoverability](./docs/seo.md)
- [Security](./docs/security.md)
- [Testing](./docs/testing.md)
- [Deployment (VPS)](./docs/deployment.md): first-time setup, updates, rollback, logs
- [Changelog](./docs/changelog.md)

Not an official Minecraft product. Not affiliated with Mojang or Microsoft.
