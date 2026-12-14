<script setup lang="ts">
import { computed, onMounted, ref, useId, watch } from 'vue'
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
  type MasteryStatus,
  type ProgressMap,
} from '../utils/progress'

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
const progress = ref<ProgressMap>({})
const query = ref('')
const selectedCategory = ref<string>('all')
const selectedDifficulty = ref<'all' | Difficulty>('all')
const selectedStatus = ref<'all' | MasteryStatus>('all')
const deepDiveOnly = ref(false)
const showAll = ref(false)

const confirmingReset = ref(false)
const importInputRef = ref<HTMLInputElement | null>(null)
const notice = ref<{ type: 'success' | 'error'; text: string } | null>(null)
const searchInputId = useId()

onMounted(() => {
  progress.value = loadProgress()
})

watch([query, selectedCategory, selectedDifficulty, selectedStatus, deepDiveOnly], () => {
  showAll.value = false
})

const t = computed(() => {
  if (props.locale === 'en') {
    return {
      totalTopics: 'Total Topics',
      mastered: 'Mastered',
      reviewing: 'Reviewing',
      completion: 'Completion',
      progressAria: 'Overall study completion',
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

function getStatus(itemId: string): MasteryStatus {
  return progress.value[itemId] ?? 'unstarted'
}

const filteredItems = computed(() => {
  const normalizedQuery = query.value.trim().toLowerCase()

  return catalog.items.filter((item) => {
    if (selectedCategory.value !== 'all' && item.category !== selectedCategory.value) {
      return false
    }
    if (selectedDifficulty.value !== 'all' && item.difficulty !== selectedDifficulty.value) {
      return false
    }
    const itemStatus = getStatus(item.id)
    if (selectedStatus.value !== 'all' && itemStatus !== selectedStatus.value) {
      return false
    }
    if (deepDiveOnly.value && !item.hasDeepDive) {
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
})

const visibleItems = computed(() => {
  if (showAll.value || filteredItems.value.length <= INITIAL_VISIBLE_COUNT) {
    return filteredItems.value
  }
  return filteredItems.value.slice(0, INITIAL_VISIBLE_COUNT)
})

const hasActiveFilter = computed(
  () =>
    query.value.trim().length > 0 ||
    selectedCategory.value !== 'all' ||
    selectedDifficulty.value !== 'all' ||
    selectedStatus.value !== 'all' ||
    deepDiveOnly.value,
)

function clearFilters() {
  query.value = ''
  selectedCategory.value = 'all'
  selectedDifficulty.value = 'all'
  selectedStatus.value = 'all'
  deepDiveOnly.value = false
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
      <div class="study-filter-group">
        <button
          type="button"
          class="study-chip"
          :class="{ 'is-active': selectedCategory === 'all' }"
          :aria-pressed="selectedCategory === 'all'"
          @click="selectedCategory = 'all'"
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
          @click="selectedCategory = cat.id"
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
