---
title: AI Systems & Agents
---

# AI Systems & Agents

<ChapterProgress category="ai-systems" />

AI 原生应用与智能体系统正在重塑全栈工程架构：前端从“表单请求-响应”转向流式状态机与人机协同界面，后端则演进为混合检索（RAG）、工具调用编排（Agent Loop）、评测门禁与成本/安全治理的复合系统。本章覆盖 AI 全栈与 Agent 工程核心命题。

## 流式交互与 Agentic UI

- Fetch `ReadableStream`（配合 `TextDecoderStream`）与 SSE（`EventSource`）在协议能力、自定义鉴权头、`POST` 上下文传输与断线重连上有何差异？
- 如何基于 `AbortController` 实现流式生成随时中断、首字超时熔断、跨 Chunk UTF-8/SSE 拆包缓冲与组件卸载资源清理？
- 高频 Token 推送下，如何结合 `requestAnimationFrame` 防抖、块级记忆化（Block Memoization）与未闭合 Markdown/代码块补全避免闪烁与 INP 劣化？
- 如何用有限状态机（FSM）建模 Tool Calling 多步生命周期（`thinking` → `tool_args` → `awaiting_confirmation` → `executing` → `completed` / `errored`）与局部错误恢复？
- Human-in-the-Loop（人类确认流）界面如何设计？针对写库、删文件或对外发送等高风险工具调用，如何实现挂起审批、参数编辑与拒绝反馈？
- Citation 引用溯源与 Generative UI 在客户端如何实现（流式锚点解析、原文高亮定位、组件白名单 Schema 校验与残缺 Props 优雅降级）？
- 长对话与多轮推理日志中，如何分离展示 Reasoning Tokens 与最终正文，并实现虚拟列表及“用户上滑暂停吸底、回底恢复跟随”？

## RAG、混合检索与上下文工程

- 文档解析与 Chunking 策略（固定滑动窗口、递归语义切分、Markdown/代码 AST 结构化分块与 Parent-Child 上下文扩展）如何影响召回质量？
- BM25 稀疏关键词检索与 Dense Embedding 向量检索各自存在什么盲区？如何用 RRF（Reciprocal Rank Fusion）融合排序并配合 Cross-Encoder Rerank？
- 检索前过滤（Pre-filtering）与多租户 ACL 权限隔离如何在向量检索阶段彻底杜绝“先召回再过滤导致的信息泄漏或结果不足”？
- 如何通过 Query 改写（HyDE、多路查询扩展、意图路由）与 Metadata 元数据索引提升多跳问题与时效性问题的检索准确率？
- 上下文工程（Context Engineering）中如何缓解“Lost in the Middle”长上下文退化，并对检索片段做去重、预算裁剪与确定性排序？
- 知识库未命中或证据冲突时，如何设计拒答门禁（Abstention Gate）、置信度阈值与 Groundedness 幻觉控制机制？
- 增量索引流水线（文档变更监听、内容 Hash 去重、Chunk 级原子更新与过期向量清理）在企业知识库同步中如何保持低延迟一致？

## Agent 编排、工具调用与容错

- [AI 工程机试：设计并实现可中断、带护栏的 Tool-Calling Agent 循环](/coding/agent-tool-loop)
- Structured Outputs（受限解码 JSON Schema）与服务端/客户端 Zod 校验如何消除模型格式幻觉并处理 Schema 解析重试？
- Agent 工具集（Tool Registry）如何按只读、可逆写、不可逆副作用分级，并为写操作强制注入 `Idempotency-Key` 与参数边界护栏？
- 多模型路由（Model Routing）与健康感知降级（Health-Aware Fallback）如何依据任务复杂度、配额限流（429）与延迟在大小模型间动态切换？
- 长会话记忆与上下文压缩（Compaction / Summarization）如何保留关键决策约束与工具状态快照，避免长程任务跑偏或超窗截断？
- 单 Agent 循环、Supervisor 多 Agent 编排与确定性 Workflow 各自适合什么任务边界？为什么生产系统优先收敛自由度而非盲目 Multi-Agent？
- 长耗时 Agent 任务如何支持断点续跑与状态恢复（Checkpoint 持久化、异步 Webhook/Queue 唤醒与确定性回放调试）？

## Eval 评测、安全与成本治理

- 如何构建覆盖真实长尾分布的离线黄金评测集（Golden Dataset），并将其与确定性断言、LLM-as-a-Judge 接入 CI 回归评测门禁？
- 检索评测（Recall@K、MRR、NDCG）与生成评测（Faithfulness、Answer Relevance、Tool Call 准确率）如何分层归因定位瓶颈？
- 直接与间接 Prompt 注入（Indirect Prompt Injection）如何通过指令/数据边界隔离、最小权限沙箱与输出策略校验进行纵深防御？
- 面向企业合规模板的 PII 敏感信息脱敏（请求前实体掩码与回传还原）、租户数据零留存（Zero Data Retention）与工具执行零信任边界如何落地？
- 生产环境 AI 服务的核心延迟与成本指标（TTFT 首字延迟、TPOT、P95 端到端耗时、Token 吞吐与缓存命中率）如何监控与归因？
- 如何通过 Prompt Caching（前缀缓存结构设计）、语义缓存、上下文裁剪与大小模型分层路由系统性降低推理成本？
- AI Coding 研发工作流中，如何结合仓库规范文件（如 `AGENTS.md`）与确定性门禁（TypeScript、单测、审计、构建）约束 Agent 自主迭代闭环？
