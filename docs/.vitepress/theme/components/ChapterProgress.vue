<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { withBase } from 'vitepress'
import rawCatalog from '../../data/catalog.json'
import type { CatalogData } from '../utils/catalog'
import { computeStats, loadProgress, type ProgressMap } from '../utils/progress'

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

onMounted(() => {
  progress.value = loadProgress()
})

const categoryItems = computed(() =>
  catalog.items.filter((item) => item.category === props.category),
)

const stats = computed(() => computeStats(categoryItems.value, progress.value))

const practiceHref = computed(() =>
  withBase(props.locale === 'en' ? '/en/practice/' : '/practice/'),
)

const copy = computed(() => {
  if (props.locale === 'en') {
    return {
      summary: `Mastered ${stats.value.mastered} / ${stats.value.total} topics`,
      reviewing: `${stats.value.reviewing} reviewing`,
      cta: 'Open Study Hub →',
      progressAria: 'Chapter mastery progress',
    }
  }
  return {
    summary: `已掌握 ${stats.value.mastered} / ${stats.value.total} 题`,
    reviewing: `${stats.value.reviewing} 题复习中`,
    cta: '前往题库自测 →',
    progressAria: '本章节掌握进度',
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
      <a class="chapter-progress__link" :href="practiceHref">
        {{ copy.cta }}
      </a>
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
  </aside>
</template>
