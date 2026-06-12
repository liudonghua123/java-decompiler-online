<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import FileUpload from './components/FileUpload.vue'
import FileTree from './components/FileTree.vue'
import EditorTabs from './components/EditorTabs.vue'
import CodeEditor from './components/CodeEditor.vue'
import ToolbarMenu from './components/ToolbarMenu.vue'
import { useDecompiler } from './composables/useDecompiler'
import { useFileTree, useSettings } from './composables/useFileTree'
import type { FileNode, TabInfo } from './types'

const { isLoading, error, decompile } = useDecompiler()
const { rootNodes, openTabs, activeTabId, selectedPath, hasFiles, loadFiles, openFile, closeTab } = useFileTree()
const { settings } = useSettings()

const currentFileName = ref('')
const showUpload = ref(false)
const fileInputRef = ref<HTMLInputElement | null>(null)

const activeTab = computed(() => openTabs.value.find((t: TabInfo) => t.id === activeTabId.value))

// Theme-based colors
const bgClass = computed(() => settings.value.theme === 'dark' ? 'bg-[#1e1e1e]' : 'bg-[#ffffff]')
const textClass = computed(() => settings.value.theme === 'dark' ? 'text-[#cccccc]' : 'text-[#333333]')
const sidebarBg = computed(() => settings.value.theme === 'dark' ? 'bg-[#252526]' : 'bg-[#f3f3f3]')
const activityBarBg = computed(() => settings.value.theme === 'dark' ? 'bg-[#333333]' : 'bg-[#f3f3f3]')
const iconColor = computed(() => settings.value.theme === 'dark' ? 'text-[#858585]' : 'text-[#616161]')
const iconHover = computed(() => settings.value.theme === 'dark' ? 'hover:bg-[#ffffff]/10' : 'hover:bg-[#e0e0e0]')
const borderColor = computed(() => settings.value.theme === 'dark' ? '#3c3c3c' : '#d4d4d4')
const statusBarBg = computed(() => settings.value.theme === 'dark' ? 'bg-[#007acc]' : 'bg-[#0078d4]')

async function handleFileSelected(file: File) {
  currentFileName.value = file.name
  const files = await decompile(file)
  currentFileName.value = ''
  if (files.length > 0) {
    loadFiles(files)
    showUpload.value = false
  }
}

function handleFileSelect(node: FileNode) {
  openFile(node)
}

function handleTabSelect(tabId: string) {
  activeTabId.value = tabId
}

function handleTabClose(tabId: string) {
  closeTab(tabId)
}

// Menu actions
function handleOpenFile() {
  fileInputRef.value?.click()
}

function handleFileInputChange(e: Event) {
  const target = e.target as HTMLInputElement
  const files = target.files
  if (files && files.length > 0) {
    handleFileSelected(files[0])
  }
  target.value = ''
}

function handleCloseTab() {
  if (activeTabId.value) {
    closeTab(activeTabId.value)
  }
}

function handleFind() {
  // Trigger Monaco editor find
  const event = new KeyboardEvent('keydown', { key: 'f', ctrlKey: true })
  document.dispatchEvent(event)
}

// Initialize upload state
onMounted(() => {
  showUpload.value = !hasFiles.value
})
</script>

