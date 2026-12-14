import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import {
  extractGuideQuestions,
  extractMarkdownLinks,
  findEmptyQuestionHeadings,
  findPlaintextHttpLinks,
  findUnclosedMarkdownLinks,
  parseFrontmatter,
  resolveDocTarget,
  stripMarkdown,
} from '../scripts/lib/markdown.ts';

const tempDirs: string[] = [];

function makeTempDir(): string {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'interview-book-md-'));
  tempDirs.push(dir);
  return dir;
}

afterEach(() => {
  while (tempDirs.length > 0) {
    const dir = tempDirs.pop()!;
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

describe('parseFrontmatter', () => {
  it('parses YAML frontmatter scalar fields and nested hero.name', () => {
    const md = [
      '---',
      'layout: home',
      'title: "Interview Book"',
      "description: 'Frontend Guide'",
      'hero:',
      '  name: Interview Book',
      '---',
      '',
      '# Body',
    ].join('\n');

    const result = parseFrontmatter(md);
    expect(result.hasFrontmatter).toBe(true);
    expect(result.data.layout).toBe('home');
    expect(result.data.title).toBe('Interview Book');
    expect(result.data.description).toBe('Frontend Guide');
    expect(result.data['hero.name']).toBe('Interview Book');
    expect(result.body.trim()).toBe('# Body');
  });

  it('handles CRLF and files without frontmatter', () => {
    const md = '# Heading\r\n\r\nContent';
    const result = parseFrontmatter(md);
    expect(result.hasFrontmatter).toBe(false);
    expect(result.data).toEqual({});
    expect(result.body).toBe('# Heading\n\nContent');
  });
});

describe('stripMarkdown', () => {
  it('strips links (including nested parens), images, inline code, and emphasis', () => {
    const input =
      '**Bold** and _italic_ `code` with [Closure](https://en.wikipedia.org/wiki/Closure_(computer_programming)) and ![icon](/logo.svg)';
    expect(stripMarkdown(input)).toBe('Bold and italic code with Closure and icon');
  });

  it('preserves HTML tag names inside backticks while stripping raw HTML tags', () => {
    const input = '原生元素 `<dialog>`、`<details>` 与 <span>示例</span> 的差异';
    expect(stripMarkdown(input)).toBe('原生元素 <dialog>、<details> 与 示例 的差异');
  });
});

describe('extractMarkdownLinks', () => {
  it('extracts links and images while supporting nested parentheses and titles', () => {
    const md = [
      'Line 1: [Closure](https://en.wikipedia.org/wiki/Closure_(computer_programming) "Wiki")',
      'Line 2: ![Books](../assets/imgs/books.jpeg)',
      'Line 3: `[ignored](https://example.com)`',
      '```md',
      '[also-ignored](https://example.org)',
      '```',
      'Line 7: [Events](/Collection/Events.md#api)',
    ].join('\n');

    const links = extractMarkdownLinks(md);
    expect(links).toEqual([
      {
        text: 'Closure',
        url: 'https://en.wikipedia.org/wiki/Closure_(computer_programming)',
        line: 1,
        isImage: false,
      },
      {
        text: 'Books',
        url: '../assets/imgs/books.jpeg',
        line: 2,
        isImage: true,
      },
      {
        text: 'Events',
        url: '/Collection/Events.md#api',
        line: 7,
        isImage: false,
      },
    ]);
  });
});

describe('findUnclosedMarkdownLinks', () => {
  it('detects unclosed link parentheses including unbalanced nested parens', () => {
    const md = [
      '- [Valid](https://en.wikipedia.org/wiki/Closure_(computer_programming))',
      '- [Missing close](https://example.com/path',
      '- [Missing outer](https://en.wikipedia.org/wiki/Closure_(computer_programming)',
      '```ts',
      'const s = "[code](https://unclosed";',
      '```',
    ].join('\n');

    const issues = findUnclosedMarkdownLinks(md);
    expect(issues.map((i) => i.line)).toEqual([2, 3]);
  });
});

describe('findEmptyQuestionHeadings', () => {
  it('detects empty Q:/A: headings with ASCII or fullwidth colons outside code blocks', () => {
    const md = [
      '## Q: 面试常问问题',
      '## A：',
      '### Q:',
      '```md',
      '## A:',
      '```',
      '## A: 有内容的回答',
    ].join('\n');

    const issues = findEmptyQuestionHeadings(md);
    expect(issues).toEqual([
      { line: 2, text: '## A：' },
      { line: 3, text: '### Q:' },
    ]);
  });
});

describe('findPlaintextHttpLinks', () => {
  it('flags http:// URLs while allowing localhost and 127.0.0.1', () => {
    const md = [
      '- [Legacy](http://example.com/post)',
      '- Local dev: http://localhost:5173/Interview-Book/',
      '- Loopback: http://127.0.0.1:4173/',
    ].join('\n');

    const issues = findPlaintextHttpLinks(md);
    expect(issues).toEqual([{ line: 1, url: 'http://example.com/post' }]);
  });
});

describe('resolveDocTarget', () => {
  it('resolves VitePress routes, relative assets, public files, and README root links', () => {
    const repoDir = makeTempDir();
    const docsDir = path.join(repoDir, 'docs');
    fs.mkdirSync(path.join(docsDir, 'guide'), { recursive: true });
    fs.mkdirSync(path.join(docsDir, 'Collection', 'closure_moyu.assets'), { recursive: true });
    fs.mkdirSync(path.join(docsDir, 'assets', 'imgs'), { recursive: true });
    fs.mkdirSync(path.join(docsDir, 'public'), { recursive: true });

    fs.writeFileSync(path.join(docsDir, 'guide', 'index.md'), '# Guide\n');
    fs.writeFileSync(path.join(docsDir, 'guide', 'basic.md'), '# Basic\n');
    fs.writeFileSync(path.join(docsDir, 'guide', 'advanced.md'), '# Advanced\n');
    fs.writeFileSync(path.join(docsDir, 'Collection', 'Events.md'), '# Events\n');
    fs.writeFileSync(
      path.join(docsDir, 'Collection', 'closure_moyu.assets', '1527622788167.png'),
      'png',
    );
    fs.writeFileSync(path.join(docsDir, 'assets', 'imgs', 'books.jpeg'), 'jpg');
    fs.writeFileSync(path.join(docsDir, 'public', 'logo.svg'), '<svg/>');

    expect(resolveDocTarget('docs/guide/basic.md', 'https://vitepress.dev', docsDir)).toBeNull();
    expect(resolveDocTarget('docs/guide/basic.md', '#css', docsDir)).toBeNull();

    expect(resolveDocTarget('docs/guide/basic.md', '/guide/advanced#http', docsDir)).toBe(
      path.join(docsDir, 'guide', 'advanced.md'),
    );
    expect(resolveDocTarget('docs/guide/basic.md', '/guide/', docsDir)).toBe(
      path.join(docsDir, 'guide', 'index.md'),
    );
    expect(resolveDocTarget('docs/guide/basic.md', '/Collection/Events.md?ref=1', docsDir)).toBe(
      path.join(docsDir, 'Collection', 'Events.md'),
    );
    expect(resolveDocTarget('docs/guide/basic.md', '../assets/imgs/books.jpeg', docsDir)).toBe(
      path.join(docsDir, 'assets', 'imgs', 'books.jpeg'),
    );
    expect(
      resolveDocTarget(
        'docs/Collection/closure_moyu.md',
        'closure_moyu.assets/1527622788167.png',
        docsDir,
      ),
    ).toBe(path.join(docsDir, 'Collection', 'closure_moyu.assets', '1527622788167.png'));
    expect(resolveDocTarget('docs/guide/basic.md', '/logo.svg', docsDir)).toBe(
      path.join(docsDir, 'public', 'logo.svg'),
    );
    expect(resolveDocTarget('README.md', 'docs/Collection/Events.md', docsDir)).toBe(
      path.join(docsDir, 'Collection', 'Events.md'),
    );
    expect(resolveDocTarget('README.en.md', 'docs/guide/basic.md', docsDir)).toBe(
      path.join(docsDir, 'guide', 'basic.md'),
    );
  });
});

describe('extractGuideQuestions', () => {
  it('extracts section headings, deep-dive links, and unique deterministic IDs', () => {
    const md = [
      '---',
      'title: Basic',
      '---',
      '',
      '# Basic',
      '',
      '## HTML',
      '- [HTML5 语义化标签](/Collection/NewHtmlTag.md)',
      '- Canvas 与 SVG 的差异',
      '  - 子项不应作为独立题目',
    ].join('\n');

    const items = extractGuideQuestions(md, 'docs/guide/basic.md', {
      category: 'basic',
      categoryLabel: '基础',
      categoryLabelEn: 'Basic',
      route: '/guide/basic',
      defaultDifficulty: 'basic',
    });

    expect(items).toHaveLength(2);
    expect(items[0]).toMatchObject({
      title: 'HTML5 语义化标签',
      category: 'basic',
      section: 'HTML',
      difficulty: 'basic',
      route: '/Collection/NewHtmlTag',
      hasDeepDive: true,
    });
    expect(items[1]).toMatchObject({
      title: 'Canvas 与 SVG 的差异',
      category: 'basic',
      section: 'HTML',
      difficulty: 'basic',
      route: '/guide/basic',
      hasDeepDive: false,
    });
  });

  it('ignores bullets inside <AnswerReveal> blocks and routes non-deep-dive items to explicit {#anchor-id} sections', () => {
    const md = [
      '---',
      'title: Backend & Data',
      '---',
      '',
      '## 缓存与一致性 {#cache-consistency}',
      '- Redis 缓存穿透、击穿与雪崩治理',
      '<AnswerReveal title="参考答案速览">',
      '- 折叠卡片内的清单项不应被抽取',
      '- 另一个折叠答案要点',
      '</AnswerReveal>',
      '- [事件总线与幂等消费](/Collection/Events.md)',
      '',
      '```md',
      '<AnswerReveal title="代码示例">',
      '- 代码块里的示例也不应被抽取',
      '```',
      '',
      '## 无锚点小节',
      '- 使用 `<AnswerReveal>` 组件时的无锚点问题',
    ].join('\n');

    const items = extractGuideQuestions(md, 'docs/guide/backend-data.md', {
      category: 'backend-data',
      categoryLabel: '后端、API 与数据层',
      categoryLabelEn: 'Backend, API & Data',
      route: '/guide/backend-data',
      defaultDifficulty: 'intermediate',
    });

    expect(items).toHaveLength(3);
    expect(items[0]).toMatchObject({
      title: 'Redis 缓存穿透、击穿与雪崩治理',
      section: '缓存与一致性',
      route: '/guide/backend-data#cache-consistency',
      hasDeepDive: false,
    });
    expect(items[1]).toMatchObject({
      title: '事件总线与幂等消费',
      section: '缓存与一致性',
      route: '/Collection/Events',
      hasDeepDive: true,
    });
    expect(items[2]).toMatchObject({
      title: '使用 <AnswerReveal> 组件时的无锚点问题',
      section: '无锚点小节',
      route: '/guide/backend-data',
      hasDeepDive: false,
    });
  });
});
