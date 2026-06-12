<script setup lang="ts">
import type { TabInfo, Theme } from '../types'

defineProps<{
  tabs: TabInfo[]
  activeTabId: string | null
  theme?: Theme
}>()

const emit = defineEmits<{
  select: [tabId: string]
  close: [tabId: string]
}>()

function isActive(tabId: string, activeTabId: string | null): boolean {
  return tabId === activeTabId
}
</script>

<template>
  <div
    class="flex items-center overflow-x-auto"
    :class="theme === 'dark' ? 'bg-vscode-tab border-vscode-border' : 'bg-gray-200 border-gray-300'"
    style="border-bottom-width: 1px;"
  >
    <div
      v-for="tab in tabs"
      :key="tab.id"
      class="flex items-center px-3 py-1.5 text-sm cursor-pointer border-r transition-colors min-w-0"
      :class="[
        isActive(tab.id, activeTabId)
          ? theme === 'dark'
            ? 'bg-vscode-tab-active text-vscode-text border-t-2 border-t-blue-500'
            : 'bg-white text-gray-800 border-t-2 border-t-blue-500'
          : theme === 'dark'
            ? 'text-vscode-text-dim hover:bg-white/5 hover:text-vscode-text'
            : 'text-gray-600 hover:bg-gray-300 hover:text-gray-800'
      ]"
      style="border-top-width: 1px;"
      @click="emit('select', tab.id)"
    >
      <span class="truncate max-w-[120px]">{{ tab.name }}</span>
      <button
        class="ml-2 w-4 h-4 flex items-center justify-center rounded text-xs opacity-60 hover:opacity-100"
        :class="theme === 'dark' ? 'hover:bg-white/10' : 'hover:bg-gray-400'"
        @click.stop="emit('close', tab.id)"
      >
        ×
      </button>
    </div>
  </div>
</template>