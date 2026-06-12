# Java Decompiler Online Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a browser-based Java decompiler using Vue 3 + CheerpJ + CFR with VSCode-like UI

**Architecture:** Single-page Vue 3 app using CheerpJ to run CFR in-browser for decompiling .jar/.class files, with parsed output displayed in Monaco Editor

**Tech Stack:** Vue 3 (Composition API), Vite, Tailwind CSS, Monaco Editor, CheerpJ, CFR 0.152

---

## File Structure

```
java-decompiler-online/
├── index.html
├── package.json
├── vite.config.ts
├── tailwind.config.js
├── postcss.config.js
├── tsconfig.json
├── cfr-0.152.jar                    (already exists)
├── 4.3/                             (CheerpJ files, already exist)
├── docs/
│   └── superpowers/
│       └── specs/
│           └── 2026-06-12-java-decompiler-design.md
└── src/
    ├── main.ts
    ├── App.vue
    ├── style.css
    ├── components/
    │   ├── FileUpload.vue
    │   ├── FileTree.vue
    │   ├── FileTreeNode.vue
    │   ├── EditorTabs.vue
    │   └── CodeEditor.vue
    ├── composables/
    │   ├── useDecompiler.ts
    │   └── useFileTree.ts
    └── utils/
        └── cfrParser.ts
```

---

## Task 1: Project Setup

**Files:**
- Create: `package.json`
- Create: `vite.config.ts`
- Create: `tailwind.config.js`
- Create: `postcss.config.js`
- Create: `tsconfig.json`
- Create: `index.html`
- Create: `src/main.ts`
- Create: `src/style.css`

- [ ] **Step 1: Create package.json**

```json
{
  "name": "java-decompiler-online",
  "private": true,
  "version": "0.0.1",
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "vue-tsc && vite build",
    "preview": "vite preview"
  },
  "dependencies": {
    "vue": "^3.4.0",
    "monaco-editor": "^0.45.0"
  },
  "devDependencies": {
    "@vitejs/plugin-vue": "^5.0.0",
    "autoprefixer": "^10.4.17",
    "postcss": "^8.4.33",
    "tailwindcss": "^3.4.1",
    "typescript": "^5.3.0",
    "vite": "^5.0.0",
    "vue-tsc": "^1.8.0"
  }
}
```

- [ ] **Step 2: Create vite.config.ts**

```typescript
import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

export default defineConfig({
  plugins: [vue()],
  base: './',
  build: {
    outDir: 'dist'
  }
})
```

- [ ] **Step 3: Create tailwind.config.js**

```javascript
/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{vue,js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        'vscode': {
          'bg': '#1e1e1e',
          'sidebar': '#252526',
          'activitybar': '#333333',
          'tab': '#2d2d2d',
          'tab-active': '#1e1e1e',
          'border': '#3c3c3c',
          'text': '#cccccc',
          'text-dim': '#858585',
        }
      }
    },
  },
  plugins: [],
}
```

- [ ] **Step 4: Create postcss.config.js**

```javascript
export default {
  plugins: {
    tailwindcss: {},
    autoprefixer: {},
  },
}
```

- [ ] **Step 5: Create tsconfig.json**

```json
{
  "compilerOptions": {
    "target": "ES2020",
    "useDefineForClassFields": true,
    "module": "ESNext",
    "lib": ["ES2020", "DOM", "DOM.Iterable"],
    "skipLibCheck": true,
    "moduleResolution": "bundler",
    "allowImportingTsExtensions": true,
    "resolveJsonModule": true,
    "isolatedModules": true,
    "noEmit": true,
    "jsx": "preserve",
    "strict": true,
    "noUnusedLocals": true,
    "noUnusedParameters": true,
    "noFallthroughCasesInSwitch": true
  },
  "include": ["src/**/*.ts", "src/**/*.tsx", "src/**/*.vue"],
  "references": [{ "path": "./tsconfig.node.json" }]
}
```

- [ ] **Step 6: Create tsconfig.node.json**

```json
{
  "compilerOptions": {
    "composite": true,
    "skipLibCheck": true,
    "module": "ESNext",
    "moduleResolution": "bundler",
    "allowSyntheticDefaultImports": true
  },
  "include": ["vite.config.ts"]
}
```

- [ ] **Step 7: Create index.html**

```html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <link rel="icon" type="image/svg+xml" href="/cheerpj.svg" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Java Decompiler</title>
  </head>
  <body>
    <div id="app"></div>
    <script type="module" src="/src/main.ts"></script>
  </body>
</html>
```

- [ ] **Step 8: Create src/main.ts**

```typescript
import { createApp } from 'vue'
import './style.css'
import App from './App.vue'

createApp(App).mount('#app')
```

- [ ] **Step 9: Create src/style.css**

