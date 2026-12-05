# cachewraith-portfolio

Personal portfolio for **Somonor Hong (CacheWraith)**, backend software
engineer. A clean, single-page résumé site: hero with photo and availability,
about, experience timeline, skills with how each one is used, projects from
the console, and contact. Light and dark themes, minimal motion.

**Live:** https://cachewraith.com

## Stack

Next.js 16 (App Router, static) · React 19 · TypeScript · CSS Modules ·
Vitest · Bun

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
- [Architecture](./docs/architecture.md): folder map, one page / six routes, server vs client components
- [Editing content](./docs/content.md): where every piece of text lives (bio, experience, education, skills)
- [Projects & console API](./docs/projects-and-console-api.md): where projects come from, caching, click counting
- [Features](./docs/features.md): the sections, the theme toggle, scroll spy, project filter
- [Motion & performance](./docs/motion-and-performance.md): animation rules (read before adding any)
- [SEO & AI discoverability](./docs/seo.md)
- [Security](./docs/security.md)
- [Testing](./docs/testing.md)
- [Deployment (VPS)](./docs/deployment.md): first-time setup, updates, rollback, logs
- [Changelog](./docs/changelog.md)
