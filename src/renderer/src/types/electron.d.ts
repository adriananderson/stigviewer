declare global {
  interface Window {
    electronAPI: {
      openStigFiles(): Promise<Array<{ path: string; data: Buffer }> | null>
      openCklFile(): Promise<{ path: string; data: string } | null>
      saveCklFile(defaultName: string, content: string): Promise<boolean>
      readFileBytes(path: string): Promise<Buffer>
      onMenuOpenStig(callback: () => void): () => void
      onMenuOpenCkl(callback: () => void): () => void
      onMenuSaveCkl(callback: () => void): () => void
    }
  }
}

export {}
