import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import {
  extractGuideQuestions,
  inferDifficulty,
  parseFrontmatter,
  parseHeadingWithAnchor,
  slugifyAscii,
  stableItemId,
  stripMarkdown,
  toVitePressRoute,
  updateAnswerRevealDepth,
  updateFenceState,
  type FenceState,
  type GuideCategoryMeta,
} from './lib/markdown.ts';
import type { CatalogCategory, CatalogData, CatalogItem, Difficulty } from './lib/types.ts';

export const GUIDE_CHAPTERS: Array<GuideCategoryMeta & { file: string }> = [
  {
    file: 'guide/basic.md',
    category: 'basic',
    categoryLabel: 'Web 与 JS 基础',
    categoryLabelEn: 'Web & JS Basics',
    route: '/guide/basic',
    defaultDifficulty: 'basic',
  },
  {
    file: 'guide/advanced.md',
    category: 'advanced',
    categoryLabel: 'JS / TS 与浏览器',
    categoryLabelEn: 'JS, TS & Browser',
    route: '/guide/advanced',
    defaultDifficulty: 'advanced',
  },
  {
    file: 'guide/framework.md',
    category: 'framework',
    categoryLabel: '现代框架与运行时',
    categoryLabelEn: 'Frameworks & Runtimes',
    route: '/guide/framework',
    defaultDifficulty: 'intermediate',
  },
  {
    file: 'guide/backend-data.md',
    category: 'backend-data',
    categoryLabel: '后端、API 与数据层',
    categoryLabelEn: 'Backend, API & Data',
    route: '/guide/backend-data',
    defaultDifficulty: 'intermediate',
  },
  {
    file: 'guide/engineering.md',
    category: 'engineering',
    categoryLabel: '工程化、云与运维',
    categoryLabelEn: 'Engineering & Cloud',
    route: '/guide/engineering',
    defaultDifficulty: 'intermediate',
  },
  {
    file: 'guide/ai-systems.md',
    category: 'ai-systems',
    categoryLabel: 'AI 全栈与 Agent',
    categoryLabelEn: 'AI Systems & Agents',
    route: '/guide/ai-systems',
    defaultDifficulty: 'advanced',
  },
  {
    file: 'guide/fde.md',
    category: 'fde',
    categoryLabel: 'FDE 驻场交付',
    categoryLabelEn: 'Forward Deployed (FDE)',
    route: '/guide/fde',
    defaultDifficulty: 'advanced',
  },
  {
    file: 'guide/architecture.md',
    category: 'architecture',
    categoryLabel: '端到端架构',
    categoryLabelEn: 'Architecture',
    route: '/guide/architecture',
    defaultDifficulty: 'advanced',
  },
  {
    file: 'guide/foundation.md',
    category: 'foundation',
    categoryLabel: '计算机基础',
    categoryLabelEn: 'CS Foundations',
    route: '/guide/foundation',
    defaultDifficulty: 'intermediate',
  },
  {
    file: 'guide/team.md',
    category: 'team',
    categoryLabel: '延伸随笔',
    categoryLabelEn: 'Team Notes',
    route: '/guide/team',
    defaultDifficulty: 'intermediate',
  },
];

export const PAGE_DIRECTORIES: Array<{
  dir: string;
  category: string;
  categoryLabel: string;
  categoryLabelEn: string;
  route: string;
  defaultDifficulty: Difficulty;
}> = [
  {
    dir: 'coding',
    category: 'coding',
    categoryLabel: '实战机试与手写',
    categoryLabelEn: 'Coding & Debug Labs',
    route: '/coding/',
    defaultDifficulty: 'intermediate',
  },
  {
    dir: 'system-design',
    category: 'system-design',
    categoryLabel: '端到端系统设计',
    categoryLabelEn: 'System Design',
    route: '/system-design/',
    defaultDifficulty: 'advanced',
  },
  {
    dir: 'Collection',
    category: 'collection',
    categoryLabel: '专题深挖',
    categoryLabelEn: 'Deep-Dive Collection',
    route: '/Collection/Events',
    defaultDifficulty: 'intermediate',
  },
  {
    dir: 'team',
    category: 'team',
    categoryLabel: '延伸随笔',
    categoryLabelEn: 'Team Notes',
    route: '/guide/team',
    defaultDifficulty: 'intermediate',
  },
];

