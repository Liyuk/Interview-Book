---
title: Basic
---

# Basic

<ChapterProgress category="basic" />

## HTML {#html}

- [现代 HTML5 常用语义标签有哪些，各自适合什么场景？](/Collection/NewHtmlTag)
- [你是如何理解 HTML 语义化的？对可访问性与可维护性有什么帮助？](/Collection/semantization)
- [现代前端在 SEO 与结构化数据方面需要注意哪些要点？](/Collection/SEO)
- 无障碍访问（ARIA）中 `role`、`aria-label` 与原生语义标签的优先级如何取舍？
- 原生交互元素 `<dialog>`、`<details>`、`popover` 与表单约束验证 API 的适用边界是什么？
- `<script>` 的 `defer`、`async` 与 `type="module"` 在加载与执行时机上有何区别？
- Speculation Rules API（`<script type="speculationrules">`）如何声明原生 `prefetch` / `prerender` 预渲染规则？与传统 `<link rel="prefetch">` 在触发时机与副作用控制上有何取舍？

<AnswerReveal title="查看本节核心考点、权衡矩阵与避坑速查">

| 原生能力 / 标签 | 核心职责与行为 | 常见误区与避坑 |
| --- | --- | --- |
| `<dialog>` / `showModal()` | 原生模态对话框，自动进入 Top Layer 并管理焦点与 `Esc` 关闭 | 避免用 `div` + 高 `z-index` 手搓；非模态用 `show()`，模态必须用 `showModal()` 才提供 `::backdrop` 与惰性背景 |
| `popover` (`auto` / `manual`) | 零 JS 声明式轻量浮层（菜单、Tooltip），进入 Top Layer 且支持轻量关闭 | `auto` 互斥且点击外部自动关闭；`manual` 需显式触发隐藏，适合持久通知条 |
| `<script>` (`defer` / `async` / `module`) | `defer` 按序于 `DOMContentLoaded` 前执行；`async` 下载完即刻乱序执行 | `type="module"` 默认等同 `defer` 且启用严格模式；有依赖关系或操纵 DOM 禁用 `async` |
| Speculation Rules API | 基于文档/列表规则对后续导航执行 `prefetch` 或整页 `prerender` | 仅用于幂等无副作用页面；用 `eagerness: "moderate"`（悬停/按下触发）控流，并用 `document.prerendering` 延后统计上报 |

- **语义优先原则**：能用 `<button>`、`<a>`、`<nav>`、`<label>` 时绝不用 `<div role="button">`，原生元素自带键盘回车/空格激活与 Tab 焦点流，ARIA 只用于补充原生语义无法表达的状态（如 `aria-expanded`、`aria-live`）。
- **表单原生验证与无障碍**：优先用 `required`、`type="email"`、`pattern` 搭配 `checkValidity()`；错误提示需通过 `aria-describedby` 关联到输入框。

</AnswerReveal>

## CSS {#css}

- 盒模型（`content-box` 与 `border-box`）的差异及怪异模式、标准模式的区别是什么？
- CSS 层叠优先级（Specificity）、`@layer` 级联层与继承规则是如何计算的？
- Flexbox 一维布局与 CSS Grid 二维布局各自的核心模型与常见对齐实践是什么？
- 现代 CSS 容器查询（Container Queries）、媒体查询（Media Queries）与动态视口单位（`dvh`）如何协同实现响应式？
- CSS 自定义属性（Custom Properties）在动态主题切换与 Design Token 中的作用域和工程价值是什么？
- BFC（块级格式化上下文）的触发条件、`position` 定位模式及其在解决外边距折叠与高度塌陷中的作用是什么？
- CSS Anchor Positioning 与 Popover API、`@scope` 如何协同实现“零 JS 定位悬浮层 + 顶层避遮挡 + 组件级样式隔离”？
- View Transitions API（同文档 `document.startViewTransition` 与跨文档 `@view-transition`）如何通过 `view-transition-name` 实现硬件合成级平滑转场与降级？
- [link 和 @import 在加载性能与渲染阻塞上有什么区别？](/Collection/LinkAndImport)
- [从雪碧图到 SVG Sprite 与图标组件化，前端图标体系是如何演进的？](/Collection/sprite)

<AnswerReveal title="查看本节核心考点、权衡矩阵与避坑速查">

