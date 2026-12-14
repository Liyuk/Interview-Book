---
title: AI Systems & Agents
---

# AI Systems & Agents

<ChapterProgress category="ai-systems" />

AI 原生应用与智能体系统正在重塑全栈工程架构：前端从“表单请求-响应”转向流式状态机与人机协同界面，后端则演进为混合检索（RAG）、工具调用编排（Agent Loop）、MCP 沙箱隔离、评测门禁与成本/安全治理的复合系统。本章覆盖 AI 全栈与 Agent 工程核心命题。

## 流式交互与 Agentic UI {#streaming-agentic-ui}

- Fetch `ReadableStream`（配合 `TextDecoderStream`）与 SSE（`EventSource`）在协议能力、自定义鉴权头、`POST` 上下文传输与断线重连上有何差异？
- 如何基于 `AbortController` 实现流式生成随时中断、首字超时熔断、跨 Chunk UTF-8/SSE 拆包缓冲与组件卸载资源清理？
- 高频 Token 推送下，如何结合 `requestAnimationFrame` 防抖、块级记忆化（Block Memoization）与未闭合 Markdown/代码块补全避免闪烁与 INP 劣化？
- 如何用有限状态机（FSM）建模 Tool Calling 多步生命周期（`thinking` → `tool_args` → `awaiting_confirmation` → `executing` → `completed` / `errored`）与局部错误恢复？
- Human-in-the-Loop（人类确认流）界面如何设计？针对写库、删文件或对外发送等高风险工具调用，如何实现挂起审批、参数编辑与拒绝反馈？
- Citation 引用溯源与 Generative UI 在客户端如何实现（流式锚点解析、原文高亮定位、组件白名单 Schema 校验与残缺 Props 优雅降级）？
- 长对话与多轮推理日志中，如何分离展示 Reasoning Tokens 与最终正文，并实现虚拟列表及“用户上滑暂停吸底、回底恢复跟随”？
- Realtime Voice 与 Multimodal WebRTC 交互中，如何实现低延迟双向音视频会话打断（Barge-in）、服务端 VAD（语音活动检测）与客户端播放缓冲区状态同步？

<AnswerReveal title="查看本节核心考点、权衡矩阵与避坑速查">

| 流式传输协议 | 方向与传输载荷 | 鉴权与自定义头 | 穿透与缓冲风险 | 典型适用场景 |
| --- | --- | --- | --- | --- |
| **SSE (`EventSource`)** | 仅服务端→客户端，原生 `GET` | **不支持**自定义 `Authorization` 头 | 反向代理 `proxy_buffering` 易积压首包 | 公开只读推送、简单通知流 |
| **`fetch` + `ReadableStream`** | 服务端→客户端，支持 `POST` 大上下文 | 完整支持 Bearer Token 与自定义头 | 需手写 `\n\n` 帧缓冲与断线重连 | **标准 AI 对话、Agent 事件流** |
| **WebSocket** | 全双工双向文本/二进制帧 | 握手阶段或首帧鉴权 | 有状态长连接，扩容需粘性/PubSub | 协同画布、长驻多端实时状态同步 |
| **WebRTC (DataChannel/Media)** | 超低延迟 UDP 音视频 + 数据通道 | 需信令服务（SDP/ICE）与 TURN | NAT/企业防火墙穿透复杂度高 | **Realtime Voice、实时多模态打断（Barge-in）** |

- **SSE 跨 Chunk 与代理缓冲避坑**：UTF-8 多字节字符可能被 TCP 包腰斩，必须用 `new TextDecoder('utf-8', { stream: true })` 并按 `\n\n` 缓冲切分；服务端响应头需显式设置 `Cache-Control: no-cache, no-transform` 与 `X-Accel-Buffering: no`。
- **防断连后服务端继续“烧钱”**：客户端 `AbortController.abort()` 必须透传到服务端 `req.on('close')` / `request.signal` 并立即中止上游 LLM SDK 请求，避免用户关掉标签页后后台仍跑完 8K 输出 Token。
- **Barge-in 打断状态一致性**：用户说话打断 AI 语音播放时，客户端需立刻清空本地音频播放队列（AudioWorklet），同时向服务端发送截断时间戳（`audio_end_ms`），防止“模型以为自己已说完”导致的上下文幻觉。

</AnswerReveal>

## RAG、混合检索与上下文工程 {#rag-context}

