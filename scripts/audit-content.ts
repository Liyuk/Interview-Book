import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import {
  extractMarkdownLinks,
  findEmptyQuestionHeadings,
  findPlaintextHttpLinks,
  findUnclosedMarkdownLinks,
  parseFrontmatter,
  resolveDocTarget,
} from './lib/markdown.ts';
import type { AuditIssue } from './lib/types.ts';

const FORBIDDEN_PATTERNS: Array<{ pattern: RegExp; label: string }> = [
  { pattern: /Mountain-Buzhou/i, label: 'Mountain-Buzhou' },
  { pattern: /edit\/vuepress/i, label: 'edit/vuepress' },
];

const TEXT_EXTENSIONS = new Set([
  '.md',
  '.ts',
  '.js',
  '.mjs',
  '.cjs',
  '.vue',
  '.css',
  '.json',
  '.yml',
  '.yaml',
  '.html',
]);

const ORPHAN_CHECK_ROOTS = [
  'guide',
  'coding',
  'system-design',
  'Collection',
  'team',
  'en',
];

const ORPHAN_EXEMPT_FILES = new Set(['docs/index.md', 'docs/en/index.md']);

const INDEX_ENTRY_FILES = [
  'docs/index.md',
  'docs/guide/index.md',
  'docs/coding/index.md',
  'docs/system-design/index.md',
  'docs/en/index.md',
  'docs/en/guide/index.md',
  'docs/Collection/index.md',
  'docs/team/index.md',
];

function walkFiles(dirPath: string, filterFn: (fullPath: string) => boolean): string[] {
  if (!fs.existsSync(dirPath)) {
    return [];
  }
  const results: string[] = [];
  const entries = fs.readdirSync(dirPath, { withFileTypes: true });
  for (const entry of entries) {
    if (entry.name === 'node_modules' || entry.name === '.git' || entry.name === 'dist') {
      continue;
    }
    const fullPath = path.join(dirPath, entry.name);
    if (entry.isDirectory()) {
      results.push(...walkFiles(fullPath, filterFn));
    } else if (entry.isFile() && filterFn(fullPath)) {
      results.push(fullPath);
    }
  }
  return results.sort((a, b) => a.localeCompare(b, 'en'));
}

function toRelPosix(repoRoot: string, fullPath: string): string {
  return path.relative(repoRoot, fullPath).replace(/\\/g, '/');
}

