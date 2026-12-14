---
title: Engineering
---

# Engineering

<ChapterProgress category="engineering" />

工程化与生产运维决定了团队交付的速度上限与线上可靠性下限。随着原生 ESM、Rust/Go 工具链、Monorepo、容器与边缘部署、自动化质量门禁以及 OpenTelemetry 可观测性的普及，现代工程师需要具备从本地构建到生产运维的全链路工程把控力。

## 构建工具与模块打包

- Vite 在开发阶段基于原生 ESM 与 `esbuild` 预构建、生产阶段基于 Rollup / Rolldown 的双引擎架构解决了什么痛点？
- HMR（模块热替换）的完整链路是怎样的（文件监听、依赖图边界判定、WebSocket 推送与模块局部更新）？
- Tree-shaking 依赖 ESM 的哪些静态特性？代码分割（Code Splitting）、`sideEffects` 标记与 Content Hash 分包策略如何权衡缓存命中率与请求数？
- SourceMap 的映射原理（VLQ 编码）是什么？生产环境如何安全地上传给监控平台而不向公网暴露源码？

## Monorepo 与依赖管理

- `pnpm` 内容寻址存储（CAS）如何解决幻影依赖与重复安装？Monorepo 下如何结合 `workspace:*` 与 Turborepo / Nx 的任务图与远程缓存加速构建？
- 多包仓库中的内部共享配置（TSConfig / Lint）、语义化版本治理与自动化发布流（如 Changesets）如何落地？

## 自动化测试与静态门禁

- 现代工程测试金字塔如何分配比例？单元测试（Vitest）、接口集成测试与端到端测试（Playwright）各自保障什么维度？
- 如何编写确定性、抗脆弱的 E2E 测试（基于语义角色定位器、隔离测试数据与 Mock 外部服务边界）？
- TypeScript 严格模式（`strict: true`、`noUncheckedIndexedAccess`）与静态代码检查（ESLint / Biome）在团队协同中如何配置渐进落地？

## 前端可观测性与性能度量

- Core Web Vitals 三大核心指标（LCP 最大内容绘制、INP 交互到下次绘制、CLS 累积布局偏移）各自衡量什么？常见优化手段有哪些？
- 实验室数据（Lighthouse）与真实用户监控（RUM，基于 `PerformanceObserver` 与 `web-vitals`）有何本质区别？
- 如何为应用设定性能预算（Bundle Size Budget / LCP 阈值）并在 CI 中自动拦截体积劣化？
- 前端错误监控体系如何捕获同步异常、`unhandledrejection`、资源加载失败与白屏，并结合用户轨迹还原现场？

## 无障碍与国际化

- Web Accessibility（WCAG 2.2）的核心原则是什么？如何实现完整的键盘焦点管理、跳转导航与语义化交互？
- 如何将 `axe-core` 或 Playwright 无障碍断言接入自动化测试，持续守护对比度、表单标签与 Landmark 结构？
- 现代国际化（i18n）工程方案如何处理按需加载语言包、基于 `Intl` API 的复数/货币/日期本地化以及 RTL 布局适配？

## 容器、边缘部署与生产运维

- Docker 多阶段构建（Multi-stage Build）、`.dockerignore` 与 Distroless / Alpine 镜像裁剪优化策略是什么？
- Edge Runtime / Serverless（Cloudflare Workers、AWS Lambda）冷启动、短连接复用与无状态设计约束有哪些？
- 蓝绿部署（Blue-Green）、金丝雀发布（Canary）与基于特性开关（Feature Flag）的秒级回滚如何设计？
- 如何定义服务的 SLI（延迟、可用性、错误率）、SLO 与 Error Budget（错误预算），并用于指导发布与降级节奏？
- 生产可观测性三支柱（Structured Logs、Metrics、Distributed Traces / OpenTelemetry）如何通过 `Trace-Id` 串联跨端与后端排障？
- 运行时配置、Secret 密钥托管、最小权限 IAM 与零停机密钥轮换在多环境（Dev / Staging / Prod）中如何安全管理？
- CI/CD 交付流水线如何串联静态门禁、单测/E2E、容器镜像安全扫描（SBOM / CVE）与不可变产物晋级？
- 多环境基建漂移（Configuration Drift）如何通过 IaC（Terraform / Pulumi）与标准化运维 Runbook 治理？