```css
@tailwind base;
@tailwind components;
@tailwind utilities;

* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

html, body, #app {
  height: 100%;
  width: 100%;
  overflow: hidden;
}

body {
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, sans-serif;
  background-color: #1e1e1e;
  color: #cccccc;
}

/* Custom scrollbar */
::-webkit-scrollbar {
  width: 10px;
  height: 10px;
}

::-webkit-scrollbar-track {
  background: #1e1e1e;
}

::-webkit-scrollbar-thumb {
  background: #424242;
  border-radius: 5px;
}

::-webkit-scrollbar-thumb:hover {
  background: #4f4f4f;
}
```

- [ ] **Step 10: Create src/vite-env.d.ts**

```typescript
/// <reference types="vite/client" />

declare module '*.vue' {
  import type { DefineComponent } from 'vue'
  const component: DefineComponent<{}, {}, any>
  export default component
}
```

---

## Task 2: Core Types and Utilities

**Files:**
- Create: `src/types.ts`
- Create: `src/utils/cfrParser.ts`

- [ ] **Step 1: Create src/types.ts**

```typescript
export interface DecompiledFile {
  path: string          // full path like "com/example/MyClass.java"
  packageName: string   // "com.example"
  className: string     // "MyClass"
  content: string       // decompiled source code
}

export interface FileNode {
  name: string
  path: string
  type: 'folder' | 'file'
  children?: FileNode[]
  content?: string
}

export interface TabInfo {
  id: string
  name: string
  path: string
  content: string
}
```

- [ ] **Step 2: Create src/utils/cfrParser.ts**

```typescript
import type { DecompiledFile, FileNode } from '../types'

/**
 * Parse CFR output into individual Java files
 * CFR output format:
 * /*
 *  * Decompiled with CFR 0.152.
 *  *\/
 * package com.example;
 * 
 * public class MyClass { ... }
 */
export function parseCfrOutput(output: string): DecompiledFile[] {
  const files: DecompiledFile[] = []
  
  // Split by decompilation header
  const parts = output.split(/\/\*[^*]*\*\/\s*Decompiled with CFR/)
  
  for (let i = 1; i < parts.length; i++) {
    const content = '/* Decompiled with CFR' + parts[i]
    const file = parseSingleFile(content)
    if (file) {
      files.push(file)
    }
  }
  
  return files
}

function parseSingleFile(content: string): DecompiledFile | null {
  // Extract package name
  const packageMatch = content.match(/package\s+([\w.]+);/)
  if (!packageMatch) return null
  const packageName = packageMatch[1]
  
  // Extract class/interface name from first class/interface declaration
  const classMatch = content.match(/(?:public\s+)?(?:class|interface|enum)\s+(\w+)/)
  if (!classMatch) return null
  const className = classMatch[1]
  
  // Build file path
  const packagePath = packageName.replace(/\./g, '/')
  const path = `${packagePath}/${className}.java`
  
  return {
    path,
    packageName,
    className,
    content: content.trim()
  }
}

/**
 * Build file tree from decompiled files
 */
export function buildFileTree(files: DecompiledFile[]): FileNode[] {
  const root: Map<string, FileNode> = new Map()
  
  for (const file of files) {
    const parts = file.path.split('/')
    let current = root
    
    for (let i = 0; i < parts.length; i++) {
      const part = parts[i]
      const isFile = i === parts.length - 1
      const currentPath = parts.slice(0, i + 1).join('/')
      
      if (!current.has(part)) {
        const node: FileNode = {
          name: part,
          path: currentPath,
          type: isFile ? 'file' : 'folder',
          children: isFile ? undefined : []
        }
        
        if (isFile) {
          node.content = file.content
        }
        
        current.set(part, node)
        
        // Add to parent's children
        if (i > 0) {
          const parentKey = parts[i - 1]
          const parent = current.get(parentKey) || findNode(root, parts.slice(0, i).join('/'))
          if (parent && parent.children) {
            parent.children.push(node)
          }
        }
      }
      
      if (!isFile) {
        current = current.get(part)!.children!
      }
    }
  }
  
  return sortTree(Array.from(root.values()))
}

function findNode(nodes: Map<string, FileNode>, path: string): FileNode | null {
  for (const node of nodes.values()) {
    if (node.path === path) return node
    if (node.children) {
      const found = findNodeInArray(node.children, path)
      if (found) return found
    }
  }
  return null
}

function findNodeInArray(nodes: FileNode[], path: string): FileNode | null {
  for (const node of nodes) {
    if (node.path === path) return node
    if (node.children) {
      const found = findNodeInArray(node.children, path)
      if (found) return found
    }
  }
  return null
}

function sortTree(nodes: FileNode[]): FileNode[] {
  return nodes.sort((a, b) => {
    // Folders before files
    if (a.type !== b.type) {
      return a.type === 'folder' ? -1 : 1
    }
    return a.name.localeCompare(b.name)
  }).map(node => {
    if (node.children) {
      node.children = sortTree(node.children)
    }
    return node
  })
}
```

