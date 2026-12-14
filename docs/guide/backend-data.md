---
title: Backend, API & Data
---

# Backend, API & Data

<ChapterProgress category="backend-data" />

现代全栈、AI 应用与驻场交付（FDE）工程的核心瓶颈往往不在页面视图，而在 **API 契约稳定性、多租户安全隔离、零停机数据演进、异步一致性与高并发韧性**。本章聚焦后端服务与数据层在生产设计中的高频核心问题。

## API 契约与通信协议

- REST、GraphQL 与 tRPC / OpenAPI 在端到端类型安全、N+1 查询控制、缓存友好性与跨团队协作中的取舍是什么？
- 游标分页（Cursor / Keyset Pagination）相比 `OFFSET/LIMIT` 分页在大表深度翻页与实时插入场景下解决了什么性能与一致性问题？
- API 版本演进与向后兼容策略（URI 版本、Header 协商、Additive Changes 扩展字段与 Deprecation 淘汰周期）如何设计？
- `Idempotency-Key` 幂等键机制如何配合状态机与数据库唯一约束，防止网络超时重试导致的重复创建与重复扣款？
- 企业级 Webhook 投递架构如何设计（异步队列解耦、指数退避重试、事件乱序控制与幂等消费边界）？
- 同步 HTTP、长轮询、SSE 与 WebSocket / gRPC 在全双工通信、代理穿透与长连接资源成本上有何差异？

## 身份认证、授权与多租户安全

- 服务端 Session（Redis / Cookie）与无状态 JWT + Refresh Token 轮换（Rotation）在即时吊销、横向扩展与安全边界上有何权衡？
- OAuth 2.1、OIDC（OpenID Connect）与 PKCE 授权码流程如何防范授权码拦截、重放与 CSRF 攻击？
- RBAC、ABAC 与 ReBAC（如 Google Zanzibar 关系型权限模型）在复杂多租户与资源级细粒度授权下如何选型？
- PostgreSQL 多租户隔离（共享库 + Row-Level Security 行级安全策略、独立 Schema、独立实例）在连接池复用、防越权泄漏与迁移成本上有何差异？
- 对外 Webhook 与 API 密钥治理如何实现 HMAC-SHA256 签名防篡改、时间戳窗口防重放与双密钥平滑轮换（Zero-Downtime Key Rotation）？
- 密码哈希（Argon2id / bcrypt + Salt）、敏感字段信封加密（Envelope Encryption）与最小权限原则如何在服务端全链路落地？

## 数据库建模、事务与零停机迁移

- B-Tree、GIN（倒排索引，用于 JSONB 与全文检索）及复合索引最左前缀原则如何结合 `EXPLAIN ANALYZE` 定位全表扫描与回表瓶颈？
- 数据库事务隔离级别（Read Committed、Repeatable Read、Serializable）与 MVCC 如何处理脏读、幻读与写偏斜（Write Skew）异常？
- 悲观锁（`SELECT ... FOR UPDATE` / `SKIP LOCKED`）与乐观锁（版本号 / CAS）在高并发抢占与长事务场景下如何选择？
- Expand-Contract（扩展-迁移-收缩）零停机数据库迁移如何避免 `ALTER TABLE` 长时间锁表并保障新旧版本应用代码灰度共存？
- 金融、计费与合规审计场景下，为什么采用 Append-Only 不可变账本（Ledger）建模而非直接 `UPDATE` 余额字段？
- 高频写入与冷热数据分离场景下，表分区（Range Partitioning）、归档清理与读写分离主从延迟（Replication Lag）如何治理？

## 缓存、队列与异步一致性

- Cache-Aside、Write-Through 与 Write-Behind 策略在数据一致性、写放大与延迟双删 / CDC（Binlog 订阅）补偿上有何差异？
- 缓存穿透（布隆过滤器 / 空值缓存）、缓存击穿（Singleflight 互斥回源）与缓存雪崩（随机 TTL + 本地多级缓存兜底）的防护矩阵是什么？
- Redis 分布式锁（`SET NX PX` + Lua 释放校验 + Fencing Token）的正确性边界是什么？为什么锁机制仍无法替代数据库唯一约束或版本号？
- 消息队列 At-Least-Once 投递语义下，如何通过幂等消费者、Poison Pill 异常消息隔离与 DLQ（死信队列）重放保障最终一致性？
- Transactional Outbox（事务发件箱）模式如何与 Polling / CDC（Debezium）配合，解决“本地库提交成功但发 MQ 失败”的双写一致性难题？
- 延迟任务与定时调度（时间轮、Redis ZSet、MQ 延迟队列与分片扫表）在触发精度、海量积压与故障恢复上有何权衡？

## 高并发防护与服务韧性

- 令牌桶（Token Bucket）、漏桶与分布式滑动窗口限流（Redis + Lua）各自适合应对突发流量还是平滑整形？
- 熔断器（Circuit Breaker 三态切换）、舱壁隔离（Bulkhead 线程池/信号量隔离）与自适应降级如何防止雪崩级联故障？
- 分布式调用链中的超时传播（Timeout Propagation / Deadline）、重试风暴防护（Jitter + Retry Budget）与背压（Backpressure）控制如何设计？
- 线上数据库 / Redis 连接池耗尽（Connection Pool Exhaustion）的常见诱因与排查路径（慢查询阻塞、长事务未释放、PgBouncer 事务模式限制）是什么？
- 生产服务优雅停机（Graceful Shutdown：`SIGTERM` 摘流、排空在途请求、关闭连接池与刷盘）及健康检查（Liveness vs Readiness）如何落地？
