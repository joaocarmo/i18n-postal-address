import type {
  AddressFormat,
  CountryFormatEntries,
  DeepReadonly,
} from '../types/address-format.js'
import {
  addCommaAfter,
  capitalize,
  omitIfArgentineCpa,
  omitIfSameAsCity,
} from '../address-transforms.js'

/**
 * Freezes a value and every object and array inside it, and returns it.
 * Functions, such as transforms, stay as they are. Not exported, because every
 * export of this module is a country in `addressFormats`.
 */
const deepFreeze = <T>(value: T): DeepReadonly<T> => {
  if (typeof value === 'object' && value !== null) {
    Object.values(value).forEach(deepFreeze)
    Object.freeze(value)
  }

  return value as DeepReadonly<T>
}

export type CountryFormat = DeepReadonly<CountryFormatEntries>

export const AR: CountryFormat = /*#__PURE__*/ deepFreeze({
  default: 'local',
  local: {
    array: [
      ['companyName'],
      [
        'honorificPrefix',
        'givenName',
        'additionalName',
        'firstFamilyName',
        'secondFamilyName',
        'honorificSuffix',
      ],
      ['careOf'],
      ['address1'],
      ['address2'],
      [
        { attribute: 'postalCode', transforms: [capitalize] },
        { attribute: 'city', transforms: [capitalize] },
      ],
      [{ attribute: 'state', transforms: [omitIfArgentineCpa] }],
      [{ attribute: 'country', transforms: [capitalize] }],
    ],
  },
})

const _ar: CountryFormat = /*#__PURE__*/ deepFreeze({
  default: 'local',
  local: {
    array: [
      [
        'honorificPrefix',
        'givenName',
        'additionalName',
        'firstFamilyName',
        'secondFamilyName',
        'honorificSuffix',
      ],
      ['companyName'],
      ['careOf'],
      ['address1'],
      ['address2'],
      [
        { attribute: 'postalCode', transforms: [capitalize] },
        { attribute: 'city', transforms: [capitalize] },
      ],
      ['state'],
      [{ attribute: 'country', transforms: [capitalize] }],
    ],
  },
})

export const BO: CountryFormat = /*#__PURE__*/ deepFreeze({
  default: 'local',
  local: {
    array: [
      ['honorificPrefix'],
      [
        'givenName',
        'additionalName',
        'firstFamilyName',
        'secondFamilyName',
        'honorificSuffix',
      ],
      ['companyName'],
      ['careOf'],
      ['address1'],
      ['address2'],
      ['dependentLocality'],
      [{ attribute: 'city', transforms: [capitalize] }],
      [{ attribute: 'country', transforms: [capitalize] }],
    ],
  },
})

export const CL: CountryFormat = /*#__PURE__*/ deepFreeze({
  default: 'local',
  local: {
    array: [
      ['honorificPrefix'],
      [
        'givenName',
        'additionalName',
        'firstFamilyName',
        'secondFamilyName',
        'honorificSuffix',
      ],
      ['companyName'],
      ['careOf'],
      ['address1', 'address2'],
      [
        { attribute: 'postalCode', transforms: [capitalize] },
        { attribute: 'city', transforms: [capitalize] },
      ],
      [{ attribute: 'state', transforms: [capitalize] }],
      [{ attribute: 'country', transforms: [capitalize] }],
    ],
  },
})

export const PY: CountryFormat = /*#__PURE__*/ deepFreeze({
  default: 'local',
  local: {
    array: [
      [
        'honorificPrefix',
        'givenName',
        'additionalName',
        'firstFamilyName',
        'secondFamilyName',
        'honorificSuffix',
      ],
      ['companyName'],
      ['careOf'],
      ['address1'],
      ['address2'],
      [
        'postalCode',
        { attribute: 'city', transforms: [capitalize, addCommaAfter] },
        { attribute: 'state', transforms: [capitalize] },
      ],
      [{ attribute: 'country', transforms: [capitalize] }],
    ],
  },
})

export const AU: CountryFormat = /*#__PURE__*/ deepFreeze({
  default: 'local',
  local: {
    array: [
      ['companyName'],
      [
        'honorificPrefix',
        'givenName',
        'additionalName',
        'familyName',
        'honorificSuffix',
      ],
      ['careOf'],
      ['address1'],
      ['address2'],
      [
        { attribute: 'city', transforms: [capitalize] },
        { attribute: 'state', transforms: [capitalize] },
        'postalCode',
      ],
      [{ attribute: 'country', transforms: [capitalize] }],
    ],
  },
})

export const AT: CountryFormat = /*#__PURE__*/ deepFreeze({
  default: 'local',
  local: {
    array: [
      ['honorificPrefix'],
      ['givenName', 'additionalName', 'familyName', 'honorificSuffix'],
      ['companyName'],
      ['careOf'],
      ['address1'],
      ['address2'],
      ['postalCode', 'city'],
      [{ attribute: 'country', transforms: [capitalize] }],
    ],
  },
})

export const BS: CountryFormat = /*#__PURE__*/ deepFreeze({
  default: 'local',
  local: {
    array: [
      [
        'honorificPrefix',
        'givenName',
        'additionalName',
        'familyName',
        'honorificSuffix',
      ],
      ['companyName'],
      ['careOf'],
      ['address1'],
      ['address2'],
      [{ attribute: 'city', transforms: [addCommaAfter] }, 'region'],
      [{ attribute: 'country', transforms: [capitalize] }],
    ],
  },
})

export const BG: CountryFormat = /*#__PURE__*/ deepFreeze({
  default: 'local',
  local: {
    array: [
      [
        'honorificPrefix',
        'givenName',
        'additionalName',
        'familyName',
        'honorificSuffix',
      ],
      ['companyName'],
      ['careOf'],
      ['address1'],
      ['address2'],
      ['postalCode', 'city'],
      ['state'],
      [{ attribute: 'country', transforms: [capitalize] }],
    ],
  },
})

export const BR: CountryFormat = /*#__PURE__*/ deepFreeze({
  default: 'local',
  local: {
    array: [
      ['companyName'],
      [
        'honorificPrefix',
        'givenName',
        'additionalName',
        'familyName',
        'honorificSuffix',
      ],
      ['careOf'],
      ['address1'],
      ['address2'],
      ['dependentLocality'],
      [
        'postalCode',
        { attribute: 'city', transforms: [capitalize] },
        { attribute: 'state', separator: '/' },
      ],
      [{ attribute: 'country', transforms: [capitalize] }],
    ],
  },
})

const _ca: AddressFormat = {
  array: [
    [
      'honorificPrefix',
      'givenName',
      'additionalName',
      'familyName',
      'honorificSuffix',
    ],
    ['companyName'],
    ['careOf'],
    ['address1', 'address2'],
    [
      { attribute: 'city', transforms: [capitalize] },
      { attribute: 'province', transforms: [capitalize] },
      { attribute: 'postalCode', transforms: [capitalize], separator: '  ' },
    ],
    [{ attribute: 'country', transforms: [capitalize] }],
  ],
}

export const CA: CountryFormat = /*#__PURE__*/ deepFreeze({
  english: _ca,
  french: _ca,
  default: 'local',
  local: _ca,
})

export const CH: CountryFormat = /*#__PURE__*/ deepFreeze({
  default: 'local',
  local: {
    array: [
      ['companyName'],
      [
        'honorificPrefix',
        'givenName',
        'additionalName',
        'familyName',
        'honorificSuffix',
      ],
      ['careOf'],
      ['address1'],
      ['address2'],
      ['postalCode', 'city'],
      [{ attribute: 'country', transforms: [capitalize] }],
    ],
  },
})

export const CN: CountryFormat = /*#__PURE__*/ deepFreeze({
  english: {
    array: [
      [
        'honorificPrefix',
        'familyName',
        'givenName',
        'additionalName',
        'honorificSuffix',
      ],
      ['companyName'],
      ['careOf'],
      ['address1'],
      ['address2'],
      ['dependentLocality'],
      ['city'],
      [
        { attribute: 'province', transforms: [capitalize, addCommaAfter] },
        'postalCode',
      ],
      [{ attribute: 'country', transforms: [capitalize] }],
    ],
  },
  default: 'local',
  local: {
    array: [
      [{ attribute: 'country', transforms: [capitalize] }],
      ['postalCode'],
      [
        { attribute: 'province', transforms: [omitIfSameAsCity] },
        'city',
        'dependentLocality',
      ],
      ['careOf'],
      ['address1', 'address2'],
      ['companyName'],
      [
        'familyName',
        { attribute: 'givenName', separator: '' },
        { attribute: 'additionalName', separator: '' },
        'honorificPrefix',
        'honorificSuffix',
      ],
    ],
  },
})

export const CZ: CountryFormat = /*#__PURE__*/ deepFreeze({
  default: 'local',
  local: {
    array: [
      [
        'honorificPrefix',
        'givenName',
        'additionalName',
        'familyName',
        'honorificSuffix',
      ],
      ['companyName'],
      ['careOf'],
      ['address1'],
      ['address2'],
      ['postalCode', 'city'],
      [{ attribute: 'country', transforms: [capitalize] }],
    ],
  },
})

export const DE: CountryFormat = /*#__PURE__*/ deepFreeze({
  default: 'local',
  local: {
    array: [
      [
        'honorificPrefix',
        'title',
        'givenName',
        'additionalName',
        'familyName',
        'honorificSuffix',
      ],
      ['companyName'],
      ['careOf'],
      ['address1'],
      ['address2'],
      ['postalCode', 'city'],
      [{ attribute: 'country', transforms: [capitalize] }],
    ],
  },
})

export const DK: CountryFormat = /*#__PURE__*/ deepFreeze({
  default: 'local',
  local: {
    array: [
      [
        'honorificPrefix',
        'title',
        'givenName',
        'additionalName',
        'familyName',
        'honorificSuffix',
      ],
      ['companyName'],
      ['careOf'],
      ['address1'],
      ['address2'],
      ['postalCode', 'city'],
      [{ attribute: 'country', transforms: [capitalize] }],
    ],
  },
})

export const ES: CountryFormat = /*#__PURE__*/ deepFreeze({
  default: 'local',
  local: {
    array: [
      [
        'honorificPrefix',
        'givenName',
        'additionalName',
        'firstFamilyName',
        'secondFamilyName',
        'honorificSuffix',
      ],
      ['companyName'],
      ['careOf'],
      [{ attribute: 'address1', transforms: [addCommaAfter] }, 'address2'],
      ['postalCode', { attribute: 'city', transforms: [capitalize] }],
      ['state'],
      [{ attribute: 'country', transforms: [capitalize] }],
    ],
  },
})

export const FI: CountryFormat = /*#__PURE__*/ deepFreeze({
  default: 'local',
  local: {
    array: [
      ['companyName'],
      [
        'honorificPrefix',
        'givenName',
        'additionalName',
        'familyName',
        'honorificSuffix',
      ],
      ['careOf'],
      ['address1'],
      ['address2'],
      ['postalCode', 'city'],
      [{ attribute: 'country', transforms: [capitalize] }],
    ],
  },
})

export const FR: CountryFormat = /*#__PURE__*/ deepFreeze({
  default: 'local',
  local: {
    array: [
      ['companyName'],
      [
        'honorificPrefix',
        'givenName',
        'additionalName',
        'familyName',
        'honorificSuffix',
      ],
      ['careOf'],
      ['address1'],
      ['address2'],
      ['postalCode', { attribute: 'city', transforms: [capitalize] }],
      [{ attribute: 'country', transforms: [capitalize] }],
    ],
  },
})

export const GR: CountryFormat = /*#__PURE__*/ deepFreeze({
  default: 'local',
  local: {
    array: [
      [
        'honorificPrefix',
        'givenName',
        'additionalName',
        'familyName',
        'honorificSuffix',
      ],
      ['companyName'],
      ['careOf'],
      ['address1'],
      ['address2'],
      ['postalCode', 'city'],
      [{ attribute: 'country', transforms: [capitalize] }],
    ],
  },
})

export const HR: CountryFormat = /*#__PURE__*/ deepFreeze({
  default: 'local',
  local: {
    array: [
      [
        'honorificPrefix',
        'givenName',
        'additionalName',
        'familyName',
        'honorificSuffix',
      ],
      ['companyName'],
      ['careOf'],
      ['address1'],
      ['address2'],
      ['postalCode', 'city'],
      [{ attribute: 'country', transforms: [capitalize] }],
    ],
  },
})

export const HU: CountryFormat = /*#__PURE__*/ deepFreeze({
  default: 'local',
  local: {
    array: [
      [
        'honorificPrefix',
        'honorificSuffix',
        'familyName',
        'givenName',
        'additionalName',
      ],
      ['companyName'],
      ['careOf'],
      [{ attribute: 'city', transforms: [capitalize] }],
      ['address1'],
      ['address2'],
      ['postalCode'],
      ['state'],
      [{ attribute: 'country', transforms: [capitalize] }],
    ],
  },
})

export const IT: CountryFormat = /*#__PURE__*/ deepFreeze({
  default: 'local',
  local: {
    array: [
      [
        'honorificPrefix',
        'givenName',
        'additionalName',
        'familyName',
        'honorificSuffix',
      ],
      ['companyName'],
      ['careOf'],
      ['address1'],
      ['address2'],
      [
        'postalCode',
        { attribute: 'city', transforms: [capitalize] },
        'province',
      ],
      [{ attribute: 'country', transforms: [capitalize] }],
    ],
  },
})

