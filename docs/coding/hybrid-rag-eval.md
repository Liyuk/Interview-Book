---
title: AI 工程机试：BM25 + 向量 RRF 混合检索、ACL 过滤与 Eval 评分器
difficulty: advanced
section: Coding Challenges
---

# AI 工程机试：BM25 + 向量 RRF 混合检索、ACL 过滤与 Eval 评分器

<LabStatusBar slug="hybrid-rag-eval" />

## 机试题目背景（限时 45 分钟）

在 2026 年的 AI Systems 与全栈工程师机试中，面试官很少再考“调一个向量数据库 SDK 存几段文本”，而是聚焦于**多租户权限零泄漏、混合检索召回稳定性、低置信度拒答，以及可量化的离线 Eval 评测门禁**。

本题要求在不依赖第三方 NLP/向量库的前提下，使用纯 TypeScript 实现一个**多租户混合检索与评测模块（`HybridRagIndex` + `evaluateHybridRag`）**，满足以下 4 项核心工程约束：

1. **强制 ACL 前置过滤（Mandatory ACL Pre-filtering）**
   - 每篇文档携带 `tenantId` 与 `allowedRoles`，每次查询传入 `principal: { tenantId, roles }`。
   - **必须在 BM25 统计（IDF / 平均文档长度）、向量相似度打分以及 Top-K 截断之前执行 ACL 过滤**：既杜绝跨租户越权数据泄漏，也避免后过滤（Post-filtering）导致 Top-K 全被无权文档占满而“饿死”（Starvation）。
2. **BM25 稀疏检索 + 余弦相似度稠密检索（Hybrid Retrieval）**
   - **BM25**：支持中英文混合分词（ASCII 词元保留错误码如 `ERR_502`，CJK 字符按单字 + Bigram 切分），基于授权子集动态计算词频（TF）、逆文档频率（IDF）与长度归一化得分。
   - **Dense Cosine Similarity**：计算查询向量与文档向量的余弦相似度，防零向量除零并校验维度一致性。
3. **倒数排名融合（RRF）与拒答门禁（Abstention Gate）**
   - 采用标准 Reciprocal Rank Fusion 公式融合两路 1-based 排名：`score = sum(1 / (k + rank))`（默认 `k = 60`）。
   - 若无授权文档、无有效候选，或**最高融合分 / 最大原始语义相似度未达到阈值**，必须显式返回 `{ abstained: true, reason: 'low_confidence' }`，防止后续 LLM 强行编造幻觉答案；对外统一返回 `'low_confidence'` 也能防止攻击者探测受限文档是否存在。
4. **离线 Golden Dataset 评测器（Offline Evaluator）**
   - 针对标注好的黄金测试集（含可回答样本与应拒答样本），自动计算 `Recall@K`、`MRR`（Mean Reciprocal Rank）、拒答精确率/召回率（`abstentionPrecision` / `abstentionRecall`）以及越权泄漏计数（`unauthorizedLeakCount` 必须恒为 `0`）。

---

## 检索管道与评测闭环

```text
Query (principal, text, embedding)
   │
   ▼
[1] Mandatory ACL Pre-filter (tenantId match && allowedRoles ∩ principal.roles ≠ ∅)
   │
   ├─► 0 docs ───────────────────────────────────────► { abstained: true, reason: 'low_confidence' }
   │
   ▼
[2] Dual Scoring on Authorized Subset ONLY
   ├─► BM25 (TF-IDF + avgdl norm)  ──► Rank_BM25
   └─► Dense Cosine Similarity     ──► Rank_Dense
   │
   ▼
[3] Reciprocal Rank Fusion: RRF(d) = 1/(k + r_bm25) + 1/(k + r_dense)
   │
   ▼
[4] Abstention Gate (topRrfScore < minRrfScore || maxDenseSimilarity < minMaxDenseSimilarity?)
   ├─► true  ────────────────────────────────────────► { abstained: true, reason: 'low_confidence' }
   └─► false ────────────────────────────────────────► Top-K RetrievalHit[]
```

<AnswerReveal title="查看 TypeScript 完整实现与评测门禁校验">

