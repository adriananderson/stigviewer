export type Severity = 'high' | 'medium' | 'low' | 'unknown'

export type FindingStatus = 'Not_Reviewed' | 'Open' | 'NotAFinding' | 'Not_Applicable'

export interface StigRule {
  id: string          // Rule ID: SV-257777r925318_rule
  vulnId: string      // Group ID: V-257777
  ruleVersion: string // e.g. RHEL-09-211010
  title: string
  severity: Severity
  weight: string
  description: string
  checkContent: string
  fixText: string
  iaControls: string
  cciRefs: string[]
  falsePositives: string
  falseNegatives: string
  documentable: boolean
  mitigations: string
  potentialImpact: string
  thirdPartyTools: string
  mitigationControl: string
  responsibility: string
  securityOverrideGuidance: string
  checkContentRef: string
  stigRef: string
  targetKey: string
  stigUuid: string
  groupTitle: string  // SRG reference
  class: string
}

export interface StigBenchmark {
  id: string
  title: string
  description: string
  version: string
  release: string
  releaseDate: string
  filename: string
  uuid: string
  notice: string
  rules: StigRule[]
}

export interface ChecklistFinding {
  ruleId: string
  vulnId: string
  status: FindingStatus
  findingDetails: string
  comments: string
  severityOverride: Severity | ''
  severityJustification: string
}

export interface ChecklistAsset {
  role: string
  assetType: string
  hostName: string
  hostIp: string
  hostMac: string
  hostFqdn: string
  techArea: string
  targetKey: string
  webOrDatabase: boolean
  webDbSite: string
  webDbInstance: string
}

export interface Checklist {
  id: string
  benchmark: StigBenchmark
  asset: ChecklistAsset
  findings: Map<string, ChecklistFinding>
  filePath?: string
  isDirty: boolean
  _rawCklbData?: unknown // Preserve original CKLB data for round-trip save
}

export function defaultAsset(): ChecklistAsset {
  return {
    role: 'None',
    assetType: 'Computing',
    hostName: '',
    hostIp: '',
    hostMac: '',
    hostFqdn: '',
    techArea: '',
    targetKey: '',
    webOrDatabase: false,
    webDbSite: '',
    webDbInstance: ''
  }
}

export function defaultFinding(rule: StigRule): ChecklistFinding {
  return {
    ruleId: rule.id,
    vulnId: rule.vulnId,
    status: 'Not_Reviewed',
    findingDetails: '',
    comments: '',
    severityOverride: '',
    severityJustification: ''
  }
}

export function severityToCat(severity: Severity): string {
  switch (severity) {
    case 'high': return 'CAT I'
    case 'medium': return 'CAT II'
    case 'low': return 'CAT III'
    default: return 'Unknown'
  }
}

export function statusLabel(status: FindingStatus): string {
  switch (status) {
    case 'Not_Reviewed': return 'Not Reviewed'
    case 'Open': return 'Open'
    case 'NotAFinding': return 'Not a Finding'
    case 'Not_Applicable': return 'Not Applicable'
  }
}
