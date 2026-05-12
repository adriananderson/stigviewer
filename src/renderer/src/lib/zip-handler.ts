import JSZip from 'jszip'
import { parseXccdf } from './xccdf-parser'
import { StigBenchmark } from '../types/stig'

export async function loadStigFromBuffer(
  buffer: ArrayBuffer | Buffer,
  filename: string
): Promise<StigBenchmark[]> {
  const lower = filename.toLowerCase()

  if (lower.endsWith('.zip')) {
    return loadFromZip(buffer)
  }

  if (lower.endsWith('.xml')) {
    const text = new TextDecoder('utf-8').decode(buffer)
    if (isXccdfContent(text)) {
      return [parseXccdf(text, filename)]
    }
    throw new Error(`File "${filename}" does not appear to be a valid XCCDF file.`)
  }

  throw new Error(`Unsupported file type: ${filename}`)
}

function isXccdfContent(text: string): boolean {
  return (
    text.includes('<Benchmark') ||
    text.includes('xccdf') ||
    text.includes('checklists.nist.gov')
  )
}

async function loadFromZip(buffer: ArrayBuffer | Buffer): Promise<StigBenchmark[]> {
  const zip = await JSZip.loadAsync(buffer)
  const benchmarks: StigBenchmark[] = []

  const xmlFiles = Object.values(zip.files).filter(
    (f) => !f.dir && f.name.toLowerCase().endsWith('.xml')
  )

  if (xmlFiles.length === 0) {
    throw new Error('No XML files found inside the ZIP archive.')
  }

  for (const file of xmlFiles) {
    try {
      const text = await file.async('text')
      if (isXccdfContent(text)) {
        const name = file.name.split('/').pop() || file.name
        benchmarks.push(parseXccdf(text, name))
      }
    } catch {
      // Skip non-XCCDF XML files silently
    }
  }

  if (benchmarks.length === 0) {
    throw new Error('No valid XCCDF/STIG files found inside the ZIP archive.')
  }

  return benchmarks
}
