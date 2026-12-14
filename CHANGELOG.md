# Changelog

All notable changes to **Interview Book** are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [2.0.0] - 2026-12-14

### Added

- **MECE 6-Domain Curriculum (`Full-Stack · AI Systems · FDE`)**:
  - Added dedicated chapters for [Backend, API & Data](./docs/guide/backend-data.md), [AI Systems & Agents](./docs/guide/ai-systems.md), and [Forward Deployed Engineering (FDE)](./docs/guide/fde.md).
  - Expanded [Basic](./docs/guide/basic.md), [Advanced](./docs/guide/advanced.md), [Framework](./docs/guide/framework.md), [Engineering](./docs/guide/engineering.md), [Architecture](./docs/guide/architecture.md), and [CS Foundations](./docs/guide/foundation.md) with 2026 production topics (React 19 Compiler, Node 24, Durable Execution, Local-First Sync, MCP/Skills, Coding Agent Harness, Prompt Caching, OpenTelemetry RUM + GenAI traces).
- **45+ Collapsible Quick-Reference Cards (`<AnswerReveal>`)**: Embedded compact trade-off matrices, SQL/architecture patterns, and production pitfalls under core guide sections while keeping the question index clean.
- **9 Practical Labs & Executable Docs CLI (`scripts/run-lab.ts`)**:
  - Added [Hybrid RAG, ACL Filtering & Eval Scorer](./docs/coding/hybrid-rag-eval.md), [Durable Workflow & Saga State Machine](./docs/coding/durable-workflow.md), [MCP Tool Registry & Sandbox Guard](./docs/coding/mcp-sandbox-guard.md), [Idempotent Webhook Handler & Rate Limiter](./docs/coding/webhook-idempotency.md), [Abortable Tool-Calling Agent Loop](./docs/coding/agent-tool-loop.md), and [FDE Live Debugging Scenarios](./docs/coding/live-debugging.md), complementing [In-Memory File Manager](./docs/coding/file-manager.md), [Async Concurrency & Retry](./docs/coding/async-and-promise.md), and [Fisher–Yates Shuffle](./docs/coding/shuffle.md).
  - Added `npm run lab -- <slug>` and `npm run test:labs` (integrated into `npm run check`) to extract and execute all 8 pure TypeScript labs with zero-network `node:assert/strict` self-tests directly from Markdown `<AnswerReveal>` blocks.
  - Added inline `<LabStatusBar />` controls on every coding lab page for 1-click mastery toggling, CLI command copy, and direct Study Hub navigation.
- **Closed-Loop Study Hub, Role Tracks & Active Recall**:
  - Added homepage Role-Based Quick Start grids, Study Hub **6-Domain Mastery Overview**, 5 **Role Track** presets (`Full-Stack`, `AI Systems`, `FDE`, `High-Leverage Sprint`, `All`), URL query state sync (`?track=...`, `?category=...`, `?domain=...`), and an inline **🎯 Active Recall Quick Drill** card.
  - Upgraded `ChapterProgress` with category-filtered Study Hub links, cross-component/tab progress sync, and an inline collapsible chapter checklist drawer.
  - Added explicit ASCII `{#slug}` anchors on guide `##` headings and `system-design/index.md` `###` headings for direct `#section` deep-linking from [Study Hub](./docs/practice/index.md) and [English Study Hub](./docs/en/practice/index.md).
  - Added bilingual English portal ([`docs/en/`](./docs/en/index.md)) with full 6-domain sidebar navigation and [6-Domain Learning Roadmap](./docs/en/guide/roadmap.md).
- **10 End-to-End System Designs (`docs/system-design/`)**: Added [Coding Agent Harness](./docs/system-design/index.md#coding-agent-harness) and [Local-First Sync Engine](./docs/system-design/index.md#local-first-sync) alongside 8 full-stack, AI, and FDE architecture playbooks.
- **MECE Integration with Interview Compass**: Clarified orthogonal responsibilities between technical training (`Interview Book`) and level-calibrated behavioral evidence ([`Interview Compass`](https://liyuk.github.io/interview-compass/)).
- **Public Open-Source Infrastructure & Quality Gates**:
  - Added deterministic catalog indexer (`scripts/generate-catalog.ts`) generating `docs/.vitepress/data/catalog.json` (316 indexed items across 13 categories).
  - Added TypeScript content & external link audit CLIs (`scripts/audit-content.ts`, `scripts/check-external-links.ts`), Vitest contract tests (`tests/`), bilingual READMEs with desktop screenshots, `MIT` license ([`LICENSE`](./LICENSE)), security/CoC/issue/PR templates, GitHub Discussions integration, Dependabot, and GitHub Actions CI/Deploy/Link-Check workflows (with TypeScript `7.0` strict checking and `0` npm audit vulnerabilities).

### Changed

- Upgraded the repository positioning from a frontend-only interview collection to an evergreen **Full-Stack · AI Systems · FDE** engineering handbook.

## [1.0.0] - 2026-10-28

### Added

- Upgraded the documentation platform from legacy VuePress to **VitePress 1.6** with a Vue 3 + TypeScript theme.
- Introduced the local-first **Interactive Study Hub** (`StudyDashboard.vue`) with `localStorage` mastery tracking (`Unstarted` → `Reviewing` → `Mastered`) and JSON export/import.
- Configured automated GitHub Pages deployment via GitHub Actions.

## [0.x] - 2018–2020

### Added

- Initial curation of the Chinese frontend & computer science interview handbook, including foundational guides (`Basic`, `Advanced`, `Framework`, `Engineering`, `Architecture`, `Foundation`, `Team`) and deep-dive `Collection` essays.
