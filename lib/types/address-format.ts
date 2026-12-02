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

export interface AddressObject extends Address {
  [key: string]: string
}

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

export type AcceptAddressFormat = AddressFormat[keyof AddressFormat]

export interface AddFormatArgs {
  country: string
  format: AcceptAddressFormat
  type?: FormatTypes
}

export interface AddressFormats {
  [key: string]: {
    [key: string]: AddressFormat
  }
}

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
