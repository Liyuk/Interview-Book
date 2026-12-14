---
title: 端到端系统设计专题
difficulty: advanced
section: System Design
---

# 端到端系统设计专题

<ChapterProgress category="system-design" />

现代全栈、AI 应用与 FDE（Forward Deployed Engineer）系统设计考察的不再是孤立的“前端切图”或“后端 CRUD”，而是**贯穿 `Client -> API/Auth -> Storage/Queue -> AI/Integration -> Observability` 的端到端系统闭环能力**——既要解决主线程渲染、弱网流式交互与状态一致性，也要掌控鉴权边界、异步削峰、幂等账本、AI 检索安全与线上可观测性。

## 四步端到端系统设计答题框架（Full-Stack · AI · FDE）

面试遇到开放式系统设计题时，切忌直接陷入某个库或数据库的 API 细节，建议用以下 4 步沿着全链路视角结构化推进（每步主动向面试官确认约束）：

1. **业务边界、租户模型与容量估算（Requirements, Tenancy & Scale）**
   - 明确 2B 多租户 / 私有化部署与 2C 高并发场景差异：QPS/TPS 峰值、单页节点数（1k vs 100k）、实时性要求（轮询 vs SSE vs WebSocket）、RTO/RPO 容灾目标。
   - 提前确认安全与合规边界：单租户隔离 vs 共享表行级隔离（RLS）、敏感数据脱敏、跨网域/代理拓扑。
2. **全链路架构、接口契约与状态流转（Client -> API/Auth -> Storage/Queue）**
   - **Client 层**：区分服务端缓存状态（Server State）、全局 UI 状态、URL 状态与本地持久化（IndexedDB / OPFS），明确乐观更新与流式增量渲染策略。
   - **API / Auth 层**：明确认证鉴权协议（OIDC / JWT / API Key / HMAC 验签）、分页契约（Cursor vs Offset）、幂等键（`Idempotency-Key`）与限流策略。
   - **Storage / Queue 层**：冷热分层与数据一致性建模（OLTP 事务 + Outbox 事件表 + 异步任务队列 / 死信队列 DLQ）。
3. **核心性能瓶颈、并发控制与 AI/外部集成治理（Performance, AI & Integration）**
   - **前端与网络**：虚拟化、Web Worker 计算卸载、分片断点续传、HTTP/2+ 多路复用与边缘缓存。
   - **AI 与外部系统集成**：Streaming TTFT 优化、检索权限过滤（ACL-Aware RAG）、工具调用审批门禁、熔断降级（Circuit Breaker）与退避重试。
4. **容错对账、安全防线与全链路可观测性（Resilience, Security & Observability）**
   - 前端异常边界与 `AbortController` 取消透传；XSS/CSRF/CSP、SSRF 防护与最小权限控制。
   - 打通端到端 `TraceId`：前端 RUM（LCP / INP / CLS / TTFT）+ BFF 网关指标 + 异步队列积压告警 + 自动化对账巡检。

---

## 八大高频端到端系统设计深挖

### 1. 企业级组件库与 Design System

面向多条业务线、同时支持多主题与暗色模式（Dark Mode）、兼顾 React/Vue 生态或单框架长期演进的企业级 UI 基础设施。

<AnswerReveal title="查看架构设计与面试检查清单">

- **多层 Design Token 体系**
  - 三级 Token 分层：`Global Palette`（原始色板/字号）-> `Semantic Token`（`--color-bg-surface`、`--color-text-danger`）-> `Component Token`（`--btn-primary-bg`）。
  - 通过 CSS Custom Properties（`var(--...)`）暴露主题能力，切换暗色模式与品牌皮肤仅替换根节点属性，避免运行时全量重排样式表。
- **受控（Controlled）与非受控（Uncontrolled）双模式**
  - 统一使用 `useControllableState`（或 Vue `defineModel` + 内部 `ref` 兜底）：仅当 `value !== undefined` 时由外部驱动，否则由内部状态托管，同时触发 `onChange(nextValue)`。
  - **禁止在组件内部偷偷同步 props 到 state 后产生双份数据源**。
