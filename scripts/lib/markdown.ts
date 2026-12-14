import { createHash } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import type { CatalogItem, Difficulty } from './types.ts';

export interface ParsedFrontmatter {
  data: Record<string, string>;
  body: string;
  hasFrontmatter: boolean;
}

export interface ExtractedLink {
  text: string;
  url: string;
  line: number;
  isImage: boolean;
}

export interface UnclosedLinkIssue {
  line: number;
  snippet: string;
}

export interface EmptyHeadingIssue {
  line: number;
  text: string;
}

export interface GuideCategoryMeta {
  category: string;
  categoryLabel: string;
  categoryLabelEn: string;
  route: string;
  defaultDifficulty?: Difficulty;
}

function unquoteYamlValue(raw: string): string {
  const trimmed = raw.trim();
  if (
    (trimmed.startsWith('"') && trimmed.endsWith('"') && trimmed.length >= 2) ||
    (trimmed.startsWith("'") && trimmed.endsWith("'") && trimmed.length >= 2)
  ) {
    return trimmed.slice(1, -1);
  }
  return trimmed;
}

export function parseFrontmatter(content: string): ParsedFrontmatter {
  const normalized = content.replace(/^\uFEFF/, '').replace(/\r\n/g, '\n');
  if (!normalized.startsWith('---\n') && normalized !== '---') {
    return { data: {}, body: normalized, hasFrontmatter: false };
  }

  const endMatch = normalized.slice(4).match(/\n---(?:\n|$)/);
  if (!endMatch || endMatch.index === undefined) {
    return { data: {}, body: normalized, hasFrontmatter: false };
  }

  const rawYaml = normalized.slice(4, 4 + endMatch.index);
  const bodyStart = 4 + endMatch.index + endMatch[0].length;
  const body = normalized.slice(bodyStart);

  const data: Record<string, string> = {};
  let currentParent = '';

  for (const line of rawYaml.split('\n')) {
    if (!line.trim() || line.trim().startsWith('#')) {
      continue;
    }

    const indentMatch = line.match(/^(\s+)([A-Za-z0-9_.-]+)\s*:\s*(.*)$/);
    if (indentMatch && currentParent) {
      const key = `${currentParent}.${indentMatch[2]}`;
      const val = unquoteYamlValue(indentMatch[3]);
      if (val) {
        data[key] = val;
      }
      continue;
    }

    const topMatch = line.match(/^([A-Za-z0-9_.-]+)\s*:\s*(.*)$/);
    if (topMatch) {
      const key = topMatch[1];
      const val = unquoteYamlValue(topMatch[2]);
      if (val === '') {
        currentParent = key;
      } else {
        currentParent = '';
        data[key] = val;
      }
    }
  }

  return { data, body, hasFrontmatter: true };
}

function maskInlineCode(line: string): string {
  let result = '';
  let i = 0;

  while (i < line.length) {
    if (line[i] === '`') {
      let tickCount = 0;
      while (i + tickCount < line.length && line[i + tickCount] === '`') {
        tickCount++;
      }
      const closeIdx = findClosingBackticks(line, i + tickCount, tickCount);
      if (closeIdx !== -1) {
        const len = closeIdx + tickCount - i;
        result += ' '.repeat(len);
        i = closeIdx + tickCount;
        continue;
      }
      result += '`'.repeat(tickCount);
      i += tickCount;
      continue;
    }
    result += line[i];
    i++;
  }

  return result;
}

function findClosingBackticks(line: string, start: number, count: number): number {
  let i = start;
  while (i < line.length) {
    if (line[i] === '`') {
      let run = 0;
      while (i + run < line.length && line[i + run] === '`') {
        run++;
      }
      if (run === count) {
        return i;
      }
      i += run;
    } else {
      i++;
    }
  }
  return -1;
}