export const JP: CountryFormat = /*#__PURE__*/ deepFreeze({
  english: {
    array: [
      [
        'honorificPrefix',
        'familyName',
        'givenName',
        'additionalName',
        'honorificSuffix',
      ],
      ['companyName'],
      ['careOf'],
      ['address1'],
      ['address2'],
      [
        { attribute: 'city', transforms: [addCommaAfter] },
        { attribute: 'prefecture', transforms: [capitalize] },
      ],
      ['postalCode'],
      [{ attribute: 'country', transforms: [capitalize] }],
    ],
  },
  default: 'local',
  local: {
    array: [
      [{ attribute: 'country', transforms: [capitalize] }],
      ['postalCode'],
      ['prefecture', { attribute: 'city', separator: '' }],
      ['careOf'],
      ['address1', 'address2'],
      ['companyName'],
      [
        'familyName',
        'givenName',
        'additionalName',
        'honorificPrefix',
        'honorificSuffix',
      ],
    ],
  },
})

export const KP: CountryFormat = /*#__PURE__*/ deepFreeze({
  english: {
    array: [
      [
        'honorificPrefix',
        'familyName',
        'givenName',
        'additionalName',
        'honorificSuffix',
      ],
      ['companyName'],
      ['careOf'],
      [{ attribute: 'addressNum', transforms: [addCommaAfter] }, 'dong'],
      ['address2'],
      ['gu'],
      ['si'],
      [{ attribute: 'do', transforms: [addCommaAfter] }, 'postalCode'],
      [{ attribute: 'country', transforms: [capitalize] }],
    ],
  },
  default: 'local',
  local: {
    array: [
      [{ attribute: 'country', transforms: [capitalize] }],
      ['postalCode'],
      ['do'],
      ['si'],
      ['gu'],
      ['careOf'],
      ['dong', 'addressNum'],
      ['address2'],
      ['companyName'],
      [
        'familyName',
        'givenName',
        'additionalName',
        'honorificPrefix',
        'honorificSuffix',
      ],
    ],
  },
})

export const KR: CountryFormat = /*#__PURE__*/ deepFreeze({
  english: {
    array: [
      [
        'honorificPrefix',
        { attribute: 'familyName', transforms: [addCommaAfter] },
        'givenName',
        'additionalName',
        'honorificSuffix',
      ],
      ['companyName'],
      ['careOf'],
      ['address2'],
      [
        { attribute: 'addressNum', transforms: [addCommaAfter] },
        { attribute: 'dong', transforms: [addCommaAfter] },
        { attribute: 'gu', transforms: [addCommaAfter] },
        'si',
      ],
      [{ attribute: 'do', transforms: [capitalize] }, 'postalCode'],
      [{ attribute: 'country', transforms: [capitalize] }],
    ],
  },
  default: 'local',
  local: {
    array: [
      ['do', 'si', 'gu', 'dong', 'addressNum'],
      ['address2'],
      ['companyName'],
      ['careOf'],
      [
        'jobTitle',
        'familyName',
        'givenName',
        'additionalName',
        'honorificPrefix',
        'honorificSuffix',
      ],
      ['postalCode'],
      [{ attribute: 'country', transforms: [capitalize] }],
    ],
  },
})

export const MY: CountryFormat = /*#__PURE__*/ deepFreeze({
  default: 'local',
  local: {
    array: [
      [
        'honorificPrefix',
        'givenName',
        'additionalName',
        'familyName',
        'honorificSuffix',
      ],
      ['companyName'],
      ['careOf'],
      ['address1'],
      ['address2'],
      ['dependentLocality'],
      ['postalCode', { attribute: 'city', transforms: [capitalize] }],
      [{ attribute: 'state', transforms: [capitalize] }],
      [{ attribute: 'country', transforms: [capitalize] }],
    ],
  },
})

export const NL: CountryFormat = /*#__PURE__*/ deepFreeze({
  business: {
    array: [
      ['companyName'],
      ['title', 'givenName', 'additionalName', 'familyName', 'honorificSuffix'],
      ['careOf'],
      ['address1'],
      ['address2'],
      ['postalCode', 'city'],
      [{ attribute: 'country', transforms: [capitalize] }],
    ],
  },
  default: 'local',
  local: {
    array: [
      ['companyName'],
      [
        'honorificPrefix',
        'givenName',
        'additionalName',
        'familyName',
        'honorificSuffix',
      ],
      ['careOf'],
      ['address1'],
      ['address2'],
      ['postalCode', 'city'],
      [{ attribute: 'country', transforms: [capitalize] }],
    ],
  },
})

const _noPersonal: AddressFormat = {
  array: [
    [
      'honorificPrefix',
      'givenName',
      'additionalName',
      'familyName',
      'honorificSuffix',
    ],
    ['companyName'],
    ['careOf'],
    ['address2'],
    ['address1'],
    [
      'postalCode',
      {
        attribute: 'city',
        transforms: [capitalize],
      },
    ],
    [{ attribute: 'country', transforms: [capitalize] }],
  ],
}

export const NO: CountryFormat = /*#__PURE__*/ deepFreeze({
  business: {
    array: [
      ['companyName'],
      [
        'honorificPrefix',
        'givenName',
        'additionalName',
        'familyName',
        'honorificSuffix',
      ],
      ['careOf'],
      ['address2'],
      ['address1'],
      ['postalCode', { attribute: 'city', transforms: [capitalize] }],
      [{ attribute: 'country', transforms: [capitalize] }],
    ],
  },
  personal: _noPersonal,
  default: 'local',
  local: _noPersonal,
})

export const PL: CountryFormat = /*#__PURE__*/ deepFreeze({
  default: 'local',
  local: {
    array: [
      [
        'honorificPrefix',
        'givenName',
        'additionalName',
        'familyName',
        'honorificSuffix',
      ],
      ['companyName'],
      ['careOf'],
      ['address1'],
      ['address2'],
      ['postalCode', 'city'],
      [{ attribute: 'country', transforms: [capitalize] }],
    ],
  },
})

export const PT: CountryFormat = /*#__PURE__*/ deepFreeze({
  default: 'local',
  local: {
    array: [
      [
        'honorificPrefix',
        'givenName',
        'additionalName',
        'familyName',
        'honorificSuffix',
      ],
      ['companyName'],
      ['careOf'],
      ['address1'],
      ['address2'],
      ['postalCode', 'city'],
      [{ attribute: 'country', transforms: [capitalize] }],
    ],
  },
})

export const RO: CountryFormat = /*#__PURE__*/ deepFreeze({
  default: 'local',
  local: {
    array: [
      [
        'honorificPrefix',
        'givenName',
        'additionalName',
        'familyName',
        'honorificSuffix',
      ],
      ['companyName'],
      ['careOf'],
      ['address1'],
      ['address2'],
      ['postalCode', { attribute: 'city', transforms: [capitalize] }],
      [{ attribute: 'state', transforms: [omitIfSameAsCity] }],
      [{ attribute: 'country', transforms: [capitalize] }],
    ],
  },
})

export const RU: CountryFormat = /*#__PURE__*/ deepFreeze({
  default: 'local',
  local: {
    array: [
      ['familyName', 'givenName', 'additionalName', 'honorificSuffix'],
      ['companyName'],
      ['careOf'],
      ['address1'],
      ['address2'],
      [{ attribute: 'city', transforms: [capitalize] }],
      ['region'],
      ['republic', 'state'],
      [{ attribute: 'country', transforms: [capitalize] }],
      ['postalCode'],
    ],
  },
})

export const SG: CountryFormat = /*#__PURE__*/ deepFreeze({
  default: 'local',
  local: {
    array: [
      [
        'honorificPrefix',
        'givenName',
        'additionalName',
        'familyName',
        'honorificSuffix',
      ],
      ['companyName'],
      ['careOf'],
      ['address1'],
      ['address2'],
      ['postalCode'],
      [{ attribute: 'country', transforms: [capitalize] }],
    ],
  },
})

const _sePersonal: AddressFormat = {
  array: [
    [
      'honorificPrefix',
      'givenName',
      'additionalName',
      'familyName',
      'honorificSuffix',
    ],
    ['careOf'],
    ['address1'],
    ['address2'],
    [
      'postalCode',
      {
        attribute: 'city',
        transforms: [capitalize],
      },
    ],
    [{ attribute: 'country', transforms: [capitalize] }],
  ],
}

export const SE: CountryFormat = /*#__PURE__*/ deepFreeze({
  business: {
    array: [
      ['companyName'],
      [
        'honorificPrefix',
        'givenName',
        'additionalName',
        'familyName',
        'honorificSuffix',
      ],
      ['careOf'],
      ['address1'],
      ['address2'],
      ['postalCode', { attribute: 'city', transforms: [capitalize] }],
      [{ attribute: 'country', transforms: [capitalize] }],
    ],
  },
  personal: _sePersonal,
  default: 'local',
  local: _sePersonal,
})

export const TR: CountryFormat = /*#__PURE__*/ deepFreeze({
  default: 'local',
  local: {
    array: [
      [
        'honorificPrefix',
        'givenName',
        'additionalName',
        'familyName',
        'honorificSuffix',
      ],
      ['companyName'],
      ['careOf'],
      ['address1'],
      ['address2'],
      ['postalCode', 'city', 'state'],
      [{ attribute: 'country', transforms: [capitalize] }],
    ],
  },
})

export const US: CountryFormat = /*#__PURE__*/ deepFreeze({
  default: 'local',
  local: {
    array: [
      [
        'honorificPrefix',
        'givenName',
        'additionalName',
        'familyName',
        'honorificSuffix',
      ],
      ['companyName'],
      ['careOf'],
      ['address1'],
      ['address2'],
      [
        { attribute: 'city', transforms: [capitalize, addCommaAfter] },
        { attribute: 'state', transforms: [capitalize] },
        'postalCode',
      ],
      [
        {
          attribute: 'country',
          transforms: [capitalize],
        },
      ],
    ],
  },
})

export const AC: CountryFormat = /*#__PURE__*/ deepFreeze({
  default: 'local',
  local: {
    array: [
      [
        'honorificPrefix',
        'givenName',
        'additionalName',
        'familyName',
        'honorificSuffix',
      ],
      ['companyName'],
      ['careOf'],
      ['address1'],
      ['address2'],
      ['city'],
      ['postalCode'],
      [{ attribute: 'country', transforms: [capitalize] }],
    ],
  },
})

export const AD: CountryFormat = /*#__PURE__*/ deepFreeze({
  default: 'local',
  local: {
    array: [
      [
        'honorificPrefix',
        'givenName',
        'additionalName',
        'familyName',
        'honorificSuffix',
      ],
      ['companyName'],
      ['careOf'],
      ['address1'],
      ['address2'],
      ['postalCode', 'city'],
      [{ attribute: 'country', transforms: [capitalize] }],
    ],
  },
})

export const AE: CountryFormat = /*#__PURE__*/ deepFreeze({
  default: 'local',
  local: {
    array: [
      [
        'honorificPrefix',
        'givenName',
        'additionalName',
        'familyName',
        'honorificSuffix',
      ],
      ['companyName'],
      ['careOf'],
      ['address1'],
      ['address2'],
      ['region'],
      [{ attribute: 'country', transforms: [capitalize] }],
    ],
  },
})

export const AF: CountryFormat = /*#__PURE__*/ deepFreeze({
  default: 'local',
  local: {
    array: [
      [
        'honorificPrefix',
        'givenName',
        'additionalName',
        'familyName',
        'honorificSuffix',
      ],
      ['companyName'],
      ['careOf'],
      ['address1'],
      ['address2'],
      ['city'],
      ['postalCode'],
      [{ attribute: 'country', transforms: [capitalize] }],
    ],
  },
})

export const AI: CountryFormat = /*#__PURE__*/ deepFreeze({
  default: 'local',
  local: {
    array: [
      [
        'honorificPrefix',
        'givenName',
        'additionalName',
        'familyName',
        'honorificSuffix',
      ],
      ['companyName'],
      ['careOf'],
      ['address1'],
      ['address2'],
      ['city'],
      ['postalCode'],
      [{ attribute: 'country', transforms: [capitalize] }],
    ],
  },
})

export const AL: CountryFormat = /*#__PURE__*/ deepFreeze({
  default: 'local',
  local: {
    array: [
      [
        'honorificPrefix',
        'givenName',
        'additionalName',
        'familyName',
        'honorificSuffix',
      ],
      ['companyName'],
      ['careOf'],
      ['address1'],
      ['address2'],
      ['postalCode'],
      ['city'],
      [{ attribute: 'country', transforms: [capitalize] }],
    ],
  },
})

export const AM: CountryFormat = /*#__PURE__*/ deepFreeze({
  default: 'local',
  local: {
    array: [
      [
        'honorificPrefix',
        'givenName',
        'additionalName',
        'familyName',
        'honorificSuffix',
      ],
      ['companyName'],
      ['careOf'],
      ['address1'],
      ['address2'],
      ['postalCode'],
      ['city'],
      ['state'],
      [{ attribute: 'country', transforms: [capitalize] }],
    ],
  },
})

export const AS: CountryFormat = /*#__PURE__*/ deepFreeze({
  default: 'local',
  local: {
    array: [
      [
        'honorificPrefix',
        'givenName',
        'additionalName',
        'familyName',
        'honorificSuffix',
      ],
      ['companyName'],
      ['careOf'],
      ['address1'],
      ['address2'],
      [
        { attribute: 'city', transforms: [capitalize] },
        { attribute: 'state', transforms: [capitalize] },
        'postalCode',
      ],
      [{ attribute: 'country', transforms: [capitalize] }],
    ],
  },
})

export const AX: CountryFormat = /*#__PURE__*/ deepFreeze({
  default: 'local',
  local: {
    array: [
      ['companyName'],
      [
        'honorificPrefix',
        'givenName',
        'additionalName',
        'familyName',
        'honorificSuffix',
      ],
      ['careOf'],
      ['address1'],
      ['address2'],
      ['postalCode', 'city'],
      [{ attribute: 'country', transforms: [capitalize] }],
    ],
  },
})

