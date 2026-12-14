---
title: 异步并发、Promise 与重试控制
difficulty: intermediate
section: Coding Challenges
---

# 异步并发、Promise 与重试控制

<LabStatusBar slug="async-and-promise" />

现代前端应用大量依赖异步数据流（并发请求编排、大文件分片上传、AI 流式请求、网络抖动重试）。以下 3 道题目是当前前端面试与机试中最核心的异步编程基石。

---

## 一、`Promise.all` 与 `Promise.allSettled`

### 核心考察点

1. **输入可迭代与非 Promise 值兼容**：输入可能是 `Iterable<T | PromiseLike<T>>`，需要用 `Promise.resolve(item)` 统一包装。
2. **输出顺序与完成顺序解耦**：结果数组必须严格按照**输入顺序**索引写入，而不是按照 `resolve` 的先后顺序 `push`。
3. **空集合边界**：传入空数组 `[]` 时必须立即 resolve 为 `[]`，不能一直处于 pending。
4. **`all` 与 `allSettled` 的失败语义差异**：`all` 是 Fail-Fast（任一 reject 立即整体 reject）；`allSettled` 永不 reject，等待全部落定后返回 `{ status: 'fulfilled', value } | { status: 'rejected', reason }`。

<AnswerReveal title="查看 TypeScript 参考实现">

```ts
export function promiseAll<T>(iterable: Iterable<T | PromiseLike<T>>): Promise<T[]> {
  const items = Array.from(iterable)
  if (items.length === 0) {
    return Promise.resolve([])
  }

  return new Promise<T[]>((resolve, reject) => {
    const results = new Array<T>(items.length)
    let completed = 0

    items.forEach((item, index) => {
      Promise.resolve(item).then(
        (value) => {
          results[index] = value
          completed += 1
          if (completed === items.length) {
            resolve(results)
          }
        },
        (reason) => {
          reject(reason)
        },
      )
    })
  })
}

export type SettledResult<T> =
  | { status: 'fulfilled'; value: T }
  | { status: 'rejected'; reason: unknown }

export function promiseAllSettled<T>(
  iterable: Iterable<T | PromiseLike<T>>,
): Promise<SettledResult<T>[]> {
  const items = Array.from(iterable)
  if (items.length === 0) {
    return Promise.resolve([])
  }

  return new Promise<SettledResult<T>[]>((resolve) => {
    const results = new Array<SettledResult<T>>(items.length)
    let settled = 0

    items.forEach((item, index) => {
      Promise.resolve(item).then(
        (value) => {
          results[index] = { status: 'fulfilled', value }
          settled += 1
          if (settled === items.length) resolve(results)
        },
        (reason) => {
          results[index] = { status: 'rejected', reason }
          settled += 1
          if (settled === items.length) resolve(results)
        },
      )
    })
  })
}
```

</AnswerReveal>

---

## 二、有界并发调度器 `createPool(limit)`

### 核心考察点

大文件分片上传、批量图片压缩或爬虫抓取时，直接 `Promise.all` 会瞬间打满浏览器同域名并发连接或压垮下游接口。需要实现一个并发上限为 `limit` 的调度器：

- 支持随时 `add(task)` 提交任务并返回一个对应的 `Promise<T>`；
- 任意时刻正在执行的任务数不超过 `limit`；
- 单个任务抛出异常不能导致调度队列卡死，必须释放并发槽位并继续拉取下一个等待任务。

<AnswerReveal title="查看 createPool(limit) TypeScript 实现">

```ts
export interface ConcurrencyPool {
  add<T>(task: () => Promise<T>): Promise<T>
  readonly activeCount: number
  readonly pendingCount: number
}

export function createPool(limit: number): ConcurrencyPool {
  if (!Number.isInteger(limit) || limit < 1) {
    throw new RangeError(`Pool limit must be a positive integer, got ${limit}`)
  }

  let active = 0
  const queue: Array<() => void> = []

  const next = () => {
    while (active < limit && queue.length > 0) {
      const run = queue.shift()!
      run()
    }
  }

  return {
    get activeCount() {
      return active
    },
    get pendingCount() {
      return queue.length
    },
    add<T>(task: () => Promise<T>): Promise<T> {
      return new Promise<T>((resolve, reject) => {
        const execute = () => {
          active += 1
          Promise.resolve()
            .then(task)
            .then(resolve, reject)
            .finally(() => {
              active -= 1
              next()
            })
        }

        if (active < limit) {
          execute()
        } else {
          queue.push(execute)
        }
      })
    },
  }
}
```

</AnswerReveal>

---

## 三、带超时取消与指数退避的 `fetchWithRetry`

### 核心考察点

真实业务中的网络重试绝不是简单的 `for` 循环 `await fetch()`，必须同时处理：

1. **单次超时与外部主动取消联动**：使用 `AbortController` 合并外部 `signal` 与单次请求超时定时器，避免请求挂死或组件卸载后仍发起无意义重试；
2. **区分可重试错误与不可重试错误**：网络异常、超时、`429`、`5xx` 通常可重试；`400` / `401` / `403` / `404` 或调用方主动 `AbortError` 应立即失败；
3. **指数退避 + 随机抖动（Exponential Backoff with Full Jitter）**：防止大量客户端在同一时刻同时重试造成“惊群效应”（Thundering Herd）。

<AnswerReveal title="查看 fetchWithRetry TypeScript 实现">

