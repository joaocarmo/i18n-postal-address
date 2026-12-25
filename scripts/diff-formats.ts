import { readFileSync, realpathSync, writeFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import * as formats from '../lib/formats/index.js'

const addressFormats = { ...formats }

const SCRIPT_DIR = dirname(fileURLToPath(import.meta.url))
const TRANSFORMED_PATH = resolve(SCRIPT_DIR, '.cache/transformed-formats.json')
const PROPOSED_PATH = resolve(SCRIPT_DIR, '.cache/proposed-formats.json')

type FormatPart =
  string | { attribute: string; transforms?: unknown[]; separator?: string }

interface FormatEntry {
  default: {
    array: FormatPart[][]
  }
}

function normalizeTransform(t: unknown): string {
  if (typeof t === 'string') return t
  if (typeof t === 'function') return t.name || 'unknown'
  return String(t)
}

export function normalizePart(part: FormatPart): string {
  if (typeof part === 'string') return part
  const transforms = (part.transforms ?? [])
    .map(normalizeTransform)
    .sort()
    .join(',')
  const separator =
    part.separator === undefined
      ? ''
      : `{sep=${JSON.stringify(part.separator)}}`
  return `${part.attribute}${transforms ? `[${transforms}]` : ''}${separator}`
}

export function normalizeFormat(format: FormatPart[][]): string {
  return format.map((line) => line.map(normalizePart).join(' | ')).join('\n')
}

// Fields that may differ by design:
// - companyName: present in default but not personal types
// - careOf: injected by transform but may not match position exactly
// - honorificSuffix: our value-add, not in Google data
const standaloneIgnored = new Set(['companyName', 'careOf'])
const inlineIgnored = new Set(['honorificSuffix'])

const filterIgnored = (format: FormatPart[][]) =>
  format
    .filter(
      (line) =>
        !(
          line.length === 1 &&
          typeof line[0] === 'string' &&
          standaloneIgnored.has(line[0])
        ),
    )
    .map((line) =>
      line.filter((p) => !(typeof p === 'string' && inlineIgnored.has(p))),
    )

/**
 * Checks whether 2 formats are equal, also after leaving out the fields that
 * may differ by design.
 */
export function formatsMatch(
  google: FormatPart[][],
  existing: FormatPart[][],
): boolean {
  return (
    normalizeFormat(google) === normalizeFormat(existing) ||
    normalizeFormat(filterIgnored(google)) ===
      normalizeFormat(filterIgnored(existing))
  )
}

export function formatLine(line: FormatPart[]): string {
  return (
    '  [' +
    line
      .map((p) => {
        if (typeof p === 'string') return `'${p}'`
        const transforms = (p.transforms ?? [])
          .map(normalizeTransform)
          .join(', ')
        const options = [
          transforms && `transforms: [${transforms}]`,
          p.separator !== undefined &&
            `separator: ${JSON.stringify(p.separator)}`,
        ].filter(Boolean)
        return options.length > 0
          ? `{ attribute: '${p.attribute}', ${options.join(', ')} }`
          : `'${p.attribute}'`
      })
      .join(', ') +
    ']'
  )
}

function printFormat(label: string, format: FormatPart[][]) {
  console.log(`  ${label}:`)
  for (const line of format) {
    console.log(`    ${formatLine(line)}`)
  }
}

function getExistingDefaultArray(cc: string): FormatPart[][] | null {
  const country = (
    addressFormats as Record<
      string,
      { default?: string } & Record<string, { array?: FormatPart[][] }>
    >
  )[cc]
  if (!country) return null
  const defaultFmt = country[country.default ?? 'local']
  if (!defaultFmt?.array) return null
  return defaultFmt.array
}

function main() {
  const raw = readFileSync(TRANSFORMED_PATH, 'utf-8')
  const transformed: Record<string, FormatEntry> = JSON.parse(raw)

  const allCodes = new Set([
    ...Object.keys(transformed),
    ...Object.keys(addressFormats),
  ])

  const matches: string[] = []
  const differs: string[] = []
  const missing: string[] = []
  const extra: string[] = []

  for (const cc of [...allCodes].sort()) {
    const google = transformed[cc]?.default?.array
    const existing = getExistingDefaultArray(cc)

    if (google && existing) {
      if (formatsMatch(google, existing)) {
        matches.push(cc)
      } else {
        differs.push(cc)
      }
    } else if (google && !existing) {
      missing.push(cc)
    } else if (!google && existing) {
      extra.push(cc)
    }
  }

  // Print results
  console.log(`\n=== ADDRESS FORMAT DIFF ===\n`)
  console.log(
    `Match: ${matches.length} | Differs: ${differs.length} | Missing: ${missing.length} | Extra: ${extra.length}\n`,
  )

  if (matches.length > 0) {
    console.log(`--- MATCH (${matches.length}) ---`)
    console.log(matches.join(', '))
    console.log()
  }

  if (differs.length > 0) {
    console.log(`--- DIFFERS (${differs.length}) ---`)
    for (const cc of differs) {
      console.log(`\n[${cc}]`)
      const existing = getExistingDefaultArray(cc)
      const google = transformed[cc]?.default?.array
      if (existing) printFormat('Existing', existing)
      if (google) printFormat('Google', google)
    }
    console.log()
  }

  if (missing.length > 0) {
    console.log(`--- MISSING (${missing.length}) ---`)
    for (const cc of missing) {
      console.log(`\n[${cc}]`)
      const google = transformed[cc]?.default?.array
      if (google) printFormat('Google', google)
    }
    console.log()
  }

  if (extra.length > 0) {
    console.log(`--- EXTRA (in library, not in Google) ---`)
    console.log(extra.join(', '))
    console.log()
  }

  // Write proposed formats
  writeFileSync(PROPOSED_PATH, JSON.stringify(transformed, null, 2))
  console.log(`Proposed formats written to ${PROPOSED_PATH}`)
}

// The URL is encoded and resolves symlinks, so compare it with the real path.
if (import.meta.url === pathToFileURL(realpathSync(process.argv[1])).href) {
  main()
}
