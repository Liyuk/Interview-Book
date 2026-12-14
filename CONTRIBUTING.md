# 贡献指南 / Contributing Guide

感谢你参与 **Interview Book** 的共建！本指南替代早期 [Issue #14](https://github.com/Liyuk/Interview-Book/issues/14) 中的旧版贡献说明，适用于当前基于 VitePress 1.x 与 TypeScript 工程化校验的新版本。

> Thank you for contributing to **Interview Book**! This guide supersedes the legacy instructions in [Issue #14](https://github.com/Liyuk/Interview-Book/issues/14) and defines the v2 contribution workflow.

---

## 环境要求 / Prerequisites

- **Node.js**：`>=22`（推荐与 [`.nvmrc`](./.nvmrc) 一致，使用 Node `24`）
- **包管理器**：`npm`（请使用 `npm ci` 安装锁定依赖）

```bash
git clone https://github.com/Liyuk/Interview-Book.git
cd Interview-Book
npm ci
npm run dev
```

---

## 内容规范 / Content Standards

提交或修改 `docs/` 下的文档时，请遵守以下工程约束（由 `npm run audit` 自动校验）：

1. **Frontmatter**：每篇 `docs/**/*.md` 文档必须包含 YAML frontmatter，且至少提供非空 `title`（首页 `layout: home` 需包含 `title` 或 `hero`）。
2. **链接规范**：
   - 外部链接统一使用 `https://`（仅允许 `localhost` / `127.0.0.1` 作为本地示例）。
   - 站内链接请使用有效的 VitePress 路径或相对路径，确保无死链、无缺失本地图片、无未闭合 Markdown 链接括号。
3. **标题规范**：禁止保留空的问答占位标题（如 `## Q:` 或 `## A:` 后无正文）。
4. **导航与索引**：所有新增页面（`docs/guide/`、`docs/coding/`、`docs/system-design/`、`docs/Collection/`、`docs/team/`、`docs/en/`）必须在 `docs/.vitepress/config.ts` 或对应目录索引页（如 `index.md`）中可访问，避免出现孤立页面。
5. **题库目录同步**：若增删或调整了专题题目条目，请重新生成题库索引：

```bash
npm run generate:catalog
```

### English Summary

- Every Markdown page under `docs/` must include YAML frontmatter with a non-empty `title` (or `layout: home` with `hero`).
- Use `https://` for external links, keep internal doc/image links valid, avoid empty `## Q:` / `## A:` headings, and link every new page from VitePress navigation/sidebar or its section index.
- Run `npm run generate:catalog` whenever guide topics, coding challenges, system design articles, or deep-dive pages change.

---

## 提交前验证 / Verification Before Opening a PR

请在提交 Pull Request 前运行完整校验流水线：

```bash
npm run check
```

`npm run check` 会依次执行：

- `npm run typecheck`：TypeScript 严格类型检查
- `npm run audit`：内容规范审计（`audit:content`）与 `catalog.json` 一致性检查（`generate-catalog --check`）
- `npm test`：Vitest 单元测试与契约测试
- `npm run build`：VitePress 生产构建

如需检查外链可达性，可额外运行：

```bash
npm run audit:links
```

---

## PR 提交流程 / Pull Request Workflow

1. 从最新的 `master` 分支创建特性分支（如 `feat/xxx`、`fix/xxx` 或 `docs/xxx`）。
2. 保持改动聚焦，更新文档后同步运行 `npm run generate:catalog` 与 `npm run check`。
3. 向 `master` 分支发起 Pull Request，并填写 PR 模板中的说明与检查项。
4. 遵循本项目的 [行为准则](./CODE_OF_CONDUCT.md) 与 [安全政策](./SECURITY.md)。

### English Summary

1. Branch off `master` (`feat/...`, `fix/...`, or `docs/...`).
2. Keep changes focused, regenerate `docs/.vitepress/data/catalog.json` if needed, and verify `npm run check` passes locally.
3. Open a Pull Request targeting `master` and complete the PR template checklist.
