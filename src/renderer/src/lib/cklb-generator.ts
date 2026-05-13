import { Checklist, ChecklistFinding, defaultFinding } from '../types/stig'

function findingFor(vulnId: string, findings: Map<string, ChecklistFinding>): ChecklistFinding | undefined {
  return findings.get(vulnId)
}

function convertStatusToOriginal(status: string): string {
  // Convert internal status format back to original CKLB format
  switch (status) {
    case 'NotAFinding': return 'not_a_finding'
    case 'Not_Reviewed': return 'not_reviewed'
    case 'Not_Applicable': return 'not_applicable'
    case 'Open': return 'open'
    default: return status.toLowerCase().replace(/_/g, '_')
  }
}

export function generateCklb(checklist: Checklist): string {
  const { findings, _rawCklbData } = checklist

  // If we have the original raw data, use it and only update the changed fields
  if (_rawCklbData && typeof _rawCklbData === 'object') {
    const data = JSON.parse(JSON.stringify(_rawCklbData)) // Deep clone

    // Update only the finding-related fields in the rules
    if (data.stigs && Array.isArray(data.stigs)) {
      for (const stig of data.stigs) {
        if (stig.rules && Array.isArray(stig.rules)) {
          for (const rule of stig.rules) {
            const finding = findingFor(rule.group_id, findings)
            if (finding) {
              // Update only the editable fields
              rule.status = convertStatusToOriginal(finding.status)
              rule.finding_details = finding.findingDetails || ''
              rule.comments = finding.comments || ''
              if (finding.severityOverride) {
                rule.severity_override = finding.severityOverride
                rule.severity = finding.severityOverride
              } else {
                delete rule.severity_override
              }
              if (finding.severityJustification) {
                rule.severity_justification = finding.severityJustification
              } else {
                delete rule.severity_justification
              }
            }
          }
        }
      }
    }

    return JSON.stringify(data)
  }

  // Fallback: generate from scratch if no raw data (shouldn't happen for CKLB files)
  const { benchmark, asset, id } = checklist

  const rules = benchmark.rules.map((rule) => {
    const finding = findingFor(rule.vulnId, findings) || defaultFinding(rule)

    return {
      uuid: crypto.randomUUID(),
      stig_uuid: rule.stigUuid || benchmark.uuid,
      target_key: rule.targetKey || null,
      stig_ref: rule.stigRef || null,
      group_id: rule.vulnId,
      rule_id: rule.id,
      rule_id_src: `${rule.id}_rule`,
      weight: rule.weight,
      classification: rule.class || 'Unclass',
      severity: finding.severityOverride || rule.severity,
      rule_version: rule.ruleVersion,
      group_title: rule.groupTitle,
      rule_title: rule.title,
      fix_text: rule.fixText,
      false_positives: rule.falsePositives || null,
      false_negatives: rule.falseNegatives || null,
      discussion: rule.description,
      check_content: rule.checkContent,
      documentable: rule.documentable ? 'true' : 'false',
      mitigations: rule.mitigations || null,
      potential_impact: rule.potentialImpact || null,
      third_party_tools: rule.thirdPartyTools || null,
      mitigation_control: rule.mitigationControl || null,
      responsibility: rule.responsibility || null,
      security_override_guidance: rule.securityOverrideGuidance || null,
      check_content_ref: rule.checkContentRef || null,
      class: rule.class || null,
      ia_controls: rule.iaControls || null,
      status: convertStatusToOriginal(finding.status),
      finding_details: finding.findingDetails,
      comments: finding.comments
    }
  })

  const releaseInfo = `Release: ${benchmark.release} Benchmark Date: ${benchmark.releaseDate}`

  const cklbData = {
    title: '',
    id: id,
    active: false,
    mode: 1,
    has_path: true,
    target_data: {
      target_type: asset.assetType,
      host_name: asset.hostName,
      ip_address: asset.hostIp,
      mac_address: asset.hostMac,
      fqdn: asset.hostFqdn,
      comments: '',
      role: asset.role,
      is_web_database: asset.webOrDatabase,
      technology_area: asset.techArea,
      web_db_site: asset.webDbSite,
      web_db_instance: asset.webDbInstance
    },
    stigs: [
      {
        stig_name: benchmark.title,
        display_name: benchmark.title,
        stig_id: benchmark.id,
        version: parseInt(benchmark.version) || 1,
        release_info: releaseInfo,
        uuid: benchmark.uuid,
        reference_identifier: '0000',
        size: rules.length,
        rules: rules
      }
    ]
  }

  return JSON.stringify(cklbData)
}
