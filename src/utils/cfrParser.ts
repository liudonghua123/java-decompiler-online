import { DecompiledFile, FileNode } from '../types'

/**
 * Parse CFR decompiler output into structured DecompiledFile objects.
 * CFR outputs multiple classes in a single output separated by a header comment.
 */
export function parseCfrOutput(output: string): DecompiledFile[] {
  if (!output || !output.trim()) {
    return []
  }

  const files: DecompiledFile[] = []

  // CFR output format:
  // /*
  //  * Decompiled with CFR 0.153.
  //  */
  // [optional package line]
  // [optional imports]
  // public class/interface/enum ClassName { ... }
  //
  // /*
  //  * Decompiled with CFR 0.153.
  //  */
  // [next class...]

  // Split by the CFR header pattern: /* ... Decompiled with CFR ... */
  // This regex matches the complete comment block
  const headerRegex = /\/\*[\s\S]*?\*\/\s*/g
  const parts = output.split(headerRegex).filter(p => p.trim())

  for (const part of parts) {
    const trimmed = part.trim()
    if (!trimmed) continue

    // Skip if this looks like just a header fragment or empty
    if (trimmed.startsWith('*') || trimmed.startsWith('/') || !trimmed.includes('class') && !trimmed.includes('interface') && !trimmed.includes('enum')) {
      continue
    }

    // Extract package name from the content
    const packageMatch = trimmed.match(/package\s+([\w.]+);/)
    const explicitPackageName = packageMatch ? packageMatch[1] : ''

    // Extract class/interface/enum name
    // Handle both simple names (ClassName) and fully qualified names (com.foo.ClassName)
    // Match annotations, modifiers, then the keyword and name (which may include dots for FQN)
    const classMatch = trimmed.match(/(?:@[^\s(]+\s*(?:\([^)]*\))?\s*)*(?:public\s+)?(?:class|interface|enum)\s+([\w.]+)/)
    const className = classMatch ? classMatch[1] : null

    if (!className) {
      continue
    }

    // For fully qualified class names (e.g., com.foo.MyClass), extract the simple class name
    const simpleClassName = className.includes('.') ? className.split('.').pop()! : className

    // Determine path components
    let packageNameForPath = explicitPackageName
    let simplePathName = simpleClassName

    if (!packageNameForPath && className.includes('.')) {
      // No explicit package, use all but last part of FQN as package path
      const fqnParts = className.split('.')
      simplePathName = fqnParts.pop()!
      packageNameForPath = fqnParts.join('.')
    }

    // Build full path
    const finalPackagePath = packageNameForPath.replace(/\./g, '/')
    const path = finalPackagePath ? `${finalPackagePath}/${simplePathName}.java` : `${simplePathName}.java`

    files.push({
      path,
      packageName: explicitPackageName,
      className,
      content: trimmed
    })
  }

  return files
}

/**
 * Alternative parsing method - parse by finding class declarations directly
 */
export function parseCfrOutputByClass(output: string): DecompiledFile[] {
  if (!output || !output.trim()) {
    return []
  }

  const files: DecompiledFile[] = []

  // Find all class/interface/enum declarations
  const classRegex = /(?:@[^\s(]+\s*(?:\([^)]*\))?\s*)*(?:public\s+)?(?:class|interface|enum)\s+(\w+)/g
  const headerRegex = /\/\*[\s\S]*?Decompiled with CFR[\s\S]*?\*\//

  let match
  let lastIndex = 0
  const matches: { className: string; start: number; end: number }[] = []

  // Find all class declarations
  while ((match = classRegex.exec(output)) !== null) {
    matches.push({
      className: match[1],
      start: match.index,
      end: match.index + match[0].length
    })
  }

  // For each class, find the preceding header and extract content
  for (let i = 0; i < matches.length; i++) {
    const current = matches[i]
    const nextStart = i + 1 < matches.length ? matches[i + 1].start : output.length

    // Find the header before this class
    const beforeClass = output.substring(0, current.start)
    const headerMatch = beforeClass.match(headerRegex)

    // Find the package declaration before this class
    const packageMatch = beforeClass.match(/package\s+([\w.]+);/)
    const packageName = packageMatch ? packageMatch[1] : ''
    const packagePath = packageName.replace(/\./g, '/')

    // Extract the class content
    const contentStart = current.start
    const contentEnd = nextStart
    const content = output.substring(contentStart, contentEnd).trim()

    if (content && current.className) {
      const path = packagePath ? `${packagePath}/${current.className}.java` : `${current.className}.java`

      files.push({
        path,
        packageName,
        className: current.className,
        content
      })
    }
  }

  return files
}

/**
 * Build a nested file tree from a flat list of decompiled files.
 */
export function buildFileTree(files: DecompiledFile[]): FileNode[] {
  const root: FileNode[] = []

  for (const file of files) {
    const parts = file.path.split('/')

    // Navigate or create path
    let currentLevel = root

    for (let i = 0; i < parts.length; i++) {
      const part = parts[i]
      const isLast = i === parts.length - 1
      const isFile = isLast && part.endsWith('.java')

      // Find existing node at current level
      let node = currentLevel.find(n => n.name === part)

      if (!node) {
        // Create new node
        node = {
          name: part,
          path: parts.slice(0, i + 1).join('/'),
          type: isFile ? 'file' : 'folder',
          children: isFile ? undefined : [],
          content: isFile ? file.content : undefined
        }
        currentLevel.push(node)
      } else if (isFile && !node.content) {
        // Update file content if needed
        node.content = file.content
      }

      // Navigate to next level
      if (!isLast) {
        currentLevel = node.children!
      }
    }
  }

  // Sort tree recursively: folders before files, then alphabetical
  function sortNodes(nodes: FileNode[]): FileNode[] {
    return nodes
      .sort((a, b) => {
        if (a.type !== b.type) {
          return a.type === 'folder' ? -1 : 1
        }
        return a.name.localeCompare(b.name)
      })
      .map(node => {
        if (node.children) {
          node.children = sortNodes(node.children)
        }
        return node
      })
  }

  return sortNodes(root)
}