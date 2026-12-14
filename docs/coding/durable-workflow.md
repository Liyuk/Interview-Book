---
title: 全栈/分布式机试：持久化工作流引擎与 Saga 补偿状态机
difficulty: advanced
section: Coding Challenges
---

# 全栈/分布式机试：持久化工作流引擎与 Saga 补偿状态机

<LabStatusBar slug="durable-workflow" />

## 机试题目背景（限时 45 分钟）

在现代全栈、支付对账与 Agent 长任务编排面试中，越来越多团队开始考察 **Durable Execution（持久化执行，代表架构如 Temporal / Cloudflare Workflows / Restate）**：一个跨越多个外部服务的长流程（如「扣款 -> 锁库存 -> 发运单」或「多步 AI 工具执行」），随时可能因为 Worker 进程重启（`SIGKILL`）、容器漂移或下游临时超时而中断。

本题要求用纯 TypeScript 实现一个**最小持久化工作流引擎与 Saga 补偿状态机（`runDurableWorkflow` + `DurableWorkflowContext`）**，满足以下 4 个核心工程要求：

1. **持久化 `StepStore` 账本**
   - 以 `(workflowId, stepKey)` 为复合键持久化每个步骤的 `inputHash`、`status`（`'succeeded' | 'failed' | 'compensated'`）、`output` 与 `attempts`；
   - 同步持久化工作流级别的状态机（`'running' | 'completed' | 'compensated' | 'failed'`）与已完成步骤顺序。
2. **确定性重放（Deterministic Replay）**
   - 当 Worker 崩溃并用同一个 `workflowId` 重新调度恢复时，已经处于 `'succeeded'` 状态的步骤**必须直接返回持久化缓存的 `output`，绝不允许重新执行带副作用的 Activity**（例如不能重复扣款）。
   - 若重放时检测到同一 `stepKey` 传入了不同的 `inputHash`（破坏确定性），应抛出 `NonDeterministicReplayError` 显式报错。
3. **步骤级幂等键与指数退避重试**
   - 引擎自动为每个步骤注入 `${workflowId}:${stepKey}` 格式的 `idempotencyKey`（透传给下游外部接口防重）；
   - 当 Activity 抛出瞬态异常时按指数退避重试（`baseDelayMs * 2 ** (attempt - 1)`）；若抛出 `PermanentStepError` 或耗尽重试次数则立即终止并进入补偿流程。
4. **严格逆序（LIFO）Saga 补偿状态机**
   - 若下游步骤永久失败，引擎按**已完成步骤的严格逆序（LIFO）**依次执行注册的 `compensate` 处理器；
   - 补偿执行本身同样具备幂等性（跳过已标记 `'compensated'` 的步骤），全部回滚成功后将工作流终态落盘为 `'compensated'`，若某步补偿也失败则标记 `'failed'` 便于人工介入。

---

## 状态流转与崩溃恢复拓扑

```text
runDurableWorkflow(workflowId, store, fn)
   │
   ├─► step('reserve-payment') ──► StepStore HIT ('succeeded')?
   │                                 ├─ YES (Replay) ──► return saved output + register compensate
   │                                 └─ NO             ──► run activity(idempotencyKey) + retry
   │                                                       └─► save StepRecord('succeeded')
   │
   ├─► [Worker Crash / SIGKILL] ──► workflow stays 'running' (NO Saga rollback)
   │      └─► Restart with same workflowId: step 1 replays from store, step 2 continues!
   │
   └─► step('issue-ticket') fails permanently after retries
          │
          ▼
     Reverse LIFO Saga Compensation:
       compensate('lock-seat') ──► save('compensated')
       compensate('debit-wallet') ──► save('compensated')
          └─► Workflow status = 'compensated'
```

<AnswerReveal title="查看 TypeScript 完整实现与崩溃恢复演示">

