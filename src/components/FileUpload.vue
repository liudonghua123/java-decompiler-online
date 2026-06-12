<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue'
import type { Theme } from '../types'

const props = withDefaults(defineProps<{
  theme?: Theme
}>(), {
  theme: 'dark'
})

const emit = defineEmits<{
  (e: 'file-selected', file: File): void
}>()

const fileInput = ref<HTMLInputElement | null>(null)
const isDragOver = ref(false)

const isValidFile = (file: File): boolean => {
  const validExtensions = ['.jar', '.class']
  const fileName = file.name.toLowerCase()
  return validExtensions.some(ext => fileName.endsWith(ext))
}

const handleFile = (file: File) => {
  if (isValidFile(file)) {
    emit('file-selected', file)
  }
}

const handleDragOver = (e: DragEvent) => {
  e.preventDefault()
  e.stopPropagation()
  isDragOver.value = true
}

const handleDragLeave = (e: DragEvent) => {
  e.preventDefault()
  e.stopPropagation()
  isDragOver.value = false
}

const handleDrop = (e: DragEvent) => {
  e.preventDefault()
  e.stopPropagation()
  isDragOver.value = false

  const files = e.dataTransfer?.files
  if (files && files.length > 0) {
    handleFile(files[0])
  }
}

const handleClick = () => {
  fileInput.value?.click()
}

const handleFileInput = (e: Event) => {
  const target = e.target as HTMLInputElement
  const files = target.files
  if (files && files.length > 0) {
    handleFile(files[0])
  }
  target.value = ''
}

const handlePaste = (e: ClipboardEvent) => {
  const items = e.clipboardData?.items
  if (!items) return

  for (const item of items) {
    if (item.kind === 'file') {
      const file = item.getAsFile()
      if (file && isValidFile(file)) {
        emit('file-selected', file)
        break
      }
    }
  }
}

onMounted(() => {
  window.addEventListener('paste', handlePaste)
})

onUnmounted(() => {
  window.removeEventListener('paste', handlePaste)
})
</script>

<template>
  <div
    class="flex items-center justify-center h-full w-full select-none"
    :class="theme === 'dark' ? 'bg-vscode-bg' : 'bg-gray-100'"
    @dragover="handleDragOver"
    @dragleave="handleDragLeave"
    @drop="handleDrop"
  >
    <div
      class="upload-zone cursor-pointer transition-all duration-200 ease-out"
      :class="[
        isDragOver
          ? 'border-blue-500 bg-blue-500/10 scale-105'
          : theme === 'dark'
            ? 'border-vscode-border hover:border-vscode-text hover:bg-vscode-sidebar/50'
            : 'border-gray-400 hover:border-gray-600 hover:bg-gray-200/50'
      ]"
      @click="handleClick"
    >
      <input
        ref="fileInput"
        type="file"
        accept=".jar,.class"
        class="hidden"
        @change="handleFileInput"
      />

      <div class="text-6xl mb-6 opacity-60">☕</div>

      <h2 class="text-2xl font-semibold mb-2" :class="theme === 'dark' ? 'text-vscode-text' : 'text-gray-800'">
        {{ isDragOver ? 'Drop file here' : 'Upload Java File' }}
      </h2>

      <p class="mb-8" :class="theme === 'dark' ? 'text-vscode-text-dim' : 'text-gray-600'">
        Drag and drop, click to browse, or paste from clipboard
      </p>

      <div class="flex gap-4">
        <span
          class="px-4 py-1.5 rounded-full text-sm font-mono"
          :class="theme === 'dark' ? 'bg-vscode-sidebar border border-vscode-border text-vscode-text' : 'bg-gray-200 border border-gray-300 text-gray-700'"
        >
          .jar
        </span>
        <span
          class="px-4 py-1.5 rounded-full text-sm font-mono"
          :class="theme === 'dark' ? 'bg-vscode-sidebar border border-vscode-border text-vscode-text' : 'bg-gray-200 border border-gray-300 text-gray-700'"
        >
          .class
        </span>
      </div>
    </div>
  </div>
</template>

<style scoped>
.upload-zone {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 4rem 5rem;
  border: 2px dashed;
  border-radius: 1rem;
  text-align: center;
}
</style>