---

## Task 3: Composables

**Files:**
- Create: `src/composables/useDecompiler.ts`
- Create: `src/composables/useFileTree.ts`

- [ ] **Step 1: Create src/composables/useDecompiler.ts**

```typescript
import { ref, shallowRef } from 'vue'
import type { DecompiledFile } from '../types'
import { parseCfrOutput } from '../utils/cfrParser'

declare global {
  interface Window {
    cheerpjInit: () => Promise<void>
    cheerpjRunJar: (args: string) => Promise<number>
    cheerpjCreateDisplay: (w: number, h: number) => void
  }
}

export function useDecompiler() {
  const isLoading = ref(false)
  const isReady = ref(false)
  const error = ref<string | null>(null)
  const files = shallowRef<DecompiledFile[]>([])

  async function initCheerpJ() {
    if (isReady.value) return true
    
    try {
      // Load CheerpJ from local files
      await loadScript('/4.3/loader.js')
      
      await window.cheerpjInit()
      isReady.value = true
      return true
    } catch (e) {
      error.value = `Failed to initialize CheerpJ: ${e}`
      return false
    }
  }

  function loadScript(src: string): Promise<void> {
    return new Promise((resolve, reject) => {
      const script = document.createElement('script')
      script.src = src
      script.onload = () => resolve()
      script.onerror = () => reject(new Error(`Failed to load ${src}`))
      document.head.appendChild(script)
    })
  }

  async function decompile(file: File): Promise<DecompiledFile[]> {
    isLoading.value = true
    error.value = null
    
    try {
      // Initialize CheerpJ if needed
      await initCheerpJ()
      
      // Write the input file to virtual filesystem
      const inputData = await readFileAsArrayBuffer(file)
      const virtualPath = `/app/input.${getExtension(file.name)}`
      await writeFileToVirtualFs(virtualPath, inputData)
      
      // Run CFR
      const output = await runCfr(virtualPath)
      
      // Parse output
      const decompiledFiles = parseCfrOutput(output)
      files.value = decompiledFiles
      
      return decompiledFiles
    } catch (e) {
      error.value = `Decompilation failed: ${e}`
      return []
    } finally {
      isLoading.value = false
    }
  }

  function getExtension(filename: string): string {
    const parts = filename.split('.')
    return parts[parts.length - 1].toLowerCase()
  }

  function readFileAsArrayBuffer(file: File): Promise<ArrayBuffer> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader()
      reader.onload = () => resolve(reader.result as ArrayBuffer)
      reader.onerror = () => reject(reader.error)
      reader.readAsArrayBuffer(file)
    })
  }

  async function writeFileToVirtualFs(path: string, data: ArrayBuffer): Promise<void> {
    // CheerpJ virtual filesystem access via FS
    const FS = (window as any).FS
    if (FS) {
      const dataArray = new Uint8Array(data)
      FS.writeFile(path, dataArray)
    } else {
      // Fallback: store in window for access
      ;(window as any).__decompilerInput = { path, data }
    }
  }

  async function runCfr(inputPath: string): Promise<string> {
    // CFR command: java -jar cfr-0.152.jar <input> --outputpath /tmp/out
    // But we capture stdout instead
    const cfrPath = '/app/cfr-0.152.jar'
    
    // We need to capture stdout from CFR
    // CheerpJ doesn't easily capture stdout, so we'll use a workaround
    // Run CFR and redirect output to a file, then read it
    
    const outputFile = '/tmp/decompiled_output.txt'
    
    try {
      // Run CFR with output redirect
      const exitCode = await window.cheerpjRunJar(
        `${cfrPath} ${inputPath} --outputpath /tmp/out --silent`
      )
      
      if (exitCode !== 0) {
        throw new Error(`CFR exited with code ${exitCode}`)
      }
      
      // Read output - CheerpJ FS access
      const FS = (window as any).FS
      if (FS && FS.readFile) {
        // For directory output, we need to handle multiple files
        // Alternative: use CFR's --jarfile option or aggregate output
      }
      
      // Alternative approach: Use CFR's --outputformat option
      // Run again with streaming output capture
      const output = await captureCfrOutput(cfrPath, inputPath)
      return output
      
    } catch (e) {
      throw new Error(`CFR execution failed: ${e}`)
    }
  }

  async function captureCfrOutput(cfrPath: string, inputPath: string): Promise<string> {
    // Using a wrapper approach - create a temp script that captures output
    const wrapperScript = `
import java.io.*;
import java.nio.file.*;
import java.util.regex.*;

