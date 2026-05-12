import { XMLParser } from 'fast-xml-parser'
import { StigBenchmark, StigRule, Severity } from '../types/stig'

const xmlParser = new XMLParser({
  ignoreAttributes: false,
  attributeNamePrefix: '@_',
  textNodeName: '#text',
  parseAttributeValue: false,
  trimValues: true,
  parseTagValue: false,
  // Strip namespace prefixes
  transformTagName: (name: string) => name.replace(/^[^:]+:/, ''),
  isArray: (name) => ['Group', 'Rule', 'ident', 'check', 'fixtext', 'SI_DATA', 'VULN', 'STIG_DATA'].includes(name)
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

function parseSeverity(raw: string | undefined): Severity {
  switch ((raw || '').toLowerCase()) {
    case 'high': return 'high'
    case 'medium': return 'medium'
    case 'low': return 'low'
    default: return 'unknown'
  }
}

function extractDescription(descNode: unknown): string {
  const raw = getText(descNode)
  // XCCDF descriptions often embed pseudo-XML like <VulnDiscussion>...</VulnDiscussion>
  // Strip those tags and return plain text
  return raw
    .replace(/<VulnDiscussion>([\s\S]*?)<\/VulnDiscussion>/i, '$1')
    .replace(/<[^>]+>/g, '')
    .trim()
}

function extractVulnDiscussion(descNode: unknown): string {
  const raw = getText(descNode)
  const match = raw.match(/<VulnDiscussion>([\s\S]*?)<\/VulnDiscussion>/i)
  if (match) return match[1].trim()
  return extractDescription(descNode)
}

function parseRule(group: Record<string, unknown>): StigRule | null {
  const groupId = getText(group['@_id']) || ''
  const ruleNode = (group['Rule'] as Record<string, unknown>[] | undefined)?.[0]
  if (!ruleNode) return null

  const ruleId = getText(ruleNode['@_id']) || ''
  const severity = parseSeverity(getText(ruleNode['@_severity']))
  const weight = getText(ruleNode['@_weight']) || '10.0'
  const title = getText(ruleNode['title']) || ''

  const descNode = ruleNode['description']
  const description = extractVulnDiscussion(descNode)

  // Check content
  let checkContent = ''
  let checkContentRef = 'M'
  const checkNodes = ruleNode['check'] as Record<string, unknown>[] | undefined
  if (checkNodes?.length) {
    const checkNode = checkNodes[0]
    checkContent = getText(checkNode['check-content']) || getText(checkNode['checkContent']) || ''
    const refNode = checkNode['check-content-ref'] as Record<string, unknown> | undefined
    if (refNode) checkContentRef = getText(refNode['@_name']) || 'M'
  }

  // Fix text
  let fixText = ''
  const fixNodes = ruleNode['fixtext'] as Record<string, unknown>[] | undefined
  if (fixNodes?.length) {
    fixText = getText(fixNodes[0])
  }

  // CCI references
  const cciRefs: string[] = []
  const identNodes = ruleNode['ident'] as unknown[] | undefined
  if (identNodes) {
    for (const ident of identNodes) {
      const val = getText(ident)
      if (val.startsWith('CCI-')) cciRefs.push(val)
    }
  }

  // Rule version (STIG ID like RHEL-09-211010)
  const ruleVersion = getText(ruleNode['version']) || ''

  // Group title (SRG reference)
  const groupTitle = getText(group['title']) || ''

  return {
    id: ruleId,
    vulnId: groupId,
    ruleVersion,
    title,
    severity,
    weight,
    description,
    checkContent,
    fixText,
    iaControls: '',
    cciRefs,
    falsePositives: '',
    falseNegatives: '',
    documentable: false,
    mitigations: '',
    potentialImpact: '',
    thirdPartyTools: '',
    mitigationControl: '',
    responsibility: '',
    securityOverrideGuidance: '',
    checkContentRef,
    stigRef: '',
    targetKey: '',
    stigUuid: '',
    groupTitle,
    class: 'Unclass'
  }
}

export function parseXccdf(xmlContent: string, filename: string): StigBenchmark {
  const doc = xmlParser.parse(xmlContent) as Record<string, unknown>

  // Handle top-level namespace variations
  const benchmark =
    (doc['Benchmark'] as Record<string, unknown>) ||
    (doc['xccdf:Benchmark'] as Record<string, unknown>) ||
    (doc['cdf:Benchmark'] as Record<string, unknown>) ||
    doc

  const id = getText(benchmark['@_id']) || filename.replace(/\.xml$/i, '')
  const title = getText(benchmark['title']) || id
  const descRaw = getText(benchmark['description']) || ''
  const description = descRaw.replace(/<[^>]+>/g, '').trim()
  const version = getText(benchmark['version']) || '1'

  // Release info from plain-text or status element
  let release = ''
  let releaseDate = ''
  const plainText = getText(benchmark['plain-text'])
  if (plainText) {
    const relMatch = plainText.match(/Release:\s*(\d+)/i)
    const dateMatch = plainText.match(/Benchmark Date:\s*([^\n]+)/i)
    if (relMatch) release = relMatch[1]
    if (dateMatch) releaseDate = dateMatch[1].trim()
  }

  const groups = benchmark['Group'] as Record<string, unknown>[] | undefined
  const rules: StigRule[] = []

  if (groups) {
    for (const group of groups) {
      const rule = parseRule(group)
      if (rule) rules.push(rule)
    }
  }

  return {
    id,
    title,
    description,
    version,
    release,
    releaseDate,
    filename,
    uuid: crypto.randomUUID(),
    notice: 'terms-of-use',
    rules
  }
}
