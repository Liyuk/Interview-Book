---
title: 浏览器白屏原因与全链路排查
difficulty: intermediate
section: System Design
---

# 浏览器加载白屏原因与全链路排查

`Author: @heaven`

把白屏问题按**请求前 -> 请求中 -> 解析执行与水合 -> 运行时与监控**分阶段拆解，比零散列举更不容易遗漏关键排查节点。

## 一、请求发出前阶段

- **安全策略或资源协议拦截**：HTTPS 页面混用 HTTP 阻塞（Mixed Content）、跨域 CORS 预检失败、**CSP（Content-Security-Policy）** 阻止了入口脚本或内联执行。
- **连接排队与优先级调度**：HTTP/1.1 同域并发队列打满或高优先级阻塞资源延迟。
- **DNS 与代理异常**：DNS 解析失败、DNS 劫持、用户本地 VPN/系统代理配置错误。

## 二、请求传输与服务端阶段

- **边缘节点未命中或不可用**：CDN 节点故障、旧 HTML 入口缓存指向了已被清理的旧 Hash JS 资源（常见于发版窗口期的 404 白屏！）。
- **网关与鉴权拦截**：到达网关但被 WAF 拦截或返回 401/403，且前端未拦截重定向。
- **服务端异常或超时**：500 内部错误、后端 RPC 慢或死循环导致 TTFB（Time To First Byte）超时，页面长时间停留在白屏。

## 三、资源解析、执行与渲染（Hydration）阶段

- **响应解析失败**：接口或静态脚本本应返回 JS/JSON，却被网关或 Nginx 回退成了 HTML 404/502 页面（导致 `Unexpected token '<'` 语法报错直接阻断入口执行）。
- **JS 执行崩溃或框架挂载失败**：
  - 未捕获异常导致 `root.render` / `app.mount` 中断，且缺少外层 **ErrorBoundary** 兜底。
  - **SSR Hydration Mismatch（水合不匹配）**或非受控第三方脚本篡改根节点 DOM 导致客户端挂载异常。
  - CSS 关键规则错误（如根节点误设 `display: none` / `opacity: 0`、关键字体 `FOIT` 阻塞渲染）或死循环阻塞主线程（体现为极高的 **LCP** 或主线程卡死）。

## 四、其他终端环境因素

- **用户突然断网或弱网中断**：PWA / Service Worker 缓存策略配置不当（如强缓存了损坏的入口页）。
- **客户端容器与浏览器兼容**：WebView 内核版本过旧不支持新版 JS 语法（如未做合理 Browserslist 转译）、浏览器插件注入脚本冲突。

## 五、现代工程化排查与防御手段

1. **构建白屏检测探针（DOM Sampling）**：首屏挂载后在 `requestIdleCallback` / 延迟定时器中对视口核心坐标采样 `document.elementsFromPoint`，若仍只命中 `html`/`body` 则自动上报白屏告警。
2. **资源加载监听**：监听捕获阶段全局 `error` 事件（区分 `window.onerror` 运行时错误与 `Script/Link` 资源 404 失败），配合多域名 CDN 自动重试切换。
3. **发版防旧资源 404**：HTML 入口响应头配置 `Cache-Control: no-cache`（协商缓存），静态带 Hash 产物保留至少 1~2 个历史版本供过渡期用户访问。

## Roast:
这个题分阶段阐述更为清晰，笼统的讲述容易有所遗漏。  
思考时，需要同时覆盖**用户端运行环境、前端发布与缓存策略、后端与 CDN 网关服务**三个方面的内容。