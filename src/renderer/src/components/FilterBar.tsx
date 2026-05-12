import { useAppStore, SeverityFilter, StatusFilter } from '../store/useAppStore'

const severityOptions: { value: SeverityFilter; label: string }[] = [
  { value: 'all', label: 'All Severities' },
  { value: 'high', label: 'CAT I (High)' },
  { value: 'medium', label: 'CAT II (Medium)' },
  { value: 'low', label: 'CAT III (Low)' }
]

const statusOptions: { value: StatusFilter; label: string }[] = [
  { value: 'all', label: 'All Statuses' },
  { value: 'Not_Reviewed', label: 'Not Reviewed' },
  { value: 'Open', label: 'Open' },
  { value: 'NotAFinding', label: 'Not a Finding' },
  { value: 'Not_Applicable', label: 'Not Applicable' }
]

export function FilterBar(): JSX.Element {
  const { searchQuery, severityFilter, statusFilter, setSearchQuery, setSeverityFilter, setStatusFilter } =
    useAppStore()

  return (
    <div className="flex items-center gap-2 px-3 py-2 bg-gray-800 border-b border-gray-700 shrink-0">
      <div className="relative flex-1 max-w-xs">
        <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-gray-400 text-sm">⌕</span>
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search rules…"
          className="w-full pl-7 pr-2 py-1.5 bg-gray-700 border border-gray-600 rounded text-sm text-gray-100 placeholder-gray-400 focus:outline-none focus:border-blue-500"
        />
      </div>

      <select
        value={severityFilter}
        onChange={(e) => setSeverityFilter(e.target.value as SeverityFilter)}
        className="px-2 py-1.5 bg-gray-700 border border-gray-600 rounded text-sm text-gray-100 focus:outline-none focus:border-blue-500"
      >
        {severityOptions.map((o) => (
          <option key={o.value} value={o.value}>{o.label}</option>
        ))}
      </select>

      <select
        value={statusFilter}
        onChange={(e) => setStatusFilter(e.target.value as StatusFilter)}
        className="px-2 py-1.5 bg-gray-700 border border-gray-600 rounded text-sm text-gray-100 focus:outline-none focus:border-blue-500"
      >
        {statusOptions.map((o) => (
          <option key={o.value} value={o.value}>{o.label}</option>
        ))}
      </select>

      {(searchQuery || severityFilter !== 'all' || statusFilter !== 'all') && (
        <button
          onClick={() => {
            setSearchQuery('')
            setSeverityFilter('all')
            setStatusFilter('all')
          }}
          className="px-2 py-1.5 text-xs text-gray-400 hover:text-gray-200 transition-colors"
        >
          Clear
        </button>
      )}
    </div>
  )
}
