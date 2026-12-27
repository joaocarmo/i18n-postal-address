import type {
  AddressOutputFormat,
  ParserInterface,
} from './types/address-format.js'
import { isArray } from './utils.js'

const arrayParser: ParserInterface = (object, format, useTransforms = true) => {
  const result: AddressOutputFormat = []
  // A frozen copy: a transform can't change the caller's address or what later transforms see.
  const address = Object.freeze({ ...object })

  if (isArray(format)) {
    format.forEach((line) => {
      const subResult: string[] = []
      // A comma that a transform added after the last part has nothing to separate.
      let lastWithoutComma: string | undefined
      // A separator joins a part to the part before it. An empty part with a separator keeps the join going.
      let previousPrinted = false

      if (isArray(line)) {
        line.forEach((part) => {
          if (typeof part === 'string') {
            const value = object[part]
            previousPrinted = Boolean(value)
            if (value) {
              subResult.push(value)
              lastWithoutComma = undefined
            }
          } else if (typeof part === 'object') {
            if (typeof part.attribute === 'string') {
              let value = object[part.attribute]

              if (useTransforms) {
                if (isArray(part.transforms)) {
                  part.transforms.forEach((transform) => {
                    if (typeof transform === 'function') {
                      value = transform(value, address)
                    }
                  })
                }
              }
              if (value) {
                let printed = value
                if (typeof part.separator === 'string' && previousPrinted) {
                  const before = `${subResult.pop()}`
                  // A value that already ends with the separator's mark, such as "Austin,", keeps 1 mark.
                  const mark = part.separator.trim()
                  printed = `${mark && before.endsWith(mark) ? before.slice(0, -mark.length) : before}${part.separator}${value}`
                }
                subResult.push(printed)
                lastWithoutComma =
                  value.endsWith(',') && !object[part.attribute]?.endsWith(',')
                    ? printed.slice(0, -1)
                    : undefined
              }
              previousPrinted =
                Boolean(value) ||
                (typeof part.separator === 'string' && previousPrinted)
            }
          }
        })
      }
      if (lastWithoutComma !== undefined) {
        subResult[subResult.length - 1] = lastWithoutComma
      }
      if (subResult.length > 0) {
        result.push(subResult)
      }
    })
  }

  return result
}

export default arrayParser
