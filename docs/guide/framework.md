---
title: Framework
---

# Framework

<ChapterProgress category="framework" />

现代全栈应用框架已经从早期的“模板渲染与 DOM 操作封装”演进到“细粒度调度、编译期优化、服务端组件（RSC）与边缘全栈渲染”。本章聚焦 React 18/19、Vue 3、现代元框架渲染架构以及 Node.js / Edge Runtime 的核心机制，衔接客户端交互与服务端接口、AI 流式输出及驻场集成运行时。

## React 18 / 19

- Hooks 的底层链表存储结构与调用规则（为什么不能在条件/循环中调用）是什么？如何排查和规避过期闭包（Stale Closure）陷阱？
- React Fiber 架构为什么将树递归改为链表可中断遍历？双缓存树（`current` 与 `workInProgress`）与时间切片调度的核心机制是什么？
- Concurrent Rendering 并发渲染中 `useTransition` 与 `useDeferredValue` 如何区分高优先级交互与低优先级视图更新？
- React Suspense 与流式 SSR（`renderToPipeableStream`）如何配合实现按边界逐步展示与选择性注水（Selective Hydration）？
- React Server Components（RSC）与 Server Actions 的执行边界是什么？它们与传统 SSR 有何本质区别？
- 现代 React 状态管理如何在 Context、Zustand、Jotai、Redux Toolkit 与服务端状态库（TanStack Query）之间做架构选型？
- React Diff 算法的同级比较假设、列表 `key` 的作用，以及 `React.memo` / `useMemo` / React Compiler 的自动记忆化演进是什么？
  - 官方参考：[React 官方文档](https://react.dev/)

## Vue 3

- Vue 3 基于 `Proxy` 与 `Reflect` 的响应式系统如何完成依赖收集（`track`）与派发更新（`trigger`）？相比 Vue 2 的 `Object.defineProperty` 解决了哪些限制？
- Composition API 相比 Options API 在逻辑复用、类型推导（TypeScript）与 Tree-shaking 上有哪些优势？`ref` 与 `reactive` 的取舍原则是什么？
- `computed`、`watch` 与 `watchEffect` 的缓存机制、依赖追踪时机与清理副作用（`onCleanup`）差异是什么？
- Vue 的 `nextTick` 异步更新队列如何基于微任务批处理同一 Tick 内的多次状态变更？
- Vue 3 编译器做了哪些编译期优化（静态提升 HoistStatic、PatchFlags 靶向更新、事件缓存、Block Tree）？
- Pinia 相比 Vuex 在模块组织、TypeScript 支持与 DevTools 调试上有哪些改进？
  - 官方参考：[Vue 官方文档](https://vuejs.org/)

## 现代元框架与渲染架构

- CSR、SSR、SSG、ISR、Streaming SSR 与 Islands（孤岛）架构各自的适用场景、TTFB 与交互就绪指标权衡是什么？
- Next.js（App Router）、Nuxt 3 与 Astro 等现代元框架在路由约定、数据获取边界与零 JS 静态输出上有何设计差异？
- 什么是 Hydration（水合/注水）不一致错误？常见诱因（如时区、随机数、浏览器扩展、无效 HTML 嵌套）及排查思路是什么？

## Wheel

一系列教你如何徒手造轮子的文章，来自 `@Tristan` 的高质量翻译与实践拆解，适合串联起框架底层核心模块：

- [项目结构](https://github.com/Troland/writing-a-javascript-framework/wiki/1.%E9%A1%B9%E7%9B%AE%E7%BB%93%E6%9E%84)
- [执行时间](https://github.com/Troland/writing-a-javascript-framework/wiki/2.%E6%89%A7%E8%A1%8C%E6%97%B6%E9%97%B4)
- [代码运行沙箱](https://github.com/Troland/writing-a-javascript-framework/wiki/3.%E4%BB%A3%E7%A0%81%E8%BF%90%E8%A1%8C%E6%B2%99%E7%AE%B1)
- [数据绑定简介](https://github.com/Troland/writing-a-javascript-framework/wiki/4.%E6%95%B0%E6%8D%AE%E7%BB%91%E5%AE%9A%E7%AE%80%E4%BB%8B)
- [基于 ES6 代理的数据绑定](https://github.com/Troland/writing-a-javascript-framework/wiki/5.%E5%9F%BA%E4%BA%8E-ES6-%E4%BB%A3%E7%90%86%E7%9A%84%E6%95%B0%E6%8D%AE%E7%BB%91%E5%AE%9A)
- [自定义元素](https://github.com/Troland/writing-a-javascript-framework/wiki/6.%E8%87%AA%E5%AE%9A%E4%B9%89%E5%85%83%E7%B4%A0)
- [客户端路由](https://github.com/Troland/writing-a-javascript-framework/wiki/7.%E5%AE%A2%E6%88%B7%E7%AB%AF%E8%B7%AF%E7%94%B1)

## Node.js 与 Edge Runtime

- Node.js 事件循环（libuv 六个阶段）与浏览器 Event Loop 的核心差异是什么？`process.nextTick` 与微任务的执行顺序如何？
- Node.js Stream 背压（Backpressure）机制如何防止大文件/高并发场景下的内存溢出？Node Streams 与 Web Streams API 如何互操作？
- Node.js 中 ESM 与 CommonJS 互操作（`package.json` `exports` 条件导出、双模块包发布）的常见陷阱与最佳实践是什么？
- Edge Runtime（Cloudflare Workers、Vercel Edge）与传统 Node.js 服务器在冷启动、Web Standards API 兼容与 Node 原生模块限制上有何差异？
- Node.js 服务进程管理、内存泄漏排查（Heap Snapshot / 火焰图）与优雅停机（Graceful Shutdown）的工程实践是什么？
  - 延伸阅读：[Node.js 面试知识指南](https://elemefe.github.io/node-interview/#/sections/zh-cn/) · [micro npm packages](https://github.com/parro-it/awesome-micro-npm-packages)

## 跨端与浏览器新能力

- WebAssembly（Wasm）在音视频转码、CAD/图像算法与浏览器沙箱计算中的定位是什么？它和 JS 的通信开销如何控制？
- PWA（Service Worker + Cache API + Web App Manifest）在离线缓存策略与推送通知上的工程收益与局限是什么？
- 现代浏览器中 WebGPU、Canvas 2D 与 SVG 在大规模数据可视化与图形编辑场景下如何选型？
