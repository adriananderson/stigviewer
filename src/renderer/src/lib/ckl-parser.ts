import { XMLParser } from 'fast-xml-parser'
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

const xmlParser = new XMLParser({
  ignoreAttributes: false,
  attributeNamePrefix: '@_',
  textNodeName: '#text',
  trimValues: true,
  parseTagValue: false,
  parseAttributeValue: false,
  isArray: (name) => ['VULN', 'STIG_DATA', 'SI_DATA', 'iSTIG'].includes(name)
})

function getText(node: unknown): string {
  if (node === null || node === undefined) return ''
  if (typeof node === 'string') return node.trim()
  if (typeof node === 'number') return String(node)
  if (typeof node === 'object') {
    const obj = node as Record<string, unknown>
    if ('#text' in obj) return getText(obj['#text'])
    return ''
  }
  return ''
}

function parseFindingStatus(raw: string): FindingStatus {
  switch (raw.trim()) {
    case 'Open': return 'Open'
    case 'NotAFinding': return 'NotAFinding'
    case 'Not_Applicable': return 'Not_Applicable'
    default: return 'Not_Reviewed'
  }
}

function parseSeverityOverride(raw: string): Severity | '' {
  switch (raw.toLowerCase()) {
    case 'high': return 'high'
    case 'medium': return 'medium'
    case 'low': return 'low'
    default: return ''
  }
}

function getSiData(siDataArray: Record<string, unknown>[], name: string): string {
  const entry = siDataArray.find((s) => getText(s['SID_NAME']) === name)
  return entry ? getText(entry['SID_DATA']) : ''
}

function buildMinimalRule(_vulnData: Record<string, unknown>, attrs: Map<string, string>): StigRule {
  return {
    id: attrs.get('Rule_ID') || '',
    vulnId: attrs.get('Vuln_Num') || '',
    ruleVersion: attrs.get('Rule_Ver') || '',
    title: attrs.get('Rule_Title') || '',
    severity: (attrs.get('Severity') || 'unknown') as Severity,
    weight: attrs.get('Weight') || '10.0',
    description: attrs.get('Vuln_Discuss') || '',
    checkContent: attrs.get('Check_Content') || '',
    fixText: attrs.get('Fix_Text') || '',
    iaControls: attrs.get('IA_Controls') || '',
    cciRefs: attrs.get('CCI_REF') ? [attrs.get('CCI_REF')!] : [],
    falsePositives: attrs.get('False_Positives') || '',
    falseNegatives: attrs.get('False_Negatives') || '',
    documentable: attrs.get('Documentable') === 'true',
    mitigations: attrs.get('Mitigations') || '',
    potentialImpact: attrs.get('Potential_Impact') || '',
    thirdPartyTools: attrs.get('Third_Party_Tools') || '',
    mitigationControl: attrs.get('Mitigation_Control') || '',
    responsibility: attrs.get('Responsibility') || '',
    securityOverrideGuidance: attrs.get('Security_Override_Guidance') || '',
    checkContentRef: attrs.get('Check_Content_Ref') || 'M',
    stigRef: attrs.get('STIGRef') || '',
    targetKey: attrs.get('TargetKey') || '',
    stigUuid: attrs.get('STIG_UUID') || '',
    groupTitle: attrs.get('Group_Title') || '',
    class: attrs.get('Class') || 'Unclass'
  }
}

export function parseCkl(xmlContent: string, filePath: string): Checklist {
  const doc = xmlParser.parse(xmlContent) as Record<string, unknown>
  const checklist = doc['CHECKLIST'] as Record<string, unknown>

  // Parse asset
  const assetNode = checklist['ASSET'] as Record<string, unknown> | undefined
  const asset: ChecklistAsset = assetNode
    ? {
        role: getText(assetNode['ROLE']) || 'None',
        assetType: getText(assetNode['ASSET_TYPE']) || 'Computing',
        hostName: getText(assetNode['HOST_NAME']),
        hostIp: getText(assetNode['HOST_IP']),
        hostMac: getText(assetNode['HOST_MAC']),
        hostFqdn: getText(assetNode['HOST_FQDN']),
        techArea: getText(assetNode['TECH_AREA']),
        targetKey: getText(assetNode['TARGET_KEY']),
        webOrDatabase: getText(assetNode['WEB_OR_DATABASE']) === 'true',
        webDbSite: getText(assetNode['WEB_DB_SITE']),
        webDbInstance: getText(assetNode['WEB_DB_INSTANCE'])
      }
    : defaultAsset()

  const stigsNode = checklist['STIGS'] as Record<string, unknown>
  const iStigArray = (stigsNode?.['iSTIG'] || []) as Record<string, unknown>[]
  const iStig = iStigArray[0] || {}

  // Parse STIG info
  const stigInfoNode = iStig['STIG_INFO'] as Record<string, unknown> | undefined
  const siData = (stigInfoNode?.['SI_DATA'] || []) as Record<string, unknown>[]

  const benchmarkId = getSiData(siData, 'stigid') || 'unknown'
  const title = getSiData(siData, 'title') || benchmarkId
  const version = getSiData(siData, 'version') || '1'
  const releaseInfo = getSiData(siData, 'releaseinfo') || ''
  const filename = getSiData(siData, 'filename') || ''
  const relMatch = releaseInfo.match(/Release:\s*(\d+)/i)
  const dateMatch = releaseInfo.match(/Benchmark Date:\s*(.+)/i)

  const vulnArray = (iStig['VULN'] || []) as Record<string, unknown>[]

  const rules: StigRule[] = []
  const findings = new Map<string, ChecklistFinding>()

  for (const vuln of vulnArray) {
    const stigDataArray = (vuln['STIG_DATA'] || []) as Record<string, unknown>[]
    const attrs = new Map<string, string>()
    for (const sd of stigDataArray) {
      const attrName = getText(sd['VULN_ATTRIBUTE'])
      const attrData = getText(sd['ATTRIBUTE_DATA'])
      attrs.set(attrName, attrData)
    }

    const rule = buildMinimalRule(vuln, attrs)
    rules.push(rule)

    const status = parseFindingStatus(getText(vuln['STATUS']))
    const finding: ChecklistFinding = {
      ruleId: rule.id,
      vulnId: rule.vulnId,
      status,
      findingDetails: getText(vuln['FINDING_DETAILS']),
      comments: getText(vuln['COMMENTS']),
      severityOverride: parseSeverityOverride(getText(vuln['SEVERITY_OVERRIDE'])),
      severityJustification: getText(vuln['SEVERITY_JUSTIFICATION'])
    }
    findings.set(rule.vulnId, finding)
  }

  const benchmark: StigBenchmark = {
    id: benchmarkId,
    title,
    description: getSiData(siData, 'description') || '',
    version,
    release: relMatch ? relMatch[1] : '',
    releaseDate: dateMatch ? dateMatch[1].trim() : '',
    filename,
    uuid: getSiData(siData, 'uuid') || crypto.randomUUID(),
    notice: getSiData(siData, 'notice') || 'terms-of-use',
    rules
  }

  return {
    id: crypto.randomUUID(),
    benchmark,
    asset,
    findings,
    filePath,
    isDirty: false
  }
}