export const AZ: CountryFormat = /*#__PURE__*/ deepFreeze({
  default: 'local',
  local: {
    array: [
      [
        'honorificPrefix',
        'givenName',
        'additionalName',
        'familyName',
        'honorificSuffix',
      ],
      ['companyName'],
      ['careOf'],
      ['address1'],
      ['address2'],
      ['postalCode', 'city'],
      [{ attribute: 'country', transforms: [capitalize] }],
    ],
  },
})

export const BA: CountryFormat = /*#__PURE__*/ deepFreeze({
  default: 'local',
  local: {
    array: [
      [
        'honorificPrefix',
        'givenName',
        'additionalName',
        'familyName',
        'honorificSuffix',
      ],
      ['companyName'],
      ['careOf'],
      ['address1'],
      ['address2'],
      ['postalCode', 'city'],
      [{ attribute: 'country', transforms: [capitalize] }],
    ],
  },
})

export const BB: CountryFormat = /*#__PURE__*/ deepFreeze({
  default: 'local',
  local: {
    array: [
      [
        'honorificPrefix',
        'givenName',
        'additionalName',
        'familyName',
        'honorificSuffix',
      ],
      ['companyName'],
      ['careOf'],
      ['address1'],
      ['address2'],
      [
        { attribute: 'city', transforms: [addCommaAfter] },
        'region',
        'postalCode',
      ],
      [{ attribute: 'country', transforms: [capitalize] }],
    ],
  },
})

export const BD: CountryFormat = /*#__PURE__*/ deepFreeze({
  default: 'local',
  local: {
    array: [
      [
        'honorificPrefix',
        'givenName',
        'additionalName',
        'familyName',
        'honorificSuffix',
      ],
      ['companyName'],
      ['careOf'],
      ['address1'],
      ['address2'],
      ['city', 'postalCode'],
      [{ attribute: 'country', transforms: [capitalize] }],
    ],
  },
})

export const BE: CountryFormat = /*#__PURE__*/ deepFreeze({
  default: 'local',
  local: {
    array: [
      ['companyName'],
      [
        'honorificPrefix',
        'givenName',
        'additionalName',
        'familyName',
        'honorificSuffix',
      ],
      ['careOf'],
      ['address1'],
      ['address2'],
      ['postalCode', 'city'],
      [{ attribute: 'country', transforms: [capitalize] }],
    ],
  },
})

export const BF: CountryFormat = /*#__PURE__*/ deepFreeze({
  default: 'local',
  local: {
    array: [
      [
        'honorificPrefix',
        'givenName',
        'additionalName',
        'familyName',
        'honorificSuffix',
      ],
      ['companyName'],
      ['careOf'],
      ['address1'],
      ['address2'],
      ['city'],
      [{ attribute: 'country', transforms: [capitalize] }],
    ],
  },
})

export const BH: CountryFormat = /*#__PURE__*/ deepFreeze({
  default: 'local',
  local: {
    array: [
      [
        'honorificPrefix',
        'givenName',
        'additionalName',
        'familyName',
        'honorificSuffix',
      ],
      ['companyName'],
      ['careOf'],
      ['address1'],
      ['address2'],
      ['city', 'postalCode'],
      [{ attribute: 'country', transforms: [capitalize] }],
    ],
  },
})

export const BL: CountryFormat = /*#__PURE__*/ deepFreeze({
  default: 'local',
  local: {
    array: [
      ['companyName'],
      [
        'honorificPrefix',
        'givenName',
        'additionalName',
        'familyName',
        'honorificSuffix',
      ],
      ['careOf'],
      ['address1'],
      ['address2'],
      ['postalCode', { attribute: 'city', transforms: [capitalize] }],
      [{ attribute: 'country', transforms: [capitalize] }],
    ],
  },
})

export const BM: CountryFormat = /*#__PURE__*/ deepFreeze({
  default: 'local',
  local: {
    array: [
      [
        'honorificPrefix',
        'givenName',
        'additionalName',
        'familyName',
        'honorificSuffix',
      ],
      ['companyName'],
      ['careOf'],
      ['address1'],
      ['address2'],
      ['city', 'postalCode'],
      [{ attribute: 'country', transforms: [capitalize] }],
    ],
  },
})

export const BN: CountryFormat = /*#__PURE__*/ deepFreeze({
  default: 'local',
  local: {
    array: [
      [
        'honorificPrefix',
        'givenName',
        'additionalName',
        'familyName',
        'honorificSuffix',
      ],
      ['companyName'],
      ['careOf'],
      ['address1'],
      ['address2'],
      ['city', 'postalCode'],
      [{ attribute: 'country', transforms: [capitalize] }],
    ],
  },
})

export const BT: CountryFormat = /*#__PURE__*/ deepFreeze({
  default: 'local',
  local: {
    array: [
      [
        'honorificPrefix',
        'givenName',
        'additionalName',
        'familyName',
        'honorificSuffix',
      ],
      ['companyName'],
      ['careOf'],
      ['address1'],
      ['address2'],
      ['city', 'postalCode'],
      [{ attribute: 'country', transforms: [capitalize] }],
    ],
  },
})

export const BY: CountryFormat = /*#__PURE__*/ deepFreeze({
  default: 'local',
  local: {
    array: [
      ['companyName'],
      [
        'honorificPrefix',
        'givenName',
        'additionalName',
        'familyName',
        'honorificSuffix',
      ],
      ['careOf'],
      ['address1'],
      ['address2'],
      [{ attribute: 'postalCode', transforms: [addCommaAfter] }, 'city'],
      ['state'],
      [{ attribute: 'country', transforms: [capitalize] }],
    ],
  },
})

export const CC: CountryFormat = /*#__PURE__*/ deepFreeze({
  default: 'local',
  local: {
    array: [
      ['companyName'],
      [
        'honorificPrefix',
        'givenName',
        'additionalName',
        'familyName',
        'honorificSuffix',
      ],
      ['careOf'],
      ['address1'],
      ['address2'],
      [
        { attribute: 'city', transforms: [capitalize] },
        { attribute: 'state', transforms: [capitalize] },
        'postalCode',
      ],
      [{ attribute: 'country', transforms: [capitalize] }],
    ],
  },
})

export const CI: CountryFormat = /*#__PURE__*/ deepFreeze({
  default: 'local',
  local: {
    array: [
      [
        'honorificPrefix',
        'givenName',
        'additionalName',
        'familyName',
        'honorificSuffix',
      ],
      ['companyName'],
      ['careOf'],
      ['address1', 'city'],
      ['address2'],
      [{ attribute: 'country', transforms: [capitalize] }],
    ],
  },
})

export const CO: CountryFormat = /*#__PURE__*/ deepFreeze({
  default: 'local',
  local: {
    array: [
      [
        'honorificPrefix',
        'givenName',
        'additionalName',
        'firstFamilyName',
        'secondFamilyName',
        'honorificSuffix',
      ],
      ['companyName'],
      ['careOf'],
      ['address1', 'address2'],
      ['dependentLocality'],
      [
        { attribute: 'city', transforms: [capitalize, addCommaAfter] },
        { attribute: 'state', transforms: [addCommaAfter] },
        'postalCode',
      ],
      [{ attribute: 'country', transforms: [capitalize] }],
    ],
  },
})

export const CR: CountryFormat = /*#__PURE__*/ deepFreeze({
  default: 'local',
  local: {
    array: [
      [
        'honorificPrefix',
        'givenName',
        'additionalName',
        'familyName',
        'honorificSuffix',
      ],
      ['companyName'],
      ['careOf'],
      ['address1'],
      ['address2'],
      [{ attribute: 'state', transforms: [addCommaAfter] }, 'city'],
      ['postalCode'],
      [{ attribute: 'country', transforms: [capitalize] }],
    ],
  },
})

export const CU: CountryFormat = /*#__PURE__*/ deepFreeze({
  default: 'local',
  local: {
    array: [
      [
        'honorificPrefix',
        'givenName',
        'additionalName',
        'familyName',
        'honorificSuffix',
      ],
      ['companyName'],
      ['careOf'],
      ['address1'],
      ['address2'],
      ['city', 'state'],
      ['postalCode'],
      [{ attribute: 'country', transforms: [capitalize] }],
    ],
  },
})

export const CV: CountryFormat = /*#__PURE__*/ deepFreeze({
  default: 'local',
  local: {
    array: [
      [
        'honorificPrefix',
        'givenName',
        'additionalName',
        'familyName',
        'honorificSuffix',
      ],
      ['companyName'],
      ['careOf'],
      ['address1'],
      ['address2'],
      ['postalCode', 'city'],
      ['region'],
      [{ attribute: 'country', transforms: [capitalize] }],
    ],
  },
})

export const CX: CountryFormat = /*#__PURE__*/ deepFreeze({
  default: 'local',
  local: {
    array: [
      ['companyName'],
      [
        'honorificPrefix',
        'givenName',
        'additionalName',
        'familyName',
        'honorificSuffix',
      ],
      ['careOf'],
      ['address1'],
      ['address2'],
      [
        { attribute: 'city', transforms: [capitalize] },
        { attribute: 'state', transforms: [capitalize] },
        'postalCode',
      ],
      [{ attribute: 'country', transforms: [capitalize] }],
    ],
  },
})

export const CY: CountryFormat = /*#__PURE__*/ deepFreeze({
  default: 'local',
  local: {
    array: [
      [
        'honorificPrefix',
        'givenName',
        'additionalName',
        'familyName',
        'honorificSuffix',
      ],
      ['companyName'],
      ['careOf'],
      ['address1'],
      ['address2'],
      ['postalCode', 'city'],
      [{ attribute: 'country', transforms: [capitalize] }],
    ],
  },
})

export const DO: CountryFormat = /*#__PURE__*/ deepFreeze({
  default: 'local',
  local: {
    array: [
      [
        'honorificPrefix',
        'givenName',
        'additionalName',
        'familyName',
        'honorificSuffix',
      ],
      ['companyName'],
      ['careOf'],
      ['address1'],
      ['address2'],
      ['postalCode', 'city'],
      [{ attribute: 'country', transforms: [capitalize] }],
    ],
  },
})

export const DZ: CountryFormat = /*#__PURE__*/ deepFreeze({
  default: 'local',
  local: {
    array: [
      [
        'honorificPrefix',
        'givenName',
        'additionalName',
        'familyName',
        'honorificSuffix',
      ],
      ['companyName'],
      ['careOf'],
      ['address1'],
      ['address2'],
      ['postalCode', 'city'],
      [{ attribute: 'country', transforms: [capitalize] }],
    ],
  },
})

export const EE: CountryFormat = /*#__PURE__*/ deepFreeze({
  default: 'local',
  local: {
    array: [
      [
        'honorificPrefix',
        'givenName',
        'additionalName',
        'familyName',
        'honorificSuffix',
      ],
      ['companyName'],
      ['careOf'],
      ['address1'],
      ['address2'],
      ['postalCode', 'city', 'state'],
      [{ attribute: 'country', transforms: [capitalize] }],
    ],
  },
})

export const EG: CountryFormat = /*#__PURE__*/ deepFreeze({
  default: 'local',
  local: {
    array: [
      [
        'honorificPrefix',
        'givenName',
        'additionalName',
        'familyName',
        'honorificSuffix',
      ],
      ['companyName'],
      ['careOf'],
      ['address1'],
      ['address2'],
      ['city'],
      ['state'],
      ['postalCode'],
      [{ attribute: 'country', transforms: [capitalize] }],
    ],
  },
})

export const EH: CountryFormat = /*#__PURE__*/ deepFreeze({
  default: 'local',
  local: {
    array: [
      [
        'honorificPrefix',
        'givenName',
        'additionalName',
        'familyName',
        'honorificSuffix',
      ],
      ['companyName'],
      ['careOf'],
      ['address1'],
      ['address2'],
      ['postalCode', 'city'],
      [{ attribute: 'country', transforms: [capitalize] }],
    ],
  },
})

export const ET: CountryFormat = /*#__PURE__*/ deepFreeze({
  default: 'local',
  local: {
    array: [
      [
        'honorificPrefix',
        'givenName',
        'additionalName',
        'familyName',
        'honorificSuffix',
      ],
      ['companyName'],
      ['careOf'],
      ['address1'],
      ['address2'],
      ['postalCode', 'city'],
      [{ attribute: 'country', transforms: [capitalize] }],
    ],
  },
})

export const FK: CountryFormat = /*#__PURE__*/ deepFreeze({
  default: 'local',
  local: {
    array: [
      [
        'honorificPrefix',
        'givenName',
        'additionalName',
        'familyName',
        'honorificSuffix',
      ],
      ['companyName'],
      ['careOf'],
      ['address1'],
      ['address2'],
      [{ attribute: 'city', transforms: [capitalize] }],
      [{ attribute: 'postalCode', transforms: [capitalize] }],
      [{ attribute: 'country', transforms: [capitalize] }],
    ],
  },
})

export const FM: CountryFormat = /*#__PURE__*/ deepFreeze({
  default: 'local',
  local: {
    array: [
      [
        'honorificPrefix',
        'givenName',
        'additionalName',
        'familyName',
        'honorificSuffix',
      ],
      ['companyName'],
      ['careOf'],
      ['address1'],
      ['address2'],
      [
        { attribute: 'city', transforms: [capitalize] },
        { attribute: 'state', transforms: [capitalize] },
        'postalCode',
      ],
      [{ attribute: 'country', transforms: [capitalize] }],
    ],
  },
})

export const FO: CountryFormat = /*#__PURE__*/ deepFreeze({
  default: 'local',
  local: {
    array: [
      [
        'honorificPrefix',
        'givenName',
        'additionalName',
        'familyName',
        'honorificSuffix',
      ],
      ['companyName'],
      ['careOf'],
      ['address1'],
      ['address2'],
      ['postalCode', 'city'],
      [{ attribute: 'country', transforms: [capitalize] }],
    ],
  },
})

