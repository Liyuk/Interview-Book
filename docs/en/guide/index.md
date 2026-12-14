---
title: Introduction
---

# Introduction

## Mission & Evolution

**Interview Book** started in 2018 as an open-source effort to cut through fragmented frontend interview outlines and organize core engineering knowledge into a coherent map. In **v2.0 (2026)**, the handbook has evolved into a **MECE 6-Domain Technical Handbook for Full-Stack, AI Systems & Forward Deployed Engineers (FDE)**—spanning client web and TypeScript internals, backend APIs and data consistency, cloud engineering and observability, production AI/RAG/agent systems, FDE enterprise integration, and hands-on coding, live debugging, and system design labs.

The goal has never been to memorize rote Q&A scripts. Instead, this handbook helps you verify first-principles understanding, eliminate architectural blind spots, and connect isolated concepts back to production systems.

## Architecture of the Book

The English section provides a structured entry point, the MECE 6-Domain roadmap, contribution standards, and an interactive progress tracker, linking directly to the full Chinese deep-dive modules:

- **[Learning Roadmap](/en/guide/roadmap)** — The **MECE 6-Domain** curriculum spanning Client & Modern Web, Backend/APIs/Data, Engineering/Cloud/Observability, AI Systems, Forward Deployed Engineering (FDE), and Practical Coding/Debugging/System Design.
- **[Interactive Study Hub](/en/practice/)** *(also available in Chinese at [/practice/](/practice/))* — Search and filter the full topic catalog by domain, difficulty, and mastery state, jump straight to exact `#section` anchor links inside each chapter, and back up progress via local-first storage and JSON export/import.
- **[9 Coding & Live Debugging Labs](/coding/)** — Timed machine tests, AI security guardrails, and production triage exercises: [Webhook Idempotency](/coding/webhook-idempotency), [Agent Tool Loop](/coding/agent-tool-loop), [Hybrid RAG & Eval](/coding/hybrid-rag-eval), [Durable Workflow & Saga](/coding/durable-workflow), [MCP Sandbox Guard](/coding/mcp-sandbox-guard), [Live Debugging](/coding/live-debugging), [In-Memory File Manager](/coding/file-manager), [Async Concurrency & Promise Retry](/coding/async-and-promise), and [Fisher–Yates Shuffle](/coding/shuffle).
- **[10 End-to-End System Design Scenarios](/system-design/)** — Full-stack, AI, and FDE architecture playbooks covering enterprise design systems, 100k-row virtualized tables, resumable uploads, collaborative editing, streaming AI UIs, multi-tenant webhook reconciliation, ACL-aware RAG & eval, legacy FDE gateways, [Sandboxed Coding Agent Harness](/system-design/#coding-agent-harness), and [Local-First Sync Engines](/system-design/#local-first-sync).
- **[Core Knowledge Chapters with Inline Collapsible Cheat-Sheets](/guide/)** — Browse the Chinese chapter index (`/guide/`), including [Basic](/guide/basic), [Advanced & TS](/guide/advanced), [Framework](/guide/framework), [Backend & Data](/guide/backend-data), [Engineering & Cloud](/guide/engineering), [AI Systems](/guide/ai-systems), [Forward Deployed Engineering (FDE)](/guide/fde), and [Architecture](/guide/architecture). Every domain chapter embeds **inline collapsible chapter cheat-sheets** (**Core Takeaways & Trade-off Matrices** via `<AnswerReveal>`) so each chapter serves as a self-contained reference without wall-of-text bloat.
- **[Deep-Dive Notes](/Collection/Events)** — Focused technical essays in the Collection series (starting with EventEmitter / Pub-Sub, closures, inheritance, rendering diagnostics, and high-traffic resilience).
- **[CS Foundations](/guide/foundation)** — Operating systems, computer organization, networking, algorithms, compilers, and storage engines that underpin high-leverage engineering decisions.
- **[Engineering Growth & Team Notes](/team/Stages)** — Reflections on [Engineer Growth Stages](/team/Stages) and [Team Management](/team/Team) as you scale from individual execution to cross-team ownership.

## MECE Boundary: Interview Book vs. Interview Compass

Technical preparation and behavioral/level calibration solve two mutually exclusive halves of engineering interviews and promotion reviews:

| Dimension | Interview Book (This Handbook) | [Interview Compass](https://liyuk.github.io/interview-compass/en/) |
| --- | --- | --- |
| **Core Ownership** | Technical internals, hands-on coding & debugging labs, and end-to-end system design | Hiring intent, engineering level expectations, and interview communication structure |
| **Response Format** | Concrete technical explanations, runnable solutions, and architectural tradeoffs | 1–4 behavioral evidence anchors and contextual follow-ups (no standard answers) |
| **Engineering Scope** | MECE 6-Domain technical map for Full-Stack, AI Systems & FDE Engineers | Junior, Senior, Staff, and Engineering Manager calibration across hiring & promotion |
| **Best Used For** | Closing technical blind spots, practicing live debugging/coding, and verifying design tradeoffs | Framing your own project context, ownership boundaries, and measurable outcomes |

Use **Interview Book** to build rock-solid technical depth and solution fluency, then switch to **[Interview Compass](https://liyuk.github.io/interview-compass/en/)** to calibrate how you evidence your experience without relying on canned answers.

## Contributors

Interview Book has been shaped since 2018 by its original authors and community contributors:

- [@liyuk](https://github.com/Liyuk)
- [@onion](https://github.com/dcy0701)
- [@heaven](https://github.com/NE-SmallTown)
- [@Tristan](https://github.com/Troland)
- [@q986171791](https://github.com/q986171791)
- [@moyu](https://github.com/moyuling)

If you notice outdated material, broken links, or missing modern topics, see the [Contributing Guide](/en/guide/contributing) to open a focused Pull Request.
