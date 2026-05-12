import { useAppStore } from '../store/useAppStore'
import { FindingStatus, defaultFinding } from '../types/stig'

const STATUS_COUNTS: { status: FindingStatus; label: string; color: string }[] = [
  { status: 'Open', label: 'Open', color: 'text-red-400' },
  { status: 'Not_Reviewed', label: 'Not Reviewed', color: 'text-yellow-400' },
  { status: 'NotAFinding', label: 'Not a Finding', color: 'text-green-400' },
  { status: 'Not_Applicable', label: 'Not Applicable', color: 'text-gray-400' }
]

export function Summary(): JSX.Element | null {
  const activeChecklist = useAppStore((s) => s.activeChecklist())

  if (!activeChecklist) return null

  const { benchmark, findings } = activeChecklist
  const total = benchmark.rules.length

  const counts = new Map<FindingStatus, number>([
    ['Open', 0],
    ['Not_Reviewed', 0],
    ['NotAFinding', 0],
    ['Not_Applicable', 0]
  ])

  for (const rule of benchmark.rules) {
    const finding = findings.get(rule.vulnId) ?? defaultFinding(rule)
    counts.set(finding.status, (counts.get(finding.status) ?? 0) + 1)
  }

  const reviewed = total - (counts.get('Not_Reviewed') ?? 0)
  const progress = total > 0 ? Math.round((reviewed / total) * 100) : 0

  return (
    <div className="shrink-0 bg-gray-800 border-b border-gray-700 px-3 py-2 flex items-center gap-4">
      <div className="text-xs text-gray-400">
        <span className="font-medium text-gray-200">{progress}%</span> complete
        <span className="mx-2 text-gray-600">·</span>
        {reviewed}/{total} reviewed
      </div>
      <div className="flex-1 h-1.5 bg-gray-700 rounded-full overflow-hidden">
        <div
          className="h-full bg-blue-500 rounded-full transition-all duration-300"
          style={{ width: `${progress}%` }}
        />
      </div>
      <div className="flex gap-3">
        {STATUS_COUNTS.map(({ status, label, color }) => (
          <div key={status} className="text-xs">
            <span className={`font-bold ${color}`}>{counts.get(status) ?? 0}</span>
            <span className="text-gray-500 ml-1">{label}</span>
          </div>
        ))}
      </div>
    </div>
  )
}
