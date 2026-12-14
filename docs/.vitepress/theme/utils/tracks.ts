import type { CatalogItem, Difficulty } from './catalog'
import { computeStats, type MasteryStatus, type ProgressMap, type ProgressStats } from './progress'

export type RoleTrackId = 'all' | 'fullstack' | 'ai' | 'fde' | 'sprint'

export interface RoleTrack {
  id: RoleTrackId
  label: string
  labelEn: string
  categories: readonly string[] | null
  deepDiveOnly?: boolean
}

export const ROLE_TRACKS: readonly RoleTrack[] = [
  {
    id: 'all',
    label: '全部 6 域',
    labelEn: 'All 6 Domains',
    categories: null,
    deepDiveOnly: false,
  },
  {
    id: 'fullstack',
    label: '全栈冲刺',
    labelEn: 'Full-Stack',
    categories: [
      'basic',
      'advanced',
      'framework',
      'backend-data',
      'engineering',
      'architecture',
      'coding',
      'system-design',
    ],
  },
  {
    id: 'ai',
    label: 'AI 全栈与 Agent',
    labelEn: 'AI Systems',
    categories: ['ai-systems', 'backend-data', 'engineering', 'coding', 'system-design'],
  },
  {
    id: 'fde',
    label: 'FDE 驻场交付',
    labelEn: 'Forward Deployed (FDE)',
    categories: ['fde', 'ai-systems', 'backend-data', 'engineering', 'coding', 'system-design'],
  },
  {
    id: 'sprint',
    label: '高频冲刺（机试+设计+深挖）',
    labelEn: 'High-Leverage Sprint',
    categories: ['coding', 'system-design', 'ai-systems', 'fde', 'backend-data', 'framework'],
    deepDiveOnly: true,
  },
]

export type MeceDomainId =
  | 'domain-1'
  | 'domain-2'
  | 'domain-3'
  | 'domain-4'
  | 'domain-5'
  | 'domain-6'

export interface MeceDomain {
  id: MeceDomainId
  label: string
  labelEn: string
  categories: readonly string[]
}

export const MECE_DOMAINS: readonly MeceDomain[] = [
  {
    id: 'domain-1',
    label: '域 1 · 客户端与 Web',
    labelEn: '1. Client & Web',
    categories: ['basic', 'advanced', 'framework'],
  },
  {
    id: 'domain-2',
    label: '域 2 · 后端与数据',
    labelEn: '2. Backend & Data',
    categories: ['backend-data', 'architecture'],
  },
  {
    id: 'domain-3',
    label: '域 3 · 工程与云运维',
    labelEn: '3. Eng & Cloud',
    categories: ['engineering'],
  },
  {
    id: 'domain-4',
    label: '域 4 · AI 与 Agent',
    labelEn: '4. AI & Agents',
    categories: ['ai-systems'],
  },
  {
    id: 'domain-5',
    label: '域 5 · FDE 交付',
    labelEn: '5. FDE Delivery',
    categories: ['fde'],
  },
  {
    id: 'domain-6',
    label: '域 6 · 机试设计与基础',
    labelEn: '6. Labs, Design & CS',
    categories: ['coding', 'system-design', 'foundation', 'collection', 'team'],
  },
]

export interface DomainProgressStats extends ProgressStats {
  id: MeceDomainId
  label: string
  labelEn: string
  categories: readonly string[]
}

export interface StudyFilterState {
  track: RoleTrackId
  domain: 'all' | MeceDomainId
  category: string
  difficulty: 'all' | Difficulty
  status: 'all' | MasteryStatus
  deepDiveOnly: boolean
  query: string
}

export const DEFAULT_STUDY_FILTERS: StudyFilterState = {
  track: 'all',
  domain: 'all',
  category: 'all',
  difficulty: 'all',
  status: 'all',
  deepDiveOnly: false,
  query: '',
}

const VALID_TRACK_IDS = new Set<RoleTrackId>(ROLE_TRACKS.map((track) => track.id))
const VALID_DOMAIN_IDS = new Set<MeceDomainId>(MECE_DOMAINS.map((domain) => domain.id))
const VALID_DIFFICULTIES = new Set<Difficulty>(['basic', 'intermediate', 'advanced'])
const VALID_STATUSES = new Set<MasteryStatus>(['unstarted', 'reviewing', 'mastered'])

export function getRoleTrack(trackId: RoleTrackId): RoleTrack {
  return ROLE_TRACKS.find((track) => track.id === trackId) ?? ROLE_TRACKS[0]
}

export function getMeceDomain(domainId: MeceDomainId): MeceDomain | undefined {
  return MECE_DOMAINS.find((domain) => domain.id === domainId)
}

export function countRoleTrackItems(
  items: readonly CatalogItem[],
  trackId: RoleTrackId,
): number {
  const track = getRoleTrack(trackId)
  const categorySet = track.categories ? new Set(track.categories) : null

  return items.filter((item) => {
    if (categorySet && !categorySet.has(item.category)) {
      return false
    }
    if (track.deepDiveOnly && !item.hasDeepDive) {
      return false
    }
    return true
  }).length
}

export function computeDomainStats(
  items: readonly CatalogItem[],
  progress: ProgressMap,
): DomainProgressStats[] {
  return MECE_DOMAINS.map((domain) => {
    const categorySet = new Set(domain.categories)
    const domainItems = items.filter((item) => categorySet.has(item.category))
    const stats = computeStats(domainItems, progress)
    return {
      id: domain.id,
      label: domain.label,
      labelEn: domain.labelEn,
      categories: domain.categories,
      ...stats,
    }
  })
}

