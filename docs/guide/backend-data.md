---
title: Backend, API & Data
---

# Backend, API & Data

<ChapterProgress category="backend-data" />

现代全栈、AI 应用与驻场交付（FDE）工程的核心瓶颈往往不在页面视图，而在 **API 契约稳定性、多租户安全隔离、零停机数据演进、异步一致性与高并发韧性**。本章聚焦后端服务与数据层在生产设计中的高频核心问题。

## API 契约与通信协议 {#api-contracts}

- REST、GraphQL 与 tRPC / OpenAPI 在端到端类型安全、N+1 查询控制、缓存友好性与跨团队协作中的取舍是什么？
- 游标分页（Cursor / Keyset Pagination）相比 `OFFSET/LIMIT` 分页在大表深度翻页与实时插入场景下解决了什么性能与一致性问题？
- API 版本演进与向后兼容策略（URI 版本、Header 协商、Additive Changes 扩展字段与 Deprecation 淘汰周期）如何设计？
- `Idempotency-Key` 幂等键机制如何配合状态机与数据库唯一约束，防止网络超时重试导致的重复创建与重复扣款？
- 企业级 Webhook 投递架构如何设计（异步队列解耦、指数退避重试、事件乱序控制与幂等消费边界）？
- 同步 HTTP、长轮询、SSE 与 WebSocket / gRPC 在全双工通信、代理穿透与长连接资源成本上有何差异？

<AnswerReveal title="查看本节核心考点、权衡矩阵与避坑速查">

| 协议 / 契约 | 类型安全与契约生成 | 缓存与 CDN 友好度 | 典型适用场景 | 高频踩坑 |
| --- | --- | --- | --- | --- |
| **REST + OpenAPI** | 需结合 OpenAPI Codegen / Zod | 极高（标准 HTTP GET 语义与 ETag） | 开放平台、跨语言网关、Webhook | 字段过度获取或端点爆炸 |
| **GraphQL** | 强 Schema（SDL + Codegen） | 较低（POST 为主，需 Persisted Queries） | 多端聚合视图、复杂关联图查询 | 深度嵌套与 N+1 拖垮数据库 |
| **tRPC** | 零代码生成端到端 TS 推断 | 需显式配合 Query Cache | 同仓库 TypeScript 全栈（Next / Hono） | 强耦合 TS 生态，难直接对外开放 |
| **gRPC** | Protobuf 强契约与二进制压缩 | 不支持浏览器直接 CDN 缓存 | 内部微服务高频低延迟 RPC | 浏览器直连需 gRPC-Web 代理 |

- **游标分页确定性 Tie-breaker**：不能只用非唯一的 `created_at` 做游标，必须使用复合键 `(created_at, id)` 配合 `WHERE (created_at, id) < ($1, $2) ORDER BY created_at DESC, id DESC LIMIT $3`，避免同毫秒并发写入导致翻页漏行或重复。
- **`Idempotency-Key` 载荷指纹校验**：幂等表除保存 `(tenant_id, idempotency_key)` 唯一键与最终响应快照外，必须记录 `request_hash`；若同一 Key 携带不同参数重放，应返回 `422` / `409` 而非静默返回旧响应。
- **Webhook 投递防雪崩**：出站投递必须按租户限流与熔断（防止慢客户占满 Worker），同时解析目标域名 IP 严防内网 SSRF 与 DNS Rebinding。

</AnswerReveal>

## 身份认证、授权与多租户安全 {#auth-multi-tenant}

