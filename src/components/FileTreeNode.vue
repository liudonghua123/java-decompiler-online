<script setup lang="ts">
import { ref, computed } from 'vue'
import type { FileNode, Theme } from '../types'

const props = withDefaults(defineProps<{
  node: FileNode
  depth?: number
  selectedPath?: string | null
  theme?: Theme
}>(), {
  depth: 0,
  selectedPath: null,
  theme: 'dark'
})

const emit = defineEmits<{
  (e: 'select', node: FileNode): void
}>()

const isExpanded = ref(props.depth === 0)

const paddingLeft = computed(() => `${(props.depth || 0) * 12 + 8}px`)
const isSelected = computed(() => props.selectedPath === props.node.path)
const isFolder = computed(() => props.node.type === 'folder')

const handleClick = () => {
  if (isFolder.value) {
    isExpanded.value = !isExpanded.value
  } else {
    emit('select', props.node)
  }
}

// Theme-based colors
const textColor = computed(() => {
  if (isSelected.value) return 'text-white'
  return props.theme === 'dark' ? 'text-[#cccccc]' : 'text-[#333333]'
})

const arrowColor = computed(() => {
  if (isSelected.value) return 'text-white'
  return props.theme === 'dark' ? 'text-[#858585]' : 'text-[#616161]'
})

const folderColor = computed(() => {
  if (isSelected.value) return 'text-white'
  return props.theme === 'dark' ? 'text-[#dcb67a]' : 'text-[#b8860b]'
})

const fileColor = computed(() => {
  if (isSelected.value) return 'text-white'
  return props.theme === 'dark' ? 'text-[#4ec9b0]' : 'text-[#0078d4]'
})

const hoverBg = computed(() => {
  return isSelected.value
    ? ''
    : props.theme === 'dark'
      ? 'hover:bg-[#094771]'
      : 'hover:bg-[#e8e8e8]'
})

const selectedBg = computed(() => {
  return isSelected.value ? 'bg-[#094771]' : ''
})
</script>

<template>
  <div>
    <div
      class="flex items-center py-[2px] px-2 cursor-pointer text-[13px] transition-colors select-none"
      :class="[selectedBg, hoverBg, textColor]"
      :style="{ paddingLeft }"
      @click="handleClick"
    >
      <!-- Expand/Collapse arrow -->
      <span
        v-if="isFolder"
        class="w-4 h-4 flex items-center justify-center text-[10px] flex-shrink-0"
        :class="arrowColor"
      >
        {{ isExpanded ? '▼' : '▶' }}
      </span>
      <span v-else class="w-4 h-4 flex-shrink-0"></span>

      <!-- Icon -->
      <span class="mr-1.5 flex-shrink-0">
        <template v-if="isFolder">
          <svg v-if="isExpanded" class="w-4 h-4" :class="folderColor" fill="currentColor" viewBox="0 0 24 24">
            <path d="M20 6h-8l-2-2H4c-1.1 0-1.99.9-1.99 2L2 18c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V8c0-1.1-.9-2-2-2zm0 12H4V8h16v10z"/>
          </svg>
          <svg v-else class="w-4 h-4" :class="folderColor" fill="currentColor" viewBox="0 0 24 24">
            <path d="M10 4H4c-1.1 0-1.99.9-1.99 2L2 18c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V8c0-1.1-.9-2-2-2h-8l-2-2z"/>
          </svg>
        </template>
        <template v-else>
          <svg class="w-4 h-4" :class="fileColor" fill="currentColor" viewBox="0 0 24 24">
            <path d="M9.4 16.6L4.8 12l4.6-4.6L8 6l-6 6 6 6 1.4-1.4zm5.2 0l4.6-4.6-4.6-4.6L16 6l6 6-6 6-1.4-1.4z"/>
          </svg>
        </template>
      </span>

      <span class="truncate">{{ node.name }}</span>
    </div>

    <!-- Children -->
    <div v-if="isFolder && isExpanded && node.children">
      <FileTreeNode
        v-for="child in node.children"
        :key="child.path"
        :node="child"
        :depth="(depth || 0) + 1"
        :selected-path="selectedPath"
        :theme="theme"
        @select="emit('select', $event)"
      />
    </div>
  </div>
</template>