import { readFileSync, realpathSync, writeFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import * as formats from '../lib/formats/index.js'

const addressFormats = { ...formats }

const SCRIPT_DIR = dirname(fileURLToPath(import.meta.url))
const TRANSFORMED_PATH = resolve(SCRIPT_DIR, '.cache/transformed-formats.json')
const PROPOSED_PATH = resolve(SCRIPT_DIR, '.cache/proposed-formats.json')

type FormatPart =
  | string
  | { attribute: string; transforms?: unknown[]; separator?: string }

type Script = 'local' | 'latin'

type FormatEntry = Partial<Record<Script, { array: FormatPart[][] }>>

function normalizeTransform(t: unknown): string {
  if (typeof t === 'string') return t
  if (typeof t === 'function') return t.name || 'unknown'
  return String(t)
}

export function normalizePart(part: FormatPart): string {
  if (typeof part === 'string') return part
  const transforms = (part.transforms ?? [])
    .map(normalizeTransform)
    .toSorted()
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

/**
 * Sorts each country and script into matches, differences, formats missing
 * from the library and formats the library has beyond Google's.
 */
export function compareFormats(
  library: Record<string, FormatEntry>,
  transformed: Record<string, FormatEntry>,
) {
  const allCodes = new Set([
    ...Object.keys(transformed),
    ...Object.keys(library),
  ])

  const matches: string[] = []
  const differs: string[] = []
  const missing: string[] = []
  const extra: string[] = []
  // Each script compares with Google's format for it: local with fmt, latin with lfmt.
  const pairs = new Map<
    string,
    { google?: FormatPart[][]; existing: FormatPart[][] | null }
  >()

  for (const cc of [...allCodes].toSorted()) {
    for (const script of ['local', 'latin'] as const) {
      const google = transformed[cc]?.[script]?.array
      const existing = library[cc]?.[script]?.array ?? null
      // A Latin-script format compares only where both sides have one.
      if (script === 'latin' && !(google && existing)) continue
      const label = script === 'local' ? cc : `${cc} latin`
      pairs.set(label, { google, existing })

      if (google && existing) {
        if (formatsMatch(google, existing)) {
          matches.push(label)
        } else {
          differs.push(label)
        }
      } else if (google && !existing) {
        missing.push(label)
      } else if (!google && existing) {
        extra.push(label)
      }
    }
  }

  return { matches, differs, missing, extra, pairs }
}

function main() {
  const raw = readFileSync(TRANSFORMED_PATH, 'utf-8')
  const transformed: Record<string, FormatEntry> = JSON.parse(raw)

  const { matches, differs, missing, extra, pairs } = compareFormats(
    addressFormats as unknown as Record<string, FormatEntry>,
    transformed,
  )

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
    for (const label of differs) {
      console.log(`\n[${label}]`)
      const { existing, google } = pairs.get(label) ?? { existing: null }
      if (existing) printFormat('Existing', existing)
      if (google) printFormat('Google', google)
    }
    console.log()
  }

  if (missing.length > 0) {
    console.log(`--- MISSING (${missing.length}) ---`)
    for (const label of missing) {
      console.log(`\n[${label}]`)
      const { google } = pairs.get(label) ?? { existing: null }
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