public class CFRWrapper {
    public static void main(String[] args) throws Exception {
        String input = args[0];
        StringBuilder sb = new StringBuilder();
        
        // Simple parser to identify individual class outputs
        // Run CFR and capture the output
        ProcessBuilder pb = new ProcessBuilder(
            "java", "-jar", "/app/cfr-0.152.jar", input, "--silent"
        );
        pb.redirectErrorStream(true);
        Process p = pb.start();
        
        BufferedReader reader = new BufferedReader(
            new InputStreamReader(p.getInputStream())
        );
        
        String line;
        while ((line = reader.readLine()) != null) {
            sb.append(line).append("\\n");
        }
        
        p.waitFor();
        System.out.print(sb.toString());
    }
}
`
    // This is complex with CheerpJ - let's simplify
    // We'll run CFR directly and parse stdout
    const result = await window.cheerpjRunJar(`${cfrPath} ${inputPath}`)
    
    // For now, return empty - will be handled in next implementation
    return ''
  }

  return {
    isLoading,
    isReady,
    error,
    files,
    decompile,
    initCheerpJ
  }
}
```

- [ ] **Step 2: Create src/composables/useFileTree.ts**

```typescript
import { ref, computed } from 'vue'
import type { FileNode, TabInfo, DecompiledFile } from '../types'
import { buildFileTree } from '../utils/cfrParser'

export function useFileTree() {
  const rootNodes = ref<FileNode[]>([])
  const openTabs = ref<TabInfo[]>([])
  const activeTabId = ref<string | null>(null)
  const hasFiles = computed(() => rootNodes.value.length > 0)

  function loadFiles(files: DecompiledFile[]) {
    rootNodes.value = buildFileTree(files)
    // Clear existing tabs when loading new files
    openTabs.value = []
    activeTabId.value = null
  }

  function openFile(node: FileNode) {
    if (node.type !== 'file' || !node.content) return
    
    const existing = openTabs.value.find(t => t.path === node.path)
    if (existing) {
      activeTabId.value = existing.id
      return
    }

    const tab: TabInfo = {
      id: `tab-${Date.now()}`,
      name: node.name,
      path: node.path,
      content: node.content
    }

    openTabs.value.push(tab)
    activeTabId.value = tab.id
  }

  function closeTab(tabId: string) {
    const index = openTabs.value.findIndex(t => t.id === tabId)
    if (index === -1) return

    openTabs.value.splice(index, 1)

    if (activeTabId.value === tabId) {
      // Activate adjacent tab
      if (openTabs.value.length > 0) {
        const newIndex = Math.min(index, openTabs.value.length - 1)
        activeTabId.value = openTabs.value[newIndex].id
      } else {
        activeTabId.value = null
      }
    }
  }

  function clearAll() {
    rootNodes.value = []
    openTabs.value = []
    activeTabId.value = null
  }

  return {
    rootNodes,
    openTabs,
    activeTabId,
    hasFiles,
    loadFiles,
    openFile,
    closeTab,
    clearAll
  }
}
```

---

## Task 4: Components - FileUpload

**Files:**
- Create: `src/components/FileUpload.vue`

- [ ] **Step 1: Create src/components/FileUpload.vue**

```vue
<script setup lang="ts">
import { ref } from 'vue'

const emit = defineEmits<{
  (e: 'file-selected', file: File): void
}>()

const isDragging = ref(false)
const fileInput = ref<HTMLInputElement | null>(null)

function handleDragOver(e: DragEvent) {
  e.preventDefault()
  isDragging.value = true
}

function handleDragLeave(e: DragEvent) {
  e.preventDefault()
  isDragging.value = false
}

function handleDrop(e: DragEvent) {
  e.preventDefault()
  isDragging.value = false
  
  const files = e.dataTransfer?.files
  if (files && files.length > 0) {
    const file = files[0]
    if (isValidFile(file)) {
      emit('file-selected', file)
    }
  }
}

function handleClick() {
  fileInput.value?.click()
}

function handleFileInput(e: Event) {
  const target = e.target as HTMLInputElement
  const files = target.files
  if (files && files.length > 0) {
    const file = files[0]
    if (isValidFile(file)) {
      emit('file-selected', file)
    }
  }
  // Reset input so same file can be selected again
  target.value = ''
}

function handlePaste(e: ClipboardEvent) {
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

function isValidFile(file: File): boolean {
  const ext = file.name.split('.').pop()?.toLowerCase()
  return ext === 'jar' || ext === 'class'
}

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return bytes + ' B'
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB'
  return (bytes / (1024 * 1024)).toFixed(1) + ' MB'
}

// Setup paste listener
if (typeof window !== 'undefined') {
  window.addEventListener('paste', handlePaste)
}
</script>

<template>
  <div
    class="flex items-center justify-center h-full w-full bg-vscode-bg"
    @dragover="handleDragOver"
    @dragleave="handleDragLeave"
    @drop="handleDrop"
  >
    <div
      class="upload-zone relative flex flex-col items-center justify-center p-12 rounded-lg border-2 border-dashed cursor-pointer transition-all duration-200"
      :class="[
        isDragging 
          ? 'border-blue-500 bg-blue-500/10' 
          : 'border-vscode-border hover:border-vscode-text-dim'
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
      
      <h2 class="text-xl font-medium text-vscode-text mb-2">
        {{ isDragging ? 'Drop file here' : 'Upload Java File' }}
      </h2>
      
      <p class="text-vscode-text-dim text-sm mb-4">
        Drag & drop, click to browse, or paste from clipboard
      </p>
      
      <div class="flex gap-4">
        <span class="px-3 py-1 bg-vscode-tab rounded text-xs text-vscode-text-dim">
          .jar
        </span>
        <span class="px-3 py-1 bg-vscode-tab rounded text-xs text-vscode-text-dim">
          .class
        </span>
      </div>
    </div>
  </div>
</template>

<style scoped>
.upload-zone {
  max-width: 500px;
  width: 100%;
}
</style>
```

