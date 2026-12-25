export type AddressParts =
  | 'additionalName'
  | 'address1'
  | 'address2'
  | 'addressNum'
  | 'careOf'
  | 'city'
  | 'companyName'
  | 'country'
  | 'countryAlpha2'
  | 'dependentLocality'
  | 'do'
  | 'dong'
  | 'familyName'
  | 'firstFamilyName'
  | 'givenName'
  | 'gu'
  | 'honorificPrefix'
  | 'honorificSuffix'
  | 'jobTitle'
  | 'postalCode'
  | 'prefecture'
  | 'province'
  | 'region'
  | 'republic'
  | 'secondFamilyName'
  | 'si'
  | 'state'
  | 'title'

export type Address = {
  [key in AddressParts]: string
}

export type AddressObject = Address

export interface TransformFunction {
  (value: string, address?: Readonly<AddressObject>): string
}

export interface AddressFormatOptions {
  attribute: keyof AddressObject
  transforms?: TransformFunction[]
  /** Printed in place of a space between this part and the part before it, when both have a value. An empty part with a separator is skipped. */
  separator?: string
}

export type AddressFormatPart = keyof AddressObject | AddressFormatOptions

export interface AddressFormat {
  array?: AddressFormatPart[][]
}

/** Makes a type and everything inside it read-only. Functions stay as they are. */
export type DeepReadonly<T> = T extends (...args: never[]) => unknown
  ? T
  : { readonly [K in keyof T]: DeepReadonly<T[K]> }

export type AcceptAddressFormat =
  DeepReadonly<AddressFormatPart[][]> | undefined

export interface AddFormatArgs {
  country: string
  format: AcceptAddressFormat
  type?: FormatTypes
}

export type FormatScripts = 'latin' | 'local'

/**
 * The formats of 1 country. `local` holds the order in the country's own
 * script, and `latin` the order in Latin script where it differs. `default`
 * names the one to print when the caller picks no script.
 */
export type CountryFormatEntries = {
  default?: FormatScripts
  local?: AddressFormat
  latin?: AddressFormat
  business?: AddressFormat
  chinese?: AddressFormat
  english?: AddressFormat
  french?: AddressFormat
  personal?: AddressFormat
}

export type AddressFormats = DeepReadonly<{
  [key: string]: CountryFormatEntries
}>

export type AddressOutputFormat = string[][]

export interface ParserInterface {
  (
    object: AddressObject,
    format: AcceptAddressFormat,
    useTransforms: boolean,
  ): AddressOutputFormat
}

export type FormatTypes =
  'business' | 'chinese' | 'default' | 'english' | 'french' | 'personal'

export type ClassProperties = {
  formatForCountry: string
  formatForType: FormatTypes
}

export interface PostalAddressOptions {
  formats: AddressFormats
  defaultFormat?: string
}