function collectConfigRoutes(repoRoot: string, docsRoot: string): string[] {
  const configCandidates = [
    path.join(docsRoot, '.vitepress', 'config.ts'),
    path.join(docsRoot, '.vitepress', 'config.js'),
  ];
  const configFile = configCandidates.find((p) => fs.existsSync(p));
  if (!configFile) {
    return [];
  }

  const content = fs.readFileSync(configFile, 'utf8');
  const routes: string[] = [];
  const stringRegex = /['"`](\/[A-Za-z0-9_./-]*)['"`]/g;
  let match: RegExpExecArray | null;

  while ((match = stringRegex.exec(content)) !== null) {
    const candidate = match[1];
    if (candidate === '/' || candidate.startsWith('/Interview-Book')) {
      continue;
    }
    const resolved = resolveDocTarget(toRelPosix(repoRoot, configFile), candidate, docsRoot);
    if (resolved && fs.existsSync(resolved) && resolved.endsWith('.md')) {
      routes.push(path.resolve(resolved));
    }
  }

  return routes;
}

export function auditContent(repoRootDir: string): AuditIssue[] {
  const repoRoot = path.resolve(repoRootDir);
  const docsRoot = path.join(repoRoot, 'docs');
  const issues: AuditIssue[] = [];

  // 1. Forbidden legacy strings across docs/, README*.md, package.json, .github/, CONTRIBUTING.md
  const forbiddenTargets: string[] = [
    ...walkFiles(docsRoot, (p) => TEXT_EXTENSIONS.has(path.extname(p).toLowerCase())),
    ...walkFiles(path.join(repoRoot, '.github'), (p) =>
      TEXT_EXTENSIONS.has(path.extname(p).toLowerCase()),
    ),
  ];

  for (const singleFile of ['README.md', 'README.en.md', 'package.json', 'CONTRIBUTING.md']) {
    const full = path.join(repoRoot, singleFile);
    if (fs.existsSync(full)) {
      forbiddenTargets.push(full);
    }
  }

  for (const filePath of forbiddenTargets) {
    const rel = toRelPosix(repoRoot, filePath);
    const lines = fs.readFileSync(filePath, 'utf8').replace(/\r\n/g, '\n').split('\n');
    for (let idx = 0; idx < lines.length; idx++) {
      for (const { pattern, label } of FORBIDDEN_PATTERNS) {
        if (pattern.test(lines[idx])) {
          issues.push({
            file: rel,
            line: idx + 1,
            code: 'FORBIDDEN_STRING',
            message: `Forbidden legacy reference "${label}" found.`,
            severity: 'error',
          });
        }
      }
    }
  }

  // 2-5. Markdown checks under docs/ and README*.md
  const docsMarkdownFiles = walkFiles(docsRoot, (p) => p.endsWith('.md'));
  const readmeMarkdownFiles = ['README.md', 'README.en.md']
    .map((f) => path.join(repoRoot, f))
    .filter((p) => fs.existsSync(p));

  const linksByResolvedFile = new Map<string, string[]>();

  for (const filePath of docsMarkdownFiles) {
    const rel = toRelPosix(repoRoot, filePath);
    const content = fs.readFileSync(filePath, 'utf8');

    // Frontmatter title check (layout: home may specify hero.name instead of title)
    const { data, hasFrontmatter } = parseFrontmatter(content);
    const hasTitle = Boolean(data.title && data.title.trim().length > 0);
    const hasHomeHero =
      data.layout === 'home' && Boolean(data['hero.name'] && data['hero.name'].trim().length > 0);
    if (!hasFrontmatter || (!hasTitle && !hasHomeHero)) {
      issues.push({
        file: rel,
        line: 1,
        code: 'MISSING_FRONTMATTER_TITLE',
        message: 'Markdown file under docs/ must have YAML frontmatter with a non-empty title.',
        severity: 'error',
      });
    }

    // Empty question headings (## Q: / ## A:)
    for (const emptyHeading of findEmptyQuestionHeadings(content)) {
      issues.push({
        file: rel,
        line: emptyHeading.line,
        code: 'EMPTY_QUESTION_HEADING',
        message: `Empty question/answer heading "${emptyHeading.text}" is not allowed.`,
        severity: 'error',
      });
    }

    // Plaintext http:// links (excluding localhost / 127.0.0.1)
    for (const httpIssue of findPlaintextHttpLinks(content)) {
      issues.push({
        file: rel,
        line: httpIssue.line,
        code: 'PLAINTEXT_HTTP_LINK',
        message: `Use HTTPS instead of plaintext HTTP link: ${httpIssue.url}`,
        severity: 'error',
      });
    }
  }

  for (const filePath of [...docsMarkdownFiles, ...readmeMarkdownFiles]) {
    const rel = toRelPosix(repoRoot, filePath);
    const content = fs.readFileSync(filePath, 'utf8');

    for (const unclosed of findUnclosedMarkdownLinks(content)) {
      issues.push({
        file: rel,
        line: unclosed.line,
        code: 'UNCLOSED_MARKDOWN_LINK',
        message: `Unclosed Markdown link parentheses: ${unclosed.snippet}`,
        severity: 'error',
      });
    }

    const outgoingTargets: string[] = [];
    for (const link of extractMarkdownLinks(content)) {
      const target = resolveDocTarget(rel, link.url, docsRoot);
      if (!target) {
        continue;
      }

      if (!fs.existsSync(target)) {
        issues.push({
          file: rel,
          line: link.line,
          code: link.isImage ? 'MISSING_LOCAL_IMAGE' : 'BROKEN_INTERNAL_LINK',
          message: `${link.isImage ? 'Missing local image' : 'Broken internal link'} "${link.url}" -> ${toRelPosix(repoRoot, target)}`,
          severity: 'error',
        });
      } else if (target.endsWith('.md')) {
        outgoingTargets.push(path.resolve(target));
      }
    }
    linksByResolvedFile.set(path.resolve(filePath), outgoingTargets);
  }

  // 6. Orphan page check via reachability from VitePress config and index pages
  const reachable = new Set<string>();
  const queue: string[] = [];

  for (const routeTarget of collectConfigRoutes(repoRoot, docsRoot)) {
    if (!reachable.has(routeTarget)) {
      reachable.add(routeTarget);
      queue.push(routeTarget);
    }
  }

  for (const indexRel of INDEX_ENTRY_FILES) {
    const full = path.resolve(repoRoot, indexRel);
    if (fs.existsSync(full) && !reachable.has(full)) {
      reachable.add(full);
      queue.push(full);
    }
  }

  while (queue.length > 0) {
    const current = queue.shift()!;
    const outgoing = linksByResolvedFile.get(current) ?? [];
    for (const next of outgoing) {
      if (!reachable.has(next)) {
        reachable.add(next);
        queue.push(next);
      }
    }
  }

  for (const filePath of docsMarkdownFiles) {
    const rel = toRelPosix(repoRoot, filePath);
    if (ORPHAN_EXEMPT_FILES.has(rel)) {
      continue;
    }

    const inScope = ORPHAN_CHECK_ROOTS.some((dir) => rel.startsWith(`docs/${dir}/`));
    if (!inScope) {
      continue;
    }

    if (!reachable.has(path.resolve(filePath))) {
      issues.push({
        file: rel,
        code: 'ORPHAN_PAGE',
        message: 'Page is not referenced in docs/.vitepress/config.ts or any section index page.',
        severity: 'error',
      });
    }
  }

  return issues;
}

function main(): void {
  const repoRoot = process.cwd();
  const issues = auditContent(repoRoot);
  const errors = issues.filter((i) => i.severity === 'error');
  const warnings = issues.filter((i) => i.severity === 'warning');

  for (const issue of issues) {
    const loc = issue.line ? `${issue.file}:${issue.line}` : issue.file;
    const prefix = issue.severity === 'error' ? 'ERROR' : 'WARN';
    console.error(`[${prefix}] [${issue.code}] ${loc} - ${issue.message}`);
  }

  console.log(
    `[audit-content] Checked repository: ${errors.length} error(s), ${warnings.length} warning(s).`,
  );

  if (errors.length > 0) {
    process.exit(1);
  }
}

const isEntrypoint =
  process.argv[1] !== undefined &&
  pathToFileURL(path.resolve(process.argv[1])).href === import.meta.url;

if (isEntrypoint) {
  main();
}