export const GB: CountryFormat = /*#__PURE__*/ deepFreeze({
  default: 'local',
  local: {
    array: [
      [
        'honorificPrefix',
        'givenName',
        'additionalName',
        'familyName',
        'honorificSuffix',
      ],
      ['companyName'],
      ['careOf'],
      ['address1'],
      ['address2'],
      [{ attribute: 'city', transforms: [capitalize] }],
      [{ attribute: 'postalCode', transforms: [capitalize] }],
      [{ attribute: 'country', transforms: [capitalize] }],
    ],
  },
})

export const GE: CountryFormat = /*#__PURE__*/ deepFreeze({
  default: 'local',
  local: {
    array: [
      [
        'honorificPrefix',
        'givenName',
        'additionalName',
        'familyName',
        'honorificSuffix',
      ],
      ['companyName'],
      ['careOf'],
      ['address1'],
      ['address2'],
      ['postalCode', 'city'],
      [{ attribute: 'country', transforms: [capitalize] }],
    ],
  },
})

export const GF: CountryFormat = /*#__PURE__*/ deepFreeze({
  default: 'local',
  local: {
    array: [
      ['companyName'],
      [
        'honorificPrefix',
        'givenName',
        'additionalName',
        'familyName',
        'honorificSuffix',
      ],
      ['careOf'],
      ['address1'],
      ['address2'],
      ['postalCode', { attribute: 'city', transforms: [capitalize] }],
      [{ attribute: 'country', transforms: [capitalize] }],
    ],
  },
})

export const GG: CountryFormat = /*#__PURE__*/ deepFreeze({
  default: 'local',
  local: {
    array: [
      [
        'honorificPrefix',
        'givenName',
        'additionalName',
        'familyName',
        'honorificSuffix',
      ],
      ['companyName'],
      ['careOf'],
      ['address1'],
      ['address2'],
      [{ attribute: 'city', transforms: [capitalize] }],
      [{ attribute: 'postalCode', transforms: [capitalize] }],
      [{ attribute: 'country', transforms: [capitalize] }],
    ],
  },
})

export const GI: CountryFormat = /*#__PURE__*/ deepFreeze({
  default: 'local',
  local: {
    array: [
      [
        'honorificPrefix',
        'givenName',
        'additionalName',
        'familyName',
        'honorificSuffix',
      ],
      ['companyName'],
      ['careOf'],
      ['address1'],
      ['address2'],
      ['postalCode'],
      [{ attribute: 'country', transforms: [capitalize] }],
    ],
  },
})

export const GL: CountryFormat = /*#__PURE__*/ deepFreeze({
  default: 'local',
  local: {
    array: [
      [
        'honorificPrefix',
        'givenName',
        'additionalName',
        'familyName',
        'honorificSuffix',
      ],
      ['companyName'],
      ['careOf'],
      ['address1'],
      ['address2'],
      ['postalCode', 'city'],
      [{ attribute: 'country', transforms: [capitalize] }],
    ],
  },
})

export const GN: CountryFormat = /*#__PURE__*/ deepFreeze({
  default: 'local',
  local: {
    array: [
      [
        'honorificPrefix',
        'givenName',
        'additionalName',
        'familyName',
        'honorificSuffix',
      ],
      ['companyName'],
      ['careOf'],
      ['postalCode', 'address1', 'city'],
      ['address2'],
      [{ attribute: 'country', transforms: [capitalize] }],
    ],
  },
})

export const GP: CountryFormat = /*#__PURE__*/ deepFreeze({
  default: 'local',
  local: {
    array: [
      ['companyName'],
      [
        'honorificPrefix',
        'givenName',
        'additionalName',
        'familyName',
        'honorificSuffix',
      ],
      ['careOf'],
      ['address1'],
      ['address2'],
      ['postalCode', { attribute: 'city', transforms: [capitalize] }],
      [{ attribute: 'country', transforms: [capitalize] }],
    ],
  },
})

export const GS: CountryFormat = /*#__PURE__*/ deepFreeze({
  default: 'local',
  local: {
    array: [
      [
        'honorificPrefix',
        'givenName',
        'additionalName',
        'familyName',
        'honorificSuffix',
      ],
      ['companyName'],
      ['careOf'],
      ['address1'],
      ['address2'],
      [{ attribute: 'city', transforms: [capitalize] }],
      [{ attribute: 'postalCode', transforms: [capitalize] }],
      [{ attribute: 'country', transforms: [capitalize] }],
    ],
  },
})

export const GT: CountryFormat = /*#__PURE__*/ deepFreeze({
  default: 'local',
  local: {
    array: [
      [
        'honorificPrefix',
        'givenName',
        'additionalName',
        'familyName',
        'honorificSuffix',
      ],
      ['companyName'],
      ['careOf'],
      ['address1'],
      ['address2'],
      ['postalCode', 'city'],
      [{ attribute: 'country', transforms: [capitalize] }],
    ],
  },
})

export const GU: CountryFormat = /*#__PURE__*/ deepFreeze({
  default: 'local',
  local: {
    array: [
      [
        'honorificPrefix',
        'givenName',
        'additionalName',
        'familyName',
        'honorificSuffix',
      ],
      ['companyName'],
      ['careOf'],
      ['address1'],
      ['address2'],
      [{ attribute: 'city', transforms: [capitalize] }, 'postalCode'],
      [{ attribute: 'country', transforms: [capitalize] }],
    ],
  },
})

export const GW: CountryFormat = /*#__PURE__*/ deepFreeze({
  default: 'local',
  local: {
    array: [
      [
        'honorificPrefix',
        'givenName',
        'additionalName',
        'familyName',
        'honorificSuffix',
      ],
      ['companyName'],
      ['careOf'],
      ['address1'],
      ['address2'],
      ['postalCode', 'city'],
      [{ attribute: 'country', transforms: [capitalize] }],
    ],
  },
})

export const GY: CountryFormat = /*#__PURE__*/ deepFreeze({
  default: 'local',
  local: {
    array: [
      [
        'honorificPrefix',
        'givenName',
        'additionalName',
        'familyName',
        'honorificSuffix',
      ],
      ['companyName'],
      ['careOf'],
      ['address1'],
      ['address2'],
      ['city'],
      ['postalCode'],
      [{ attribute: 'country', transforms: [capitalize] }],
    ],
  },
})

export const HK: CountryFormat = /*#__PURE__*/ deepFreeze({
  chinese: {
    array: [
      [{ attribute: 'country', transforms: [capitalize] }],
      ['region'],
      ['city'],
      ['careOf'],
      ['address1', 'address2'],
      ['companyName'],
      [
        'familyName',
        { attribute: 'givenName', separator: '' },
        { attribute: 'additionalName', separator: '' },
        'honorificPrefix',
        'honorificSuffix',
      ],
    ],
  },
  default: 'latin',
  latin: {
    array: [
      [
        'honorificPrefix',
        'givenName',
        'additionalName',
        'familyName',
        'honorificSuffix',
      ],
      ['companyName'],
      ['careOf'],
      ['address1'],
      ['address2'],
      ['city'],
      [{ attribute: 'region', transforms: [capitalize] }],
      [{ attribute: 'country', transforms: [capitalize] }],
    ],
  },
})

export const HM: CountryFormat = /*#__PURE__*/ deepFreeze({
  default: 'local',
  local: {
    array: [
      ['companyName'],
      [
        'honorificPrefix',
        'givenName',
        'additionalName',
        'familyName',
        'honorificSuffix',
      ],
      ['careOf'],
      ['address1'],
      ['address2'],
      [
        { attribute: 'city', transforms: [capitalize] },
        { attribute: 'state', transforms: [capitalize] },
        'postalCode',
      ],
      [{ attribute: 'country', transforms: [capitalize] }],
    ],
  },
})

export const HN: CountryFormat = /*#__PURE__*/ deepFreeze({
  default: 'local',
  local: {
    array: [
      [
        'honorificPrefix',
        'givenName',
        'additionalName',
        'familyName',
        'honorificSuffix',
      ],
      ['companyName'],
      ['careOf'],
      ['address1'],
      ['address2'],
      [{ attribute: 'city', transforms: [addCommaAfter] }, 'region'],
      ['postalCode'],
      [{ attribute: 'country', transforms: [capitalize] }],
    ],
  },
})

export const HT: CountryFormat = /*#__PURE__*/ deepFreeze({
  default: 'local',
  local: {
    array: [
      [
        'honorificPrefix',
        'givenName',
        'additionalName',
        'familyName',
        'honorificSuffix',
      ],
      ['companyName'],
      ['careOf'],
      ['address1'],
      ['address2'],
      ['postalCode', 'city'],
      [{ attribute: 'country', transforms: [capitalize] }],
    ],
  },
})

export const ID: CountryFormat = /*#__PURE__*/ deepFreeze({
  default: 'local',
  local: {
    array: [
      [
        'honorificPrefix',
        'givenName',
        'additionalName',
        'familyName',
        'honorificSuffix',
      ],
      ['companyName'],
      ['careOf'],
      ['address1'],
      ['address2'],
      ['city'],
      ['state', 'postalCode'],
      [{ attribute: 'country', transforms: [capitalize] }],
    ],
  },
})

export const IE: CountryFormat = /*#__PURE__*/ deepFreeze({
  default: 'local',
  local: {
    array: [
      [
        'honorificPrefix',
        'givenName',
        'additionalName',
        'familyName',
        'honorificSuffix',
      ],
      ['companyName'],
      ['careOf'],
      ['address1'],
      ['address2'],
      ['dependentLocality'],
      ['city'],
      ['region'],
      ['postalCode'],
      [{ attribute: 'country', transforms: [capitalize] }],
    ],
  },
})

export const IL: CountryFormat = /*#__PURE__*/ deepFreeze({
  default: 'local',
  local: {
    array: [
      [
        'honorificPrefix',
        'givenName',
        'additionalName',
        'familyName',
        'honorificSuffix',
      ],
      ['companyName'],
      ['careOf'],
      ['address1'],
      ['address2'],
      ['city', 'postalCode'],
      [{ attribute: 'country', transforms: [capitalize] }],
    ],
  },
})

export const IM: CountryFormat = /*#__PURE__*/ deepFreeze({
  default: 'local',
  local: {
    array: [
      [
        'honorificPrefix',
        'givenName',
        'additionalName',
        'familyName',
        'honorificSuffix',
      ],
      ['companyName'],
      ['careOf'],
      ['address1'],
      ['address2'],
      [{ attribute: 'city', transforms: [capitalize] }],
      [{ attribute: 'postalCode', transforms: [capitalize] }],
      [{ attribute: 'country', transforms: [capitalize] }],
    ],
  },
})

export const IN: CountryFormat = /*#__PURE__*/ deepFreeze({
  default: 'local',
  local: {
    array: [
      [
        'honorificPrefix',
        'givenName',
        'additionalName',
        'familyName',
        'honorificSuffix',
      ],
      ['companyName'],
      ['careOf'],
      ['address1'],
      ['address2'],
      ['city', 'postalCode'],
      ['state'],
      [{ attribute: 'country', transforms: [capitalize] }],
    ],
  },
})

export const IO: CountryFormat = /*#__PURE__*/ deepFreeze({
  default: 'local',
  local: {
    array: [
      [
        'honorificPrefix',
        'givenName',
        'additionalName',
        'familyName',
        'honorificSuffix',
      ],
      ['companyName'],
      ['careOf'],
      ['address1'],
      ['address2'],
      [{ attribute: 'city', transforms: [capitalize] }],
      [{ attribute: 'postalCode', transforms: [capitalize] }],
      [{ attribute: 'country', transforms: [capitalize] }],
    ],
  },
})

export const IQ: CountryFormat = /*#__PURE__*/ deepFreeze({
  default: 'local',
  local: {
    array: [
      ['companyName'],
      [
        'honorificPrefix',
        'givenName',
        'additionalName',
        'familyName',
        'honorificSuffix',
      ],
      ['careOf'],
      ['address1'],
      ['address2'],
      [
        { attribute: 'city', transforms: [capitalize, addCommaAfter] },
        { attribute: 'state', transforms: [capitalize] },
      ],
      ['postalCode'],
      [{ attribute: 'country', transforms: [capitalize] }],
    ],
  },
})

export const IR: CountryFormat = /*#__PURE__*/ deepFreeze({
  default: 'local',
  local: {
    array: [
      ['companyName'],
      [
        'honorificPrefix',
        'givenName',
        'additionalName',
        'familyName',
        'honorificSuffix',
      ],
      ['state'],
      [{ attribute: 'city', transforms: [addCommaAfter] }, 'dependentLocality'],
      ['careOf'],
      ['address1'],
      ['address2'],
      ['postalCode'],
      [{ attribute: 'country', transforms: [capitalize] }],
    ],
  },
})

export const IS: CountryFormat = /*#__PURE__*/ deepFreeze({
  default: 'local',
  local: {
    array: [
      [
        'honorificPrefix',
        'givenName',
        'additionalName',
        'familyName',
        'honorificSuffix',
      ],
      ['companyName'],
      ['careOf'],
      ['address1'],
      ['address2'],
      ['postalCode', 'city'],
      [{ attribute: 'country', transforms: [capitalize] }],
    ],
  },
})

export const JE: CountryFormat = /*#__PURE__*/ deepFreeze({
  default: 'local',
  local: {
    array: [
      [
        'honorificPrefix',
        'givenName',
        'additionalName',
        'familyName',
        'honorificSuffix',
      ],
      ['companyName'],
      ['careOf'],
      ['address1'],
      ['address2'],
      [{ attribute: 'city', transforms: [capitalize] }],
      [{ attribute: 'postalCode', transforms: [capitalize] }],
      [{ attribute: 'country', transforms: [capitalize] }],
    ],
  },
})

