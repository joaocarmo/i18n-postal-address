import objectInitialState from './object-initial-state.js'
import PostalAddressError from './postal-address-error.js'
import type {
  AcceptAddressFormat,
  AddressFormatOptions,
  AddressFormatPart,
  AddressObject,
  DeepReadonly,
  FormatScripts,
  AddressParts,
} from './types/address-format.js'

/**
 * Returns the value without case or accents, which do not distinguish 2 names.
 */
export const toComparable = (value: string): string =>
  value.normalize('NFD').replace(/\p{M}/gu, '').trim().toLowerCase()

/**
 * Checks that a value is an array. Unlike `Array.isArray()`, keeps the element
 * type of a read-only array.
 */
export const isArray = Array.isArray as (
  value: unknown,
) => value is readonly unknown[]

/**
 * Returns `latin` when the likely script of a BCP 47 language tag is Latin,
 * else `local`. Throws a `PostalAddressError` for a tag that is not valid.
 */
export const scriptOfLanguage = (language: string): FormatScripts => {
  let script: string | undefined
  try {
    script = new Intl.Locale(language).maximize().script
  } catch {
    throw new PostalAddressError(
      `Language "${language}" is not a valid BCP 47 tag`,
    )
  }
  return script === 'Latn' ? 'latin' : 'local'
}

export const allowedTokens = Object.keys(objectInitialState)

export const constructInitialObject = (
  presetState?: Partial<AddressObject>,
): AddressObject => {
  const initialState: AddressObject = { ...objectInitialState }

  ;(Object.keys(initialState) as AddressParts[]).forEach((key) => {
    const value = presetState?.[key]
    if (typeof value === 'string') {
      initialState[key] = value.trim()
    }
  })

  return initialState
}

export const containsValidTokens = (format: AcceptAddressFormat): boolean =>
  isArray(format)
    ? format.every((row) =>
        row.every((cell) => {
          const attribute = typeof cell === 'object' ? cell.attribute : cell
          return allowedTokens.includes(attribute as string)
        }),
      )
    : false

const allowedPartKeys = new Set(['attribute', 'separator', 'transforms'])

/**
 * Checks 1 part of a format. `null` counts as absent, for an option and for
 * an entry of `transforms`, as the parser treats it.
 */
const isValidPart = (part: unknown): boolean => {
  if (typeof part === 'string') {
    return true
  }

  if (typeof part !== 'object' || part === null) {
    return false
  }

  const { attribute, separator, transforms } =
    part as Partial<AddressFormatOptions>

  return (
    Object.keys(part).every((key) => allowedPartKeys.has(key)) &&
    typeof attribute === 'string' &&
    (separator == null || typeof separator === 'string') &&
    (transforms == null ||
      (isArray(transforms) &&
        Array.from(transforms).every(
          (transform) => transform == null || typeof transform === 'function',
        )))
  )
}

export const isValidFormat = (format: AcceptAddressFormat): boolean =>
  isArray(format) &&
  isArray(format[0]) &&
  format[0].length > 0 &&
  // Array.from() turns holes into undefined, which every() would skip.
  Array.from(format).every(
    (line) => isArray(line) && Array.from(line).every(isValidPart),
  )

const invalidFormatMessage =
  'each part must be a string or an object with a string attribute, an optional string separator and an optional array of functions as transforms'

/**
 * Throws a `PostalAddressError` when a format is invalid or contains invalid
 * tokens.
 */
export const assertValidFormat: (
  format: AcceptAddressFormat,
  label: string,
) => asserts format is DeepReadonly<AddressFormatPart[][]> = (
  format,
  label,
) => {
  if (!isValidFormat(format)) {
    throw new PostalAddressError(`${label} is invalid: ${invalidFormatMessage}`)
  }

  if (!containsValidTokens(format)) {
    throw new PostalAddressError(`${label} contains invalid tokens`)
  }
}

/**
 * Returns a deep copy of a format and shares the transform functions.
 * Keeps a `transforms` value that is not an array, which the parser ignores.
 */
export const copyFormat = (
  format: DeepReadonly<AddressFormatPart[][]>,
): AddressFormatPart[][] =>
  format.map((line) =>
    line.map((part) =>
      typeof part === 'object'
        ? // The type does not show that a `transforms` array is replaced by a copy.
          ({
            ...part,
            ...(isArray(part.transforms) && {
              transforms: [...part.transforms],
            }),
          } as AddressFormatOptions)
        : part,
    ),
  )