| 机制 / 特性 | 关键规则与适用场景 | 高频陷阱与工程实践 |
| --- | --- | --- |
| `@layer` 级联层 | 先声明低优先级、后声明高优先级，未分层样式优先级高于分层样式 | 用 `@layer reset, base, components, utilities;` 管理第三方库覆盖，避免全靠 `!important` 硬顶 |
| Container vs Media Queries | `@media` 看全局视口，`@container` 看父容器尺寸与样式上下文 | 需在父节点声明 `container-type: inline-size`，防止子组件在不同栅格宽度下排版错乱 |
| Anchor Positioning + `@scope` | `anchor-name` / `position-anchor` 纯 CSS 定位浮层，`@scope (.card) to (.slot)` 划定作用域 | 搭配 `@position-try` 自动翻边避开视口溢出；`@scope` 下限规则优先级极低，利于组件库无痛覆盖 |
| View Transitions API | 捕获旧/新视图快照并生成 `::view-transition-group(*)` 伪元素树动画 | `view-transition-name` 在同一视图内必须全局唯一；跨文档 MPA 需同源并开启 `@view-transition { navigation: auto; }` |

- **视口与滚动避坑**：移动端全屏容器优先使用 `100dvh` 避免地址栏遮挡；祖先元素设置 `overflow: hidden` 会破坏子元素 `position: sticky`，应改用 `overflow: clip`。
- **响应式与主题惯用法**：借助 `color-scheme: light dark` 与 `light-dark(#111, #eee)` 或语义化 CSS 变量实现零闪烁主题切换。

</AnswerReveal>

## JavaScript & Web API {#js-web-api}

- 原始类型（含 `Symbol`、`BigInt`）、引用类型与隐式类型转换（`===`、`Object.is`、`typeof`、`instanceof`）的核心判断规则是什么？
- 作用域链、变量提升（Hoisting）、`let`/`const` 暂时性死区（TDZ）以及普通函数与箭头函数的 `this` 绑定有何差异？
- `call`、`apply`、`bind` 的作用与手写实现思路是什么？
- `new` 操作符创建一个对象实例时具体执行了哪几个步骤？
- 原型与原型链如何查找属性？`__proto__`、`prototype` 与 `Object.getPrototypeOf` 的关系是什么？
- 事件冒泡、事件捕获与事件委托（Event Delegation）的工作原理及常见工程应用是什么？
- 现代 `Promise` 与 `async/await` 如何解决回调嵌套问题？错误捕获有哪些常见陷阱？
- `fetch` API 与传统 `XMLHttpRequest` 有何区别？如何结合 `AbortController` 实现请求取消与超时控制？
- HTTP 常见方法（`GET`、`POST`、`PUT`、`PATCH`、`DELETE`、`OPTIONS`）的语义与幂等性边界是什么？
- `localStorage`、`sessionStorage`、`Cookie` 与 `IndexedDB` 在容量、生命周期和安全性上的对比是什么？
- DOM 批量更新中为什么减少重排（Reflow）和重绘（Repaint）很关键？`requestAnimationFrame` 相比 `setTimeout` 做动画有何优势？
- `IntersectionObserver`、`ResizeObserver` 与 `MutationObserver` 各自监听什么变更？相比高频 `scroll` / `resize` 事件在主线程性能上有何本质优势？

<AnswerReveal title="查看本节核心考点、权衡矩阵与避坑速查">

| 存储 / 能力 | 容量与生命周期 | 典型适用边界与安全要点 |
| --- | --- | --- |
| `Cookie` | ~4KB；受 `Expires`/`Max-Age` 控制，同源请求默认自动携带 | 仅存会话凭据，务必配置 `HttpOnly` + `Secure` + `SameSite=Lax/Strict` |
| `localStorage` / `sessionStorage` | ~5MB；前者跨标签持久化，后者随标签页关闭销毁 | 同步阻塞主线程且可被 XSS 读取，严禁存明文敏感 Token |
| `IndexedDB` | 数百 MB~GB（受磁盘配额约束）；异步事务型 NoSQL | 离线草稿、客户端缓存与结构化大数据检索 |
| `Intersection` / `ResizeObserver` | 异步回调，不触发强制同步布局 | 懒加载、曝光埋点与虚拟列表动态行高回写；组件卸载务必 `disconnect()` |

- **类型判断惯用法**：`typeof null === 'object'` 是历史遗留；`Object.is(NaN, NaN) === true` 且 `Object.is(+0, -0) === false`；精确判断内置类型用 `Object.prototype.toString.call(v)` 或 `Array.isArray`。
- **可取消请求最小惯用法**：使用 `AbortSignal.any([controller.signal, AbortSignal.timeout(5000)])` 组合手动取消与超时熔断，并在 `fetch` 非 2xx 时显式检查 `res.ok`（`fetch` 仅在网络异常或被取消时 reject）。
- **常见异步陷阱**：避免在 `for...of` 中对无依赖请求串行 `await`；未加 `try/catch` 或 `.catch()` 的异步拒绝会触发 `unhandledrejection`。

</AnswerReveal>
