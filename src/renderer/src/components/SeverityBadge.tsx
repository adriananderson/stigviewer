import { Severity, severityToCat } from '../types/stig'

interface Props {
  severity: Severity
  className?: string
}

export function SeverityBadge({ severity, className = '' }: Props): JSX.Element {
  const base = 'inline-flex items-center px-2 py-0.5 rounded text-xs font-bold uppercase tracking-wide'
  let color = ''
  switch (severity) {
    case 'high':
      color = 'bg-red-900 text-red-200 border border-red-700'
      break
    case 'medium':
      color = 'bg-amber-900 text-amber-200 border border-amber-700'
      break
    case 'low':
      color = 'bg-blue-900 text-blue-200 border border-blue-700'
      break
    default:
      color = 'bg-gray-700 text-gray-300 border border-gray-600'
  }
  return (
    <span className={`${base} ${color} ${className}`}>
      {severityToCat(severity)}
    </span>
  )
}
