import { readFileSync, realpathSync, writeFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const SCRIPT_DIR = dirname(fileURLToPath(import.meta.url))
const INPUT_PATH = resolve(SCRIPT_DIR, '.cache/google-formats.json')
const OUTPUT_PATH = resolve(SCRIPT_DIR, '.cache/transformed-formats.json')

type AddressFormatPart =
  | string
  | { attribute: string; transforms?: string[]; separator?: string }

interface GoogleAddressData {
  key: string
  fmt?: string
  lfmt?: string
  upper?: string
  state_name_type?: string
  locality_name_type?: string
  sublocality_name_type?: string
}

interface TransformedFormat {
  default: 'local'
  local: { array: AddressFormatPart[][] }
  latin?: { array: AddressFormatPart[][] }
}

const STATE_TYPE_MAP: Record<string, string> = {
  state: 'state',
  province: 'province',
  prefecture: 'prefecture',
  do_si: 'do',
  oblast: 'region',
  emirate: 'region',
  county: 'region',
  department: 'region',
  district: 'region',
  island: 'region',
  parish: 'region',
  area: 'region',
}

/**
 * Korean formats split the dependent locality into gu and dong. Other
 * countries use dependentLocality.
 */
const KOREAN_SUBLOCALITY_MAP: Record<string, string> = {
  district: 'gu',
  neighborhood: 'dong',
}

const KOREAN_COUNTRIES = new Set(['KR', 'KP'])

const TOKEN_TO_UPPER_CODE: Record<string, string> = {
  '%N': 'N',
  '%O': 'O',
  '%A': 'A',
  '%D': 'D',
  '%C': 'C',
  '%S': 'S',
  '%Z': 'Z',
}

function resolveField(token: string, data: GoogleAddressData): string | null {
  switch (token) {
    case '%C':
      return 'city'
    case '%S':
      return STATE_TYPE_MAP[data.state_name_type ?? 'state'] ?? 'state'
    case '%Z':
      return 'postalCode'
    case '%D': {
      if (KOREAN_COUNTRIES.has(data.key)) {
        return (
          KOREAN_SUBLOCALITY_MAP[data.sublocality_name_type ?? ''] ??
          'dependentLocality'
        )
      }
      return 'dependentLocality'
    }
    default:
      return null
  }
}

function shouldUppercase(token: string, upperStr: string): boolean {
  const code = TOKEN_TO_UPPER_CODE[token]
  return code !== undefined && upperStr.includes(code)
}

function wrapField(
  field: string,
  transforms: string[],
  separator: string | undefined,
): AddressFormatPart {
  if (transforms.length === 0 && separator === undefined) return field
  return {
    attribute: field,
    ...(transforms.length > 0 && { transforms }),
    ...(separator !== undefined && { separator }),
  }
}

interface TokenMatch {
  token: string
  trailingLiteral: string
  // No text at all between this token and the one before, such as %S%C.
  joined: boolean
}

function tokenize(segment: string): TokenMatch[] {
  const matches: { token: string; index: number }[] = []
  const tokenRegex = /%[A-Z]/g
  let match: RegExpExecArray | null

  while ((match = tokenRegex.exec(segment)) !== null) {
    matches.push({ token: match[0], index: match.index })
  }

  return matches.map((m, i) => {
    const tokenEnd = m.index + 2
    const nextStart =
      i + 1 < matches.length ? matches[i + 1].index : segment.length
    const trailing = segment.slice(tokenEnd, nextStart).trim()
    const joined = i > 0 && matches[i - 1].index + 2 === m.index
    return { token: m.token, trailingLiteral: trailing, joined }
  })
}

// %A adds address1. The caller adds address2 as a separate line.
const FIXED_PARTS: Record<string, string[]> = {
  '%N': ['honorificPrefix', 'givenName', 'additionalName', 'familyName'],
  '%O': ['companyName'],
  '%A': ['address1'],
}

export function parseFmtLine(
  segment: string,
  data: GoogleAddressData,
): AddressFormatPart[] {
  const parts: AddressFormatPart[] = []
  const upperStr = data.upper ?? ''
  // A part joins the one before only if the token before printed a part.
  let previousPrinted = false
  // A comma after a field prints as the separator of the next part.
  let commaBefore = false

  for (const { token, trailingLiteral, joined } of tokenize(segment)) {
    const separator =
      joined && previousPrinted ? '' : commaBefore ? ', ' : undefined
    previousPrinted = false
    commaBefore = false

    if (token === '%X') continue // skip sorting code

    const fixed = FIXED_PARTS[token]
    if (fixed) {
      const [first, ...rest] = fixed
      parts.push(wrapField(first, [], separator), ...rest)
      previousPrinted = true
      continue
    }

    const field = resolveField(token, data)
    if (!field) continue

    const transforms: string[] = []
    if (shouldUppercase(token, upperStr)) transforms.push('capitalize')

    parts.push(wrapField(field, transforms, separator))
    previousPrinted = true
    commaBefore = trailingLiteral.startsWith(',')
  }

  return parts
}

export function transformCountry(
  data: GoogleAddressData,
): TransformedFormat | null {
  if (!data.fmt) return null

  const latin =
    data.lfmt && data.lfmt !== data.fmt
      ? { latin: { array: transformFmt(data.lfmt, data) } }
      : {}

  return {
    default: 'local',
    local: { array: transformFmt(data.fmt, data) },
    ...latin,
  }
}

function transformFmt(
  fmt: string,
  data: GoogleAddressData,
): AddressFormatPart[][] {
  const lines = fmt.split('%n')
  const result: AddressFormatPart[][] = []

  for (const line of lines) {
    if (!line.trim()) continue

    // Check if this line contains %A — if so, expand to address1 + address2
    if (line.includes('%A')) {
      const parts = parseFmtLine(line, data)
      if (parts.length > 0) {
        result.push(parts, ['address2'])
      }
      continue
    }

    const parts = parseFmtLine(line, data)
    if (parts.length > 0) result.push(parts)
  }

  // Inject careOf before the first address line
  const firstAddressIdx = result.findIndex((line) =>
    line.some(
      (p) =>
        p === 'address1' ||
        p === 'address2' ||
        (typeof p === 'object' &&
          (p.attribute === 'address1' || p.attribute === 'address2')),
    ),
  )
  const withCareOf =
    firstAddressIdx !== -1
      ? [
          ...result.slice(0, firstAddressIdx),
          ['careOf'] as AddressFormatPart[],
          ...result.slice(firstAddressIdx),
        ]
      : result

  // Add country line if not already present
  const hasCountry = withCareOf.some((line) =>
    line.some(
      (p) =>
        p === 'country' || (typeof p === 'object' && p.attribute === 'country'),
    ),
  )
  return hasCountry
    ? withCareOf
    : [...withCareOf, [{ attribute: 'country', transforms: ['capitalize'] }]]
}

function main() {
  const raw = readFileSync(INPUT_PATH, 'utf-8')
  const googleData: Record<string, GoogleAddressData> = JSON.parse(raw)

  const transformed: Record<string, TransformedFormat> = {}
  let count = 0

  for (const [cc, data] of Object.entries(googleData)) {
    const result = transformCountry(data)
    if (result) {
      transformed[cc] = result
      count++
    }
  }

  writeFileSync(OUTPUT_PATH, JSON.stringify(transformed, null, 2))
  console.log(`Transformed ${count} countries → ${OUTPUT_PATH}`)
}

// The URL is encoded and resolves symlinks, so compare it with the real path.
if (import.meta.url === pathToFileURL(realpathSync(process.argv[1])).href) {
  main()
}
