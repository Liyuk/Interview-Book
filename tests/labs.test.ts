import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { PLAYBOOK_LABS, RUNNABLE_LABS, extractLabSource } from '../scripts/run-lab.ts';

describe('run-lab registry & markdown extraction', () => {
  it('registers every coding lab markdown file in RUNNABLE_LABS or PLAYBOOK_LABS', () => {
    const codingDir = path.resolve(process.cwd(), 'docs', 'coding');
    const diskSlugs = fs
      .readdirSync(codingDir)
      .filter((name) => name.endsWith('.md') && name !== 'index.md')
      .map((name) => name.replace(/\.md$/, ''))
      .sort();

    const registered = [...RUNNABLE_LABS, ...PLAYBOOK_LABS].sort();
    expect(registered).toEqual(diskSlugs);
  });

  it('extracts TS blocks strictly from inside <AnswerReveal> and ignores external snippets', () => {
    const sample = [
      '# Sample Lab',
      '',
      '```ts',
      '// Illustrative bad snippet outside AnswerReveal',
      'const ignoredOutside = true',
      '```',
      '',
      '<AnswerReveal title="Show code">',
      '',
      '```ts',
      'export const insideOne = 1',
      '```',
      '',
      '</AnswerReveal>',
      '',
      '<AnswerReveal title="Show part 2">',
      '',
      '```typescript',
      'export const insideTwo = insideOne + 1',
      '```',
      '',
      '</AnswerReveal>',
    ].join('\n');

    const extracted = extractLabSource(sample, 'sample-lab');
    expect(extracted).toContain('export const insideOne = 1');
    expect(extracted).toContain('export const insideTwo = insideOne + 1');
    expect(extracted).not.toContain('ignoredOutside');
  });

  it('extracts valid TypeScript from all 8 RUNNABLE_LABS docs without throwing', () => {
    for (const slug of RUNNABLE_LABS) {
      const mdPath = path.resolve(process.cwd(), 'docs', 'coding', `${slug}.md`);
      const markdown = fs.readFileSync(mdPath, 'utf8');
      const extracted = extractLabSource(markdown, slug);
      expect(extracted.trim().length).toBeGreaterThan(50);
    }
  });
});
