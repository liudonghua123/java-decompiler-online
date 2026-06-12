<script setup lang="ts">
import type { FileNode } from '../types'
import FileTreeNode from './FileTreeNode.vue'

defineProps<{
  nodes: FileNode[]
  selectedPath?: string | null
  theme?: 'dark' | 'light'
}>()

const emit = defineEmits<{
  (e: 'select', node: FileNode): void
}>()
</script>

<template>
  <div class="flex flex-col h-full">
    <div
      class="px-3 py-2 text-[11px] font-semibold uppercase tracking-wider border-b"
      :class="theme === 'dark' ? 'text-[#858585] border-[#3c3c3c]' : 'text-[#616161] border-[#e0e0e0]'"
    >
      Explorer
    </div>
    <div class="flex-1 overflow-auto py-1">
      <FileTreeNode
        v-for="node in nodes"
        :key="node.path"
        :node="node"
        :depth="0"
        :selected-path="selectedPath"
        :theme="theme"
        @select="emit('select', $event)"
      />
    </div>
  </div>
</template>