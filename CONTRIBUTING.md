# 贡献指南 / Contributing Guide

感谢你参与 **Interview Book** 的共建！本指南替代早期 [Issue #14](https://github.com/Liyuk/Interview-Book/issues/14) 中的旧版贡献说明，适用于当前基于 VitePress 1.x 与 TypeScript 工程化校验的版本。

> Thank you for contributing to **Interview Book**! This guide supersedes the legacy instructions in [Issue #14](https://github.com/Liyuk/Interview-Book/issues/14) and defines the current contribution workflow.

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

提交或修改 `docs/` 下的文档时，请遵守以下架构与工程约束（由 `npm run audit` 与 `npm run build` 自动校验）：

1. **MECE 六大能力域归属与 Interview Compass 分工**：
   - 新增内容需归入对应的 **MECE 六大能力域**（1. 客户端与现代 Web `basic/advanced/framework`；2. 后端、API 与数据层 `backend-data`；3. 工程化、云与可靠性 `engineering/architecture`；4. AI 全栈与 Agent `ai-systems`；5. FDE 驻场交付 `fde`；6. 实战机试、系统设计与 CS 基础 `coding/system-design/foundation/team`）。
   - 保持与 **[Interview Compass](https://liyuk.github.io/interview-compass/)** 的严格正交边界：本项目专注**技术原理、代码实现、系统权衡与参考解法**；岗位职级校准、行为追问与 1–4 档证据锚点请留在 Interview Compass。
2. **YAML Frontmatter 规范（含 `#` 转义）**：
   - 每篇 `docs/**/*.md` 文档必须包含 YAML frontmatter，且至少提供非空 `title`（首页 `layout: home` 需包含 `title` 或 `hero`）。
   - **YAML 中若包含 `#` 字符（例如提及 `#section` 锚点）必须用双引号或单引号包裹**（如 `details: "... #section ..."`），否则会被 YAML 解析为行内注释导致字段截断。
3. **显式 ASCII `{#slug}` 章节锚点**：
   - 核心导读章节（`docs/guide/*.md`）的二级标题（`##`）以及 `docs/system-design/index.md` 的三级专题标题（`###`）必须保留或补充显式 ASCII 锚点（例如 `## HTML {#html}`、`### 9. Coding Agent 沙箱执行与 CI 验证闭环平台（AI Harness） {#coding-agent-harness}`），以便 Study Hub（`docs/practice/` 与 `docs/en/practice/`）实现精确直达。
4. **`<AnswerReveal>` 速查卡片排版与防索引规则**：
   - 在 `<AnswerReveal title="...">` 与 `</AnswerReveal>` 标签内部**前后必须保留空行**，确保 Markdown 表格与列表由 VitePress 正确解析而非当成原始 HTML 块。
   - 所有包含尖括号的类型或 HTML 标签（如 `` `<T>` ``、`` `<dialog>` ``、`` `<tag>` ``）必须用反引号包裹，防止被 Vue 模板编译器误判为未闭合组件标签；遵循正确闭合配对后，`scripts/generate-catalog.ts` 会自动跳过 `<AnswerReveal>` 内部速查条目，避免污染 Study Hub 题库索引。
5. **链接与标题规范**：
   - 外部链接统一使用 `https://`（仅允许 `localhost` / `127.0.0.1` 作为本地示例）。
   - 站内链接请使用有效的 VitePress 路径或相对路径，确保无死链、无缺失本地图片、无未闭合 Markdown 链接括号。
   - 禁止保留空的问答占位标题（如 `## Q:` 或 `## A:` 后无正文）。
6. **导航、索引与题库目录同步**：
   - 所有新增页面（`docs/guide/`、`docs/coding/`、`docs/system-design/`、`docs/Collection/`、`docs/team/`、`docs/en/`）必须在 `docs/.vitepress/config.ts` 或对应目录索引页（如 `index.md`）中可访问，避免出现孤立页面。
   - 增删或调整专题题目条目后，请重新生成题库索引：

```bash
npm run generate:catalog
```

### English Summary

- **MECE Placement & Boundary**: Place new material in the appropriate MECE domain (`Client & Web`, `Backend & Data`, `Engineering & Cloud`, `AI Systems & Agents`, `FDE`, or `Coding / System Design / Foundations`). Keep behavioral rubrics and level calibration in [Interview Compass](https://liyuk.github.io/interview-compass/en/)—`Interview Book` owns technical principles, runnable labs, and trade-off solutions.
- **Frontmatter & `#` Quoting**: Every `docs/**/*.md` file must include YAML frontmatter with a non-empty `title` (or `layout: home` with `hero`). Quote any frontmatter scalar containing `#` (e.g., `details: "... #section ..."`) so YAML does not treat `#` as a comment.
- **Explicit `{#slug}` Anchors**: Keep explicit ASCII `{#slug}` anchors on guide `##` headings and `docs/system-design/index.md` `###` headings so Study Hub deep-links resolve deterministically.
- **`<AnswerReveal>` Spacing & Escaping**: Leave blank lines immediately inside `<AnswerReveal ...>` and `</AnswerReveal>` so Markdown tables/lists render properly, and wrap angle-bracket tokens like `` `<T>` `` or `` `<tag>` `` in backticks. `scripts/generate-catalog.ts` relies on clean tag pairing to skip collapsed cheat-sheet bullets.
- **Links, Headings & Catalog Sync**: Use `https://` for external links, avoid empty `## Q:` / `## A:` headings, link every new page from VitePress navigation/sidebar or its section index, and run `npm run generate:catalog` whenever topics or pages change.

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
- `npm run test:labs`：从 `docs/coding/*.md` 抽取并运行全部 8 个 TypeScript 实战机试自测断言
- `npm run build`：VitePress 生产构建

如需检查外链可达性，可额外运行：

```bash
npm run audit:links
```

---

## PR 提交流程与社区交流 / Pull Request Workflow & Discussions

1. 从最新的 `master` 分支创建特性分支（如 `feat/xxx`、`fix/xxx` 或 `docs/xxx`）。
2. 保持改动聚焦，更新文档后同步运行 `npm run generate:catalog` 与 `npm run check`。
3. 向 `master` 分支发起 Pull Request，并填写 PR 模板中的说明与检查项。
4. 题目探讨、学习经验交流或路线图建议欢迎前往 [GitHub Discussions](https://github.com/Liyuk/Interview-Book/discussions)。
5. 遵循本项目的 [行为准则](./CODE_OF_CONDUCT.md) 与 [安全政策](./SECURITY.md)。

### English Summary

1. Branch off `master` (`feat/...`, `fix/...`, or `docs/...`).
2. Keep changes focused, regenerate `docs/.vitepress/data/catalog.json` if needed, and verify `npm run check` passes locally.
3. Open a Pull Request targeting `master` and complete the PR template checklist.
4. Join topic discussions or propose roadmap ideas in [GitHub Discussions](https://github.com/Liyuk/Interview-Book/discussions), and follow the [Code of Conduct](./CODE_OF_CONDUCT.md) and [Security Policy](./SECURITY.md).
