import { useAppStore } from '../store/useAppStore'
import { StigRule, ChecklistFinding, FindingStatus, defaultFinding } from '../types/stig'
import { SeverityBadge } from './SeverityBadge'
import { StatusBadge } from './StatusBadge'

const STATUS_COLORS: Record<FindingStatus, string> = {
  Open: 'border-l-red-500',
  Not_Reviewed: 'border-l-yellow-500',
  NotAFinding: 'border-l-green-500',
  Not_Applicable: 'border-l-gray-500'
}

interface RowProps {
  rule: StigRule
  finding: ChecklistFinding
  isActive: boolean
  onClick: () => void
}

function RuleRow({ rule, finding, isActive, onClick }: RowProps): JSX.Element {
  return (
    <button
      onClick={onClick}
      className={`w-full text-left px-3 py-2.5 border-b border-gray-700 hover:bg-gray-750 transition-colors border-l-2 ${STATUS_COLORS[finding.status]} ${
        isActive ? 'bg-gray-700' : 'bg-gray-800'
      }`}
    >
      <div className="flex items-start gap-2">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1.5 mb-0.5">
            <span className="text-xs font-mono text-gray-400 shrink-0">{rule.vulnId}</span>
            {rule.ruleVersion && (
              <span className="text-xs text-gray-500 truncate">{rule.ruleVersion}</span>
            )}
          </div>
          <div className="text-xs text-gray-200 leading-snug line-clamp-2">{rule.title}</div>
        </div>
        <div className="flex flex-col items-end gap-1 shrink-0">
          <SeverityBadge severity={rule.severity} />
          <StatusBadge status={finding.status} />
        </div>
      </div>
    </button>
  )
}

export function RuleList(): JSX.Element {
  const activeChecklist = useAppStore((s) => s.activeChecklist())
  const activeRuleId = useAppStore((s) => s.activeRuleId)
  const filteredRules = useAppStore((s) => s.filteredRules())
  const setActiveRule = useAppStore((s) => s.setActiveRule)

  if (!activeChecklist) {
    return (
      <div className="flex-1 flex items-center justify-center text-gray-500 text-sm">
        No checklist selected
      </div>
    )
  }

  if (filteredRules.length === 0) {
    return (
      <div className="flex-1 flex items-center justify-center text-gray-500 text-sm">
        No rules match current filters
      </div>
    )
  }

  return (
    <div className="flex-1 overflow-y-auto">
      <div className="text-xs text-gray-500 px-3 py-1.5 border-b border-gray-700 sticky top-0 bg-gray-800">
        {filteredRules.length} rule{filteredRules.length !== 1 ? 's' : ''}
      </div>
      {filteredRules.map((rule) => {
        const finding = activeChecklist.findings.get(rule.vulnId) ?? defaultFinding(rule)
        return (
          <RuleRow
            key={rule.id}
            rule={rule}
            finding={finding}
            isActive={rule.id === activeRuleId}
            onClick={() => setActiveRule(rule.id)}
          />
        )
      })}
    </div>
  )
}
