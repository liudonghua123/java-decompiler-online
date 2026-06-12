# Java Decompiler Online - Design Spec

## Overview
A web-based Java decompiler that runs entirely in the browser using CheerpJ to execute CFR (Java decompiler). Users can upload .jar/.class files via drag & drop, click, or paste, then browse decompiled source code with syntax highlighting.

## UI Design

### Layout Structure
- **Activity Bar** (48px wide, left side): Icon buttons for file explorer, search, settings
- **Explorer Panel** (200px wide, below activity bar): File tree showing decompiled classes
- **Editor Panel** (remaining space): Tab bar + Monaco editor with syntax highlighting

### Color Theme
VSCode Dark+ theme for consistent dark mode experience.

### Components

#### 1. File Upload Zone (Full Screen)
- Centered drop zone displayed when no files are loaded
- Supports: click to upload, drag & drop, paste from clipboard
- Accepts: .jar, .class files
- Visual feedback: border highlight on drag over

#### 2. File Explorer
- Tree structure matching package hierarchy from JAR
- Folder icons for packages, file icons for .java files
- Click to open file in new tab
- Breadcrumb navigation

#### 3. Editor Area
- Tab bar showing open files with close buttons
- Monaco Editor integration for Java syntax highlighting
- Line numbers, code folding
- Search within file (Ctrl+F)

## Technical Architecture

### Core Stack
- **Framework**: Vue 3 (Composition API)
- **Build Tool**: Vite
- **Styling**: Tailwind CSS
- **Code Editor**: Monaco Editor
- **Java Runtime**: CheerpJ (local files: 4.3/loader.js)
- **Decompiler**: CFR 0.152 (cfr-0.152.jar)

### Data Flow
```
User uploads .jar/.class
       ↓
CheerpJ initializes Java runtime
       ↓
Run CFR via cheerpjRunJar with arguments
       ↓
Capture stdout (decompiled source)
       ↓
Parse output into individual class files
       ↓
Build virtual file tree from packages
       ↓
User clicks file → render in Monaco Editor
```

### CFR Output Parsing
CFR output format:
```
/*
 * Decompiled with CFR 0.152.
 */
package com.example;

public class MyClass {
    // decompiled code
}
```

Parser strategy:
1. Split output by `/*\n * Decompiled with CFR`
2. Extract package name from `package xxx;`
3. Extract class name from `public class Xxx`
4. Reconstruct file path: `{package}/{className}.java`

### Key Components
- `App.vue`: Main layout with activity bar, sidebar, editor
- `FileUpload.vue`: Drop zone with drag/drop/paste handlers
- `FileTree.vue`: Recursive tree component for packages/classes
- `EditorTabs.vue`: Tab bar for open files
- `CodeEditor.vue`: Monaco Editor wrapper
- `DecompilerService.ts`: CheerpJ + CFR integration logic

### File Structure
```
src/
├── components/
│   ├── FileUpload.vue
│   ├── FileTree.vue
│   ├── EditorTabs.vue
│   └── CodeEditor.vue
├── composables/
│   ├── useDecompiler.ts
│   └── useFileTree.ts
├── utils/
│   └── cfrParser.ts
├── App.vue
├── main.ts
└── style.css
```

## Features
1. **Upload**: Click, drag & drop, or paste .jar/.class files
2. **Decompile**: Run CFR in CheerpJ, parse output
3. **Browse**: Navigate decompiled classes in file tree
4. **View**: Open multiple files in tabs
5. **Edit**: View syntax-highlighted Java code with Monaco
6. **Search**: Find text within current file (Ctrl+F)