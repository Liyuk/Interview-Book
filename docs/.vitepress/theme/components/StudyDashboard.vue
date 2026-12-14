<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref, useId, watch } from 'vue'
import { withBase } from 'vitepress'
import rawCatalog from '../../data/catalog.json'
import type { CatalogData, Difficulty } from '../utils/catalog'
import {
  computeStats,
  cycleStatus,
  loadProgress,
  parseProgressImport,
  saveProgress,
  serializeProgress,
  subscribeProgress,
  type MasteryStatus,
  type ProgressMap,
} from '../utils/progress'
import {
  ROLE_TRACKS,
  computeDomainStats,
  countRoleTrackItems,
  filterCatalogItems,
  getMeceDomain,
  getRoleTrack,
  parseStudyFiltersFromSearch,
  pickNextDrillItem,
  serializeStudyFiltersToSearch,
  type MeceDomainId,
  type RoleTrackId,
  type StudyFilterState,
} from '../utils/tracks'

const INITIAL_VISIBLE_COUNT = 60

const props = withDefaults(
  defineProps<{
    locale?: 'zh' | 'en'
  }>(),
  {
    locale: 'zh',
  },
)

const catalog = rawCatalog as unknown as CatalogData
const validCategoryIds = catalog.categories.map((cat) => cat.id)

const progress = ref<ProgressMap>({})
const query = ref('')
const selectedTrack = ref<RoleTrackId>('all')
const selectedDomain = ref<'all' | MeceDomainId>('all')
const selectedCategory = ref<string>('all')
const selectedDifficulty = ref<'all' | Difficulty>('all')
const selectedStatus = ref<'all' | MasteryStatus>('all')
const deepDiveOnly = ref(false)
const showAll = ref(false)

const isHydrated = ref(false)
const isDrillOpen = ref(false)
const drillItemId = ref<string | null>(null)

const confirmingReset = ref(false)
const importInputRef = ref<HTMLInputElement | null>(null)
const notice = ref<{ type: 'success' | 'error'; text: string } | null>(null)
const searchInputId = useId()
let unsubscribe: (() => void) | null = null

const currentFilters = computed<StudyFilterState>(() => ({
  track: selectedTrack.value,
  domain: selectedDomain.value,
  category: selectedCategory.value,
  difficulty: selectedDifficulty.value,
  status: selectedStatus.value,
  deepDiveOnly: deepDiveOnly.value,
  query: query.value,
}))

onMounted(() => {
  progress.value = loadProgress()
  unsubscribe = subscribeProgress((next) => {
    progress.value = next
  })

  if (typeof window !== 'undefined') {
    const initial = parseStudyFiltersFromSearch(window.location.search, validCategoryIds)
    selectedTrack.value = initial.track
    selectedDomain.value = initial.domain
    selectedCategory.value = initial.category
    selectedDifficulty.value = initial.difficulty
    selectedStatus.value = initial.status
    deepDiveOnly.value = initial.deepDiveOnly
    query.value = initial.query
  }
  isHydrated.value = true
})

onUnmounted(() => {
  unsubscribe?.()
})

watch(currentFilters, (nextFilters) => {
  showAll.value = false
  if (!isHydrated.value || typeof window === 'undefined' || typeof window.history === 'undefined') {
    return
  }
  const nextSearch = serializeStudyFiltersToSearch(nextFilters)
  const nextUrl = `${window.location.pathname}${nextSearch}${window.location.hash}`
  const currentUrl = `${window.location.pathname}${window.location.search}${window.location.hash}`
  if (nextUrl !== currentUrl) {
    window.history.replaceState(null, '', nextUrl)
  }
})

