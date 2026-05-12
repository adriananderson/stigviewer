import { useState } from 'react'
import { useAppStore } from '../store/useAppStore'
import { SeverityBadge } from './SeverityBadge'
import { StatusBadge } from './StatusBadge'
import { StatusEditor } from './StatusEditor'
import { AssetInfo } from './AssetInfo'
import { defaultFinding } from '../types/stig'

type Tab = 'overview' | 'check' | 'fix' | 'assess'

interface SectionProps {
  title: string
  content: string
}

function Section({ title, content }: SectionProps): JSX.Element {
  return (
    <div>
      <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">{title}</h3>
      <div className="text-sm text-gray-200 bg-gray-750 rounded p-3 whitespace-pre-wrap leading-relaxed border border-gray-700">
        {content || <span className="text-gray-500 italic">Not provided</span>}
      </div>
    </div>
  )
}

export function RuleDetail(): JSX.Element {
  const activeRule = useAppStore((s) => s.activeRule())
  const activeChecklist = useAppStore((s) => s.activeChecklist())
  const activeFinding = useAppStore((s) => s.activeFinding())
  const [activeTab, setActiveTab] = useState<Tab>('overview')

  if (!activeRule) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center text-gray-500">
        <div className="text-4xl mb-3">📋</div>
        <div className="text-sm">Select a rule to view details</div>
      </div>
    )
  }

  const finding = activeFinding ?? (activeChecklist ? defaultFinding(activeRule) : null)
  const effectiveSeverity = finding?.severityOverride || activeRule.severity

  const tabs: { id: Tab; label: string }[] = [
    { id: 'overview', label: 'Overview' },
    { id: 'check', label: 'Check' },
    { id: 'fix', label: 'Fix' },
    { id: 'assess', label: 'Assess' }
  ]

  return (
    <div className="flex-1 flex flex-col min-h-0">
      {/* Rule header */}
      <div className="px-4 py-3 border-b border-gray-700 bg-gray-800 shrink-0">
        <div className="flex items-start justify-between gap-3 mb-2">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="font-mono text-sm font-bold text-gray-300">{activeRule.vulnId}</span>
            {activeRule.ruleVersion && (
              <span className="font-mono text-xs text-gray-500">{activeRule.ruleVersion}</span>
            )}
            <SeverityBadge severity={effectiveSeverity} />
            {finding && <StatusBadge status={finding.status} />}
          </div>
          {finding?.severityOverride && (
            <span className="text-xs text-yellow-400 shrink-0">Severity overridden</span>
          )}
        </div>
        <h2 className="text-sm font-medium text-gray-100 leading-snug">{activeRule.title}</h2>
        {activeRule.groupTitle && (
          <div className="text-xs text-gray-500 mt-1">{activeRule.groupTitle}</div>
        )}
        {activeRule.cciRefs.length > 0 && (
          <div className="flex flex-wrap gap-1 mt-1.5">
            {activeRule.cciRefs.map((cci) => (
              <span key={cci} className="text-xs bg-gray-700 text-gray-400 px-1.5 py-0.5 rounded">
                {cci}
              </span>
            ))}
          </div>
        )}
      </div>

      {/* Tabs */}
      <div className="flex border-b border-gray-700 bg-gray-800 shrink-0">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`px-4 py-2 text-xs font-medium transition-colors border-b-2 ${
              activeTab === tab.id
                ? 'border-blue-500 text-blue-400'
                : 'border-transparent text-gray-400 hover:text-gray-200'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Tab content */}
      <div className="flex-1 overflow-y-auto p-4">
        {activeTab === 'overview' && (
          <div className="flex flex-col gap-4">
            <Section title="Description / Discussion" content={activeRule.description} />
            {activeRule.mitigations && (
              <Section title="Mitigations" content={activeRule.mitigations} />
            )}
            {activeRule.potentialImpact && (
              <Section title="Potential Impact" content={activeRule.potentialImpact} />
            )}
            {activeRule.falsePositives && (
              <Section title="False Positives" content={activeRule.falsePositives} />
            )}
            {activeRule.falseNegatives && (
              <Section title="False Negatives" content={activeRule.falseNegatives} />
            )}
          </div>
        )}

        {activeTab === 'check' && (
          <Section title="Check Content" content={activeRule.checkContent} />
        )}

        {activeTab === 'fix' && (
          <Section title="Fix Text" content={activeRule.fixText} />
        )}

        {activeTab === 'assess' && (
          <div className="flex flex-col gap-4">
            <AssetInfo />
            <StatusEditor />
          </div>
        )}
      </div>
    </div>
  )
}
