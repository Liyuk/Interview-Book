# Security Policy / 安全与内容纠错政策

## Scope

This policy covers `Liyuk/Interview-Book`, including the VitePress documentation site (`docs/`), interactive study utilities (`docs/.vitepress/theme/`), build/audit scripts (`scripts/`), and GitHub Actions workflows (`.github/workflows/`).

## Reporting Security Vulnerabilities

If you discover a security vulnerability (for example, XSS in interactive components, unsafe dependency behavior, supply-chain issues in workflows, or unintended secret exposure):

1. **Do not** disclose the issue publicly in a standard GitHub Issue or Pull Request before triage.
2. Report it privately via [GitHub Security Advisories](https://github.com/Liyuk/Interview-Book/security/advisories/new).
3. Include clear reproduction steps, affected file paths or URLs, and potential impact.

We aim to acknowledge reports within **5 business days** and coordinate a fix before public disclosure.

## Reporting Broken Links or Content Errors

For non-security issues—such as broken external/internal links, outdated technical answers, typos, or UI bugs—please open a public issue using the repository templates:

- [Bug / Broken Link / Content Error Report](https://github.com/Liyuk/Interview-Book/issues/new?template=bug_report.yml)
- [Propose a New Question or Coding Challenge](https://github.com/Liyuk/Interview-Book/issues/new?template=new_question.yml)

---

### 中文说明

- **安全漏洞**：如发现站内组件存在 XSS、依赖安全隐患或 CI 工作流权限风险，请勿直接公开提 Issue，请通过 [GitHub Security Advisories](https://github.com/Liyuk/Interview-Book/security/advisories/new) 私密提交复现路径与影响范围。
- **断链与内容勘误**：如发现失效链接、知识点勘误或页面样式问题，请直接使用仓库的 Issue 模板反馈。
