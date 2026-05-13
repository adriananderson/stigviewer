import { useEffect, useCallback, useState } from 'react'
import { useAppStore } from './store/useAppStore'
import { loadStigFromBuffer } from './lib/zip-handler'
import { parseCkl } from './lib/ckl-parser'
import { parseCklb } from './lib/cklb-parser'
import { generateCkl } from './lib/ckl-generator'
import { generateCklb } from './lib/cklb-generator'
import { Sidebar } from './components/Sidebar'
import { FilterBar } from './components/FilterBar'
import { RuleList } from './components/RuleList'
import { RuleDetail } from './components/RuleDetail'
import { Summary } from './components/Summary'
import { WelcomeScreen } from './components/WelcomeScreen'

export function App(): JSX.Element {
  const { checklists, setLoading, setError, error, addChecklist, loadBenchmarkAsChecklist, activeChecklist, markChecklistSaved } = useAppStore()
  const [showSaveMenu, setShowSaveMenu] = useState(false)

  const handleOpenCklb = useCallback(async () => {
    setError(null)
    try {
      const file = await window.electronAPI.openCklbFile()
      if (!file) return
      setLoading(true)
      const checklist = parseCklb(file.data, file.path)
      addChecklist(checklist)
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err))
    } finally {
      setLoading(false)
    }
  }, [setError, setLoading, addChecklist])

  const handleOpenStig = useCallback(async () => {
    setError(null)
    try {
      const files = await window.electronAPI.openStigFiles()
      if (!files) return
      setLoading(true)
      for (const file of files) {
        const name = file.path.split(/[\\/]/).pop() || file.path
        const buffer = file.data instanceof ArrayBuffer ? file.data : file.data.buffer
        const benchmarks = await loadStigFromBuffer(buffer as ArrayBuffer, name)
        for (const benchmark of benchmarks) {
          loadBenchmarkAsChecklist(benchmark)
        }
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err))
    } finally {
      setLoading(false)
    }
  }, [setError, setLoading, loadBenchmarkAsChecklist])

  const handleOpenCkl = useCallback(async () => {
    setError(null)
    try {
      const file = await window.electronAPI.openCklFile()
      if (!file) return
      setLoading(true)

      let checklist
      if (file.path.toLowerCase().endsWith('.cklb')) {
        checklist = parseCklb(file.data, file.path)
      } else {
        checklist = parseCkl(file.data, file.path)
      }

      addChecklist(checklist)
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err))
    } finally {
      setLoading(false)
    }
  }, [setError, setLoading, addChecklist])

  const handleSaveCkl = useCallback(async () => {
    const cl = activeChecklist()
    if (!cl) return
    setError(null)
    setShowSaveMenu(false)
    try {
      const content = generateCkl(cl)
      const defaultName =
        cl.filePath && cl.filePath.endsWith('.ckl')
          ? cl.filePath.split(/[\\/]/).pop()!
          : `${cl.benchmark.id}_V${cl.benchmark.version}R${cl.benchmark.release}_${cl.asset.hostName || 'checklist'}.ckl`
      const saved = await window.electronAPI.saveCklFile(defaultName, content)
      if (saved) {
        markChecklistSaved(cl.id, defaultName)
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err))
    }
  }, [activeChecklist, setError, markChecklistSaved])

  const handleSaveCklb = useCallback(async () => {
    const cl = activeChecklist()
    if (!cl) return
    setError(null)
    setShowSaveMenu(false)
    try {
      const content = generateCklb(cl)
      const defaultName =
        cl.filePath && cl.filePath.endsWith('.cklb')
          ? cl.filePath.split(/[\\/]/).pop()!
          : `${cl.benchmark.id}_V${cl.benchmark.version}R${cl.benchmark.release}_${cl.asset.hostName || 'checklist'}.cklb`
      const saved = await window.electronAPI.saveCklbFile(defaultName, content)
      if (saved) {
        markChecklistSaved(cl.id, defaultName)
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err))
    }
  }, [activeChecklist, setError, markChecklistSaved])

  // Wire up menu events
  useEffect(() => {
    const unsub1 = window.electronAPI.onMenuOpenStig(handleOpenStig)
    const unsub2 = window.electronAPI.onMenuOpenCkl(handleOpenCkl)
    const unsub3 = window.electronAPI.onMenuOpenCklb(handleOpenCklb)
    const unsub4 = window.electronAPI.onMenuSaveCkl(handleSaveCkl)
    const unsub5 = window.electronAPI.onMenuSaveCklb(handleSaveCklb)
    return () => {
      unsub1()
      unsub2()
      unsub3()
      unsub4()
      unsub5()
    }
  }, [handleOpenStig, handleOpenCkl, handleOpenCklb, handleSaveCkl, handleSaveCklb])

  const hasChecklists = checklists.length > 0
  const currentChecklist = activeChecklist()

  return (
    <div className="h-screen flex flex-col bg-gray-900 text-gray-100 overflow-hidden">
      {/* Error banner */}
      {error && (
        <div className="shrink-0 bg-red-900 border-b border-red-700 px-4 py-2 flex items-center justify-between">
          <span className="text-sm text-red-200">⚠ {error}</span>
          <button
            onClick={() => setError(null)}
            className="text-red-400 hover:text-red-200 text-sm ml-4"
          >
            ✕
          </button>
        </div>
      )}

      <div className="flex-1 flex min-h-0">
        {/* Sidebar */}
        <Sidebar onOpenStig={handleOpenStig} onOpenCkl={handleOpenCkl} onOpenCklb={handleOpenCklb} />

        {/* Main content */}
        <div className="flex-1 flex flex-col min-w-0">
          {!hasChecklists ? (
            <WelcomeScreen onOpenStig={handleOpenStig} onOpenCkl={handleOpenCkl} onOpenCklb={handleOpenCklb} />
          ) : (
            <>
              {/* STIG title bar */}
              {currentChecklist && (
                <div className="shrink-0 flex items-center justify-between px-4 py-2 bg-gray-800 border-b border-gray-700">
                  <div className="min-w-0">
                    <div className="text-sm font-semibold text-gray-100 truncate">
                      {currentChecklist.benchmark.title}
                    </div>
                    <div className="text-xs text-gray-400">
                      Version {currentChecklist.benchmark.version}
                      {currentChecklist.benchmark.release
                        ? `, Release ${currentChecklist.benchmark.release}`
                        : ''}
                      {currentChecklist.benchmark.releaseDate
                        ? ` · ${currentChecklist.benchmark.releaseDate}`
                        : ''}
                    </div>
                  </div>
                  <div className="shrink-0 ml-4 relative">
                    <button
                      onClick={() => setShowSaveMenu(!showSaveMenu)}
                      className="px-3 py-1.5 bg-blue-600 hover:bg-blue-500 text-white text-xs font-medium rounded transition-colors flex items-center gap-1.5"
                    >
                      💾 Save
                      {currentChecklist.isDirty && (
                        <span className="w-1.5 h-1.5 bg-yellow-400 rounded-full" />
                      )}
                      <span className="ml-0.5">▼</span>
                    </button>
                    {showSaveMenu && (
                      <>
                        <div
                          className="fixed inset-0 z-10"
                          onClick={() => setShowSaveMenu(false)}
                        />
                        <div className="absolute right-0 top-full mt-1 bg-gray-800 border border-gray-700 rounded shadow-lg z-20 min-w-[140px]">
                          <button
                            onClick={handleSaveCkl}
                            className="w-full px-4 py-2 text-left text-xs text-gray-100 hover:bg-gray-700 transition-colors"
                          >
                            Save as CKL (XML)
                          </button>
                          <button
                            onClick={handleSaveCklb}
                            className="w-full px-4 py-2 text-left text-xs text-gray-100 hover:bg-gray-700 transition-colors"
                          >
                            Save as CKLB (JSON)
                          </button>
                        </div>
                      </>
                    )}
                  </div>
                </div>
              )}

              <Summary />

              {/* Three-panel layout */}
              <div className="flex-1 flex min-h-0">
                {/* Rule list panel */}
                <div className="w-80 flex flex-col border-r border-gray-700 min-h-0 shrink-0">
                  <FilterBar />
                  <RuleList />
                </div>

                {/* Rule detail panel */}
                <div className="flex-1 flex flex-col min-h-0 bg-gray-900">
                  <RuleDetail />
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
