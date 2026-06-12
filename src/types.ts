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
  isSelected?: boolean
}

export interface TabInfo {
  id: string
  name: string
  path: string
  content: string
}

export type Theme = 'dark' | 'light'

export interface AppSettings {
  theme: Theme
  fontSize: number
  wordWrap: boolean
}