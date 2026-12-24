import { addCommaAfter, capitalize } from '../lib/address-transforms.js'
import {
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
        transforms: ['capitalize', 'addCommaAfter'],
      }),
    ).toBe('city[addCommaAfter,capitalize]')
    expect(
      normalizePart({
        attribute: 'city',
        transforms: [capitalize, addCommaAfter],
      }),
    ).toBe('city[addCommaAfter,capitalize]')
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
