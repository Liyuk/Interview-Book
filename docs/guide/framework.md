---
title: Framework
---

# Framework

<ChapterProgress category="framework" />

现代全栈应用框架已经从早期的“模板渲染与 DOM 操作封装”演进到“细粒度调度、编译期优化、服务端组件（RSC）与边缘全栈渲染”。本章聚焦 React 18/19、Vue 3、现代元框架渲染架构以及 Node.js / Edge Runtime 的核心机制，衔接客户端交互与服务端接口、AI 流式输出及驻场集成运行时。

## React 18 / 19 {#react}

- Hooks 的底层链表存储结构与调用规则（为什么不能在条件/循环中调用）是什么？如何排查和规避过期闭包（Stale Closure）陷阱？
- React Fiber 架构为什么将树递归改为链表可中断遍历？双缓存树（`current` 与 `workInProgress`）与时间切片调度的核心机制是什么？
- Concurrent Rendering 并发渲染中 `useTransition` 与 `useDeferredValue` 如何区分高优先级交互与低优先级视图更新？
- React Suspense 与流式 SSR（`renderToPipeableStream`）如何配合实现按边界逐步展示与选择性注水（Selective Hydration）？
- React Server Components（RSC）与 Server Actions 的执行边界是什么？它们与传统 SSR 有何本质区别？
- 现代 React 状态管理如何在 Context、Zustand、Jotai、Redux Toolkit 与服务端状态库（TanStack Query）之间做架构选型？
- React Diff 算法的同级比较假设、列表 `key` 的作用，以及双缓存协调过程中的节点复用边界是什么？
- React 19 如何通过 `use()`、Actions（`useActionState`、`useOptimistic`）与 React Compiler 编译期自动记忆化取代大量手写 `useMemo`/`useCallback`，其生效前提与逃生舱是什么？
  - 官方参考：[React 官方文档](https://react.dev/)

<AnswerReveal title="查看本节核心考点、权衡矩阵与避坑速查">

| 选型 / 机制维度 | 核心定位与优势 | 常见陷阱与适用边界 |
| --- | --- | --- |
| `Context` vs `Zustand`/`Jotai` vs `TanStack Query` | Context 适合低频全局依赖注入；Zustand/Jotai 管客户端细粒度状态；Query 管服务端缓存与失效 | 切忌用高频变化的 `Context` 包裹根组件触发整树重渲染；服务端请求状态优先交给 Query |
| RSC vs 传统 SSR | RSC 仅在服务端执行、零客户端 Bundle 体积且直连数据层；SSR 仍需向客户端下发组件 JS 并注水 | RSC 不能直接用 `useState`/浏览器 API；Client Component 仅在交互叶子边界声明 `'use client'` |
| React 19 Actions + `useOptimistic` | 统一表单/异步提交的 `pending`、错误回滚、乐观 UI 与 Server Action 闭环 | 需配合 React 规则（纯渲染 + 不可变更新）；若直接突变 `props`/`state` 会导致 React Compiler 自动记忆化失效 |

- **Hooks 与并发避坑**：Hook 节点按调用顺序存在 Fiber `memoizedState` 单向链表中，条件分支会导致链表错位；异步回调中读取旧 `state` 需用函数式更新 `setCount(c => c + 1)` 或 `useEffectEvent` 规避 Stale Closure。
- **React Compiler 边界**：支持常规组件与 Hooks 的细粒度自动缓存，遇到三方非纯函数库（如直接操作实例突变）可通过 `'use no memo'` 局部退回。

</AnswerReveal>

## Vue 3 {#vue}

- Vue 3 基于 `Proxy` 与 `Reflect` 的响应式系统如何完成依赖收集（`track`）与派发更新（`trigger`）？相比 Vue 2 的 `Object.defineProperty` 解决了哪些限制？
- Composition API 相比 Options API 在逻辑复用、类型推导（TypeScript）与 Tree-shaking 上有哪些优势？`ref` 与 `reactive` 的取舍原则是什么？
- `computed`、`watch` 与 `watchEffect` 的缓存机制、依赖追踪时机与清理副作用（`onCleanup`）差异是什么？
- Vue 的 `nextTick` 异步更新队列如何基于微任务批处理同一 Tick 内的多次状态变更？
- Vue 3 编译器做了哪些编译期优化（静态提升 HoistStatic、PatchFlags 靶向更新、事件缓存、Block Tree）？
- Pinia 相比 Vuex 在模块组织、TypeScript 支持与 DevTools 调试上有哪些改进？
  - 官方参考：[Vue 官方文档](https://vuejs.org/)

<AnswerReveal title="查看本节核心考点、权衡矩阵与避坑速查">

| 原语 / 优化特性 | 底层机制与职责 | 常见踩坑与最佳实践 |
| --- | --- | --- |
| `ref` vs `reactive` | `ref` 通过 `.value` 属性拦截任意类型；`reactive` 用 `Proxy` 代理对象且不可整体替换引用 | 团队统一优先用 `ref`（或配合 `toRefs` 解构 `reactive`），避免直接解构导致响应性丢失 |
| `computed` vs `watch` vs `watchEffect` | `computed` 惰性求值并缓存；`watch` 显式侦听可拿新旧值；`watchEffect` 立即执行并自动追踪同步依赖 | `watchEffect` 中首个 `await` 之后读取的响应式属性不会被收集；异步请求务必用 `onCleanup` 中止旧请求 |
| 编译期优化（Block Tree + PatchFlags） | 模板静态节点提升出渲染函数，动态节点带位掩码标记（如文本/Class），Diff 只遍历动态节点集 | 手写非受控 JSX/Render 函数会失去模板静态分析加成，复杂高性能列表建议保持单文件模板 |

- **响应式与调度要点**：Vue 3 借助 `WeakMap<Target, Map<Key, Set<Effect>>>` 建立三级依赖图；状态变更先进入 `queueJob` 微任务去重队列，在当前同步任务结束后批量 Flush，因此读取更新后 DOM 需等待 `await nextTick()`。

</AnswerReveal>

## 现代元框架与渲染架构 {#meta-frameworks}

- CSR、SSR、SSG、ISR、Streaming SSR 与 Islands（孤岛）架构各自的适用场景、TTFB 与交互就绪指标权衡是什么？
- Next.js（App Router）、Nuxt 3 与 Astro 等现代元框架在路由约定、数据获取边界与零 JS 静态输出上有何设计差异？
- 什么是 Hydration（水合/注水）不一致错误？常见诱因（如时区、随机数、浏览器扩展、无效 HTML 嵌套）及排查思路是什么？
- Next.js（App Router）、TanStack Start 与 Astro Islands 在全栈同构、类型安全 Server Functions 与零 JS 孤岛架构之间如何划分选型边界？

<AnswerReveal title="查看本节核心考点、权衡矩阵与避坑速查">

| 架构 / 元框架 | 渲染模型与核心优势 | 典型适用场景与权衡 |
| --- | --- | --- |
| CSR vs SSR vs Streaming SSR | CSR TTFB 最快但首屏依赖 JS；SSR 直出 HTML 利于 SEO；Streaming SSR 分块吐出慢查询边界 | 后台 SaaS 选 CSR/按需 SSR；内容与电商详情用 Streaming SSR 降低首字节阻塞 |
| Next.js App Router | RSC + Nested Layouts + Server Actions + 多级缓存语义 | 全栈 React 团队、复杂权限/动态页面；需严谨管理 `'use client'` 边界与缓存失效策略 |
| TanStack Start | 基于 TanStack Router 的全链路类型安全 + Server Functions + 同构路由预取 | 强交互 SPA 向全栈平滑演进、看重 URL Search Params 类型校验与轻量服务端函数 |
| Astro Islands | 默认输出零 JS 静态 HTML，仅对 `client:visible`/`idle` 标记的局部孤岛注水 | 文档站、营销落地页、博客与低交互内容平台，可混搭 React/Vue/Svelte 组件 |

- **Hydration Mismatch 排障清单**：严禁在首屏渲染直接依赖客户端独有值（`window`、`Date.now()`、本地时区格式化）；检查非法 HTML 嵌套（如 `<p>` 套 `<div>` 会被浏览器自动纠错改写 DOM 结构）；客户端专属状态放到 `useEffect`/`onMounted` 后再挂载。

</AnswerReveal>

## Wheel {#wheel}

一系列教你如何徒手造轮子的文章，来自 `@Tristan` 的高质量翻译与实践拆解，适合串联起框架底层核心模块：

- [项目结构](https://github.com/Troland/writing-a-javascript-framework/wiki/1.%E9%A1%B9%E7%9B%AE%E7%BB%93%E6%9E%84)
- [执行时间](https://github.com/Troland/writing-a-javascript-framework/wiki/2.%E6%89%A7%E8%A1%8C%E6%97%B6%E9%97%B4)
- [代码运行沙箱](https://github.com/Troland/writing-a-javascript-framework/wiki/3.%E4%BB%A3%E7%A0%81%E8%BF%90%E8%A1%8C%E6%B2%99%E7%AE%B1)
- [数据绑定简介](https://github.com/Troland/writing-a-javascript-framework/wiki/4.%E6%95%B0%E6%8D%AE%E7%BB%91%E5%AE%9A%E7%AE%80%E4%BB%8B)
- [基于 ES6 代理的数据绑定](https://github.com/Troland/writing-a-javascript-framework/wiki/5.%E5%9F%BA%E4%BA%8E-ES6-%E4%BB%A3%E7%90%86%E7%9A%84%E6%95%B0%E6%8D%AE%E7%BB%91%E5%AE%9A)
- [自定义元素](https://github.com/Troland/writing-a-javascript-framework/wiki/6.%E8%87%AA%E5%AE%9A%E4%B9%89%E5%85%83%E7%B4%A0)
- [客户端路由](https://github.com/Troland/writing-a-javascript-framework/wiki/7.%E5%AE%A2%E6%88%B7%E7%AB%AF%E8%B7%AF%E7%94%B1)

<AnswerReveal title="查看本节核心考点、权衡矩阵与避坑速查">

| 框架核心模块 | 底层关键实现 | 工程设计要点 |
| --- | --- | --- |
| 执行时机与调度 | 结合微任务队列与 `MutationObserver` / `MessageChannel` 实现批量异步更新 | 合并同一轮状态修改，避免模板表达式重复求值 |
| 运行时沙箱 | `with(proxy)` + `new Function` 拦截全局查找，配合 `Symbol.unscopables` | 严防通过 `({}).constructor.constructor` 逃逸到宿主 `Function` 构造器；高安全场景改用 iframe / ShadowRealm / QuickJS WASM |
| 数据绑定与组件 | ES6 `Proxy` 懒代理嵌套对象 + Custom Elements（`connectedCallback` / Shadow DOM） | 组件销毁时务必释放依赖订阅与全局事件，避免脱离文档后常驻内存 |
| 客户端路由 | History API（`pushState` + `popstate`）或 Hash 监听 + 路由表正则/URLPattern 匹配 | History 模式上线必须配置 Nginx/Edge 回退到 `index.html`，否则刷新子路径会 404 |

</AnswerReveal>

## Node.js 与 Edge Runtime {#node-edge}

- Node.js 事件循环（libuv 六个阶段）与浏览器 Event Loop 的核心差异是什么？`process.nextTick` 与微任务的执行顺序如何？
- Node.js Stream 背压（Backpressure）机制如何防止大文件/高并发场景下的内存溢出？Node Streams 与 Web Streams API 如何互操作？
- Node.js 中 ESM 与 CommonJS 互操作（`package.json` `exports` 条件导出、双模块包发布）的常见陷阱与最佳实践是什么？
- Edge Runtime（Cloudflare Workers、Vercel Edge）与传统 Node.js 服务器在冷启动、Web Standards API 兼容与 Node 原生模块限制上有何差异？
- Node.js 服务进程管理、内存泄漏排查（Heap Snapshot / 火焰图）与优雅停机（Graceful Shutdown）的工程实践是什么？
- Node.js 24 原生 TypeScript 执行（Type Stripping）与内置 `node:sqlite`、`node:test` 在无构建脚手架脚本、CLI 与轻量边缘/本地持久化中的能力与限制是什么？
  - 延伸阅读：[Node.js 面试知识指南](https://elemefe.github.io/node-interview/#/sections/zh-cn/) · [micro npm packages](https://github.com/parro-it/awesome-micro-npm-packages)

<AnswerReveal title="查看本节核心考点、权衡矩阵与避坑速查">

| 运行时维度 | Node.js（V8 + libuv） | Edge Runtime（V8 Isolate） |
| --- | --- | --- |
| 事件循环与微任务 | timers -> pending -> idle/prepare -> poll -> check -> close；阶段切换与回调间隙清空 `nextTick` 再清空 Promise 微任务 | 贴近浏览器/WinterCG Web Standards 模型，无 `process.nextTick` 与 libuv 文件系统线程池 |
| 并发与冷启动 | 单进程独立内存较大、冷启动百毫秒级；支持全量 `node:fs`、原生 C++ 插件与长连接池 | Isolate 毫秒级冷启动，受限于短 CPU 时间片与无本地持久化文件系统，数据库需走 HTTP/Hyperdrive 代理 |
| Stream 背压控制 | `stream.pipeline()` 自动处理 `highWaterMark` 水位线暂停与错误传播 | `ReadableStream.pipeTo()` / `TransformStream` 原生支持异步迭代与背压信号 |
| Node 24 原生工具链 | 支持开箱执行类型擦除（Type Stripping）的 `.ts`、内置 `node:test` 断言与 `node:sqlite` 同步轻量存储 | 边缘平台通常由打包器（esbuild/Wrangler）在部署前预先擦除 TS 类型并绑定 KV/D1 |

- **Node 24 Type Stripping 避坑**：仅擦除可移除类型注解，不支持需运行时代码生成的 `enum`、`namespace` 与构造函数参数属性（建议在 `tsconfig.json` 开启 `erasableSyntaxOnly: true`）。
- **优雅停机流程**：收到 `SIGTERM` 后标记健康检查失败摘流 -> `server.close()` 停止接收新连接 -> 等待在途请求完成并关闭 DB/Redis 连接池 -> 超时兜底强制退出。

</AnswerReveal>

## 跨端与浏览器新能力 {#cross-platform}

- WebAssembly（Wasm）在音视频转码、CAD/图像算法与浏览器沙箱计算中的定位是什么？它和 JS 的通信开销如何控制？
- PWA（Service Worker + Cache API + Web App Manifest）在离线缓存策略与推送通知上的工程收益与局限是什么？
- 现代浏览器中 WebGPU、Canvas 2D 与 SVG 在大规模数据可视化与图形编辑场景下如何选型？

<AnswerReveal title="查看本节核心考点、权衡矩阵与避坑速查">

| 技术能力 | 最佳适用规模与场景 | 性能边界与避坑 |
| --- | --- | --- |
| SVG | 数百至数千个矢量节点、交互图表、无障碍与 CSS 可控图形 | DOM 节点过多时布局与重排急剧劣化，超大规模点线需切 Canvas/WebGL |
| Canvas 2D | 万级元素、离屏渲染（`OffscreenCanvas`）、高频 2D 帧动画 | 需自行维护命中测试（Hit Testing）与局部脏矩形重绘，缺乏原生无障碍语义 |
| WebGPU / WebGL2 | 十万~百万级粒子/网格渲染、图形编辑器、端侧并行计算 | 需管理 Shader 管线与纹理显存生命周期，监听上下文丢失并备降级方案 |
| WebAssembly + PWA | 重 CPU/音视频/CAD 算法卸载；离线壳与后台同步 | 避免高频跨越 `JS <-> Wasm` 边界传小字符串，改用 Linear Memory 视图批量传递；PWA 的 HTML 入口用 `NetworkFirst` 防旧版本锁死 |

</AnswerReveal>
