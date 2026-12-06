import objectInitialState from './object-initial-state.js'
import type {
  AcceptAddressFormat,
  AddressFormatOptions,
  AddressFormatPart,
  AddressObject,
} from './types/address-format.js'

export const allowedTokens = Object.keys(objectInitialState)

export const constructInitialObject = (
  presetState?: Partial<AddressObject>,
): AddressObject => {
  const initialState: AddressObject = { ...objectInitialState }
  const entries = Object.entries(presetState || {})

  entries.forEach(([key, value]) => {
    if (key in initialState && typeof value === 'string') {
      initialState[key] = value.trim()
    }
  })

  return initialState
}

export const containsValidTokens = (format: AcceptAddressFormat): boolean =>
  Array.isArray(format)
    ? format.every((row) =>
        row.every((cell) => {
          const attribute = typeof cell === 'object' ? cell.attribute : cell
          return allowedTokens.includes(attribute as string)
        }),
      )
    : false

const partKeys = new Set(['attribute', 'separator', 'transforms'])

const isValidPart = (cell: unknown): boolean => {
  if (typeof cell === 'string') {
    return true
  }

  if (typeof cell !== 'object' || cell === null) {
    return false
  }

  const { attribute, separator, transforms } =
    cell as Partial<AddressFormatOptions>

  return (
    Object.keys(cell).every((key) => partKeys.has(key)) &&
    typeof attribute === 'string' &&
    (separator == null || typeof separator === 'string') &&
    (transforms == null ||
      (Array.isArray(transforms) &&
        Array.from(transforms).every(
          (transform) => transform == null || typeof transform === 'function',
        )))
  )
}

// Array.from() turns holes into undefined, which every() would skip.
export const isValidFormat = (format: AcceptAddressFormat): boolean =>
  Array.isArray(format) &&
  Array.isArray(format[0]) &&
  format[0].length > 0 &&
  Array.from(format).every(
    (row) => Array.isArray(row) && Array.from(row).every(isValidPart),
  )

/**
 * Returns a deep copy of a format and shares the transform functions.
 * Keeps a `transforms` value that is not an array, which the parser ignores.
 */
export const copyFormat = (
  format: AddressFormatPart[][],
): AddressFormatPart[][] =>
  format.map((line) =>
    line.map((part) =>
      typeof part === 'object'
        ? {
            ...part,
            ...(Array.isArray(part.transforms) && {
              transforms: [...part.transforms],
            }),
          }
        : part,
    ),
  )