const t = computed(() => {
  if (props.locale === 'en') {
    return {
      totalTopics: 'Total Topics',
      mastered: 'Mastered',
      reviewing: 'Reviewing',
      completion: 'Completion',
      progressAria: 'Overall study completion',
      enBannerTitle: 'Bilingual Navigation Note',
      enBannerBody:
        'All 316 topics across the 6 MECE domains are indexed here. Deep-dive guide prose links to Chinese (#section) chapters, while all 9 TypeScript Coding Labs and the 6-Domain Learning Roadmap are available in English.',
      enBannerRoadmap: '6-Domain Roadmap →',
      enBannerLabs: 'Coding Labs →',
      domainStripTitle: '6-Domain Mastery Overview (Click a domain to focus)',
      trackLabel: 'Role Track',
      drillTrigger: '🎯 Quick Drill',
      drillTitle: '🎯 Active Recall Quick Drill',
      drillHint: 'Answer out loud from memory first, then open the section cheat-sheet to verify.',
      drillOpenTopic: 'Open Cheat-Sheet / Lab →',
      drillMarkReviewing: 'Mark Reviewing · Next',
      drillMarkMastered: 'Mastered · Next',
      drillAnother: 'Another',
      drillClose: 'Close',
      searchLabel: 'Search topics',
      searchPlaceholder: 'Search by title, section, or keyword...',
      allCategories: 'All',
      difficultyLabel: 'Difficulty',
      statusLabel: 'Status',
      deepDiveOnly: 'Deep-dive only',
      deepDiveBadge: 'Deep Dive',
      openTopic: 'Open topic →',
      emptyCatalog: 'Topic catalog is currently empty. Run the catalog generator to populate items.',
      emptyFilter: 'No topics match the current filters.',
      resetFilters: 'Clear filters',
      showAll: (count: number) => `Show all ${count} topics`,
      showLess: 'Show fewer topics',
      showingCount: (visible: number, total: number) => `Showing ${visible} of ${total} matching topics`,
      exportJson: 'Export JSON',
      importJson: 'Import JSON',
      resetProgress: 'Reset Progress',
      confirmReset: 'Confirm Reset',
      cancelReset: 'Cancel',
      importSuccess: (count: number) => `Imported ${count} progress entries.`,
      importErrorPrefix: 'Import failed: ',
      resetSuccess: 'All local study progress has been reset.',
      difficulty: {
        all: 'All',
        basic: 'Basic',
        intermediate: 'Intermediate',
        advanced: 'Advanced',
      },
      status: {
        all: 'All',
        unstarted: 'Unstarted',
        reviewing: 'Reviewing',
        mastered: 'Mastered',
      },
    }
  }
  return {
    totalTopics: '题库总数',
    mastered: '已掌握',
    reviewing: '复习中',
    completion: '掌握进度',
    progressAria: '整体题库掌握进度',
    enBannerTitle: '',
    enBannerBody: '',
    enBannerRoadmap: '',
    enBannerLabs: '',
    domainStripTitle: 'MECE 六大能力域掌握概览（点击卡片直达聚焦）',
    trackLabel: '岗位路线',
    drillTrigger: '🎯 抽一题自测',
    drillTitle: '🎯 主动回忆自测卡片',
    drillHint: '先口述思路与权衡，再打开对应章节速查卡片或手写实现对照核验。',
    drillOpenTopic: '前往本节速查 / 题解 →',
    drillMarkReviewing: '标为复习中 · 下一题',
    drillMarkMastered: '已掌握 · 下一题',
    drillAnother: '换一题',
    drillClose: '收起',
    searchLabel: '搜索知识点',
    searchPlaceholder: '搜索标题、章节或关键词...',
    allCategories: '全部',
    difficultyLabel: '难度',
    statusLabel: '状态',
    deepDiveOnly: '仅看有深度解析',
    deepDiveBadge: '深度解析',
    openTopic: '前往阅读 →',
    emptyCatalog: '题库目录尚未生成，请先运行目录索引脚本生成数据。',
    emptyFilter: '没有符合当前筛选条件的知识点。',
    resetFilters: '清空筛选',
    showAll: (count: number) => `显示全部 ${count} 题`,
    showLess: '收起部分题目',
    showingCount: (visible: number, total: number) => `当前显示 ${visible} / ${total} 条匹配题目`,
    exportJson: '导出进度 JSON',
    importJson: '导入进度 JSON',
    resetProgress: '重置进度',
    confirmReset: '确认重置',
    cancelReset: '取消',
    importSuccess: (count: number) => `成功导入 ${count} 条学习进度记录。`,
    importErrorPrefix: '导入失败：',
    resetSuccess: '已清空本地学习进度。',
    difficulty: {
      all: '全部',
      basic: '基础',
      intermediate: '进阶',
      advanced: '高级',
    },
    status: {
      all: '全部',
      unstarted: '未开始',
      reviewing: '复习中',
      mastered: '已掌握',
    },
  }
})

