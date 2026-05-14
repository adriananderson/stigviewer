// Web adapter for browser-based file handling
// This replaces Electron IPC calls with browser APIs

export interface FileData {
  path: string
  data: ArrayBuffer | string
}

export const webAPI = {
  // Open STIG files (XML/ZIP)
  openStigFiles: async (): Promise<FileData[] | null> => {
    const input = document.createElement('input')
    input.type = 'file'
    input.multiple = true
    input.accept = '.xml,.zip'

    return new Promise((resolve) => {
      input.onchange = async () => {
        if (!input.files || input.files.length === 0) {
          resolve(null)
          return
        }

        const files: FileData[] = []
        for (const file of Array.from(input.files)) {
          const data = await file.arrayBuffer()
          files.push({ path: file.name, data })
        }
        resolve(files)
      }
      input.oncancel = () => resolve(null)
      input.click()
    })
  },

  // Open CKL file
  openCklFile: async (): Promise<{ path: string; data: string } | null> => {
    const input = document.createElement('input')
    input.type = 'file'
    input.accept = '.ckl,.xml'

    return new Promise((resolve) => {
      input.onchange = async () => {
        if (!input.files || input.files.length === 0) {
          resolve(null)
          return
        }

        const file = input.files[0]
        const data = await file.text()
        resolve({ path: file.name, data })
      }
      input.oncancel = () => resolve(null)
      input.click()
    })
  },

  // Open CKLB file
  openCklbFile: async (): Promise<{ path: string; data: string } | null> => {
    const input = document.createElement('input')
    input.type = 'file'
    input.accept = '.cklb'

    return new Promise((resolve) => {
      input.onchange = async () => {
        if (!input.files || input.files.length === 0) {
          resolve(null)
          return
        }

        const file = input.files[0]
        const data = await file.text()
        resolve({ path: file.name, data })
      }
      input.oncancel = () => resolve(null)
      input.click()
    })
  },

  // Save CKL file
  saveCklFile: async (defaultName: string, content: string): Promise<boolean> => {
    try {
      const blob = new Blob([content], { type: 'application/xml' })
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = defaultName
      a.click()
      URL.revokeObjectURL(url)
      return true
    } catch {
      return false
    }
  },

  // Save CKLB file
  saveCklbFile: async (defaultName: string, content: string): Promise<boolean> => {
    try {
      const blob = new Blob([content], { type: 'application/json' })
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = defaultName
      a.click()
      URL.revokeObjectURL(url)
      return true
    } catch {
      return false
    }
  },

  // Menu event handlers (no-op in web mode)
  onMenuOpenStig: (_callback: () => void) => () => {},
  onMenuOpenCkl: (_callback: () => void) => () => {},
  onMenuOpenCklb: (_callback: () => void) => () => {},
  onMenuSaveCkl: (_callback: () => void) => () => {},
  onMenuSaveCklb: (_callback: () => void) => () => {},

  // File bytes reader (not used in web mode)
  readFileBytes: async (_path: string): Promise<never> => {
    throw new Error('readFileBytes not supported in web mode')
  }
}

// Detect if running in Electron or browser
export const isElectron = typeof window !== 'undefined' &&
  window.electronAPI !== undefined

// Export the appropriate API
export const platformAPI = isElectron ? window.electronAPI : webAPI
