import type { TransformFunction } from './types/address-format.js'

export const addCommaAfter: TransformFunction = (value) => {
  if (value && typeof value === 'string' && !value.endsWith(',')) {
    return `${value},`
  }

  return value
}

// In the formats that use it, a region and a city that differ only by accents
// are the same place. Dropping the marks also matches a Romanian cedilla
// with the correct comma below.
const comparable = (value: string) =>
  value.normalize('NFD').replace(/\p{M}/gu, '').trim().toLowerCase()

export const omitIfSameAsCity: TransformFunction = (value, address) => {
  if (
    typeof value === 'string' &&
    typeof address?.city === 'string' &&
    comparable(value) === comparable(address.city)
  ) {
    return ''
  }

  return value
}

// A full Argentine postal code (CPA), such as C1043AAZ, already encodes the province.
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
