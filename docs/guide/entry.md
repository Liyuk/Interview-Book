---
title: Entry
---

# Entry

围绕全栈工程、AI 应用与驻场交付（FDE）的 **MECE 六大能力域**，入门阶段建议先把知识主干分成四条主线建立全局坐标：

- **客户端与现代 Web**：HTML / CSS / JavaScript & TypeScript、React / Vue 与元框架运行时
- **后端、API 与数据层**：接口契约、认证与多租户隔离、数据库事务/迁移、缓存队列与高并发韧性
- **工程化与云原生运维**：构建打包、Monorepo、测试门禁、容器/边缘部署与 OpenTelemetry 可观测性
- **AI 系统与 FDE 交付**：流式 Agentic UI、混合检索 RAG、Tool-Calling 容错、企业集成与 Live Debugging 现场排障

学习时既要对照一手权威文档建立准确心智模型，也要通过 [手写与实战机试](/coding/) 在真实代码里验证边界条件。

## 官方权威与核心资料

入门和查漏补缺时，优先以一手官方文档和长期维护的经典手册为准，避免被过时二手文章误导：

- [MDN Web Docs](https://developer.mozilla.org/zh-CN/docs/Web)：Web 平台最全面的权威参考（HTML / CSS / Web API / HTTP）。
- [现代 JavaScript 教程](https://zh.javascript.info/)：结构清晰的 JavaScript 现代教程，从基础语法到 Promise、事件循环与浏览器 DOM 覆盖完整。
- [web.dev](https://web.dev/)：Google 维护的现代 Web 性能、Core Web Vitals、无障碍与渐进式能力实践指南。
- [TypeScript 官方文档](https://www.typescriptlang.org/docs/)：系统理解类型收窄、泛型、工具类型与工程配置的一手资料。
- [PostgreSQL 官方文档](https://www.postgresql.org/docs/current/)：深入理解索引、事务隔离级别、MVCC、锁与行级安全策略（RLS）的权威手册。
- [OWASP Top 10 & API Security](https://owasp.org/)：Web 与 API 安全威胁模型、鉴权防线与合规实践的一手标准。
- [Anthropic Engineering & Agent 文档](https://www.anthropic.com/engineering)：理解 Tool Use、Agent 循环控制、上下文工程与评测方法论的一手工程参考。

## 面试与综合知识地图

关于非技术沟通、简历与算法面试流程的综合整理，可参考：

> [yangshun/tech-interview-handbook](https://github.com/yangshun/tech-interview-handbook)

## Interesting

关于 JavaScript 语言机制里的细节，可以看看冴羽的系列专题，代码实现和推导过程非常完整：

> [冴羽的博客](https://github.com/mqyqingfeng/Blog)

《前端要给力之系列》是一系列非常有趣的文章，同时讲得非常深入：

> [前端要给力之系列](/Collection/Geili)

如果你喜欢看一些函数式编程、编译原理之类的内容，可以看看何幻的专栏做进一步的延伸学习：

> [业余程序员的个人修养](https://zhuanlan.zhihu.com/self-discipline)

## Recommend

这份仓库涵盖的计算机基础非常扎实，系统梳理了**计算机网络、操作系统、算法、面向对象、数据库、分布式与常用工具**等核心方向，与本书的 [Backend, API & Data](/guide/backend-data) 及 [Foundation](/guide/foundation) 一脉相承：

> [CyC2018/Interview-Notebook](https://github.com/CyC2018/Interview-Notebook)

完成核心技术栈梳理后，还可以结合 [AI Systems & Agents](/guide/ai-systems) 与 [Forward Deployed Engineering (FDE)](/guide/fde) 补齐端到端工程与真实客户现场交付视角。
