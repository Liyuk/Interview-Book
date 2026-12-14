---
title: Architecture
---

# Architecture

<ChapterProgress category="architecture" />

说到架构，我认为单纯的“前端架构”很难独立完整匹配“系统架构师的职责”。
己方观点，欢迎讨论。

站在全栈工程、AI 应用与 FDE 驻场交付的视角，更贴近实战的架构能力体现为**端到端系统边界意识**——理解领域分层与防腐层、类型安全契约、多租户 Design System、渐进式灰度交付、边缘分发与全链路可观测性，而不是把架构窄化为“选哪个脚手架或状态库”。

## 领域边界与模块化分层 {#arch-boundaries}

- Monorepo 与大型前端项目中，如何依据业务领域划分模块边界并强制约束单向依赖方向（如 UI 层 → 领域模型 → 基础设施层）？
- BFF（Backend for Frontend）层与端到端类型安全契约（如 OpenAPI / tRPC / GraphQL Codegen）如何降低跨团队联调与接口演进成本？
- 当单页应用膨胀到数十个业务域时，如何平衡“统一基础设施复用的收益”与“耦合导致发布慢的代价”？
- 模块化单体（Modular Monolith）、微服务（Microservices）与 BFF / Edge 分层架构在不同团队规模、变更频率与一致性能耗要求下如何做边界取舍？

<AnswerReveal title="查看本节核心考点、权衡矩阵与避坑速查">

| 架构形态 | 边界隔离机制 | 跨模块通信成本 | 数据一致性与事务 | 典型适用甜点 |
| --- | --- | --- | --- | --- |
| **模块化单体（Modular Monolith）** | 进程内模块接口 + ESLint/TS Path 依赖规则 | 极低（内存函数调用，零序列化） | 支持同一 DB 本地 ACID 事务 | **1–50 人全栈与创业团队首选**，先建逻辑边界再按需拆分 |
| **微服务（Microservices）** | 独立进程、独立仓库或服务、独立数据库 | 高（网络 RPC/MQ 延迟、分布式追踪） | 需 Outbox / Saga 最终一致性 | 多团队百人以上、独立扩缩容与异构技术栈 |
| **BFF + Edge Gateway** | 面向终端聚合裁剪 + 边缘鉴权/缓存 | 低至中（聚合内部多服务，减少端侧往返） | 只读聚合为主，写操作透传幂等键 | 多端差异化视图（Web/Mobile）、AI 流式聚合网关 |

- **单向依赖红线**：用 ESLint `eslint-plugin-boundaries` 或 Biome/依赖图门禁强制 `apps/* -> features/* -> domain/* -> shared/*`，禁止领域模型反向依赖 UI 框架或具体 HTTP 客户端。
- **跨界只传契约不传 ORM 实例**：BFF 与领域层边界使用显式 DTO + Zod/OpenAPI 校验，严禁直接把数据库实体字段原封不动透传到前端（既暴露内部表结构又导致前端耦合库表迁移）。
- **“先单体模块化，再按痛点拆分”**：如果团队连模块化单体里的循环依赖都管不住，拆成微服务只会演变成更难调试的“分布式大泥球”。

</AnswerReveal>

## Design System 与资产治理 {#design-system}

- 企业级 Design System 中，Design Token 如何实现从 Figma 到 CSS Variables / 多端组件库（Web / Mobile）的自动化同步？
- 为什么现代组件库普遍转向 Headless UI（无头逻辑层）与样式层的解耦？这在可访问性与定制化之间提供了什么平衡？
- 公共组件库在多业务线同时接入时，如何通过语义化版本、Codemod 自动化迁移脚本与双版本共存策略管控 Breaking Changes？

<AnswerReveal title="查看本节核心考点、权衡矩阵与避坑速查">

| 分层 / 机制 | 职责定位 | 工程实现形式 | 高频治理失误 |
| --- | --- | --- | --- |
| **三级 Design Token** | 视觉原语解耦与暗色/多品牌切换 | `Global -> Semantic -> Component` CSS 变量（Style Dictionary） | 业务代码直接写死色值或引用原始色板导致暗色模式失效 |
| **Headless UI 层** | 封装键盘导航、Focus Trap 与 ARIA 状态机 | 无样式 Hooks / Primitives（如 Radix / React Aria） | 为了换皮肤重造下拉框导致无障碍与屏幕阅读器全挂 |
| **资产演进与迁移** | 降低跨业务线升级阻力 | Changesets SemVer + AST Codemod + 废弃警告期 | 直接删掉旧 Props 逼迫数十个仓库人工改代码 |

- **受控与非受控统一约束**：复杂表单/弹窗组件避免同时维护外部 `props.open` 与内部 `useState` 双份真理，统一通过 `useControllableState`（或 Vue `defineModel`）收敛状态源。
- **Tree-shaking 与样式隔离**：组件库输出纯 ESM + `"sideEffects": ["*.css"]`（或独立样式入口），防止业务只引入一个 Button 却打包进整套富文本和图表依赖。

</AnswerReveal>

## 微前端与大型应用拆分 {#micro-frontends}

