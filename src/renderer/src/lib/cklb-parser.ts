import {
  Checklist,
  ChecklistAsset,
  ChecklistFinding,
  FindingStatus,
  Severity,
  StigBenchmark,
  StigRule,
  defaultAsset
} from '../types/stig'

interface CklbTargetData {
  target_type?: string
  host_name?: string
  ip_address?: string
  mac_address?: string
  fqdn?: string
  comments?: string
  role?: string
  is_web_database?: boolean
  technology_area?: string
  web_db_site?: string
  web_db_instance?: string
}

interface CklbRule {
  uuid: string
  stig_uuid: string
  target_key: string | null
  stig_ref: string | null
  group_id: string
  rule_id: string
  rule_id_src: string
  weight: string
  classification: string
  severity: string
  rule_version: string
  group_title: string
  rule_title: string
  fix_text: string
  false_positives: string | null
  false_negatives: string | null
  discussion: string
  check_content: string
  documentable: string
  mitigations: string | null
  potential_impact: string | null
  third_party_tools: string | null
  mitigation_control: string | null
  responsibility: string | null
  security_override_guidance: string | null
  check_content_ref: string | null
  class: string | null
  ia_controls: string | null
  cci_refs?: string[]
  status?: string
  finding_details?: string
  comments?: string
  severity_override?: string
  severity_justification?: string
}

interface CklbStig {
  stig_name: string
  display_name: string
  stig_id: string
  version: number
  release_info: string
  uuid: string
  reference_identifier: string
  size: number
  rules: CklbRule[]
}

interface CklbData {
  title?: string
  id: string
  active: boolean
  mode: number
  has_path: boolean
  target_data: CklbTargetData
  stigs: CklbStig[]
}

function parseSeverity(raw: string): Severity {
  const lower = raw.toLowerCase()
  if (lower === 'high') return 'high'
  if (lower === 'medium') return 'medium'
  if (lower === 'low') return 'low'
  return 'unknown'
}

function parseFindingStatus(raw: string | undefined): FindingStatus {
  if (!raw) return 'Not_Reviewed'
  const normalized = raw.trim().toLowerCase()
  switch (normalized) {
    case 'open': return 'Open'
    case 'not_a_finding':
    case 'notafinding': return 'NotAFinding'
    case 'not_applicable':
    case 'not applicable': return 'Not_Applicable'
    case 'not_reviewed':
    case 'notreviewed':
    default: return 'Not_Reviewed'
  }
}

function parseSeverityOverride(raw: string | undefined): Severity | '' {
  if (!raw) return ''
  const lower = raw.trim().toLowerCase()
  if (lower === 'high') return 'high'
  if (lower === 'medium' || lower === 'med') return 'medium'
  if (lower === 'low') return 'low'
  return ''
}

export function parseCklb(jsonContent: string, filePath: string): Checklist {
  const data: CklbData = JSON.parse(jsonContent)
  const rawData = JSON.parse(jsonContent) // Keep a copy of the original

  const targetData = data.target_data || {}
  const asset: ChecklistAsset = {
    role: targetData.role || 'None',
    assetType: targetData.target_type || 'Computing',
    hostName: targetData.host_name || '',
    hostIp: targetData.ip_address || '',
    hostMac: targetData.mac_address || '',
    hostFqdn: targetData.fqdn || '',
    techArea: targetData.technology_area || '',
    targetKey: '',
    webOrDatabase: targetData.is_web_database || false,
    webDbSite: targetData.web_db_site || '',
    webDbInstance: targetData.web_db_instance || ''
  }

  if (!data.stigs || data.stigs.length === 0) {
    throw new Error('No STIGs found in CKLB file')
  }

  const stigData = data.stigs[0]
  const rules: StigRule[] = []
  const findings = new Map<string, ChecklistFinding>()

  for (const cklbRule of stigData.rules) {
    const rule: StigRule = {
      id: cklbRule.rule_id,
      vulnId: cklbRule.group_id,
      ruleVersion: cklbRule.rule_version,
      title: cklbRule.rule_title,
      severity: parseSeverity(cklbRule.severity),
      weight: cklbRule.weight,
      description: cklbRule.discussion || '',
      checkContent: cklbRule.check_content || '',
      fixText: cklbRule.fix_text || '',
      iaControls: cklbRule.ia_controls || '',
      cciRefs: cklbRule.cci_refs || [],
      falsePositives: cklbRule.false_positives || '',
      falseNegatives: cklbRule.false_negatives || '',
      documentable: cklbRule.documentable === 'true',
      mitigations: cklbRule.mitigations || '',
      potentialImpact: cklbRule.potential_impact || '',
      thirdPartyTools: cklbRule.third_party_tools || '',
      mitigationControl: cklbRule.mitigation_control || '',
      responsibility: cklbRule.responsibility || '',
      securityOverrideGuidance: cklbRule.security_override_guidance || '',
      checkContentRef: cklbRule.check_content_ref || 'M',
      stigRef: cklbRule.stig_ref || '',
      targetKey: cklbRule.target_key || '',
      stigUuid: cklbRule.stig_uuid || '',
      groupTitle: cklbRule.group_title || '',
      class: cklbRule.class || 'Unclass'
    }
    rules.push(rule)

    const finding: ChecklistFinding = {
      ruleId: rule.id,
      vulnId: rule.vulnId,
      status: parseFindingStatus(cklbRule.status),
      findingDetails: cklbRule.finding_details || '',
      comments: cklbRule.comments || '',
      severityOverride: parseSeverityOverride(cklbRule.severity_override),
      severityJustification: cklbRule.severity_justification || ''
    }
    findings.set(rule.vulnId, finding)
  }

  const relMatch = stigData.release_info.match(/Release:\s*(\d+)/i)
  const dateMatch = stigData.release_info.match(/Benchmark Date:\s*(.+)/i)

  const benchmark: StigBenchmark = {
    id: stigData.stig_id,
    title: stigData.display_name || stigData.stig_name,
    description: '',
    version: String(stigData.version),
    release: relMatch ? relMatch[1] : '',
    releaseDate: dateMatch ? dateMatch[1].trim() : '',
    filename: '',
    uuid: stigData.uuid || crypto.randomUUID(),
    notice: 'terms-of-use',
    rules
  }

  return {
    id: data.id || crypto.randomUUID(),
    benchmark,
    asset,
    findings,
    filePath,
    isDirty: false,
    _rawCklbData: rawData
  }
}
