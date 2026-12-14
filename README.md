# Interview Book

[![CI](https://github.com/Liyuk/Interview-Book/actions/workflows/ci.yml/badge.svg)](https://github.com/Liyuk/Interview-Book/actions/workflows/ci.yml)
[![Deploy](https://github.com/Liyuk/Interview-Book/actions/workflows/deploy.yml/badge.svg)](https://github.com/Liyuk/Interview-Book/actions/workflows/deploy.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-3eaf7c.svg)](./LICENSE)
[![VitePress](https://img.shields.io/badge/Built%20with-VitePress%201.6-646cff.svg)](https://vitepress.dev/)

> 面向全栈工程师、AI 应用工程师与驻场交付工程师（FDE）的知识体系、实战机试、端到端系统设计与交互式学习手册（v2.0）。

**[在线阅读（中文站）](https://liyuk.github.io/Interview-Book/)** · **[交互式题库自测](https://liyuk.github.io/Interview-Book/practice/)** · **[Interview Compass](https://liyuk.github.io/interview-compass/)** · **[English README](./README.en.md)** · **[贡献指南](./CONTRIBUTING.md)**

---

## 为什么做这次 v2.0 与 2026 深度升级

`Interview Book` 最初整理于 2018 年，目标是降低零散搜索技术知识与面试资料的筛选成本。在 v2.0 中，我们保留了“重视计算机基础与工程实践”的核心理念，并完成了面向 2026 年前沿工程实践的全面升级：

- **定位升级（Frontend → Full-Stack · AI · FDE）**：清理过时技术债，构建覆盖现代 Web（React 19 Compiler / Node 24）、后端与数据层（Durable Execution / Local-First / PG 统一栈）、云原生工程化、AI Agent 工程（MCP/Skills、Coding Agent Harness、Prompt Caching）以及 Enterprise AI FDE 的 **MECE 六大能力域**。
- **核心章节内嵌速查卡片（`<AnswerReveal>`）**：每个核心章节的二级专题下均嵌入紧凑高密度的**核心考点与权衡矩阵速查卡片**，包含技术选型对比表与生产避坑清单，在保留“先思考问题”的同时让知识库本身自成一体。
- **9 个可运行实战机试 + 10 大端到端系统设计**：在原有基础上新增 **混合 RAG 与 Eval 评分器**、**持久化工作流引擎与 Saga 补偿**、**MCP 工具注册表与沙箱权限门禁** 3 个可运行机试，以及 **Coding Agent Harness** 与 **Local-First Sync Engine** 2 套端到端系统设计。
- **Study Hub 精准章节锚点跳转**：所有核心章节均建立显式 ASCII `{#slug}` 章节锚点，在 Vue 3 + TypeScript 打造的 Study Hub 中支持按分类/难度/掌握状态筛选、**精准跳转对应章节小节**与本地进度 JSON 导入导出。
- **工程化质量门禁**：引入确定性目录索引生成器、Markdown 内容与链接审计 CLI、Vitest 单元测试以及 GitHub Actions CI/CD 流水线。

---

## MECE 六大能力域知识地图

| 能力域 | 核心内容 | 文档入口 |
| --- | --- | --- |
| **1. 客户端与现代 Web** | 现代 HTML5/ARIA、CSS Grid/容器查询、JS 底层机制、TypeScript 类型系统、React 18/19 Compiler、Vue 3 与元框架 | [Basic](docs/guide/basic.md) · [Advanced](docs/guide/advanced.md) · [Framework](docs/guide/framework.md) |
| **2. 后端、API 与数据层** | REST/GraphQL/tRPC、Durable Execution、Passkeys/OAuth 2.1/RLS、PG 统一栈与 Local-First 同步、Outbox 与韧性 | [Backend, API & Data](docs/guide/backend-data.md) |
| **3. 工程化、云与可靠性** | Vite/Monorepo、Node 24 运行时、测试金字塔、RUM/CWV、容器多阶段构建、Edge/Serverless、SLI/SLO 与 OpenTelemetry | [Engineering](docs/guide/engineering.md) · [Architecture](docs/guide/architecture.md) |
| **4. AI 全栈与 Agent 工程** | 流式 Agentic UI/WebRTC、混合检索 RAG/ACL、MCP/Skills 与 Coding Agent Harness、Prompt Caching 与安全门禁 | [AI Systems & Agents](docs/guide/ai-systems.md) |
| **5. FDE 驻场交付与集成** | 遗留系统与 BYOK/ZDR 私有化、双层防幻觉与冷启动 Golden Eval、Adapter 防分叉抽象、全链路 Live Debugging | [Forward Deployed Engineering](docs/guide/fde.md) |
| **6. 实战机试、系统设计与 CS 基础** | 9 个可运行机试、10 大端到端系统设计、OS/网络/算法/编译/存储与分布式理论、专题深挖与团队成长 | [Coding](docs/coding/index.md) · [System Design](docs/system-design/index.md) · [Foundation](docs/guide/foundation.md) · [Team](docs/guide/team) |

配套导读与交互入口：[Introduce 导读](docs/guide/index.md) · [Entry 入门路线](docs/guide/entry.md) · [Collection 专题深挖](docs/Collection/Events.md) · [Study Hub 在线自测台](docs/practice/index.md)

---

## 9 大可运行实战机试与 FDE 专题（Coding & FDE Labs）

| 专题 | 聚焦领域 | 入口 |
| --- | --- | --- |
| **混合 RAG、ACL 过滤与 Eval 评分器** | AI Systems：BM25 + Dense RRF 融合检索、Pre-filtering ACL 权限校验、Recall@K / MRR 评测 | [hybrid-rag-eval](docs/coding/hybrid-rag-eval.md) |
| **持久化工作流与 Saga 补偿状态机** | Backend / Distributed：Durable Execution 确定性 Replay、Step 记忆化与逆向 Saga 补偿 | [durable-workflow](docs/coding/durable-workflow.md) |
| **MCP 工具注册表与沙箱权限门禁** | AI Security：Tool Poisoning / Rug-Pull 哈希固定、Confused Deputy 防护与最小权限门禁 | [mcp-sandbox-guard](docs/coding/mcp-sandbox-guard.md) |
| **幂等 Webhook 处理器与令牌桶限流器** | FDE / 后端集成：HMAC-SHA256 验签、抗重放窗口、幂等状态机、租户限流 | [webhook-idempotency](docs/coding/webhook-idempotency.md) |
| **可中断 Tool-Calling Agent 循环** | AI Systems：`AbortSignal` 中断、步数/Token 预算护栏、工具校验与审批、退避重试 | [agent-tool-loop](docs/coding/agent-tool-loop.md) |
| **FDE 现场排障：全链路故障定位与止血** | FDE Live Debugging：代理头与 SSO 循环、SSE 缓冲与断连止血、并发双倍入账 | [live-debugging](docs/coding/live-debugging.md) |
| **内存文件管理系统（45 分钟机试）** | 数据结构与工程建模：树形 VFS、历史栈、文件游标与倒排索引 | [file-manager](docs/coding/file-manager.md) |
| **异步并发、Promise 与重试控制** | 运行时异步调度：并发池控制、超时取消、指数退避与抖动 | [async-and-promise](docs/coding/async-and-promise.md) |
| **Fisher–Yates 乱序算法** | 算法与数学正确性：概率均等性证明、原地置换与蒙特卡洛分布校验 | [shuffle](docs/coding/shuffle.md) |

---

## 10 大端到端系统设计（`docs/system-design/`）

覆盖企业级组件库、十万级虚拟滚动、大文件分片断点续传、CRDT 协同编辑、流式 AI 对话、多租户 Webhook 平台、权限感知 RAG 知识库、FDE 集成网关，以及 2026 新增的 **[Coding Agent Harness](docs/system-design/index.md#coding-agent-harness)** 与 **[Local-First Sync Engine](docs/system-design/index.md#local-first-sync)**（完整索引见 [System Design 专题](docs/system-design/index.md)）。

---

## 与 Interview Compass 的 MECE 分工

**Interview Book** 与 **[Interview Compass](https://liyuk.github.io/interview-compass/)**（[阅读引导](docs/guide/interview-compass.md)）按职责正交划分：

| 维度 | Interview Book（本项目） | Interview Compass |
| --- | --- | --- |
| **核心职责** | 技术原理、9 个可运行机试、10 大端到端系统设计、速查权衡矩阵与学习进度追踪 | 岗位职责、考察意图、行为追问、1–4 档证据锚点、六步归因表达与职级校准 |
| **答案策略** | **提供参考解法、边界用例与方案权衡对比** | **刻意不提供标准答案**，引导结合真实项目证据阐述判断与量化结果 |

---

## 工程化特性与本地校验

- **技术栈**：VitePress 1.6 + Vue 3 + TypeScript（严格模式）+ Vitest + GitHub Actions。
- **确定性目录生成器（`scripts/generate-catalog.ts`）**：自动解析 `docs/guide/*.md`（跳过 `<AnswerReveal>` 折叠卡片内部列表并解析显式 `{#slug}` 锚点）、`docs/coding/`、`docs/system-design/`、`docs/Collection/` 与 `docs/team/`，生成 `docs/.vitepress/data/catalog.json`，并通过 `npm run audit` 校验同步。
- **内容与链接审计（`scripts/audit-content.ts`）**：自动校验 YAML frontmatter、禁用旧仓库残留、明文 HTTP 链接、未闭合 Markdown 链接、缺失图片以及孤立页面。

需要 **Node.js >= 22**（推荐与 [`.nvmrc`](./.nvmrc) 一致的 Node 24）：

```bash
git clone https://github.com/Liyuk/Interview-Book.git
cd Interview-Book
npm ci

# 启动本地 VitePress 开发服务器
npm run dev
```

常用工程命令：

```bash
npm run generate:catalog  # 重新生成 docs/.vitepress/data/catalog.json
npm run typecheck         # TypeScript 严格类型检查
npm run audit             # 内容规范审计 + catalog 一致性检查
npm test                  # 运行 Vitest 单元测试与契约测试
npm run check             # 完整质量门禁（typecheck -> audit -> test -> build）
npm run audit:links       # 额外检查外部链接可达性
```

---

## 贡献与致谢

欢迎通过 [Issues](https://github.com/Liyuk/Interview-Book/issues) 提出建议或提交 Pull Request，提交前请阅读 [CONTRIBUTING.md](./CONTRIBUTING.md)。

感谢所有为本项目做出贡献的作者与维护者：
[@liyuk](https://github.com/Liyuk) · [@onion](https://github.com/dcy0701) · [@heaven](https://github.com/NE-SmallTown) · [@Tristan](https://github.com/Troland) · [@张庆东](https://github.com/q986171791) · [@moyu](https://github.com/moyuling)

## License

基于 [MIT License](./LICENSE) 开源。
