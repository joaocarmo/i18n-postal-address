import type { TransformFunction } from './types/address-format.js'
import { toComparable } from './utils.js'

export const addCommaAfter: TransformFunction = (value) => {
  if (value && typeof value === 'string' && !value.endsWith(',')) {
    return `${value},`
  }

  return value
}

// Ignores case and accents, so a Romanian cedilla matches the comma below.
export const omitIfSameAsCity: TransformFunction = (value, address) => {
  if (
    typeof value === 'string' &&
    typeof address?.city === 'string' &&
    toComparable(value) === toComparable(address.city)
  ) {
    return ''
  }

  return value
}

/**
 * Omits the province when the postal code is a full Argentine CPA, such as
 * C1043AAZ, which already encodes it.
 */
export const omitIfArgentineCpa: TransformFunction = (value, address) => {
  if (
    /^[A-Z]\d{4}[A-Z]{3}$/i.test(
      address?.postalCode?.replace(/[\s-]/g, '') ?? '',
    )
  ) {
    return ''
  }

  return value
}

export const capitalize: TransformFunction = (value) => {
  if (typeof value === 'string') {
    return value.toUpperCase()
  }

  return value
}

/**
 * @deprecated No built-in format uses it. The next major version removes it.
 * Use a custom transform function instead.
 */
export const capitalizeWhenTwo: TransformFunction = (value) => {
  if (value && typeof value === 'string' && value.length === 2) {
    return value.toUpperCase()
  }

  return value
}

/**
 * @deprecated No built-in format uses it. The next major version removes it.
 * Use a custom transform function instead.
 */
export const pascalCase: TransformFunction = (value) => {
  if (typeof value === 'string') {
    return value.replace(
      /(\w)(\w*)/g,
      (g0, g1, g2) => g1.toUpperCase() + g2.toLowerCase(),
    )
  }

  return value
}
