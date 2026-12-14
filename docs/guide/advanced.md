---
title: Advanced
---

# Advanced

<ChapterProgress category="advanced" />

这里梳理前端进阶高频原理、TypeScript 类型系统、异步运行时、网络与安全以及手写与系统设计入口，侧重帮助你在理解底层机制的同时建立面向工程实践的判断力。

## Browser & Rendering {#browser-rendering}

- 从输入 URL 到页面完成首次渲染，浏览器经历了哪些核心阶段（DNS、TCP/TLS、关键渲染路径、合成与绘制）？
  - 参考阅读：[web.dev 关键渲染路径与性能指南](https://web.dev/)
- [浏览器加载白屏可能是什么原因？如何按链路系统排查？](/Collection/WhiteScreen)
- [千万级访问量的前端项目，在架构、缓存与降级上需要注意些什么？](/Collection/DozensOfVisits)
- [iframe 在现代应用中的隔离、沙箱属性与跨窗口通信安全如何设计？](/Collection/iframeUse)
- 浏览器的重排（Layout）、重绘（Paint）与合成（Composite）各自触发条件及 GPU 图层优化边界是什么？
- WebGPU 与 WebNN 在端侧图形计算及浏览器端小模型推理（Transformers.js / ONNX Runtime Web）中的 Compute Shader 管线、显存绑定与降级边界是什么？

<AnswerReveal title="查看本节核心考点、权衡矩阵与避坑速查">

| 渲染阶段 / 排查维度 | 核心触发与瓶颈根因 | 优化与排障决策 |
| --- | --- | --- |
| Layout（重排） | 几何尺寸/位置读写、字体加载、窗口缩放 | 批量修改样式或使用 `transform` 替代 `top`/`left`；禁用读写交错的强制同步布局 |
| Paint（重绘） | 颜色、阴影、背景、边框变化 | 将高频动画独立到合成层，避免大面积阴影与频繁更改背景图 |
| Composite（合成） | 仅涉及 `transform`、`opacity` 等属性 | 由合成线程与 GPU 直接处理；严防滥用 `will-change` 引发图层爆炸与显存 OOM |
| WebGPU / WebNN | `GPUComputePipeline`、WGSL 着色器与显存 Buffer 映射 | 先探测 `navigator.gpu` / 适配器可用性，低端机或无支持环境自动降级至 WASM SIMD / 云端接口 |

- **白屏全链路定位法**：按“网络与 TLS（DNS/证书/CDN）-> 文档与资源（404/MIME/SRI 阻断/CSP 拦截）-> 运行时执行（未捕获异常/水合失败/死循环）-> 路由与数据（空白兜底未渲染）”四层依次排除。
- **iframe 隔离原则**：严格限制 `sandbox="allow-scripts allow-same-origin"` 同框出现（否则沙箱可自我解除）；`postMessage` 必须双向校验 `event.origin` 与 `targetOrigin`。

</AnswerReveal>

## JavaScript 深度原理 {#js-internals}

- [表达式和语句有什么区别？如何把语句转换为表达式？](/Collection/ExpressionAndStatement)
- [词法作用域与执行上下文是如何工作的？闭包如何形成，常见内存泄漏风险有哪些？](/Collection/closure_moyu)
- [闭包在模块化、状态封装与函数式编程中有哪些典型应用？](/Collection/Clojure)
- [JavaScript 继承的演进脉络是什么（原型链、借用构造函数、寄生组合式与 ES6 `class` `extends`）？](/Collection/Inherit)
- [柯里化（Currying）的原理、参数定长/不定长实现与实际应用场景是什么？](/Collection/Currying)
- [`(0, 1, 2)` 逗号运算符求值规则是什么？间接调用为何会改变 `this` 指向？](/Collection/NumberExpression)
  - 延伸思考：`var foo = { value: 2, bar: function () { return this.value; } }` 中 `(foo.bar, foo.bar)()`、`(foo.bar = foo.bar)()` 与 `(false || foo.bar)()` 的结果分别是什么？
- V8 引擎的内存结构与垃圾回收机制（新生代 Scavenge、老生代标记-清除/整理、增量标记）是如何运作的？
  - 参考阅读：[JavaScript 内存管理](https://github.com/Troland/how-javascript-works/blob/master/memory-management.md)
- `Proxy` 与 `Reflect` 相比 `Object.defineProperty` 在拦截能力与工程实践上有何本质优势？

<AnswerReveal title="查看本节核心考点、权衡矩阵与避坑速查">

| 核心机制 | 底层运作方式 | 常见陷阱与规避 |
| --- | --- | --- |
| 闭包与词法作用域 | 函数定义时捕获外层 LexicalEnvironment（V8 共享 Context 对象） | 同作用域多个闭包共享 Context，任一未释放都会拖住整个 Context 中的大对象 |
| 间接调用与 `this` | 括号、赋值、逗号或逻辑运算返回值本身，丢失 Reference 记录的基地对象 | `(foo.bar, foo.bar)()` 等价直接函数调用，严格模式下 `this` 为 `undefined` |
| `Proxy` + `Reflect` | 拦截对象 13 种基本内部方法，无需递归劫持初始属性 | 必须透传 `Reflect.get(target, key, receiver)`，否则访问器内 `this` 会指向原对象而绕过代理 |
| V8 分代 GC | 新生代 From/To 空间复制（Scavenge）；老生代三色增量标记 + 并发清扫 | 游离 DOM 引用、未清理定时器/全局监听器、无限增长的强引用缓存会跳过新生代直入老生代 |

- **内存管理惯用法**：对象元数据缓存与私有映射优先使用 `WeakMap` / `WeakSet`；长生命周期观察类场景可配合 `WeakRef` 与 `FinalizationRegistry` 做非关键资源回收。

</AnswerReveal>

## TypeScript 类型系统 {#typescript}

- `interface` 与 `type` 在声明合并、联合/交叉类型及计算性能上有何异同？`unknown`、`any`、`never` 与 `void` 的安全边界是什么？
- 泛型（Generics）与泛型约束 `extends` 如何提升函数与组件库的类型复用能力？
- 条件类型（Conditional Types）与 `infer` 关键字如何实现类型推导（如实现 `ReturnType`、`Awaited`）？
- 映射类型（Mapped Types）、模板字面量类型（Template Literal Types）与常用内置工具类型（`Partial`、`Pick`、`Omit`、`Record`）的底层原理是什么？
- 类型收窄（Type Narrowing）与可辨识联合类型（Discriminated Unions）如何配合 `never` 实现穷尽性检查？
- 协变（Covariance）与逆变（Contravariance）在函数参数与返回值类型检查中如何体现？`satisfies` 操作符解决什么痛点？
  - 参考阅读：[TypeScript 官方文档](https://www.typescriptlang.org/docs/)
- TypeScript 2026 演进中，`isolatedDeclarations` 如何解锁并行 `.d.ts` 生成？原生 Go 编译器（`tsgo` / TypeScript 7 架构方向）如何重构大型 Monorepo 的类型检查与 IDE 响应性能？

<AnswerReveal title="查看本节核心考点、权衡矩阵与避坑速查">

| 类型特性 / 操作符 | 语义与能力边界 | 工程实践与避坑 |
| --- | --- | --- |
| `unknown` vs `any` vs `never` | `unknown` 为类型安全顶类型（需先收窄）；`never` 为底类型（不可达/穷尽） | 外部 JSON / `catch (err: unknown)` 严禁裸用 `any`，统一守卫收窄 |
| `satisfies` vs `as` | `satisfies` 做结构校验同时保留窄字面量推理；`as` 强行断言覆盖类型 | 配置对象用 `const cfg = { ... } satisfies Record<string, Route>` 兼得提示与精确键 |
| 变性规则（Variance） | 返回值协变（`Sub -> Super`），`strictFunctionTypes` 下函数参数逆变 | 回调参数优先用箭头方法签名 `fn: (x: T) => void` 以开启严格逆变检查，方法简写 `fn(x: T): void` 为双变 |
| `isolatedDeclarations` & `tsgo` | 要求导出 API 显式标注类型，使单文件可独立生成 `.d.ts` 并兼容 Go 原生并行编译 | 大型 Monorepo 开启该选项后可由构建器并行产声明文件，配合 `tsgo` 大幅缩短全量 `tsc` 与 IDE 延迟 |

```ts
type Event = { type: 'ok'; data: string } | { type: 'err'; code: number }

function handle(ev: Event): string {
  switch (ev.type) {
    case 'ok': return ev.data
    case 'err': return `E_${ev.code}`
    default: {
      const _exhaustive: never = ev // 新增分支未处理时编译期立即报错
      return _exhaustive
    }
  }
}
```

</AnswerReveal>

## 异步与运行时 {#async-runtime}

- WHATWG 标准下的浏览器 Event Loop 是如何配合微任务（Microtask）、宏任务（Task）与渲染帧（`requestAnimationFrame`）调度的？
  - 延伸阅读：[Execution Timing Beyond setTimeout](https://blog.risingstack.com/writing-a-javascript-framework-execution-timing-beyond-settimeout/)
- [Promise/A+ 规范的核心状态机、链式调用与异步并发控制是如何实现的？](/coding/async-and-promise)
  - 参考实现：[手写 Promise 源码](https://github.com/Liyuk/code-repertory/blob/master/promise/promise.js)
- `async/await` 背后的生成器与微任务调度机制是什么？串行 `await` 与 `Promise.all` / `Promise.allSettled` / `Promise.race` 如何选择？
- ES Modules（ESM）与 CommonJS 的加载机制差异是什么？为什么静态依赖分析是 Tree-shaking 的前提？
- Web Workers、SharedWorker 与 Service Worker 各自的通信机制、生命周期与适用场景是什么？
- [函数记忆（Memoization）的原理是什么？在动态规划与计算缓存中有何使用边界？](/Collection/memorization)
- 防抖（Debounce）与节流（Throttle）的核心差异及手写要点（含首尾执行与取消能力）是什么？
  - 参考阅读：[Debouncing and Throttling Explained](https://jinlong.github.io/2016/04/24/Debouncing-and-Throttling-Explained-Through-Examples/)
- 前端解析与处理二进制数据（`ArrayBuffer`、`TypedArray`、`Blob`、`File`、流式分片）的常见工程实践有哪些？
- OPFS（Origin Private File System）与浏览器端 SQLite / DuckDB WASM 在本地优先（Local-First）架构下如何工作？`FileSystemSyncAccessHandle`（Worker 同步句柄）与 `IndexedDB` 的吞吐及事务边界有何差异？

<AnswerReveal title="查看本节核心考点、权衡矩阵与避坑速查">

| 原语 / 存储 / 线程 | 执行特性与传输成本 | 选型边界与注意事项 |
| --- | --- | --- |
| `all` / `allSettled` / `race` / `any` | `all` 全成或快败；`allSettled` 收集全部态；`race` 取首定态；`any` 取首成功态 | 批量独立请求防“一损俱损”用 `allSettled`；超时竞争用 `race` |
| Dedicated Worker vs Service Worker | 前者随页面销毁专攻重计算；后者后台常驻拦截同源请求与离线缓存 | 向 Worker 传大二进制用 `postMessage(buf, [buf])` 零拷贝移交所有权 |
| `IndexedDB` vs `OPFS` | IDB 为异步事务型键值/索引库；OPFS 提供沙箱文件系统与 Worker 同步句柄 | SQLite/DuckDB WASM 优先挂在 OPFS `createSyncAccessHandle()` 上以获得接近原生的随机读写吞吐 |

- **Event Loop 调度顺序**：每个 Task 结束 -> 清空全部 Microtask（含队列中新入队的微任务，注意防止微任务递归饿死渲染）-> 视刷新率（~16.6ms）执行 `rAF`、Layout/Paint 与 `requestIdleCallback`。
- **OPFS 同步句柄避坑**：`createSyncAccessHandle()` 仅能在 Dedicated Worker 内调用，且同时只有一个句柄能持锁写入，退出或出错时务必在 `finally` 中调用 `handle.close()`。

</AnswerReveal>

## HTTP 与 Web 安全 {#http-security}

- HTTP/1.1 队头阻塞、HTTP/2 多路复用与 HTTP/3（基于 QUIC / UDP）各自解决了什么传输瓶颈？
- HTTPS 与 TLS 1.3 握手流程如何减少往返延迟（1-RTT / 0-RTT）？对称加密与非对称加密分别在哪个阶段起作用？
- 浏览器强缓存（`Cache-Control`、`Expires`）与协商缓存（`ETag` / `If-None-Match`、`Last-Modified` / `If-Modified-Since`）如何配合静态资源哈希策略？
- 跨域（CORS）简单请求与预检请求（`OPTIONS`）的触发条件是什么？`Access-Control-Allow-Credentials` 为 `true` 时有哪些限制？
- XSS（存储型、反射型、DOM 型）与 CSRF 的攻击路径及现代防御矩阵（转义、`HttpOnly`、`SameSite` Cookie、CSP、SRI）是什么？
- [浏览器在一次 HTTP 请求中需要传输较大文本或结构化数据时，有哪些传输与本地存储替代方案？](/Collection/SendData)

<AnswerReveal title="查看本节核心考点、权衡矩阵与避坑速查">

| 协议 / 缓存 / 防线 | 核心机制 | 常见误配置与避坑 |
| --- | --- | --- |
| HTTP/2 vs HTTP/3 (QUIC) | H2 解决应用层队头阻塞但仍受限于单 TCP 丢包；H3 基于 UDP 实现流独立无阻塞与连接迁移 | 企业防火墙偶阻断 UDP 443，需保留 Alt-Svc 回退到 H2 的能力 |
| 静态资源缓存分层 | HTML 入口 `Cache-Control: no-cache`（协商）；带 Hash 资源 `max-age=31536000, immutable` | 禁止给 HTML 设长期强缓存，否则发版后用户长期停留在旧版本与断裂 Chunk 上 |
| CORS 凭据限制 | 携带 Cookie/Auth 时需 `Access-Control-Allow-Credentials: true` | 此时 `Access-Control-Allow-Origin` **禁止**返回 `*`，必须精确回显白名单 Origin 并加 `Vary: Origin` |
| XSS + CSRF 防御矩阵 | 输出转义 + 严格 CSP（`nonce`/`strict-dynamic`）+ SRI；Cookie 加 `HttpOnly` + `SameSite` | `SameSite=Lax` 不拦截跨站顶层 GET 导航，状态变更严禁用 GET；TLS 1.3 `0-RTT` 仅限严格幂等请求防重放 |

</AnswerReveal>

## 手写题与系统设计入口 {#coding-system-design}

前端编程考察不仅关注语言细节，也注重代码边界意识、复杂度控制与系统拆解能力；建议结合实战专题逐一动手实现：

- [手写题与实战机试总览：覆盖高频工具函数与工程化编码题](/coding/)
- [Fisher–Yates 洗牌乱序算法的数学证明与原地实现](/coding/shuffle)
- [综合机试：设计并实现一个支持路径解析与权限状态的内存文件管理系统](/coding/file-manager)
- [手写 Events 发布订阅模式（`on` / `off` / `once` / `emit`）与内存泄漏防护](/Collection/Events)
- [如何实现一个基础模板引擎，并理解词法替换与安全转义？](/Collection/Template)
  - 延伸阅读：[Babel 插件手册](https://github.com/jamiebuilds/babel-handbook/blob/master/translations/zh-Hans/plugin-handbook.md)
- [前端系统设计专题：组件库、大流量列表、实时协同与高可用架构设计](/system-design/)
  - 延伸参考：[System Design Primer 中文](https://github.com/donnemartin/system-design-primer/blob/master/README-zh-Hans.md) · [System Design Interview](https://github.com/checkcheckzz/system-design-interview)
- [高频综合追问：非算法与工程实战问题思路整理](/Collection/OftenAsked)

<AnswerReveal title="查看本节核心考点、权衡矩阵与避坑速查">

| 考察类型 | 评审重点维度 | 高频失分点 |
| --- | --- | --- |
| 手写工具 / 算法（Promise、洗牌、限流） | 状态机完整性、时间/空间复杂度、边界条件（空值、0、负数、重入） | 洗牌使用 `sort(() => Math.random() - 0.5)` 导致严重偏态；并发池未捕获同步抛错导致计数挂死 |
| 状态与文件机试（Events、File Manager） | 不可变路径规范化（`..`/`.`）、清理与解绑机制、防御原型污染 | `emit` 遍历回调数组时，内部 `off` 导致下标坍塌跳过下一个监听器（应先浅拷贝快照） |
| 端到端系统设计 | 明确约束 -> 核心数据模型与协议 -> 性能/并发瓶颈 -> 降级与可观测 | 上来直接堆砌技术名词，未量化数据规模（如十万行虚拟化、并发冲突率）与失败兜底路径 |

- **通用防御性编码清单**：对象字典查表防 `__proto__`/`constructor` 注入优先用 `Map` 或 `Object.create(null)`；异步任务与订阅一律返回 `dispose`/`unsubscribe` 或接收 `AbortSignal`；模板渲染默认执行 HTML 实体转义。

</AnswerReveal>
