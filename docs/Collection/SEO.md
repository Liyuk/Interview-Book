---
title: 现代 SEO 与 GEO 基础
difficulty: intermediate
section: Web & Engineering
---

# 现代 SEO 与 GEO（生成式引擎优化）基础

早期的 SEO 建议往往只强调 `keywords` 元标签和“不要用 JS 输出内容”。在现代搜索生态（Google/Bing 渲染队列 + ChatGPT / Perplexity / AI Overviews 等 AI 搜索引擎）下，前端既要做好传统 **SEO**，也需要关注面向大模型检索与引用的 **GEO（Generative Engine Optimization）**。

---

## 一、渲染策略与爬虫现实（SSR / SSG / CSR）

- **静态生成（SSG）与服务端渲染（SSR）依然是内容型站点首选**：
  - 虽然主流搜索引擎（如 Googlebot）具备无头浏览器渲染能力，但 **JS 执行处于延迟渲染队列（Render Queue）且受限于抓取预算（Crawl Budget）**，纯 CSR 首屏大白页在时效性与收录率上依然明显吃亏。
  - 更重要的是，**绝大多数 AI 爬虫与摘要抓取器不会完整执行复杂 SPA 水合（Hydration）脚本**，SSR/SSG 输出的干净 HTML 直出正文决定了内容能否被 AI 检索引用。
- **核心策略**：核心正文、标题、元数据必须在首屏 HTML 响应中直接可见，不依赖客户端鉴权或交互后再异步拉取。

---

## 二、页面语义、元数据与结构化数据

1. **精准的页面元数据（Metadata）**：
   - 每个独立路由拥有唯一的 `<title>`（建议 50–60 字符内，核心关键词前置）和 `<meta name="description">`。注：现代主流搜索引擎基本已忽略 `<meta name="keywords">`，无需堆砌关键词。
   - **Canonical 规范链接**：使用 `<link rel="canonical" href="...">` 消除带查询参数（如 `?utm_source=...`）或尾斜杠差异带来的重复内容权重分散。
   - **社交分享图谱（Open Graph / Twitter Card）**：配置 `og:title`、`og:description`、`og:image`、`og:url`，提升链路分享与 AI 卡片预览质量。
2. **语义化结构与媒体可读性**：
   - 使用 `<main>`、`<article>`、`<h1>~<h3>` 明确层级（每页仅一个 `<h1>`），详见[HTML 语义化与无障碍](/Collection/semantization)。
   - 为所有信息性图片编写准确的 `alt` 描述（`alt` 决定图像检索与读屏语义，而非靠早期的 `title` 属性）。
3. **JSON-LD 结构化数据（`schema.org`）**：
   - 在 `<head>` 中嵌入 `<script type="application/ld+json">`（如 `Article`、`TechArticle`、`FAQPage`、`BreadcrumbList`），直接向搜索引擎和 AI 知识图谱声明作者、发布时间、面包屑与问答结构。

---

## 三、站点索引与 Core Web Vitals

- **`robots.txt` 与 `sitemap.xml`**：通过 `robots.txt` 声明禁止抓取的后台/搜索结果页（并配合 `<meta name="robots" content="noindex">` 防止低价值动态页污染索引），通过 `sitemap.xml` 主动提交全量规范路由与更新时间。
- **Core Web Vitals 直接影响搜索排名**：
  - **LCP（最大内容绘制 ≤ 2.5s）**：优化关键资源加载与图片格式（WebP/AVIF + 尺寸声明）。
  - **INP（交互到下一次绘制 ≤ 200ms）**：避免长任务阻塞主线程。
  - **CLS（累积布局偏移 ≤ 0.1）**：为图片、广告位和异步卡片预留宽高占位。
- **面向 GEO 的内容可读性**：结构化小标题、结论前置、清晰的数据对比表与可验证的一手事实出处，比关键词堆砌更容易被 AI 搜索准确抽取和引用。