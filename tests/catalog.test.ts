import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import { auditContent } from '../scripts/audit-content.ts';
import { buildCatalog, serializeCatalog } from '../scripts/generate-catalog.ts';

const tempDirs: string[] = [];

function makeTempRepo(): string {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'interview-book-cat-'));
  tempDirs.push(dir);
  return dir;
}

function writeFile(filePath: string, content: string): void {
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  fs.writeFileSync(filePath, content, 'utf8');
}

afterEach(() => {
  while (tempDirs.length > 0) {
    const dir = tempDirs.pop()!;
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

describe('buildCatalog & serializeCatalog', () => {
  it('builds deterministic catalog data with unique IDs and accurate category counts', () => {
    const repo = makeTempRepo();
    const docsDir = path.join(repo, 'docs');

    writeFile(
      path.join(docsDir, 'guide', 'basic.md'),
      [
        '---',
        'title: Basic',
        '---',
        '# Basic',
        '## HTML',
        '- [HTML 语义化](/Collection/semantization.md)',
        '- BFC 块级格式化上下文',
        '- BFC 块级格式化上下文',
      ].join('\n'),
    );

    writeFile(
      path.join(docsDir, 'guide', 'advanced.md'),
      [
        '---',
        'title: Advanced',
        '---',
        '# Advanced',
        '## Runtime',
        '- Event Loop 微任务与宏任务',
      ].join('\n'),
    );

    writeFile(
      path.join(docsDir, 'coding', 'index.md'),
      '---\ntitle: Coding Index\n---\n# Coding\n',
    );
    writeFile(
      path.join(docsDir, 'coding', 'debounce.md'),
      '---\ntitle: 手写防抖与节流\ndifficulty: intermediate\n---\n# 手写防抖与节流\n',
    );
    writeFile(
      path.join(docsDir, 'system-design', 'feed.md'),
      '---\ntitle: 信息流 Feed 架构设计\n---\n# 信息流 Feed 架构设计\n',
    );
    writeFile(
      path.join(docsDir, 'Collection', 'semantization.md'),
      '---\ntitle: HTML 语义化\n---\n# HTML 语义化\n',
    );
    writeFile(
      path.join(docsDir, 'team', 'Stages.md'),
      '---\ntitle: 工程师成长阶段\n---\n# 工程师成长阶段\n',
    );

    const catalogA = buildCatalog(docsDir);
    const catalogB = buildCatalog(docsDir);

    expect(serializeCatalog(catalogA)).toBe(serializeCatalog(catalogB));
    expect(catalogA.version).toBe('2.0.0');
    expect(catalogA.totalPages).toBe(6);
    expect(catalogA.totalItems).toBe(8);

    const ids = catalogA.items.map((item) => item.id);
    expect(new Set(ids).size).toBe(ids.length);

    for (const item of catalogA.items) {
      expect(['basic', 'intermediate', 'advanced']).toContain(item.difficulty);
    }

    const sumCategoryCounts = catalogA.categories.reduce((sum, c) => sum + c.count, 0);
    expect(sumCategoryCounts).toBe(catalogA.totalItems);

    const codingCat = catalogA.categories.find((c) => c.id === 'coding');
    expect(codingCat?.count).toBe(1);
    const basicCat = catalogA.categories.find((c) => c.id === 'basic');
    expect(basicCat?.count).toBe(3);
  });

  it('indexes backend-data, ai-systems, fde chapters and extracts H3 headings from system-design/index.md when no subpages exist', () => {
    const repo = makeTempRepo();
    const docsDir = path.join(repo, 'docs');

    writeFile(
      path.join(docsDir, 'guide', 'backend-data.md'),
      [
        '---',
        'title: 后端、API 与数据层',
        '---',
        '# 后端、API 与数据层',
        '## API 与鉴权',
        '- REST vs GraphQL vs tRPC 边界选型',
        '- OAuth 2.1 + PKCE 与 JWT 刷新策略',
      ].join('\n'),
    );

    writeFile(
      path.join(docsDir, 'guide', 'ai-systems.md'),
      [
        '---',
        'title: AI 全栈与 Agent',
        '---',
        '# AI 全栈与 Agent',
        '## RAG 与 Agent',
        '- 混合检索（BM25 + Dense）与 Rerank 评测',
        '- Tool-Calling 状态机与护栏恢复',
      ].join('\n'),
    );

    writeFile(
      path.join(docsDir, 'guide', 'fde.md'),
      [
        '---',
        'title: FDE 驻场交付',
        '---',
        '# FDE 驻场交付',
        '## 客户集成与现场排障',
        '- 客户异构数据接入与 Schema 映射',
        '- 72 小时原型验证与生产移交检查单',
      ].join('\n'),
    );

    writeFile(
      path.join(docsDir, 'system-design', 'index.md'),
      [
        '---',
        'title: 端到端系统设计专题',
        'section: System Design',
        '---',
        '# 端到端系统设计专题',
        '## 高频设计题',
        '### 1. 多租户 Webhook 投递与幂等网关 {#webhook-gateway}',
        '<AnswerReveal title="设计检查单">',
        '### 折叠区内的子标题不应被提取',
        '- 折叠区内的列表项不应干扰',
        '</AnswerReveal>',
        '### 2. 流式 RAG Copilot 与引用溯源架构',
        '```md',
        '### 代码块里的三级标题不应被提取',
        '```',
        '### 9. Coding Agent 沙箱执行与权限门禁 {#coding-agent-harness}',
      ].join('\n'),
    );

    const catalog = buildCatalog(docsDir);

    expect(catalog.totalPages).toBe(4);
    expect(catalog.totalItems).toBe(9);

    const categoryIds = catalog.categories.map((c) => c.id);
    expect(categoryIds).toContain('backend-data');
    expect(categoryIds).toContain('ai-systems');
    expect(categoryIds).toContain('fde');
    expect(categoryIds).not.toContain('ai-frontend');

    const backendCat = catalog.categories.find((c) => c.id === 'backend-data');
    expect(backendCat).toEqual({
      id: 'backend-data',
      label: '后端、API 与数据层',
      labelEn: 'Backend, API & Data',
      count: 2,
      route: '/guide/backend-data',
    });

    const aiCat = catalog.categories.find((c) => c.id === 'ai-systems');
    expect(aiCat).toEqual({
      id: 'ai-systems',
      label: 'AI 全栈与 Agent',
      labelEn: 'AI Systems & Agents',
      count: 2,
      route: '/guide/ai-systems',
    });

    const fdeCat = catalog.categories.find((c) => c.id === 'fde');
    expect(fdeCat).toEqual({
      id: 'fde',
      label: 'FDE 驻场交付',
      labelEn: 'Forward Deployed (FDE)',
      count: 2,
      route: '/guide/fde',
    });

    const aiItems = catalog.items.filter((i) => i.category === 'ai-systems');
    expect(aiItems.every((i) => i.difficulty === 'advanced')).toBe(true);

    const fdeItems = catalog.items.filter((i) => i.category === 'fde');
    expect(fdeItems.every((i) => i.difficulty === 'advanced')).toBe(true);

    const sysDesignItems = catalog.items.filter((i) => i.category === 'system-design');
    expect(sysDesignItems).toHaveLength(3);
    expect(
      sysDesignItems.map((i) => ({ title: i.title, route: i.route })),
    ).toEqual([
      {
        title: '多租户 Webhook 投递与幂等网关',
        route: '/system-design/#webhook-gateway',
      },
      {
        title: '流式 RAG Copilot 与引用溯源架构',
        route: '/system-design/',
      },
      {
        title: 'Coding Agent 沙箱执行与权限门禁',
        route: '/system-design/#coding-agent-harness',
      },
    ]);
    expect(
      sysDesignItems.every(
        (i) =>
          i.sourcePath === 'docs/system-design/index.md' &&
          i.difficulty === 'advanced' &&
          i.hasDeepDive === true,
      ),
    ).toBe(true);
  });
});

describe('auditContent', () => {
  it('passes on a clean repository fixture and flags violations accurately', () => {
    const repo = makeTempRepo();
    writeFile(
      path.join(repo, 'docs', '.vitepress', 'config.ts'),
      `export default { sidebar: [{ link: '/guide/basic' }, { link: '/coding/' }] };\n`,
    );
    writeFile(
      path.join(repo, 'docs', 'index.md'),
      '---\nlayout: home\nhero:\n  name: Interview Book\n---\n',
    );
    writeFile(
      path.join(repo, 'docs', 'guide', 'basic.md'),
      '---\ntitle: Basic\n---\n# Basic\n- [MDN](https://developer.mozilla.org)\n',
    );
    writeFile(
      path.join(repo, 'docs', 'coding', 'index.md'),
      '---\ntitle: Coding\n---\n# Coding\n',
    );
    writeFile(path.join(repo, 'README.md'), '# Interview Book\n[Basic](docs/guide/basic.md)\n');

    expect(auditContent(repo)).toEqual([]);

    // Inject various issues
    writeFile(
      path.join(repo, 'docs', 'guide', 'orphan.md'),
      '# No frontmatter\n## A:\n[bad](http://example.com\n[missing](/no/such/page.md)\n',
    );
    writeFile(
      path.join(repo, 'CONTRIBUTING.md'),
      'Legacy link https://github.com/Mountain-Buzhou/Interview-Book/edit/vuepress/docs/README.md\n',
    );

    const issues = auditContent(repo);
    const codes = new Set(issues.map((i) => i.code));
    expect(codes.has('MISSING_FRONTMATTER_TITLE')).toBe(true);
    expect(codes.has('EMPTY_QUESTION_HEADING')).toBe(true);
    expect(codes.has('UNCLOSED_MARKDOWN_LINK')).toBe(true);
    expect(codes.has('PLAINTEXT_HTTP_LINK')).toBe(true);
    expect(codes.has('BROKEN_INTERNAL_LINK')).toBe(true);
    expect(codes.has('ORPHAN_PAGE')).toBe(true);
    expect(codes.has('FORBIDDEN_STRING')).toBe(true);
  });
});
