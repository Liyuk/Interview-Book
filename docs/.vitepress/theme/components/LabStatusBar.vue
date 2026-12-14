<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref } from 'vue'
import { withBase } from 'vitepress'
import rawCatalog from '../../data/catalog.json'
import type { CatalogData } from '../utils/catalog'
import {
  cycleStatus,
  loadProgress,
  saveProgress,
  subscribeProgress,
  type MasteryStatus,
  type ProgressMap,
} from '../utils/progress'

const props = withDefaults(
  defineProps<{
    slug: string
    runnable?: boolean
    locale?: 'zh' | 'en'
  }>(),
  {
    runnable: true,
    locale: 'zh',
  },
)

const catalog = rawCatalog as unknown as CatalogData
const progress = ref<ProgressMap>({})
const copied = ref(false)
let unsubscribe: (() => void) | null = null
let copyTimer: ReturnType<typeof setTimeout> | null = null

const itemId = computed(() => {
  const exact = catalog.items.find((item) => item.id === `coding-${props.slug}`)
  if (exact) {
    return exact.id
  }
  const byRoute = catalog.items.find((item) => item.route === `/coding/${props.slug}`)
  return byRoute?.id ?? `coding-${props.slug}`
})

const cliCommand = computed(() => `npm run lab -- ${props.slug}`)

onMounted(() => {
  progress.value = loadProgress()
  unsubscribe = subscribeProgress((next) => {
    progress.value = next
  })
})

onUnmounted(() => {
  unsubscribe?.()
  if (copyTimer !== null) {
    clearTimeout(copyTimer)
  }
})

const currentStatus = computed<MasteryStatus>(() => progress.value[itemId.value] ?? 'unstarted')

function toggleStatus() {
  const nextStatus = cycleStatus(currentStatus.value)
  const nextProgress: ProgressMap = {
    ...progress.value,
    [itemId.value]: nextStatus,
  }
  progress.value = nextProgress
  saveProgress(nextProgress)
}

async function copyCommand() {
  if (typeof navigator === 'undefined' || !navigator.clipboard?.writeText) {
    return
  }
  try {
    await navigator.clipboard.writeText(cliCommand.value)
    copied.value = true
    if (copyTimer !== null) {
      clearTimeout(copyTimer)
    }
    copyTimer = setTimeout(() => {
      copied.value = false
      copyTimer = null
    }, 1800)
  } catch {
    // Ignore clipboard permission errors cleanly.
  }
}

const copy = computed(() => {
  if (props.locale === 'en') {
    return {
      statusLabel: 'Mastery:',
      copyCmd: copied.value ? 'Copied' : 'Copy',
      playbookBadge: 'Live Debugging Playbook',
      allLabs: '← All Coding Labs',
      studyHub: 'Track in Study Hub →',
      status: {
        unstarted: 'Unstarted',
        reviewing: 'Reviewing',
        mastered: 'Mastered',
      },
    }
  }
  return {
    statusLabel: '机试状态：',
    copyCmd: copied.value ? '已复制' : '复制命令',
    playbookBadge: '实战排障剧本 · 跨栈 Trace 定位',
    allLabs: '← 全部实战机试',
    studyHub: '在 Study Hub 查看 →',
    status: {
      unstarted: '未开始',
      reviewing: '复习中',
      mastered: '已掌握',
    },
  }
})
</script>

<template>
  <aside class="lab-status-bar" aria-label="Coding lab controls">
    <div class="lab-status-bar__left">
      <div class="lab-status-bar__status">
        <span class="lab-status-bar__label">{{ copy.statusLabel }}</span>
        <button
          type="button"
          class="study-status-btn"
          :class="`study-status-btn--${currentStatus}`"
          @click="toggleStatus"
        >
          {{ copy.status[currentStatus] }}
        </button>
      </div>

      <div v-if="runnable" class="lab-status-bar__cli">
        <code>{{ cliCommand }}</code>
        <button type="button" class="lab-status-bar__copy" @click="copyCommand">
          {{ copy.copyCmd }}
        </button>
      </div>
      <span v-else class="study-badge study-badge--deep">
        {{ copy.playbookBadge }}
      </span>
    </div>

    <div class="lab-status-bar__links">
      <a class="chapter-progress__link" :href="withBase('/coding/')">{{ copy.allLabs }}</a>
      <a class="chapter-progress__link" :href="withBase('/practice/?category=coding')">
        {{ copy.studyHub }}
      </a>
    </div>
  </aside>
</template>
