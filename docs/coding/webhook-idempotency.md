---
title: 全栈/FDE 机试：幂等 Webhook 处理器与限流器
difficulty: advanced
section: Coding Challenges
---

# 全栈/FDE 机试：幂等 Webhook 处理器与限流器

<LabStatusBar slug="webhook-idempotency" />

## 机试题目背景（限时 45 分钟）

在全栈与 FDE（Forward Deployed Engineer）面试中，面试官经常考察**外部集成边界的安全性、状态一致性与抗突发流量能力**。本题要求在不引入第三方库的前提下（仅使用 Node.js 内置 `node:crypto`），实现一个可落地的**入站 Webhook 处理器（Inbound Webhook Processor）**，串联以下三大核心机制：

1. **HMAC-SHA256 验签与抗重放窗口（Signature & Replay Protection）**
   - 从请求头读取签名（格式如 `t=<unix_sec>,v1=<hex_hmac>`）与原始请求体 `rawBody`（Buffer 或原始 UTF-8 字符串，禁止用 `JSON.stringify(parsed)` 反序列化后重算）。
   - 使用 `crypto.timingSafeEqual` 进行**常量时间比对**，防止计时侧信道攻击；比对前先校验签名编码与 Buffer 长度，避免异常抛错泄露信息。
   - 校验时间戳容忍窗口（例如 `±300s` / 5 分钟），同时拦截过期的历史重放请求与超前太多的异常未来时间戳。
2. **基于 `Idempotency-Key` 的幂等状态机（Idempotency State Machine）**
   - 维护三条核心状态迁移：`processing` -> `succeeded` | `failed`。
   - **并发重复投递**：若相同租户与 `Idempotency-Key` 正在 `processing`，返回 `409 Conflict`（或配置为合并等待同一执行期 Promise），禁止业务 Handler 被并发执行两次。
   - **已完成重放**：若状态为 `succeeded`，直接重放上次缓存的状态码与响应体，同时校验本次 `payloadHash` 是否与首次一致（同一 Key 换了不同 Body 应返回 `422 Unprocessable Entity` 告警）。
   - **失败安全重试**：若首次处理失败（`failed`）或状态记录已过 TTL，允许后续投递重新进入 `processing` 执行。
3. **按租户隔离的令牌桶限流器（Per-Tenant Token Bucket Rate Limiter）**
   - 每个 `tenantId` 拥有独立桶容量（`capacity`）与填充速率（`refillRatePerSec`），基于单调时钟惰性补充令牌（Lazy Refill）。
   - 突发流量超出容量时返回 `429 Too Many Requests`，并精确计算并附带标准 `Retry-After` 响应头（向上取整的整数秒）。

---

## 架构拆解与设计权衡

在 45 分钟机试里，建议按请求管道（Pipeline）顺序明确每一层的失败语义与短路顺序：

```text
Incoming Webhook
  │
  ├─► [1] Verify HMAC-SHA256 + Timestamp Window  ──(fail)──► 401 Unauthorized
  │
  ├─► [2] Per-Tenant Token Bucket Check          ──(empty)─► 429 + Retry-After
  │
  ├─► [3] Idempotency State Machine (tenant:key)
  │     ├─ processing (in-flight)                ──────────► 409 Conflict (or coalesce)
  │     ├─ succeeded + same payloadHash          ──────────► Replay cached 200/2xx
  │     ├─ succeeded + different payloadHash     ──────────► 422 Key Reused With Mismatch
  │     └─ none / failed / expired               ──────────► Acquire 'processing' lock
  │
  └─► [4] Execute Business Handler ──► Persist 'succeeded' or 'failed'
```

### 关键工程取舍

- **先验签再限流，还是先限流再验签？**
  - 按 IP 的粗粒度防刷放在网关层（WAF / Edge）；而在按 `tenantId` 隔离的处理器内部，**必须先验签再扣减租户令牌**，否则未授权攻击者只需伪造目标 `tenantId` 请求头就能把正常租户的配额打空（Denial of Wallet / 配额耗尽攻击）。
