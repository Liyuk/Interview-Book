---
title: AI 工程机试：可中断 Tool-Calling Agent 循环
difficulty: advanced
section: Coding Challenges
---

# AI 工程机试：可中断 Tool-Calling Agent 循环

<LabStatusBar slug="agent-tool-loop" />

## 机试题目背景（限时 45 分钟）

在现代 AI 应用与 FDE 工程面试中，仅仅写出 `while (true)` 调用模型并执行工具已经远远不够。生产环境中一次失控的 Agent 循环可能带来**无限重试死循环、Token 账单爆炸、未经审批执行删除/转账操作，以及用户取消后后台仍在烧钱**等严重事故。

本题要求实现一个**生产级可中断 Tool-Calling Agent 执行循环（`runAgentLoop`）**，满足以下四大核心约束：

1. **双层取消与超时控制（Cancellation & Per-Step Timeout）**
   - 支持外部传入 `AbortSignal`（用户点击“停止生成”、HTTP 连接断开），随时中断正在等待的模型请求、退避等待或工具执行。
   - 每一轮模型调用（LLM Step）与工具执行均带有独立的单步超时（借助 `AbortSignal.any` + `AbortSignal.timeout` 组合），区分“外部取消”与“单步超时”。
2. **步数与 Token 预算护栏（Turn & Token Budget Guardrails）**
   - 强制限制 `maxSteps` 与 `maxTotalTokens`；任一预算耗尽时安全终止循环，并返回可解释的终止原因（`stopReason: 'max_steps' | 'token_budget_exceeded'`）。
3. **工具参数校验与副作用分级审批（Validation & Human-in-the-Loop）**
   - 每个工具声明自己的 `sideEffect: 'read' | 'mutating'` 与参数校验函数 `validateArgs`。
   - 参数校验失败时，不能直接崩溃整个 Agent，而是将结构化错误作为 `tool` 消息喂回模型让其自我修正；
   - 对于 `mutating` 工具，执行前必须挂起并触发 `requestApproval(toolCall, signal)` 回调；若审批被拒绝，将拒绝理由结构化回传给模型继续决策或收口。
4. **瞬态异常退避重试与结构化 Trace（Transient Retry & Observability）**
   - 针对 `429` / `5xx` / 瞬态超时实施带随机抖动的指数退避重试，同时严格监听 `signal` 避免在取消后继续重试。
   - 输出每一步的结构化追踪记录（`AgentTraceStep`：耗时、Token 消耗、工具调用、审批结果、重试次数）。

---

## 状态流转与安全护栏拆解

```text
User Prompt
   │
   ▼
┌──► [Guardrail Check: signal.aborted? / step >= maxSteps? / tokens >= maxTotalTokens?]
│         │ (pass)
│         ▼
│    Call LLM (with step timeout + transient exponential backoff retry)
│         │
│         ├─► stopReason === 'final_answer' ──► Return final text + trace
│         │
│         └─► toolCalls[]
│               ├─ validateArgs() fail ──────► Append tool error message
│               ├─ sideEffect === 'mutating' ─► await requestApproval()
│               │     ├─ denied ─────────────► Append denial message (no execution)
│               │     └─ approved ───────────► Execute tool(args, signal)
│               └─ sideEffect === 'read' ────► Execute tool(args, signal)
│                     │
└─────────────────────┴── Append tool result to messages & loop
```

<AnswerReveal title="查看 TypeScript 实现与安全护栏清单">