export const JM: CountryFormat = /*#__PURE__*/ deepFreeze({
  default: 'local',
  local: {
    array: [
      [
        'honorificPrefix',
        'givenName',
        'additionalName',
        'familyName',
        'honorificSuffix',
      ],
      ['companyName'],
      ['careOf'],
      ['address1'],
      ['address2'],
      ['city'],
      ['region'],
      [{ attribute: 'country', transforms: [capitalize] }],
    ],
  },
})

export const JO: CountryFormat = /*#__PURE__*/ deepFreeze({
  default: 'local',
  local: {
    array: [
      [
        'honorificPrefix',
        'givenName',
        'additionalName',
        'familyName',
        'honorificSuffix',
      ],
      ['companyName'],
      ['careOf'],
      ['address1'],
      ['address2'],
      ['city', 'postalCode'],
      [{ attribute: 'country', transforms: [capitalize] }],
    ],
  },
})

export const KE: CountryFormat = /*#__PURE__*/ deepFreeze({
  default: 'local',
  local: {
    array: [
      [
        'honorificPrefix',
        'givenName',
        'additionalName',
        'familyName',
        'honorificSuffix',
      ],
      ['companyName'],
      ['careOf'],
      ['address1'],
      ['address2'],
      ['city'],
      ['postalCode'],
      [{ attribute: 'country', transforms: [capitalize] }],
    ],
  },
})

export const KG: CountryFormat = /*#__PURE__*/ deepFreeze({
  default: 'local',
  local: {
    array: [
      [
        'honorificPrefix',
        'givenName',
        'additionalName',
        'familyName',
        'honorificSuffix',
      ],
      ['companyName'],
      ['careOf'],
      ['address1'],
      ['address2'],
      ['postalCode', 'city'],
      [{ attribute: 'country', transforms: [capitalize] }],
    ],
  },
})

export const KH: CountryFormat = /*#__PURE__*/ deepFreeze({
  default: 'local',
  local: {
    array: [
      [
        'honorificPrefix',
        'givenName',
        'additionalName',
        'familyName',
        'honorificSuffix',
      ],
      ['companyName'],
      ['careOf'],
      ['address1'],
      ['address2'],
      ['city', 'postalCode'],
      [{ attribute: 'country', transforms: [capitalize] }],
    ],
  },
})

export const KI: CountryFormat = /*#__PURE__*/ deepFreeze({
  default: 'local',
  local: {
    array: [
      [
        'honorificPrefix',
        'givenName',
        'additionalName',
        'familyName',
        'honorificSuffix',
      ],
      ['companyName'],
      ['careOf'],
      ['address1'],
      ['address2'],
      [{ attribute: 'region', transforms: [capitalize] }],
      [{ attribute: 'city', transforms: [capitalize] }],
      [{ attribute: 'country', transforms: [capitalize] }],
    ],
  },
})

export const KN: CountryFormat = /*#__PURE__*/ deepFreeze({
  default: 'local',
  local: {
    array: [
      [
        'honorificPrefix',
        'givenName',
        'additionalName',
        'familyName',
        'honorificSuffix',
      ],
      ['companyName'],
      ['careOf'],
      ['address1'],
      ['address2'],
      [{ attribute: 'city', transforms: [addCommaAfter] }, 'region'],
      [{ attribute: 'country', transforms: [capitalize] }],
    ],
  },
})

export const KW: CountryFormat = /*#__PURE__*/ deepFreeze({
  default: 'local',
  local: {
    array: [
      [
        'honorificPrefix',
        'givenName',
        'additionalName',
        'familyName',
        'honorificSuffix',
      ],
      ['companyName'],
      ['careOf'],
      ['address1'],
      ['address2'],
      ['postalCode', 'city'],
      [{ attribute: 'country', transforms: [capitalize] }],
    ],
  },
})

export const KY: CountryFormat = /*#__PURE__*/ deepFreeze({
  default: 'local',
  local: {
    array: [
      [
        'honorificPrefix',
        'givenName',
        'additionalName',
        'familyName',
        'honorificSuffix',
      ],
      ['companyName'],
      ['careOf'],
      ['address1'],
      ['address2'],
      ['region', 'postalCode'],
      [{ attribute: 'country', transforms: [capitalize] }],
    ],
  },
})

export const KZ: CountryFormat = /*#__PURE__*/ deepFreeze({
  default: 'local',
  local: {
    array: [
      ['postalCode'],
      ['state'],
      ['city'],
      ['careOf'],
      ['address1'],
      ['address2'],
      ['companyName'],
      [
        'honorificPrefix',
        'givenName',
        'additionalName',
        'familyName',
        'honorificSuffix',
      ],
      [{ attribute: 'country', transforms: [capitalize] }],
    ],
  },
})

export const LA: CountryFormat = /*#__PURE__*/ deepFreeze({
  default: 'local',
  local: {
    array: [
      [
        'honorificPrefix',
        'givenName',
        'additionalName',
        'familyName',
        'honorificSuffix',
      ],
      ['companyName'],
      ['careOf'],
      ['address1'],
      ['address2'],
      ['postalCode', 'city'],
      [{ attribute: 'country', transforms: [capitalize] }],
    ],
  },
})

export const LB: CountryFormat = /*#__PURE__*/ deepFreeze({
  default: 'local',
  local: {
    array: [
      [
        'honorificPrefix',
        'givenName',
        'additionalName',
        'familyName',
        'honorificSuffix',
      ],
      ['companyName'],
      ['careOf'],
      ['address1'],
      ['address2'],
      ['city', 'postalCode'],
      [{ attribute: 'country', transforms: [capitalize] }],
    ],
  },
})

export const LI: CountryFormat = /*#__PURE__*/ deepFreeze({
  default: 'local',
  local: {
    array: [
      ['companyName'],
      [
        'honorificPrefix',
        'givenName',
        'additionalName',
        'familyName',
        'honorificSuffix',
      ],
      ['careOf'],
      ['address1'],
      ['address2'],
      ['postalCode', 'city'],
      [{ attribute: 'country', transforms: [capitalize] }],
    ],
  },
})

export const LK: CountryFormat = /*#__PURE__*/ deepFreeze({
  default: 'local',
  local: {
    array: [
      [
        'honorificPrefix',
        'givenName',
        'additionalName',
        'familyName',
        'honorificSuffix',
      ],
      ['companyName'],
      ['careOf'],
      ['address1'],
      ['address2'],
      ['city'],
      ['postalCode'],
      [{ attribute: 'country', transforms: [capitalize] }],
    ],
  },
})

export const LR: CountryFormat = /*#__PURE__*/ deepFreeze({
  default: 'local',
  local: {
    array: [
      [
        'honorificPrefix',
        'givenName',
        'additionalName',
        'familyName',
        'honorificSuffix',
      ],
      ['companyName'],
      ['careOf'],
      ['address1'],
      ['address2'],
      ['postalCode', 'city'],
      [{ attribute: 'country', transforms: [capitalize] }],
    ],
  },
})

export const LS: CountryFormat = /*#__PURE__*/ deepFreeze({
  default: 'local',
  local: {
    array: [
      [
        'honorificPrefix',
        'givenName',
        'additionalName',
        'familyName',
        'honorificSuffix',
      ],
      ['companyName'],
      ['careOf'],
      ['address1'],
      ['address2'],
      ['city', 'postalCode'],
      [{ attribute: 'country', transforms: [capitalize] }],
    ],
  },
})

export const LT: CountryFormat = /*#__PURE__*/ deepFreeze({
  default: 'local',
  local: {
    array: [
      ['companyName'],
      [
        'honorificPrefix',
        'givenName',
        'additionalName',
        'familyName',
        'honorificSuffix',
      ],
      ['careOf'],
      ['address1'],
      ['address2'],
      ['postalCode', 'city', 'state'],
      [{ attribute: 'country', transforms: [capitalize] }],
    ],
  },
})

export const LU: CountryFormat = /*#__PURE__*/ deepFreeze({
  default: 'local',
  local: {
    array: [
      ['companyName'],
      [
        'honorificPrefix',
        'givenName',
        'additionalName',
        'familyName',
        'honorificSuffix',
      ],
      ['careOf'],
      ['address1'],
      ['address2'],
      ['postalCode', 'city'],
      [{ attribute: 'country', transforms: [capitalize] }],
    ],
  },
})

export const LV: CountryFormat = /*#__PURE__*/ deepFreeze({
  default: 'local',
  local: {
    array: [
      [
        'honorificPrefix',
        'givenName',
        'additionalName',
        'familyName',
        'honorificSuffix',
      ],
      ['companyName'],
      ['careOf'],
      ['address1'],
      ['address2'],
      ['state'],
      [{ attribute: 'city', transforms: [addCommaAfter] }, 'postalCode'],
      [{ attribute: 'country', transforms: [capitalize] }],
    ],
  },
})

export const MA: CountryFormat = /*#__PURE__*/ deepFreeze({
  default: 'local',
  local: {
    array: [
      [
        'honorificPrefix',
        'givenName',
        'additionalName',
        'familyName',
        'honorificSuffix',
      ],
      ['companyName'],
      ['careOf'],
      ['address1'],
      ['address2'],
      ['postalCode', 'city'],
      [{ attribute: 'country', transforms: [capitalize] }],
    ],
  },
})

export const MC: CountryFormat = /*#__PURE__*/ deepFreeze({
  default: 'local',
  local: {
    array: [
      [
        'honorificPrefix',
        'givenName',
        'additionalName',
        'familyName',
        'honorificSuffix',
      ],
      ['companyName'],
      ['careOf'],
      ['address1'],
      ['address2'],
      ['postalCode', 'city'],
      [{ attribute: 'country', transforms: [capitalize] }],
    ],
  },
})

export const MD: CountryFormat = /*#__PURE__*/ deepFreeze({
  default: 'local',
  local: {
    array: [
      [
        'honorificPrefix',
        'givenName',
        'additionalName',
        'familyName',
        'honorificSuffix',
      ],
      ['companyName'],
      ['careOf'],
      ['address1'],
      ['address2'],
      ['postalCode', 'city'],
      [{ attribute: 'country', transforms: [capitalize] }],
    ],
  },
})

export const ME: CountryFormat = /*#__PURE__*/ deepFreeze({
  default: 'local',
  local: {
    array: [
      [
        'honorificPrefix',
        'givenName',
        'additionalName',
        'familyName',
        'honorificSuffix',
      ],
      ['companyName'],
      ['careOf'],
      ['address1'],
      ['address2'],
      ['postalCode', 'city'],
      [{ attribute: 'country', transforms: [capitalize] }],
    ],
  },
})

export const MF: CountryFormat = /*#__PURE__*/ deepFreeze({
  default: 'local',
  local: {
    array: [
      ['companyName'],
      [
        'honorificPrefix',
        'givenName',
        'additionalName',
        'familyName',
        'honorificSuffix',
      ],
      ['careOf'],
      ['address1'],
      ['address2'],
      ['postalCode', { attribute: 'city', transforms: [capitalize] }],
      [{ attribute: 'country', transforms: [capitalize] }],
    ],
  },
})

export const MG: CountryFormat = /*#__PURE__*/ deepFreeze({
  default: 'local',
  local: {
    array: [
      [
        'honorificPrefix',
        'givenName',
        'additionalName',
        'familyName',
        'honorificSuffix',
      ],
      ['companyName'],
      ['careOf'],
      ['address1'],
      ['address2'],
      ['postalCode', 'city'],
      [{ attribute: 'country', transforms: [capitalize] }],
    ],
  },
})

export const MH: CountryFormat = /*#__PURE__*/ deepFreeze({
  default: 'local',
  local: {
    array: [
      [
        'honorificPrefix',
        'givenName',
        'additionalName',
        'familyName',
        'honorificSuffix',
      ],
      ['companyName'],
      ['careOf'],
      ['address1'],
      ['address2'],
      [
        { attribute: 'city', transforms: [capitalize] },
        { attribute: 'state', transforms: [capitalize] },
        'postalCode',
      ],
      [{ attribute: 'country', transforms: [capitalize] }],
    ],
  },
})

export const MK: CountryFormat = /*#__PURE__*/ deepFreeze({
  default: 'local',
  local: {
    array: [
      [
        'honorificPrefix',
        'givenName',
        'additionalName',
        'familyName',
        'honorificSuffix',
      ],
      ['companyName'],
      ['careOf'],
      ['address1'],
      ['address2'],
      ['postalCode', 'city'],
      [{ attribute: 'country', transforms: [capitalize] }],
    ],
  },
})

export const MM: CountryFormat = /*#__PURE__*/ deepFreeze({
  default: 'local',
  local: {
    array: [
      [
        'honorificPrefix',
        'givenName',
        'additionalName',
        'familyName',
        'honorificSuffix',
      ],
      ['companyName'],
      ['careOf'],
      ['address1'],
      ['address2'],
      [{ attribute: 'city', transforms: [addCommaAfter] }, 'postalCode'],
      [{ attribute: 'country', transforms: [capitalize] }],
    ],
  },
})

export const MN: CountryFormat = /*#__PURE__*/ deepFreeze({
  default: 'local',
  local: {
    array: [
      [
        'honorificPrefix',
        'givenName',
        'additionalName',
        'familyName',
        'honorificSuffix',
      ],
      ['companyName'],
      ['careOf'],
      ['address1'],
      ['address2'],
      ['city'],
      ['state', 'postalCode'],
      [{ attribute: 'country', transforms: [capitalize] }],
    ],
  },
})

export const MO: CountryFormat = /*#__PURE__*/ deepFreeze({
  chinese: {
    array: [
      [{ attribute: 'country', transforms: [capitalize] }],
      ['careOf'],
      ['address1', 'address2'],
      ['companyName'],
      [
        'familyName',
        { attribute: 'givenName', separator: '' },
        { attribute: 'additionalName', separator: '' },
        'honorificPrefix',
        'honorificSuffix',
      ],
    ],
  },
  default: 'latin',
  latin: {
    array: [
      [
        'honorificPrefix',
        'givenName',
        'additionalName',
        'familyName',
        'honorificSuffix',
      ],
      ['companyName'],
      ['careOf'],
      ['address1'],
      ['address2'],
      [{ attribute: 'country', transforms: [capitalize] }],
    ],
  },
})

