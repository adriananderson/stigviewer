import { useAppStore } from '../store/useAppStore'
import { Checklist } from '../types/stig'

interface Props {
  onOpenStig: () => void
  onOpenCkl: () => void
  onOpenCklb: () => void
}

function ChecklistTab({ checklist, isActive, onClick, onClose }: {
  checklist: Checklist
  isActive: boolean
  onClick: () => void
  onClose: (e: React.MouseEvent) => void
}): JSX.Element {
  const { benchmark, isDirty, findings } = checklist
  const open = [...findings.values()].filter((f) => f.status === 'Open').length
  const nr = [...findings.values()].filter((f) => f.status === 'Not_Reviewed').length

  return (
    <button
      onClick={onClick}
      className={`w-full text-left px-3 py-2.5 border-b border-gray-700 hover:bg-gray-700 transition-colors group ${
        isActive ? 'bg-gray-700 border-l-2 border-l-blue-500' : ''
      }`}
    >
      <div className="flex items-start justify-between gap-1">
        <div className="min-w-0 flex-1">
          <div className="text-xs font-medium text-gray-100 truncate leading-snug">
            {isDirty && <span className="text-yellow-400 mr-1">●</span>}
            {benchmark.title}
          </div>
          <div className="text-xs text-gray-400 mt-0.5">
            v{benchmark.version}
            {benchmark.release ? ` r${benchmark.release}` : ''}
            {' · '}
            {benchmark.rules.length} rules
          </div>
          <div className="flex gap-2 mt-1">
            {open > 0 && (
              <span className="text-xs text-red-400 font-semibold">{open} open</span>
            )}
            {nr > 0 && (
              <span className="text-xs text-yellow-400">{nr} NR</span>
            )}
          </div>
        </div>
        <button
          onClick={onClose}
          className="opacity-0 group-hover:opacity-100 text-gray-500 hover:text-gray-300 transition-opacity shrink-0 mt-0.5"
          title="Close checklist"
        >
          ✕
        </button>
      </div>
    </button>
  )
}

export function Sidebar({ onOpenStig, onOpenCkl, onOpenCklb }: Props): JSX.Element {
  const { checklists, activeChecklistId, setActiveChecklist, removeChecklist } = useAppStore()

  return (
    <div className="w-64 bg-gray-800 border-r border-gray-700 flex flex-col shrink-0 h-full">
      <div className="px-3 py-3 border-b border-gray-700">
        <div className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">
          Checklists
        </div>
        <div className="flex flex-col gap-1">
          <button
            onClick={onOpenStig}
            className="w-full px-2 py-1.5 bg-blue-600 hover:bg-blue-500 text-white text-xs font-medium rounded transition-colors"
            title="Open STIG XML or ZIP"
          >
            + STIG
          </button>
          <div className="flex gap-1">
            <button
              onClick={onOpenCkl}
              className="flex-1 px-2 py-1.5 bg-gray-600 hover:bg-gray-500 text-white text-xs font-medium rounded transition-colors"
              title="Open existing CKL checklist (XML)"
            >
              + CKL
            </button>
            <button
              onClick={onOpenCklb}
              className="flex-1 px-2 py-1.5 bg-gray-600 hover:bg-gray-500 text-white text-xs font-medium rounded transition-colors"
              title="Open existing CKLB checklist (JSON)"
            >
              + CKLB
            </button>
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto">
        {checklists.length === 0 ? (
          <div className="px-3 py-6 text-center text-gray-500 text-xs">
            No checklists loaded.
            <br />
            Open a STIG or CKL file.
          </div>
        ) : (
          checklists.map((cl) => (
            <ChecklistTab
              key={cl.id}
              checklist={cl}
              isActive={cl.id === activeChecklistId}
              onClick={() => setActiveChecklist(cl.id)}
              onClose={(e) => {
                e.stopPropagation()
                removeChecklist(cl.id)
              }}
            />
          ))
        )}
      </div>

      <div className="px-3 py-2 border-t border-gray-700">
        <div className="text-xs text-gray-500">
          STIG Viewer · Open Source
        </div>
      </div>
    </div>
  )
}