- **分布式生产环境如何演进？**
  - 单机内存 `Map` 仅适用于机试演示与单实例测试；多实例部署需将令牌桶替换为 Redis Lua 原子脚本，将幂等表下沉至 Postgres 唯一索引（`UNIQUE(tenant_id, idempotency_key)`）或 Redis `SET NX PX`，并加上 Lease 租约超时防止 Worker 进程崩溃导致状态永远卡在 `processing`。

<AnswerReveal title="查看 TypeScript 完整实现与边界自检">

```ts
import assert from 'node:assert/strict'
import { createHash, createHmac, timingSafeEqual } from 'node:crypto'

export interface WebhookRequest {
  tenantId: string
  headers: Record<string, string | undefined>
  rawBody: string | Buffer
}

export interface WebhookResponse {
  status: number
  headers?: Record<string, string>
  body: unknown
  replayed?: boolean
}

export interface ProcessorOptions {
  secretByTenant: (tenantId: string) => string | undefined
  toleranceSec?: number
  idempotencyTtlMs?: number
  rateLimit?: {
    capacity: number
    refillRatePerSec: number
  }
  nowMs?: () => number
  onConcurrentDuplicate?: 'conflict' | 'coalesce'
}

type IdempotencyRecord =
  | {
      status: 'processing'
      payloadHash: string
      expiresAt: number
      inFlight: Promise<WebhookResponse>
    }
  | {
      status: 'succeeded'
      payloadHash: string
      expiresAt: number
      response: WebhookResponse
    }
  | {
      status: 'failed'
      payloadHash: string
      expiresAt: number
    }

interface BucketState {
  tokens: number
  lastRefillMs: number
}

function getHeader(
  headers: Record<string, string | undefined>,
  target: string,
): string | undefined {
  const lower = target.toLowerCase()
  for (const [k, v] of Object.entries(headers)) {
    if (k.toLowerCase() === lower) return v
  }
  return undefined
}

function sha256Hex(input: Buffer): string {
  return createHash('sha256').update(input).digest('hex')
}

export class TokenBucketLimiter {
  private buckets = new Map<string, BucketState>()

  constructor(
    private readonly capacity: number,
    private readonly refillRatePerSec: number,
    private readonly nowMs: () => number,
  ) {
    if (capacity <= 0 || refillRatePerSec <= 0) {
      throw new RangeError('TokenBucket capacity and refillRatePerSec must be positive')
    }
  }

  public consume(key: string, cost = 1): { allowed: boolean; retryAfterSec: number; remaining: number } {
    const now = this.nowMs()
    const existing = this.buckets.get(key)
    let tokens = existing ? existing.tokens : this.capacity
    const lastRefillMs = existing ? existing.lastRefillMs : now

    if (now > lastRefillMs) {
      const elapsedSec = (now - lastRefillMs) / 1000
      tokens = Math.min(this.capacity, tokens + elapsedSec * this.refillRatePerSec)
    }

    if (tokens >= cost) {
      tokens -= cost
      this.buckets.set(key, { tokens, lastRefillMs: now })
      return { allowed: true, retryAfterSec: 0, remaining: Math.floor(tokens) }
    }

    // 即使拒绝也回写刷新后的令牌水位与时间戳
    this.buckets.set(key, { tokens, lastRefillMs: now })
    const deficit = cost - tokens
    const retryAfterSec = Math.max(1, Math.ceil(deficit / this.refillRatePerSec))
    return { allowed: false, retryAfterSec, remaining: 0 }
  }
}

export function verifyWebhookSignature(params: {
  signatureHeader: string | undefined
  rawBody: Buffer
  secret: string
  nowSec: number
  toleranceSec: number
}): { ok: true; timestampSec: number } | { ok: false; reason: string } {
  const { signatureHeader, rawBody, secret, nowSec, toleranceSec } = params
  if (!signatureHeader) {
    return { ok: false, reason: 'Missing signature header' }
  }

  let timestampStr: string | undefined
  let v1Hex: string | undefined

  for (const part of signatureHeader.split(',')) {
    const [k, v] = part.split('=').map((s) => s.trim())
    if (k === 't') timestampStr = v
    if (k === 'v1') v1Hex = v
  }

  if (!timestampStr || !v1Hex || !/^\d+$/.test(timestampStr)) {
    return { ok: false, reason: 'Malformed signature header' }
  }

  const timestampSec = Number(timestampStr)
  if (!Number.isSafeInteger(timestampSec) || Math.abs(nowSec - timestampSec) > toleranceSec) {
    return { ok: false, reason: 'Timestamp outside tolerance window' }
  }

  if (!/^[0-9a-f]{64}$/i.test(v1Hex)) {
    return { ok: false, reason: 'Invalid HMAC hex format' }
  }

  const signedPayload = Buffer.concat([Buffer.from(`${timestampStr}.`, 'utf8'), rawBody])
  const expected = createHmac('sha256', secret).update(signedPayload).digest()
  const actual = Buffer.from(v1Hex, 'hex')

  // timingSafeEqual 要求两侧 Buffer 长度严格相等，否则会抛出 RangeError
  if (expected.length !== actual.length || !timingSafeEqual(expected, actual)) {
    return { ok: false, reason: 'Signature mismatch' }
  }

  return { ok: true, timestampSec }
}

export function createWebhookProcessor(
  options: ProcessorOptions,
  handler: (payload: unknown, ctx: { tenantId: string; idempotencyKey: string }) => Promise<unknown>,
) {
  const toleranceSec = options.toleranceSec ?? 300
  const idempotencyTtlMs = options.idempotencyTtlMs ?? 24 * 60 * 60 * 1000
  const nowMs = options.nowMs ?? (() => Date.now())
  const onConcurrentDuplicate = options.onConcurrentDuplicate ?? 'conflict'

  const limiter = options.rateLimit
    ? new TokenBucketLimiter(options.rateLimit.capacity, options.rateLimit.refillRatePerSec, nowMs)
    : null

  const idempotencyStore = new Map<string, IdempotencyRecord>()

  const cleanupExpired = (now: number) => {
    for (const [k, record] of idempotencyStore.entries()) {
      if (record.status !== 'processing' && record.expiresAt <= now) {
        idempotencyStore.delete(k)
      }
    }
  }

  return async function handleWebhook(req: WebhookRequest): Promise<WebhookResponse> {
    const now = nowMs()
    const rawBuf = Buffer.isBuffer(req.rawBody) ? req.rawBody : Buffer.from(req.rawBody, 'utf8')

    // 1. 验签与抗重放
    const secret = options.secretByTenant(req.tenantId)
    if (!secret) {
      return { status: 401, body: { error: 'Unknown tenant or missing secret' } }
    }

    const sigHeader = getHeader(req.headers, 'x-webhook-signature')
    const sigCheck = verifyWebhookSignature({
      signatureHeader: sigHeader,
      rawBody: rawBuf,
      secret,
      nowSec: Math.floor(now / 1000),
      toleranceSec,
    })
    if (!sigCheck.ok) {
      return { status: 401, body: { error: sigCheck.reason } }
    }

    // 2. 按租户限流
    if (limiter) {
      const rate = limiter.consume(req.tenantId)
      if (!rate.allowed) {
        return {
          status: 429,
          headers: { 'Retry-After': String(rate.retryAfterSec) },
          body: { error: 'Rate limit exceeded', retryAfterSec: rate.retryAfterSec },
        }
      }
    }

    // 3. 校验并读取 Idempotency-Key
    const idempotencyKey = getHeader(req.headers, 'idempotency-key')?.trim()
    if (!idempotencyKey) {
      return { status: 400, body: { error: 'Missing Idempotency-Key header' } }
    }

    let parsedPayload: unknown
    try {
      parsedPayload = JSON.parse(rawBuf.toString('utf8'))
    } catch {
      return { status: 400, body: { error: 'Invalid JSON payload' } }
    }

    cleanupExpired(now)
    const compositeKey = `${req.tenantId}:${idempotencyKey}`
    const payloadHash = sha256Hex(rawBuf)
    const existing = idempotencyStore.get(compositeKey)

    if (existing && existing.expiresAt > now) {
      if (existing.payloadHash !== payloadHash) {
        return {
          status: 422,
          body: { error: 'Idempotency-Key reused with different payload' },
        }
      }

      if (existing.status === 'succeeded') {
        return { ...existing.response, replayed: true }
      }

      if (existing.status === 'processing') {
        if (onConcurrentDuplicate === 'coalesce') {
          const coalesced = await existing.inFlight
          return { ...coalesced, replayed: true }
        }
        return {
          status: 409,
          headers: { 'Retry-After': '1' },
          body: { error: 'Request with this Idempotency-Key is currently processing' },
        }
      }
      // status === 'failed' 时允许继续向下重试
    }

    // 4. 原子写入 processing 状态并执行业务 Handler
    let resolveInFlight!: (res: WebhookResponse) => void
    const inFlight = new Promise<WebhookResponse>((resolve) => {
      resolveInFlight = resolve
    })

    idempotencyStore.set(compositeKey, {
      status: 'processing',
      payloadHash,
      expiresAt: now + idempotencyTtlMs,
      inFlight,
    })

    try {
      const result = await handler(parsedPayload, {
        tenantId: req.tenantId,
        idempotencyKey,
      })
      const response: WebhookResponse = { status: 200, body: result }
      idempotencyStore.set(compositeKey, {
        status: 'succeeded',
        payloadHash,
        expiresAt: nowMs() + idempotencyTtlMs,
        response,
      })
      resolveInFlight(response)
      return response
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Internal handler error'
      const failureResponse: WebhookResponse = { status: 500, body: { error: message } }
      idempotencyStore.set(compositeKey, {
        status: 'failed',
        payloadHash,
        expiresAt: nowMs() + idempotencyTtlMs,
      })
      resolveInFlight(failureResponse)
      return failureResponse
    }
  }
}

// --- 最小自测辅助函数（可直接在 Node / tsx 下运行验证） ---
export function signWebhookBody(rawBody: string, secret: string, timestampSec: number): string {
  const mac = createHmac('sha256', secret)
    .update(`${timestampSec}.${rawBody}`)
    .digest('hex')
  return `t=${timestampSec},v1=${mac}`
}

async function runSelfTests() {
  let currentNowMs = 1_700_000_000_000
  const secret = 'whsec_test_secret_123'
  let execCount = 0

  const handle = createWebhookProcessor(
    {
      secretByTenant: (tenantId) => (tenantId === 't_acme' ? secret : undefined),
      nowMs: () => currentNowMs,
      rateLimit: { capacity: 2, refillRatePerSec: 0.5 },
    },
    async (payload) => {
      execCount += 1
      return { processed: true, execCount, payload }
    },
  )

  const ts = Math.floor(currentNowMs / 1000)
  const bodyA = JSON.stringify({ event: 'invoice.paid', amount: 100 })
  const sigA = signWebhookBody(bodyA, secret, ts)

  // 1. 合法签名请求正常处理
  const okRes = await handle({
    tenantId: 't_acme',
    headers: { 'x-webhook-signature': sigA, 'idempotency-key': 'evt_1' },
    rawBody: bodyA,
  })
  assert.equal(okRes.status, 200)
  assert.equal(execCount, 1)

  // 2. 幂等重放命中缓存，不重复执行业务 handler
  const replayRes = await handle({
    tenantId: 't_acme',
    headers: { 'x-webhook-signature': sigA, 'idempotency-key': 'evt_1' },
    rawBody: bodyA,
  })
  assert.equal(replayRes.status, 200)
  assert.equal(replayRes.replayed, true)
  assert.equal(execCount, 1)

  // 3. 令牌桶配额耗尽后触发 429 且 Retry-After >= 1（先临时把 capacity 用尽：上面已消耗 2 次）
  const bodyB = JSON.stringify({ event: 'invoice.paid', amount: 200 })
  const rateLimitedRes = await handle({
    tenantId: 't_acme',
    headers: {
      'x-webhook-signature': signWebhookBody(bodyB, secret, ts),
      'idempotency-key': 'evt_2',
    },
    rawBody: bodyB,
  })
  assert.equal(rateLimitedRes.status, 429)
  assert.ok(Number(rateLimitedRes.headers?.['Retry-After']) >= 1)

  // 推进时间恢复令牌后验证同 Key 异 Body 返回 422 与错误签名 401
  currentNowMs += 5000
  const ts2 = Math.floor(currentNowMs / 1000)
  const conflictRes = await handle({
    tenantId: 't_acme',
    headers: {
      'x-webhook-signature': signWebhookBody(bodyB, secret, ts2),
      'idempotency-key': 'evt_1',
    },
    rawBody: bodyB,
  })
  assert.equal(conflictRes.status, 422)

  const badSigRes = await handle({
    tenantId: 't_acme',
    headers: { 'x-webhook-signature': 't=1,v1=deadbeef', 'idempotency-key': 'evt_3' },
    rawBody: bodyB,
  })
  assert.equal(badSigRes.status, 401)

  console.log('[webhook-idempotency] All assertions passed.')
}

await runSelfTests()
```

