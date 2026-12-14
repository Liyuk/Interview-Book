---
title: Engineering
---

# Engineering

<ChapterProgress category="engineering" />

工程化与生产运维决定了团队交付的速度上限与线上可靠性下限。随着原生 ESM、Rust/Go 工具链、Monorepo、容器与边缘部署、自动化质量门禁以及 OpenTelemetry 可观测性的普及，现代工程师需要具备从本地构建到生产运维的全链路工程把控力。

## 构建工具与模块打包 {#build-bundlers}

- Vite 在开发阶段基于原生 ESM 与 `esbuild` 预构建、生产阶段基于 Rollup / Rolldown 的双引擎架构解决了什么痛点？
- HMR（模块热替换）的完整链路是怎样的（文件监听、依赖图边界判定、WebSocket 推送与模块局部更新）？
- Tree-shaking 依赖 ESM 的哪些静态特性？代码分割（Code Splitting）、`sideEffects` 标记与 Content Hash 分包策略如何权衡缓存命中率与请求数？
- SourceMap 的映射原理（VLQ 编码）是什么？生产环境如何安全地上传给监控平台而不向公网暴露源码？
- Vite / Rolldown 统一 Rust 工具链如何消除开发态 `esbuild` 与生产态 Rollup 的行为差异？Module Federation 2.0 在多团队微前端共享依赖与运行时契约校验上有何演进？

<AnswerReveal title="查看本节核心考点、权衡矩阵与避坑速查">

| 构建 / 打包策略 | 核心机制与优势 | 常见踩坑与决策要点 |
| --- | --- | --- |
| Vite / Rolldown 统一工具链 | 以 Rust 实现统一的解析、打包与压缩，弥合开发/生产双引擎语义差异并提速构建 | 迁移至 Rolldown 时留意旧版 Rollup 钩子或非标准 CJS 互操作插件兼容性 |
| ESM Tree-shaking + `sideEffects` | 依赖 ESM 静态 `import`/`export` 构建副作用图，剔除死代码 | 误将含全局 CSS/Polyfill 导入的包标为 `"sideEffects": false` 会导致样式被静默裁剪 |
| 分包与 Content Hash | 稳定第三方依赖（vendor）与高频业务代码分离，文件名带内容摘要实现长缓存 | 避免过度拆碎产生瀑布流请求（HTTP/2 仍受并发与压缩字典损失影响） |
| SourceMap 安全托管 | 使用 `hidden-source-map` 构建后上传至 Sentry/OTel 并在 CDN 屏蔽 `.map` 公网访问 | 切忌在线上保留 `sourceMappingURL` 指向公网可下载 `.map`，防止源码泄漏 |

- **Module Federation 2.0 要点**：支持动态类型提示（`.d.ts` 联邦同步）、运行时插件与更细粒度的共享依赖版本协商（`singleton` + `requiredVersion`），适合多团队独立交付且需共享路由/设计系统的中大型微前端。

</AnswerReveal>

## Monorepo 与依赖管理 {#monorepo-deps}

- `pnpm` 内容寻址存储（CAS）如何解决幻影依赖与重复安装？Monorepo 下如何结合 `workspace:*` 与 Turborepo / Nx 的任务图与远程缓存加速构建？
- 多包仓库中的内部共享配置（TSConfig / Lint）、语义化版本治理与自动化发布流（如 Changesets）如何落地？
- 前端与全栈供应链安全如何落地（Lockfile 完整性校验、CycloneDX/SPDX SBOM、`npm` 最小权限 CI 与 OIDC Trusted Publishing、以及 `postinstall` 恶意脚本防护）？

<AnswerReveal title="查看本节核心考点、权衡矩阵与避坑速查">

| 治理维度 | 核心实践与工具 | 高频避坑 |
| --- | --- | --- |
| `pnpm` CAS + `workspace:*` | 全局硬链接节省磁盘，严格 `node_modules` 拓扑杜绝未声明的幻影依赖 | 严禁在 `package.json` 外部直接跨包相对路径导入；发布时由 `pnpm publish` 自动改写 `workspace:*` 为实际版本号 |
| Turborepo / Nx 远程缓存 | 基于输入文件哈希 + 环境变量 + 依赖任务指纹复用构建与测试产物 | 缓存命中率低常因未把动态环境变量、时间戳或绝对路径排除出任务哈希输入 |
| 供应链安全防线 | CI 强制 `--frozen-lockfile`、生成 CycloneDX/SPDX SBOM、用 OIDC 免长期 NPM Token 发包 | 对不可信三方依赖或 CI 安装阶段按需评估 `--ignore-scripts` 与生命周期脚本白名单，拦截 `postinstall` 投毒 |