const stats = computed(() => computeStats(catalog.items, progress.value))
const domainStats = computed(() => computeDomainStats(catalog.items, progress.value))

const trackCounts = computed(() => {
  const counts: Record<string, number> = {}
  for (const track of ROLE_TRACKS) {
    counts[track.id] = countRoleTrackItems(catalog.items, track.id)
  }
  return counts
})

function getStatus(itemId: string): MasteryStatus {
  return progress.value[itemId] ?? 'unstarted'
}

const filteredItems = computed(() =>
  filterCatalogItems(catalog.items, progress.value, currentFilters.value),
)

const visibleItems = computed(() => {
  if (showAll.value || filteredItems.value.length <= INITIAL_VISIBLE_COUNT) {
    return filteredItems.value
  }
  return filteredItems.value.slice(0, INITIAL_VISIBLE_COUNT)
})

const drillItem = computed(() => {
  if (!isDrillOpen.value || filteredItems.value.length === 0) {
    return null
  }
  if (drillItemId.value) {
    const matched = filteredItems.value.find((item) => item.id === drillItemId.value)
    if (matched) {
      return matched
    }
  }
  return pickNextDrillItem(filteredItems.value, progress.value)
})

const hasActiveFilter = computed(
  () =>
    query.value.trim().length > 0 ||
    selectedTrack.value !== 'all' ||
    selectedDomain.value !== 'all' ||
    selectedCategory.value !== 'all' ||
    selectedDifficulty.value !== 'all' ||
    selectedStatus.value !== 'all' ||
    deepDiveOnly.value,
)

function selectTrack(trackId: RoleTrackId) {
  selectedTrack.value = trackId
  const trackDef = getRoleTrack(trackId)
  if (trackDef.categories) {
    if (selectedCategory.value !== 'all' && !trackDef.categories.includes(selectedCategory.value)) {
      selectedCategory.value = 'all'
    }
    if (selectedDomain.value !== 'all') {
      const dom = getMeceDomain(selectedDomain.value)
      if (!dom || !dom.categories.some((cat) => trackDef.categories!.includes(cat))) {
        selectedDomain.value = 'all'
      }
    }
  }
}

function toggleDomain(domainId: MeceDomainId) {
  if (selectedDomain.value === domainId) {
    selectedDomain.value = 'all'
    return
  }
  selectedDomain.value = domainId
  selectedCategory.value = 'all'

  if (selectedTrack.value !== 'all') {
    const trackDef = getRoleTrack(selectedTrack.value)
    const dom = getMeceDomain(domainId)
    if (
      trackDef.categories &&
      dom &&
      !dom.categories.some((cat) => trackDef.categories!.includes(cat))
    ) {
      selectedTrack.value = 'all'
    }
  }
}

function selectCategory(catId: string) {
  selectedCategory.value = catId
  selectedDomain.value = 'all'

  if (catId !== 'all' && selectedTrack.value !== 'all') {
    const trackDef = getRoleTrack(selectedTrack.value)
    if (trackDef.categories && !trackDef.categories.includes(catId)) {
      selectedTrack.value = 'all'
    }
  }
}

function clearFilters() {
  query.value = ''
  selectedTrack.value = 'all'
  selectedDomain.value = 'all'
  selectedCategory.value = 'all'
  selectedDifficulty.value = 'all'
  selectedStatus.value = 'all'
  deepDiveOnly.value = false
}

function startOrNextDrill() {
  if (filteredItems.value.length === 0) {
    return
  }
  isDrillOpen.value = true
  const picked = pickNextDrillItem(filteredItems.value, progress.value, drillItem.value?.id)
  drillItemId.value = picked?.id ?? null
}

function markDrillStatus(status: MasteryStatus) {
  const current = drillItem.value
  if (!current) {
    return
  }
  const nextProgress: ProgressMap = {
    ...progress.value,
    [current.id]: status,
  }
  progress.value = nextProgress
  saveProgress(nextProgress)

  const poolAfter = filterCatalogItems(catalog.items, nextProgress, currentFilters.value)
  const nextPick = pickNextDrillItem(poolAfter, nextProgress, current.id)
  drillItemId.value = nextPick?.id ?? null
}

function closeDrill() {
  isDrillOpen.value = false
}

