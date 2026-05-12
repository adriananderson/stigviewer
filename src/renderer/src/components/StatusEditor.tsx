import { useAppStore } from '../store/useAppStore'
import { FindingStatus, Severity, statusLabel } from '../types/stig'

const STATUSES: FindingStatus[] = ['Not_Reviewed', 'Open', 'NotAFinding', 'Not_Applicable']

const SEVERITY_OVERRIDES: { value: Severity | ''; label: string }[] = [
  { value: '', label: 'No Override' },
  { value: 'high', label: 'CAT I (High)' },
  { value: 'medium', label: 'CAT II (Medium)' },
  { value: 'low', label: 'CAT III (Low)' }
]

export function StatusEditor(): JSX.Element | null {
  const activeChecklist = useAppStore((s) => s.activeChecklist())
  const activeRule = useAppStore((s) => s.activeRule())
  const activeFinding = useAppStore((s) => s.activeFinding())
  const updateFinding = useAppStore((s) => s.updateFinding)
  const setFindingStatus = useAppStore((s) => s.setFindingStatus)

  if (!activeChecklist || !activeRule || !activeFinding) return null

  const { id: checklistId } = activeChecklist
  const { vulnId } = activeRule

  return (
    <div className="flex flex-col gap-4">
      {/* Status selection */}
      <div>
        <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">
          Status
        </label>
        <div className="grid grid-cols-2 gap-1.5">
          {STATUSES.map((s) => (
            <button
              key={s}
              onClick={() => setFindingStatus(vulnId, s)}
              className={`px-3 py-2 rounded text-sm font-medium border transition-colors ${
                activeFinding.status === s
                  ? 'border-blue-500 bg-blue-600 text-white'
                  : 'border-gray-600 bg-gray-700 text-gray-300 hover:bg-gray-600'
              }`}
            >
              {statusLabel(s)}
            </button>
          ))}
        </div>
      </div>

      {/* Finding details */}
      <div>
        <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider mb-1.5">
          Finding Details
        </label>
        <textarea
          value={activeFinding.findingDetails}
          onChange={(e) => updateFinding(checklistId, vulnId, { findingDetails: e.target.value })}
          rows={4}
          placeholder="Describe what was observed…"
          className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded text-sm text-gray-100 placeholder-gray-500 focus:outline-none focus:border-blue-500 resize-y"
        />
      </div>

      {/* Comments */}
      <div>
        <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider mb-1.5">
          Comments
        </label>
        <textarea
          value={activeFinding.comments}
          onChange={(e) => updateFinding(checklistId, vulnId, { comments: e.target.value })}
          rows={3}
          placeholder="Add any additional comments…"
          className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded text-sm text-gray-100 placeholder-gray-500 focus:outline-none focus:border-blue-500 resize-y"
        />
      </div>

      {/* Severity override */}
      <div>
        <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider mb-1.5">
          Severity Override
        </label>
        <select
          value={activeFinding.severityOverride}
          onChange={(e) =>
            updateFinding(checklistId, vulnId, {
              severityOverride: e.target.value as Severity | ''
            })
          }
          className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded text-sm text-gray-100 focus:outline-none focus:border-blue-500"
        >
          {SEVERITY_OVERRIDES.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
      </div>

      {/* Severity justification */}
      {activeFinding.severityOverride && (
        <div>
          <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider mb-1.5">
            Severity Justification
          </label>
          <textarea
            value={activeFinding.severityJustification}
            onChange={(e) =>
              updateFinding(checklistId, vulnId, { severityJustification: e.target.value })
            }
            rows={2}
            placeholder="Explain reason for severity override…"
            className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded text-sm text-gray-100 placeholder-gray-500 focus:outline-none focus:border-blue-500 resize-y"
          />
        </div>
      )}
    </div>
  )
}
