import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { extractMarkdownLinks } from './lib/markdown.ts';

export type LinkStatusKind = 'ok' | 'bot-gated' | 'warn' | 'hard-fail';

export interface ExternalLinkResult {
  url: string;
  sources: string[];
  status: LinkStatusKind;
  httpStatus?: number;
  detail: string;
}

export interface ExternalLinkReport {
  total: number;
  ok: number;
  botGated: number;
  warnings: number;
  hardFailures: number;
  results: ExternalLinkResult[];
}

const BOT_GATED_HOSTS = new Set([
  'zhihu.com',
  'www.zhihu.com',
  'zhuanlan.zhihu.com',
  'blog.csdn.net',
  'segmentfault.com',
  'www.segmentfault.com',
  'jianshu.com',
  'www.jianshu.com',
]);

const REQUEST_TIMEOUT_MS = 8000;
const CONCURRENCY = 6;
const USER_AGENT =
  'Mozilla/5.0 (compatible; InterviewBookLinkChecker/2.0; +https://github.com/Liyuk/Interview-Book)';

function walkMarkdownFiles(dirPath: string): string[] {
  if (!fs.existsSync(dirPath)) return [];
  const files: string[] = [];
  for (const entry of fs.readdirSync(dirPath, { withFileTypes: true })) {
    if (entry.name === 'node_modules' || entry.name === '.git' || entry.name === 'dist') {
      continue;
    }
    const full = path.join(dirPath, entry.name);
    if (entry.isDirectory()) {
      files.push(...walkMarkdownFiles(full));
    } else if (entry.isFile() && entry.name.endsWith('.md')) {
      files.push(full);
    }
  }
  return files.sort((a, b) => a.localeCompare(b, 'en'));
}

export function isBotGatedHost(url: string): boolean {
  try {
    const hostname = new URL(url).hostname.toLowerCase();
    if (BOT_GATED_HOSTS.has(hostname)) {
      return true;
    }
    for (const host of BOT_GATED_HOSTS) {
      if (hostname.endsWith(`.${host}`)) {
        return true;
      }
    }
    return false;
  } catch {
    return false;
  }
}

export function collectExternalUrls(repoRootDir: string): Map<string, string[]> {
  const repoRoot = path.resolve(repoRootDir);
  const docsRoot = path.join(repoRoot, 'docs');
  const files = [
    ...walkMarkdownFiles(docsRoot),
    ...['README.md', 'README.en.md']
      .map((f) => path.join(repoRoot, f))
      .filter((p) => fs.existsSync(p)),
  ];

  const urlSources = new Map<string, Set<string>>();

  for (const filePath of files) {
    const rel = path.relative(repoRoot, filePath).replace(/\\/g, '/');
    const content = fs.readFileSync(filePath, 'utf8');
    for (const link of extractMarkdownLinks(content)) {
      if (!/^https?:\/\//i.test(link.url)) {
        continue;
      }
      if (/^https?:\/\/(?:localhost|127\.0\.0\.1)(?:[:/]|$)/i.test(link.url)) {
        continue;
      }
      if (!urlSources.has(link.url)) {
        urlSources.set(link.url, new Set());
      }
      urlSources.get(link.url)!.add(`${rel}:${link.line}`);
    }
  }

  const sorted = new Map<string, string[]>();
  for (const url of [...urlSources.keys()].sort((a, b) => a.localeCompare(b, 'en'))) {
    sorted.set(url, [...urlSources.get(url)!].sort((a, b) => a.localeCompare(b, 'en')));
  }
  return sorted;
}

async function fetchWithMethod(url: string, method: 'HEAD' | 'GET'): Promise<Response> {
  return fetch(url, {
    method,
    redirect: 'follow',
    signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    headers: {
      'user-agent': USER_AGENT,
      accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
    },
  });
}

