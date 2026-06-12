import { ref, computed, watch } from 'vue'
import type { FileNode, TabInfo, DecompiledFile, Theme, AppSettings } from '../types'
import { buildFileTree } from '../utils/cfrParser'

interface UseFileTreeReturn {
  rootNodes: typeof rootNodes
  openTabs: typeof openTabs
  activeTabId: typeof activeTabId
  selectedPath: typeof selectedPath
  hasFiles: typeof hasFiles
  loadFiles: (files: DecompiledFile[]) => void
  openFile: (node: FileNode) => void
  closeTab: (tabId: string) => void
  clearAll: () => void
}

const rootNodes = ref<FileNode[]>([])
const openTabs = ref<TabInfo[]>([])
const activeTabId = ref<string | null>(null)
const selectedPath = ref<string | null>(null)

export function useFileTree(): UseFileTreeReturn {
  const hasFiles = computed(() => rootNodes.value.length > 0)

  function loadFiles(files: DecompiledFile[]): void {
    openTabs.value = []
    activeTabId.value = null
    selectedPath.value = null
    rootNodes.value = buildFileTree(files)
  }

  function openFile(node: FileNode): void {
    if (node.type !== 'file' || !node.content) return

    const existing = openTabs.value.find(t => t.path === node.path)
    if (existing) {
      activeTabId.value = existing.id
      selectedPath.value = node.path
      return
    }

    const tab: TabInfo = {
      id: `tab-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      name: node.name,
      path: node.path,
      content: node.content
    }

    openTabs.value.push(tab)
    activeTabId.value = tab.id
    selectedPath.value = node.path
  }

  function closeTab(tabId: string): void {
    const index = openTabs.value.findIndex(t => t.id === tabId)
    if (index === -1) return

    const closingPath = openTabs.value[index].path
    openTabs.value.splice(index, 1)

    if (activeTabId.value === tabId) {
      if (openTabs.value.length > 0) {
        const newIndex = Math.min(index, openTabs.value.length - 1)
        activeTabId.value = openTabs.value[newIndex].id
        selectedPath.value = openTabs.value[newIndex].path
      } else {
        activeTabId.value = null
        selectedPath.value = null
      }
    }
  }

  function clearAll(): void {
    rootNodes.value = []
    openTabs.value = []
    activeTabId.value = null
    selectedPath.value = null
  }

  // Watch for active tab changes to update selection
  watch(activeTabId, (newTabId) => {
    if (newTabId) {
      const tab = openTabs.value.find(t => t.id === newTabId)
      if (tab) {
        selectedPath.value = tab.path
      }
    }
  })

  return {
    rootNodes,
    openTabs,
    activeTabId,
    selectedPath,
    hasFiles,
    loadFiles,
    openFile,
    closeTab,
    clearAll
  }
}

// Settings composable
const STORAGE_KEY = 'java-decompiler-settings'

const defaultSettings: AppSettings = {
  theme: 'dark',
  fontSize: 14,
  wordWrap: true
}

export function useSettings() {
  const settings = ref<AppSettings>(loadSettings())

  function loadSettings(): AppSettings {
    try {
      const stored = localStorage.getItem(STORAGE_KEY)
      if (stored) {
        return { ...defaultSettings, ...JSON.parse(stored) }
      }
    } catch {
      // Ignore errors
    }
    return { ...defaultSettings }
  }

  function saveSettings() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(settings.value))
  }

  function setTheme(theme: Theme) {
    settings.value.theme = theme
    saveSettings()
    applyTheme(theme)
  }

  function setFontSize(size: number) {
    settings.value.fontSize = Math.max(10, Math.min(24, size))
    saveSettings()
  }

  function setWordWrap(wrap: boolean) {
    settings.value.wordWrap = wrap
    saveSettings()
  }

  function applyTheme(theme: Theme) {
    document.documentElement.classList.remove('theme-dark', 'theme-light')
    document.documentElement.classList.add(`theme-${theme}`)
  }

  applyTheme(settings.value.theme)

  return {
    settings,
    setTheme,
    setFontSize,
    setWordWrap,
    applyTheme
  }
}