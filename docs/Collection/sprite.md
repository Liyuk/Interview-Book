---
title: 雪碧图与现代 SVG 图标体系
difficulty: basic
section: Web & Engineering
---

# 雪碧图与现代 SVG 图标体系

## 一、传统 CSS 雪碧图（CSS Sprites）

**概念**：在 HTTP/1.1 时代，浏览器对同一域名并发连接数有限（通常 6 个），每个小图标的独立请求都会带来 TCP/HTTP 头部与排队开销。CSS 雪碧图将多个小位图拼接到一张大图中，通过 `background-image`、`background-position` 与元素宽高裁剪显示目标区域。

- **历史优势**：显著减少 HTTP/1.1 请求数；同一张图内的重复色块提升压缩率；预先加载避免 `:hover` 切换图标时出现闪烁。
- **维护痛点**：图标增删改需要重新拼图并计算坐标；位图在高分屏（Retina / 2x / 3x）下容易模糊；难以动态修改单色图标颜色。
- **参考资料**：[CSS Image Sprites (CSS-Tricks)](https://css-tricks.com/css-sprites/)

---

## 二、HTTP/2+ 与现代 SVG 图标方案演进

随着 **HTTP/2 多路复用（Multiplexing）** 与 **HTTP/3** 的普及，合并位图请求已不再是核心性能瓶颈。现代前端图标体系主要演进为以下两种 SVG 方案：

### 1. SVG 雪碧图（`<symbol>` + `<use>`）

通过构建插件（如 `vite-plugin-svg-icons`）将所有 `.svg` 图标汇总为一个隐藏的内联 `<svg>` 容器，每个图标封装为一个 `<symbol id="icon-name" viewBox="...">`，业务代码中按 ID 引用：

```html
<svg class="icon" aria-hidden="true">
  <use href="#icon-search"></use>
</svg>
```

> 说明：现代浏览器已统一推荐使用 `href="#id"`，不再强制使用已废弃的 `xlink:href`。

**优点**：
- 矢量无损，天然适配任意 DPR 高分屏；
- 相同图标多次复用仅存在一份 `<symbol>` 定义，DOM 体积轻量；
- 支持通过 `fill="currentColor"` / `stroke="currentColor"` 继承 CSS 文字颜色。

### 2. 内联 SVG 组件（Inline SVG Component / Iconify）

在 React / Vue 项目中直接将图标编译为组件（如 `unplugin-icons`、Iconify 或 `@heroicons/react`）：

- **优势**：天然支持 **Tree-shaking**——页面没用到的图标不会打进首屏包；多色图标与局部动画控制更灵活。
- **取舍**：如果同一个图标在长列表（如 1000 行表格）中被重复渲染，直接内联大量 `<path>` 会增加 DOM 节点数，此时反而是 `<symbol>` + `<use>` 或纯 CSS Mask（`mask-image`）性能更优。

## 选型小结

- **现代项目不再建议手工维护位图 CSS Sprite**（仅在极端兼容或 Canvas 纹理图集 Sprite Sheet 游戏中仍有使用）。
- **图标数量多且高频复用**：优先选择 **SVG `<symbol>` + `<use>`** 或 **CSS `mask-image` 单色图标**。
- **图标按需加载、强 Tree-shaking**：选择 **编译期按需引入的 SVG 组件**。