---
title: Basic
---

# Basic

<ChapterProgress category="basic" />

## HTML

- [现代 HTML5 常用语义标签有哪些，各自适合什么场景？](/Collection/NewHtmlTag)
- [你是如何理解 HTML 语义化的？对可访问性与可维护性有什么帮助？](/Collection/semantization)
- [现代前端在 SEO 与结构化数据方面需要注意哪些要点？](/Collection/SEO)
- 无障碍访问（ARIA）中 `role`、`aria-label` 与原生语义标签的优先级如何取舍？
- 原生交互元素 `<dialog>`、`<details>`、`popover` 与表单约束验证 API 的适用边界是什么？
- `<script>` 的 `defer`、`async` 与 `type="module"` 在加载与执行时机上有何区别？

## CSS

- 盒模型（`content-box` 与 `border-box`）的差异及怪异模式、标准模式的区别是什么？
- CSS 层叠优先级（Specificity）、`@layer` 级联层与继承规则是如何计算的？
- Flexbox 一维布局与 CSS Grid 二维布局各自的核心模型与常见对齐实践是什么？
- 现代 CSS 容器查询（Container Queries）、媒体查询（Media Queries）与动态视口单位（`dvh`）如何协同实现响应式？
- CSS 自定义属性（Custom Properties）在动态主题切换与 Design Token 中的作用域和工程价值是什么？
- BFC（块级格式化上下文）的触发条件、`position` 定位模式及其在解决外边距折叠与高度塌陷中的作用是什么？
- [link 和 @import 在加载性能与渲染阻塞上有什么区别？](/Collection/LinkAndImport)
- [从雪碧图到 SVG Sprite 与图标组件化，前端图标体系是如何演进的？](/Collection/sprite)

## JavaScript & Web API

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