function parseLinkTarget(rawInsideParens: string): string {
  const trimmed = rawInsideParens.trim();
  if (!trimmed) return '';

  if (trimmed.startsWith('<')) {
    const endAngle = trimmed.indexOf('>');
    if (endAngle !== -1) {
      return trimmed.slice(1, endAngle).trim();
    }
  }

  // Strip optional markdown link title: url "title" or url 'title' or url (title)
  const titleMatch = trimmed.match(/^(\S+)(?:\s+(?:"[^"]*"|'[^']*'|\([^)]*\)))?$/);
  return titleMatch ? titleMatch[1] : trimmed;
}

function replaceMarkdownLinksInText(input: string): string {
  let out = '';
  let i = 0;

  while (i < input.length) {
    const isImage = input[i] === '!' && input[i + 1] === '[';
    const isLinkStart = isImage || input[i] === '[';

    if (!isLinkStart) {
      out += input[i];
      i++;
      continue;
    }

    const bracketOpen = isImage ? i + 1 : i;
    const bracketClose = findMatchingBracket(input, bracketOpen);
    if (bracketClose === -1 || input[bracketClose + 1] !== '(') {
      out += input[i];
      i++;
      continue;
    }

    const parenOpen = bracketClose + 1;
    const parenClose = findMatchingParen(input, parenOpen);
    if (parenClose === -1) {
      out += input[i];
      i++;
      continue;
    }

    const label = input.slice(bracketOpen + 1, bracketClose);
    out += replaceMarkdownLinksInText(label);
    i = parenClose + 1;
  }

  return out;
}

function findMatchingBracket(text: string, openIdx: number): number {
  let depth = 0;
  for (let i = openIdx; i < text.length; i++) {
    if (text[i] === '\\') {
      i++;
      continue;
    }
    if (text[i] === '[') {
      depth++;
    } else if (text[i] === ']') {
      depth--;
      if (depth === 0) return i;
    }
  }
  return -1;
}

function findMatchingParen(text: string, openIdx: number): number {
  let depth = 0;
  for (let i = openIdx; i < text.length; i++) {
    if (text[i] === '\\') {
      i++;
      continue;
    }
    if (text[i] === '(') {
      depth++;
    } else if (text[i] === ')') {
      depth--;
      if (depth === 0) return i;
    }
  }
  return -1;
}

export function stripMarkdown(text: string): string {
  const codeTokens: string[] = [];
  let out = replaceMarkdownLinksInText(text);
  out = out.replace(/`([^`]+)`/g, (_, code: string) => {
    const idx = codeTokens.length;
    codeTokens.push(code);
    return `\u0000CODE${idx}\u0000`;
  });
  out = out.replace(/(\*\*|__|~~)(.*?)\1/g, '$2');
  out = out.replace(/\*([^*]+)\*/g, '$1');
  out = out.replace(/(^|[\s(])_([^_]+)_($|[\s).,!?:;])/g, '$1$2$3');
  out = out.replace(/<[^>]+>/g, '');
  out = out.replace(/\u0000CODE(\d+)\u0000/g, (_, idx: string) => codeTokens[Number(idx)] ?? '');
  return out.replace(/\s+/g, ' ').trim();
}

export interface FenceState {
  char: '`' | '~';
  length: number;
}

export function updateFenceState(trimmedLine: string, current: FenceState | null): {
  next: FenceState | null;
  isFenceLine: boolean;
} {
  const match = trimmedLine.match(/^(`{3,}|~{3,})(.*)$/);
  if (!match) {
    return { next: current, isFenceLine: false };
  }
  const marker = match[1];
  const char = marker[0] as '`' | '~';
  const length = marker.length;

  if (!current) {
    return { next: { char, length }, isFenceLine: true };
  }
  if (current.char === char && length >= current.length && match[2].trim() === '') {
    return { next: null, isFenceLine: true };
  }
  return { next: current, isFenceLine: false };
}

export function updateAnswerRevealDepth(
  rawLine: string,
  currentDepth: number,
): {
  nextDepth: number;
  shouldSkip: boolean;
} {
  const masked = maskInlineCode(rawLine);
  const openCount = (masked.match(/<AnswerReveal\b(?![^>]*\/>)/gi) ?? []).length;
  const closeCount = (masked.match(/<\/AnswerReveal\s*>/gi) ?? []).length;
  const wasInside = currentDepth > 0;
  const nextDepth = Math.max(0, currentDepth + openCount - closeCount);
  return {
    nextDepth,
    shouldSkip: wasInside || openCount > 0 || closeCount > 0,
  };
}

export function parseHeadingWithAnchor(rawHeadingText: string): {
  text: string;
  anchor: string | null;
} {
  const anchorMatch = rawHeadingText.match(/^(.+?)\s*\{#([A-Za-z0-9_-]+)\}\s*$/);
  if (anchorMatch) {
    return {
      text: anchorMatch[1],
      anchor: anchorMatch[2],
    };
  }
  return {
    text: rawHeadingText,
    anchor: null,
  };
}

export function extractMarkdownLinks(content: string): ExtractedLink[] {
  const lines = content.replace(/\r\n/g, '\n').split('\n');
  const results: ExtractedLink[] = [];
  let fence: FenceState | null = null;

  for (let idx = 0; idx < lines.length; idx++) {
    const rawLine = lines[idx];
    const fenceUpdate = updateFenceState(rawLine.trimStart(), fence);
    fence = fenceUpdate.next;
    if (fenceUpdate.isFenceLine || fence !== null) {
      continue;
    }

    const line = maskInlineCode(rawLine);
    let i = 0;

    while (i < line.length) {
      if (line[i] === '\\') {
        i += 2;
        continue;
      }

      const isImage = line[i] === '!' && line[i + 1] === '[';
      const isBracket = isImage || line[i] === '[';
      if (!isBracket) {
        i++;
        continue;
      }

      const bracketOpen = isImage ? i + 1 : i;
      const bracketClose = findMatchingBracket(line, bracketOpen);
      if (bracketClose === -1 || line[bracketClose + 1] !== '(') {
        i++;
        continue;
      }

      const parenOpen = bracketClose + 1;
      const parenClose = findMatchingParen(line, parenOpen);
      if (parenClose === -1) {
        i = parenOpen + 1;
        continue;
      }

      const text = rawLine.slice(bracketOpen + 1, bracketClose).trim();
      const rawUrlPart = rawLine.slice(parenOpen + 1, parenClose);
      const url = parseLinkTarget(rawUrlPart);

      if (url) {
        results.push({
          text,
          url,
          line: idx + 1,
          isImage,
        });
      }

      i = parenClose + 1;
    }
  }

  return results;
}

export function findUnclosedMarkdownLinks(content: string): UnclosedLinkIssue[] {
  const lines = content.replace(/\r\n/g, '\n').split('\n');
  const issues: UnclosedLinkIssue[] = [];
  let fence: FenceState | null = null;

  for (let idx = 0; idx < lines.length; idx++) {
    const rawLine = lines[idx];
    const fenceUpdate = updateFenceState(rawLine.trimStart(), fence);
    fence = fenceUpdate.next;
    if (fenceUpdate.isFenceLine || fence !== null) {
      continue;
    }

    const line = maskInlineCode(rawLine);
    let i = 0;

    while (i < line.length) {
      if (line[i] === '\\') {
        i += 2;
        continue;
      }

      const isImage = line[i] === '!' && line[i + 1] === '[';
      const isBracket = isImage || line[i] === '[';
      if (!isBracket) {
        i++;
        continue;
      }

      const bracketOpen = isImage ? i + 1 : i;
      const bracketClose = findMatchingBracket(line, bracketOpen);
      if (bracketClose === -1 || line[bracketClose + 1] !== '(') {
        i++;
        continue;
      }

      const parenOpen = bracketClose + 1;
      const parenClose = findMatchingParen(line, parenOpen);
      if (parenClose === -1) {
        issues.push({
          line: idx + 1,
          snippet: rawLine.trim(),
        });
        break;
      }

      i = parenClose + 1;
    }
  }

  return issues;
}

export function findEmptyQuestionHeadings(content: string): EmptyHeadingIssue[] {
  const lines = content.replace(/\r\n/g, '\n').split('\n');
  const issues: EmptyHeadingIssue[] = [];
  let fence: FenceState | null = null;

  for (let idx = 0; idx < lines.length; idx++) {
    const rawLine = lines[idx];
    const fenceUpdate = updateFenceState(rawLine.trimStart(), fence);
    fence = fenceUpdate.next;
    if (fenceUpdate.isFenceLine || fence !== null) {
      continue;
    }

    if (/^#{1,6}\s+(?:Q|A)\s*[:：]\s*$/i.test(rawLine.trim())) {
      issues.push({
        line: idx + 1,
        text: rawLine.trim(),
      });
    }
  }

  return issues;
}

export function findPlaintextHttpLinks(content: string): Array<{ line: number; url: string }> {
  const lines = content.replace(/\r\n/g, '\n').split('\n');
  const issues: Array<{ line: number; url: string }> = [];
  let fence: FenceState | null = null;

  for (let idx = 0; idx < lines.length; idx++) {
    const rawLine = lines[idx];
    const fenceUpdate = updateFenceState(rawLine.trimStart(), fence);
    fence = fenceUpdate.next;
    if (fenceUpdate.isFenceLine || fence !== null) {
      continue;
    }

    const masked = maskInlineCode(rawLine);
    const regex = /http:\/\/[^\s)<>"']+/gi;
    let match: RegExpExecArray | null;
    while ((match = regex.exec(masked)) !== null) {
      const url = match[0];
      if (/^http:\/\/(?:localhost|127\.0\.0\.1)(?:[:/]|$)/i.test(url)) {
        continue;
      }
      issues.push({ line: idx + 1, url });
    }
  }

  return issues;
}

function isFile(filePath: string): boolean {
  try {
    return fs.statSync(filePath).isFile();
  } catch {
    return false;
  }
}

export function resolveDocTarget(
  fromFileRel: string,
  targetUrl: string,
  docsRootDir: string,
): string | null {
  const trimmed = targetUrl.trim();
  if (!trimmed || trimmed.startsWith('#')) {
    return null;
  }
  if (/^(?:https?:|mailto:|tel:|data:|javascript:|\/\/)/i.test(trimmed)) {
    return null;
  }

  const withoutHash = trimmed.split('#')[0] ?? '';
  const withoutQuery = withoutHash.split('?')[0] ?? '';
  if (!withoutQuery) {
    return null;
  }

  let decoded = withoutQuery;
  try {
    decoded = decodeURIComponent(withoutQuery);
  } catch {
    decoded = withoutQuery;
  }

  const resolvedDocsRoot = path.resolve(docsRootDir);
  const repoRoot = path.dirname(resolvedDocsRoot);
  const docsBaseName = path.basename(resolvedDocsRoot);
  const normalizedFrom = fromFileRel.replace(/\\/g, '/');

  let baseTarget: string;
  const candidates: string[] = [];

  if (decoded.startsWith('/')) {
    const relFromDocs = decoded.replace(/^\/+/, '');
    baseTarget = path.resolve(resolvedDocsRoot, relFromDocs);
    candidates.push(baseTarget);
    candidates.push(path.resolve(resolvedDocsRoot, 'public', relFromDocs));
    if (!relFromDocs.endsWith('/')) {
      candidates.push(`${baseTarget}.md`);
    }
    candidates.push(path.join(baseTarget, 'index.md'));
    candidates.push(path.join(baseTarget, 'README.md'));
  } else {
    let fromDir: string;
    if (normalizedFrom === 'README.md' || normalizedFrom === 'README.en.md') {
      fromDir = repoRoot;
    } else if (normalizedFrom.startsWith(`${docsBaseName}/`)) {
      fromDir = path.dirname(path.resolve(repoRoot, normalizedFrom));
    } else if (path.isAbsolute(normalizedFrom)) {
      fromDir = path.dirname(normalizedFrom);
    } else {
      fromDir = path.dirname(path.resolve(resolvedDocsRoot, normalizedFrom));
    }

    baseTarget = path.resolve(fromDir, decoded);
    candidates.push(baseTarget);
    if (!decoded.endsWith('/')) {
      candidates.push(`${baseTarget}.md`);
    }
    candidates.push(path.join(baseTarget, 'index.md'));
    candidates.push(path.join(baseTarget, 'README.md'));
  }

  for (const candidate of candidates) {
    if (isFile(candidate)) {
      return candidate;
    }
  }

  if (decoded.endsWith('/')) {
    return path.join(baseTarget, 'index.md');
  }
  if (path.extname(decoded)) {
    return baseTarget;
  }
  return `${baseTarget}.md`;
}

export function toVitePressRoute(targetPath: string, docsRootDir: string, hash = ''): string {
  const rel = path.relative(path.resolve(docsRootDir), path.resolve(targetPath)).replace(/\\/g, '/');
  let route = `/${rel}`;
  if (route.endsWith('/index.md')) {
    route = route.slice(0, -'index.md'.length);
  } else if (route.endsWith('.md')) {
    route = route.slice(0, -'.md'.length);
  }
  return `${route}${hash}`;
}

export function slugifyAscii(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 36);
}

export function stableItemId(prefix: string, uniqueSeed: string, title: string): string {
  const ascii = slugifyAscii(title);
  const hash = createHash('sha256').update(uniqueSeed).digest('hex').slice(0, 8);
  return ascii ? `${prefix}-${ascii}-${hash}` : `${prefix}-${hash}`;
}

export function inferDifficulty(
  category: string,
  title: string,
  frontmatterDifficulty?: string,
  defaultDifficulty: Difficulty = 'intermediate',
): Difficulty {
  if (
    frontmatterDifficulty === 'basic' ||
    frontmatterDifficulty === 'intermediate' ||
    frontmatterDifficulty === 'advanced'
  ) {
    return frontmatterDifficulty;
  }

  const lower = title.toLowerCase();
  if (lower.includes('(基础)') || lower.includes('（基础）') || lower.includes('[basic]')) {
    return 'basic';
  }
  if (
    lower.includes('(进阶)') ||
    lower.includes('（进阶）') ||
    lower.includes('(困难)') ||
    lower.includes('（困难）') ||
    lower.includes('architecture') ||
    lower.includes('fiber')
  ) {
    return 'advanced';
  }

  if (category === 'basic') return 'basic';
  if (category === 'advanced' || category === 'architecture' || category === 'system-design') {
    return 'advanced';
  }
  return defaultDifficulty;
}

export function extractGuideQuestions(
  content: string,
  sourcePath: string,
  categoryMeta: GuideCategoryMeta,
): CatalogItem[] {
  const { body, data } = parseFrontmatter(content);
  const lines = body.replace(/\r\n/g, '\n').split('\n');
  const items: CatalogItem[] = [];
  let fence: FenceState | null = null;
  let answerRevealDepth = 0;
  let currentSection = categoryMeta.categoryLabelEn || categoryMeta.categoryLabel;
  let currentAnchor: string | null = null;

  const seenIds = new Map<string, number>();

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

    const h2Match = rawLine.match(/^##\s+(.+)$/);
    if (h2Match) {
      const { text: headingText, anchor } = parseHeadingWithAnchor(h2Match[1]);
      const cleanSection = stripMarkdown(headingText);
      currentAnchor = anchor;
      if (cleanSection) {
        currentSection = cleanSection;
      }
      continue;
    }

    const bulletMatch = rawLine.match(/^[-*]\s+(.+)$/);
    if (!bulletMatch) {
      continue;
    }

    const rawBullet = bulletMatch[1].trim();
    const title = stripMarkdown(rawBullet);
    if (!title) {
      continue;
    }

    const links = extractMarkdownLinks(rawBullet).filter((link) => !link.isImage);
    const internalLink = links.find(
      (link) => !/^(?:https?:|mailto:|tel:|data:|javascript:|#)/i.test(link.url),
    );

    let hasDeepDive = false;
    let route = currentAnchor ? `${categoryMeta.route}#${currentAnchor}` : categoryMeta.route;

    if (internalLink) {
      hasDeepDive = true;
      const hashIdx = internalLink.url.indexOf('#');
      const rawPath = hashIdx >= 0 ? internalLink.url.slice(0, hashIdx) : internalLink.url;
      const hash = hashIdx >= 0 ? internalLink.url.slice(hashIdx) : '';
      const sourceInDocs = sourcePath.replace(/\\/g, '/').replace(/^docs\//, '');
      const baseDir = `/${path.posix.dirname(sourceInDocs)}`;
      let cleanPath = rawPath.startsWith('/')
        ? path.posix.normalize(rawPath)
        : path.posix.resolve(baseDir, rawPath);
      cleanPath = cleanPath.replace(/\.md$/i, '');
      if (cleanPath.endsWith('/index')) {
        cleanPath = cleanPath.slice(0, -'index'.length);
      }
      route = `${cleanPath}${hash}`;
    }

    const difficulty = inferDifficulty(
      categoryMeta.category,
      title,
      data.difficulty,
      categoryMeta.defaultDifficulty ?? 'intermediate',
    );

    const baseId = stableItemId(
      categoryMeta.category,
      `${sourcePath}:${currentSection}:${title}`,
      title,
    );
    const count = seenIds.get(baseId) ?? 0;
    seenIds.set(baseId, count + 1);
    const id = count === 0 ? baseId : `${baseId}-${count + 1}`;

    items.push({
      id,
      title,
      category: categoryMeta.category,
      categoryLabel: categoryMeta.categoryLabel,
      categoryLabelEn: categoryMeta.categoryLabelEn,
      section: currentSection,
      difficulty,
      sourcePath,
      route,
      hasDeepDive,
    });
  }

  return items;
}
