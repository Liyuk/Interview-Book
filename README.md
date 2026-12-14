# Interview Book

简体中文 · [English](./README.en.md)

[![CI](https://github.com/Liyuk/Interview-Book/actions/workflows/ci.yml/badge.svg)](https://github.com/Liyuk/Interview-Book/actions/workflows/ci.yml)
[![Deploy](https://github.com/Liyuk/Interview-Book/actions/workflows/deploy.yml/badge.svg)](https://github.com/Liyuk/Interview-Book/actions/workflows/deploy.yml)
[![Link Check](https://github.com/Liyuk/Interview-Book/actions/workflows/link-check.yml/badge.svg)](https://github.com/Liyuk/Interview-Book/actions/workflows/link-check.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-3eaf7c.svg)](./LICENSE)
[![TypeScript](https://img.shields.io/badge/TypeScript-7.0-3178c6.svg)](https://www.typescriptlang.org/)
[![VitePress 1.6](https://img.shields.io/badge/VitePress-1.6-646cff.svg)](https://vitepress.dev/)

> 面向 **Full-Stack（全栈工程）· AI Systems（AI 系统工程）· Forward Deployed Engineers（FDE 驻场交付）** 的开源技术知识体系、可运行实战机试、端到端系统设计与交互式学习手册。

**[在线文档站](https://liyuk.github.io/Interview-Book/)** · **[交互式题库自测](https://liyuk.github.io/Interview-Book/practice/)** · **[实战机试](https://liyuk.github.io/Interview-Book/coding/)** · **[系统设计](https://liyuk.github.io/Interview-Book/system-design/)** · **[GitHub Discussions](https://github.com/Liyuk/Interview-Book/discussions)** · **[Interview Compass](https://liyuk.github.io/interview-compass/)**

---

## 站点预览

[![Interview Book 中文首页](.github/assets/home-zh.png)](https://liyuk.github.io/Interview-Book/)

*在线文档站首页：整合岗位直达入口、MECE 六大能力域导读与 Interview Compass 边界说明。*

[![Study Hub 交互式题库自测](.github/assets/study-hub-zh.png)](https://liyuk.github.io/Interview-Book/practice/)

*Study Hub 交互式自测台：提供 6 域掌握度条、岗位路线切换、🎯 主动回忆抽题、URL 筛选同步与 `#section` 锚点精准直达。*

---

## 项目定位与核心特性

`Interview Book` 旨在消除碎片化检索与二手资料噪音，围绕“扎实计算机基础 + 现代全栈、AI 与真实交付视野”构建结构化、可验证的开源工程手册：

- **316 题索引 × MECE 6 域 × 岗位路线直达**：以互相独立、完全穷尽（MECE）的六个能力域组织全书，支持一键切换 **全栈 / AI 全栈 / FDE / 高频冲刺** 路线并实时统计 6 域掌握度。
- **45+ 个章节内嵌 `<AnswerReveal>` 权衡速查卡片 + 章节逐题打卡**：每个核心章节二级专题下配有高密度速查矩阵，顶部支持就地展开「逐题打卡清单」直接同步掌握进度。
- **8 个 CLI 一键可运行 TypeScript 机试 + 1 篇 FDE 排障剧本**：全部 8 个代码机试均内置零网络 `node:assert/strict` 自测断言，支持 `npm run lab -- <slug>` 与 `npm run test:labs` 直接从 Markdown 文档抽取运行验证。
- **10 大端到端系统设计**：贯穿 `Client -> API/Auth -> Storage/Queue -> AI/Integration -> Observability` 全链路闭环，包含 Coding Agent Harness 与 Local-First Sync Engine。
- **主动回忆抽题台 + Study Hub `#section` 精准直达**：内置「🎯 抽一题自测」卡片与浏览器端 `localStorage` 本地追踪、URL 筛选状态持久化及跨设备 JSON 导入导出。
- **严格 TS + 内容/外链审计 + Vitest + Lab 质量门禁**：内置确定性目录生成器（`generate:catalog`）、Markdown/链接审计 CLI、Vitest 契约测试、Executable Docs Runner 与 GitHub Actions CI/CD。

---

## MECE 六大能力域知识地图

| 能力域 | 核心内容 | 文档入口 |
| --- | --- | --- |
| **1. 客户端与现代 Web** | 现代 HTML5/ARIA、CSS Grid/容器查询、JS 底层机制、TypeScript 类型系统、React 18/19 Compiler、Vue 3 与元框架 | [Basic](docs/guide/basic.md) · [Advanced](docs/guide/advanced.md) · [Framework](docs/guide/framework.md) |
| **2. 后端、API 与数据层** | REST/GraphQL/tRPC、Durable Execution、Passkeys/OAuth 2.1/RLS、PG 统一栈与 Local-First 同步、Outbox 与韧性 | [Backend, API & Data](docs/guide/backend-data.md) |
| **3. 工程化、云与可靠性** | Vite/Monorepo、Node 24 运行时、测试金字塔、RUM/CWV、容器多阶段构建、Edge/Serverless、SLI/SLO 与 OpenTelemetry | [Engineering](docs/guide/engineering.md) · [Architecture](docs/guide/architecture.md) |
| **4. AI 全栈与 Agent 工程** | 流式 Agentic UI/WebRTC、混合检索 RAG/ACL、MCP/Skills 与 Coding Agent Harness、Prompt Caching 与安全门禁 | [AI Systems & Agents](docs/guide/ai-systems.md) |
| **5. FDE 驻场交付与集成** | 遗留系统与 BYOK/ZDR 私有化、双层防幻觉与冷启动 Golden Eval、Adapter 防分叉抽象、全链路 Live Debugging | [Forward Deployed Engineering](docs/guide/fde.md) |
| **6. 实战机试、系统设计与 CS 基础** | 9 个实战机试（8 个 CLI 可运行 + 1 排障剧本）、10 大系统设计、OS/网络/算法/编译/分布式理论、专题深挖与团队成长 | [Coding](docs/coding/index.md) · [System Design](docs/system-design/index.md) · [Foundation](docs/guide/foundation.md) · [Team](docs/guide/team.md) |

配套导读与交互入口：[Introduce 导读](docs/guide/index.md) · [Entry 入门路线](docs/guide/entry.md) · [Collection 专题深挖](docs/Collection/Events.md) · [Study Hub 在线自测台](docs/practice/index.md)

---

## 9 大可运行实战机试（`docs/coding/`）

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

覆盖企业级组件库、十万级虚拟滚动、大文件分片断点续传、CRDT 协同编辑、流式 AI 对话、多租户 Webhook 平台、权限感知 RAG 知识库、FDE 集成网关，以及 **[Coding Agent Harness](docs/system-design/index.md#coding-agent-harness)** 与 **[Local-First Sync Engine](docs/system-design/index.md#local-first-sync)**（完整索引与四步答题框架见 [System Design 专题](docs/system-design/index.md)）。

---

## 与 Interview Compass 的 MECE 分工

**Interview Book** 与 **[Interview Compass](https://liyuk.github.io/interview-compass/)**（[阅读引导](docs/guide/interview-compass.md)）按职责正交划分：

| 维度 | Interview Book（本项目） | Interview Compass |
| --- | --- | --- |
| **核心职责** | 技术原理、9 个实战机试、10 大端到端系统设计、速查权衡矩阵与学习进度追踪 | 岗位职责、考察意图、行为追问、1–4 档证据锚点、六步归因表达与职级校准 |
| **答案策略** | **提供参考解法、边界用例与方案权衡对比** | **刻意不提供标准答案**，引导结合真实项目证据阐述判断与量化结果 |

---

## 快速开始与工程命令

需要 **Node.js >= 22**（推荐与 [`.nvmrc`](./.nvmrc) 一致的 Node 24）：

```bash
git clone https://github.com/Liyuk/Interview-Book.git
cd Interview-Book
npm ci

# 启动本地 VitePress 开发服务器
npm run dev
```

常用校验、机试运行与构建命令：

```bash
npm run lab -- --list              # 列出所有可从 Markdown 直接抽取运行的 TS 机试
npm run lab -- mcp-sandbox-guard   # 运行单个机试的 TypeScript 实现与自测断言
npm run test:labs                  # 顺序执行全部 8 个可运行 TS 机试
npm run generate:catalog           # 重新生成 docs/.vitepress/data/catalog.json
npm run typecheck                  # TypeScript 严格类型检查
npm run audit                      # 内容规范审计 + catalog 一致性检查
npm test                           # 运行 Vitest 单元测试与契约测试
npm run check                      # 完整质量门禁（typecheck -> audit -> test -> test:labs -> build）
npm run audit:links                # 额外检查外部链接可达性
```

---

## 社区交流、更新日志与贡献

- **社区交流**：题目讨论、学习心得或路线图建议欢迎前往 [GitHub Discussions](https://github.com/Liyuk/Interview-Book/discussions) 或提交 [Issues](https://github.com/Liyuk/Interview-Book/issues)。
- **更新日志**：版本演进与详细变更记录见 [CHANGELOG.md](./CHANGELOG.md)。
- **参与共建**：提交 PR 前请阅读 [CONTRIBUTING.md](./CONTRIBUTING.md)，并遵守 [行为准则](./CODE_OF_CONDUCT.md) 与 [安全政策](./SECURITY.md)。

感谢所有为本项目做出贡献的作者与维护者：
[@liyuk](https://github.com/Liyuk) · [@onion](https://github.com/dcy0701) · [@heaven](https://github.com/NE-SmallTown) · [@Tristan](https://github.com/Troland) · [@张庆东](https://github.com/q986171791) · [@moyu](https://github.com/moyuling)

## License

基于 [MIT License](./LICENSE) 开源。
