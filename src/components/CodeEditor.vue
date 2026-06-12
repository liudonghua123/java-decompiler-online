<script setup lang="ts">
import { ref, watch, onMounted, onUnmounted, shallowRef } from 'vue'
import * as monaco from 'monaco-editor'
import type { Theme } from '../types'

self.MonacoEnvironment = {
  getWorker: function () {
    return new Worker(
      new URL('monaco-editor/esm/vs/editor/editor.worker.js', import.meta.url),
      { type: 'module' }
    )
  }
}

const props = withDefaults(defineProps<{
  code: string
  language?: string
  theme?: Theme
  fontSize?: number
  wordWrap?: boolean
}>(), {
  language: 'java',
  theme: 'dark',
  fontSize: 14,
  wordWrap: true
})

const editorContainer = ref<HTMLElement | null>(null)
const editorInstance = shallowRef<monaco.editor.IStandaloneCodeEditor | null>(null)

const initEditor = () => {
  if (!editorContainer.value) return

  editorInstance.value = monaco.editor.create(editorContainer.value, {
    value: props.code,
    language: props.language,
    theme: props.theme === 'light' ? 'vs' : 'vs-dark',
    readOnly: true,
    minimap: { enabled: true },
    fontSize: props.fontSize,
    fontFamily: "'Fira Code', 'Consolas', monospace",
    lineNumbers: 'on',
    scrollBeyondLastLine: false,
    automaticLayout: true,
    wordWrap: props.wordWrap ? 'on' : 'off',
    folding: true,
    renderLineHighlight: 'all',
    scrollbar: {
      verticalScrollbarSize: 10,
      horizontalScrollbarSize: 10
    }
  })
}

onMounted(() => {
  initEditor()
})

onUnmounted(() => {
  if (editorInstance.value) {
    editorInstance.value.dispose()
  }
})

watch(() => props.code, (newCode) => {
  if (editorInstance.value) {
    const model = editorInstance.value.getModel()
    if (model) {
      model.setValue(newCode)
    }
  }
})

watch(() => props.theme, (newTheme) => {
  if (editorInstance.value) {
    monaco.editor.setTheme(newTheme === 'light' ? 'vs' : 'vs-dark')
  }
})

watch(() => props.fontSize, (newSize) => {
  if (editorInstance.value) {
    editorInstance.value.updateOptions({ fontSize: newSize })
  }
})

watch(() => props.wordWrap, (newWrap) => {
  if (editorInstance.value) {
    editorInstance.value.updateOptions({ wordWrap: newWrap ? 'on' : 'off' })
  }
})
</script>

<template>
  <div ref="editorContainer" class="w-full h-full" />
</template>

<style scoped>
div {
  min-height: 0;
}
</style>