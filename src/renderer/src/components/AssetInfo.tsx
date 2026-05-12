import { useState } from 'react'
import { useAppStore } from '../store/useAppStore'

export function AssetInfo(): JSX.Element | null {
  const activeChecklist = useAppStore((s) => s.activeChecklist())
  const updateAsset = useAppStore((s) => s.updateAsset)
  const [isOpen, setIsOpen] = useState(false)

  if (!activeChecklist) return null

  const { asset, id } = activeChecklist

  return (
    <div className="border border-gray-600 rounded">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-full flex items-center justify-between px-3 py-2 text-xs font-semibold text-gray-400 uppercase tracking-wider hover:text-gray-200 transition-colors"
      >
        <span>Asset Information</span>
        <span>{isOpen ? '▲' : '▼'}</span>
      </button>

      {isOpen && (
        <div className="px-3 pb-3 border-t border-gray-600 pt-3 grid grid-cols-2 gap-2">
          <Field
            label="Hostname"
            value={asset.hostName}
            onChange={(v) => updateAsset(id, { hostName: v })}
          />
          <Field
            label="IP Address"
            value={asset.hostIp}
            onChange={(v) => updateAsset(id, { hostIp: v })}
          />
          <Field
            label="FQDN"
            value={asset.hostFqdn}
            onChange={(v) => updateAsset(id, { hostFqdn: v })}
          />
          <Field
            label="MAC Address"
            value={asset.hostMac}
            onChange={(v) => updateAsset(id, { hostMac: v })}
          />
          <div className="col-span-2">
            <label className="block text-xs text-gray-400 mb-1">Role</label>
            <select
              value={asset.role}
              onChange={(e) => updateAsset(id, { role: e.target.value })}
              className="w-full px-2 py-1 bg-gray-700 border border-gray-600 rounded text-xs text-gray-100 focus:outline-none focus:border-blue-500"
            >
              {['None', 'Workstation', 'Member Server', 'Domain Controller', 'Network', 'Unix Server', 'Other'].map((r) => (
                <option key={r} value={r}>{r}</option>
              ))}
            </select>
          </div>
          <div className="col-span-2">
            <label className="block text-xs text-gray-400 mb-1">Tech Area</label>
            <input
              type="text"
              value={asset.techArea}
              onChange={(e) => updateAsset(id, { techArea: e.target.value })}
              className="w-full px-2 py-1 bg-gray-700 border border-gray-600 rounded text-xs text-gray-100 focus:outline-none focus:border-blue-500"
            />
          </div>
        </div>
      )}
    </div>
  )
}

function Field({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }): JSX.Element {
  return (
    <div>
      <label className="block text-xs text-gray-400 mb-1">{label}</label>
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full px-2 py-1 bg-gray-700 border border-gray-600 rounded text-xs text-gray-100 focus:outline-none focus:border-blue-500"
      />
    </div>
  )
}
