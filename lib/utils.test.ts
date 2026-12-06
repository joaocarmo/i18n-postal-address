import {
  allowedTokens,
  constructInitialObject,
  containsValidTokens,
  copyFormat,
  isValidFormat,
} from './utils.js'
import objectInitialState from './object-initial-state.js'
import type { AddressFormatPart } from './types/address-format.js'

describe('test the allowed tokens', () => {
  it('should be an array of strings', () => {
    expect(Array.isArray(allowedTokens)).toBe(true)
    expect(allowedTokens.length).toBeGreaterThan(0)
    expect(typeof allowedTokens[0]).toBe('string')
  })
})

describe('test the token validator fn', () => {
  const formats: [string, unknown, boolean][] = [
    ['invalid', [['string']], false],
    ['invalid', [[{ attribute: 'string' }]], false],
    [
      'valid',
      [
        [{ attribute: 'familyName' }, 'givenName'],
        ['city', 'postalCode'],
        ['country'],
      ],
      true,
    ],
  ]

  it.each(formats)('testing %s format: %s', (description, format, expected) => {
    expect(containsValidTokens(format as AddressFormatPart[][])).toBe(expected)
  })
})

describe('test the format validator fn', () => {
  const formats: [string, unknown, boolean][] = [
    ['invalid', undefined, false],
    ['invalid', null, false],
    ['invalid', 1, false],
    ['invalid', 'string', false],
    ['invalid', {}, false],
    ['invalid', [], false],
    ['invalid', ['string'], false],
    ['invalid', [{ attribute: 'string' }], false],
    ['invalid', [[{}]], false],
    ['invalid', [[{ attribute: 'city', separator: 5 }]], false],
    ['invalid', [[{ attribute: 'city', transforms: 'capitalize' }]], false],
    ['invalid', [[{ attribute: 'city', transforms: ['capitalize'] }]], false],
    ['invalid', [['city'], [1]], false],
    ['invalid', [['city'], [null]], false],
    ['invalid', [['city'], 'postalCode'], false],
    ['invalid', [[{ attribute: 'city', transform: [] }]], false],
    ['invalid', [new Array(1)], false],
    ['invalid', Object.assign([['city']], { 2: ['country'] }), false],
    ['valid', [['string']], true],
    ['valid', [[{ attribute: 'string' }]], true],
    [
      'valid',
      [[{ attribute: 'city', separator: null, transforms: [undefined] }]],
      true,
    ],
    [
      'valid',
      [
        ['givenName', { attribute: 'familyName', separator: '' }],
        [{ attribute: 'city', transforms: [(value: string) => value] }],
      ],
      true,
    ],
  ]

  it.each(formats)('testing %s format: %s', (description, format, expected) => {
    expect(isValidFormat(format as AddressFormatPart[][])).toBe(expected)
  })
})

describe('constructInitialObject', () => {
  it('should ignore unknown keys and values that are not strings', () => {
    const presetState = {
      city: 'Porto',
      postalCode: 4000,
      unknown: 'value',
    } as unknown as Parameters<typeof constructInitialObject>[0]

    expect(constructInitialObject(presetState)).toEqual({
      ...objectInitialState,
      city: 'Porto',
    })
  })

  it('should trim the values', () => {
    expect(constructInitialObject({ city: ' Porto ' }).city).toBe('Porto')
  })
})

describe('containsValidTokens', () => {
  it('should reject a format that is not an array', () => {
    expect(
      containsValidTokens('city' as unknown as AddressFormatPart[][]),
    ).toBe(false)
  })
})

describe('copyFormat', () => {
  it('should copy the lines, parts and transform lists and share the functions', () => {
    const transform = (value: string) => value.toUpperCase()
    const format: AddressFormatPart[][] = [
      ['city', { attribute: 'postalCode', separator: '-' }],
      [{ attribute: 'country', transforms: [transform] }],
    ]
    const copy = copyFormat(format)

    copy.push(['jobTitle'])
    copy[0].push('state')
    copy.flat().forEach((part) => {
      if (typeof part === 'object') {
        part.separator = ','
        part.transforms?.push(() => 'changed')
      }
    })

    expect(format).toEqual([
      ['city', { attribute: 'postalCode', separator: '-' }],
      [{ attribute: 'country', transforms: [transform] }],
    ])
    expect(copy[0][1]).not.toHaveProperty('transforms')
    expect((copy[1][0] as { transforms: unknown[] }).transforms[0]).toBe(
      transform,
    )
  })

  it('should keep a transforms value that is not an array', () => {
    const transform = (value: string) => value.toUpperCase()
    const format = [
      [{ attribute: 'city', transforms: transform }],
    ] as unknown as AddressFormatPart[][]

    expect(copyFormat(format)).toEqual([
      [{ attribute: 'city', transforms: transform }],
    ])
  })
})