export function filterCatalogItems(
  items: readonly CatalogItem[],
  progress: ProgressMap,
  filters: StudyFilterState,
): CatalogItem[] {
  const trackDef = getRoleTrack(filters.track)
  const trackCategories = trackDef.categories ? new Set(trackDef.categories) : null
  const domainDef = filters.domain !== 'all' ? getMeceDomain(filters.domain) : undefined
  const domainCategories = domainDef ? new Set(domainDef.categories) : null
  const requireDeepDive = Boolean(filters.deepDiveOnly || trackDef.deepDiveOnly)
  const normalizedQuery = filters.query.trim().toLowerCase()

  return items.filter((item) => {
    if (trackCategories && !trackCategories.has(item.category)) {
      return false
    }
    if (domainCategories && !domainCategories.has(item.category)) {
      return false
    }
    if (filters.category !== 'all' && item.category !== filters.category) {
      return false
    }
    if (filters.difficulty !== 'all' && item.difficulty !== filters.difficulty) {
      return false
    }
    const itemStatus: MasteryStatus = progress[item.id] ?? 'unstarted'
    if (filters.status !== 'all' && itemStatus !== filters.status) {
      return false
    }
    if (requireDeepDive && !item.hasDeepDive) {
      return false
    }
    if (normalizedQuery.length > 0) {
      const haystack = [
        item.title,
        item.section,
        item.categoryLabel,
        item.categoryLabelEn,
        item.id,
      ]
        .join(' ')
        .toLowerCase()
      if (!haystack.includes(normalizedQuery)) {
        return false
      }
    }
    return true
  })
}

export function pickNextDrillItem(
  items: readonly CatalogItem[],
  progress: ProgressMap,
  currentId?: string | null,
  randomFn: () => number = Math.random,
): CatalogItem | null {
  if (items.length === 0) {
    return null
  }

  const reviewing: CatalogItem[] = []
  const unstarted: CatalogItem[] = []

  for (const item of items) {
    const status = progress[item.id] ?? 'unstarted'
    if (status === 'reviewing') {
      reviewing.push(item)
    } else if (status === 'unstarted') {
      unstarted.push(item)
    }
  }

  const pool = reviewing.length > 0 ? reviewing : unstarted.length > 0 ? unstarted : items
  const candidates =
    currentId && pool.length > 1 ? pool.filter((item) => item.id !== currentId) : pool
  const activePool = candidates.length > 0 ? candidates : pool

  const rawRandom = randomFn()
  const clamped = Number.isFinite(rawRandom) ? Math.min(0.999999999, Math.max(0, rawRandom)) : 0
  const index = Math.floor(clamped * activePool.length)
  return activePool[index] ?? null
}

export function parseStudyFiltersFromSearch(
  search: string,
  validCategoryIds: readonly string[],
): StudyFilterState {
  const cleaned = search.startsWith('?') ? search.slice(1) : search
  const params = new URLSearchParams(cleaned)
  const categorySet = new Set(validCategoryIds)

  const rawTrack = params.get('track')
  const track: RoleTrackId =
    rawTrack && VALID_TRACK_IDS.has(rawTrack as RoleTrackId)
      ? (rawTrack as RoleTrackId)
      : DEFAULT_STUDY_FILTERS.track

  const rawDomain = params.get('domain')
  const domain: 'all' | MeceDomainId =
    rawDomain && VALID_DOMAIN_IDS.has(rawDomain as MeceDomainId)
      ? (rawDomain as MeceDomainId)
      : DEFAULT_STUDY_FILTERS.domain

  const rawCategory = params.get('category')
  const category =
    rawCategory && categorySet.has(rawCategory) ? rawCategory : DEFAULT_STUDY_FILTERS.category

  const rawDifficulty = params.get('difficulty')
  const difficulty: 'all' | Difficulty =
    rawDifficulty && VALID_DIFFICULTIES.has(rawDifficulty as Difficulty)
      ? (rawDifficulty as Difficulty)
      : DEFAULT_STUDY_FILTERS.difficulty

  const rawStatus = params.get('status')
  const status: 'all' | MasteryStatus =
    rawStatus && VALID_STATUSES.has(rawStatus as MasteryStatus)
      ? (rawStatus as MasteryStatus)
      : DEFAULT_STUDY_FILTERS.status

  const rawDeep = params.get('deep')
  const deepDiveOnly = rawDeep === '1' || rawDeep === 'true'

  const query = params.get('q') ?? DEFAULT_STUDY_FILTERS.query

  return {
    track,
    domain: category !== 'all' ? 'all' : domain,
    category,
    difficulty,
    status,
    deepDiveOnly,
    query,
  }
}

export function serializeStudyFiltersToSearch(filters: StudyFilterState): string {
  const params = new URLSearchParams()

  if (filters.track !== DEFAULT_STUDY_FILTERS.track) {
    params.set('track', filters.track)
  }
  if (filters.domain !== DEFAULT_STUDY_FILTERS.domain) {
    params.set('domain', filters.domain)
  }
  if (filters.category !== DEFAULT_STUDY_FILTERS.category) {
    params.set('category', filters.category)
  }
  if (filters.difficulty !== DEFAULT_STUDY_FILTERS.difficulty) {
    params.set('difficulty', filters.difficulty)
  }
  if (filters.status !== DEFAULT_STUDY_FILTERS.status) {
    params.set('status', filters.status)
  }
  if (filters.deepDiveOnly) {
    params.set('deep', '1')
  }
  const trimmedQuery = filters.query.trim()
  if (trimmedQuery.length > 0) {
    params.set('q', trimmedQuery)
  }

  const encoded = params.toString()
  return encoded.length > 0 ? `?${encoded}` : ''
}