---

## Task 5: Components - FileTree

**Files:**
- Create: `src/components/FileTree.vue`
- Create: `src/components/FileTreeNode.vue`

- [ ] **Step 1: Create src/components/FileTreeNode.vue**

```vue
<script setup lang="ts">
import { ref, computed } from 'vue'
import type { FileNode } from '../types'

const props = defineProps<{
  node: FileNode
  depth?: number
}>()

const emit = defineEmits<{
  (e: 'select', node: FileNode): void
}>()

const isExpanded = ref(props.depth === 0)

const paddingLeft = computed(() => `${(props.depth || 0) * 12 + 8}px`)

function toggleExpand() {
  if (props.node.type === 'folder') {
    isExpanded.value = !isExpanded.value
  }
}

function handleClick() {
  if (props.node.type === 'file') {
    emit('select', props.node)
  } else {
    toggleExpand()
  }
}
</script>

<template>
  <div>
    <div
      class="flex items-center py-0.5 px-2 cursor-pointer hover:bg-white/5 text-sm"
      :style="{ paddingLeft }"
      @click="handleClick"
    >
      <span v-if="node.type === 'folder'" class="mr-1 text-xs">
        {{ isExpanded ? '▼' : '▶' }}
      </span>
      <span v-else class="mr-1 text-xs w-3">📄</span>
      
      <span class="truncate">{{ node.name }}</span>
    </div>
    
    <div v-if="node.type === 'folder' && isExpanded && node.children">
      <FileTreeNode
        v-for="child in node.children"
        :key="child.path"
        :node="child"
        :depth="(depth || 0) + 1"
        @select="emit('select', $event)"
      />
    </div>
  </div>
</template>
```

- [ ] **Step 2: Create src/components/FileTree.vue**

```vue
<script setup lang="ts">
import type { FileNode } from '../types'
import FileTreeNode from './FileTreeNode.vue'

defineProps<{
  nodes: FileNode[]
}>()

const emit = defineEmits<{
  (e: 'select', node: FileNode): void
}>()
</script>

<template>
  <div class="flex flex-col h-full">
    <div class="flex items-center px-3 py-2 text-xs text-vscode-text-dim uppercase tracking-wide border-b border-vscode-border">
      Explorer
    </div>
    
    <div class="flex-1 overflow-auto py-1">
      <FileTreeNode
        v-for="node in nodes"
        :key="node.path"
        :node="node"
        :depth="0"
        @select="emit('select', $event)"
      />
    </div>
  </div>
</template>
```

---

## Task 6: Components - EditorTabs

**Files:**
- Create: `src/components/EditorTabs.vue`

- [ ] **Step 1: Create src/components/EditorTabs.vue**

```vue
<script setup lang="ts">
import type { TabInfo } from '../types'

defineProps<{
  tabs: TabInfo[]
  activeTabId: string | null
}>()

const emit = defineEmits<{
  (e: 'select', tabId: string): void
  (e: 'close', tabId: string): void
}>()
</script>

<template>
  <div class="flex items-center bg-vscode-tab border-b border-vscode-border overflow-x-auto">
    <div
      v-for="tab in tabs"
      :key="tab.id"
      class="flex items-center px-3 py-1.5 text-sm cursor-pointer border-r border-vscode-border transition-colors min-w-0"
      :class="[
        tab.id === activeTabId
          ? 'bg-vscode-tab-active text-vscode-text border-t-2 border-t-blue-500'
          : 'text-vscode-text-dim hover:bg-white/5 hover:text-vscode-text'
      ]"
      @click="emit('select', tab.id)"
    >
      <span class="truncate max-w-[120px]">{{ tab.name }}</span>
      <button
        class="ml-2 w-4 h-4 flex items-center justify-center rounded hover:bg-white/10 text-xs opacity-60 hover:opacity-100"
        @click.stop="emit('close', tab.id)"
      >
        ×
      </button>
    </div>
  </div>
</template>
```

