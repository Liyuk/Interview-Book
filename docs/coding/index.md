---
title: 手写题与实战机试总览
difficulty: intermediate
section: Coding Challenges
---

# 手写题与实战机试总览

<ChapterProgress category="coding" />

现代全栈、AI 与 FDE 工程面试中的编码考察，早已从单一的 API 默写转向**工程约束建模、外部集成安全性、边界条件处理、故障恢复与 Agent 护栏**。本专题收录 **9 篇实战机试与核心原理题解**（搭配 `/Collection/` 延伸手写），所有 8 个代码机试均提供纯 TypeScript 严格模式参考实现与自测断言，支持先折叠思考，也可直接在本地一键运行验证：

```bash
npm run lab -- --list              # 查看全部可运行机试清单
npm run lab -- mcp-sandbox-guard   # 运行指定机试的 TypeScript 自测断言
npm run test:labs                  # 顺序跑通全部 8 个可运行机试
```

## 全栈 · AI · FDE 实战机试（6 篇）

| 专题 | 难度 | 核心考察维度 | 入口 |
| --- | --- | --- | --- |
| 幂等 Webhook 处理器与限流器（45 分钟机试） | 高级（Advanced） | HMAC-SHA256 常量时间验签、抗重放窗口、幂等状态机、租户令牌桶限流 | [幂等 Webhook 处理器与限流器](/coding/webhook-idempotency) |
| 可中断 Tool-Calling Agent 循环（45 分钟机试） | 高级（Advanced） | `AbortSignal` 取消与单步超时、步数/Token 预算护栏、参数校验、副作用审批、退避重试 | [可中断 Tool-Calling Agent 循环](/coding/agent-tool-loop) |
| BM25 + 向量 RRF 混合检索、ACL 过滤与 Eval 评分器 | 高级（Advanced） | 强制 ACL 前置过滤、BM25 + 余弦相似度、RRF 融合与拒答门禁、Recall@K / MRR 评测 | [混合检索、ACL 与 Eval 评分器](/coding/hybrid-rag-eval) |
| 持久化工作流引擎与 Saga 补偿状态机 | 高级（Advanced） | `StepStore` 持久化、确定性重放（Replay）、幂等键与退避重试、逆序 LIFO Saga 补偿 | [持久化工作流与 Saga 补偿](/coding/durable-workflow) |
| MCP 工具注册表与沙箱权限门禁（Agent 安全机试） | 高级（Advanced） | SHA-256 防投毒/Rug-Pull 固定、路径越权与 SSRF 拦截、分级审批、会话预算与脱敏审计 | [MCP 工具注册表与沙箱门禁](/coding/mcp-sandbox-guard) |
| FDE 现场排障：全链路故障定位与止血实战 | 高级（Advanced） | 代理头与 SSO 重定向循环、SSE 流式缓冲与断连烧钱、Webhook 并发双倍入账 | [FDE 现场排障实战](/coding/live-debugging) |

## 经典数据结构、异步与工程手写（3 篇 + Collection 延伸）

- [内存文件管理系统（45 分钟机试）](/coding/file-manager)：树形 VFS 建模、导航历史栈、文件游标与倒排索引检索
- [异步并发、Promise 与重试控制](/coding/async-and-promise)：`Promise.all` / `allSettled`、有界并发池调度、超时取消与指数退避
- [Fisher–Yates 乱序算法](/coding/shuffle)：概率均等性数学证明、原地置换与 10 万次蒙特卡洛分布校验
- [手写 Events 发布订阅系统](/Collection/Events)：`on` / `off` / `once` / `trigger` 的事件注册表、上下文绑定与解耦设计
- [手写模板引擎](/Collection/Template)：正则匹配替换、XSS HTML 转义与编译期 AST 演进思路
- [柯里化 Currying](/Collection/Currying)：延迟计算、参数复用、手写 `bind` 与反柯里化
- [函数记忆与缓存（Memoization）](/Collection/memorization)：闭包缓存、Key 构造边界与递归优化

## 刷题与机试自检清单

1. **先明确接口契约与错误语义**：参数校验、异常类型、HTTP 状态码与返回值约定（同步抛出还是返回结构化错误）。
2. **先跑通核心路径，再补边界用例**：空输入、重复投递、并发竞态、外部取消信号与资源释放。
3. **写完主动复杂度分析与自测用例**：能口头证明时间/空间复杂度及安全边界，并写出可运行的最小验证断言。