function toggleItemStatus(itemId: string) {
  const nextStatus = cycleStatus(getStatus(itemId))
  const nextProgress: ProgressMap = {
    ...progress.value,
    [itemId]: nextStatus,
  }
  progress.value = nextProgress
  saveProgress(nextProgress)
}

function exportProgress() {
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return
  }
  const json = serializeProgress(progress.value)
  const blob = new Blob([json], { type: 'application/json;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const anchor = document.createElement('a')
  anchor.href = url
  anchor.download = 'interview-book-progress.json'
  document.body.appendChild(anchor)
  anchor.click()
  document.body.removeChild(anchor)
  URL.revokeObjectURL(url)
}

function triggerImport() {
  notice.value = null
  importInputRef.value?.click()
}

async function handleImportFile(event: Event) {
  const input = event.target as HTMLInputElement | null
  const file = input?.files?.[0]
  if (!file) {
    return
  }

  try {
    const content = await file.text()
    const imported = parseProgressImport(content)
    progress.value = imported
    saveProgress(imported)
    notice.value = {
      type: 'success',
      text: t.value.importSuccess(Object.keys(imported).length),
    }
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error)
    notice.value = {
      type: 'error',
      text: `${t.value.importErrorPrefix}${message}`,
    }
  } finally {
    if (input) {
      input.value = ''
    }
  }
}

function requestReset() {
  notice.value = null
  confirmingReset.value = true
}

function cancelReset() {
  confirmingReset.value = false
}

function confirmReset() {
  progress.value = {}
  saveProgress({})
  confirmingReset.value = false
  notice.value = {
    type: 'success',
    text: t.value.resetSuccess,
  }
}

const difficultyOptions: Array<'all' | Difficulty> = ['all', 'basic', 'intermediate', 'advanced']
const statusOptions: Array<'all' | MasteryStatus> = ['all', 'unstarted', 'reviewing', 'mastered']
</script>