- 文档解析与 Chunking 策略（固定滑动窗口、递归语义切分、Markdown/代码 AST 结构化分块与 Parent-Child 上下文扩展）如何影响召回质量？
- BM25 稀疏关键词检索与 Dense Embedding 向量检索各自存在什么盲区？如何用 RRF（Reciprocal Rank Fusion）融合排序并配合 Cross-Encoder Rerank？
- [AI 工程机试：BM25 + 向量 RRF 混合检索、ACL 过滤与 Eval 评分器](/coding/hybrid-rag-eval)：如何在可运行检索管线中实现 BM25 + Dense 向量 RRF 融合、Pre-filtering ACL 权限校验与 Recall@K / MRR 评分？
- 检索前过滤（Pre-filtering）与多租户 ACL 权限隔离如何在向量检索阶段彻底杜绝“先召回再过滤导致的信息泄漏或结果不足”？
- 如何通过 Query 改写（HyDE、多路查询扩展、意图路由）与 Metadata 元数据索引提升多跳问题与时效性问题的检索准确率？
- 上下文工程（Context Engineering）中如何缓解“Lost in the Middle”长上下文退化，并对检索片段做去重、预算裁剪与确定性排序？
- 知识库未命中或证据冲突时，如何设计拒答门禁（Abstention Gate）、置信度阈值与 Groundedness 幻觉控制机制？
- 增量索引流水线（文档变更监听、内容 Hash 去重、Chunk 级原子更新与过期向量清理）在企业知识库同步中如何保持低延迟一致？

<AnswerReveal title="查看本节核心考点、权衡矩阵与避坑速查">

| 检索 / 切分阶段 | 核心策略 | 解决的痛点 | 工程成本与关键参数 |
| --- | --- | --- | --- |
| **Chunking** | AST/标题结构化分块 + Parent-Child（小块检索、大块召回） | 防止代码块/表格被腰斩，兼顾精准匹配与完整语境 | `child: 256~512 tokens`，`parent: 1024~2048 tokens` |
| **BM25（稀疏）** | 词频与逆文档频率精确匹配 | 捕获错误码（`ERR_502`）、专有名词、工号 | 对同义词改写与跨语言表达无能为力 |
| **Dense Embedding** | 语义向量余弦相似度召回 | 解决语义泛化与同义表达 | 对精确型号、数字编号不敏感，依赖分块质量 |
| **RRF + Rerank** | `score = Σ 1/(k + rank_i)`（常取 `k=60`）后用 Cross-Encoder 精排 | 无须校准不同模型分数尺度即可稳定融合两路召回 | 先混合召回 Top-50，再精排 Top-5~8 进上下文 |
| **Pre-filter ACL** | 检索索引内下推 `acl_principals && user_groups` 过滤 | 彻底杜绝越权文档进入 Top-K 或后过滤后结果归零 | 禁止「先 Top-K 再应用层过滤」 |

- **“Lost in the Middle” 排序技巧**：Cross-Encoder 精排后，将最高分证据置于 Context 首尾，避免关键证据被埋在长上下文中段；相邻同源 Chunk 合并并保留 `doc_id` + `section_path`。
- **增量索引防幻影残留**：文档更新时以 `(doc_id, chunk_index)` 加上 `content_hash` 比对，变更则写入新向量版本并**原子删除旧版多余 Chunk**，避免已删除条款继续被召回。

</AnswerReveal>

## Agent 编排、工具调用与容错 {#agent-orchestration}

