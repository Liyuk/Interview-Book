import { afterEach, describe, expect, it } from 'vitest';
import {
  PROGRESS_STORAGE_KEY,
  computeCategoryStats,
  computeStats,
  cycleStatus,
  loadProgress,
  parseProgressImport,
  saveProgress,
  serializeProgress,
  type CatalogItemLike,
  type ProgressMap,
} from '../docs/.vitepress/theme/utils/progress';

const SAMPLE_ITEMS: CatalogItemLike[] = [
  {
    id: 'basic-1',
    category: 'basic',
    categoryLabel: '基础',
    categoryLabelEn: 'Basic',
    route: '/guide/basic#html',
  },
  {
    id: 'basic-2',
    category: 'basic',
    categoryLabel: '基础',
    categoryLabelEn: 'Basic',
    route: '/guide/basic#css',
  },
  {
    id: 'coding-1',
    category: 'coding',
    categoryLabel: '手写代码',
    categoryLabelEn: 'Coding Challenges',
    route: '/coding/shuffle',
  },
];

const originalWindow = globalThis.window;

afterEach(() => {
  if (originalWindow === undefined) {
    Reflect.deleteProperty(globalThis, 'window');
  } else {
    Object.defineProperty(globalThis, 'window', {
      value: originalWindow,
      configurable: true,
      writable: true,
    });
  }
});

function installMockStorage(): Map<string, string> {
  const store = new Map<string, string>();
  const mockStorage: Storage = {
    get length() {
      return store.size;
    },
    clear() {
      store.clear();
    },
    getItem(key: string) {
      return store.get(key) ?? null;
    },
    key(index: number) {
      return [...store.keys()][index] ?? null;
    },
    removeItem(key: string) {
      store.delete(key);
    },
    setItem(key: string, value: string) {
      store.set(key, value);
    },
  };

  Object.defineProperty(globalThis, 'window', {
    value: { localStorage: mockStorage },
    configurable: true,
    writable: true,
  });

  return store;
}

describe('cycleStatus', () => {
  it('cycles unstarted -> reviewing -> mastered -> unstarted', () => {
    expect(cycleStatus(undefined)).toBe('reviewing');
    expect(cycleStatus('unstarted')).toBe('reviewing');
    expect(cycleStatus('reviewing')).toBe('mastered');
    expect(cycleStatus('mastered')).toBe('unstarted');
  });
});

describe('computeStats & computeCategoryStats', () => {
  it('computes overall progress statistics and handles empty item arrays', () => {
    const progress: ProgressMap = {
      'basic-1': 'mastered',
      'basic-2': 'reviewing',
    };

    expect(computeStats(SAMPLE_ITEMS, progress)).toEqual({
      total: 3,
      mastered: 1,
      reviewing: 1,
      unstarted: 1,
      percentage: 33,
    });

    expect(computeStats([], progress)).toEqual({
      total: 0,
      mastered: 0,
      reviewing: 0,
      unstarted: 0,
      percentage: 0,
    });
  });

  it('computes per-category statistics with normalized routes', () => {
    const progress: ProgressMap = {
      'basic-1': 'mastered',
      'coding-1': 'mastered',
    };

    const categories = computeCategoryStats(SAMPLE_ITEMS, progress);
    expect(categories).toEqual([
      {
        category: 'basic',
        categoryLabel: '基础',
        categoryLabelEn: 'Basic',
        route: '/guide/basic',
        total: 2,
        mastered: 1,
        reviewing: 0,
        unstarted: 1,
        percentage: 50,
      },
      {
        category: 'coding',
        categoryLabel: '手写代码',
        categoryLabelEn: 'Coding Challenges',
        route: '/coding/shuffle',
        total: 1,
        mastered: 1,
        reviewing: 0,
        unstarted: 0,
        percentage: 100,
      },
    ]);
  });
});

describe('serializeProgress & parseProgressImport', () => {
  it('roundtrips valid progress records', () => {
    const progress: ProgressMap = {
      'basic-1': 'mastered',
      'basic-2': 'reviewing',
      'coding-1': 'unstarted',
    };

    const serialized = serializeProgress(progress);
    expect(parseProgressImport(serialized)).toEqual(progress);
  });

  it('throws on malformed JSON, non-objects, invalid status values, and unsafe keys', () => {
    expect(() => parseProgressImport('{invalid json')).toThrow();
    expect(() => parseProgressImport('[]')).toThrow();
    expect(() => parseProgressImport('"string"')).toThrow();
    expect(() => parseProgressImport('null')).toThrow();
    expect(() => parseProgressImport('{"basic-1":"done"}')).toThrow();
    expect(() => parseProgressImport('{"":"mastered"}')).toThrow();
    expect(() => parseProgressImport('{"__proto__":"mastered"}')).toThrow();
  });
});

describe('SSR safety and storage persistence', () => {
  it('is SSR-safe when window is undefined', () => {
    Reflect.deleteProperty(globalThis, 'window');
    expect(loadProgress()).toEqual({});
    expect(() => saveProgress({ 'basic-1': 'mastered' })).not.toThrow();
  });

  it('saves, loads, and sanitizes progress via window.localStorage', () => {
    const store = installMockStorage();
    saveProgress({
      'basic-1': 'mastered',
      'basic-2': 'reviewing',
    });

    expect(store.has(PROGRESS_STORAGE_KEY)).toBe(true);
    expect(loadProgress()).toEqual({
      'basic-1': 'mastered',
      'basic-2': 'reviewing',
    });

    store.set(PROGRESS_STORAGE_KEY, '{corrupt');
    expect(loadProgress()).toEqual({});

    store.set(PROGRESS_STORAGE_KEY, '{"basic-1":"mastered","bad":"invalid"}');
    expect(loadProgress()).toEqual({ 'basic-1': 'mastered' });
  });
});