```ts
import assert from 'node:assert/strict'

export type StepStatus = 'succeeded' | 'failed' | 'compensated'
export type WorkflowStatus = 'running' | 'completed' | 'compensated' | 'failed'

export interface StepRecord<TOutput = unknown> {
  workflowId: string
  stepKey: string
  inputHash: string
  status: StepStatus
  output?: TOutput
  error?: string
  attempts: number
  updatedAt: string
}

export interface WorkflowRecord {
  workflowId: string
  status: WorkflowStatus
  completedOrder: string[]
  error?: string
  updatedAt: string
}

export interface StepStore {
  getWorkflow(workflowId: string): Promise<WorkflowRecord | undefined>
  saveWorkflow(record: WorkflowRecord): Promise<void>
  getStep(workflowId: string, stepKey: string): Promise<StepRecord | undefined>
  saveStep(record: StepRecord): Promise<void>
}

export class InMemoryStepStore implements StepStore {
  private readonly workflows = new Map<string, WorkflowRecord>()
  private readonly steps = new Map<string, StepRecord>()

  private key(workflowId: string, stepKey: string): string {
    return `${workflowId}::${stepKey}`
  }

  async getWorkflow(workflowId: string): Promise<WorkflowRecord | undefined> {
    const wf = this.workflows.get(workflowId)
    return wf ? { ...wf, completedOrder: [...wf.completedOrder] } : undefined
  }

  async saveWorkflow(record: WorkflowRecord): Promise<void> {
    this.workflows.set(record.workflowId, {
      ...record,
      completedOrder: [...record.completedOrder],
    })
  }

  async getStep(workflowId: string, stepKey: string): Promise<StepRecord | undefined> {
    const step = this.steps.get(this.key(workflowId, stepKey))
    return step ? { ...step } : undefined
  }

  async saveStep(record: StepRecord): Promise<void> {
    this.steps.set(this.key(record.workflowId, record.stepKey), { ...record })
  }
}

export interface ActivityContext {
  workflowId: string
  stepKey: string
  idempotencyKey: string
  attempt: number
}

export interface StepOptions<TInput, TOutput> {
  maxAttempts?: number
  baseDelayMs?: number
  isRetryable?: (error: unknown) => boolean
  compensate?: (input: TInput, output: TOutput, ctx: ActivityContext) => Promise<void>
}

export interface WorkflowRunResult<TResult> {
  workflowId: string
  status: WorkflowStatus
  result?: TResult
  error?: string
  compensatedSteps: string[]
}

export class NonDeterministicReplayError extends Error {
  constructor(stepKey: string) {
    super(`Non-deterministic input detected during replay for step "${stepKey}"`)
    this.name = 'NonDeterministicReplayError'
  }
}

export class PermanentStepError extends Error {
  constructor(message: string) {
    super(message)
    this.name = 'PermanentStepError'
  }
}

function stableHash(value: unknown): string {
  return JSON.stringify(value) ?? 'undefined'
}

function defaultSleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

interface RegisteredCompensation {
  stepKey: string
  run: () => Promise<void>
}

export class DurableWorkflowContext {
  private readonly compensations: RegisteredCompensation[] = []
  private readonly completedOrder: string[]

  constructor(
    public readonly workflowId: string,
    private readonly store: StepStore,
    private readonly sleep: (ms: number) => Promise<void>,
    initialCompletedOrder: string[] = [],
  ) {
    this.completedOrder = [...initialCompletedOrder]
  }

  async step<TInput, TOutput>(
    stepKey: string,
    input: TInput,
    activity: (input: TInput, ctx: ActivityContext) => Promise<TOutput>,
    options: StepOptions<TInput, TOutput> = {},
  ): Promise<TOutput> {
    const inputHash = stableHash(input)
    const idempotencyKey = `${this.workflowId}:${stepKey}`
    const existing = await this.store.getStep(this.workflowId, stepKey)

    // 1. 确定性重放（Deterministic Replay）：已成功步骤直接返回持久化输出，绝不重复执行副作用
    if (existing && existing.status === 'succeeded') {
      if (existing.inputHash !== inputHash) {
        throw new NonDeterministicReplayError(stepKey)
      }
      const output = existing.output as TOutput
      if (options.compensate) {
        const compensateFn = options.compensate
        this.compensations.push({
          stepKey,
          run: () =>
            compensateFn(input, output, {
              workflowId: this.workflowId,
              stepKey,
              idempotencyKey: `${idempotencyKey}:compensate`,
              attempt: 1,
            }),
        })
      }
      return output
    }

    const maxAttempts = options.maxAttempts ?? 3
    const baseDelayMs = options.baseDelayMs ?? 10
    const isRetryable =
      options.isRetryable ?? ((err) => !(err instanceof PermanentStepError))

    let lastError: unknown
    for (let attempt = 1; attempt <= maxAttempts; attempt++) {
      try {
        const output = await activity(input, {
          workflowId: this.workflowId,
          stepKey,
          idempotencyKey,
          attempt,
        })

        await this.store.saveStep({
          workflowId: this.workflowId,
          stepKey,
          inputHash,
          status: 'succeeded',
          output,
          attempts: attempt,
          updatedAt: new Date().toISOString(),
        })

        if (!this.completedOrder.includes(stepKey)) {
          this.completedOrder.push(stepKey)
        }
        await this.store.saveWorkflow({
          workflowId: this.workflowId,
          status: 'running',
          completedOrder: this.completedOrder,
          updatedAt: new Date().toISOString(),
        })

        if (options.compensate) {
          const compensateFn = options.compensate
          this.compensations.push({
            stepKey,
            run: () =>
              compensateFn(input, output, {
                workflowId: this.workflowId,
                stepKey,
                idempotencyKey: `${idempotencyKey}:compensate`,
                attempt: 1,
              }),
          })
        }

        return output
      } catch (error) {
        lastError = error
        if (attempt === maxAttempts || !isRetryable(error)) {
          await this.store.saveStep({
            workflowId: this.workflowId,
            stepKey,
            inputHash,
            status: 'failed',
            error: error instanceof Error ? error.message : String(error),
            attempts: attempt,
            updatedAt: new Date().toISOString(),
          })
          throw error
        }

        const backoffMs = baseDelayMs * 2 ** (attempt - 1)
        await this.sleep(backoffMs)
      }
    }

    throw lastError
  }

  /**
   * 严格逆序（LIFO）执行 Saga 补偿，并在 StepStore 内校验幂等状态
   */
  async compensateAll(): Promise<{ compensatedSteps: string[]; compensationError?: string }> {
    const compensatedSteps: string[] = []
    for (let i = this.compensations.length - 1; i >= 0; i--) {
      const entry = this.compensations[i]
      const current = await this.store.getStep(this.workflowId, entry.stepKey)
      if (!current || current.status === 'compensated') {
        continue
      }

      try {
        await entry.run()
        await this.store.saveStep({
          ...current,
          status: 'compensated',
          updatedAt: new Date().toISOString(),
        })
        compensatedSteps.push(entry.stepKey)
      } catch (err) {
        return {
          compensatedSteps,
          compensationError: err instanceof Error ? err.message : String(err),
        }
      }
    }
    return { compensatedSteps }
  }
}

export async function runDurableWorkflow<TResult>(
  workflowId: string,
  store: StepStore,
  definition: (ctx: DurableWorkflowContext) => Promise<TResult>,
  options: {
    sleep?: (ms: number) => Promise<void>
    /** 模拟进程崩溃：若为 true，抛出的错误视为非业务终止崩溃，保留现场供下次恢复重放 */
    isCrashError?: (error: unknown) => boolean
  } = {},
): Promise<WorkflowRunResult<TResult>> {
  const existingWf = await store.getWorkflow(workflowId)
  if (existingWf?.status === 'completed' || existingWf?.status === 'compensated') {
    return {
      workflowId,
      status: existingWf.status,
      error: existingWf.error,
      compensatedSteps: [],
    }
  }

  const sleep = options.sleep ?? defaultSleep
  const ctx = new DurableWorkflowContext(
    workflowId,
    store,
    sleep,
    existingWf?.completedOrder ?? [],
  )

  await store.saveWorkflow({
    workflowId,
    status: 'running',
    completedOrder: existingWf?.completedOrder ?? [],
    updatedAt: new Date().toISOString(),
  })

  try {
    const result = await definition(ctx)
    const latestWf = await store.getWorkflow(workflowId)
    await store.saveWorkflow({
      workflowId,
      status: 'completed',
      completedOrder: latestWf?.completedOrder ?? [],
      updatedAt: new Date().toISOString(),
    })
    return {
      workflowId,
      status: 'completed',
      result,
      compensatedSteps: [],
    }
  } catch (error) {
    // 若为进程崩溃或重放异常，保持 running 态不触发 Saga 回滚，等待重启后断点重放
    if (options.isCrashError?.(error)) {
      throw error
    }

    const reason = error instanceof Error ? error.message : String(error)
    const { compensatedSteps, compensationError } = await ctx.compensateAll()
    const finalStatus: WorkflowStatus = compensationError ? 'failed' : 'compensated'
    const latestWf = await store.getWorkflow(workflowId)

    await store.saveWorkflow({
      workflowId,
      status: finalStatus,
      completedOrder: latestWf?.completedOrder ?? [],
      error: compensationError
        ? `${reason}; compensation failed: ${compensationError}`
        : reason,
      updatedAt: new Date().toISOString(),
    })

    return {
      workflowId,
      status: finalStatus,
      error: compensationError ?? reason,
      compensatedSteps,
    }
  }
}

// --- 崩溃恢复重放 + 逆序 Saga 补偿演示 ---
class SimulatedProcessCrash extends Error {}

async function runDemo(): Promise<void> {
  const store = new InMemoryStepStore()
  const executionCounts = new Map<string, number>()
  const bump = (key: string) => executionCounts.set(key, (executionCounts.get(key) ?? 0) + 1)

  let shouldCrashBeforeStep3 = true

  const orderWorkflow = async (ctx: DurableWorkflowContext) => {
    const payment = await ctx.step(
      'reserve-payment',
      { orderId: 'ord_101', amount: 199 },
      async (input, actCtx) => {
        bump('reserve-payment')
        return { holdId: `hold_${input.orderId}`, key: actCtx.idempotencyKey }
      },
      {
        compensate: async () => {
          bump('compensate-payment')
        },
      },
    )

    const inventory = await ctx.step(
      'reserve-inventory',
      { sku: 'gpu-box', qty: 1 },
      async (_input, actCtx) => {
        bump('reserve-inventory')
        return { lockId: 'inv_99', key: actCtx.idempotencyKey }
      },
      {
        compensate: async () => {
          bump('compensate-inventory')
        },
      },
    )

    if (shouldCrashBeforeStep3) {
      shouldCrashBeforeStep3 = false
      throw new SimulatedProcessCrash('Worker SIGKILL during step 3')
    }

    const shipment = await ctx.step(
      'dispatch-shipment',
      { holdId: payment.holdId, lockId: inventory.lockId },
      async (_input, actCtx) => {
        bump('dispatch-shipment')
        if (actCtx.attempt === 1) {
          throw new Error('Transient carrier 503')
        }
        return { trackingNo: 'trk_2026' }
      },
      { maxAttempts: 2, baseDelayMs: 1 },
    )

    return shipment
  }

  // 1. 首次运行并在 step 3 前崩溃
  await assert.rejects(
    () =>
      runDurableWorkflow('wf-crash-1', store, orderWorkflow, {
        sleep: async () => {},
        isCrashError: (e) => e instanceof SimulatedProcessCrash,
      }),
    SimulatedProcessCrash,
  )

  // 2. 同 workflowId 恢复重放：前两步命中 Checkpoint，绝不重复扣款或锁库存
  const recovered = await runDurableWorkflow('wf-crash-1', store, orderWorkflow, {
    sleep: async () => {},
    isCrashError: (e) => e instanceof SimulatedProcessCrash,
  })
  assert.equal(recovered.status, 'completed')
  assert.equal(executionCounts.get('reserve-payment'), 1)
  assert.equal(executionCounts.get('reserve-inventory'), 1)
  assert.equal(executionCounts.get('dispatch-shipment'), 2) // 首次 503，重试第 2 次成功

  // 3. 逆序 Saga 补偿演示：step 3 永久失败，严格按 LIFO 顺序补偿 step 2 -> step 1
  const compensationOrder: string[] = []
  const failingWorkflow = async (ctx: DurableWorkflowContext) => {
    await ctx.step(
      'debit-wallet',
      { userId: 'u_1', cents: 5000 },
      async () => ({ txId: 'tx_1' }),
      {
        compensate: async () => {
          compensationOrder.push('debit-wallet')
        },
      },
    )
    await ctx.step(
      'lock-seat',
      { seat: 'A12' },
      async () => ({ lock: 'l_1' }),
      {
        compensate: async () => {
          compensationOrder.push('lock-seat')
        },
      },
    )
    await ctx.step(
      'issue-ticket',
      { seat: 'A12' },
      async () => {
        throw new PermanentStepError('Airline inventory exhausted')
      },
      { maxAttempts: 3, baseDelayMs: 1 },
    )
  }

  const sagaResult = await runDurableWorkflow('wf-saga-fail', store, failingWorkflow, {
    sleep: async () => {},
  })
  assert.equal(sagaResult.status, 'compensated')
  assert.deepEqual(compensationOrder, ['lock-seat', 'debit-wallet'])
  assert.deepEqual(sagaResult.compensatedSteps, ['lock-seat', 'debit-wallet'])

  // 4. 对已补偿工作流幂等重入，不应重复触发补偿
  const replayedSaga = await runDurableWorkflow('wf-saga-fail', store, failingWorkflow, {
    sleep: async () => {},
  })
  assert.equal(replayedSaga.status, 'compensated')
  assert.deepEqual(compensationOrder, ['lock-seat', 'debit-wallet'])

  console.log('Durable workflow demo passed:', {
    recoveredStatus: recovered.status,
    compensatedOrder: sagaResult.compensatedSteps,
  })
}

runDemo().catch((err) => {
  console.error(err)
  process.exitCode = 1
})
```

