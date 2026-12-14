---
title: link 与 @import 的区别与演进
difficulty: basic
section: Web & Engineering
---

# `link` 与 `@import` 的区别与演进

## 一、核心差异对比

| 维度 | `<link rel="stylesheet" href="...">` | CSS `@import url(...)` |
| --- | --- | --- |
| **所属语法** | HTML 标签，除样式外还可用于 `icon`、`preload`、`canonical` 等 | CSS 规则（At-rule），只能放在 CSS 文件或 `<style>` 中 |
| **加载时机与并行度** | 页面解析 HTML 时即发现并**并行下载**，阻塞渲染但不易形成额外瀑布流 | 只有等宿主 CSS 下载并解析后才开始加载，多层嵌套会导致**串行瀑布流（Waterfall）**与 **FOUC（无样式内容闪烁）** |
| **DOM / JS 动态控制** | 可通过 JS 动态创建 `<link>` 插入 `<head>` 实现换肤或按需样式加载 | 不便通过常规 DOM API 直接独立管理与切换 |
| **规则位置约束** | 可置于 `<head>` 中任意合适位置 | 在标准 CSS 中必须置于其他样式规则（`@charset` / `@layer` 声明除外）之前 |

总体结论：**在运行时外链样式加载上，`<link>` 明显优于 `@import`。**

---

## 二、现代工程化中的演进与实践

### 1. 构建工具中的 `@import` 并非运行时开销

在现代前端工程（Vite / PostCSS / Lightning CSS / Sass）中，源码里编写 `@import "./tokens.css";` 通常会在**构建期被打包工具静态内联合并**为少数几个 CSS产物文件，最终输出到 HTML 的依然是 `<link rel="stylesheet">`，不会触发浏览器的运行时串行请求。

### 2. `@import` 配合 CSS Cascade Layers（`@layer`）

现代 CSS 引入了 `@layer` 级联层，可以在导入第三方样式库时直接将其限定在低优先级层，彻底避免权重覆盖冲突：

```css
@layer reset, third-party, components, utilities;
@import url("./vendor.css") layer(third-party);
```

### 3. 现代 `<link>` 的关键性能优化能力

- **关键样式优先加载与预加载**：`<link rel="preload" as="style" href="...">` 可提前触发高优先级拉取；首屏 **Critical CSS** 内联进 `<style>`，非首屏样式异步加载。
- **媒体查询按需阻塞**：`<link rel="stylesheet" href="print.css" media="print">` 不会阻塞屏幕首屏渲染（浏览器会下载但以低优先级处理）。