- **无障碍（Accessibility / WAI-ARIA）与 Headless 分层**
  - 将状态机与键盘交互（Focus Trap、`Roving tabindex`、`Esc` 关闭、屏幕阅读器 `aria-activedescendant` / `aria-live`）沉淀到 Headless Hooks / Primitives 层（参考 Radix UI / React Aria 思路）。
  - 优先复用原生语义元素（`<button>`、`<dialog>`、`popover`），避免用 `<div>` 强行模拟交互控件。
- **工程化与 Tree-shaking**
  - 构建产物输出纯 ESM + `.d.ts`，并在 `package.json` 正确配置 `exports` 与 `"sideEffects": false`（样式文件单独声明或通过按需导入插件处理）。
  - 使用 Changesets 管理 SemVer 版本与 Changelog，结合 Visual Regression Testing（Playwright 截图比对）防止样式回归。

</AnswerReveal>

---

### 2. 十万级数据虚拟滚动与高性能表格

当需要在一个后台表格或日志流中渲染 100,000+ 行（且包含动态行高、横向固定列、单元格内联编辑与过滤排序）时，直接渲染全量 DOM 会瞬间触发内存溢出与主线程卡死。

<AnswerReveal title="查看核心架构与渲染优化清单">

- **定高 vs 不定高测量模型**
  - **定高场景**：直接用 `startIndex = Math.floor(scrollTop / rowHeight)` 与二分/整除 `O(1)` 计算可视窗口与上下占位 padding/transform。
  - **不定高（Dynamic Height）场景**：先以 `estimatedRowHeight` 估算每行偏移量并维护前缀和数组（或 Fenwick Tree / 树状数组支持 `O(log n)` 更新与二分定位）；真实 DOM 挂载后通过 `ResizeObserver` 批量回写实测高度并修正滚动位置偏移（Scroll Anchoring），避免向上滚动时页面跳动。
- **滚动与 GPU 合成优化**
  - 只在滚动容器内维护 `visibleCount + 2 * overscan` 个节点，使用 `transform: translate3d(0, offsetY, 0)` 定位渲染窗口，避免频繁修改 `top` 或 `paddingTop` 引发大面积 Layout/Reflow。
  - 避免在 `scroll` 回调中同步读取 `getBoundingClientRect()` 造成强制同步布局（Forced Synchronous Layout）。
- **大表格的横向虚拟化与冻结列**
  - 列数较多（100+ 列）时需同时开启**二维虚拟滚动（行 + 列）**；冻结列（Sticky Left/Right）通过 CSS `position: sticky` 配合阴影层级提示处理，并与主滚动区域共享同一纵向虚拟切片。
- **计算卸载与平滑交互**
  - 十万行数据的排序、正则筛选与聚合计算放到 **Web Worker** 执行，主线程仅接收索引映射表（`filteredIndices: Uint32Array`）完成视图更新。

</AnswerReveal>

---

### 3. 大文件分片上传与断点续传

面向 2GB~50GB 视频、镜像或模型文件上传场景，要求支持秒传、暂停/恢复、刷新页面后断点续传、弱网自动重试与限流调度。

<AnswerReveal title="查看端到端协议与前端实现清单">

- **分片与指纹计算（Web Worker + 抽样/增量 Hash）**
  - 按固定大小（如 `4MB` 或根据网络 RTT 动态调整 `2MB ~ 16MB`）通过 `File.prototype.slice()` 切分 `Blob`，切片过程零内存拷贝。
  - 使用 **Web Worker** 增量读取分片计算文件指纹（SparkMD5 / BLAKE3 WASM）；对超大文件可采用「首尾切片 + 中间抽样」生成快速指纹做预校验，再按需补全全量 Hash，避免主线程卡顿。
- **秒传与断点续传协议（三阶段接口）**
  1. `POST /upload/init`（携带 `fileHash`, `fileName`, `size`, `chunkSize`）：若服务端已存在相同 Hash 文件，直接返回 `instant: true` 完成**秒传**；否则返回 `uploadId` 与 `uploadedChunks: number[]`（已成功落盘的分片序号集合）。
  2. 分片并发上传：前端剔除 `uploadedChunks`，将剩余分片放入[有界并发调度器](/coding/async-and-promise)（例如并发上限 `4~6`，按需结合 `AbortController` 实现 **Pause / Cancel**），单分片失败采用指数退避重试。
  3. `POST /upload/complete`：所有分片成功后通知服务端按序号校验并合并分片（对象存储 Multipart Upload 可直接触发服务端 `CompleteMultipartUpload`）。
