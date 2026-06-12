import { ref, shallowRef } from 'vue'
import type { DecompiledFile } from '../types'
import { parseCfrOutput, parseCfrOutputByClass } from '../utils/cfrParser'

// Extend Window interface for CheerpJ
declare global {
  interface Window {
    cheerpjInit: () => Promise<void>
    cheerpjRunJar: (args: string) => Promise<number>
    cheerpjCreateDisplay: (w: number, h: number) => void
    cjFileBlob: (path: string) => Promise<Blob>
  }
}

interface UseDecompilerReturn {
  isLoading: typeof isLoading
  isReady: typeof isReady
  error: typeof error
  files: typeof files
  initCheerpJ: () => Promise<void>
  decompile: (file: File) => Promise<DecompiledFile[]>
}

const isLoading = ref(false)
const isReady = ref(false)
const error = shallowRef<Error | null>(null)
const files = shallowRef<DecompiledFile[]>([])

export function useDecompiler(): UseDecompilerReturn {
  /**
   * Initialize CheerpJ by loading the loader script and calling cheerpjInit.
   */
  async function initCheerpJ(): Promise<void> {
    if (isReady.value || isLoading.value) return

    isLoading.value = true
    error.value = null

    try {
      // Load CheerpJ loader if not already loaded
      if (!document.querySelector('script[src*="loader.js"]')) {
        await new Promise<void>((resolve, reject) => {
          const script = document.createElement('script')
          script.src = './4.3/loader.js'
          script.onload = () => resolve()
          script.onerror = () => reject(new Error('Failed to load CheerpJ loader'))
          document.head.appendChild(script)
        })
      }

      // Initialize CheerpJ
      await window.cheerpjInit()
      isReady.value = true
    } catch (e) {
      error.value = e instanceof Error ? e : new Error(String(e))
      throw error.value
    } finally {
      isLoading.value = false
    }
  }

  /**
   * Run CFR in a hidden iframe and capture output via postMessage.
   */
  async function runCfrInIframe(
    inputData: Uint8Array,
    inputFileName: string,
    outputFileName: string
  ): Promise<string> {
    return new Promise((resolve, reject) => {
      const iframe = document.createElement('iframe')
      iframe.style.display = 'none'
      iframe.style.width = '0'
      iframe.style.height = '0'
      iframe.style.border = 'none'
      iframe.style.visibility = 'hidden'
      iframe.id = 'cfr-wrapper-iframe'

      let resolved = false

      const handleMessage = (e: MessageEvent) => {
        if (e.source !== iframe.contentWindow) return

        switch (e.data.type) {
          case 'ready':
            // Iframe is ready, send input data (baseUrl is calculated inside iframe from its location)
            iframe.contentWindow?.postMessage(
              {
                type: 'run-cfr',
                inputData,
                inputFileName,
                outputFileName
              },
              '*'
            )
            break

          case 'cfr-output':
            if (resolved) return
            resolved = true
            cleanup()
            resolve(e.data.data)
            break

          case 'cfr-error':
            if (resolved) return
            resolved = true
            cleanup()
            reject(new Error(e.data.data))
            break
        }
      }

      const cleanup = () => {
        window.removeEventListener('message', handleMessage)
        if (document.getElementById('cfr-wrapper-iframe')) {
          document.body.removeChild(iframe)
        }
      }

      window.addEventListener('message', handleMessage)

      // Handle timeout
      const timeoutId = setTimeout(() => {
        if (!resolved) {
          resolved = true
          cleanup()
          reject(new Error('CFR decompilation timed out'))
        }
      }, 120000) // 2 minute timeout

      iframe.onload = () => {
        clearTimeout(timeoutId)
      }

      iframe.src = `./cfr_wrapper.html`
      document.body.appendChild(iframe)
    })
  }

  /**
   * Decompile a JAR or class file using CFR via CheerpJ iframe.
   */
  async function decompile(file: File): Promise<DecompiledFile[]> {
    error.value = null
    isLoading.value = true

    try {
      // Ensure CheerpJ is ready
      if (!isReady.value) {
        await initCheerpJ()
      }

      // Read the input file
      const arrayBuffer = await file.arrayBuffer()
      const inputData = new Uint8Array(arrayBuffer)

      // Generate file names
      const inputFileName = file.name
      const timestamp = Date.now()
      const outputFileName = `output_${timestamp}.txt`

      // Run CFR in iframe with CheerpJ
      const output = await runCfrInIframe(inputData, inputFileName, outputFileName)

      // Try primary parsing method first
      let decompiledFiles = parseCfrOutput(output)

      // If no files found, try alternative parsing
      if (decompiledFiles.length === 0) {
        decompiledFiles = parseCfrOutputByClass(output)
      }

      files.value = decompiledFiles

      return decompiledFiles
    } catch (e) {
      error.value = e instanceof Error ? e : new Error(String(e))
      throw error.value
    } finally {
      isLoading.value = false
    }
  }

  return {
    isLoading,
    isReady,
    error,
    files,
    initCheerpJ,
    decompile
  }
}