```ts
export interface RetryOptions extends RequestInit {
  retries?: number
  timeoutMs?: number
  baseDelayMs?: number
  maxDelayMs?: number
  shouldRetry?: (error: unknown, response?: Response) => boolean
}

function sleepWithAbort(ms: number, signal?: AbortSignal): Promise<void> {
  if (signal?.aborted) {
    return Promise.reject(signal.reason ?? new DOMException('Aborted', 'AbortError'))
  }
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => {
      signal?.removeEventListener('abort', onAbort)
      resolve()
    }, ms)

    const onAbort = () => {
      clearTimeout(timer)
      reject(signal?.reason ?? new DOMException('Aborted', 'AbortError'))
    }

    signal?.addEventListener('abort', onAbort, { once: true })
  })
}

const defaultShouldRetry = (error: unknown, response?: Response): boolean => {
  if (response) {
    return response.status === 429 || response.status >= 500
  }
  if (error instanceof DOMException && error.name === 'AbortError') {
    return false
  }
  return true
}

export async function fetchWithRetry(
  input: RequestInfo | URL,
  options: RetryOptions = {},
): Promise<Response> {
  const {
    retries = 3,
    timeoutMs = 5000,
    baseDelayMs = 200,
    maxDelayMs = 5000,
    shouldRetry = defaultShouldRetry,
    signal: externalSignal,
    ...init
  } = options

  let lastError: unknown

  for (let attempt = 0; attempt <= retries; attempt++) {
    if (externalSignal?.aborted) {
      throw externalSignal.reason ?? new DOMException('Aborted', 'AbortError')
    }

    const attemptController = new AbortController()
    let timedOut = false

    const timer = setTimeout(() => {
      timedOut = true
      attemptController.abort(new DOMException(`Timeout after ${timeoutMs}ms`, 'TimeoutError'))
    }, timeoutMs)

    const onExternalAbort = () => {
      attemptController.abort(externalSignal?.reason ?? new DOMException('Aborted', 'AbortError'))
    }
    externalSignal?.addEventListener('abort', onExternalAbort, { once: true })

    try {
      const response = await fetch(input, {
        ...init,
        signal: attemptController.signal,
      })

      if (response.ok || attempt === retries || !shouldRetry(undefined, response)) {
        return response
      }

      lastError = new Error(`HTTP ${response.status} ${response.statusText}`)
    } catch (error) {
      lastError = error
      const canRetryError = timedOut || shouldRetry(error)
      if (externalSignal?.aborted || attempt === retries || !canRetryError) {
        throw error
      }
    } finally {
      clearTimeout(timer)
      externalSignal?.removeEventListener('abort', onExternalAbort)
    }

    // 指数退避 + Full Jitter：random([0, min(maxDelayMs, baseDelayMs * 2^attempt)])
    const cap = Math.min(maxDelayMs, baseDelayMs * 2 ** attempt)
    const backoffMs = Math.floor(Math.random() * cap)
    await sleepWithAbort(backoffMs, externalSignal)
  }

  throw lastError
}

// --- 自测验证（零网络Mock验证 promiseAll、并发池与重试逻辑） ---
import assert from 'node:assert/strict'

async function runSelfTests() {
  // 1. promiseAll 保持输入顺序
  const slowFast = await promiseAll([
    new Promise<string>((r) => setTimeout(() => r('first'), 15)),
    Promise.resolve('second'),
  ])
  assert.deepEqual(slowFast, ['first', 'second'])

  const settled = await promiseAllSettled([Promise.resolve(1), Promise.reject(new Error('boom'))])
  assert.equal(settled[0].status, 'fulfilled')
  assert.equal(settled[1].status, 'rejected')

  // 2. createPool 有界并发不超过 limit
  const pool = createPool(2)
  let inFlight = 0
  let maxSeen = 0
  const results = await Promise.all(
    [1, 2, 3, 4].map((n) =>
      pool.add(async () => {
        inFlight += 1
        maxSeen = Math.max(maxSeen, inFlight)
        await sleepWithAbort(10)
        inFlight -= 1
        return n * 10
      }),
    ),
  )
  assert.equal(maxSeen <= 2, true)
  assert.deepEqual(results, [10, 20, 30, 40])

  // 3. fetchWithRetry 在 503 后指数退避重试成功，外部取消直接中止（使用 Mock fetch，无真实请求）
  const originalFetch = globalThis.fetch
  let attempts = 0
  globalThis.fetch = (async () => {
    attempts += 1
    if (attempts === 1) {
      return new Response('busy', { status: 503, statusText: 'Service Unavailable' })
    }
    return new Response('ok', { status: 200 })
  }) as typeof fetch

  try {
    const res = await fetchWithRetry('https://example.invalid/health', {
      retries: 2,
      baseDelayMs: 1,
      maxDelayMs: 5,
    })
    assert.equal(res.status, 200)
    assert.equal(attempts, 2)

    const externalAbort = new AbortController()
    externalAbort.abort(new DOMException('User stopped', 'AbortError'))
    await assert.rejects(() =>
      fetchWithRetry('https://example.invalid/abort', { signal: externalAbort.signal }),
    )
  } finally {
    globalThis.fetch = originalFetch
  }

  console.log('[async-and-promise] All assertions passed.')
}

await runSelfTests()
```

</AnswerReveal>
