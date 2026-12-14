---
title: 现代 HTML 语义与交互标签
difficulty: basic
section: Web & Engineering
---

# 现代 HTML 语义与交互标签

HTML5 不仅补齐了文档结构语义，现代 HTML 标准（HTML Living Standard）更进一步内置了大量**零 JS 或极少 JS 即可驱动的原生交互与媒体标签**，在无障碍、性能与维护成本上远胜早期的“全 `<div>` + 重 JS 模拟”方案。

## 一、文档结构与语义标签

用于清晰表达文档区域与内容角色（现代所有主流浏览器均原生支持，无需再为 IE8 做垫片）：

- **页面地标**：`<header>`、`<nav>`、`<main>`、`<article>`、`<section>`、`<aside>`、`<footer>`
- **图文与引述**：`<figure>` 与 `<figcaption>`（独立插图/代码块与说明）、`<blockquote cite="...">`、`<cite>`
- **行内语义**：`<time datetime="...">`（机器可读时间）、`<mark>`（高亮检索命中）、`<ruby>` / `<rt>` / `<rp>`（东亚文字注音）、`<bdi>`（双向文本隔离）、`<wbr>`（安全换行断点）

## 二、现代原生交互原语（减少冗余 JS 组件）

现代面试中考察“HTML 新标签”，重点往往在于你是否知道**哪些原本必须引入第三方弹窗/折叠库的能力，现在 HTML 已经原生自带**：

- **`<dialog>`（原生模态/非模态对话框）**：
  - 调用 `dialog.showModal()` 自动开启 Top Layer 顶层渲染（彻底告别 `z-index` 层级大战）、内置 `::backdrop` 遮罩层、`Esc` 键关闭以及焦点的无障碍管理（Focus Trap）。
- **`popover` 属性与 `popovertarget`（原生弹出层 API）**：
  - 无需编写 JS 事件监听即可实现 Tooltip、下拉菜单、轻量浮层的打开/关闭与点击外部自动收起（`popover="auto"`），同样渲染在浏览器 Top Layer。
- **`<details>` 与 `<summary>`（原生手风琴/折叠面板）**：
  - 原生支持展开/收起切换，配合相同的 `name` 属性（Exclusive Accordion）可原生实现互斥手风琴效果，无需维护额外状态。
- **`<datalist>`**：为 `<input list="...">` 提供原生自动补全候选项。
- **`<template>` 与 `<slot>`**：惰性 DOM 模板与 Web Components 插槽分发机制。

## 三、多媒体、图形与响应式资源

- **响应式图片 `<picture>` + `<source>` + `srcset`**：根据视口宽度、设备像素比（DPR）以及现代图片格式支持度（AVIF / WebP）由浏览器原生选择最优资源。
- **矢量与图形渲染**：`<svg>`（分辨率无关矢量图形）、`<canvas>`（2D/WebGPU/WebGL 像素级渲染）。
- **音视频与字幕**：`<video>`、`<audio>` 配合 `<track>`（WebVTT 字幕与无障碍音轨描述）。
- **数据展示与计算反馈**：`<progress>`（进度条）、`<meter>`（区间度量指示器）、`<output>`（表单计算结果输出）。

> 注：早期的 `<keygen>`、`<command>`、`<menuitem>` 等标签已被现代 HTML 标准废弃，工程中切勿使用。