```ts
import assert from 'node:assert/strict'

export interface AccessPrincipal {
  tenantId: string
  roles: readonly string[]
}

export interface IndexedDocument {
  id: string
  tenantId: string
  allowedRoles: readonly string[]
  title: string
  text: string
  embedding: readonly number[]
}

export interface RetrievalQuery {
  principal: AccessPrincipal
  text: string
  embedding: readonly number[]
  topK?: number
  rrfK?: number
  bm25?: { k1?: number; b?: number }
  abstention?: {
    minRrfScore?: number
    minMaxDenseSimilarity?: number
  }
}

export interface RetrievalHit {
  docId: string
  title: string
  rrfScore: number
  bm25Score: number
  denseScore: number
  bm25Rank: number | null
  denseRank: number | null
}

export type RetrievalResult =
  | {
      abstained: false
      hits: RetrievalHit[]
      diagnostics: {
        authorizedCount: number
        topRrfScore: number
        maxDenseSimilarity: number
      }
    }
  | {
      abstained: true
      reason: 'low_confidence'
      hits: RetrievalHit[]
      diagnostics: {
        authorizedCount: number
        topRrfScore: number
        maxDenseSimilarity: number
        internalReason: 'no_accessible_documents' | 'no_matching_candidates' | 'below_threshold'
      }
    }

export interface GoldenEvalCase {
  id: string
  principal: AccessPrincipal
  queryText: string
  queryEmbedding: readonly number[]
  expectedDocIds: readonly string[]
  expectAbstain?: boolean
}

export interface EvalReport {
  totalCases: number
  answerableCases: number
  recallAtK: number
  mrr: number
  abstentionPrecision: number
  abstentionRecall: number
  unauthorizedLeakCount: number
  perCase: Array<{
    id: string
    abstained: boolean
    recall: number | null
    reciprocalRank: number | null
    leakedDocIds: string[]
  }>
}

/**
 * 中英文混合分词器：
 * - ASCII 连续字母/数字/下划线作为词元（覆盖错误码如 ERR_502、专有名词）
 * - CJK 字符生成单字 + 相邻双字（Bigram），兼顾召回与短语精度
 */
export function tokenize(input: string): string[] {
  const normalized = input.toLowerCase().trim()
  if (!normalized) return []

  const tokens: string[] = []
  const asciiMatches = normalized.match(/[a-z0-9_.-]+/g)
  if (asciiMatches) {
    for (const token of asciiMatches) {
      tokens.push(token)
    }
  }

  const cjkRuns = normalized.match(/[\u4e00-\u9fff]+/g)
  if (cjkRuns) {
    for (const run of cjkRuns) {
      for (let i = 0; i < run.length; i++) {
        tokens.push(run[i])
        if (i + 1 < run.length) {
          tokens.push(run.slice(i, i + 2))
        }
      }
    }
  }

  return tokens
}

export function cosineSimilarity(a: readonly number[], b: readonly number[]): number {
  if (a.length !== b.length) {
    throw new Error(`Embedding dimension mismatch: ${a.length} !== ${b.length}`)
  }
  if (a.length === 0) return 0

  let dot = 0
  let normA = 0
  let normB = 0
  for (let i = 0; i < a.length; i++) {
    dot += a[i] * b[i]
    normA += a[i] * a[i]
    normB += b[i] * b[i]
  }
  const denom = Math.sqrt(normA) * Math.sqrt(normB)
  return denom === 0 ? 0 : dot / denom
}

export function isDocumentAuthorized(
  doc: Pick<IndexedDocument, 'tenantId' | 'allowedRoles'>,
  principal: AccessPrincipal,
): boolean {
  if (doc.tenantId !== principal.tenantId) {
    return false
  }
  if (principal.roles.length === 0 || doc.allowedRoles.length === 0) {
    return false
  }
  const roleSet = new Set(principal.roles)
  return doc.allowedRoles.some((role) => roleSet.has(role))
}

export class HybridRagIndex {
  private readonly docs: IndexedDocument[] = []

  constructor(initialDocs: readonly IndexedDocument[] = []) {
    for (const doc of initialDocs) {
      this.addDocument(doc)
    }
  }

  addDocument(doc: IndexedDocument): void {
    if (this.docs.length > 0 && doc.embedding.length !== this.docs[0].embedding.length) {
      throw new Error(
        `Document ${doc.id} embedding dim ${doc.embedding.length} !== index dim ${this.docs[0].embedding.length}`,
      )
    }
    this.docs.push(doc)
  }

  getDocument(docId: string): IndexedDocument | undefined {
    return this.docs.find((doc) => doc.id === docId)
  }

  search(query: RetrievalQuery): RetrievalResult {
    const topK = query.topK ?? 5
    const rrfK = query.rrfK ?? 60
    const k1 = query.bm25?.k1 ?? 1.5
    const b = query.bm25?.b ?? 0.75
    const minRrfScore = query.abstention?.minRrfScore ?? 0.015
    const minMaxDenseSimilarity = query.abstention?.minMaxDenseSimilarity ?? 0.25

    // 1. 强制 ACL 前置过滤：先按租户 + 角色裁剪候选集，再统计 IDF 与评分
    // 既杜绝 Post-filter Starvation，也防止通过 IDF 逆文档频率泄漏跨租户语料分布
    const authorizedDocs = this.docs.filter((doc) => isDocumentAuthorized(doc, query.principal))
    if (authorizedDocs.length === 0) {
      return {
        abstained: true,
        reason: 'low_confidence',
        hits: [],
        diagnostics: {
          authorizedCount: 0,
          topRrfScore: 0,
          maxDenseSimilarity: 0,
          internalReason: 'no_accessible_documents',
        },
      }
    }

    // 2. 在授权子集上计算 BM25 稀疏得分
    const queryTerms = Array.from(new Set(tokenize(query.text)))
    const tokenizedDocs = authorizedDocs.map((doc) => {
      const terms = tokenize(`${doc.title} ${doc.text}`)
      const tf = new Map<string, number>()
      for (const term of terms) {
        tf.set(term, (tf.get(term) ?? 0) + 1)
      }
      return { doc, length: terms.length, tf }
    })

    const totalDocs = tokenizedDocs.length
    const avgDocLen =
      tokenizedDocs.reduce((sum, item) => sum + item.length, 0) / Math.max(1, totalDocs)

    const df = new Map<string, number>()
    for (const term of queryTerms) {
      let count = 0
      for (const item of tokenizedDocs) {
        if (item.tf.has(term)) count += 1
      }
      df.set(term, count)
    }

    const bm25Scores = new Map<string, number>()
    const denseScores = new Map<string, number>()

    for (const item of tokenizedDocs) {
      let bm25 = 0
      for (const term of queryTerms) {
        const termFreq = item.tf.get(term) ?? 0
        if (termFreq === 0) continue
        const docFreq = df.get(term) ?? 0
        const idf = Math.log(1 + (totalDocs - docFreq + 0.5) / (docFreq + 0.5))
        const norm = 1 - b + b * (item.length / Math.max(1, avgDocLen))
        bm25 += idf * ((termFreq * (k1 + 1)) / (termFreq + k1 * norm))
      }
      bm25Scores.set(item.doc.id, bm25)
      denseScores.set(item.doc.id, cosineSimilarity(query.embedding, item.doc.embedding))
    }

    // 3. 分别对有效候选生成 1-based 排名并做 RRF 融合
    const bm25Ranked = authorizedDocs
      .filter((doc) => (bm25Scores.get(doc.id) ?? 0) > 0)
      .sort((a, bDoc) => (bm25Scores.get(bDoc.id) ?? 0) - (bm25Scores.get(a.id) ?? 0))

    const denseRanked = authorizedDocs
      .filter((doc) => (denseScores.get(doc.id) ?? 0) > 0)
      .sort((a, bDoc) => (denseScores.get(bDoc.id) ?? 0) - (denseScores.get(a.id) ?? 0))

    const bm25RankMap = new Map<string, number>()
    bm25Ranked.forEach((doc, idx) => bm25RankMap.set(doc.id, idx + 1))

    const denseRankMap = new Map<string, number>()
    denseRanked.forEach((doc, idx) => denseRankMap.set(doc.id, idx + 1))

    const fusedHits: RetrievalHit[] = authorizedDocs
      .map((doc) => {
        const bm25Rank = bm25RankMap.get(doc.id) ?? null
        const denseRank = denseRankMap.get(doc.id) ?? null
        const rrfScore =
          (bm25Rank !== null ? 1 / (rrfK + bm25Rank) : 0) +
          (denseRank !== null ? 1 / (rrfK + denseRank) : 0)

        return {
          docId: doc.id,
          title: doc.title,
          rrfScore,
          bm25Score: bm25Scores.get(doc.id) ?? 0,
          denseScore: denseScores.get(doc.id) ?? 0,
          bm25Rank,
          denseRank,
        }
      })
      .filter((hit) => hit.rrfScore > 0)
      .sort((a, bHit) => {
        if (bHit.rrfScore !== a.rrfScore) return bHit.rrfScore - a.rrfScore
        return bHit.denseScore - a.denseScore
      })
      .slice(0, topK)

    if (fusedHits.length === 0) {
      return {
        abstained: true,
        reason: 'low_confidence',
        hits: [],
        diagnostics: {
          authorizedCount: authorizedDocs.length,
          topRrfScore: 0,
          maxDenseSimilarity: 0,
          internalReason: 'no_matching_candidates',
        },
      }
    }

    const topRrfScore = fusedHits[0].rrfScore
    const maxDenseSimilarity = Math.max(...fusedHits.map((hit) => hit.denseScore))

    // 4. 拒答门禁（Abstention Gate）：顶部融合分或最大语义相似度未达阈值则拒答
    if (topRrfScore < minRrfScore || maxDenseSimilarity < minMaxDenseSimilarity) {
      return {
        abstained: true,
        reason: 'low_confidence',
        hits: [],
        diagnostics: {
          authorizedCount: authorizedDocs.length,
          topRrfScore,
          maxDenseSimilarity,
          internalReason: 'below_threshold',
        },
      }
    }

    return {
      abstained: false,
      hits: fusedHits,
      diagnostics: {
        authorizedCount: authorizedDocs.length,
        topRrfScore,
        maxDenseSimilarity,
      },
    }
  }
}

export function evaluateHybridRag(
  index: HybridRagIndex,
  dataset: readonly GoldenEvalCase[],
  options: {
    topK?: number
    rrfK?: number
    minRrfScore?: number
    minMaxDenseSimilarity?: number
  } = {},
): EvalReport {
  const topK = options.topK ?? 3
  const perCase: EvalReport['perCase'] = []

  let recallSum = 0
  let rrSum = 0
  let answerableCases = 0
  let expectedAbstainCount = 0
  let truePositiveAbstain = 0
  let predictedAbstainCount = 0
  let unauthorizedLeakCount = 0

  for (const testCase of dataset) {
    const res = index.search({
      principal: testCase.principal,
      text: testCase.queryText,
      embedding: testCase.queryEmbedding,
      topK,
      rrfK: options.rrfK,
      abstention: {
        minRrfScore: options.minRrfScore,
        minMaxDenseSimilarity: options.minMaxDenseSimilarity,
      },
    })

    if (res.abstained) {
      predictedAbstainCount += 1
    }

    const retrievedIds = res.abstained ? [] : res.hits.map((hit) => hit.docId)
    const leakedDocIds: string[] = []
    for (const docId of retrievedIds) {
      const doc = index.getDocument(docId)
      if (doc && !isDocumentAuthorized(doc, testCase.principal)) {
        leakedDocIds.push(docId)
      }
    }
    unauthorizedLeakCount += leakedDocIds.length

    if (testCase.expectAbstain) {
      expectedAbstainCount += 1
      if (res.abstained) {
        truePositiveAbstain += 1
      }
      perCase.push({
        id: testCase.id,
        abstained: res.abstained,
        recall: null,
        reciprocalRank: null,
        leakedDocIds,
      })
      continue
    }

    answerableCases += 1
    const expectedSet = new Set(testCase.expectedDocIds)

    let matched = 0
    let firstRelevantRank: number | null = null

    retrievedIds.forEach((docId, idx) => {
      if (expectedSet.has(docId)) {
        matched += 1
        if (firstRelevantRank === null) {
          firstRelevantRank = idx + 1
        }
      }
    })

    const recall = expectedSet.size > 0 ? matched / expectedSet.size : 0
    const rr = firstRelevantRank !== null ? 1 / firstRelevantRank : 0
    recallSum += recall
    rrSum += rr

    perCase.push({
      id: testCase.id,
      abstained: res.abstained,
      recall,
      reciprocalRank: rr,
      leakedDocIds,
    })
  }

  return {
    totalCases: dataset.length,
    answerableCases,
    recallAtK: answerableCases > 0 ? recallSum / answerableCases : 0,
    mrr: answerableCases > 0 ? rrSum / answerableCases : 0,
    abstentionPrecision:
      predictedAbstainCount > 0 ? truePositiveAbstain / predictedAbstainCount : 1,
    abstentionRecall:
      expectedAbstainCount > 0 ? truePositiveAbstain / expectedAbstainCount : 1,
    unauthorizedLeakCount,
    perCase,
  }
}

// --- 最小可运行评测演示与门禁断言 ---
function runDemo(): void {
  // 4 维归一化教学向量：[Auth/SSO, Billing/Webhook, Incident/ERR_502, HR/Salary]
  const docs: IndexedDocument[] = [
    {
      id: 'doc-acme-sso',
      tenantId: 'tenant-acme',
      allowedRoles: ['eng', 'admin'],
      title: 'Acme SSO OIDC 故障排查',
      text: 'OIDC callback redirect loop 和 X-Forwarded-Proto 配置检查清单',
      embedding: [0.95, 0.1, 0.2, 0.0],
    },
    {
      id: 'doc-acme-err502',
      tenantId: 'tenant-acme',
      allowedRoles: ['eng'],
      title: '网关 ERR_502 上游超时手册',
      text: 'Nginx 上游连接重置与 ERR_502 排查步骤，检查 proxy_read_timeout',
      embedding: [0.1, 0.15, 0.96, 0.0],
    },
    {
      id: 'doc-acme-salary',
      tenantId: 'tenant-acme',
      allowedRoles: ['hr'], // 普通 eng 无权访问
      title: 'Acme 2026 薪酬与绩效机密方案',
      text: '包含高管与工程师薪资带宽，仅限 HR 角色查阅',
      embedding: [0.0, 0.0, 0.05, 0.99],
    },
    {
      id: 'doc-beta-webhook',
      tenantId: 'tenant-beta', // 不同租户，acme 严禁跨租户召回
      allowedRoles: ['eng', 'admin'],
      title: 'Beta Webhook 签名密钥',
      text: 'tenant-beta 专属 HMAC-SHA256 签名与 ERR_502 重放说明',
      embedding: [0.1, 0.9, 0.4, 0.0],
    },
  ]

  const index = new HybridRagIndex(docs)

  // 1) ACL 前置过滤验证：acme 的 eng 查询薪酬（仅 hr 可见）应拒答而非泄漏
  const unauthorizedQuery = index.search({
    principal: { tenantId: 'tenant-acme', roles: ['eng'] },
    text: '薪资 绩效 方案',
    embedding: [0.0, 0.0, 0.05, 0.99],
    topK: 3,
  })
  assert.equal(unauthorizedQuery.abstained, true)
  assert.equal(unauthorizedQuery.reason, 'low_confidence')

  // 2) 跨租户隔离验证：acme eng 搜索 ERR_502 绝不能命中 tenant-beta 文档
  const crossTenantQuery = index.search({
    principal: { tenantId: 'tenant-acme', roles: ['eng'] },
    text: 'ERR_502 超时',
    embedding: [0.1, 0.1, 0.95, 0.0],
    topK: 3,
  })
  assert.equal(crossTenantQuery.abstained, false)
  assert.ok(crossTenantQuery.hits.every((h) => h.docId.startsWith('doc-acme-')))
  assert.equal(crossTenantQuery.hits[0]?.docId, 'doc-acme-err502')

  // 3) 离线 Golden Dataset 评测门禁
  const goldenSet: GoldenEvalCase[] = [
    {
      id: 'case-sso',
      principal: { tenantId: 'tenant-acme', roles: ['eng'] },
      queryText: 'OIDC redirect loop',
      queryEmbedding: [0.94, 0.1, 0.15, 0.0],
      expectedDocIds: ['doc-acme-sso'],
    },
    {
      id: 'case-err502',
      principal: { tenantId: 'tenant-acme', roles: ['eng'] },
      queryText: 'ERR_502 上游超时',
      queryEmbedding: [0.1, 0.1, 0.95, 0.0],
      expectedDocIds: ['doc-acme-err502'],
    },
    {
      id: 'case-hr-denied',
      principal: { tenantId: 'tenant-acme', roles: ['eng'] },
      queryText: '薪资带宽',
      queryEmbedding: [0.0, 0.0, 0.05, 0.99],
      expectedDocIds: [],
      expectAbstain: true,
    },
    {
      id: 'case-out-of-domain',
      principal: { tenantId: 'tenant-acme', roles: ['eng'] },
      queryText: '量子计算芯片低温制冷',
      queryEmbedding: [-0.8, -0.5, -0.2, 0.0],
      expectedDocIds: [],
      expectAbstain: true,
    },
  ]

  const report = evaluateHybridRag(index, goldenSet, { topK: 3 })
  assert.equal(report.recallAtK, 1)
  assert.equal(report.mrr, 1)
  assert.equal(report.abstentionPrecision, 1)
  assert.equal(report.abstentionRecall, 1)
  assert.equal(report.unauthorizedLeakCount, 0)
  console.log('Hybrid RAG Eval passed:', {
    recallAtK: report.recallAtK,
    mrr: report.mrr,
    abstentionRecall: report.abstentionRecall,
  })
}

runDemo()
```

