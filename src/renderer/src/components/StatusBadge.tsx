import { FindingStatus, statusLabel } from '../types/stig'

interface Props {
  status: FindingStatus
  className?: string
}

export function StatusBadge({ status, className = '' }: Props): JSX.Element {
  const base = 'inline-flex items-center px-2 py-0.5 rounded text-xs font-semibold'
  let color = ''
  switch (status) {
    case 'Open':
      color = 'bg-red-900 text-red-200 border border-red-700'
      break
    case 'NotAFinding':
      color = 'bg-green-900 text-green-200 border border-green-700'
      break
    case 'Not_Applicable':
      color = 'bg-gray-700 text-gray-300 border border-gray-600'
      break
    default:
      color = 'bg-yellow-900 text-yellow-200 border border-yellow-700'
  }
  return (
    <span className={`${base} ${color} ${className}`}>
      {statusLabel(status)}
    </span>
  )
}