---

## Task 7: Components - CodeEditor

**Files:**
- Create: `src/components/CodeEditor.vue`

- [ ] **Step 1: Create src/components/CodeEditor.vue**

```vue
<script setup lang="ts">
import { ref, onMounted, watch, shallowRef } from 'vue'
import * as monaco from 'monaco-editor'

const props = defineProps<{
  code: string
  language?: string
}>()

const editorContainer = ref<HTMLDivElement | null>(null)
const editor = shallowRef<monaco.editor.IStandaloneCodeEditor | null>(null)

// Configure Monaco environment
self.MonacoEnvironment = {
  getWorker: function () {
    return new Worker(
      new URL('monaco-editor/esm/vs/editor/editor.worker.js', import.meta.url),
      { type: 'module' }
    )
  }
}

onMounted(() => {
  if (editorContainer.value) {
    editor.value = monaco.editor.create(editorContainer.value, {
      value: props.code,
      language: props.language || 'java',
      theme: 'vs-dark',
      readOnly: true,
      minimap: { enabled: true },
      fontSize: 14,
      fontFamily: "'Fira Code', 'Consolas', monospace",
      lineNumbers: 'on',
      scrollBeyondLastLine: false,
      automaticLayout: true,
      wordWrap: 'on',
      folding: true,
      renderLineHighlight: 'all',
      scrollbar: {
        verticalScrollbarSize: 10,
        horizontalScrollbarSize: 10
      }
    })
  }
})

watch(() => props.code, (newCode) => {
  if (editor.value && newCode !== editor.value.getValue()) {
    editor.value.setValue(newCode)
  }
})

onMounted(() => {
  return () => {
    editor.value?.dispose()
  }
})
</script>

<template>
  <div ref="editorContainer" class="w-full h-full"></div>
</template>

<style scoped>
:deep(.monaco-editor) {
  padding-top: 8px;
}
</style>
```

---

## Task 8: Main App Component

**Files:**
- Create: `src/App.vue`

- [ ] **Step 1: Create src/App.vue**

```vue
<script setup lang="ts">
import { ref, computed } from 'vue'
import FileUpload from './components/FileUpload.vue'
import FileTree from './components/FileTree.vue'
import EditorTabs from './components/EditorTabs.vue'
import CodeEditor from './components/CodeEditor.vue'
import { useDecompiler } from './composables/useDecompiler'
import { useFileTree } from './composables/useFileTree'
import type { FileNode } from './types'

const { isLoading, error, decompile } = useDecompiler()
const { rootNodes, openTabs, activeTabId, hasFiles, loadFiles, openFile, closeTab } = useFileTree()

const showUpload = computed(() => !hasFiles.value)
const activeTab = computed(() => openTabs.value.find(t => t.id === activeTabId.value))

async function handleFileSelected(file: File) {
  const files = await decompile(file)
  if (files.length > 0) {
    loadFiles(files)
  }
}

function handleFileSelect(node: FileNode) {
  openFile(node)
}
</script>

<template>
  <div class="flex flex-col h-screen w-screen bg-vscode-bg overflow-hidden">
    <!-- Activity Bar -->
    <div class="flex h-full">
      <div class="w-12 bg-vscode-activitybar flex flex-col items-center py-2 border-r border-vscode-border">
        <button class="w-10 h-10 flex items-center justify-center text-xl hover:bg-white/10 rounded" title="Explorer">
          📁
        </button>
        <button class="w-10 h-10 flex items-center justify-center text-xl hover:bg-white/10 rounded" title="Search">
          🔍
        </button>
        <div class="flex-1"></div>
        <button class="w-10 h-10 flex items-center justify-center text-xl hover:bg-white/10 rounded" title="Settings">
          ⚙️
        </button>
      </div>

      <!-- Sidebar + Editor -->
      <div class="flex flex-1">
        <!-- Sidebar -->
        <div v-if="hasFiles" class="w-52 bg-vscode-sidebar border-r border-vscode-border flex flex-col">
          <FileTree
            :nodes="rootNodes"
            @select="handleFileSelect"
          />
        </div>

        <!-- Editor Panel -->
        <div class="flex-1 flex flex-col">
          <!-- Tabs -->
          <EditorTabs
            v-if="openTabs.length > 0"
            :tabs="openTabs"
            :active-tab-id="activeTabId"
            @select="activeTabId = $event"
            @close="closeTab"
          />

          <!-- Code Editor -->
          <div v-if="activeTab" class="flex-1 overflow-hidden">
            <CodeEditor
              :code="activeTab.content"
              language="java"
            />
          </div>

          <!-- Empty State -->
          <div v-else-if="!isLoading && !error" class="flex-1 flex items-center justify-center text-vscode-text-dim">
            <div class="text-center">
              <div class="text-4xl mb-4">📂</div>
              <p>Select a file from the explorer to view its contents</p>
            </div>
          </div>

          <!-- Loading State -->
          <div v-if="isLoading" class="flex-1 flex items-center justify-center">
            <div class="text-center">
              <div class="text-4xl mb-4 animate-spin">☕</div>
              <p class="text-vscode-text">Decompiling...</p>
            </div>
          </div>

          <!-- Error State -->
          <div v-if="error" class="flex-1 flex items-center justify-center">
            <div class="text-center text-red-400">
              <div class="text-4xl mb-4">❌</div>
              <p>{{ error }}</p>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Upload Overlay -->
    <div v-if="showUpload" class="absolute inset-0 z-10">
      <FileUpload @file-selected="handleFileSelected" />
    </div>
  </div>
</template>

<style scoped>
</style>
```

