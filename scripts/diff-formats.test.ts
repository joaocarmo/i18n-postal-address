import { capitalize, omitIfSameAsCity } from '../lib/address-transforms.js'
import {
  compareFormats,
  formatLine,
  formatsMatch,
  normalizeFormat,
  normalizePart,
} from './diff-formats.js'

describe('normalizePart', () => {
  it('should keep a string part as it is', () => {
    expect(normalizePart('city')).toBe('city')
  })

  it('should name transforms in sorted order, from strings or functions', () => {
    expect(
      normalizePart({
        attribute: 'city',
        transforms: ['omitIfSameAsCity', 'capitalize'],
      }),
    ).toBe('city[capitalize,omitIfSameAsCity]')
    expect(
      normalizePart({
        attribute: 'city',
        transforms: [omitIfSameAsCity, capitalize],
      }),
    ).toBe('city[capitalize,omitIfSameAsCity]')
  })

  it('should tell an empty separator from no separator', () => {
    expect(normalizePart({ attribute: 'city' })).toBe('city')
    expect(normalizePart({ attribute: 'city', separator: '' })).toBe(
      'city{sep=""}',
    )
  })
})

describe('normalizeFormat', () => {
  it('should join parts with pipes and lines with new lines', () => {
    expect(normalizeFormat([['postalCode', 'city'], ['country']])).toBe(
      'postalCode | city\ncountry',
    )
  })
})

describe('formatLine', () => {
  it('should print a transform function by name and escape the separator', () => {
    expect(
      formatLine([
        'postalCode',
        {
          attribute: 'city',
          transforms: [capitalize],
          separator: "'",
        },
      ]),
    ).toBe(
      `  ['postalCode', { attribute: 'city', transforms: [capitalize], separator: "'" }]`,
    )
  })

  it('should print an object part with no options as a string', () => {
    expect(formatLine([{ attribute: 'city' }])).toBe(`  ['city']`)
  })
})

describe('formatsMatch', () => {
  it('should match equal formats', () => {
    expect(formatsMatch([['city']], [['city']])).toBe(true)
  })

  it('should ignore a companyName or careOf line and an inline honorificSuffix', () => {
    expect(
      formatsMatch(
        [['givenName', 'familyName'], ['city']],
        [
          ['givenName', 'familyName', 'honorificSuffix'],
          ['companyName'],
          ['careOf'],
          ['city'],
        ],
      ),
    ).toBe(true)
  })

  it('should not match formats that differ only by a separator', () => {
    expect(
      formatsMatch(
        [['state', 'city']],
        [['state', { attribute: 'city', separator: '' }]],
      ),
    ).toBe(false)
  })

  it('should not ignore companyName when it shares a line', () => {
    expect(formatsMatch([['city']], [['companyName', 'city']])).toBe(false)
  })
})

describe('compareFormats', () => {
  it('should sort countries into matches, differences, missing and extra', () => {
    const result = compareFormats(
      {
        AA: { local: { array: [['city']] } },
        BB: { local: { array: [['city']] } },
        DD: { local: { array: [['city']] } },
      },
      {
        AA: { local: { array: [['city']] } },
        BB: { local: { array: [['postalCode', 'city']] } },
        CC: { local: { array: [['city']] } },
      },
    )

    expect(result.matches).toEqual(['AA'])
    expect(result.differs).toEqual(['BB'])
    expect(result.missing).toEqual(['CC'])
    expect(result.extra).toEqual(['DD'])
    expect(result.pairs.get('BB')).toEqual({
      google: [['postalCode', 'city']],
      existing: [['city']],
    })
  })

  it('should compare the Latin format when both sides have one', () => {
    const result = compareFormats(
      {
        AA: {
          local: { array: [['city']] },
          latin: { array: [['city']] },
        },
        BB: {
          local: { array: [['city']] },
          latin: { array: [['city']] },
        },
      },
      {
        AA: {
          local: { array: [['city']] },
          latin: { array: [['city']] },
        },
        BB: {
          local: { array: [['city']] },
          latin: { array: [['postalCode', 'city']] },
        },
      },
    )

    expect(result.matches).toEqual(['AA', 'AA latin', 'BB'])
    expect(result.differs).toEqual(['BB latin'])
  })

  it('should skip a Latin format that only 1 side has', () => {
    const result = compareFormats(
      {
        AA: {
          local: { array: [['city']] },
          latin: { array: [['city']] },
        },
        BB: { local: { array: [['city']] } },
      },
      {
        AA: { local: { array: [['city']] } },
        BB: {
          local: { array: [['city']] },
          latin: { array: [['city']] },
        },
      },
    )

    expect(result).toMatchObject({
      matches: ['AA', 'BB'],
      differs: [],
      missing: [],
      extra: [],
    })
    expect([...result.pairs.keys()]).toEqual(['AA', 'BB'])
  })
})
