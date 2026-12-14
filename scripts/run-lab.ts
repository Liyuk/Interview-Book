import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { updateAnswerRevealDepth, updateFenceState, type FenceState } from './lib/markdown.ts';

export const RUNNABLE_LABS = [
  'agent-tool-loop',
  'async-and-promise',
  'durable-workflow',
  'file-manager',
  'hybrid-rag-eval',
  'mcp-sandbox-guard',
  'shuffle',
  'webhook-idempotency',
] as const;

export const PLAYBOOK_LABS = ['live-debugging'] as const;

export type RunnableLabSlug = (typeof RUNNABLE_LABS)[number];

export function isRunnableLab(slug: string): slug is RunnableLabSlug {
  return (RUNNABLE_LABS as readonly string[]).includes(slug);
}

export function extractLabSource(markdown: string, slug: string): string {
  const lines = markdown.replace(/\r\n/g, '\n').split('\n');
  let fence: FenceState | null = null;
  let answerRevealDepth = 0;
  let inTargetTsBlock = false;
  let currentBlockLines: string[] = [];
  const blocks: string[] = [];

  for (const rawLine of lines) {
    const fenceUpdate = updateFenceState(rawLine.trimStart(), fence);

    if (!fence && fenceUpdate.next && fenceUpdate.isFenceLine) {
      const infoToken = rawLine
        .trimStart()
        .slice(fenceUpdate.next.length)
        .trim()
        .toLowerCase()
        .split(/\s+/)[0];
      inTargetTsBlock =
        answerRevealDepth > 0 && (infoToken === 'ts' || infoToken === 'typescript');
      if (inTargetTsBlock) {
        currentBlockLines = [];
      }
      fence = fenceUpdate.next;
      continue;
    }

    if (fence && !fenceUpdate.next && fenceUpdate.isFenceLine) {
      if (inTargetTsBlock) {
        blocks.push(currentBlockLines.join('\n').trimEnd());
      }
      inTargetTsBlock = false;
      currentBlockLines = [];
      fence = null;
      continue;
    }

    if (fence !== null) {
      if (inTargetTsBlock) {
        currentBlockLines.push(rawLine);
      }
      continue;
    }

    const arUpdate = updateAnswerRevealDepth(rawLine, answerRevealDepth);
    answerRevealDepth = arUpdate.nextDepth;
  }

  if (blocks.length === 0) {
    throw new Error(
      `[run-lab] No TypeScript code block found inside <AnswerReveal> for "${slug}".`,
    );
  }

  return `${blocks.join('\n\n')}\n`;
}

export function runLab(
  slug: string,
  repoRoot = process.cwd(),
): { slug: RunnableLabSlug; durationMs: number } {
  if ((PLAYBOOK_LABS as readonly string[]).includes(slug)) {
    throw new Error(
      `[run-lab] "${slug}" is a live debugging narrative playbook without an executable TypeScript lab script.`,
    );
  }
  if (!isRunnableLab(slug)) {
    throw new Error(
      `[run-lab] Unknown lab "${slug}". Available runnable labs: ${RUNNABLE_LABS.join(', ')}`,
    );
  }

  const mdPath = path.join(repoRoot, 'docs', 'coding', `${slug}.md`);
  if (!fs.existsSync(mdPath)) {
    throw new Error(`[run-lab] Lab markdown file not found: ${mdPath}`);
  }

  const markdown = fs.readFileSync(mdPath, 'utf8');
  const source = extractLabSource(markdown, slug);

  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), `interview-book-lab-${slug}-`));
  const tempScriptPath = path.join(tmpDir, `${slug}.mts`);

  try {
    fs.writeFileSync(tempScriptPath, source, 'utf8');

    const localTsxBin = path.join(
      repoRoot,
      'node_modules',
      '.bin',
      process.platform === 'win32' ? 'tsx.cmd' : 'tsx',
    );
    const hasLocalTsx = fs.existsSync(localTsxBin);
    const command = hasLocalTsx ? localTsxBin : 'npx';
    const commandArgs = hasLocalTsx ? [tempScriptPath] : ['tsx', tempScriptPath];

    const startedAt = Date.now();
    const result = spawnSync(command, commandArgs, {
      cwd: repoRoot,
      stdio: 'inherit',
      env: process.env,
    });
    const durationMs = Date.now() - startedAt;

    if (result.error) {
      throw result.error;
    }
    if (result.status !== 0) {
      throw new Error(
        `[run-lab] Lab "${slug}" exited with non-zero status ${String(result.status)}.`,
      );
    }

    return { slug, durationMs };
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
}

function main(): void {
  const args = process.argv.slice(2).filter((arg) => arg !== '--');

  if (args.length === 0 || args.includes('--help') || args.includes('-h')) {
    console.log('Usage:');
    console.log('  npm run lab -- --list');
    console.log('  npm run lab -- <slug>');
    console.log('  npm run lab -- --all');
    console.log(`\nRunnable labs (${RUNNABLE_LABS.length}): ${RUNNABLE_LABS.join(', ')}`);
    console.log(`Narrative playbooks (${PLAYBOOK_LABS.length}): ${PLAYBOOK_LABS.join(', ')}`);
    return;
  }

  if (args.includes('--list')) {
    console.log(`Runnable TypeScript labs (${RUNNABLE_LABS.length}):`);
    for (const slug of RUNNABLE_LABS) {
      console.log(`  - ${slug} (npm run lab -- ${slug})`);
    }
    console.log(`\nPlaybook labs (${PLAYBOOK_LABS.length}):`);
    for (const slug of PLAYBOOK_LABS) {
      console.log(`  - ${slug} (narrative triage guide)`);
    }
    return;
  }

  const repoRoot = process.cwd();

  if (args.includes('--all')) {
    const results: Array<{ slug: RunnableLabSlug; durationMs: number }> = [];
    for (const slug of RUNNABLE_LABS) {
      console.log(`\n[run-lab] Running "${slug}"...`);
      results.push(runLab(slug, repoRoot));
    }
    const totalMs = results.reduce((sum, item) => sum + item.durationMs, 0);
    console.log(
      `\n[run-lab] Passed ${results.length}/${RUNNABLE_LABS.length} runnable labs in ${totalMs}ms.`,
    );
    return;
  }

  const slug = args[0];
  const { durationMs } = runLab(slug, repoRoot);
  console.log(`\n[run-lab] Passed "${slug}" in ${durationMs}ms.`);
}

const isEntrypoint =
  process.argv[1] !== undefined &&
  pathToFileURL(path.resolve(process.argv[1])).href === import.meta.url;

if (isEntrypoint) {
  main();
}