</AnswerReveal>

## 自动化测试与静态门禁 {#testing-gates}

- 现代工程测试金字塔如何分配比例？单元测试（Vitest）、接口集成测试与端到端测试（Playwright）各自保障什么维度？
- 如何编写确定性、抗脆弱的 E2E 测试（基于语义角色定位器、隔离测试数据与 Mock 外部服务边界）？
- TypeScript 严格模式（`strict: true`、`noUncheckedIndexedAccess`）与静态代码检查（ESLint / Biome）在团队协同中如何配置渐进落地？

<AnswerReveal title="查看本节核心考点、权衡矩阵与避坑速查">

| 测试 / 门禁层级 | 验证目标与执行成本 | 抗脆弱与落地准则 |
| --- | --- | --- |
| 静态门禁（`tsc` + Biome/ESLint） | 毫秒~秒级拦截类型回归、死代码与风格偏差 | 存量老项目启用 `noUncheckedIndexedAccess` 可按目录或增量文件清单分批收紧 |
| 单元测试（Vitest） | 纯函数、状态机、Hook 与边界逻辑；极快且高密度覆盖 | 避免过度 Mock 内部实现细节，重点测输入/输出契约与异常路径 |
| 集成测试（MSW / 测试容器） | 模块协作、API 契约与权限拦截；中等速度 | 对三方支付/LLM 接口在集成边界 Mock，核心数据库交互优先用真实容器测试 |
| E2E 测试（Playwright） | 关键用户旅程（登录、支付、流式交互）与真实浏览器回归 | 禁止硬编码 `waitForTimeout`，优先用 `getByRole`/`getByLabel` 定位并按并发 Worker 隔离测试账号与数据 |

</AnswerReveal>

## 前端可观测性与性能度量 {#observability-perf}

- Core Web Vitals 三大核心指标（LCP 最大内容绘制、INP 交互到下次绘制、CLS 累积布局偏移）各自衡量什么？常见优化手段有哪些？
- 实验室数据（Lighthouse）与真实用户监控（RUM，基于 `PerformanceObserver` 与 `web-vitals`）有何本质区别？
- 如何为应用设定性能预算（Bundle Size Budget / LCP 阈值）并在 CI 中自动拦截体积劣化？
- 前端错误监控体系如何捕获同步异常、`unhandledrejection`、资源加载失败与白屏，并结合用户轨迹还原现场？
- OpenTelemetry 全栈可观测性如何通过 W3C `traceparent` 将浏览器 Web RUM（INP/LCP/CLS）与后端分布式 Trace 串联，并结合 GenAI 语义规范（Token 用量、TTFT/TPOT 延迟）统一观测 AI 流式体验？

<AnswerReveal title="查看本节核心考点、权衡矩阵与避坑速查">

| 指标 / 观测维度 | 良好阈值（P75）与核心含义 | 优化与采集要点 |
| --- | --- | --- |
| LCP（最大内容绘制） | `<= 2.5s`（加载感知） | 首屏大图禁用 `loading="lazy"`，加 `fetchpriority="high"` 与 `<link rel="preload">`；减少阻塞渲染 CSS/JS |
| INP（交互到下次绘制） | `<= 200ms`（交互响应） | 拆解长任务（`scheduler.yield()` / Web Worker），避免交互回调内同步重排与超大图重渲染 |
| CLS（累积布局偏移） | `<= 0.1`（视觉稳定性） | 为图片/媒体/骨架屏预留 `aspect-ratio` 或显式宽高，动态插槽不顶推已有视口内容 |
| OTel RUM + GenAI 语义 | 透传 `traceparent` 串联前后端 Trace，记录 `gen_ai.usage.*` 与 TTFT/TPOT | 跨域请求需在服务端 CORS `Access-Control-Allow-Headers` 放行 `traceparent`；`PerformanceObserver` 设 `buffered: true` 防漏报 |

- **错误捕获盲区避坑**：`window.onerror` 无法捕获资源加载失败（`<img />` / `<script>` 需用 `window.addEventListener('error', fn, true)` 在捕获阶段拦截）；跨域脚本错误呈 `Script error.` 时需为标签加 `crossorigin="anonymous"` 并配置 CORS。