export const MP: CountryFormat = /*#__PURE__*/ deepFreeze({
  default: 'local',
  local: {
    array: [
      [
        'honorificPrefix',
        'givenName',
        'additionalName',
        'familyName',
        'honorificSuffix',
      ],
      ['companyName'],
      ['careOf'],
      ['address1'],
      ['address2'],
      [
        { attribute: 'city', transforms: [capitalize] },
        { attribute: 'state', transforms: [capitalize] },
        'postalCode',
      ],
      [{ attribute: 'country', transforms: [capitalize] }],
    ],
  },
})

export const MQ: CountryFormat = /*#__PURE__*/ deepFreeze({
  default: 'local',
  local: {
    array: [
      ['companyName'],
      [
        'honorificPrefix',
        'givenName',
        'additionalName',
        'familyName',
        'honorificSuffix',
      ],
      ['careOf'],
      ['address1'],
      ['address2'],
      ['postalCode', { attribute: 'city', transforms: [capitalize] }],
      [{ attribute: 'country', transforms: [capitalize] }],
    ],
  },
})

export const MT: CountryFormat = /*#__PURE__*/ deepFreeze({
  default: 'local',
  local: {
    array: [
      [
        'honorificPrefix',
        'givenName',
        'additionalName',
        'familyName',
        'honorificSuffix',
      ],
      ['companyName'],
      ['careOf'],
      ['address1'],
      ['address2'],
      [
        { attribute: 'city', transforms: [capitalize] },
        { attribute: 'postalCode', transforms: [capitalize] },
      ],
      [{ attribute: 'country', transforms: [capitalize] }],
    ],
  },
})

export const MU: CountryFormat = /*#__PURE__*/ deepFreeze({
  default: 'local',
  local: {
    array: [
      [
        'honorificPrefix',
        'givenName',
        'additionalName',
        'familyName',
        'honorificSuffix',
      ],
      ['companyName'],
      ['careOf'],
      ['address1'],
      ['address2'],
      [{ attribute: 'postalCode', transforms: [capitalize] }],
      [{ attribute: 'city', transforms: [capitalize] }],
      [{ attribute: 'country', transforms: [capitalize] }],
    ],
  },
})

export const MV: CountryFormat = /*#__PURE__*/ deepFreeze({
  default: 'local',
  local: {
    array: [
      [
        'honorificPrefix',
        'givenName',
        'additionalName',
        'familyName',
        'honorificSuffix',
      ],
      ['companyName'],
      ['careOf'],
      ['address1'],
      ['address2'],
      ['city', 'postalCode'],
      [{ attribute: 'country', transforms: [capitalize] }],
    ],
  },
})

export const MW: CountryFormat = /*#__PURE__*/ deepFreeze({
  default: 'local',
  local: {
    array: [
      [
        'honorificPrefix',
        'givenName',
        'additionalName',
        'familyName',
        'honorificSuffix',
      ],
      ['companyName'],
      ['careOf'],
      ['address1'],
      ['address2'],
      ['city'],
      [{ attribute: 'country', transforms: [capitalize] }],
    ],
  },
})

export const MX: CountryFormat = /*#__PURE__*/ deepFreeze({
  default: 'local',
  local: {
    array: [
      [
        'honorificPrefix',
        'givenName',
        'additionalName',
        'familyName',
        'honorificSuffix',
      ],
      ['companyName'],
      ['careOf'],
      ['address1'],
      ['address2'],
      ['dependentLocality'],
      [
        { attribute: 'postalCode', transforms: [capitalize] },
        { attribute: 'city', transforms: [capitalize, addCommaAfter] },
        { attribute: 'state', transforms: [capitalize] },
      ],
      [{ attribute: 'country', transforms: [capitalize] }],
    ],
  },
})

export const MZ: CountryFormat = /*#__PURE__*/ deepFreeze({
  default: 'local',
  local: {
    array: [
      [
        'honorificPrefix',
        'givenName',
        'additionalName',
        'familyName',
        'honorificSuffix',
      ],
      ['companyName'],
      ['careOf'],
      ['address1'],
      ['address2'],
      ['postalCode', 'city', 'state'],
      [{ attribute: 'country', transforms: [capitalize] }],
    ],
  },
})

export const NA: CountryFormat = /*#__PURE__*/ deepFreeze({
  default: 'local',
  local: {
    array: [
      [
        'honorificPrefix',
        'givenName',
        'additionalName',
        'familyName',
        'honorificSuffix',
      ],
      ['companyName'],
      ['careOf'],
      ['address1'],
      ['address2'],
      ['city'],
      ['postalCode'],
      [{ attribute: 'country', transforms: [capitalize] }],
    ],
  },
})

export const NC: CountryFormat = /*#__PURE__*/ deepFreeze({
  default: 'local',
  local: {
    array: [
      ['companyName'],
      [
        'honorificPrefix',
        'givenName',
        'additionalName',
        'familyName',
        'honorificSuffix',
      ],
      ['careOf'],
      ['address1'],
      ['address2'],
      ['postalCode', { attribute: 'city', transforms: [capitalize] }],
      [{ attribute: 'country', transforms: [capitalize] }],
    ],
  },
})

export const NE: CountryFormat = /*#__PURE__*/ deepFreeze({
  default: 'local',
  local: {
    array: [
      [
        'honorificPrefix',
        'givenName',
        'additionalName',
        'familyName',
        'honorificSuffix',
      ],
      ['companyName'],
      ['careOf'],
      ['address1'],
      ['address2'],
      ['postalCode', 'city'],
      [{ attribute: 'country', transforms: [capitalize] }],
    ],
  },
})

export const NF: CountryFormat = /*#__PURE__*/ deepFreeze({
  default: 'local',
  local: {
    array: [
      ['companyName'],
      [
        'honorificPrefix',
        'givenName',
        'additionalName',
        'familyName',
        'honorificSuffix',
      ],
      ['careOf'],
      ['address1'],
      ['address2'],
      [
        { attribute: 'city', transforms: [capitalize] },
        { attribute: 'state', transforms: [capitalize] },
        'postalCode',
      ],
      [{ attribute: 'country', transforms: [capitalize] }],
    ],
  },
})

export const NG: CountryFormat = /*#__PURE__*/ deepFreeze({
  default: 'local',
  local: {
    array: [
      [
        'honorificPrefix',
        'givenName',
        'additionalName',
        'familyName',
        'honorificSuffix',
      ],
      ['companyName'],
      ['careOf'],
      ['address1'],
      ['address2'],
      ['dependentLocality'],
      [
        { attribute: 'city', transforms: [capitalize] },
        { attribute: 'postalCode', transforms: [capitalize] },
      ],
      [{ attribute: 'state', transforms: [capitalize] }],
      [{ attribute: 'country', transforms: [capitalize] }],
    ],
  },
})

export const NI: CountryFormat = /*#__PURE__*/ deepFreeze({
  default: 'local',
  local: {
    array: [
      [
        'honorificPrefix',
        'givenName',
        'additionalName',
        'familyName',
        'honorificSuffix',
      ],
      ['companyName'],
      ['careOf'],
      ['address1'],
      ['address2'],
      ['postalCode'],
      [
        { attribute: 'city', transforms: [capitalize, addCommaAfter] },
        { attribute: 'region', transforms: [capitalize] },
      ],
      [{ attribute: 'country', transforms: [capitalize] }],
    ],
  },
})

export const NP: CountryFormat = /*#__PURE__*/ deepFreeze({
  default: 'local',
  local: {
    array: [
      [
        'honorificPrefix',
        'givenName',
        'additionalName',
        'familyName',
        'honorificSuffix',
      ],
      ['companyName'],
      ['careOf'],
      ['address1'],
      ['address2'],
      ['city', 'postalCode'],
      [{ attribute: 'country', transforms: [capitalize] }],
    ],
  },
})

export const NR: CountryFormat = /*#__PURE__*/ deepFreeze({
  default: 'local',
  local: {
    array: [
      [
        'honorificPrefix',
        'givenName',
        'additionalName',
        'familyName',
        'honorificSuffix',
      ],
      ['companyName'],
      ['careOf'],
      ['address1'],
      ['address2'],
      ['region'],
      [{ attribute: 'country', transforms: [capitalize] }],
    ],
  },
})

export const NZ: CountryFormat = /*#__PURE__*/ deepFreeze({
  default: 'local',
  local: {
    array: [
      [
        'honorificPrefix',
        'givenName',
        'additionalName',
        'familyName',
        'honorificSuffix',
      ],
      ['companyName'],
      ['careOf'],
      ['address1'],
      ['address2'],
      ['dependentLocality'],
      ['city', 'postalCode'],
      [{ attribute: 'country', transforms: [capitalize] }],
    ],
  },
})

export const OM: CountryFormat = /*#__PURE__*/ deepFreeze({
  default: 'local',
  local: {
    array: [
      [
        'honorificPrefix',
        'givenName',
        'additionalName',
        'familyName',
        'honorificSuffix',
      ],
      ['companyName'],
      ['careOf'],
      ['address1'],
      ['address2'],
      ['postalCode'],
      ['city'],
      [{ attribute: 'country', transforms: [capitalize] }],
    ],
  },
})

export const PA: CountryFormat = /*#__PURE__*/ deepFreeze({
  default: 'local',
  local: {
    array: [
      [
        'honorificPrefix',
        'givenName',
        'additionalName',
        'familyName',
        'honorificSuffix',
      ],
      ['companyName'],
      ['careOf'],
      ['address1'],
      ['address2'],
      [{ attribute: 'city', transforms: [capitalize] }],
      [{ attribute: 'state', transforms: [capitalize] }],
      [{ attribute: 'country', transforms: [capitalize] }],
    ],
  },
})

export const PE: CountryFormat = /*#__PURE__*/ deepFreeze({
  default: 'local',
  local: {
    array: [
      [
        'honorificPrefix',
        'givenName',
        'additionalName',
        'firstFamilyName',
        'secondFamilyName',
        'honorificSuffix',
      ],
      ['companyName'],
      ['careOf'],
      ['address1', 'address2'],
      [{ attribute: 'city', transforms: [capitalize] }, 'postalCode'],
      ['state'],
      [{ attribute: 'country', transforms: [capitalize] }],
    ],
  },
})

export const PF: CountryFormat = /*#__PURE__*/ deepFreeze({
  default: 'local',
  local: {
    array: [
      [
        'honorificPrefix',
        'givenName',
        'additionalName',
        'familyName',
        'honorificSuffix',
      ],
      ['companyName'],
      ['careOf'],
      ['address1'],
      ['address2'],
      [
        'postalCode',
        { attribute: 'city', transforms: [capitalize] },
        { attribute: 'region', transforms: [capitalize] },
      ],
      [{ attribute: 'country', transforms: [capitalize] }],
    ],
  },
})

export const PG: CountryFormat = /*#__PURE__*/ deepFreeze({
  default: 'local',
  local: {
    array: [
      [
        'honorificPrefix',
        'givenName',
        'additionalName',
        'familyName',
        'honorificSuffix',
      ],
      ['companyName'],
      ['careOf'],
      ['address1'],
      ['address2'],
      ['city', 'postalCode', 'state'],
      [{ attribute: 'country', transforms: [capitalize] }],
    ],
  },
})

export const PH: CountryFormat = /*#__PURE__*/ deepFreeze({
  default: 'local',
  local: {
    array: [
      [
        'honorificPrefix',
        'givenName',
        'additionalName',
        'familyName',
        'honorificSuffix',
      ],
      ['companyName'],
      ['careOf'],
      ['address1'],
      ['address2'],
      [{ attribute: 'dependentLocality', transforms: [addCommaAfter] }, 'city'],
      ['postalCode', 'state'],
      [{ attribute: 'country', transforms: [capitalize] }],
    ],
  },
})

export const PK: CountryFormat = /*#__PURE__*/ deepFreeze({
  default: 'local',
  local: {
    array: [
      [
        'honorificPrefix',
        'givenName',
        'additionalName',
        'familyName',
        'honorificSuffix',
      ],
      ['companyName'],
      ['careOf'],
      ['address1'],
      ['address2'],
      ['dependentLocality'],
      ['city', 'postalCode'],
      [{ attribute: 'country', transforms: [capitalize] }],
    ],
  },
})

export const PM: CountryFormat = /*#__PURE__*/ deepFreeze({
  default: 'local',
  local: {
    array: [
      ['companyName'],
      [
        'honorificPrefix',
        'givenName',
        'additionalName',
        'familyName',
        'honorificSuffix',
      ],
      ['careOf'],
      ['address1'],
      ['address2'],
      ['postalCode', { attribute: 'city', transforms: [capitalize] }],
      [{ attribute: 'country', transforms: [capitalize] }],
    ],
  },
})

export const PN: CountryFormat = /*#__PURE__*/ deepFreeze({
  default: 'local',
  local: {
    array: [
      [
        'honorificPrefix',
        'givenName',
        'additionalName',
        'familyName',
        'honorificSuffix',
      ],
      ['companyName'],
      ['careOf'],
      ['address1'],
      ['address2'],
      [{ attribute: 'city', transforms: [capitalize] }],
      [{ attribute: 'postalCode', transforms: [capitalize] }],
      [{ attribute: 'country', transforms: [capitalize] }],
    ],
  },
})