<template>
  <section class="study-dashboard">
    <div v-if="props.locale === 'en'" class="study-locale-banner">
      <div>
        <strong>{{ t.enBannerTitle }}:</strong> {{ t.enBannerBody }}
      </div>
      <div class="study-locale-banner__links">
        <a :href="withBase('/en/guide/roadmap')">{{ t.enBannerRoadmap }}</a>
        <a :href="withBase('/coding/')">{{ t.enBannerLabs }}</a>
      </div>
    </div>

    <div class="study-dashboard__summary">
      <div class="study-stat">
        <span class="study-stat__label">{{ t.totalTopics }}</span>
        <strong class="study-stat__value">{{ stats.total }}</strong>
      </div>
      <div class="study-stat study-stat--mastered">
        <span class="study-stat__label">{{ t.mastered }}</span>
        <strong class="study-stat__value">{{ stats.mastered }}</strong>
      </div>
      <div class="study-stat study-stat--reviewing">
        <span class="study-stat__label">{{ t.reviewing }}</span>
        <strong class="study-stat__value">{{ stats.reviewing }}</strong>
      </div>
      <div class="study-stat">
        <span class="study-stat__label">{{ t.completion }}</span>
        <strong class="study-stat__value">{{ stats.percentage }}%</strong>
      </div>
    </div>

    <div
      class="study-dashboard__progressbar"
      role="progressbar"
      :aria-label="t.progressAria"
      aria-valuemin="0"
      aria-valuemax="100"
      :aria-valuenow="stats.percentage"
    >
      <div class="study-dashboard__progressbar-fill" :style="{ width: `${stats.percentage}%` }" />
    </div>

    <div class="study-domains">
      <div class="study-domains__title">{{ t.domainStripTitle }}</div>
      <div class="study-domain-grid">
        <button
          v-for="domain in domainStats"
          :key="domain.id"
          type="button"
          class="study-domain-card"
          :class="{ 'is-active': selectedDomain === domain.id }"
          :aria-pressed="selectedDomain === domain.id"
          @click="toggleDomain(domain.id)"
        >
          <div class="study-domain-card__head">
            <span class="study-domain-card__name">
              {{ props.locale === 'en' ? domain.labelEn : domain.label }}
            </span>
            <span class="study-domain-card__pct">{{ domain.percentage }}%</span>
          </div>
          <div class="study-domain-card__sub">{{ domain.mastered }} / {{ domain.total }}</div>
          <div class="study-domain-card__bar">
            <div class="study-domain-card__fill" :style="{ width: `${domain.percentage}%` }" />
          </div>
        </button>
      </div>
    </div>

    <div class="study-dashboard__toolbar">
      <div class="study-dashboard__search">
        <label class="sr-only" :for="searchInputId">{{ t.searchLabel }}</label>
        <input
          :id="searchInputId"
          v-model="query"
          type="search"
          class="study-dashboard__input"
          :placeholder="t.searchPlaceholder"
        />
      </div>

      <div class="study-dashboard__actions">
        <button
          type="button"
          class="study-action-btn study-action-btn--primary"
          :disabled="filteredItems.length === 0"
          @click="startOrNextDrill"
        >
          {{ t.drillTrigger }}
        </button>
        <button type="button" class="study-action-btn" @click="exportProgress">
          {{ t.exportJson }}
        </button>
        <button type="button" class="study-action-btn" @click="triggerImport">
          {{ t.importJson }}
        </button>
        <input
          ref="importInputRef"
          type="file"
          accept=".json,application/json"
          class="sr-only"
          @change="handleImportFile"
        />
        <template v-if="!confirmingReset">
          <button
            type="button"
            class="study-action-btn study-action-btn--danger"
            @click="requestReset"
          >
            {{ t.resetProgress }}
          </button>
        </template>
        <div v-else class="study-reset-confirm">
          <button
            type="button"
            class="study-action-btn study-action-btn--danger-solid"
            @click="confirmReset"
          >
            {{ t.confirmReset }}
          </button>
          <button type="button" class="study-action-btn" @click="cancelReset">
            {{ t.cancelReset }}
          </button>
        </div>
      </div>
    </div>

    <div
      v-if="notice"
      class="study-dashboard__notice"
      :class="`study-dashboard__notice--${notice.type}`"
      :role="notice.type === 'error' ? 'alert' : 'status'"
    >
      <span>{{ notice.text }}</span>
      <button
        type="button"
        class="study-dashboard__notice-close"
        aria-label="Dismiss"
        @click="notice = null"
      >
        ×
      </button>
    </div>

    <div class="study-dashboard__filters">
      <div class="study-track-row">
        <span class="study-filter-label">{{ t.trackLabel }}:</span>
        <button
          v-for="track in ROLE_TRACKS"
          :key="track.id"
          type="button"
          class="study-track-pill"
          :class="{ 'is-active': selectedTrack === track.id }"
          :aria-pressed="selectedTrack === track.id"
          @click="selectTrack(track.id)"
        >
          {{ props.locale === 'en' ? track.labelEn : track.label }}
          <span class="study-chip__count">{{ trackCounts[track.id] }}</span>
        </button>
      </div>

      <div class="study-filter-group">
        <button
          type="button"
          class="study-chip"
          :class="{ 'is-active': selectedCategory === 'all' }"
          :aria-pressed="selectedCategory === 'all'"
          @click="selectCategory('all')"
        >
          {{ t.allCategories }}
          <span class="study-chip__count">{{ catalog.items.length }}</span>
        </button>
        <button
          v-for="cat in catalog.categories"
          :key="cat.id"
          type="button"
          class="study-chip"
          :class="{ 'is-active': selectedCategory === cat.id }"
          :aria-pressed="selectedCategory === cat.id"
          @click="selectCategory(cat.id)"
        >
          {{ props.locale === 'en' ? cat.labelEn : cat.label }}
          <span class="study-chip__count">{{ cat.count }}</span>
        </button>
      </div>

      <div class="study-filter-row">
        <div class="study-pill-group">
          <span class="study-filter-label">{{ t.difficultyLabel }}:</span>
          <button
            v-for="diff in difficultyOptions"
            :key="diff"
            type="button"
            class="study-pill"
            :class="{ 'is-active': selectedDifficulty === diff }"
            :aria-pressed="selectedDifficulty === diff"
            @click="selectedDifficulty = diff"
          >
            {{ t.difficulty[diff] }}
          </button>
        </div>

        <div class="study-pill-group">
          <span class="study-filter-label">{{ t.statusLabel }}:</span>
          <button
            v-for="status in statusOptions"
            :key="status"
            type="button"
            class="study-pill"
            :class="{ 'is-active': selectedStatus === status }"
            :aria-pressed="selectedStatus === status"
            @click="selectedStatus = status"
          >
            {{ t.status[status] }}
          </button>
        </div>

        <label class="study-checkbox">
          <input v-model="deepDiveOnly" type="checkbox" />
          <span>{{ t.deepDiveOnly }}</span>
        </label>
      </div>
    </div>

    <div v-if="isDrillOpen && drillItem" class="study-drill-card" role="region" :aria-label="t.drillTitle">
      <div class="study-drill-card__header">
        <span class="study-drill-card__eyebrow">{{ t.drillTitle }}</span>
        <div class="study-drill-card__meta">
          <span class="study-badge study-badge--category">
            {{ props.locale === 'en' ? drillItem.categoryLabelEn : drillItem.categoryLabel }}
          </span>
          <span class="study-badge" :class="`study-badge--${drillItem.difficulty}`">
            {{ t.difficulty[drillItem.difficulty] }}
          </span>
          <span class="study-status-pill-static" :class="`study-status-btn--${getStatus(drillItem.id)}`">
            {{ t.status[getStatus(drillItem.id)] }}
          </span>
          <button type="button" class="study-text-btn" @click="closeDrill">
            {{ t.drillClose }}
          </button>
        </div>
      </div>

      <p class="study-drill-card__hint">{{ t.drillHint }} · {{ drillItem.section }}</p>
      <h3 class="study-drill-card__question">{{ drillItem.title }}</h3>

      <div class="study-drill-card__actions">
        <a class="study-action-btn study-action-btn--primary" :href="withBase(drillItem.route)">
          {{ t.drillOpenTopic }}
        </a>
        <button
          type="button"
          class="study-action-btn"
          @click="markDrillStatus('reviewing')"
        >
          {{ t.drillMarkReviewing }}
        </button>
        <button
          type="button"
          class="study-action-btn study-action-btn--success"
          @click="markDrillStatus('mastered')"
        >
          {{ t.drillMarkMastered }}
        </button>
        <button type="button" class="study-action-btn" @click="startOrNextDrill">
          {{ t.drillAnother }}
        </button>
      </div>
    </div>

    <div v-if="catalog.items.length === 0" class="study-dashboard__empty">
      <p>{{ t.emptyCatalog }}</p>
    </div>

    <div v-else-if="filteredItems.length === 0" class="study-dashboard__empty">
      <p>{{ t.emptyFilter }}</p>
      <button v-if="hasActiveFilter" type="button" class="study-action-btn" @click="clearFilters">
        {{ t.resetFilters }}
      </button>
    </div>

    <template v-else>
      <div class="study-dashboard__count">
        <span>{{ t.showingCount(visibleItems.length, filteredItems.length) }}</span>
        <button v-if="hasActiveFilter" type="button" class="study-text-btn" @click="clearFilters">
          {{ t.resetFilters }}
        </button>
      </div>

      <div class="study-card-grid">
        <article v-for="item in visibleItems" :key="item.id" class="study-card">
          <div class="study-card__top">
            <div class="study-card__badges">
              <span class="study-badge study-badge--category">
                {{ props.locale === 'en' ? item.categoryLabelEn : item.categoryLabel }}
              </span>
              <span class="study-badge" :class="`study-badge--${item.difficulty}`">
                {{ t.difficulty[item.difficulty] }}
              </span>
              <span v-if="item.hasDeepDive" class="study-badge study-badge--deep">
                {{ t.deepDiveBadge }}
              </span>
            </div>

            <button
              type="button"
              class="study-status-btn"
              :class="`study-status-btn--${getStatus(item.id)}`"
              @click="toggleItemStatus(item.id)"
            >
              {{ t.status[getStatus(item.id)] }}
            </button>
          </div>

          <h3 class="study-card__heading">
            <a class="study-card__title" :href="withBase(item.route)">
              {{ item.title }}
            </a>
          </h3>

          <div class="study-card__footer">
            <span class="study-card__section">{{ item.section }}</span>
            <a class="study-card__link" :href="withBase(item.route)">
              {{ t.openTopic }}
            </a>
          </div>
        </article>
      </div>

      <div v-if="filteredItems.length > INITIAL_VISIBLE_COUNT" class="study-dashboard__more">
        <button type="button" class="study-action-btn" @click="showAll = !showAll">
          {{ showAll ? t.showLess : t.showAll(filteredItems.length) }}
        </button>
      </div>
    </template>
  </section>
</template>