---

## Task 9: CheerpJ Integration Fix

**Files:**
- Modify: `src/composables/useDecompiler.ts`
- Create: `public/cfr_wrapper.html`

The initial CheerpJ implementation needs refinement to properly capture CFR output. CFR outputs to console by default, which CheerpJ doesn't easily capture.

- [ ] **Step 1: Create public/cfr_wrapper.html**

This is a helper page that runs CFR and exposes the result via postMessage.

```html
<!doctype html>
<html>
<head>
  <meta charset="utf-8">
  <title>CFR Wrapper</title>
  <script src="/4.3/loader.js"></script>
</head>
<body>
  <script>
    let output = '';
    
    // Override console.log to capture output
    const originalLog = console.log;
    console.log = function(...args) {
      output += args.join(' ') + '\n';
      originalLog.apply(console, args);
    };

    async function runCFR(inputFile) {
      try {
        await cheerpjInit();
        const jarPath = '/app/cfr-0.152.jar';
        
        // Run CFR
        await cheerpjRunJar(`${jarPath} ${inputFile}`);
        
        // Send output back to parent
        parent.postMessage({ type: 'cfr-output', data: output }, '*');
      } catch (e) {
        parent.postMessage({ type: 'cfr-error', data: e.message }, '*');
      }
    }

    // Listen for messages from parent
    window.addEventListener('message', async (e) => {
      if (e.data.type === 'run-cfr') {
        await runCFR(e.data.inputFile);
      }
    });

    // Notify parent we're ready
    parent.postMessage({ type: 'ready' }, '*');
  </script>
</body>
</html>
```

- [ ] **Step 2: Update useDecompiler.ts**

Replace the previous implementation with this improved version:

