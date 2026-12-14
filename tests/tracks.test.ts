import { describe, expect, it } from 'vitest';
import type { CatalogItem } from '../docs/.vitepress/theme/utils/catalog';
import {
  DEFAULT_STUDY_FILTERS,
  MECE_DOMAINS,
  ROLE_TRACKS,
  computeDomainStats,
  countRoleTrackItems,
  filterCatalogItems,
  parseStudyFiltersFromSearch,
  pickNextDrillItem,
  serializeStudyFiltersToSearch,
} from '../docs/.vitepress/theme/utils/tracks';

function makeItem(overrides: Partial<CatalogItem> & { id: string; category: string }): CatalogItem {
  const { id, category, ...rest } = overrides;
  return {
    id,
    title: `Topic ${id}`,
    category,
    categoryLabel: category,
    categoryLabelEn: category,
    section: 'General',
    difficulty: 'intermediate',
    sourcePath: `docs/guide/${category}.md`,
    route: `/guide/${category}#sec`,
    hasDeepDive: false,
    ...rest,
  };
}

const ITEMS: CatalogItem[] = [
  makeItem({ id: 'b1', category: 'basic', difficulty: 'basic' }),
  makeItem({ id: 'f1', category: 'framework', hasDeepDive: true }),
  makeItem({ id: 'bd1', category: 'backend-data', hasDeepDive: true }),
  makeItem({ id: 'eng1', category: 'engineering' }),
  makeItem({ id: 'ai1', category: 'ai-systems', difficulty: 'advanced', hasDeepDive: true }),
  makeItem({ id: 'fde1', category: 'fde', difficulty: 'advanced', hasDeepDive: true }),
  makeItem({ id: 'c1', category: 'coding', difficulty: 'advanced', hasDeepDive: true }),
  makeItem({ id: 'sd1', category: 'system-design', difficulty: 'advanced', hasDeepDive: true }),
  makeItem({ id: 'fd1', category: 'foundation' }),
];

describe('computeDomainStats', () => {
  it('computes 6 MECE domains accurately from catalog items and progress', () => {
    const progress = {
      b1: 'mastered' as const,
      ai1: 'reviewing' as const,
      c1: 'mastered' as const,
    };

    const stats = computeDomainStats(ITEMS, progress);
    expect(stats).toHaveLength(MECE_DOMAINS.length);

    const d1 = stats.find((d) => d.id === 'domain-1');
    expect(d1).toMatchObject({ total: 2, mastered: 1, reviewing: 0, percentage: 50 });

    const d4 = stats.find((d) => d.id === 'domain-4');
    expect(d4).toMatchObject({ total: 1, mastered: 0, reviewing: 1, percentage: 0 });

    const d6 = stats.find((d) => d.id === 'domain-6');
    expect(d6).toMatchObject({ total: 3, mastered: 1, reviewing: 0, percentage: 33 });
  });
});

describe('ROLE_TRACKS & filterCatalogItems', () => {
  it('filters accurately across all 5 role tracks and sprint deep-dive flag', () => {
    const counts = Object.fromEntries(
      ROLE_TRACKS.map((t) => [t.id, countRoleTrackItems(ITEMS, t.id)]),
    );

    expect(counts.all).toBe(9);
    expect(counts.fullstack).toBe(6);
    expect(counts.ai).toBe(5);
    expect(counts.fde).toBe(6);
    expect(counts.sprint).toBe(6);
  });

  it('filters by domain, category, difficulty, status, deepDiveOnly, and query', () => {
    const progress = { ai1: 'reviewing' as const, c1: 'mastered' as const };

    const aiOnly = filterCatalogItems(ITEMS, progress, {
      ...DEFAULT_STUDY_FILTERS,
      track: 'ai',
      status: 'reviewing',
    });
    expect(aiOnly.map((i) => i.id)).toEqual(['ai1']);

    const domain1 = filterCatalogItems(ITEMS, progress, {
      ...DEFAULT_STUDY_FILTERS,
      domain: 'domain-1',
      deepDiveOnly: true,
    });
    expect(domain1.map((i) => i.id)).toEqual(['f1']);
  });
});

describe('pickNextDrillItem', () => {
  it('prioritizes reviewing items over unstarted items and avoids repeating currentId when possible', () => {
    const progress = {
      b1: 'mastered' as const,
      f1: 'reviewing' as const,
      bd1: 'reviewing' as const,
    };

    const pick1 = pickNextDrillItem(ITEMS, progress, 'f1', () => 0);
    expect(pick1?.id).toBe('bd1');

    const pickUnstarted = pickNextDrillItem(ITEMS, { b1: 'mastered', f1: 'mastered' }, undefined, () => 0);
    expect(pickUnstarted?.id).toBe('bd1');

    expect(pickNextDrillItem([], progress)).toBeNull();
  });
});

describe('URL search query serialization & parsing', () => {
  const validCategories = ['basic', 'framework', 'backend-data', 'ai-systems', 'fde', 'coding'];

  it('roundtrips filter state cleanly and omits defaults', () => {
    expect(serializeStudyFiltersToSearch(DEFAULT_STUDY_FILTERS)).toBe('');

    const search = serializeStudyFiltersToSearch({
      ...DEFAULT_STUDY_FILTERS,
      track: 'fde',
      category: 'fde',
      difficulty: 'advanced',
      status: 'reviewing',
      deepDiveOnly: true,
      query: 'webhook',
    });

    const parsed = parseStudyFiltersFromSearch(search, validCategories);
    expect(parsed).toEqual({
      track: 'fde',
      domain: 'all',
      category: 'fde',
      difficulty: 'advanced',
      status: 'reviewing',
      deepDiveOnly: true,
      query: 'webhook',
    });
  });

  it('sanitizes unknown or invalid URL parameters gracefully', () => {
    const parsed = parseStudyFiltersFromSearch(
      '?track=unknown&domain=bad&category=evil&difficulty=godlike&status=hacked&deep=0&q=rag',
      validCategories,
    );
    expect(parsed).toEqual({
      track: 'all',
      domain: 'all',
      category: 'all',
      difficulty: 'all',
      status: 'all',
      deepDiveOnly: false,
      query: 'rag',
    });
  });
});