- **刷新恢复与本地元数据持久化**
  - 将 `fileFingerprint -> { uploadId, uploadedChunks }` 缓存在 `IndexedDB`，用户重新选择同一文件时可快速续传；注意提示浏览器安全沙箱限制——网页刷新后无法静默重读本地磁盘文件句柄，需用户重新选中文件（或借助 File System Access API 授权句柄）。

</AnswerReveal>

---

### 4. 富文本 / 多人实时协同编辑状态模型

在线文档（如 Notion / 飞书文档）需要解决复杂块级嵌套、输入法组合输入（IME Composition）、撤销重做（Undo/Redo）以及多端并发编辑冲突合并。

<AnswerReveal title="查看文档模型与协同冲突解决清单">

- **编辑器核心演进路线**
  - **L0（`contenteditable` 直接操作）**：浏览器间光标与回车行为极度不一致，几乎不可控。
  - **L1（模型驱动，Model -> DOM 单向映射）**：定义结构化 Document Tree（如 ProseMirror Schema / Slate Node Tree），拦截 `beforeinput` 事件并谨慎处理中文输入法 `compositionstart` / `compositionend` 生命周期，避免输入法上屏过程中 DOM 节点被框架 diff 破坏。
- **并发冲突解决：OT vs CRDT**
  - **OT（Operational Transformation）**：将编辑抽象为操作（`insert` / `delete`），依赖**中心服务器**定序并对并发操作进行坐标变换（Transform）。实现紧凑但变换矩阵随富文本格式复杂度指数上升，需要强中心协调。
  - **CRDT（Conflict-free Replicated Data Type，如 Yjs / Automerge）**：每个字符/节点拥有全局唯一逻辑时钟 ID（如 Lamport Timestamp + ClientID），操作满足交换律与结合律，**天然支持去中心化、离线编辑与 P2P/WebSocket 任意顺序重放最终一致**。
- **工程落地细节**
  - **局部协同状态（Awareness）**：光标位置、选区高亮与在线用户头像属于高频瞬时状态，不写入文档持久历史，通过独立 Awareness 通道广播。
  - **历史栈（UndoManager）**：协同编辑中 `Ctrl+Z` 只能撤销**当前用户自己的操作**（Local Undo），而不能把协作者刚输入的内容一起回滚。
  - **长文档性能优化**：按块（Block）做虚拟渲染 + 后台异步编码压缩 Yjs Update Log（State Vector 增量同步）。

</AnswerReveal>

---

### 5. 流式 AI 对话与 Agent Tool-Calling 前端架构

现代 AI 应用不再是一问一答的普通接口请求，而是**长连接流式输出、多轮工具调用状态机、结构化渲染与人类确认（Human-in-the-Loop）**的复合交互系统。

<AnswerReveal title="查看流式协议、渲染防抖与状态机清单">

- **流式传输选型：`fetch` + `ReadableStream` vs `EventSource`**
  - 原生 `EventSource` 仅支持 `GET` 且无法自定义鉴权 `Authorization` 请求头；AI 对话通常需要携带历史上下文 `POST` 请求体，因此生产级方案首选 **`fetch()` + `response.body.getReader()` + `TextDecoderStream`** 手动解析 SSE（`event:` / `data:` / `[DONE]`），注意处理跨 Chunk 截断（按 `\n\n` 缓冲切分残余行）。
  - 全程绑定 `AbortController`：用户点击“停止生成”、切换会话或组件卸载时立即中断流读取与底层连接，防止内存泄漏与状态串台。