```ts
import assert from 'node:assert/strict'

export type ToolSideEffect = 'read' | 'mutating'

export interface ToolDefinition<TArgs = Record<string, unknown>, TResult = unknown> {
  name: string
  description: string
  sideEffect: ToolSideEffect
  timeoutMs?: number
  validateArgs: (raw: unknown) => { ok: true; value: TArgs } | { ok: false; error: string }
  execute: (args: TArgs, signal: AbortSignal) => Promise<TResult>
}

export interface ToolCallRequest {
  id: string
  name: string
  arguments: unknown
}

export type ChatMessage =
  | { role: 'system' | 'user' | 'assistant'; content: string; toolCalls?: ToolCallRequest[] }
  | { role: 'tool'; toolCallId: string; name: string; content: string; isError?: boolean }

export interface ModelStepResponse {
  content: string
  toolCalls?: ToolCallRequest[]
  usage: {
    promptTokens: number
    completionTokens: number
  }
}

export interface AgentTraceStep {
  step: number
  durationMs: number
  retries: number
  usage: { promptTokens: number; completionTokens: number; cumulativeTokens: number }
  toolEvents: Array<{
    toolCallId: string
    name: string
    sideEffect?: ToolSideEffect
    status: 'executed' | 'validation_error' | 'unknown_tool' | 'approval_denied' | 'execution_error'
    durationMs: number
  }>
}

export type AgentStopReason =
  | 'completed'
  | 'aborted'
  | 'max_steps'
  | 'token_budget_exceeded'

export interface AgentRunResult {
  stopReason: AgentStopReason
  finalContent: string
  messages: ChatMessage[]
  totalTokens: number
  trace: AgentTraceStep[]
}

export interface AgentLoopConfig {
  model: (messages: ChatMessage[], signal: AbortSignal) => Promise<ModelStepResponse>
  tools: ToolDefinition<any, any>[]
  requestApproval?: (
    call: ToolCallRequest,
    signal: AbortSignal,
  ) => Promise<{ approved: boolean; reason?: string }>
  signal?: AbortSignal
  maxSteps?: number
  maxTotalTokens?: number
  stepTimeoutMs?: number
  maxRetries?: number
  baseRetryDelayMs?: number
}

export class TransientModelError extends Error {
  constructor(
    message: string,
    public readonly statusCode?: number,
  ) {
    super(message)
    this.name = 'TransientModelError'
  }
}

function isAbortError(err: unknown): boolean {
  return err instanceof DOMException && (err.name === 'AbortError' || err.name === 'TimeoutError')
}

function isTransientError(err: unknown): boolean {
  if (err instanceof TransientModelError) return true
  if (err instanceof DOMException && err.name === 'TimeoutError') return true
  return false
}

function sleepWithAbort(ms: number, signal?: AbortSignal): Promise<void> {
  if (signal?.aborted) {
    return Promise.reject(signal.reason ?? new DOMException('Aborted', 'AbortError'))
  }
  return new Promise((resolve, reject) => {
    const onAbort = () => {
      clearTimeout(timer)
      reject(signal?.reason ?? new DOMException('Aborted', 'AbortError'))
    }
    const timer = setTimeout(() => {
      signal?.removeEventListener('abort', onAbort)
      resolve()
    }, ms)
    signal?.addEventListener('abort', onAbort, { once: true })
  })
}

function combineSignals(parent: AbortSignal | undefined, timeoutMs: number): AbortSignal {
  const timeoutSignal = AbortSignal.timeout(timeoutMs)
  return parent ? AbortSignal.any([parent, timeoutSignal]) : timeoutSignal
}

async function callModelWithRetry(
  model: AgentLoopConfig['model'],
  messages: ChatMessage[],
  opts: {
    parentSignal?: AbortSignal
    stepTimeoutMs: number
    maxRetries: number
    baseRetryDelayMs: number
  },
): Promise<{ response: ModelStepResponse; retries: number }> {
  let retries = 0

  for (let attempt = 0; attempt <= opts.maxRetries; attempt++) {
    if (opts.parentSignal?.aborted) {
      throw opts.parentSignal.reason ?? new DOMException('Aborted', 'AbortError')
    }

    const stepSignal = combineSignals(opts.parentSignal, opts.stepTimeoutMs)
    try {
      const response = await model(messages, stepSignal)
      return { response, retries }
    } catch (error) {
      // 外部主动取消绝不重试
      if (opts.parentSignal?.aborted) {
        throw error
      }
      if (attempt === opts.maxRetries || !isTransientError(error)) {
        throw error
      }
      retries += 1
      const cap = Math.min(8000, opts.baseRetryDelayMs * 2 ** attempt)
      const delayMs = Math.floor(Math.random() * cap)
      await sleepWithAbort(delayMs, opts.parentSignal)
    }
  }

  throw new Error('Unreachable retry state')
}

export async function runAgentLoop(
  initialMessages: ChatMessage[],
  config: AgentLoopConfig,
): Promise<AgentRunResult> {
  const maxSteps = config.maxSteps ?? 8
  const maxTotalTokens = config.maxTotalTokens ?? 32_000
  const stepTimeoutMs = config.stepTimeoutMs ?? 15_000
  const maxRetries = config.maxRetries ?? 2
  const baseRetryDelayMs = config.baseRetryDelayMs ?? 300

  const toolMap = new Map<string, ToolDefinition<any, any>>(
    config.tools.map((t) => [t.name, t]),
  )
  const messages: ChatMessage[] = [...initialMessages]
  const trace: AgentTraceStep[] = []
  let totalTokens = 0
  let lastAssistantContent = ''

  for (let step = 1; step <= maxSteps; step++) {
    if (config.signal?.aborted) {
      return {
        stopReason: 'aborted',
        finalContent: lastAssistantContent,
        messages,
        totalTokens,
        trace,
      }
    }

    if (totalTokens >= maxTotalTokens) {
      return {
        stopReason: 'token_budget_exceeded',
        finalContent: lastAssistantContent,
        messages,
        totalTokens,
        trace,
      }
    }

    const stepStartedAt = Date.now()
    let modelOutput: ModelStepResponse
    let retries: number

    try {
      const res = await callModelWithRetry(config.model, messages, {
        parentSignal: config.signal,
        stepTimeoutMs,
        maxRetries,
        baseRetryDelayMs,
      })
      modelOutput = res.response
      retries = res.retries
    } catch (error) {
      if (config.signal?.aborted || isAbortError(error)) {
        return {
          stopReason: 'aborted',
          finalContent: lastAssistantContent,
          messages,
          totalTokens,
          trace,
        }
      }
      throw error
    }

    const stepTokens = modelOutput.usage.promptTokens + modelOutput.usage.completionTokens
    totalTokens += stepTokens
    lastAssistantContent = modelOutput.content

    messages.push({
      role: 'assistant',
      content: modelOutput.content,
      toolCalls: modelOutput.toolCalls,
    })

    const toolCalls = modelOutput.toolCalls ?? []
    const toolEvents: AgentTraceStep['toolEvents'] = []

    if (toolCalls.length === 0) {
      trace.push({
        step,
        durationMs: Date.now() - stepStartedAt,
        retries,
        usage: { ...modelOutput.usage, cumulativeTokens: totalTokens },
        toolEvents,
      })
      return {
        stopReason: 'completed',
        finalContent: modelOutput.content,
        messages,
        totalTokens,
        trace,
      }
    }

    for (const call of toolCalls) {
      if (config.signal?.aborted) {
        trace.push({
          step,
          durationMs: Date.now() - stepStartedAt,
          retries,
          usage: { ...modelOutput.usage, cumulativeTokens: totalTokens },
          toolEvents,
        })
        return {
          stopReason: 'aborted',
          finalContent: lastAssistantContent,
          messages,
          totalTokens,
          trace,
        }
      }

      const toolStartedAt = Date.now()
      const tool = toolMap.get(call.name)

      if (!tool) {
        messages.push({
          role: 'tool',
          toolCallId: call.id,
          name: call.name,
          isError: true,
          content: JSON.stringify({ error: `Unknown tool: ${call.name}` }),
        })
        toolEvents.push({
          toolCallId: call.id,
          name: call.name,
          status: 'unknown_tool',
          durationMs: Date.now() - toolStartedAt,
        })
        continue
      }

      const validation = tool.validateArgs(call.arguments)
      if (!validation.ok) {
        messages.push({
          role: 'tool',
          toolCallId: call.id,
          name: call.name,
          isError: true,
          content: JSON.stringify({ error: `Invalid arguments: ${validation.error}` }),
        })
        toolEvents.push({
          toolCallId: call.id,
          name: call.name,
          sideEffect: tool.sideEffect,
          status: 'validation_error',
          durationMs: Date.now() - toolStartedAt,
        })
        continue
      }

      // 关键安全门禁：任何 mutating 工具必须经过显式人工/策略审批
      if (tool.sideEffect === 'mutating') {
        const decision = config.requestApproval
          ? await config.requestApproval(call, config.signal ?? new AbortController().signal)
          : { approved: false, reason: 'No approval handler configured for mutating tool' }

        if (!decision.approved) {
          messages.push({
            role: 'tool',
            toolCallId: call.id,
            name: call.name,
            isError: true,
            content: JSON.stringify({
              error: 'Action rejected by approval gate',
              reason: decision.reason ?? 'User denied execution',
            }),
          })
          toolEvents.push({
            toolCallId: call.id,
            name: call.name,
            sideEffect: tool.sideEffect,
            status: 'approval_denied',
            durationMs: Date.now() - toolStartedAt,
          })
          continue
        }
      }

      const toolSignal = combineSignals(config.signal, tool.timeoutMs ?? stepTimeoutMs)
      try {
        const result = await tool.execute(validation.value, toolSignal)
        messages.push({
          role: 'tool',
          toolCallId: call.id,
          name: call.name,
          content: typeof result === 'string' ? result : JSON.stringify(result),
        })
        toolEvents.push({
          toolCallId: call.id,
          name: call.name,
          sideEffect: tool.sideEffect,
          status: 'executed',
          durationMs: Date.now() - toolStartedAt,
        })
      } catch (error) {
        if (config.signal?.aborted) {
          trace.push({
            step,
            durationMs: Date.now() - stepStartedAt,
            retries,
            usage: { ...modelOutput.usage, cumulativeTokens: totalTokens },
            toolEvents,
          })
          return {
            stopReason: 'aborted',
            finalContent: lastAssistantContent,
            messages,
            totalTokens,
            trace,
          }
        }
        const msg = error instanceof Error ? error.message : 'Tool execution failed'
        messages.push({
          role: 'tool',
          toolCallId: call.id,
          name: call.name,
          isError: true,
          content: JSON.stringify({ error: msg }),
        })
        toolEvents.push({
          toolCallId: call.id,
          name: call.name,
          sideEffect: tool.sideEffect,
          status: 'execution_error',
          durationMs: Date.now() - toolStartedAt,
        })
      }
    }

    trace.push({
      step,
      durationMs: Date.now() - stepStartedAt,
      retries,
      usage: { ...modelOutput.usage, cumulativeTokens: totalTokens },
      toolEvents,
    })

    if (totalTokens >= maxTotalTokens) {
      return {
        stopReason: 'token_budget_exceeded',
        finalContent: lastAssistantContent,
        messages,
        totalTokens,
        trace,
      }
    }
  }

  return {
    stopReason: 'max_steps',
    finalContent: lastAssistantContent,
    messages,
    totalTokens,
    trace,
  }
}

async function runSelfTests() {
  const readTool: ToolDefinition<{ query: string }, string> = {
    name: 'lookup_order',
    description: 'Read order details',
    sideEffect: 'read',
    validateArgs: (raw) => {
      if (typeof raw === 'object' && raw !== null && typeof (raw as { query?: unknown }).query === 'string') {
        return { ok: true, value: { query: (raw as { query: string }).query } }
      }
      return { ok: false, error: 'query must be string' }
    },
    execute: async (args) => `order:${args.query}=paid`,
  }

  let deletedCount = 0
  const deleteTool: ToolDefinition<{ id: string }, string> = {
    name: 'delete_order',
    description: 'Delete an order permanently',
    sideEffect: 'mutating',
    validateArgs: (raw) => {
      if (typeof raw === 'object' && raw !== null && typeof (raw as { id?: unknown }).id === 'string') {
        return { ok: true, value: { id: (raw as { id: string }).id } }
      }
      return { ok: false, error: 'id must be string' }
    },
    execute: async (args) => {
      deletedCount += 1
      return `deleted:${args.id}`
    },
  }

  // 1. 只读工具放行 + 未配审批器时 mutating 默认拒绝（Fail-Closed）
  let turn = 0
  const failClosedRes = await runAgentLoop([{ role: 'user', content: 'Check and delete order 42' }], {
    tools: [readTool, deleteTool],
    model: async () => {
      turn += 1
      if (turn === 1) {
        return {
          content: '',
          usage: { promptTokens: 10, completionTokens: 5 },
          toolCalls: [
            { id: 'c1', name: 'lookup_order', arguments: { query: '42' } },
            { id: 'c2', name: 'delete_order', arguments: { id: '42' } },
          ],
        }
      }
      return { content: 'Read succeeded; deletion blocked.', usage: { promptTokens: 10, completionTokens: 5 } }
    },
  })
  assert.equal(failClosedRes.stopReason, 'completed')
  assert.equal(deletedCount, 0)
  assert.equal(failClosedRes.trace[0].toolEvents[0].status, 'executed')
  assert.equal(failClosedRes.trace[0].toolEvents[1].status, 'approval_denied')

  // 2. 审批放行可执行 mutating 工具 + maxSteps 保护
  let approvedTurn = 0
  const approvedRes = await runAgentLoop([{ role: 'user', content: 'Delete 42' }], {
    tools: [deleteTool],
    requestApproval: async () => ({ approved: true }),
    model: async () => {
      approvedTurn += 1
      if (approvedTurn === 1) {
        return {
          content: '',
          usage: { promptTokens: 5, completionTokens: 5 },
          toolCalls: [{ id: 'c3', name: 'delete_order', arguments: { id: '42' } }],
        }
      }
      return { content: 'Deleted 42', usage: { promptTokens: 5, completionTokens: 5 } }
    },
  })
  assert.equal(approvedRes.stopReason, 'completed')
  assert.equal(deletedCount, 1)

  // 3. AbortSignal 取消与 maxSteps 护栏
  const ac = new AbortController()
  ac.abort()
  const abortedRes = await runAgentLoop([{ role: 'user', content: 'hi' }], {
    tools: [],
    signal: ac.signal,
    model: async () => ({ content: 'never', usage: { promptTokens: 1, completionTokens: 1 } }),
  })
  assert.equal(abortedRes.stopReason, 'aborted')

  const maxStepRes = await runAgentLoop([{ role: 'user', content: 'loop' }], {
    tools: [readTool],
    maxSteps: 1,
    model: async () => ({
      content: 'calling',
      usage: { promptTokens: 1, completionTokens: 1 },
      toolCalls: [{ id: 'c4', name: 'lookup_order', arguments: { query: '1' } }],
    }),
  })
  assert.equal(maxStepRes.stopReason, 'max_steps')

  console.log('[agent-tool-loop] All assertions passed.')
}

await runSelfTests()
```

