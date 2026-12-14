<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref, useId } from 'vue'
import { withBase } from 'vitepress'
import rawCatalog from '../../data/catalog.json'
import type { CatalogData, CatalogItem } from '../utils/catalog'
import {
  computeStats,
  cycleStatus,
  loadProgress,
  saveProgress,
  subscribeProgress,
  type MasteryStatus,
  type ProgressMap,
} from '../utils/progress'

const props = withDefaults(
  defineProps<{
    category: string
    locale?: 'zh' | 'en'
  }>(),
  {
    locale: 'zh',
  },
)

const catalog = rawCatalog as unknown as CatalogData
const progress = ref<ProgressMap>({})
const isDrawerOpen = ref(false)
const drawerId = useId()
let unsubscribe: (() => void) | null = null

onMounted(() => {
  progress.value = loadProgress()
  unsubscribe = subscribeProgress((next) => {
    progress.value = next
  })
})

onUnmounted(() => {
  unsubscribe?.()
})

const categoryItems = computed(() =>
  catalog.items.filter((item) => item.category === props.category),
)

const sectionGroups = computed(() => {
  const groups = new Map<string, CatalogItem[]>()
  for (const item of categoryItems.value) {
    const bucket = groups.get(item.section)
    if (bucket) {
      bucket.push(item)
    } else {
      groups.set(item.section, [item])
    }
  }
  return Array.from(groups.entries()).map(([section, items]) => ({
    section,
    items,
  }))
})

const stats = computed(() => computeStats(categoryItems.value, progress.value))

const practiceHref = computed(() => {
  const base = withBase(props.locale === 'en' ? '/en/practice/' : '/practice/')
  return `${base}?category=${encodeURIComponent(props.category)}`
})

function getStatus(itemId: string): MasteryStatus {
  return progress.value[itemId] ?? 'unstarted'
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

const copy = computed(() => {
  if (props.locale === 'en') {
    return {
      summary: `Mastered ${stats.value.mastered} / ${stats.value.total} topics`,
      reviewing: `${stats.value.reviewing} reviewing`,
      toggleOpen: 'Hide checklist',
      toggleClosed: `Chapter checklist (${stats.value.total})`,
      cta: 'Open in Study Hub →',
      progressAria: 'Chapter mastery progress',
      status: {
        unstarted: 'Unstarted',
        reviewing: 'Reviewing',
        mastered: 'Mastered',
      },
    }
  }
  return {
    summary: `已掌握 ${stats.value.mastered} / ${stats.value.total} 题`,
    reviewing: `${stats.value.reviewing} 题复习中`,
    toggleOpen: '收起逐题打卡',
    toggleClosed: `展开本章逐题打卡 (${stats.value.total})`,
    cta: '前往题库自测 →',
    progressAria: '本章节掌握进度',
    status: {
      unstarted: '未开始',
      reviewing: '复习中',
      mastered: '已掌握',
    },
  }
})
</script>

<template>
  <aside class="chapter-progress" aria-label="Chapter progress">
    <div class="chapter-progress__header">
      <div class="chapter-progress__meta">
        <strong class="chapter-progress__summary">{{ copy.summary }}</strong>
        <span class="chapter-progress__percent">{{ stats.percentage }}%</span>
        <span v-if="stats.reviewing > 0" class="chapter-progress__reviewing">
          · {{ copy.reviewing }}
        </span>
      </div>
      <div class="chapter-progress__actions">
        <button
          v-if="categoryItems.length > 0"
          type="button"
          class="chapter-progress__toggle"
          :aria-expanded="isDrawerOpen"
          :aria-controls="drawerId"
          @click="isDrawerOpen = !isDrawerOpen"
        >
          {{ isDrawerOpen ? copy.toggleOpen : copy.toggleClosed }}
        </button>
        <a class="chapter-progress__link" :href="practiceHref">
          {{ copy.cta }}
        </a>
      </div>
    </div>
    <div
      class="chapter-progress__bar"
      role="progressbar"
      :aria-label="copy.progressAria"
      aria-valuemin="0"
      aria-valuemax="100"
      :aria-valuenow="stats.percentage"
    >
      <div class="chapter-progress__fill" :style="{ width: `${stats.percentage}%` }" />
    </div>

    <div
      v-if="isDrawerOpen && sectionGroups.length > 0"
      :id="drawerId"
      class="chapter-progress__drawer"
    >
      <div v-for="group in sectionGroups" :key="group.section" class="chapter-progress__group">
        <div class="chapter-progress__group-title">{{ group.section }}</div>
        <ul class="chapter-progress__list">
          <li v-for="item in group.items" :key="item.id" class="chapter-progress__item">
            <a class="chapter-progress__item-link" :href="withBase(item.route)">
              {{ item.title }}
            </a>
            <button
              type="button"
              class="study-status-btn"
              :class="`study-status-btn--${getStatus(item.id)}`"
              @click="toggleItemStatus(item.id)"
            >
              {{ copy.status[getStatus(item.id)] }}
            </button>
          </li>
        </ul>
      </div>
    </div>
  </aside>
</template>