- 服务端 Session（Redis / Cookie）与无状态 JWT + Refresh Token 轮换（Rotation）在即时吊销、横向扩展与安全边界上有何权衡？
- OAuth 2.1、OIDC（OpenID Connect）与 PKCE 授权码流程如何防范授权码拦截、重放与 CSRF 攻击？
- Passkeys / WebAuthn（FIDO2 无密码凭证）与 OAuth 2.1（如 DPoP / mTLS 发送方约束令牌）如何协同实现防钓鱼认证与 Token 防劫持？
- RBAC、ABAC 与 ReBAC（如 Google Zanzibar 关系型权限模型）在复杂多租户与资源级细粒度授权下如何选型？
- PostgreSQL 多租户隔离（共享库 + Row-Level Security 行级安全策略、独立 Schema、独立实例）在连接池复用、防越权泄漏与迁移成本上有何差异？
- 对外 Webhook 与 API 密钥治理如何实现 HMAC-SHA256 签名防篡改、时间戳窗口防重放与双密钥平滑轮换（Zero-Downtime Key Rotation）？
- 密码哈希（Argon2id / bcrypt + Salt）、敏感字段信封加密（Envelope Encryption）与最小权限原则如何在服务端全链路落地？

<AnswerReveal title="查看本节核心考点、权衡矩阵与避坑速查">

| 模型 / 隔离层 | 核心判定依据 | 查询与扩展性 | 典型适用边界 | 常见越权漏洞 |
| --- | --- | --- | --- | --- |
| **RBAC** | 用户 -> 角色 -> 权限集 | 简单直接，JWT 可携带角色 | 后台管理、粗粒度功能菜单控制 | 无法表达「仅编辑自己创建的文档」 |
| **ABAC** | 主体/资源/环境属性策略 | 策略引擎可动态评估，难走 DB 索引 | 合规审计、地域/时间/密级动态规则 | 策略规则冲突难排查，审计链路长 |
| **ReBAC (Zanzibar)** | 主体与资源的关系图元组 | 支持文件夹继承与团队嵌套，需图检查缓存 | 协同文档、Drive/Git 仓库级分享权限 | 关系递归查询延迟与缓存失效一致性 |
| **PostgreSQL RLS** | `current_setting('app.tenant_id')` | 单库连接池极佳，索引需带 `tenant_id` | B2B SaaS 标准多租户隔离 | 使用超级用户连接或 `SET` 跨请求污染 |

- **Refresh Token 轮换与重放检测**：每次刷新使旧 Refresh Token 立即失效并签发新家族 Token；一旦检测到已失效的旧 Token 被再次使用，立即吊销整个 Token Family 强制重新登录。
- **WebAuthn + DPoP 防劫持**：WebAuthn 通过浏览器校验 `rpId` 原生免疫钓鱼域名；DPoP 让 Access Token 绑定客户端私钥签名，即使令牌泄漏也无法在其他设备重放。
- **RLS 连接池防串租户**：配合 PgBouncer 事务池模式时，务必使用事务级 `SET LOCAL app.tenant_id = '...'` 而非会话级 `SET`，杜绝连接复用把上一请求租户上下文带入下一请求。

</AnswerReveal>

## 数据库建模、事务与零停机迁移 {#database-migrations}