function extractFirstHeading(body: string): string {
  for (const line of body.replace(/\r\n/g, '\n').split('\n')) {
    const match = line.match(/^#\s+(.+)$/);
    if (match) {
      const stripped = stripMarkdown(match[1]);
      if (stripped) return stripped;
    }
  }
  return '';
}

function listMarkdownFiles(dirPath: string): string[] {
  if (!fs.existsSync(dirPath)) {
    return [];
  }
  const entries = fs.readdirSync(dirPath, { withFileTypes: true });
  return entries
    .filter((entry) => entry.isFile() && entry.name.endsWith('.md') && entry.name !== 'index.md')
    .map((entry) => entry.name)
    .sort((a, b) => a.localeCompare(b, 'en'));
}

export function buildCatalog(docsRootDir: string): CatalogData {
  const resolvedDocsRoot = path.resolve(docsRootDir);
  const items: CatalogItem[] = [];
  const seenIds = new Set<string>();
  const scannedPages = new Set<string>();

  const pushUniqueItem = (item: CatalogItem): void => {
    let candidateId = item.id;
    let suffix = 2;
    while (seenIds.has(candidateId)) {
      candidateId = `${item.id}-${suffix}`;
      suffix++;
    }
    seenIds.add(candidateId);
    items.push({ ...item, id: candidateId });
  };

  for (const chapter of GUIDE_CHAPTERS) {
    const filePath = path.join(resolvedDocsRoot, chapter.file);
    if (!fs.existsSync(filePath)) {
      continue;
    }
    const sourcePath = `docs/${chapter.file}`;
    scannedPages.add(sourcePath);
    const content = fs.readFileSync(filePath, 'utf8');
    const extracted = extractGuideQuestions(content, sourcePath, chapter);
    for (const item of extracted) {
      pushUniqueItem(item);
    }
  }

  for (const pageDir of PAGE_DIRECTORIES) {
    const fullDir = path.join(resolvedDocsRoot, pageDir.dir);
    const files = listMarkdownFiles(fullDir);
    for (const filename of files) {
      const fullPath = path.join(fullDir, filename);
      const sourcePath = `docs/${pageDir.dir}/${filename}`;
      scannedPages.add(sourcePath);

      const content = fs.readFileSync(fullPath, 'utf8');
      const { data, body } = parseFrontmatter(content);
      const baseName = filename.replace(/\.md$/i, '');
      const title =
        data.title ||
        extractFirstHeading(body) ||
        baseName.replace(/[-_]+/g, ' ');
      const section = data.section || pageDir.categoryLabelEn;
      const route = toVitePressRoute(fullPath, resolvedDocsRoot);
      const difficulty = inferDifficulty(
        pageDir.category,
        title,
        data.difficulty,
        pageDir.defaultDifficulty,
      );

      const asciiSlug = slugifyAscii(baseName);
      const idPrefix = pageDir.dir === 'team' ? 'team-page' : pageDir.category;
      const rawId = asciiSlug
        ? `${idPrefix}-${asciiSlug}`
        : stableItemId(idPrefix, sourcePath, title);

      pushUniqueItem({
        id: rawId,
        title,
        category: pageDir.category,
        categoryLabel: pageDir.categoryLabel,
        categoryLabelEn: pageDir.categoryLabelEn,
        section,
        difficulty,
        sourcePath,
        route,
        hasDeepDive: true,
      });
    }

    const indexPath = path.join(fullDir, 'index.md');
    if (pageDir.dir === 'system-design' && files.length === 0 && fs.existsSync(indexPath)) {
      const sourcePath = `docs/${pageDir.dir}/index.md`;
      scannedPages.add(sourcePath);
      const { body, data } = parseFrontmatter(fs.readFileSync(indexPath, 'utf8'));
      const lines = body.replace(/\r\n/g, '\n').split('\n');
      let fence: FenceState | null = null;
      let answerRevealDepth = 0;

      for (const rawLine of lines) {
        const fenceUpdate = updateFenceState(rawLine.trimStart(), fence);
        fence = fenceUpdate.next;
        if (fenceUpdate.isFenceLine || fence !== null) {
          continue;
        }

        const answerRevealUpdate = updateAnswerRevealDepth(rawLine, answerRevealDepth);
        answerRevealDepth = answerRevealUpdate.nextDepth;
        if (answerRevealUpdate.shouldSkip) {
          continue;
        }

        const h3Match = rawLine.match(/^###\s+(.+)$/);
        if (!h3Match) continue;
        const { text: rawHeadingText, anchor } = parseHeadingWithAnchor(h3Match[1]);
        const cleanTitle = stripMarkdown(rawHeadingText).replace(/^\d+\.\s*/, '').trim();
        if (!cleanTitle) continue;
        pushUniqueItem({
          id: stableItemId('system-design', `${sourcePath}:${cleanTitle}`, cleanTitle),
          title: cleanTitle,
          category: pageDir.category,
          categoryLabel: pageDir.categoryLabel,
          categoryLabelEn: pageDir.categoryLabelEn,
          section: data.section || pageDir.categoryLabelEn,
          difficulty: 'advanced',
          sourcePath,
          route: anchor ? `/system-design/#${anchor}` : '/system-design/',
          hasDeepDive: true,
        });
      }
    }
  }

  const categoryDefs = [
    ...GUIDE_CHAPTERS.map((c) => ({
      id: c.category,
      label: c.categoryLabel,
      labelEn: c.categoryLabelEn,
      route: c.route,
    })),
    ...PAGE_DIRECTORIES.filter((p) => p.category !== 'team').map((p) => ({
      id: p.category,
      label: p.categoryLabel,
      labelEn: p.categoryLabelEn,
      route: p.route,
    })),
  ];

  const counts = new Map<string, number>();
  for (const item of items) {
    counts.set(item.category, (counts.get(item.category) ?? 0) + 1);
  }

  const categories: CatalogCategory[] = categoryDefs.map((cat) => ({
    id: cat.id,
    label: cat.label,
    labelEn: cat.labelEn,
    count: counts.get(cat.id) ?? 0,
    route: cat.route,
  }));

  return {
    version: '2.0.0',
    totalItems: items.length,
    totalPages: scannedPages.size,
    categories,
    items,
  };
}

export function serializeCatalog(catalog: CatalogData): string {
  return `${JSON.stringify(catalog, null, 2)}\n`;
}

function main(): void {
  const args = new Set(process.argv.slice(2));
  const checkOnly = args.has('--check');

  const repoRoot = process.cwd();
  const docsRoot = path.join(repoRoot, 'docs');
  const outputFile = path.join(docsRoot, '.vitepress', 'data', 'catalog.json');

  const catalog = buildCatalog(docsRoot);
  const serialized = serializeCatalog(catalog);

  if (checkOnly) {
    if (!fs.existsSync(outputFile)) {
      console.error(
        `[generate-catalog] Missing ${path.relative(repoRoot, outputFile)}. Run: npm run generate:catalog`,
      );
      process.exit(1);
    }

    const existing = fs.readFileSync(outputFile, 'utf8');
    if (existing !== serialized) {
      const existingLines = existing.split('\n');
      const nextLines = serialized.split('\n');
      const firstDiffIdx = nextLines.findIndex((line, i) => existingLines[i] !== line);
      console.error(
        `[generate-catalog] ${path.relative(repoRoot, outputFile)} is stale (first diff at line ${firstDiffIdx + 1}). Run: npm run generate:catalog`,
      );
      process.exit(1);
    }

    console.log(
      `[generate-catalog] OK: ${catalog.totalItems} items across ${catalog.totalPages} pages are up to date.`,
    );
    return;
  }

  fs.mkdirSync(path.dirname(outputFile), { recursive: true });
  fs.writeFileSync(outputFile, serialized, 'utf8');
  console.log(
    `[generate-catalog] Wrote ${path.relative(repoRoot, outputFile)} (${catalog.totalItems} items, ${catalog.totalPages} pages).`,
  );
}

const isEntrypoint =
  process.argv[1] !== undefined &&
  pathToFileURL(path.resolve(process.argv[1])).href === import.meta.url;

if (isEntrypoint) {
  main();
}
