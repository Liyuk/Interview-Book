---
title: Contributing
---

# Contributing to Interview Book

Thank you for helping improve **Interview Book**. This guide covers the local development setup, automated content rules, and Pull Request workflow for the **v2.0 Full-Stack, AI Systems & Forward Deployed Engineering (FDE)** handbook.

## Prerequisites

- **Node.js**: `>=22` (Node `24` is recommended to match `.nvmrc`)
- **npm**: Use `npm ci` to install locked dependencies cleanly

```bash
git clone https://github.com/Liyuk/Interview-Book.git
cd Interview-Book
npm ci
```

## Local Commands

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the local VitePress dev server with hot reload |
| `npm run generate:catalog` | Rebuild `docs/.vitepress/data/catalog.json` from the 6-domain chapters, coding labs, and deep-dive directories |
| `npm run audit` | Run `audit:content` and verify `catalog.json` is up to date (`--check`) |
| `npm test` | Run the Vitest unit and contract test suite |
| `npm run check` | Run full verification: `typecheck` -> `audit` -> `test` -> `build` |
| `npm run audit:links` | Check external HTTPS link reachability |

## Frontmatter & Content Rules

All Markdown files under `docs/` are validated automatically by `npm run audit`:

1. **Frontmatter Title**: Every `docs/**/*.md` file must begin with valid YAML frontmatter containing a non-empty `title:` (home pages with `layout: home` must define `title:` or `hero.name`).
2. **HTTPS External Links**: Always use `https://` for external links. Unencrypted plaintext HTTP links are rejected (except `localhost` or `127.0.0.1` examples).
3. **Valid Internal Links & Images**: Every relative or root-relative Markdown link and local image path must resolve to an existing file in `docs/` (or `docs/public/`), with no unclosed Markdown link parentheses.
4. **No Empty Question Headings**: Placeholder headings such as `## Q:` or `## A:` with no body text are disallowed.
5. **No Orphan Pages**: Every page under `docs/guide/`, `docs/coding/`, `docs/system-design/`, `docs/Collection/`, `docs/team/`, or `docs/en/` must be reachable from `docs/.vitepress/config.ts` or a section `index.md` page.
6. **Clean Legacy References**: Do not reintroduce legacy repository owner handles or old VuePress branch edit paths; keep all repository links aligned with `Liyuk/Interview-Book` on `master`.
7. **MECE Scope Alignment**: Keep technical internals, runnable labs, and system design solutions in `Interview Book`, while behavioral framing, hiring intent, and 1–4 evidence anchors belong in [Interview Compass](https://liyuk.github.io/interview-compass/en/).

## Pull Request Workflow

1. Create a focused branch from the latest `master` branch (for example, `feat/your-topic`, `fix/broken-link`, or `docs/en-update`).
2. Make your edits, and if you added, removed, or renamed topics in indexed sections, run:

   ```bash
   npm run generate:catalog
   ```

3. Run the full verification pipeline before pushing:

   ```bash
   npm run check
   ```

   If you modified external references, also run `npm run audit:links`.

4. Open a Pull Request targeting **`master`** and complete the repository's PR checklist.
5. Please adhere to our repository's Code of Conduct and Security Policy in the project root.