- 微前端（如 Qiankun / Wujie）、Module Federation（模块联邦）与“独立部署 + 统一导航/网关路由”三种拆分方案各自的工程复杂度与取舍是什么？
- 运行时微前端如何处理 JS 沙箱隔离、CSS 样式污染、全局状态通信与路由同步问题？
- 跨子应用共享公共依赖（如 React/Vue 实例）时，如何避免版本漂移、重复打包与运行时冲突？

<AnswerReveal title="查看本节核心考点、权衡矩阵与避坑速查">

| 拆分方案 | 隔离度与技术栈无关性 | 首屏与运行时开销 | 团队耦合度 | 真实生产建议 |
| --- | --- | --- | --- | --- |
| **独立部署 + 网关路由拆分** | **最高**（原生进程/页面级隔离） | 几乎为零（无沙箱/劫持损耗） | 极低（只需统一 SSO 与顶部壳路由） | **最被低估的优选**：适合跨业务中后台、切页可接受短暂加载 |
| **Module Federation** | 强耦合构建与框架大版本 | 低（共享 singleton 依赖 chunk） | 中（需对齐 React/Vue 主版本与 Shared 契约） | 同技术栈跨仓库组件/微模块动态拼装 |
| **运行时沙箱微前端（Qiankun/Wujie）** | 中（Proxy 沙箱 / WebComponent / iframe） | 较高（子应用加载、样式与事件劫持成本） | 中高（共享弹窗挂载点与路由劫持易冲突） | 仅在**必须同屏混跑遗留异构老系统**时使用 |

- **共享依赖防双实例陷阱**：React Hooks 强依赖单实例 Dispatcher；Module Federation 中核心库必须配置 `singleton: true` 与 `requiredVersion`，否则运行时报 `Invalid hook call`。
- **通信契约最小化**：子应用间禁止直接读写彼此内存状态或全局 Store，应通过 URL Query、浏览器 CustomEvent 或后端状态同步解耦。

</AnswerReveal>

## 性能预算与可观测性体系 {#end-to-end-tradeoffs}

- 如何建设覆盖前端全链路的可观测性体系（性能 RUM、错误/白屏监控、接口耗时、用户行为追踪与 Release 版本归因）？
- Edge Computing（边缘计算）与多级缓存架构（CDN 静态缓存、Edge SSR/KV、浏览器缓存）如何协同优化全球访问的 TTFB？
- 如何在架构层面支持渐进式交付（Feature Flags 特性开关、灰度放量、金丝雀监控与秒级版本回滚）？

<AnswerReveal title="查看本节核心考点、权衡矩阵与避坑速查">

| 端到端链路层 | 核心观测 / 优化指标 | 架构控制手段 | 常见权衡失误 |
| --- | --- | --- | --- |
| **浏览器 RUM** | `LCP`、`INP`、`CLS`、JS 异常率、白屏率 | PerformanceObserver + Sourcemap 隐私上传 + Release 归因 | 仅用本地 Lighthouse 实验室跑分代替真实用户长尾分位（P95） |
| **CDN & Edge 层** | Edge Hit Rate、TTFB、冷启动耗时 | 静态资源 `immutable` 长缓存 + Edge KV 灰度路由 | HTML 入口误配长缓存导致用户长期停留在旧版本与 Chunk 404 |
| **全链路追踪与发布** | `traceId` 串联、错误预算消耗速率 | OpenTelemetry W3C `traceparent` + Feature Flag 秒级关断 | 灰度发布前未做旧版本 Chunk 保留窗口，发布瞬间正在浏览用户点击路由报错 |

- **Chunk 404 零停机发布实践**：静态资源带内容 Hash（`app.[hash].js`）先上传 CDN，构建部署保留至少 1~2 个历史版本的 JS/CSS Chunk，再切换 `index.html`（`Cache-Control: no-cache`）；客户端捕获 `ChunkLoadError` 时带防抖提示或优雅刷新。
- **渐进式交付解耦**：把「代码部署（Deploy）」与「功能发布（Release）」分离——代码合入主干但用 Feature Flag 默认关闭，按租户/百分比金丝雀放量并紧盯 P95 错误率自动熔断回滚。

</AnswerReveal>

## 延伸阅读 {#further-reading}

- [互联网公司技术架构](https://github.com/davideuler/architecture.of.internet-product)
- [后端架构师技术图谱](https://github.com/xingshaocheng/architect-awesome)

<AnswerReveal title="查看本节核心考点、权衡矩阵与避坑速查">

| 架构评估维度 | 面试追问自检核心问题 | 常见反模式 |
| --- | --- | --- |
| **边界与演进** | 如果明天新增一个租户或拆分一个核心域，改动半径有多大？ | 只画组件树或技术商标，说不清数据所有权与接口边界 |
| **容量与瓶颈** | 系统 10x 流量增长时，第一个打满的是数据库连接、带宽还是主线程？ | 脱离 QPS/数据量级空谈“上微服务/上 Kafka” |
| **降级与止血** | 任意第三方依赖挂掉 30 分钟，主链路如何保底、如何一键回滚？ | 无熔断、无幂等键、无灰度开关 |

- **系统架构答题心法**：先问清业务约束与规模量级，再定数据模型与单向边界，最后补齐可观测性、幂等对账与灰度回滚闭环。

</AnswerReveal>