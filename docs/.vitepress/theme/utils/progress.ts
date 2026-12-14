export type MasteryStatus = 'unstarted' | 'reviewing' | 'mastered'

export type ProgressMap = Record<string, MasteryStatus>

export const PROGRESS_STORAGE_KEY = 'interview-book:progress:v2'
export const PROGRESS_UPDATED_EVENT = 'interview-book:progress-updated'

export interface CatalogItemLike {
  id: string
  category: string
  categoryLabel: string
  categoryLabelEn: string
  route: string
}

export interface ProgressStats {
  total: number
  mastered: number
  reviewing: number
  unstarted: number
  percentage: number
}

export interface CategoryProgressStats extends ProgressStats {
  category: string
  categoryLabel: string
  categoryLabelEn: string
  route: string
}

const UNSAFE_KEYS = new Set(['__proto__', 'constructor', 'prototype'])

export function isValidMasteryStatus(value: unknown): value is MasteryStatus {
  return value === 'unstarted' || value === 'reviewing' || value === 'mastered'
}

function sanitizeProgressRecord(input: Record<string, unknown>): ProgressMap {
  const sanitized: ProgressMap = {}
  for (const [key, value] of Object.entries(input)) {
    if (typeof key !== 'string' || key.length === 0 || UNSAFE_KEYS.has(key)) {
      continue
    }
    if (isValidMasteryStatus(value)) {
      sanitized[key] = value
    }
  }
  return sanitized
}

function getStorage(): Storage | null {
  if (typeof window === 'undefined') {
    return null
  }
  try {
    return window.localStorage ?? null
  } catch {
    return null
  }
}

export function loadProgress(): ProgressMap {
  const storage = getStorage()
  if (!storage) {
    return {}
  }
  try {
    const raw = storage.getItem(PROGRESS_STORAGE_KEY)
    if (!raw) {
      return {}
    }
    const parsed: unknown = JSON.parse(raw)
    if (parsed === null || typeof parsed !== 'object' || Array.isArray(parsed)) {
      return {}
    }
    return sanitizeProgressRecord(parsed as Record<string, unknown>)
  } catch {
    return {}
  }
}

export function saveProgress(progress: ProgressMap): void {
  const storage = getStorage()
  if (!storage) {
    return
  }
  try {
    const sanitized = sanitizeProgressRecord(progress)
    storage.setItem(PROGRESS_STORAGE_KEY, JSON.stringify(sanitized))
    if (
      typeof window !== 'undefined' &&
      typeof window.dispatchEvent === 'function' &&
      typeof Event === 'function'
    ) {
      window.dispatchEvent(new Event(PROGRESS_UPDATED_EVENT))
    }
  } catch {
    // Ignore storage quota or privacy mode errors.
  }
}

export function subscribeProgress(listener: (next: ProgressMap) => void): () => void {
  if (
    typeof window === 'undefined' ||
    typeof window.addEventListener !== 'function' ||
    typeof window.removeEventListener !== 'function'
  ) {
    return () => {}
  }

  const handleUpdated = () => {
    listener(loadProgress())
  }

  const handleStorage = (event: StorageEvent) => {
    if (event.key === null || event.key === PROGRESS_STORAGE_KEY) {
      listener(loadProgress())
    }
  }

  window.addEventListener(PROGRESS_UPDATED_EVENT, handleUpdated)
  window.addEventListener('storage', handleStorage)

  return () => {
    window.removeEventListener(PROGRESS_UPDATED_EVENT, handleUpdated)
    window.removeEventListener('storage', handleStorage)
  }
}

export function cycleStatus(current?: MasteryStatus): MasteryStatus {
  if (current === 'reviewing') {
    return 'mastered'
  }
  if (current === 'mastered') {
    return 'unstarted'
  }
  return 'reviewing'
}

export function computeStats(
  items: readonly CatalogItemLike[],
  progress: ProgressMap,
): ProgressStats {
  const total = items.length
  let mastered = 0
  let reviewing = 0
  let unstarted = 0

  for (const item of items) {
    const status = progress[item.id]
    if (status === 'mastered') {
      mastered += 1
    } else if (status === 'reviewing') {
      reviewing += 1
    } else {
      unstarted += 1
    }
  }

  const percentage = total === 0 ? 0 : Math.round((mastered / total) * 100)
  return {
    total,
    mastered,
    reviewing,
    unstarted,
    percentage,
  }
}

export function computeCategoryStats(
  items: readonly CatalogItemLike[],
  progress: ProgressMap,
): CategoryProgressStats[] {
  const groups = new Map<
    string,
    {
      category: string
      categoryLabel: string
      categoryLabelEn: string
      route: string
      items: CatalogItemLike[]
    }
  >()

  for (const item of items) {
    const existing = groups.get(item.category)
    if (existing) {
      existing.items.push(item)
    } else {
      const pageRoute = item.route.split('#')[0] || item.route
      groups.set(item.category, {
        category: item.category,
        categoryLabel: item.categoryLabel,
        categoryLabelEn: item.categoryLabelEn,
        route: pageRoute,
        items: [item],
      })
    }
  }

  const result: CategoryProgressStats[] = []
  for (const group of groups.values()) {
    const stats = computeStats(group.items, progress)
    result.push({
      category: group.category,
      categoryLabel: group.categoryLabel,
      categoryLabelEn: group.categoryLabelEn,
      route: group.route,
      ...stats,
    })
  }
  return result
}

export function serializeProgress(progress: ProgressMap): string {
  const sanitized = sanitizeProgressRecord(progress)
  return JSON.stringify(sanitized, null, 2)
}

export function parseProgressImport(raw: string): ProgressMap {
  let parsed: unknown
  try {
    parsed = JSON.parse(raw)
  } catch {
    throw new Error('Invalid JSON format in progress import payload.')
  }

  if (parsed === null || typeof parsed !== 'object' || Array.isArray(parsed)) {
    throw new Error('Invalid progress payload: expected a JSON object.')
  }

  const result: ProgressMap = {}
  for (const [key, value] of Object.entries(parsed as Record<string, unknown>)) {
    if (typeof key !== 'string' || key.length === 0) {
      throw new Error('Invalid progress key in import payload.')
    }
    if (UNSAFE_KEYS.has(key)) {
      throw new Error(`Disallowed key "${key}" in import payload.`)
    }
    if (!isValidMasteryStatus(value)) {
      throw new Error(
        `Invalid mastery status for "${key}": expected "unstarted", "reviewing", or "mastered".`,
      )
    }
    result[key] = value
  }

  return result
}
