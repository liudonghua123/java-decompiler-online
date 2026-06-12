<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue'
import { useSettings } from '../composables/useFileTree'
import type { Theme } from '../types'

const { settings, setTheme, setFontSize, setWordWrap } = useSettings()

const emit = defineEmits<{
  (e: 'open-file'): void
  (e: 'close-tab'): void
  (e: 'undo'): void
  (e: 'redo'): void
  (e: 'cut'): void
  (e: 'copy'): void
  (e: 'paste'): void
  (e: 'find'): void
}>()

const activeMenu = ref<string | null>(null)
const showSettings = ref(false)
const showAbout = ref(false)

function toggleMenu(menu: string) {
  activeMenu.value = activeMenu.value === menu ? null : menu
}

function closeAllMenus() {
  activeMenu.value = null
}

function handleClickOutside(e: MouseEvent) {
  const target = e.target as HTMLElement
  if (!target.closest('.menu-container')) {
    closeAllMenus()
  }
}

function handleOpenFile() {
  closeAllMenus()
  emit('open-file')
}

function handleCloseTab() {
  closeAllMenus()
  emit('close-tab')
}

function handleUndo() {
  closeAllMenus()
  emit('undo')
}

function handleRedo() {
  closeAllMenus()
  emit('redo')
}

function handleCut() {
  closeAllMenus()
  emit('cut')
}

function handleCopy() {
  closeAllMenus()
  emit('copy')
}

function handlePaste() {
  closeAllMenus()
  emit('paste')
}

function handleFind() {
  closeAllMenus()
  emit('find')
}

function handleThemeChange(theme: Theme) {
  setTheme(theme)
}

function handleFontSizeChange(delta: number) {
  setFontSize(settings.value.fontSize + delta)
}

function handleOpenSettings() {
  closeAllMenus()
  showAbout.value = false
  showSettings.value = true
}

function handleOpenAbout() {
  closeAllMenus()
  showSettings.value = false
  showAbout.value = true
}

function handleCloseSettings() {
  showSettings.value = false
}

function handleCloseAbout() {
  showAbout.value = false
}

function handleExit() {
  // Close the window or navigate away
  window.close()
}

onMounted(() => {
  document.addEventListener('click', handleClickOutside)
})

onUnmounted(() => {
  document.removeEventListener('click', handleClickOutside)
})

// Theme-based colors
const menuBg = () => settings.value.theme === 'dark' ? 'bg-[#252526]' : 'bg-[#f0f0f0]'
const menuText = () => settings.value.theme === 'dark' ? 'text-[#cccccc]' : 'text-[#333333]'
const menuDim = () => settings.value.theme === 'dark' ? 'text-[#858585]' : 'text-[#666666]'
const menuBorder = () => settings.value.theme === 'dark' ? 'border-[#3c3c3c]' : 'border-[#d4d4d4]'
const menuHover = () => settings.value.theme === 'dark' ? 'hover:bg-[#094771]' : 'hover:bg-[#e8e8e8]'
const menuActive = () => settings.value.theme === 'dark' ? 'bg-[#094771]' : 'bg-[#c8c8c8]'
</script>

