import { app, shell, BrowserWindow, ipcMain, dialog, Menu } from 'electron'
import { join } from 'path'
import { readFileSync, writeFileSync } from 'fs'
import { is } from '@electron-toolkit/utils'

let mainWindow: BrowserWindow | null = null

function createWindow(): void {
  mainWindow = new BrowserWindow({
    width: 1400,
    height: 900,
    minWidth: 900,
    minHeight: 600,
    show: false,
    autoHideMenuBar: false,
    titleBarStyle: process.platform === 'darwin' ? 'hiddenInset' : 'default',
    webPreferences: {
      preload: join(__dirname, '../preload/index.js'),
      sandbox: false,
      contextIsolation: true,
      nodeIntegration: false
    }
  })

  mainWindow.on('ready-to-show', () => {
    mainWindow?.show()
  })

  mainWindow.webContents.setWindowOpenHandler((details) => {
    shell.openExternal(details.url)
    return { action: 'deny' }
  })

  if (is.dev && process.env['ELECTRON_RENDERER_URL']) {
    mainWindow.loadURL(process.env['ELECTRON_RENDERER_URL'])
  } else {
    mainWindow.loadFile(join(__dirname, '../renderer/index.html'))
  }

  buildMenu()
}

function buildMenu(): void {
  const template: Electron.MenuItemConstructorOptions[] = [
    {
      label: 'File',
      submenu: [
        {
          label: 'Open STIG File(s)…',
          accelerator: 'CmdOrCtrl+O',
          click: () => mainWindow?.webContents.send('menu-open-stig')
        },
        {
          label: 'Open Checklist (CKL)…',
          accelerator: 'CmdOrCtrl+Shift+O',
          click: () => mainWindow?.webContents.send('menu-open-ckl')
        },
        {
          label: 'Open Checklist (CKLB)…',
          accelerator: 'CmdOrCtrl+Alt+O',
          click: () => mainWindow?.webContents.send('menu-open-cklb')
        },
        { type: 'separator' },
        {
          label: 'Save as CKL…',
          accelerator: 'CmdOrCtrl+S',
          click: () => mainWindow?.webContents.send('menu-save-ckl')
        },
        {
          label: 'Save as CKLB…',
          accelerator: 'CmdOrCtrl+Shift+S',
          click: () => mainWindow?.webContents.send('menu-save-cklb')
        },
        { type: 'separator' },
        { role: 'quit' }
      ]
    },
    {
      label: 'View',
      submenu: [
        { role: 'reload' },
        { role: 'forceReload' },
        { type: 'separator' },
        { role: 'resetZoom' },
        { role: 'zoomIn' },
        { role: 'zoomOut' },
        { type: 'separator' },
        { role: 'togglefullscreen' },
        ...(is.dev ? [{ role: 'toggleDevTools' as const }] : [])
      ]
    },
    {
      label: 'Help',
      submenu: [
        {
          label: 'About STIG Viewer',
          click: () => {
            dialog.showMessageBox(mainWindow!, {
              type: 'info',
              title: 'About STIG Viewer',
              message: 'STIG Viewer',
              detail:
                'Open-source cross-platform STIG Viewer\nVersion 1.0.0\n\nSupports XCCDF/STIG XML files and CKL checklists compatible with DISA STIG Viewer.'
            })
          }
        }
      ]
    }
  ]

  if (process.platform === 'darwin') {
    template.unshift({
      label: app.name,
      submenu: [
        { role: 'about' },
        { type: 'separator' },
        { role: 'services' },
        { type: 'separator' },
        { role: 'hide' },
        { role: 'hideOthers' },
        { role: 'unhide' },
        { type: 'separator' },
        { role: 'quit' }
      ]
    })
  }

  Menu.setApplicationMenu(Menu.buildFromTemplate(template))
}

// IPC: Open STIG (XCCDF XML or ZIP)
ipcMain.handle('dialog:openStig', async () => {
  const result = await dialog.showOpenDialog(mainWindow!, {
    title: 'Open STIG File(s)',
    filters: [
      { name: 'STIG Files', extensions: ['zip', 'xml'] },
      { name: 'ZIP Archives', extensions: ['zip'] },
      { name: 'XCCDF XML', extensions: ['xml'] },
      { name: 'All Files', extensions: ['*'] }
    ],
    properties: ['openFile', 'multiSelections']
  })
  if (result.canceled || result.filePaths.length === 0) return null
  return result.filePaths.map((p) => ({
    path: p,
    data: readFileSync(p)
  }))
})

// IPC: Open CKL checklist
ipcMain.handle('dialog:openCkl', async () => {
  const result = await dialog.showOpenDialog(mainWindow!, {
    title: 'Open Checklist (CKL)',
    filters: [
      { name: 'CKL Files', extensions: ['ckl', 'xml'] },
      { name: 'All Files', extensions: ['*'] }
    ],
    properties: ['openFile']
  })
  if (result.canceled || result.filePaths.length === 0) return null
  const p = result.filePaths[0]
  return { path: p, data: readFileSync(p, 'utf-8') }
})

// IPC: Open CKLB checklist
ipcMain.handle('dialog:openCklb', async () => {
  const result = await dialog.showOpenDialog(mainWindow!, {
    title: 'Open Checklist (CKLB)',
    filters: [
      { name: 'CKLB Files', extensions: ['cklb'] },
      { name: 'All Files', extensions: ['*'] }
    ],
    properties: ['openFile']
  })
  if (result.canceled || result.filePaths.length === 0) return null
  const p = result.filePaths[0]
  return { path: p, data: readFileSync(p, 'utf-8') }
})

// IPC: Save CKL checklist
ipcMain.handle('dialog:saveCkl', async (_event, { defaultName, content }: { defaultName: string; content: string }) => {
  const result = await dialog.showSaveDialog(mainWindow!, {
    title: 'Save Checklist (CKL)',
    defaultPath: defaultName,
    filters: [
      { name: 'CKL Files', extensions: ['ckl'] },
      { name: 'All Files', extensions: ['*'] }
    ]
  })
  if (result.canceled || !result.filePath) return false
  writeFileSync(result.filePath, content, 'utf-8')
  return true
})

// IPC: Save CKLB checklist
ipcMain.handle('dialog:saveCklb', async (_event, { defaultName, content }: { defaultName: string; content: string }) => {
  const result = await dialog.showSaveDialog(mainWindow!, {
    title: 'Save Checklist (CKLB)',
    defaultPath: defaultName,
    filters: [
      { name: 'CKLB Files', extensions: ['cklb'] },
      { name: 'All Files', extensions: ['*'] }
    ]
  })
  if (result.canceled || !result.filePath) return false
  writeFileSync(result.filePath, content, 'utf-8')
  return true
})

// IPC: Read raw file bytes (for ZIP handling in renderer)
ipcMain.handle('file:readBytes', async (_event, filePath: string) => {
  return readFileSync(filePath)
})

app.whenReady().then(() => {
  createWindow()
  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow()
  })
})

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit()
})