### 崩溃恢复与一致性自检清单

1. **为什么重放路径也要重新注册 `compensate` 回调**：进程崩溃后内存中的 `compensations` 数组会清空；如果在重放 `'succeeded'` 步骤时忘了重新压入补偿回调，那么第 3 步失败时将漏掉第 1、2 步的回滚。
2. **工作流代码为什么要保持确定性**：重放时不能直接依赖会每次变化的 `Math.random()` 或 `Date.now()` 作为后续步骤的输入参数；所有非确定性值都应包裹进 `ctx.step()` 持久化后再参与下游分支。
3. **步骤内外部调用的“两段提交”盲区**：若 Activity 成功扣款后、在 `store.saveStep()` 写入前进程瞬间断电，重放时 Activity 会再次被调用——因此必须同时把 `${workflowId}:${stepKey}` 作为 `Idempotency-Key` 传给下游支付/物流网关，构成双重保险。
4. **Saga 补偿失败的兜底**：补偿动作本身必须是幂等且可重试的；若补偿依然失败，工作流必须停留在 `'failed'`（而非伪装成 `'compensated'`），触发告警并交给对账任务或人工控制台重试。

</AnswerReveal>

## 面试加分项（追问准备）

- **在 PostgreSQL / Cloudflare Durable Objects 中如何落地 `StepStore`**：使用 `PRIMARY KEY (workflow_id, step_key)` 持久化行记录，并在重放恢复时用 `SELECT ... FOR UPDATE` 或单线程 Actor 租约（Lease）保证同一时间只有一个 Worker 推进同一个 `workflowId`。
- **与 Webhook 幂等处理器的关系**：入站请求的接收与排队防重见[幂等 Webhook 处理器与限流器](/coding/webhook-idempotency)，而多步异步编排与跨服务失败回滚则交由本持久化工作流状态机接管。