</AnswerReveal>

## 无障碍与国际化 {#a11y-i18n}

- Web Accessibility（WCAG 2.2）的核心原则是什么？如何实现完整的键盘焦点管理、跳转导航与语义化交互？
- 如何将 `axe-core` 或 Playwright 无障碍断言接入自动化测试，持续守护对比度、表单标签与 Landmark 结构？
- 现代国际化（i18n）工程方案如何处理按需加载语言包、基于 `Intl` API 的复数/货币/日期本地化以及 RTL 布局适配？

<AnswerReveal title="查看本节核心考点、权衡矩阵与避坑速查">

| 维度 | WCAG 2.2 / i18n 核心规范 | 常见反模式与工程方案 |
| --- | --- | --- |
| 焦点与目标尺寸 | 焦点不可被粘性头/底遮挡；可点击目标至少 `24x24 CSS px`；提供“跳至主内容”链接 | 禁止直接 `outline: none` 隐藏焦点环，改用 `:focus-visible` 提供清晰高对比度焦点样式 |
| 自动化门禁 | CI 集成 `@axe-core/playwright` 扫描每个关键路由并阻断 `serious`/`critical` 违规 | 确保每页唯一 `<main>` 与 `<h1>`，异步动态提示使用 `aria-live="polite"`，严禁用 `placeholder` 替代 `<label>` |
| 本地化与 RTL | 统一使用 `Intl.NumberFormat`、`Intl.DateTimeFormat`、`Intl.PluralRules` 与 ICU 消息格式 | 严禁手动拼接语序与单复数；CSS 全面改用逻辑属性（`margin-inline-start`、`inset-inline-end`）配合 `dir="rtl"` |

</AnswerReveal>

## 容器、边缘部署与生产运维 {#containers-cloud-ops}

- Docker 多阶段构建（Multi-stage Build）、`.dockerignore` 与 Distroless / Alpine 镜像裁剪优化策略是什么？
- Edge Runtime / Serverless（Cloudflare Workers、AWS Lambda）冷启动、短连接复用与无状态设计约束有哪些？
- 蓝绿部署（Blue-Green）、金丝雀发布（Canary）与基于特性开关（Feature Flag）的秒级回滚如何设计？
- 如何定义服务的 SLI（延迟、可用性、错误率）、SLO 与 Error Budget（错误预算），并用于指导发布与降级节奏？
- 生产可观测性三支柱（Structured Logs、Metrics、Distributed Traces / OpenTelemetry）如何通过 `Trace-Id` 串联跨端与后端排障？
- 运行时配置、Secret 密钥托管、最小权限 IAM 与零停机密钥轮换在多环境（Dev / Staging / Prod）中如何安全管理？
- CI/CD 交付流水线如何串联静态门禁、单测/E2E、容器镜像安全扫描（SBOM / CVE）与不可变产物晋级？
- 多环境基建漂移（Configuration Drift）如何通过 IaC（Terraform / Pulumi）与标准化运维 Runbook 治理？

<AnswerReveal title="查看本节核心考点、权衡矩阵与避坑速查">

| 运维与交付维度 | 关键设计决策 | 常见线上故障与防护 |
| --- | --- | --- |
| Docker 与不可变产物 | Builder 阶段安装编译，最终镜像基于 Distroless/Alpine 非 root 用户运行；按 Digest 晋级环境 | 遗漏 `.dockerignore` 把 `.env`/`node_modules` 打进镜像；进程作 PID 1 吞信号导致无法优雅停机（需 `tini` 或显式处理 `SIGTERM`） |
| Canary + Feature Flag | 灰度按用户/租户比例放量并盯紧 P99 延迟与 5xx 曲线，异常时秒级切回或关停开关 | 数据库 Schema 变更遵循“Expand -> Migrate -> Contract”向后兼容三步走，避免回滚后旧代码读新结构崩溃 |
| SLI / SLO 与 Error Budget | 用用户真实可感知的可用性与延迟定义 SLO，剩余预算决定发布速率与压测窗口 | Error Budget 耗尽即冻结非紧急特性上线，全员优先治理稳定性债务与告警收敛 |
| 密钥与 IaC 防漂移 | 密钥走 KMS/Vault 动态注入与双密钥交叉轮换，严禁硬编码进前端包或 Git 历史 | 禁止人工在云控制台手改生产安全组或路由规则；开启定期 `terraform plan` 漂移巡检 |

</AnswerReveal>
