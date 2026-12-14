## Summary / 变更说明

<!-- Briefly describe what changed and why. -->

## Type of Change / 变更类型

- [ ] Content update or new question / 文档内容更新或新增题目
- [ ] Coding or FDE debugging lab / 实战机试或现场排障案例
- [ ] Broken link or typo fix / 断链或勘误修复
- [ ] VitePress UI, theme, or interactive feature / 站点界面或交互功能
- [ ] Engineering scripts, tests, or CI workflow / 工程脚本、测试或 CI 配置

## Verification Checklist / 提交前检查

- [ ] Placed content in the right MECE domain (keeping behavioral/level anchors in Interview Compass)
- [ ] Kept explicit ASCII `{#slug}` anchors on guide `##` / `system-design/index.md` `###` headings and followed the `<AnswerReveal>` spacing rule (blank lines inside the slot; backticked `<T>` / `<tag>` tokens)
- [ ] Quoted any `#...` values in YAML frontmatter (e.g., `details: "... #section ..."`)
- [ ] Updated `docs/.vitepress/data/catalog.json` via `npm run generate:catalog` (if topics/pages changed)
- [ ] Passed `npm run check` (`typecheck`, `audit`, `test`, `build`) locally
- [ ] Confirmed all new/modified internal links and external HTTPS links work as expected
- [ ] Followed [CONTRIBUTING.md](./CONTRIBUTING.md)

## Related Issues / 关联 Issue

<!-- e.g. Closes #123 -->
