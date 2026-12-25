import { fileURLToPath } from 'node:url'
import { build, type Rolldown } from 'vite'
import { describe, expect, it } from 'vitest'

const bundle = async (entry: string): Promise<string> => {
  const output = (await build({
    configFile: false,
    logLevel: 'silent',
    build: {
      lib: {
        entry: fileURLToPath(new URL(entry, import.meta.url)),
        formats: ['es'],
      },
      minify: false,
      write: false,
    },
  })) as Rolldown.RolldownOutput[]

  return output[0].output
    .map((chunk) => (chunk.type === 'chunk' ? chunk.code : ''))
    .join('\n')
}

describe('Tree-shaking', () => {
  it('should bundle only the formats a caller imports', async () => {
    const code = await bundle('./fixtures/import-us.js')

    expect(code).toContain('postalCode')
    expect(code).not.toContain('dong')
    expect(code).not.toContain('omitIfArgentineCpa')
  })
})