### 边界自检清单（Interview Edge-Case Checklist）

1. **原始字节验签**：是否严格基于 HTTP 原始字节流 `rawBody` 验签，而不是经过框架 JSON 解析后再 `JSON.stringify()`？任何字段顺序、空格或 Unicode 转义差异都会导致验签误杀。
2. **常量时间比对前置长度检查**：`timingSafeEqual(a, b)` 在 `a.length !== b.length` 时直接抛 `RangeError`，必须先校验十六进制格式与长度，否则可能被未捕获异常变成 `500`。
3. **时间戳双向窗口**：`Math.abs(nowSec - timestampSec) > toleranceSec` 同时拒绝过期重放与远超当前时钟的未来伪造请求。
4. **幂等键隔离维度**：幂等键必须是 `(tenantId, idempotencyKey)` 复合键，防止租户 A 撞车租户 B 的常见流水号（如 `evt_1`）。
5. **同 Key 异 Body 防护**：同一 `Idempotency-Key` 若携带不同 `payloadHash`，不能直接返回旧结果或覆写，而应返回 `422` 暴露调用方 Bug。
6. **限流精度与响应头**：`Retry-After` 必须向上取整且至少为 `1` 秒（避免 `0.2s` 取整为 `0` 导致客户端立即死循环重试）。

</AnswerReveal>

## 面试加分项（追问准备）

- **密钥轮换（Zero-Downtime Secret Rotation）**：`secretByTenant` 返回活跃密钥数组 `[currentSecret, previousSecret]`，过渡期内任一密钥验签通过即放行，平滑完成租户密钥轮换。
- **Webhook 异步削峰**：当下游处理耗时超过上游超时阈值（如 Stripe 要求 5s 内返回 `2xx`）时，验签并落盘 `processing` 事件后立即返回 `202 Accepted`，再由后台 Worker 异步消费。
- **关联延伸**：多租户投递与对账架构设计可进一步参考[端到端系统设计专题：多租户 Webhook 投递与事件对账平台](/system-design/#webhook-platform)。
