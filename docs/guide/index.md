---
title: Introduce
---

# Introduce

## Abstract

网络上的技术资料足够多，但往往碎片化且良莠不齐，搜索与筛选的隐性成本极高。**Interview Book v2.0** 面向**全栈工程师、AI 应用工程师与驻场交付工程师（FDE）**，在保留计算机基础与底层原理主线的同时，系统梳理 2026 年主流技术栈的知识地图、可执行实战机试、端到端系统设计与交互式自测台。

在 2026 年深度升级中，全书重点强化了三项核心能力：
1. **核心章节内嵌可折叠速查卡片**：各核心章节均在每个二级专题下嵌入紧凑高密度的**核心考点、权衡矩阵与避坑速查卡片**（`<AnswerReveal>`），既保持自成一体、开箱即用，又保留独立思考空间。
2. **9 个可运行实战机试 + 10 大端到端系统设计**：在原有基础上新增 [混合 RAG 与 Eval 评分器](/coding/hybrid-rag-eval)、[持久化工作流与 Saga 补偿](/coding/durable-workflow)、[MCP 工具注册表与沙箱权限门禁](/coding/mcp-sandbox-guard) 3 个实战机试，以及 [Coding Agent Harness](/system-design/#coding-agent-harness) 与 [Local-First Sync Engine](/system-design/#local-first-sync) 2 套端到端系统设计。
3. **Study Hub 精准章节锚点跳转 + 2026 前沿对齐**：所有核心章节均建立显式 ASCII 章节锚点，支持从 [Study Hub 题库自测台](/practice/) 一键直达对应小节；内容全面对齐 MCP / Skills、Coding Agent Harness、Durable Execution、Local-First、React 19 Compiler、Node 24 与 Enterprise AI FDE。

## MECE 六大能力域地图（6-Domain Map）

全书按照互相独立、完全穷尽（MECE）的六个能力域组织，既支持按章节系统精读，也支持按岗位短板精准定位：

| 能力域 | 核心覆盖 | 对应章节 |
| --- | --- | --- |
| **1. 客户端与现代 Web** | HTML5/ARIA、CSS 布局体系、JS 底层机制、TS 类型系统、React 18/19 Compiler、Vue 3 与元框架 | [Basic](/guide/basic) · [Advanced](/guide/advanced) · [Framework](/guide/framework) |
| **2. 后端、API 与数据层** | REST/GraphQL/tRPC、Durable Execution、Passkeys/OAuth 2.1/RLS、PG 统一栈与 Local-First 同步、Outbox 与韧性 | [Backend, API & Data](/guide/backend-data) |
| **3. 工程化、云与可靠性** | Vite/Monorepo、Node 24 运行时、测试金字塔、RUM/CWV、容器多阶段构建、Edge/Serverless、SLI/SLO 与 OpenTelemetry | [Engineering](/guide/engineering) · [Architecture](/guide/architecture) |
| **4. AI 全栈与 Agent 工程** | 流式 Agentic UI/WebRTC、混合检索 RAG/ACL、MCP/Skills 与 Coding Agent Harness、Prompt Caching 与安全沙箱门禁 | [AI Systems & Agents](/guide/ai-systems) |
| **5. FDE 驻场交付与集成** | 遗留系统与 BYOK/ZDR 私有化、双层防幻觉与冷启动 Golden Eval、Adapter 防分叉抽象、全链路 Live Debugging | [Forward Deployed Engineering](/guide/fde) |
| **6. 实战机试、系统设计与 CS 基础** | 9 个可运行实战机试、10 大端到端系统设计、OS/网络/算法/编译/分布式理论、专题深挖与团队成长 | [Coding](/coding/) · [System Design](/system-design/) · [Foundation](/guide/foundation) · [Team](/guide/team) |

## 全书章节导航

- [Entry 入门路线](/guide/entry)：精选一手官方文档与全栈 / AI / FDE 核心资料索引，先建立整体框架。
- [Basic 基础](/guide/basic)：现代 HTML5/ARIA、CSS 布局与容器查询、JavaScript 核心机制与 Web API。
- [Advanced 进阶 & TS](/guide/advanced)：关键渲染路径、JS 深层机制、TypeScript 类型系统、异步运行时与 Web 安全。
- [Framework 现代框架](/guide/framework)：React 18/19 并发与 Compiler/RSC、Vue 3 响应式与编译优化、元框架、徒手造轮子与 Node 24 / Edge Runtime。
- [Backend, API & Data](/guide/backend-data)：API 契约、Passkeys/OAuth 2.1/RLS、PG 统一栈与 Local-First 同步、Durable Execution 与高并发韧性。
- [Engineering 工程化与运维](/guide/engineering)：Vite/Monorepo、测试金字塔、RUM/CWV、a11y/i18n，以及容器、边缘部署与 SLI/SLO 可观测性。
- [AI Systems & Agents](/guide/ai-systems)：流式交互与 WebRTC、混合 RAG/ACL、MCP/Skills 与 Coding Agent Harness、Prompt Caching 与安全门禁。
- [Forward Deployed Engineering (FDE)](/guide/fde)：企业集成与 BYOK/ZDR 私有化、双层防幻觉与冷启动 Eval、通用产品抽象以及 Live Debugging 现场排障。
- [Coding 手写与实战机试（9 个实验）](/coding/)：涵盖[幂等 Webhook](/coding/webhook-idempotency)、[Agent 工具循环](/coding/agent-tool-loop)、[现场排障实战](/coding/live-debugging)、[混合 RAG 与 Eval](/coding/hybrid-rag-eval)、[持久化工作流 Saga](/coding/durable-workflow)、[MCP 安全沙箱门禁](/coding/mcp-sandbox-guard)等。
- [System Design 端到端系统设计（10 大专题）](/system-design/)：覆盖组件库、虚拟列表、分片上传、协同编辑、流式 AI、Webhook 平台、RAG 知识库、FDE 网关，以及 [Coding Agent Harness](/system-design/#coding-agent-harness) 与 [Local-First Sync Engine](/system-design/#local-first-sync)。
- [Architecture 系统架构思考](/guide/architecture)：模块化单体与微服务/BFF 边界、Design System 资产治理、微前端取舍、边缘分发与渐进式灰度发布。
- [Foundation 计算机基础](/guide/foundation)：操作系统、计算机组成、网络协议（TCP/QUIC/TLS 1.3）、算法与数据结构、编译原理以及存储引擎与分布式系统理论。
- [Team 团队与成长](/guide/team)：工程师成长阶段与技术团队协作管理随笔。
- [Study Hub 交互式题库自测](/practice/)：支持关键词搜索、按章节/难度/掌握状态筛选、**精准锚点跳转对应章节小节**以及本地进度 JSON 导入导出。
- [Interview Compass 分工与表达](/guide/interview-compass)：明确知识训练与面试表达的 MECE 分工边界。

## 与 Interview Compass 的 MECE 分工

**Interview Book** 与姊妹项目 **[Interview Compass](https://liyuk.github.io/interview-compass/)** 坚持严格的职责正交（MECE），各自解决面试与成长链路中完全不同的一半问题：

| 维度 | Interview Book（本项目） | Interview Compass |
| --- | --- | --- |
| **核心定位** | **技术硬实力训练场**：知识体系、原理深挖与工程判断力 | **表达与职级校准器**：面试提问框架、晋升复盘与面试官校准 |
| **覆盖内容** | 6 大技术能力域、9 个可执行机试、10 大端到端系统设计、速查卡片与进度追踪 | 岗位职责、考察意图、行为追问、1–4 档证据锚点、六步归因表达与职级校准 |
| **答案策略** | **提供参考解法、权衡矩阵与避坑速查**，帮助你把技术问题真正做对、讲透 | **刻意不提供标准答案**，防止机械背诵，引导结合真实项目证据阐述判断与结果 |
| **适用阶段** | 查漏补缺、刷透编码与架构设计、日常技术复盘 | 面试前表达梳理、行为面追问演练、晋升答辩与面试官设计追问 |

> 建议先在本书的 [交互式题库自测](/practice/) 夯实硬核技术底气，再前往 [Interview Compass](https://liyuk.github.io/interview-compass/) 把真实项目决策打磨成符合目标职级预期的结构化表达。

## Hortation

希望大家能够带着成为一个优秀的软件工程师的想法，来合理地利用这份资料。

这份资料从来不是单纯的前端面试背诵清单，我更希望它能够在工程师成长的道路上起到梳理知识结构的作用。在今天，工程边界已经自然延伸到全栈 API、数据一致性、AI 智能体与面向客户的现场交付——**扎实的基础 + 端到端的系统视野**，才能在复杂真实环境里持续交付价值。

最后需要辩证地看待这种资源：它只是知识结构，而非万灵药，更多的能力还需要在真实项目中去实践、去验证、去总结。

**“非知之难，行之惟难；非行之难，终之斯难。”——魏征**

## Contributors

[@liyuk](https://github.com/Liyuk)  
[@onion](https://github.com/dcy0701)  
[@heaven](https://github.com/NE-SmallTown)  
[@Tristan](https://github.com/Troland)  
[@张庆东](https://github.com/q986171791)  
[@moyu](https://github.com/moyuling)
