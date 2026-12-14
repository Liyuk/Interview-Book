---
title: Architecture
---

# Architecture

<ChapterProgress category="architecture" />

说到架构，我认为单纯的“前端架构”很难独立完整匹配“系统架构师的职责”。
己方观点，欢迎讨论。

站在全栈工程、AI 应用与 FDE 驻场交付的视角，更贴近实战的架构能力体现为**端到端系统边界意识**——理解领域分层与防腐层、类型安全契约、多租户 Design System、渐进式灰度交付、边缘分发与全链路可观测性，而不是把架构窄化为“选哪个脚手架或状态库”。

## 领域边界与模块化分层

- Monorepo 与大型前端项目中，如何依据业务领域划分模块边界并强制约束单向依赖方向（如 UI 层 → 领域模型 → 基础设施层）？
- BFF（Backend for Frontend）层与端到端类型安全契约（如 OpenAPI / tRPC / GraphQL Codegen）如何降低跨团队联调与接口演进成本？
- 当单页应用膨胀到数十个业务域时，如何平衡“统一基础设施复用的收益”与“耦合导致发布慢的代价”？

## Design System 与资产治理

- 企业级 Design System 中，Design Token 如何实现从 Figma 到 CSS Variables / 多端组件库（Web / Mobile）的自动化同步？
- 为什么现代组件库普遍转向 Headless UI（无头逻辑层）与样式层的解耦？这在可访问性与定制化之间提供了什么平衡？
- 公共组件库在多业务线同时接入时，如何通过语义化版本、Codemod 自动化迁移脚本与双版本共存策略管控 Breaking Changes？

## 微前端与大型应用拆分

- 微前端（如 Qiankun / Wujie）、Module Federation（模块联邦）与“独立部署 + 统一导航/网关路由”三种拆分方案各自的工程复杂度与取舍是什么？
- 运行时微前端如何处理 JS 沙箱隔离、CSS 样式污染、全局状态通信与路由同步问题？
- 跨子应用共享公共依赖（如 React/Vue 实例）时，如何避免版本漂移、重复打包与运行时冲突？

## 性能预算与可观测性体系

- 如何建设覆盖前端全链路的可观测性体系（性能 RUM、错误/白屏监控、接口耗时、用户行为追踪与 Release 版本归因）？
- Edge Computing（边缘计算）与多级缓存架构（CDN 静态缓存、Edge SSR/KV、浏览器缓存）如何协同优化全球访问的 TTFB？
- 如何在架构层面支持渐进式交付（Feature Flags 特性开关、灰度放量、金丝雀监控与秒级版本回滚）？

## 延伸阅读

- [互联网公司技术架构](https://github.com/davideuler/architecture.of.internet-product)
- [后端架构师技术图谱](https://github.com/xingshaocheng/architect-awesome)