<template>
  <div class="menu-container">
    <!-- Menu Bar -->
    <div
      class="h-8 flex items-center text-[13px] select-none"
      :class="[menuBg(), menuText()]"
      style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;"
    >
      <!-- File Menu -->
      <div class="relative">
        <button
          class="h-8 px-3 flex items-center transition-colors"
          :class="activeMenu === 'file' ? menuActive() : menuHover()"
          @click.stop="toggleMenu('file')"
        >
          File
        </button>
        <div
          v-if="activeMenu === 'file'"
          class="absolute left-0 top-full mt-0.5 shadow-lg border z-[100] min-w-[220px] py-1"
          :class="[menuBg(), menuBorder()]"
        >
          <button
            class="w-full px-3 py-1.5 text-left flex justify-between items-center"
            :class="[menuText(), menuHover()]"
            @click="handleOpenFile"
          >
            <span>Open File...</span>
            <span class="ml-4 text-[11px]" :class="menuDim()">Ctrl+O</span>
          </button>
          <button class="w-full px-3 py-1.5 text-left flex justify-between items-center" :class="[menuText(), menuHover()]">
            <span>Open Recent</span>
            <span class="ml-4 text-[11px]" :class="menuDim()">▶</span>
          </button>
          <div class="border-t my-1" :class="menuBorder()"></div>
          <button
            class="w-full px-3 py-1.5 text-left flex justify-between items-center"
            :class="[menuText(), menuHover()]"
            @click="handleCloseTab"
          >
            <span>Close Tab</span>
            <span class="ml-4 text-[11px]" :class="menuDim()">Ctrl+W</span>
          </button>
          <button class="w-full px-3 py-1.5 text-left" :class="[menuText(), menuHover()]">
            Close Editor
          </button>
          <div class="border-t my-1" :class="menuBorder()"></div>
          <button
            class="w-full px-3 py-1.5 text-left"
            :class="[menuText(), menuHover()]"
            @click="handleExit"
          >
            Exit
          </button>
        </div>
      </div>

      <!-- Edit Menu -->
      <div class="relative">
        <button
          class="h-8 px-3 flex items-center transition-colors"
          :class="activeMenu === 'edit' ? menuActive() : menuHover()"
          @click.stop="toggleMenu('edit')"
        >
          Edit
        </button>
        <div
          v-if="activeMenu === 'edit'"
          class="absolute left-0 top-full mt-0.5 shadow-lg border z-[100] min-w-[220px] py-1"
          :class="[menuBg(), menuBorder()]"
        >
          <button
            class="w-full px-3 py-1.5 text-left flex justify-between items-center"
            :class="[menuText(), menuHover()]"
            @click="handleUndo"
          >
            <span>Undo</span>
            <span class="ml-4 text-[11px]" :class="menuDim()">Ctrl+Z</span>
          </button>
          <button
            class="w-full px-3 py-1.5 text-left flex justify-between items-center"
            :class="[menuText(), menuHover()]"
            @click="handleRedo"
          >
            <span>Redo</span>
            <span class="ml-4 text-[11px]" :class="menuDim()">Ctrl+Y</span>
          </button>
          <div class="border-t my-1" :class="menuBorder()"></div>
          <button
            class="w-full px-3 py-1.5 text-left flex justify-between items-center"
            :class="[menuText(), menuHover()]"
            @click="handleCut"
          >
            <span>Cut</span>
            <span class="ml-4 text-[11px]" :class="menuDim()">Ctrl+X</span>
          </button>
          <button
            class="w-full px-3 py-1.5 text-left flex justify-between items-center"
            :class="[menuText(), menuHover()]"
            @click="handleCopy"
          >
            <span>Copy</span>
            <span class="ml-4 text-[11px]" :class="menuDim()">Ctrl+C</span>
          </button>
          <button
            class="w-full px-3 py-1.5 text-left flex justify-between items-center"
            :class="[menuText(), menuHover()]"
            @click="handlePaste"
          >
            <span>Paste</span>
            <span class="ml-4 text-[11px]" :class="menuDim()">Ctrl+V</span>
          </button>
          <div class="border-t my-1" :class="menuBorder()"></div>
          <button
            class="w-full px-3 py-1.5 text-left flex justify-between items-center"
            :class="[menuText(), menuHover()]"
            @click="handleFind"
          >
            <span>Find</span>
            <span class="ml-4 text-[11px]" :class="menuDim()">Ctrl+F</span>
          </button>
          <button class="w-full px-3 py-1.5 text-left flex justify-between items-center" :class="[menuText(), menuHover()]">
            <span>Replace</span>
            <span class="ml-4 text-[11px]" :class="menuDim()">Ctrl+H</span>
          </button>
        </div>
      </div>

      <!-- View Menu -->
      <div class="relative">
        <button
          class="h-8 px-3 flex items-center transition-colors"
          :class="activeMenu === 'view' ? menuActive() : menuHover()"
          @click.stop="toggleMenu('view')"
        >
          View
        </button>
        <div
          v-if="activeMenu === 'view'"
          class="absolute left-0 top-full mt-0.5 shadow-lg border z-[100] min-w-[220px] py-1"
          :class="[menuBg(), menuBorder()]"
        >
          <button
            class="w-full px-3 py-1.5 text-left flex justify-between items-center"
            :class="[menuText(), menuHover()]"
            @click="setWordWrap(!settings.wordWrap)"
          >
            <span>Toggle Word Wrap</span>
            <span v-if="settings.wordWrap" class="ml-4 text-[#4ec9b0]">✓</span>
          </button>
          <div class="border-t my-1" :class="menuBorder()"></div>
          <button class="w-full px-3 py-1.5 text-left flex justify-between items-center" :class="[menuText(), menuHover()]" @click="handleFontSizeChange(1)">
            <span>Zoom In</span>
            <span class="ml-4 text-[11px]" :class="menuDim()">Ctrl++</span>
          </button>
          <button class="w-full px-3 py-1.5 text-left flex justify-between items-center" :class="[menuText(), menuHover()]" @click="handleFontSizeChange(-1)">
            <span>Zoom Out</span>
            <span class="ml-4 text-[11px]" :class="menuDim()">Ctrl+-</span>
          </button>
          <button
            class="w-full px-3 py-1.5 text-left flex justify-between items-center"
            :class="[menuText(), menuHover()]"
            @click="() => { setFontSize(14); closeAllMenus(); }"
          >
            <span>Reset Zoom</span>
            <span class="ml-4 text-[11px]" :class="menuDim()">Ctrl+0</span>
          </button>
        </div>
      </div>

      <!-- Go Menu -->
      <div class="relative">
        <button
          class="h-8 px-3 flex items-center transition-colors"
          :class="activeMenu === 'go' ? menuActive() : menuHover()"
          @click.stop="toggleMenu('go')"
        >
          Go
        </button>
        <div
          v-if="activeMenu === 'go'"
          class="absolute left-0 top-full mt-0.5 shadow-lg border z-[100] min-w-[220px] py-1"
          :class="[menuBg(), menuBorder()]"
        >
          <button class="w-full px-3 py-1.5 text-left flex justify-between items-center" :class="[menuText(), menuHover()]">
            <span>Back</span>
            <span class="ml-4 text-[11px]" :class="menuDim()">Alt+←</span>
          </button>
          <button class="w-full px-3 py-1.5 text-left flex justify-between items-center" :class="[menuText(), menuHover()]">
            <span>Forward</span>
            <span class="ml-4 text-[11px]" :class="menuDim()">Alt+→</span>
          </button>
          <div class="border-t my-1" :class="menuBorder()"></div>
          <button class="w-full px-3 py-1.5 text-left" :class="[menuText(), menuHover()]">
            Go to File...
          </button>
        </div>
      </div>

      <!-- Help Menu -->
      <div class="relative">
        <button
          class="h-8 px-3 flex items-center transition-colors"
          :class="activeMenu === 'help' ? menuActive() : menuHover()"
          @click.stop="toggleMenu('help')"
        >
          Help
        </button>
        <div
          v-if="activeMenu === 'help'"
          class="absolute left-0 top-full mt-0.5 shadow-lg border z-[100] min-w-[220px] py-1"
          :class="[menuBg(), menuBorder()]"
        >
          <button
            class="w-full px-3 py-1.5 text-left flex justify-between items-center"
            :class="[menuText(), menuHover()]"
            @click="handleOpenSettings"
          >
            <span>Settings</span>
            <span class="ml-4 text-[11px]" :class="menuDim()">Ctrl+,</span>
          </button>
          <div class="border-t my-1" :class="menuBorder()"></div>
          <button class="w-full px-3 py-1.5 text-left" :class="[menuText(), menuHover()]" @click="handleOpenAbout">
            About Java Decompiler
          </button>
        </div>
      </div>

      <div class="flex-1"></div>

      <!-- Window Title -->
      <span class="px-3 text-[11px]" :class="menuDim()">Java Decompiler</span>
    </div>

    <!-- Settings Modal -->
    <Teleport to="body">
      <div
        v-if="showSettings"
        class="fixed inset-0 bg-black/50 z-[200] flex items-start justify-center pt-[80px]"
        @click.self="handleCloseSettings"
      >
        <div
          class="rounded-lg shadow-2xl w-[480px] overflow-hidden"
          :class="menuBg()"
          :style="{ border: '1px solid ' + (settings.theme === 'dark' ? '#3c3c3c' : '#d4d4d4') }"
        >
          <!-- Header -->
          <div
            class="flex items-center justify-between px-4 py-3"
            :style="{ borderBottom: '1px solid ' + (settings.theme === 'dark' ? '#3c3c3c' : '#d4d4d4') }"
          >
            <h3 class="font-medium text-[14px]" :class="menuText()">Settings</h3>
            <button
              class="w-6 h-6 flex items-center justify-center rounded transition-colors"
              :class="menuDim() + ' ' + menuHover()"
              @click="handleCloseSettings"
            >
              ✕
            </button>
          </div>

          <!-- Content -->
          <div class="p-4">
            <div class="space-y-6">
              <!-- Theme -->
              <div>
                <label class="block font-medium text-[13px] mb-3" :class="menuText()">Theme</label>
                <div class="flex gap-2">
                  <button
                    class="flex-1 h-16 rounded-lg border-2 transition-all flex flex-col items-center justify-center gap-1"
                    :class="settings.theme === 'dark'
                      ? 'border-[#007acc] bg-[#094771]/30'
                      : 'border-[#d4d4d4] hover:border-[#a0a0a0]'"
                    @click="handleThemeChange('dark')"
                  >
                    <div class="w-8 h-6 rounded" :class="settings.theme === 'dark' ? 'bg-[#1e1e1e] border border-[#3c3c3c]' : 'bg-[#ffffff] border border-[#d4d4d4]'"></div>
                    <span class="text-[11px]" :class="settings.theme === 'dark' ? 'text-[#4ec9b0]' : menuText()">Dark</span>
                  </button>
                  <button
                    class="flex-1 h-16 rounded-lg border-2 transition-all flex flex-col items-center justify-center gap-1"
                    :class="settings.theme === 'light'
                      ? 'border-[#007acc] bg-[#094771]/30'
                      : 'border-[#d4d4d4] hover:border-[#a0a0a0]'"
                    @click="handleThemeChange('light')"
                  >
                    <div class="w-8 h-6 rounded" :class="settings.theme === 'light' ? 'bg-[#ffffff] border border-[#d4d4d4]' : 'bg-[#f3f3f3] border border-[#d4d4d4]'"></div>
                    <span class="text-[11px]" :class="settings.theme === 'light' ? 'text-[#4ec9b0]' : menuText()">Light</span>
                  </button>
                </div>
              </div>

              <!-- Font Size -->
              <div>
                <label class="block font-medium text-[13px] mb-3" :class="menuText()">Editor Font Size</label>
                <div class="flex items-center gap-3">
                  <button
                    class="w-10 h-10 rounded flex items-center justify-center text-lg transition-colors"
                    :class="settings.theme === 'dark' ? 'bg-[#3c3c3c] hover:bg-[#505050] text-[#cccccc]' : 'bg-[#e0e0e0] hover:bg-[#d0d0d0] text-[#333333]'"
                    @click="handleFontSizeChange(-1)"
                  >
                    −
                  </button>
                  <div
                    class="flex-1 h-10 rounded flex items-center justify-center text-[14px]"
                    :class="settings.theme === 'dark' ? 'bg-[#3c3c3c] text-[#cccccc]' : 'bg-[#e0e0e0] text-[#333333]'"
                  >
                    {{ settings.fontSize }}px
                  </div>
                  <button
                    class="w-10 h-10 rounded flex items-center justify-center text-lg transition-colors"
                    :class="settings.theme === 'dark' ? 'bg-[#3c3c3c] hover:bg-[#505050] text-[#cccccc]' : 'bg-[#e0e0e0] hover:bg-[#d0d0d0] text-[#333333]'"
                    @click="handleFontSizeChange(1)"
                  >
                    +
                  </button>
                </div>
              </div>

              <!-- Word Wrap -->
              <div>
                <label class="block font-medium text-[13px] mb-3" :class="menuText()">Editor</label>
                <label class="flex items-center gap-3 cursor-pointer">
                  <input
                    type="checkbox"
                    :checked="settings.wordWrap"
                    class="w-4 h-4 accent-[#007acc]"
                    @change="setWordWrap(($event.target as HTMLInputElement).checked)"
                  />
                  <span class="text-[13px]" :class="menuText()">Word Wrap</span>
                </label>
              </div>
            </div>
          </div>

          <!-- Footer -->
          <div
            class="flex justify-end gap-2 px-4 py-3"
            :style="{ borderTop: '1px solid ' + (settings.theme === 'dark' ? '#3c3c3c' : '#d4d4d4') }"
          >
            <button
              class="px-4 py-1.5 text-[13px] rounded transition-colors"
              :class="settings.theme === 'dark' ? 'bg-[#0e639c] hover:bg-[#1177bb] text-white' : 'bg-[#0078d4] hover:bg-[#006cbe] text-white'"
              @click="handleCloseSettings"
            >
              Done
            </button>
          </div>
        </div>
      </div>

      <!-- About Modal -->
      <div
        v-if="showAbout"
        class="fixed inset-0 bg-black/50 z-[200] flex items-start justify-center pt-[80px]"
        @click.self="handleCloseAbout"
      >
        <div
          class="rounded-lg shadow-2xl w-[400px] overflow-hidden"
          :class="menuBg()"
          :style="{ border: '1px solid ' + (settings.theme === 'dark' ? '#3c3c3c' : '#d4d4d4') }"
        >
          <!-- Header -->
          <div
            class="flex items-center justify-between px-4 py-3"
            :style="{ borderBottom: '1px solid ' + (settings.theme === 'dark' ? '#3c3c3c' : '#d4d4d4') }"
          >
            <h3 class="font-medium text-[14px]" :class="menuText()">About</h3>
            <button
              class="w-6 h-6 flex items-center justify-center rounded transition-colors"
              :class="menuDim() + ' ' + menuHover()"
              @click="handleCloseAbout"
            >
              ✕
            </button>
          </div>

          <!-- Content -->
          <div class="p-6 text-center">
            <div class="text-5xl mb-4">☕</div>
            <h2 class="text-lg font-semibold mb-2" :class="menuText()">Java Decompiler</h2>
            <p class="text-[13px] mb-4" :class="menuDim()">Version 1.0.0</p>
            <div class="text-[12px] space-y-1" :class="menuDim()">
              <p>A browser-based Java decompiler powered by</p>
              <p><span class="text-[#4ec9b0]">CFR</span> (Java Decompiler) and <span class="text-[#4ec9b0]">CheerpJ</span></p>
            </div>
            <div class="mt-4 pt-4 border-t" :class="menuBorder()">
              <p class="text-[11px]" :class="menuDim()">
                Decompile .jar and .class files directly in your browser
              </p>
            </div>
          </div>

          <!-- Footer -->
          <div
            class="flex justify-center px-4 py-3"
            :style="{ borderTop: '1px solid ' + (settings.theme === 'dark' ? '#3c3c3c' : '#d4d4d4') }"
          >
            <button
              class="px-6 py-1.5 text-[13px] rounded transition-colors"
              :class="settings.theme === 'dark' ? 'bg-[#0e639c] hover:bg-[#1177bb] text-white' : 'bg-[#0078d4] hover:bg-[#006cbe] text-white'"
              @click="handleCloseAbout"
            >
              OK
            </button>
          </div>
        </div>
      </div>
    </Teleport>
  </div>
</template>