### 安全护栏自检清单（Safety Guardrails Checklist）

1. **外部取消优先于单步超时**：使用 `AbortSignal.any([parentSignal, AbortSignal.timeout(ms)])` 合并信号，确保用户点“停止”后不会误触发 `TimeoutError` 重试。
2. **默认拒绝（Fail-Closed）写操作**：未配置 `requestApproval` 时，所有 `mutating` 工具必须默认拒绝，而不是降级为自动放行。
3. **非破坏性参数错误回传**：模型输出格式微瑕（如缺少必填字段、枚举越界）时，把可读错误回传到 `role: 'tool'` 消息中，给模型自纠机会，而不是直接抛出 `500` 丢弃整个会话。
4. **单轮工具串行 vs 并发权衡**：只读（`read`）工具可按需有限并发加速，但涉及状态依赖或人工审批的 `mutating` 工具应保持确定性顺序执行，避免同时弹出多个阻塞确认框或产生写冲突。
5. **上下文防膨胀**：生产级工具返回值超过阈值（如 `8KB`）时应先截断/摘要并附带游标提示，避免单次文件读取直接撑爆 `maxTotalTokens`。

</AnswerReveal>

## 面试加分项（追问准备）

- **流式前端如何与该循环配合**：将每轮的 `assistant` 文本增量与 `toolEvents` 状态变化（`pending` -> `awaiting_confirmation` -> `running` -> `completed`）通过 SSE 事件实时推送至客户端，参见[流式 AI 对话与 Agent Tool-Calling 前端架构](/system-design/#streaming-agent-ui)。
- **工具幂等性**：若 `mutating` 工具内部发起外部 API 写请求，还应像 [幂等 Webhook 处理器](/coding/webhook-idempotency) 一样为每次调用绑定唯一的 `toolCallId` 作为 `Idempotency-Key`，防止工具超时重试引发重复扣费或重复建单。
