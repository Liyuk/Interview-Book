---
title: 手写题与实战机试总览
difficulty: intermediate
section: Coding Challenges
---

# 手写题与实战机试总览

<ChapterProgress category="coding" />

现代前端、全栈与 AI 工程面试中的编码考察，早已从单一的 API 默写转向**工程约束建模、外部集成安全性、边界条件处理、并发控制与现场排障能力**。本专题分为「全栈 / AI / FDE 实战机试」与「核心原理手写与算法」两大模块，所有核心编码题解均提供模块化 TypeScript 参考实现，并配有可折叠交互面板方便先思考、后对照。

## 全栈 / AI / FDE 实战机试

| 专题 | 难度 | 核心考察维度 | 入口 |
| --- | --- | --- | --- |
| 幂等 Webhook 处理器与限流器（45 分钟机试） | 高级（Advanced） | HMAC-SHA256 常量时间验签、抗重放窗口、幂等状态机、租户令牌桶限流 | [幂等 Webhook 处理器与限流器](/coding/webhook-idempotency) |
| 可中断 Tool-Calling Agent 循环（45 分钟机试） | 高级（Advanced） | `AbortSignal` 取消与单步超时、步数/Token 预算护栏、参数校验、副作用审批、退避重试 | [可中断 Tool-Calling Agent 循环](/coding/agent-tool-loop) |
| FDE 现场排障：全链路故障定位与止血实战 | 高级（Advanced） | 代理头与 SSO 重定向循环、SSE 流式缓冲与断连烧钱、Webhook 并发双倍入账 | [FDE 现场排障实战](/coding/live-debugging) |
| 内存文件管理系统（45 分钟机试） | 高级（Advanced） | 树形 VFS 建模、导航历史栈、文件游标与倒排索引检索 | [内存文件管理系统](/coding/file-manager) |

## 核心原理手写与算法

- [Fisher–Yates 乱序算法](/coding/shuffle)：概率均等性数学证明、原地置换与 10 万次蒙特卡洛分布校验
- [异步并发、Promise 与重试控制](/coding/async-and-promise)：`Promise.all` / `allSettled`、有界并发池调度、超时取消与指数退避
- [手写 Events 发布订阅系统](/Collection/Events)：`on` / `off` / `once` / `trigger` 的事件注册表、上下文绑定与解耦设计
- [手写模板引擎](/Collection/Template)：正则匹配替换、XSS HTML 转义与编译期 AST 演进思路
- [柯里化 Currying](/Collection/Currying)：延迟计算、参数复用、手写 `bind` 与反柯里化
- [函数记忆与缓存（Memoization）](/Collection/memorization)：闭包缓存、Key 构造边界与递归优化

## 刷题与机试自检清单

1. **先明确接口契约与错误语义**：参数校验、异常类型、HTTP 状态码与返回值约定（同步抛出还是返回结构化错误）。
2. **先跑通核心路径，再补边界用例**：空输入、重复投递、并发竞态、外部取消信号与资源释放。
3. **写完主动复杂度分析与自测用例**：能口头证明时间/空间复杂度及安全边界，并写出可运行的最小验证断言。