export const PR: CountryFormat = /*#__PURE__*/ deepFreeze({
  default: 'local',
  local: {
    array: [
      [
        'honorificPrefix',
        'givenName',
        'additionalName',
        'familyName',
        'honorificSuffix',
      ],
      ['companyName'],
      ['careOf'],
      ['address1'],
      ['address2'],
      [{ attribute: 'city', transforms: [capitalize] }, 'postalCode'],
      [{ attribute: 'country', transforms: [capitalize] }],
    ],
  },
})

export const PW: CountryFormat = /*#__PURE__*/ deepFreeze({
  default: 'local',
  local: {
    array: [
      [
        'honorificPrefix',
        'givenName',
        'additionalName',
        'familyName',
        'honorificSuffix',
      ],
      ['companyName'],
      ['careOf'],
      ['address1'],
      ['address2'],
      [
        { attribute: 'city', transforms: [capitalize] },
        { attribute: 'state', transforms: [capitalize] },
        'postalCode',
      ],
      [{ attribute: 'country', transforms: [capitalize] }],
    ],
  },
})

export const RE: CountryFormat = /*#__PURE__*/ deepFreeze({
  default: 'local',
  local: {
    array: [
      ['companyName'],
      [
        'honorificPrefix',
        'givenName',
        'additionalName',
        'familyName',
        'honorificSuffix',
      ],
      ['careOf'],
      ['address1'],
      ['address2'],
      ['postalCode', { attribute: 'city', transforms: [capitalize] }],
      [{ attribute: 'country', transforms: [capitalize] }],
    ],
  },
})

export const SA: CountryFormat = /*#__PURE__*/ deepFreeze({
  default: 'local',
  local: {
    array: [
      [
        'honorificPrefix',
        'givenName',
        'additionalName',
        'familyName',
        'honorificSuffix',
      ],
      ['companyName'],
      ['careOf'],
      ['address1'],
      ['address2'],
      ['city', 'postalCode'],
      [{ attribute: 'country', transforms: [capitalize] }],
    ],
  },
})

export const SC: CountryFormat = /*#__PURE__*/ deepFreeze({
  default: 'local',
  local: {
    array: [
      [
        'honorificPrefix',
        'givenName',
        'additionalName',
        'familyName',
        'honorificSuffix',
      ],
      ['companyName'],
      ['careOf'],
      ['address1'],
      ['address2'],
      ['city'],
      [{ attribute: 'region', transforms: [capitalize] }],
      [{ attribute: 'country', transforms: [capitalize] }],
    ],
  },
})

export const SD: CountryFormat = /*#__PURE__*/ deepFreeze({
  default: 'local',
  local: {
    array: [
      [
        'honorificPrefix',
        'givenName',
        'additionalName',
        'familyName',
        'honorificSuffix',
      ],
      ['companyName'],
      ['careOf'],
      ['address1'],
      ['address2'],
      ['city'],
      ['postalCode'],
      [{ attribute: 'country', transforms: [capitalize] }],
    ],
  },
})

export const SH: CountryFormat = /*#__PURE__*/ deepFreeze({
  default: 'local',
  local: {
    array: [
      [
        'honorificPrefix',
        'givenName',
        'additionalName',
        'familyName',
        'honorificSuffix',
      ],
      ['companyName'],
      ['careOf'],
      ['address1'],
      ['address2'],
      [{ attribute: 'city', transforms: [capitalize] }],
      [{ attribute: 'postalCode', transforms: [capitalize] }],
      [{ attribute: 'country', transforms: [capitalize] }],
    ],
  },
})

export const SJ: CountryFormat = /*#__PURE__*/ deepFreeze({
  default: 'local',
  local: {
    array: [
      [
        'honorificPrefix',
        'givenName',
        'additionalName',
        'familyName',
        'honorificSuffix',
      ],
      ['companyName'],
      ['careOf'],
      ['address1'],
      ['address2'],
      ['postalCode', 'city'],
      [{ attribute: 'country', transforms: [capitalize] }],
    ],
  },
})

export const SK: CountryFormat = /*#__PURE__*/ deepFreeze({
  default: 'local',
  local: {
    array: [
      [
        'honorificPrefix',
        'givenName',
        'additionalName',
        'familyName',
        'honorificSuffix',
      ],
      ['companyName'],
      ['careOf'],
      ['address1'],
      ['address2'],
      ['postalCode', 'city'],
      [{ attribute: 'country', transforms: [capitalize] }],
    ],
  },
})

export const SM: CountryFormat = /*#__PURE__*/ deepFreeze({
  default: 'local',
  local: {
    array: [
      [
        'honorificPrefix',
        'givenName',
        'additionalName',
        'familyName',
        'honorificSuffix',
      ],
      ['companyName'],
      ['careOf'],
      ['address1'],
      ['address2'],
      ['postalCode', 'city'],
      [{ attribute: 'country', transforms: [capitalize] }],
    ],
  },
})

export const SN: CountryFormat = /*#__PURE__*/ deepFreeze({
  default: 'local',
  local: {
    array: [
      [
        'honorificPrefix',
        'givenName',
        'additionalName',
        'familyName',
        'honorificSuffix',
      ],
      ['companyName'],
      ['careOf'],
      ['address1'],
      ['address2'],
      ['postalCode', 'city'],
      [{ attribute: 'country', transforms: [capitalize] }],
    ],
  },
})

export const SO: CountryFormat = /*#__PURE__*/ deepFreeze({
  default: 'local',
  local: {
    array: [
      [
        'honorificPrefix',
        'givenName',
        'additionalName',
        'familyName',
        'honorificSuffix',
      ],
      ['companyName'],
      ['careOf'],
      ['address1'],
      ['address2'],
      [
        { attribute: 'city', transforms: [capitalize, addCommaAfter] },
        { attribute: 'state', transforms: [capitalize] },
        'postalCode',
      ],
      [{ attribute: 'country', transforms: [capitalize] }],
    ],
  },
})

export const SR: CountryFormat = /*#__PURE__*/ deepFreeze({
  default: 'local',
  local: {
    array: [
      [
        'honorificPrefix',
        'givenName',
        'additionalName',
        'familyName',
        'honorificSuffix',
      ],
      ['companyName'],
      ['careOf'],
      ['address1'],
      ['address2'],
      ['city'],
      [{ attribute: 'state', transforms: [capitalize] }],
      [{ attribute: 'country', transforms: [capitalize] }],
    ],
  },
})

export const SV: CountryFormat = /*#__PURE__*/ deepFreeze({
  default: 'local',
  local: {
    array: [
      [
        'honorificPrefix',
        'givenName',
        'additionalName',
        'familyName',
        'honorificSuffix',
      ],
      ['companyName'],
      ['careOf'],
      ['address1'],
      ['address2'],
      [
        { attribute: 'postalCode', transforms: [capitalize] },
        { attribute: 'city', transforms: [capitalize] },
      ],
      [{ attribute: 'state', transforms: [capitalize] }],
      [{ attribute: 'country', transforms: [capitalize] }],
    ],
  },
})

export const SZ: CountryFormat = /*#__PURE__*/ deepFreeze({
  default: 'local',
  local: {
    array: [
      [
        'honorificPrefix',
        'givenName',
        'additionalName',
        'familyName',
        'honorificSuffix',
      ],
      ['companyName'],
      ['careOf'],
      ['address1'],
      ['address2'],
      [{ attribute: 'city', transforms: [capitalize] }],
      [{ attribute: 'postalCode', transforms: [capitalize] }],
      [{ attribute: 'country', transforms: [capitalize] }],
    ],
  },
})

export const TA: CountryFormat = /*#__PURE__*/ deepFreeze({
  default: 'local',
  local: {
    array: [
      [
        'honorificPrefix',
        'givenName',
        'additionalName',
        'familyName',
        'honorificSuffix',
      ],
      ['companyName'],
      ['careOf'],
      ['address1'],
      ['address2'],
      ['city'],
      ['postalCode'],
      [{ attribute: 'country', transforms: [capitalize] }],
    ],
  },
})

export const TC: CountryFormat = /*#__PURE__*/ deepFreeze({
  default: 'local',
  local: {
    array: [
      [
        'honorificPrefix',
        'givenName',
        'additionalName',
        'familyName',
        'honorificSuffix',
      ],
      ['companyName'],
      ['careOf'],
      ['address1'],
      ['address2'],
      [{ attribute: 'city', transforms: [capitalize] }],
      [{ attribute: 'postalCode', transforms: [capitalize] }],
      [{ attribute: 'country', transforms: [capitalize] }],
    ],
  },
})

export const TH: CountryFormat = /*#__PURE__*/ deepFreeze({
  default: 'local',
  local: {
    array: [
      [
        'honorificPrefix',
        'givenName',
        'additionalName',
        'familyName',
        'honorificSuffix',
      ],
      ['companyName'],
      ['careOf'],
      ['address1'],
      ['address2'],
      ['dependentLocality', 'city'],
      [{ attribute: 'state', transforms: [capitalize] }, 'postalCode'],
      [{ attribute: 'country', transforms: [capitalize] }],
    ],
  },
})

export const TJ: CountryFormat = /*#__PURE__*/ deepFreeze({
  default: 'local',
  local: {
    array: [
      [
        'honorificPrefix',
        'givenName',
        'additionalName',
        'familyName',
        'honorificSuffix',
      ],
      ['companyName'],
      ['careOf'],
      ['address1'],
      ['address2'],
      ['postalCode', 'city'],
      [{ attribute: 'country', transforms: [capitalize] }],
    ],
  },
})

export const TM: CountryFormat = /*#__PURE__*/ deepFreeze({
  default: 'local',
  local: {
    array: [
      [
        'honorificPrefix',
        'givenName',
        'additionalName',
        'familyName',
        'honorificSuffix',
      ],
      ['companyName'],
      ['careOf'],
      ['address1'],
      ['address2'],
      ['postalCode', 'city'],
      [{ attribute: 'country', transforms: [capitalize] }],
    ],
  },
})

export const TN: CountryFormat = /*#__PURE__*/ deepFreeze({
  default: 'local',
  local: {
    array: [
      [
        'honorificPrefix',
        'givenName',
        'additionalName',
        'familyName',
        'honorificSuffix',
      ],
      ['companyName'],
      ['careOf'],
      ['address1'],
      ['address2'],
      ['postalCode', 'city'],
      [{ attribute: 'country', transforms: [capitalize] }],
    ],
  },
})

export const TV: CountryFormat = /*#__PURE__*/ deepFreeze({
  default: 'local',
  local: {
    array: [
      [
        'honorificPrefix',
        'givenName',
        'additionalName',
        'familyName',
        'honorificSuffix',
      ],
      ['companyName'],
      ['careOf'],
      ['address1'],
      ['address2'],
      [{ attribute: 'city', transforms: [capitalize] }],
      [{ attribute: 'region', transforms: [capitalize] }],
      [{ attribute: 'country', transforms: [capitalize] }],
    ],
  },
})

export const TW: CountryFormat = /*#__PURE__*/ deepFreeze({
  chinese: {
    array: [
      [{ attribute: 'country', transforms: [capitalize] }],
      ['postalCode'],
      ['region', { attribute: 'city', separator: '' }],
      ['careOf'],
      ['address1', 'address2'],
      ['companyName'],
      [
        'familyName',
        { attribute: 'givenName', separator: '' },
        { attribute: 'additionalName', separator: '' },
        'honorificPrefix',
        'honorificSuffix',
      ],
    ],
  },
  default: 'latin',
  latin: {
    array: [
      [
        'honorificPrefix',
        'givenName',
        'additionalName',
        'familyName',
        'honorificSuffix',
      ],
      ['companyName'],
      ['careOf'],
      ['address1'],
      ['address2'],
      [
        { attribute: 'city', transforms: [addCommaAfter] },
        'region',
        'postalCode',
      ],
      [{ attribute: 'country', transforms: [capitalize] }],
    ],
  },
})

export const TZ: CountryFormat = /*#__PURE__*/ deepFreeze({
  default: 'local',
  local: {
    array: [
      [
        'honorificPrefix',
        'givenName',
        'additionalName',
        'familyName',
        'honorificSuffix',
      ],
      ['companyName'],
      ['careOf'],
      ['address1'],
      ['address2'],
      ['postalCode', 'city'],
      [{ attribute: 'country', transforms: [capitalize] }],
    ],
  },
})

export const UA: CountryFormat = /*#__PURE__*/ deepFreeze({
  default: 'local',
  local: {
    array: [
      [
        'honorificPrefix',
        'givenName',
        'additionalName',
        'familyName',
        'honorificSuffix',
      ],
      ['companyName'],
      ['careOf'],
      ['address1'],
      ['address2'],
      ['city'],
      ['region'],
      ['postalCode'],
      [{ attribute: 'country', transforms: [capitalize] }],
    ],
  },
})

export const UM: CountryFormat = /*#__PURE__*/ deepFreeze({
  default: 'local',
  local: {
    array: [
      [
        'honorificPrefix',
        'givenName',
        'additionalName',
        'familyName',
        'honorificSuffix',
      ],
      ['companyName'],
      ['careOf'],
      ['address1'],
      ['address2'],
      [
        { attribute: 'city', transforms: [capitalize] },
        { attribute: 'state', transforms: [capitalize] },
        'postalCode',
      ],
      [{ attribute: 'country', transforms: [capitalize] }],
    ],
  },
})

export const UY: CountryFormat = /*#__PURE__*/ deepFreeze({
  default: 'local',
  local: {
    array: [
      [
        'honorificPrefix',
        'givenName',
        'additionalName',
        'firstFamilyName',
        'secondFamilyName',
        'honorificSuffix',
      ],
      ['companyName'],
      ['careOf'],
      ['address1', 'address2'],
      [
        'postalCode',
        { attribute: 'city', transforms: [capitalize, addCommaAfter] },
        { attribute: 'state', transforms: [omitIfSameAsCity, capitalize] },
      ],
      [{ attribute: 'country', transforms: [capitalize] }],
    ],
  },
})

