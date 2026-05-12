import { create } from 'zustand'
import {
  Checklist,
  ChecklistAsset,
  ChecklistFinding,
  FindingStatus,
  Severity,
  StigBenchmark,
  StigRule,
  defaultAsset,
  defaultFinding
} from '../types/stig'

export type SeverityFilter = 'all' | 'high' | 'medium' | 'low'
export type StatusFilter = 'all' | 'Not_Reviewed' | 'Open' | 'NotAFinding' | 'Not_Applicable'

interface AppState {
  checklists: Checklist[]
  activeChecklistId: string | null
  activeRuleId: string | null
  searchQuery: string
  severityFilter: SeverityFilter
  statusFilter: StatusFilter
  isLoading: boolean
  error: string | null

  // Derived selectors
  activeChecklist: () => Checklist | null
  activeRule: () => StigRule | null
  filteredRules: () => StigRule[]
  activeFinding: () => ChecklistFinding | null

  // Actions
  addChecklist: (checklist: Checklist) => void
  loadBenchmarkAsChecklist: (benchmark: StigBenchmark) => void
  removeChecklist: (id: string) => void
  setActiveChecklist: (id: string) => void
  setActiveRule: (ruleId: string | null) => void
  setSearchQuery: (q: string) => void
  setSeverityFilter: (f: SeverityFilter) => void
  setStatusFilter: (f: StatusFilter) => void
  updateFinding: (checklistId: string, vulnId: string, patch: Partial<ChecklistFinding>) => void
  setFindingStatus: (vulnId: string, status: FindingStatus) => void
  updateAsset: (checklistId: string, patch: Partial<ChecklistAsset>) => void
  markChecklistSaved: (id: string, filePath: string) => void
  setError: (err: string | null) => void
  setLoading: (v: boolean) => void
}

export const useAppStore = create<AppState>((set, get) => ({
  checklists: [],
  activeChecklistId: null,
  activeRuleId: null,
  searchQuery: '',
  severityFilter: 'all',
  statusFilter: 'all',
  isLoading: false,
  error: null,

  activeChecklist: () => {
    const { checklists, activeChecklistId } = get()
    return checklists.find((c) => c.id === activeChecklistId) ?? null
  },

  activeRule: () => {
    const cl = get().activeChecklist()
    if (!cl) return null
    return cl.benchmark.rules.find((r) => r.id === get().activeRuleId) ?? null
  },

  filteredRules: () => {
    const cl = get().activeChecklist()
    if (!cl) return []
    const { searchQuery, severityFilter, statusFilter } = get()
    const q = searchQuery.toLowerCase()

    return cl.benchmark.rules.filter((rule) => {
      if (severityFilter !== 'all' && rule.severity !== severityFilter) return false

      if (statusFilter !== 'all') {
        const finding = cl.findings.get(rule.vulnId) ?? defaultFinding(rule)
        if (finding.status !== statusFilter) return false
      }

      if (q) {
        return (
          rule.vulnId.toLowerCase().includes(q) ||
          rule.title.toLowerCase().includes(q) ||
          rule.ruleVersion.toLowerCase().includes(q) ||
          rule.description.toLowerCase().includes(q) ||
          rule.checkContent.toLowerCase().includes(q)
        )
      }

      return true
    })
  },

  activeFinding: () => {
    const cl = get().activeChecklist()
    const rule = get().activeRule()
    if (!cl || !rule) return null
    return cl.findings.get(rule.vulnId) ?? defaultFinding(rule)
  },

  addChecklist: (checklist) =>
    set((state) => ({
      checklists: [...state.checklists, checklist],
      activeChecklistId: checklist.id,
      activeRuleId: null
    })),

  loadBenchmarkAsChecklist: (benchmark) => {
    const findings = new Map<string, ChecklistFinding>()
    for (const rule of benchmark.rules) {
      findings.set(rule.vulnId, defaultFinding(rule))
    }
    const checklist: Checklist = {
      id: crypto.randomUUID(),
      benchmark,
      asset: defaultAsset(),
      findings,
      isDirty: false
    }
    get().addChecklist(checklist)
  },

  removeChecklist: (id) =>
    set((state) => {
      const remaining = state.checklists.filter((c) => c.id !== id)
      return {
        checklists: remaining,
        activeChecklistId:
          state.activeChecklistId === id ? (remaining[0]?.id ?? null) : state.activeChecklistId,
        activeRuleId: state.activeChecklistId === id ? null : state.activeRuleId
      }
    }),

  setActiveChecklist: (id) => set({ activeChecklistId: id, activeRuleId: null }),
  setActiveRule: (ruleId) => set({ activeRuleId: ruleId }),
  setSearchQuery: (searchQuery) => set({ searchQuery }),
  setSeverityFilter: (severityFilter) => set({ severityFilter }),
  setStatusFilter: (statusFilter) => set({ statusFilter }),

  updateFinding: (checklistId, vulnId, patch) =>
    set((state) => ({
      checklists: state.checklists.map((cl) => {
        if (cl.id !== checklistId) return cl
        const existing = cl.findings.get(vulnId) ?? { ruleId: '', vulnId, status: 'Not_Reviewed' as FindingStatus, findingDetails: '', comments: '', severityOverride: '' as Severity | '', severityJustification: '' }
        const updated = new Map(cl.findings)
        updated.set(vulnId, { ...existing, ...patch })
        return { ...cl, findings: updated, isDirty: true }
      })
    })),

  setFindingStatus: (vulnId, status) => {
    const cl = get().activeChecklist()
    if (!cl) return
    get().updateFinding(cl.id, vulnId, { status })
  },

  updateAsset: (checklistId, patch) =>
    set((state) => ({
      checklists: state.checklists.map((cl) =>
        cl.id === checklistId ? { ...cl, asset: { ...cl.asset, ...patch }, isDirty: true } : cl
      )
    })),

  markChecklistSaved: (id, filePath) =>
    set((state) => ({
      checklists: state.checklists.map((cl) =>
        cl.id === id ? { ...cl, filePath, isDirty: false } : cl
      )
    })),

  setError: (error) => set({ error }),
  setLoading: (isLoading) => set({ isLoading })
}))