- B-Tree、GIN（倒排索引，用于 JSONB 与全文检索）及复合索引最左前缀原则如何结合 `EXPLAIN ANALYZE` 定位全表扫描与回表瓶颈？
- 数据库事务隔离级别（Read Committed、Repeatable Read、Serializable）与 MVCC 如何处理脏读、幻读与写偏斜（Write Skew）异常？
- 悲观锁（`SELECT ... FOR UPDATE` / `SKIP LOCKED`）与乐观锁（版本号 / CAS）在高并发抢占与长事务场景下如何选择？
- Expand-Contract（扩展-迁移-收缩）零停机数据库迁移如何避免 `ALTER TABLE` 长时间锁表并保障新旧版本应用代码灰度共存？
- 金融、计费与合规审计场景下，为什么采用 Append-Only 不可变账本（Ledger）建模而非直接 `UPDATE` 余额字段？
- 高频写入与冷热数据分离场景下，表分区（Range Partitioning）、归档清理与读写分离主从延迟（Replication Lag）如何治理？
- PostgreSQL Unified Stack（单库统一承接 OLTP + JSONB + `pgvector` + `SKIP LOCKED` 队列 + RLS）的工程甜点是什么？数据规模与查询模式达到什么阈值时必须拆出 DuckDB / ClickHouse / 专用 Kafka？
- [Local-First Sync Engines（Zero / ElectricSQL / PowerSync）](/system-design/#local-first-sync) 如何实现客户端增量同步、乐观变更写入与服务端权威权限/冲突校对？

<AnswerReveal title="查看本节核心考点、权衡矩阵与避坑速查">

| 隔离级别（PG 实现） | 脏读 | 不可重复读 | 幻读 | 写偏斜（Write Skew） | 工程成本与适用场景 |
| --- | --- | --- | --- | --- | --- |
| **Read Committed** | 无 | 可能 | 可能 | 可能 | PG 默认级别，吞吐最高；需显式 `FOR UPDATE` 或原子 `UPDATE` |
| **Repeatable Read** | 无 | 无（快照读） | 无 | **可能** | 报表统计、多语句一致快照；更新冲突需捕获 `40001` 重试 |
| **Serializable (SSI)** | 无 | 无 | 无 | **无** | 强资金/库存/排班约束；吞吐下降且应用层必须做幂等重试 |

- **零停机 Expand-Contract 四步法**：① **Expand** 新增可空列或新表并建 `CREATE INDEX CONCURRENTLY`；② **Dual-Write** 应用层双写新旧字段并分批回填历史数据；③ **Switch** 切读新字段并下线旧列写入；④ **Contract** 观察期后删除旧列。严禁在生产大表直接执行 `ADD COLUMN ... NOT NULL DEFAULT`（老版本全表重写）或无 `LOCK_TIMEOUT` 的 `ALTER`。
- **PostgreSQL 统一栈拆分红线**：中小规模（百 GB 级、万级 TPS 内）用 PG 单库可大幅减少跨系统一致性与运维复杂度；当出现**大宽表十亿行 OLAP 扫描（拆 DuckDB / ClickHouse）**、**高频吞吐十万 msg/s 削峰（拆 Kafka / Redpanda）**或**亿级向量低延迟召回（拆专用向量引擎）**时再拆分。
- **Local-First 写路径边界**：本地 SQLite / IndexedDB 仅作「乐观响应视图 + Mutation Queue」，真实权限校验（RLS）与跨用户冲突裁决必须由服务端权威 Rebase 决定，禁止客户端直改服务端同步表。

</AnswerReveal>

## 缓存、队列与异步一致性 {#cache-queues}

- Cache-Aside、Write-Through 与 Write-Behind 策略在数据一致性、写放大与延迟双删 / CDC（Binlog 订阅）补偿上有何差异？
- 缓存穿透（布隆过滤器 / 空值缓存）、缓存击穿（Singleflight 互斥回源）与缓存雪崩（随机 TTL + 本地多级缓存兜底）的防护矩阵是什么？
- Redis 分布式锁（`SET NX PX` + Lua 释放校验 + Fencing Token）的正确性边界是什么？为什么锁机制仍无法替代数据库唯一约束或版本号？
- 消息队列 At-Least-Once 投递语义下，如何通过幂等消费者、Poison Pill 异常消息隔离与 DLQ（死信队列）重放保障最终一致性？
- Transactional Outbox（事务发件箱）模式如何与 Polling / CDC（Debezium）配合，解决“本地库提交成功但发 MQ 失败”的双写一致性难题？
- [全栈/分布式机试：持久化工作流引擎与 Saga 补偿状态机（Durable Execution）](/coding/durable-workflow)：Temporal / Cloudflare Workflows / Restate 基于事件历史的确定性 Replay 与「Queue + Cron + 状态表」的本质区别与适用边界是什么？
- 延迟任务与定时调度（时间轮、Redis ZSet、MQ 延迟队列与分片扫表）在触发精度、海量积压与故障恢复上有何权衡？

<AnswerReveal title="查看本节核心考点、权衡矩阵与避坑速查">

| 异步编排方案 | 状态持久化方式 | 故障恢复语义 | 适用场景 | 核心约束与坑点 |
| --- | --- | --- | --- | --- |
| **Queue + 状态表 + Cron** | 业务 DB 手工维护状态机 | 需自研锁超时扫描与补偿 | 简单单跳异步通知、发邮件 | 多步跨服务编排时状态转换散落、极难排查 |
| **Transactional Outbox** | 同库事务写入 `outbox` 表 | 保证事件不丢，下游需幂等 | 本地事务提交后可靠广播领域事件 | 需配合 CDC/Relay 轮询与定期表清理归档 |
| **Durable Execution (Temporal/Restate)** | 引擎持久化 Step 结果日志，崩溃后确定性 Replay | 代码即状态机，自动补偿与长休眠 | 长耗时 Agent、支付 Saga、多周审批流 | **Workflow 主函数必须确定性**：禁止裸调 `Date.now()` / `Math.random()` / 非受控 I/O，必须包在 Step/Activity 中 |

- **分布式锁不是最终正确性保障**：GC STW 或网络分区会导致锁提前过期（两个持锁者并发写），因此下游资源写入必须携带单调递增的 **Fencing Token** 或由数据库 `WHERE version = ?` / 唯一索引兜底。
- **Cache-Aside 一致性基线**：写库后再删缓存（而非更新缓存）可避免并发写乱序覆盖；对强一致窗口敏感的读写，可结合短 TTL + Binlog/Logical Replication 异步失效兜底。

</AnswerReveal>

## 高并发防护与服务韧性 {#resilience-concurrency}

- 令牌桶（Token Bucket）、漏桶与分布式滑动窗口限流（Redis + Lua）各自适合应对突发流量还是平滑整形？
- 熔断器（Circuit Breaker 三态切换）、舱壁隔离（Bulkhead 线程池/信号量隔离）与自适应降级如何防止雪崩级联故障？
- 分布式调用链中的超时传播（Timeout Propagation / Deadline）、重试风暴防护（Jitter + Retry Budget）与背压（Backpressure）控制如何设计？
- 线上数据库 / Redis 连接池耗尽（Connection Pool Exhaustion）的常见诱因与排查路径（慢查询阻塞、长事务未释放、PgBouncer 事务模式限制）是什么？
- 生产服务优雅停机（Graceful Shutdown：`SIGTERM` 摘流、排空在途请求、关闭连接池与刷盘）及健康检查（Liveness vs Readiness）如何落地？

<AnswerReveal title="查看本节核心考点、权衡矩阵与避坑速查">

| 防护机制 | 核心作用 | 关键参数与实现 | 典型误用 |
| --- | --- | --- | --- |
| **令牌桶（Token Bucket）** | 允许受控突发，限制平均速率 | 容量 `capacity` + 填充率 `refillRate`（Redis Lua 原子扣减） | 多实例各自本地限流导致总量放大 N 倍 |
| **熔断器（Circuit Breaker）** | 下游持续异常时快速失败止损 | Closed → Open（错误率/慢调用阈值）→ Half-Open 探活 | 阈值无最小样本数限制，低流量偶发报错误熔断 |
| **舱壁隔离（Bulkhead）** | 隔离慢依赖，避免耗尽全站线程/连接 | 按下游或租户限制最大并发槽位（Semaphore） | 所有第三方共享同一默认 HTTP Agent / 连接池 |
| **Deadline + Retry Budget** | 防止已超时请求继续占用下游算力 | 透传剩余截止时间；重试配额不超过正常流量的 10%~20% | 每层固定 3 次重试造成指数级**重试风暴**（`3^n`） |

- **连接池耗尽黄金排查三步**：① 查应用侧是否在 `BEGIN` 事务内调用外部 HTTP/LLM（事务未提交占死 DB 连接）；② 查 DB 侧 `pg_stat_activity` 中 `idle in transaction` 与锁等待链；③ 查 Serverless / 多实例总连接数是否超 `max_connections`，接入 PgBouncer `transaction` 池模式。
- **优雅停机顺序**：收到 `SIGTERM` 后先让 `/readyz` 返回 `503`（通知 K8s/LB 摘流并等待 `preStop` 缓冲窗口），拒绝新请求后排空在途请求与 SSE 流，最后关闭 DB/Redis 连接池并刷新日志/指标缓冲。

</AnswerReveal>
