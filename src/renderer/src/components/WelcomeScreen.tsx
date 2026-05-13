interface Props {
  onOpenStig: () => void
  onOpenCkl: () => void
  onOpenCklb: () => void
}

export function WelcomeScreen({ onOpenStig, onOpenCkl, onOpenCklb }: Props): JSX.Element {
  return (
    <div className="flex-1 flex flex-col items-center justify-center text-center px-8">
      <div className="text-5xl mb-4">🛡️</div>
      <h1 className="text-2xl font-bold text-gray-100 mb-2">STIG Viewer</h1>
      <p className="text-sm text-gray-400 mb-8 max-w-md leading-relaxed">
        Open-source Security Technical Implementation Guide viewer. Load XCCDF/STIG files or
        existing CKL checklists to assess your compliance posture.
      </p>

      <div className="flex gap-4 mb-10">
        <button
          onClick={onOpenStig}
          className="px-6 py-3 bg-blue-600 hover:bg-blue-500 text-white font-medium rounded-lg transition-colors text-sm"
        >
          Open STIG File
          <div className="text-xs text-blue-200 font-normal mt-0.5">.xml or .zip</div>
        </button>
        <button
          onClick={onOpenCkl}
          className="px-6 py-3 bg-gray-700 hover:bg-gray-600 text-white font-medium rounded-lg transition-colors text-sm border border-gray-600"
        >
          Open CKL
          <div className="text-xs text-gray-400 font-normal mt-0.5">.ckl (XML)</div>
        </button>
        <button
          onClick={onOpenCklb}
          className="px-6 py-3 bg-gray-700 hover:bg-gray-600 text-white font-medium rounded-lg transition-colors text-sm border border-gray-600"
        >
          Open CKLB
          <div className="text-xs text-gray-400 font-normal mt-0.5">.cklb (JSON)</div>
        </button>
      </div>

      <div className="grid grid-cols-3 gap-6 max-w-lg text-left">
        <Feature
          icon="📂"
          title="XCCDF + CKL/CKLB"
          desc="Supports XCCDF XML, STIG ZIPs, and DISA-compatible CKL/CKLB files"
        />
        <Feature
          icon="✓"
          title="Assess Findings"
          desc="Mark each rule as Open, Not a Finding, N/A, or Not Reviewed"
        />
        <Feature
          icon="💾"
          title="Save & Export"
          desc="Save checklists as CKL files compatible with DISA STIG Viewer"
        />
      </div>
    </div>
  )
}

function Feature({ icon, title, desc }: { icon: string; title: string; desc: string }): JSX.Element {
  return (
    <div className="flex flex-col gap-1">
      <span className="text-xl">{icon}</span>
      <div className="text-sm font-semibold text-gray-200">{title}</div>
      <div className="text-xs text-gray-400 leading-snug">{desc}</div>
    </div>
  )
}
