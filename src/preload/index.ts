import { contextBridge, ipcRenderer, IpcRendererEvent } from 'electron'

export type FileWithData = {
  path: string
  data: Buffer
}

export type CklFile = {
  path: string
  data: string
}

const api = {
  openStigFiles: (): Promise<FileWithData[] | null> => ipcRenderer.invoke('dialog:openStig'),
  openCklFile: (): Promise<CklFile | null> => ipcRenderer.invoke('dialog:openCkl'),
  openCklbFile: (): Promise<CklFile | null> => ipcRenderer.invoke('dialog:openCklb'),
  saveCklFile: (defaultName: string, content: string): Promise<boolean> =>
    ipcRenderer.invoke('dialog:saveCkl', { defaultName, content }),
  saveCklbFile: (defaultName: string, content: string): Promise<boolean> =>
    ipcRenderer.invoke('dialog:saveCklb', { defaultName, content }),
  readFileBytes: (path: string): Promise<Buffer> => ipcRenderer.invoke('file:readBytes', path),
  onMenuOpenStig: (callback: () => void) => {
    const handler = (_event: IpcRendererEvent) => callback()
    ipcRenderer.on('menu-open-stig', handler)
    return () => ipcRenderer.removeListener('menu-open-stig', handler)
  },
  onMenuOpenCkl: (callback: () => void) => {
    const handler = (_event: IpcRendererEvent) => callback()
    ipcRenderer.on('menu-open-ckl', handler)
    return () => ipcRenderer.removeListener('menu-open-ckl', handler)
  },
  onMenuOpenCklb: (callback: () => void) => {
    const handler = (_event: IpcRendererEvent) => callback()
    ipcRenderer.on('menu-open-cklb', handler)
    return () => ipcRenderer.removeListener('menu-open-cklb', handler)
  },
  onMenuSaveCkl: (callback: () => void) => {
    const handler = (_event: IpcRendererEvent) => callback()
    ipcRenderer.on('menu-save-ckl', handler)
    return () => ipcRenderer.removeListener('menu-save-ckl', handler)
  },
  onMenuSaveCklb: (callback: () => void) => {
    const handler = (_event: IpcRendererEvent) => callback()
    ipcRenderer.on('menu-save-cklb', handler)
    return () => ipcRenderer.removeListener('menu-save-cklb', handler)
  }
}

contextBridge.exposeInMainWorld('electronAPI', api)

export type ElectronAPI = typeof api
