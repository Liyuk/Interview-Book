---
title: Advanced
---

# Advanced

<ChapterProgress category="advanced" />

这里梳理前端进阶高频原理、TypeScript 类型系统、异步运行时、网络与安全以及手写与系统设计入口，侧重帮助你在理解底层机制的同时建立面向工程实践的判断力。

## Browser & Rendering

- 从输入 URL 到页面完成首次渲染，浏览器经历了哪些核心阶段（DNS、TCP/TLS、关键渲染路径、合成与绘制）？
  - 参考阅读：[web.dev 关键渲染路径与性能指南](https://web.dev/)
- [浏览器加载白屏可能是什么原因？如何按链路系统排查？](/Collection/WhiteScreen)
- [千万级访问量的前端项目，在架构、缓存与降级上需要注意些什么？](/Collection/DozensOfVisits)
- [iframe 在现代应用中的隔离、沙箱属性与跨窗口通信安全如何设计？](/Collection/iframeUse)
- 浏览器的重排（Layout）、重绘（Paint）与合成（Composite）各自触发条件及 GPU 图层优化边界是什么？

## JavaScript 深度原理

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

## TypeScript 类型系统

- `interface` 与 `type` 在声明合并、联合/交叉类型及计算性能上有何异同？`unknown`、`any`、`never` 与 `void` 的安全边界是什么？
- 泛型（Generics）与泛型约束 `extends` 如何提升函数与组件库的类型复用能力？
- 条件类型（Conditional Types）与 `infer` 关键字如何实现类型推导（如实现 `ReturnType`、`Awaited`）？
- 映射类型（Mapped Types）、模板字面量类型（Template Literal Types）与常用内置工具类型（`Partial`、`Pick`、`Omit`、`Record`）的底层原理是什么？
- 类型收窄（Type Narrowing）与可辨识联合类型（Discriminated Unions）如何配合 `never` 实现穷尽性检查？
- 协变（Covariance）与逆变（Contravariance）在函数参数与返回值类型检查中如何体现？`satisfies` 操作符解决什么痛点？
  - 参考阅读：[TypeScript 官方文档](https://www.typescriptlang.org/docs/)

## 异步与运行时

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

## HTTP 与 Web 安全

- HTTP/1.1 队头阻塞、HTTP/2 多路复用与 HTTP/3（基于 QUIC / UDP）各自解决了什么传输瓶颈？
- HTTPS 与 TLS 1.3 握手流程如何减少往返延迟（1-RTT / 0-RTT）？对称加密与非对称加密分别在哪个阶段起作用？
- 浏览器强缓存（`Cache-Control`、`Expires`）与协商缓存（`ETag` / `If-None-Match`、`Last-Modified` / `If-Modified-Since`）如何配合静态资源哈希策略？
- 跨域（CORS）简单请求与预检请求（`OPTIONS`）的触发条件是什么？`Access-Control-Allow-Credentials` 为 `true` 时有哪些限制？
- XSS（存储型、反射型、DOM 型）与 CSRF 的攻击路径及现代防御矩阵（转义、`HttpOnly`、`SameSite` Cookie、CSP、SRI）是什么？
- [浏览器在一次 HTTP 请求中需要传输较大文本或结构化数据时，有哪些传输与本地存储替代方案？](/Collection/SendData)

## 手写题与系统设计入口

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