- **增量 Markdown / 代码块渲染防抖与容错**
  - 模型每秒可能推送 50+ Token，若每个 Token 触发全量 AST 解析与代码高亮会严重掉帧。
  - 优化策略：按 `requestAnimationFrame`（约 16ms）或固定节流窗口批量合入缓冲文本；对已闭合的段落/代码块缓存渲染结果（Block-level Memoization），仅增量重解析末尾正在流式输出的 Active Block；同时对未闭合的 ```` ``` ```` 或 Markdown 表格做自动补全容错，防止界面闪烁。
- **Tool Calling 状态机与安全确认流**
  - 将每条 Assistant 消息建模为有序 Part 列表：`text` | `reasoning` | `tool-call`（`pending` -> `awaiting_confirmation` -> `running` -> `completed` / `errored`）。
  - 对于高风险工具调用（写库、删文件、发送消息），流挂起进入 `awaiting_confirmation` 态，渲染结构化审批卡片，待用户显式确认后再回调续传执行结果，禁止静默绕过确认。
  - 结合 `scrollTop` 与「用户是否手动上滑脱离底部」标志位控制自动吸底滚动（Sticky Scroll），避免用户正在回看历史消息时视角被强行拉回底部。

</AnswerReveal>

---

### 6. 多租户 Webhook 投递与事件对账平台（Full-Stack / FDE）

SaaS 与 B2B 平台需要向成千上万个客户终端可靠投递业务事件（如订单支付、模型微调完成、工单变更），同时防止慢客户拖垮全局队列、防范 SSRF 攻击，并保证客户侧可自查重放与账本对账。

<AnswerReveal title="查看端到端投递、隔离与对账清单">

- **Transactional Outbox 保证业务与事件原子提交**
  - 业务数据变更与 `outbox_events` 写入必须在同一个本地数据库事务中完成，避免“业务写库成功但发 MQ 失败”的静默丢事件问题；由独立的 CDC / Relay 轮询发布至消息队列。
- **多租户隔离与“吵闹邻居（Noisy Neighbor）”防护**
  - 不能所有租户共享一条无隔离 FIFO 队列，否则某个客户接收端超时 `10s` 会堵塞其他所有客户事件；需采用 **Per-Tenant 虚拟分片队列 / 有界并发信号量 + 租户级熔断器（Circuit Breaker）**，连续失败 N 次自动降级进指数退避重试队列，最终进入 DLQ（死信队列）等待人工/自动重放。
- **出站安全（SSRF 防护）与签名轮换**
  - 客户配置的回调 URL 在投递前必须解析 DNS 并校验实际连接 IP，严格拦截内网环回地址（`127.0.0.0/8`、`10.0.0.0/8`、`169.254.169.254` 云元数据等），防止 DNS Rebinding 攻击。
  - 出站请求头携带 `t=<unix>,v1=<hmac_sha256>` 与 `Idempotency-Key`，支持双密钥平滑轮换；入站处理细节参见[幂等 Webhook 处理器与限流器](/coding/webhook-idempotency)。
- **客户自助控制台与 T+1 对账**
  - 提供投递日志查询（HTTP 状态码、耗时、脱敏 Payload、Curl 一键重放）、失败原因归类与 Webhook 延迟告警；后台定时对比源业务事件表与投递成功终态表，确保零静默丢失。

</AnswerReveal>

---

### 7. 企业级权限感知 RAG 知识库与评测系统（AI Systems）

面向企业内部文档（Confluence / Google Drive / Git / 工单系统）的问答系统，最大痛点不是“向量库接不接得通”，而是**绝不能跨权限泄露机密文档、混合检索召回率不足、以及模型升级后回答质量无从量化验收**。

<AnswerReveal title="查看权限建模、混合检索与评测体系清单">

- **文档摄取与增量索引管线（Ingestion Pipeline）**
  - 按连接器（Connector）拉取增量变更与删除事件，基于语义边界（标题层级、表格、代码块）进行 Chunking，保留 `doc_id`、`section_path`、`acl_principals`（允许访问的用户/部门/角色 ID）与 `content_hash` 避免重复 Embedding 算力浪费。
- **权限感知检索（ACL-Aware Retrieval）——先过滤还是后过滤？**
  - **严禁先做 Top-K 向量检索再在应用层过滤权限**：若某员工对 Top-10 结果均无权访问，后过滤会直接得到 `0` 条上下文。
  - 生产方案采用 **Pre-filtering（在混合检索查询内下推 `acl_principals && user_groups` 倒排/元数据过滤）**，配合客户权限组缓存与文档删除实时同步（Tombstone 标记），确保越权片段零召回。
- **混合检索（Hybrid Search）+ 重排（Rerank）+ 可追溯引用**
  - 将 Dense Embedding（语义匹配）与 BM25（专有名词、错误码、工号精确匹配）通过 RRF（Reciprocal Rank Fusion）融合，再由 Cross-Encoder Reranker 精排 Top-K，生成回答时强制附带可点击的原文锚点引用（Citation），降低幻觉风险。
- **离线黄金集评测与线上反馈闭环（Eval & Observability）**
  - 沉淀覆盖「可回答、无权限拒答、知识库不存在拒答」三类场景的 Golden Dataset；CI/发版前跑通检索指标（Recall@K / MRR）与生成指标（Faithfulness / Answer Relevance）；结合前端点踩归因与 Agent Trace（参见[可中断 Tool-Calling Agent 循环](/coding/agent-tool-loop)）持续迭代。

</AnswerReveal>

---

### 8. 面向遗留系统的 FDE 集成网关与多客户配置平台（FDE）

FDE（Forward Deployed Engineer）经常需要将标准化 SaaS / AI 产品快速交付到各家大客户异构的遗留环境（SOAP XML 接口、非标 SFTP 批量文件、无文档内网 ERP、不同版本 SSO 协议），同时**不能为每个客户复制出一份不可维护的独立代码分支**。

<AnswerReveal title="查看多客户配置架构、适配层与交付防线清单">

- **核心与适配分层（Core vs Per-Tenant Adapter Boundary）**
  - 核心产品保持单一主干代码库（Single Codebase），通过声明式 **Connector Interface + Schema Mapping DSL**（字段映射、枚举字典、认证策略）承接 80% 客户差异；仅将极少数无法抽象的客户私有协议封装为独立插件 Adapter 并受契约测试约束。
- **集成网关（Integration Gateway）抗脆性设计**
  - 遗留系统常存在连接数上限低、无幂等键、夜间批处理窗口停机等问题：网关层引入**出站连接池限流 + 幂等请求账本 + 死信补偿队列**，并向前端/AI 暴露统一的规范化 JSON/REST 契约，屏蔽底层 XML/固定宽度报文与编码差异。
- **配置版本化、沙箱预检与灰度回滚**
  - 所有客户映射配置（Mapping Config）与 Feature Flag 必须经过 JSON Schema / Zod 强校验与版本快照留痕，支持在客户 UAT 沙箱回放真实脱敏流量做 Dry-Run Diff，一键回滚任意错误配置，避免现场手改数据库配置引发全站故障。
- **现场排障与可观测性交付包**
  - 针对客户反向代理与内网网络拓扑（TLS 终止、`X-Forwarded-*`、流式缓冲等常见坑），标准化交付诊断端点与冒烟脚本，详见[FDE 现场排障：全链路故障定位与止血实战](/coding/live-debugging)。

</AnswerReveal>

---

## 相关专题延伸阅读

- [全栈/FDE 机试：幂等 Webhook 处理器与限流器](/coding/webhook-idempotency)：HMAC-SHA256 验签、幂等状态机与租户限流实现
- [AI 工程机试：可中断 Tool-Calling Agent 循环](/coding/agent-tool-loop)：取消信号、预算护栏与副作用审批门禁
- [FDE 现场排障：全链路故障定位与止血实战](/coding/live-debugging)：反向代理 SSO 死循环、SSE 首包缓冲与并发账本漂移实战
- [高并发与千万级访问前端架构](/Collection/DozensOfVisits)：流量削峰、CDN 容灾、版本控制与边缘监控实践
- [浏览器白屏原因与全链路排查](/Collection/WhiteScreen)：从 DNS、CDN、CSP 到 Hydration 异常的系统化排查树
- [非算法与工程高频追问](/Collection/OftenAsked)：项目复盘、架构取舍与工程化深挖提问清单
