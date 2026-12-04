# Docs

Everything about how this portfolio is built, run, deployed and changed. Start
with **Getting started**, then read whichever page matches what you are doing.

| Page | Read it when you want to… |
|---|---|
| [Getting started](./getting-started.md) | install, run, build, and configure `.env` |
| [Architecture](./architecture.md) | understand the folder layout and how a page is put together |
| [Editing content](./content.md) | change text, skills, links, splashes, or section titles |
| [Projects & console API](./projects-and-console-api.md) | understand where projects come from and how clicks are counted |
| [Features](./features.md) | know how the Minecraft parts work: island, day/night, command bar, hotbar |
| [Motion & performance](./motion-and-performance.md) | add or change an animation without bringing the lag back |
| [SEO & AI discoverability](./seo.md) | change titles, metadata, JSON-LD, robots, sitemap, `llms.txt` |
| [Security](./security.md) | touch headers, CSP, external URLs, or env vars |
| [Testing](./testing.md) | run or add tests |
| [Deployment (VPS)](./deployment.md) | put the site on the VPS, update it, or roll back |
| [Changelog](./changelog.md) | see what changed, when, and why |

## Rules for keeping these docs useful

- **Change the code, change the doc in the same commit.** A doc that describes
  removed code is worse than no doc (the old README still described Lenis and
  the scramble effects after they were gone).
- **Every notable change gets a line in the [changelog](./changelog.md)**, with
  the reason, not just the what.
- **Write down the "why".** The code shows what it does; the docs exist for the
  decisions behind it and the traps that are not visible in the code.