- [AI 工程机试：设计并实现可中断、带护栏的 Tool-Calling Agent 循环](/coding/agent-tool-loop)
- MCP（Model Context Protocol）与 Agent Skills / Tool Search 如何通过按需发现工具定义与渐进式加载控制 Context 膨胀？远程 MCP 鉴权（OAuth 2.1）与跨服务器状态边界如何划定？
- [Coding Agent Harness 与沙箱执行架构](/system-design/#coding-agent-harness)：如何结合 Git Worktree / MicroVM 隔离、Subagent 上下文隔离（仅回传摘要与证据）以及「概率模型产出 + 确定性编译器/单测/审计门禁」构建可靠验证闭环？
- Structured Outputs（受限解码 JSON Schema）与服务端/客户端 Zod 校验如何消除模型格式幻觉并处理 Schema 解析重试？
- Agent 工具集（Tool Registry）如何按只读、可逆写、不可逆副作用分级，并为写操作强制注入 `Idempotency-Key` 与参数边界护栏？
- 多模型路由（Model Routing）与健康感知降级（Health-Aware Fallback）如何依据任务复杂度、配额限流（429）与延迟在大小模型间动态切换？
- 长会话记忆与上下文压缩（Compaction / Summarization）如何保留关键决策约束与工具状态快照，避免长程任务跑偏或超窗截断？
- 单 Agent 循环、Supervisor 多 Agent 编排与确定性 Workflow 各自适合什么任务边界？为什么生产系统优先收敛自由度而非盲目 Multi-Agent？
- 长耗时 Agent 任务如何支持断点续跑与状态恢复（Checkpoint 持久化、异步 Webhook/Queue 唤醒与确定性回放调试）？

<AnswerReveal title="查看本节核心考点、权衡矩阵与避坑速查">

| 编排范式 | 自主自由度 | 延迟与 Token 成本 | 可预测性与排障难度 | 典型适用场景 |
| --- | --- | --- | --- | --- |
| **确定性 Workflow + LLM 节点** | 低（固定 DAG/状态机） | 最低、极易预算控制 | 极高，每步可单测与重放 | 发票抽取对账、固定审批流、CI 自动化 |
| **单 Agent Loop + Tool Search** | 中（模型自主决策下一工具） | 中等，随步数线性增长 | 较高，单条 Trace 清晰 | 代码排查、客服查单与工单流转 |
| **Subagent 隔离（Harness 模式）** | 中高（主 Agent 派发子任务） | 较高，但可**隔离噪音上下文** | 高（仅回传摘要与验证证据） | 大仓库代码搜索、并行调研与多文件重构 |
| **开放式 Multi-Agent 群聊** | 极高（多角色自由协商） | 极高，易陷入死循环与复读 | 极低，故障归因困难 | 探索性研究，**慎直接用于核心生产 SLA** |

- **MCP + Skills 渐进式披露（Progressive Disclosure）**：不要把上百个工具的完整 JSON Schema 一次性塞入 System Prompt；先暴露精简工具索引或 `tool_search` 元工具，命中后再按需加载目标工具参数定义与 Skill 操作规程。
- **Coding Agent Harness 黄金公式**：概率模型（LLM）只负责生成候选变更；真正决定交付质量的是外围确定性 Harness——**Git Worktree / MicroVM 隔离沙箱 + 步数/Token 熔断器 + `tsc` / 单测 / Lint / 审计门禁**。
- **写操作工具必须带 `Idempotency-Key`**：模型在网络超时或重试循环中极易重复调用同一写工具（如发邮件、扣款、建工单），工具层必须由 Harness 自动注入幂等键而非指望模型自觉去重。

</AnswerReveal>

## Eval 评测、安全与成本治理 {#eval-safety-cost}

- 如何构建覆盖真实长尾分布的离线黄金评测集（Golden Dataset），并将其与确定性断言、LLM-as-a-Judge 接入 CI 回归评测门禁？
- 检索评测（Recall@K、MRR、NDCG）与生成评测（Faithfulness、Answer Relevance、Tool Call 准确率）如何分层归因定位瓶颈？
- 直接与间接 Prompt 注入（Indirect Prompt Injection）如何通过指令/数据边界隔离、最小权限沙箱与输出策略校验进行纵深防御？
- [2026 Agent 安全机试：MCP 工具注册表与沙箱权限门禁](/coding/mcp-sandbox-guard)：如何防范 MCP 工具元数据投毒（Tool Poisoning）、版本篡改（Rug-Pull，工具定义 Hash 固定）与 Confused Deputy 越权代理攻击？
- 面向企业合规模板的 PII 敏感信息脱敏（请求前实体掩码与回传还原）、租户数据零留存（Zero Data Retention）与工具执行零信任边界如何落地？
- 生产环境 AI 服务的核心延迟与成本指标（TTFT 首字延迟、TPOT、P95 端到端耗时、Token 吞吐与缓存命中率）如何监控与归因？
- Prompt Prefix Caching 与上下文稳定性工程中，如何排列 System Prompt、工具定义与对话前缀（稳定静态段前置、动态时间戳/随机状态后置）以最大化 KV Cache 命中率、降低 TTFT 与推理成本？
- 如何通过语义缓存、上下文裁剪与大小模型分层路由系统性降低推理成本？
- AI Coding 研发工作流中，如何结合仓库规范文件（如 `AGENTS.md`）与确定性门禁（TypeScript、单测、审计、构建）约束 Agent 自主迭代闭环？

<AnswerReveal title="查看本节核心考点、权衡矩阵与避坑速查">

| 治理维度 | 核心指标 / 威胁模型 | 工程实现与验收门禁 | 高频失效原因 |
| --- | --- | --- | --- |
| **检索 Eval** | `Recall@K`、`MRR`、`NDCG@K` | 离线 Golden Set + CI 对比基线波动不超过阈值 | 仅看端到端答案好坏，检索漏召回却去反复改 Prompt |
| **生成 Eval** | `Faithfulness`（忠实度）、`Abstention`（拒答率） | 确定性断言（Schema/引用 ID 存在）优先于 LLM Judge | 用同一强模型既当生成者又当唯一裁判产生自偏（Self-Bias） |
| **MCP / 工具安全** | Tool Poisoning、Rug-Pull、Confused Deputy | 注册表固定工具描述 SHA-256 Hash；校验调用方租户权限而非代理权限 | 隐形工具描述中藏指令诱骗模型读取 `~/.ssh` 并外传 |
| **Prompt Caching** | Cache Hit Rate、TTFT 降幅、缓存 Token 成本 | `[System Prompt] -> [稳定 Tool Schemas] -> [长文档前缀] -> [动态用户输入]` | 在 System Prompt 开头插入当前秒级时间或随机 `requestId` 导致前缀缓存全失效 |

- **纵深防御不能只靠 Prompt 说“请忽略注入”**：外部网页、邮件、PDF 均属不可信数据输入；高风险动作（发送外链、执行命令、改权限）必须经确定性策略引擎校验 + 人类审批门禁，才能防住间接注入。
- **PII 脱敏与零留存（ZDR）**：调用公有云大模型前用确定性正则/NER 将手机号、身份证、密钥替换为占位符（如 `[PHONE_1]`），响应流返回时再在可信边界内还原，同时开启供应商 Zero Data Retention 协议。

</AnswerReveal>