<template>
  <!-- Hidden file input for opening files -->
  <input
    ref="fileInputRef"
    type="file"
    accept=".jar,.class"
    class="hidden"
    @change="handleFileInputChange"
  />

  <div class="flex flex-col h-screen w-screen overflow-hidden">
    <!-- Toolbar Menu -->
    <ToolbarMenu
      @open-file="handleOpenFile"
      @close-tab="handleCloseTab"
      @find="handleFind"
    />

    <!-- Main Content -->
    <div class="flex flex-1 min-h-0">
      <!-- Activity Bar -->
      <div
        class="w-12 flex flex-col items-center py-2 gap-1 flex-shrink-0"
        :class="activityBarBg"
      >
        <!-- Explorer -->
        <button
          class="w-10 h-10 flex items-center justify-center rounded transition-colors"
          :class="iconHover"
          title="Explorer (Ctrl+Shift+E)"
        >
          <svg class="w-6 h-6 transition-colors" :class="iconColor" fill="currentColor" viewBox="0 0 24 24">
            <path d="M10 4H4c-1.1 0-1.99.9-1.99 2L2 18c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V8c0-1.1-.9-2-2-2h-8l-2-2z"/>
          </svg>
        </button>
        <!-- Search -->
        <button
          class="w-10 h-10 flex items-center justify-center rounded transition-colors"
          :class="iconHover"
          title="Search (Ctrl+Shift+F)"
          @click="handleFind"
        >
          <svg class="w-6 h-6 transition-colors" :class="iconColor" fill="currentColor" viewBox="0 0 24 24">
            <path d="M15.5 14h-.79l-.28-.27C15.41 12.59 16 11.11 16 9.5 16 5.91 13.09 3 9.5 3S3 5.91 3 9.5 5.91 16 9.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14z"/>
          </svg>
        </button>

        <div class="flex-1"></div>

        <!-- Settings -->
        <button
          class="w-10 h-10 flex items-center justify-center rounded transition-colors"
          :class="iconHover"
          title="Settings"
        >
          <svg class="w-6 h-6 transition-colors" :class="iconColor" fill="currentColor" viewBox="0 0 24 24">
            <path d="M19.14 12.94c.04-.31.06-.63.06-.94 0-.31-.02-.63-.06-.94l2.03-1.58c.18-.14.23-.41.12-.61l-1.92-3.32c-.12-.22-.37-.29-.59-.22l-2.39.96c-.5-.38-1.03-.7-1.62-.94l-.36-2.54c-.04-.24-.24-.41-.48-.41h-3.84c-.24 0-.43.17-.47.41l-.36 2.54c-.59.24-1.13.57-1.62.94l-2.39-.96c-.22-.08-.47 0-.59.22L2.74 8.87c-.12.21-.08.47.12.61l2.03 1.58c-.04.31-.06.63-.06.94s.02.63.06.94l-2.03 1.58c-.18.14-.23.41-.12.61l1.92 3.32c.12.22.37.29.59.22l2.39-.96c.5.38 1.03.7 1.62.94l.36 2.54c.05.24.24.41.48.41h3.84c.24 0 .44-.17.47-.41l.36-2.54c.59-.24 1.13-.56 1.62-.94l2.39.96c.22.08.47 0 .59-.22l1.92-3.32c.12-.22.07-.47-.12-.61l-2.01-1.58zM12 15.6c-1.98 0-3.6-1.62-3.6-3.6s1.62-3.6 3.6-3.6 3.6 1.62 3.6 3.6-1.62 3.6-3.6 3.6z"/>
          </svg>
        </button>
      </div>

      <!-- Sidebar -->
      <div
        v-if="hasFiles"
        class="w-[240px] flex-shrink-0 flex flex-col"
        :class="sidebarBg"
        :style="{ borderRight: '1px solid ' + borderColor }"
      >
        <FileTree
          :nodes="rootNodes"
          :selected-path="selectedPath"
          :theme="settings.theme"
          @select="handleFileSelect"
        />
      </div>

      <!-- Main Editor Area -->
      <div class="flex-1 flex flex-col min-w-0" :class="bgClass">
        <!-- Editor Tabs -->
        <EditorTabs
          v-if="openTabs.length > 0"
          :tabs="openTabs"
          :active-tab-id="activeTabId"
          :theme="settings.theme"
          @select="handleTabSelect"
          @close="handleTabClose"
        />

        <!-- Editor Content -->
        <div class="flex-1 min-h-0">
          <!-- Loading State -->
          <div
            v-if="isLoading"
            class="h-full flex items-center justify-center"
            :class="bgClass"
          >
            <div class="text-center">
              <!-- Circular Progress Bar -->
              <div class="relative w-20 h-20 mx-auto mb-6">
                <svg class="w-full h-full -rotate-90" viewBox="0 0 36 36">
                  <circle
                    cx="18"
                    cy="18"
                    r="15.9"
                    fill="none"
                    stroke="currentColor"
                    stroke-width="3"
                    class="opacity-20"
                    :class="settings.theme === 'dark' ? 'text-[#3c3c3c]' : 'text-[#e0e0e0]'"
                  />
                  <circle
                    cx="18"
                    cy="18"
                    r="15.9"
                    fill="none"
                    stroke="currentColor"
                    stroke-width="3"
                    stroke-linecap="round"
                    stroke-dasharray="100"
                    stroke-dashoffset="25"
                    class="transition-all duration-300"
                    :class="settings.theme === 'dark' ? 'text-[#4ec9b0]' : 'text-[#0078d4]'"
                  />
                </svg>
                <div class="absolute inset-0 flex items-center justify-center">
                  <span class="text-2xl">☕</span>
                </div>
              </div>
              <div class="text-lg mb-2 font-medium" :class="textClass">Decompiling...</div>
              <div class="text-sm" :class="settings.theme === 'dark' ? 'text-[#858585]' : 'text-[#616161]'">
                Analyzing {{ currentFileName || 'file' }}
              </div>
            </div>
          </div>

          <!-- Error State -->
          <div
            v-else-if="error"
            class="h-full flex items-center justify-center"
            :class="bgClass"
          >
            <div class="text-center max-w-md p-6">
              <div class="text-5xl mb-4">⚠️</div>
              <div class="text-lg mb-2 text-[#f48771]">Decompilation Failed</div>
              <div
                class="text-sm p-3 rounded text-left overflow-auto"
                :class="settings.theme === 'dark' ? 'bg-[#3c3c3c] text-[#cccccc]' : 'bg-[#f3f3f3] text-[#333333]'"
              >
                {{ error.message }}
              </div>
            </div>
          </div>

          <!-- Code Editor -->
          <CodeEditor
            v-else-if="activeTab"
            :code="activeTab.content"
            language="java"
            :theme="settings.theme"
            :font-size="settings.fontSize"
            :word-wrap="settings.wordWrap"
          />

          <!-- Empty State -->
          <div
            v-else
            class="h-full flex items-center justify-center"
            :class="bgClass"
          >
            <div class="text-center opacity-50 cursor-pointer" @click="handleOpenFile">
              <div class="text-5xl mb-4">📂</div>
              <div :class="textClass">Click to open a file or drag & drop</div>
              <div class="text-sm mt-2" :class="settings.theme === 'dark' ? 'text-[#858585]' : 'text-[#616161]'">
                Supports .jar and .class files
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Status Bar -->
    <div
      class="h-6 flex items-center px-3 text-[12px] text-white"
      :class="statusBarBg"
    >
      <div class="flex items-center gap-3">
        <span class="flex items-center gap-1">
          <svg class="w-3 h-3" fill="currentColor" viewBox="0 0 24 24">
            <path d="M20 6h-8l-2-2H4c-1.1 0-1.99.9-1.99 2L2 18c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V8c0-1.1-.9-2-2-2zm0 12H4V8h16v10z"/>
          </svg>
          Java Decompiler
        </span>
      </div>
      <div class="flex-1"></div>
      <div class="flex items-center gap-4">
        <span v-if="activeTab" class="opacity-80">{{ activeTab.path }}</span>
        <span>UTF-8</span>
        <span>Java</span>
      </div>
    </div>

    <!-- File Upload Overlay (initial state) -->
    <div
      v-if="showUpload && !hasFiles"
      class="absolute inset-0 z-[300]"
    >
      <FileUpload :theme="settings.theme" @file-selected="handleFileSelected" />
    </div>
  </div>
</template>