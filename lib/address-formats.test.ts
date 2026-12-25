import { addressFormats } from './index.js'

describe('Address Formats', () => {
  it('should have the entry that default names in every country', () => {
    const missing = Object.entries(addressFormats)
      .filter(([, entries]) => !entries[entries.default ?? 'local'])
      .map(([country]) => country)

    expect(missing).toEqual([])
  })

  it('should print additionalName right after givenName in every format', () => {
    const missing = Object.entries(addressFormats).flatMap(([country, types]) =>
      Object.entries(types).flatMap(([type, entry]) =>
        (typeof entry === 'object' ? (entry.array ?? []) : [])
          .map((line) =>
            line.map((part) =>
              typeof part === 'object' ? part.attribute : part,
            ),
          )
          .filter((parts) => {
            const given = parts.indexOf('givenName')
            return given >= 0 && parts[given + 1] !== 'additionalName'
          })
          .map(() => `${country} ${type}`),
      ),
    )

    expect(missing).toEqual([])
  })
})