export const UZ: CountryFormat = /*#__PURE__*/ deepFreeze({
  default: 'local',
  local: {
    array: [
      [
        'honorificPrefix',
        'givenName',
        'additionalName',
        'familyName',
        'honorificSuffix',
      ],
      ['companyName'],
      ['careOf'],
      ['address1'],
      ['address2'],
      ['postalCode', { attribute: 'city', transforms: [capitalize] }],
      [{ attribute: 'state', transforms: [capitalize] }],
      [{ attribute: 'country', transforms: [capitalize] }],
    ],
  },
})

export const VA: CountryFormat = /*#__PURE__*/ deepFreeze({
  default: 'local',
  local: {
    array: [
      [
        'honorificPrefix',
        'givenName',
        'additionalName',
        'familyName',
        'honorificSuffix',
      ],
      ['companyName'],
      ['careOf'],
      ['address1'],
      ['address2'],
      ['postalCode', 'city'],
      [{ attribute: 'country', transforms: [capitalize] }],
    ],
  },
})

export const VC: CountryFormat = /*#__PURE__*/ deepFreeze({
  default: 'local',
  local: {
    array: [
      [
        'honorificPrefix',
        'givenName',
        'additionalName',
        'familyName',
        'honorificSuffix',
      ],
      ['companyName'],
      ['careOf'],
      ['address1'],
      ['address2'],
      ['city', 'postalCode'],
      [{ attribute: 'country', transforms: [capitalize] }],
    ],
  },
})

export const VE: CountryFormat = /*#__PURE__*/ deepFreeze({
  default: 'local',
  local: {
    array: [
      [
        'honorificPrefix',
        'givenName',
        'additionalName',
        'firstFamilyName',
        'secondFamilyName',
        'honorificSuffix',
      ],
      ['companyName'],
      ['careOf'],
      ['address1', 'address2'],
      [{ attribute: 'city', transforms: [capitalize] }],
      [{ attribute: 'state', transforms: [capitalize] }],
      ['postalCode'],
      [{ attribute: 'country', transforms: [capitalize] }],
    ],
  },
})

export const VG: CountryFormat = /*#__PURE__*/ deepFreeze({
  default: 'local',
  local: {
    array: [
      [
        'honorificPrefix',
        'givenName',
        'additionalName',
        'familyName',
        'honorificSuffix',
      ],
      ['companyName'],
      ['careOf'],
      ['address1'],
      ['address2'],
      ['city'],
      ['postalCode'],
      [{ attribute: 'country', transforms: [capitalize] }],
    ],
  },
})

export const VI: CountryFormat = /*#__PURE__*/ deepFreeze({
  default: 'local',
  local: {
    array: [
      [
        'honorificPrefix',
        'givenName',
        'additionalName',
        'familyName',
        'honorificSuffix',
      ],
      ['companyName'],
      ['careOf'],
      ['address1'],
      ['address2'],
      [
        { attribute: 'city', transforms: [capitalize] },
        { attribute: 'state', transforms: [capitalize] },
        'postalCode',
      ],
      [{ attribute: 'country', transforms: [capitalize] }],
    ],
  },
})

export const VN: CountryFormat = /*#__PURE__*/ deepFreeze({
  default: 'local',
  local: {
    array: [
      [
        'honorificPrefix',
        'givenName',
        'additionalName',
        'familyName',
        'honorificSuffix',
      ],
      ['companyName'],
      ['careOf'],
      ['address1'],
      ['address2'],
      ['city'],
      ['state', 'postalCode'],
      [{ attribute: 'country', transforms: [capitalize] }],
    ],
  },
})

export const WF: CountryFormat = /*#__PURE__*/ deepFreeze({
  default: 'local',
  local: {
    array: [
      ['companyName'],
      [
        'honorificPrefix',
        'givenName',
        'additionalName',
        'familyName',
        'honorificSuffix',
      ],
      ['careOf'],
      ['address1'],
      ['address2'],
      ['postalCode', { attribute: 'city', transforms: [capitalize] }],
      [{ attribute: 'country', transforms: [capitalize] }],
    ],
  },
})

export const XK: CountryFormat = /*#__PURE__*/ deepFreeze({
  default: 'local',
  local: {
    array: [
      [
        'honorificPrefix',
        'givenName',
        'additionalName',
        'familyName',
        'honorificSuffix',
      ],
      ['companyName'],
      ['careOf'],
      ['address1'],
      ['address2'],
      ['postalCode', 'city'],
      [{ attribute: 'country', transforms: [capitalize] }],
    ],
  },
})

export const YT: CountryFormat = /*#__PURE__*/ deepFreeze({
  default: 'local',
  local: {
    array: [
      ['companyName'],
      [
        'honorificPrefix',
        'givenName',
        'additionalName',
        'familyName',
        'honorificSuffix',
      ],
      ['careOf'],
      ['address1'],
      ['address2'],
      ['postalCode', { attribute: 'city', transforms: [capitalize] }],
      [{ attribute: 'country', transforms: [capitalize] }],
    ],
  },
})

export const ZA: CountryFormat = /*#__PURE__*/ deepFreeze({
  default: 'local',
  local: {
    array: [
      [
        'honorificPrefix',
        'givenName',
        'additionalName',
        'familyName',
        'honorificSuffix',
      ],
      ['companyName'],
      ['careOf'],
      ['address1'],
      ['address2'],
      ['dependentLocality'],
      ['city'],
      ['postalCode'],
      [{ attribute: 'country', transforms: [capitalize] }],
    ],
  },
})

export const ZM: CountryFormat = /*#__PURE__*/ deepFreeze({
  default: 'local',
  local: {
    array: [
      [
        'honorificPrefix',
        'givenName',
        'additionalName',
        'familyName',
        'honorificSuffix',
      ],
      ['companyName'],
      ['careOf'],
      ['address1'],
      ['address2'],
      ['postalCode', 'city'],
      [{ attribute: 'country', transforms: [capitalize] }],
    ],
  },
})

export const AO: CountryFormat = /*#__PURE__*/ deepFreeze({
  default: 'local',
  local: {
    array: [
      [
        'honorificPrefix',
        'givenName',
        'additionalName',
        'familyName',
        'honorificSuffix',
      ],
      ['companyName'],
      ['careOf'],
      ['address1'],
      ['address2'],
      [{ attribute: 'city', transforms: [capitalize] }],
      [{ attribute: 'country', transforms: [capitalize] }],
    ],
  },
})

export const BW: CountryFormat = /*#__PURE__*/ deepFreeze({
  default: 'local',
  local: {
    array: [
      [
        'honorificPrefix',
        'givenName',
        'additionalName',
        'familyName',
        'honorificSuffix',
      ],
      ['companyName'],
      ['careOf'],
      ['address1'],
      ['address2'],
      [{ attribute: 'city', transforms: [capitalize] }],
      [{ attribute: 'country', transforms: [capitalize] }],
    ],
  },
})

export const BZ: CountryFormat = /*#__PURE__*/ deepFreeze({
  default: 'local',
  local: {
    array: [
      [
        'honorificPrefix',
        'givenName',
        'additionalName',
        'familyName',
        'honorificSuffix',
      ],
      ['companyName'],
      ['careOf'],
      ['address1'],
      ['address2'],
      [{ attribute: 'city', transforms: [capitalize] }],
      [{ attribute: 'country', transforms: [capitalize] }],
    ],
  },
})

export const CM: CountryFormat = /*#__PURE__*/ deepFreeze({
  default: 'local',
  local: {
    array: [
      ['companyName'],
      [
        'honorificPrefix',
        'givenName',
        'additionalName',
        'familyName',
        'honorificSuffix',
      ],
      ['careOf'],
      ['address1'],
      ['address2'],
      [{ attribute: 'city', transforms: [capitalize] }],
      [{ attribute: 'country', transforms: [capitalize] }],
    ],
  },
})

export const FJ: CountryFormat = /*#__PURE__*/ deepFreeze({
  default: 'local',
  local: {
    array: [
      [
        'honorificPrefix',
        'givenName',
        'additionalName',
        'familyName',
        'honorificSuffix',
      ],
      ['companyName'],
      ['careOf'],
      ['address1'],
      ['address2'],
      [{ attribute: 'city', transforms: [capitalize] }],
      [{ attribute: 'country', transforms: [capitalize] }],
    ],
  },
})

export const GH: CountryFormat = /*#__PURE__*/ deepFreeze({
  default: 'local',
  local: {
    array: [
      [
        'honorificPrefix',
        'givenName',
        'additionalName',
        'familyName',
        'honorificSuffix',
      ],
      ['companyName'],
      ['careOf'],
      ['address1'],
      ['address2'],
      ['city', 'postalCode'],
      [{ attribute: 'region', transforms: [capitalize] }],
      [{ attribute: 'country', transforms: [capitalize] }],
    ],
  },
})

export const LY: CountryFormat = /*#__PURE__*/ deepFreeze({
  default: 'local',
  local: {
    array: [
      [
        'honorificPrefix',
        'givenName',
        'additionalName',
        'familyName',
        'honorificSuffix',
      ],
      ['companyName'],
      ['careOf'],
      ['address1'],
      ['address2'],
      [{ attribute: 'city', transforms: [capitalize] }],
      [{ attribute: 'country', transforms: [capitalize] }],
    ],
  },
})

export const PS: CountryFormat = /*#__PURE__*/ deepFreeze({
  default: 'local',
  local: {
    array: [
      [
        'honorificPrefix',
        'givenName',
        'additionalName',
        'familyName',
        'honorificSuffix',
      ],
      ['companyName'],
      ['careOf'],
      ['address1'],
      ['address2'],
      [{ attribute: 'city', transforms: [capitalize] }, 'postalCode'],
      [{ attribute: 'country', transforms: [capitalize] }],
    ],
  },
})

export const QA: CountryFormat = /*#__PURE__*/ deepFreeze({
  default: 'local',
  local: {
    array: [
      [
        'honorificPrefix',
        'givenName',
        'additionalName',
        'familyName',
        'honorificSuffix',
      ],
      ['companyName'],
      ['careOf'],
      ['address1'],
      ['address2'],
      [{ attribute: 'city', transforms: [capitalize] }],
      [{ attribute: 'country', transforms: [capitalize] }],
    ],
  },
})

export const SY: CountryFormat = /*#__PURE__*/ deepFreeze({
  default: 'local',
  local: {
    array: [
      [
        'honorificPrefix',
        'givenName',
        'additionalName',
        'familyName',
        'honorificSuffix',
      ],
      ['companyName'],
      ['careOf'],
      ['address1'],
      ['address2'],
      [{ attribute: 'city', transforms: [capitalize] }],
      [{ attribute: 'country', transforms: [capitalize] }],
    ],
  },
})

export const TL: CountryFormat = /*#__PURE__*/ deepFreeze({
  default: 'local',
  local: {
    array: [
      [
        'honorificPrefix',
        'givenName',
        'additionalName',
        'familyName',
        'honorificSuffix',
      ],
      ['companyName'],
      ['careOf'],
      ['address1'],
      ['address2'],
      ['city', 'postalCode'],
      [{ attribute: 'country', transforms: [capitalize] }],
    ],
  },
})

export const TT: CountryFormat = /*#__PURE__*/ deepFreeze({
  default: 'local',
  local: {
    array: [
      [
        'honorificPrefix',
        'givenName',
        'additionalName',
        'familyName',
        'honorificSuffix',
      ],
      ['companyName'],
      ['careOf'],
      ['address1'],
      ['address2'],
      [{ attribute: 'city', transforms: [capitalize] }, 'postalCode'],
      [{ attribute: 'country', transforms: [capitalize] }],
    ],
  },
})

export const UG: CountryFormat = /*#__PURE__*/ deepFreeze({
  default: 'local',
  local: {
    array: [
      [
        'honorificPrefix',
        'givenName',
        'additionalName',
        'familyName',
        'honorificSuffix',
      ],
      ['companyName'],
      ['careOf'],
      ['address1'],
      ['address2'],
      ['postalCode', { attribute: 'city', transforms: [capitalize] }],
      [{ attribute: 'country', transforms: [capitalize] }],
    ],
  },
})

export const YE: CountryFormat = /*#__PURE__*/ deepFreeze({
  default: 'local',
  local: {
    array: [
      [
        'honorificPrefix',
        'givenName',
        'additionalName',
        'familyName',
        'honorificSuffix',
      ],
      ['companyName'],
      ['careOf'],
      ['address1'],
      ['address2'],
      [{ attribute: 'city', transforms: [capitalize] }],
      [{ attribute: 'country', transforms: [capitalize] }],
    ],
  },
})

export const ZW: CountryFormat = /*#__PURE__*/ deepFreeze({
  default: 'local',
  local: {
    array: [
      [
        'honorificPrefix',
        'givenName',
        'additionalName',
        'familyName',
        'honorificSuffix',
      ],
      ['companyName'],
      ['careOf'],
      ['address1'],
      ['address2'],
      [{ attribute: 'city', transforms: [capitalize] }],
      [{ attribute: 'country', transforms: [capitalize] }],
    ],
  },
})

export { _ar as EC }
export { HR as RS, HR as SI }

export { NL as AW, NL as BQ, NL as CW, NL as SX }
export { NZ as CK, NZ as NU, NZ as TK }
export { GB as MS }

export { BW as AG, BW as DM, BW as GD, BW as GM, BW as LC }
export { BW as SB, BW as SL, BW as SS, BW as TO, BW as VU, BW as WS }

export {
  CM as BI,
  CM as BJ,
  CM as CD,
  CM as CF,
  CM as CG,
  CM as DJ,
  CM as ER,
  CM as GA,
  CM as GQ,
  CM as KM,
  CM as ML,
  CM as MR,
  CM as RW,
  CM as ST,
  CM as TD,
  CM as TG,
}
