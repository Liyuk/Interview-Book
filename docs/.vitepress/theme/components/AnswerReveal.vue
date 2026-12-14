<script setup lang="ts">
import { ref, useId } from 'vue'

withDefaults(
  defineProps<{
    title?: string
  }>(),
  {
    title: '查看参考思路与实现',
  },
)

const isOpen = ref(false)
const panelId = useId()
</script>

<template>
  <div class="answer-reveal" :class="{ 'is-open': isOpen }">
    <button
      type="button"
      class="answer-reveal__toggle"
      :aria-expanded="isOpen"
      :aria-controls="panelId"
      @click="isOpen = !isOpen"
    >
      <span class="answer-reveal__chevron" aria-hidden="true">
        <svg viewBox="0 0 16 16" width="16" height="16">
          <path
            d="M5.5 3.5 10.5 8l-5 4.5"
            fill="none"
            stroke="currentColor"
            stroke-width="1.75"
            stroke-linecap="round"
            stroke-linejoin="round"
          />
        </svg>
      </span>
      <span class="answer-reveal__title">{{ title }}</span>
    </button>
    <div :id="panelId" v-show="isOpen" class="answer-reveal__body">
      <slot />
    </div>
  </div>
</template>