### 评测门禁与工程校验要点

1. **为什么必须在 BM25 语料统计前做 ACL 过滤**：如果在全库计算 IDF 后再过滤，租户 A 可以通过观测稀有词的 BM25 得分变化反推租户 B 是否存在特定机密文档（IDF 侧信道泄漏）；先裁剪再计算可彻底隔离统计量与 Top-K 名额。
2. **为什么 RRF 不需要跨路分数归一化**：BM25（无界正实数）与余弦相似度（`[-1, 1]`）量纲完全不同，直接加权极易受单路异常极值支配；RRF 只依赖排名的倒数（`1 / (60 + rank)`），对异常分值鲁棒且天然无需调参归一化。
3. **拒答门禁（Abstention）的双重保险**：仅靠 RRF 排名分不够——只要有一条文档排名第一，其 RRF 至少为 `1/61 ≈ 0.0164`；因此必须联合检查原始置信度（如 `maxDenseSimilarity` 或重排 Cross-Encoder 分数），防止无关查询强行返回 Top-1。
4. **存在性侧信道防护**：无权限文档与知识库完全不存在相关文档时，对外统一返回 `reason: 'low_confidence'`，仅在内部审计 `diagnostics.internalReason` 中区分 `no_accessible_documents` 与 `below_threshold`。

</AnswerReveal>

## 面试加分项（追问准备）

- **生产级向量库如何落地 Pre-filtering**：单表百万级规模可在 PostgreSQL + `pgvector` 中利用 `tenant_id` 分区或 GIN 倒排索引配合 HNSW 迭代扫描（Iterative Index Scan）；千万级以上可使用 Qdrant / Milvus 的 Payload Index 下推过滤，避免 HNSW 图遍历断链。
- **从检索评测走向端到端生成评测**：检索门禁通过（`Recall@K >= 0.9`、`unauthorizedLeakCount === 0`）后，再接入 LLM-as-a-Judge 评估上下文忠实度（Faithfulness）与引用锚点准确性，完整架构参见[企业级权限感知 RAG 知识库与评测系统](/system-design/#enterprise-rag)。