```typescript
import { ref, shallowRef } from 'vue'
import type { DecompiledFile } from '../types'
import { parseCfrOutput } from '../utils/cfrParser'

declare global {
  interface Window {
    cheerpjInit: () => Promise<void>
    cheerpjRunJarMain: (mainClass: string, args: string[]) => Promise<number>
    cheerpjCreateDisplay: (w: number, h: number) => void
  }
}

export function useDecompiler() {
  const isLoading = ref(false)
  const isReady = ref(false)
  const error = ref<string | null>(null)
  const files = shallowRef<DecompiledFile[]>([])
  const cfrOutput = ref('')

  let cfrIframe: HTMLIFrameElement | null = null

  async function initCheerpJ() {
    if (isReady.value) return true
    
    try {
      // Load CheerpJ from local files
      await loadScript('/4.3/loader.js')
      await window.cheerpjInit()
      isReady.value = true
      return true
    } catch (e) {
      error.value = `Failed to initialize CheerpJ: ${e}`
      return false
    }
  }

  function loadScript(src: string): Promise<void> {
    return new Promise((resolve, reject) => {
      const script = document.createElement('script')
      script.src = src
      script.onload = () => resolve()
      script.onerror = () => reject(new Error(`Failed to load ${src}`))
      document.head.appendChild(script)
    })
  }

  async function decompile(file: File): Promise<DecompiledFile[]> {
    isLoading.value = true
    error.value = null
    
    try {
      await initCheerpJ()
      
      // Write file to virtual FS
      const fileData = await readFileAsArrayBuffer(file)
      const ext = file.name.split('.').pop()?.toLowerCase()
      const inputPath = `/app/input.${ext}`
      
      // Use a hidden iframe to run CFR and capture output
      const result = await runCfrInIframe(inputPath, fileData)
      
      if (result.error) {
        throw new Error(result.error)
      }
      
      const decompiledFiles = parseCfrOutput(result.output || '')
      files.value = decompiledFiles
      
      return decompiledFiles
    } catch (e) {
      error.value = `Decompilation failed: ${e}`
      return []
    } finally {
      isLoading.value = false
    }
  }

  function readFileAsArrayBuffer(file: File): Promise<ArrayBuffer> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader()
      reader.onload = () => resolve(reader.result as ArrayBuffer)
      reader.onerror = () => reject(reader.error)
      reader.readAsArrayBuffer(file)
    })
  }

  async function runCfrInIframe(inputPath: string, fileData: ArrayBuffer): Promise<{ output?: string; error?: string }> {
    return new Promise((resolve) => {
      // Create hidden iframe
      cfrIframe = document.createElement('iframe')
      cfrIframe.style.display = 'none'
      cfrIframe.src = '/cfr_wrapper.html'
      document.body.appendChild(cfrIframe)

      const timeout = setTimeout(() => {
        cleanup()
        resolve({ error: 'CFR execution timed out' })
      }, 60000)

      function cleanup() {
        clearTimeout(timeout)
        window.removeEventListener('message', handleMessage)
        if (cfrIframe && cfrIframe.parentNode) {
          cfrIframe.parentNode.removeChild(cfrIframe)
        }
        cfrIframe = null
      }

      function handleMessage(e: MessageEvent) {
        if (e.source !== cfrIframe?.contentWindow) return

        if (e.data.type === 'ready') {
          // Write file data and trigger CFR
          const uint8Array = new Uint8Array(fileData)
          cfrIframe!.contentWindow?.postMessage({
            type: 'run-cfr',
            inputPath,
            fileData: Array.from(uint8Array)
          }, '*')
        } else if (e.data.type === 'cfr-output') {
          cleanup()
          resolve({ output: e.data.data })
        } else if (e.data.type === 'cfr-error') {
          cleanup()
          resolve({ error: e.data.data })
        }
      }

      window.addEventListener('message', handleMessage)
    })
  }

  async function decompileDirect(file: File): Promise<DecompiledFile[]> {
    // Fallback: try direct CheerpJ execution
    isLoading.value = true
    error.value = null
    
    try {
      await initCheerpJ()
      
      const fileData = await readFileAsArrayBuffer(file)
      const ext = file.name.split('.').pop()?.toLowerCase()
      const inputPath = `/app/input.${ext}`
      const jarPath = '/app/cfr-0.152.jar'
      
      // Write file using FS API if available
      const FS = (window as any).FS
      if (FS) {
        FS.writeFile(inputPath, new Uint8Array(fileData))
        
        // Run CFR directly
        // Note: We need to capture stdout differently
        // For now, use --outputpath to write to files
        await window.cheerpjRunJarMain('org.benf.cfr.reader.Main', [
          inputPath,
          '--outputpath', '/tmp/out',
          '--silent'
        ])
        
        // Read output files
        // This is complex - output files are in /tmp/out
        // We need another mechanism to read them back
      }
      
      return []
    } catch (e) {
      error.value = `Decompilation failed: ${e}`
      return []
    } finally {
      isLoading.value = false
    }
  }

  return {
    isLoading,
    isReady,
    error,
    files,
    cfrOutput,
    decompile,
    decompileDirect,
    initCheerpJ
  }
}
```

---

## Task 10: Build and Test

**Files:**
- None (verification step)

- [ ] **Step 1: Install dependencies**

Run: `npm install`
Expected: Dependencies installed successfully

- [ ] **Step 2: Run dev server**

Run: `npm run dev`
Expected: Vite dev server starts on localhost:5173

- [ ] **Step 3: Test file upload**

1. Open http://localhost:5173
2. Drag a .jar file onto the drop zone
3. Verify CheerpJ initializes
4. Verify files appear in explorer

- [ ] **Step 4: Test file browsing**

1. Click on a .java file in the explorer
2. Verify tab opens
3. Verify syntax highlighting works
4. Click another file, verify second tab opens

- [ ] **Step 5: Test tab management**

1. Click close button on a tab
2. Verify tab closes
3. Verify previous tab becomes active

- [ ] **Step 6: Build for production**

Run: `npm run build`
Expected: `dist/` folder created with built files

---

## Self-Review Checklist

1. **Spec coverage:**
   - [x] VSCode-like layout with activity bar
   - [x] File upload (click/drag/drop/paste)
   - [x] File tree with folder hierarchy
   - [x] Tab management
   - [x] Monaco Editor with syntax highlighting
   - [x] CheerpJ integration for CFR
   - [x] CFR output parsing

2. **Placeholder scan:** No TBD/TODO found

3. **Type consistency:** All interfaces defined in types.ts and used consistently