export function classifyHttpResponse(url: string, status: number): {
  statusKind: LinkStatusKind;
  detail: string;
} {
  if (status >= 200 && status < 400) {
    return { statusKind: 'ok', detail: `HTTP ${status}` };
  }
  if ((status === 403 || status === 405 || status === 429) && isBotGatedHost(url)) {
    return { statusKind: 'bot-gated', detail: `Bot-gated host returned HTTP ${status}` };
  }
  if (status === 404 || status === 410 || status >= 500) {
    return { statusKind: 'hard-fail', detail: `HTTP ${status}` };
  }
  if (status === 403 || status === 429) {
    return { statusKind: 'warn', detail: `HTTP ${status} (rate-limited or forbidden)` };
  }
  return { statusKind: 'hard-fail', detail: `HTTP ${status}` };
}

async function checkSingleUrl(url: string, sources: string[]): Promise<ExternalLinkResult> {
  try {
    let response: Response;
    try {
      response = await fetchWithMethod(url, 'HEAD');
      if (response.status === 405 || response.status === 403 || response.status === 501) {
        await response.body?.cancel();
        response = await fetchWithMethod(url, 'GET');
      }
    } catch {
      response = await fetchWithMethod(url, 'GET');
    }

    await response.body?.cancel();
    const classified = classifyHttpResponse(url, response.status);
    return {
      url,
      sources,
      status: classified.statusKind,
      httpStatus: response.status,
      detail: classified.detail,
    };
  } catch (error) {
    const err = error as Error & { cause?: { code?: string } };
    const code = err.cause?.code ?? err.name;
    const isTimeout = code === 'TimeoutError' || code === 'AbortError' || code === 'ETIMEDOUT';
    if (isTimeout) {
      return {
        url,
        sources,
        status: 'warn',
        detail: `Timeout after ${REQUEST_TIMEOUT_MS}ms`,
      };
    }
    return {
      url,
      sources,
      status: 'hard-fail',
      detail: `${code}: ${err.message}`,
    };
  }
}

export async function checkExternalLinks(repoRootDir: string): Promise<ExternalLinkReport> {
  const urlMap = collectExternalUrls(repoRootDir);
  const entries = [...urlMap.entries()];
  const results: ExternalLinkResult[] = new Array(entries.length);

  let cursor = 0;
  async function worker(): Promise<void> {
    while (true) {
      const idx = cursor++;
      if (idx >= entries.length) return;
      const [url, sources] = entries[idx];
      results[idx] = await checkSingleUrl(url, sources);
    }
  }

  const workers = Array.from({ length: Math.min(CONCURRENCY, entries.length) }, () => worker());
  await Promise.all(workers);

  const ok = results.filter((r) => r.status === 'ok').length;
  const botGated = results.filter((r) => r.status === 'bot-gated').length;
  const warnings = results.filter((r) => r.status === 'warn').length;
  const hardFailures = results.filter((r) => r.status === 'hard-fail').length;

  return {
    total: results.length,
    ok,
    botGated,
    warnings,
    hardFailures,
    results,
  };
}

async function main(): Promise<void> {
  const args = new Set(process.argv.slice(2));
  const jsonOutput = args.has('--json');
  const strict = args.has('--strict');

  const report = await checkExternalLinks(process.cwd());

  if (jsonOutput) {
    console.log(JSON.stringify(report, null, 2));
  } else {
    console.log(
      `[check-external-links] Checked ${report.total} unique URL(s): ${report.ok} ok, ${report.botGated} bot-gated, ${report.warnings} warning(s), ${report.hardFailures} hard failure(s).`,
    );
    for (const r of report.results) {
      if (r.status === 'ok') continue;
      console.log(
        `  [${r.status.toUpperCase()}] ${r.url} (${r.detail}) <- ${r.sources.join(', ')}`,
      );
    }
  }

  if (report.hardFailures > 0 || (strict && report.warnings > 0)) {
    process.exit(1);
  }
}

const isEntrypoint =
  process.argv[1] !== undefined &&
  pathToFileURL(path.resolve(process.argv[1])).href === import.meta.url;

if (isEntrypoint) {
  void main();
}
