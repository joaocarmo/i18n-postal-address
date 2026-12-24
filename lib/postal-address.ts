import PostalAddressError from './postal-address-error.js'
import type PostalAddressInterface from './types/postal-address.js'
import type {
  AcceptAddressFormat,
  AddFormatArgs,
  AddressFormat,
  AddressFormatPart,
  AddressFormats,
  AddressObject,
  AddressOutputFormat,
  ClassProperties,
  FormatTypes,
  PostalAddressOptions,
} from './types/address-format.js'
import arrayParser from './address-parsers.js'
import {
  assertValidFormat,
  constructInitialObject,
  copyFormat,
} from './utils.js'
import { countryCodesByKey, toCountryKey } from './data/countries.js'

// Callers pass the same objects to every instance, so each format, and each
// set of formats, is checked and copied once. Every instance reads the copies,
// so a later change to the caller's objects reaches none of them.
const checkedCopies = new WeakMap<AddressFormat, AddressFormat>()
const checkedSets = new WeakMap<AddressFormats, AddressFormats>()

const toCheckedCopy = (format: AddressFormat, label: string): AddressFormat => {
  let copy = checkedCopies.get(format)
  if (copy === undefined) {
    assertValidFormat(format.array, label)
    copy = { ...format, array: copyFormat(format.array) }
    checkedCopies.set(format, copy)
  }
  return copy
}

const toCheckedFormats = (formats: AddressFormats): AddressFormats => {
  let copy = checkedSets.get(formats)
  if (copy === undefined) {
    copy = Object.fromEntries(
      Object.entries(formats).map(([country, types]) => {
        // Country codes in any case, as setFormat() and addFormat() take them.
        const code = country.toUpperCase()
        return [
          code,
          Object.fromEntries(
            Object.entries(types ?? {}).map(([type, format]) => [
              type,
              format?.array === undefined
                ? format
                : toCheckedCopy(format, `Format "${type}" of "${code}"`),
            ]),
          ),
        ]
      }),
    )
    checkedSets.set(formats, copy)
  }
  return copy
}

const adminAreas = [
  'do',
  'prefecture',
  'province',
  'region',
  'republic',
  'state',
] as const satisfies (keyof AddressObject)[]

// The setters fill these pairs too, while propagation is on.
const relatedAttributes = [
  ['address1', 'dong'],
  ['city', 'si'],
  ['dependentLocality', 'gu'],
  ['do', 'province'],
] as const satisfies [keyof AddressObject, keyof AddressObject][]

class PostalAddress implements PostalAddressInterface {
  private formatForCountry: string

  private formatForType: FormatTypes

  private useTransforms: boolean

  private object: AddressObject

  private allowed: {
    [key in keyof ClassProperties]: ClassProperties[key][]
  }

  private addressFormats: AddressFormats

  /**
   * If `true`, changes to one property will propagate to related properties.
   * Default is `true`.
   */
  private propagateToRelatedProperties: boolean = true

  public constructor(options: PostalAddressOptions) {
    const addressFormats = toCheckedFormats(options.formats)
    const formatKeys = Object.keys(addressFormats)
    const defaultFormat =
      typeof options.defaultFormat === 'string'
        ? options.defaultFormat.toUpperCase()
        : options.defaultFormat

    if (formatKeys.length === 0) {
      throw new PostalAddressError('At least one format must be provided')
    }

    if (formatKeys.length >= 2 && !defaultFormat) {
      throw new PostalAddressError(
        'Multiple formats provided, but no default format specified',
      )
    }

    if (defaultFormat && !formatKeys.includes(defaultFormat)) {
      throw new PostalAddressError(
        `Default format "${options.defaultFormat}" is not in the provided formats`,
      )
    }

    this.formatForCountry = defaultFormat ?? formatKeys[0]
    this.formatForType = 'default'
    this.useTransforms = true
    this.object = constructInitialObject()
    this.allowed = {
      formatForCountry: formatKeys,
      formatForType: [
        'business',
        'chinese',
        'default',
        'english',
        'french',
        'personal',
      ],
    }
    this.addressFormats = addressFormats
  }

  private getFormat(): AcceptAddressFormat | null {
    const { formatForCountry, formatForType, addressFormats } = this
    const formatsAvailable = addressFormats[formatForCountry]
    const outputType =
      formatsAvailable?.[formatForType] || formatsAvailable?.default

    return outputType?.array ?? null
  }

  // Formats name the first administrative level differently, so a value set
  // as `state` would be lost in a format that reads `province`.
  private withAdminAreaFallback(format: AddressFormatPart[][]): AddressObject {
    const { object } = this
    const read = adminAreas.filter((area) =>
      format.some((line) =>
        line.some(
          (part) => (typeof part === 'object' ? part.attribute : part) === area,
        ),
      ),
    )

    if (!this.propagateToRelatedProperties || read.length !== 1) {
      return object
    }

    const [attribute] = read
    const value = adminAreas.map((area) => object[area]).find(Boolean)

    return object[attribute] || !value
      ? object
      : { ...object, [attribute]: value }
  }

  private format(): AddressOutputFormat | null {
    const format = this.getFormat()

    if (format) {
      return arrayParser(
        this.withAdminAreaFallback(format),
        format,
        this.useTransforms,
      )
    }

    return null
  }

  private setProperty<T extends keyof AddressObject>(
    property: T,
    newValue: string,
  ): void {
    if (
      typeof newValue === 'string' &&
      property in this.object &&
      typeof this.object[property] === 'string'
    ) {
      this.object[property] = newValue.trim()
    }
  }

  public setAddress(newValue: string): this {
    this.setAddress1(newValue)
    return this
  }

  public setAddress1(newValue: string): this {
    this.setProperty('address1', newValue)

    if (this.propagateToRelatedProperties) {
      this.setProperty('dong', newValue)
    }
    return this
  }

  public setAddress2(newValue: string): this {
    this.setProperty('address2', newValue)
    return this
  }

  public setAddressNum(newValue: string): this {
    this.setProperty('addressNum', newValue)
    return this
  }

  public setCareOf(newValue: string): this {
    this.setProperty('careOf', newValue)
    return this
  }

  public setCity(newValue: string): this {
    this.setProperty('city', newValue)

    if (this.propagateToRelatedProperties) {
      this.setProperty('si', newValue)
    }
    return this
  }

  public setCompanyName(newValue: string): this {
    this.setProperty('companyName', newValue)
    return this
  }

  public setCountry(newValue: string): this {
    this.setProperty('country', newValue)

    if (this.propagateToRelatedProperties && typeof newValue === 'string') {
      const countryAlpha2 = countryCodesByKey.get(toCountryKey(newValue))

      if (countryAlpha2) {
        this.setProperty('countryAlpha2', countryAlpha2)
      }
    }

    return this
  }

  public setDependentLocality(newValue: string): this {
    this.setProperty('dependentLocality', newValue)

    if (this.propagateToRelatedProperties) {
      this.setProperty('gu', newValue)
    }
    return this
  }

  public setDo(newValue: string): this {
    this.setProperty('do', newValue)

    if (this.propagateToRelatedProperties) {
      this.setProperty('province', newValue)
    }
    return this
  }

  public setDong(newValue: string): this {
    this.setProperty('dong', newValue)

    if (this.propagateToRelatedProperties) {
      this.setProperty('address1', newValue)
    }
    return this
  }

  public setFirstFamilyName(newValue: string): this {
    this.setProperty('firstFamilyName', newValue)
    return this
  }

  public setGivenName(newValue: string): this {
    this.setProperty('givenName', newValue)
    return this
  }

  public setGu(newValue: string): this {
    this.setProperty('gu', newValue)

    if (this.propagateToRelatedProperties) {
      this.setProperty('dependentLocality', newValue)
    }
    return this
  }

  public setHonorificPrefix(newValue: string): this {
    this.setProperty('honorificPrefix', newValue)
    return this
  }

  public setHonorificSuffix(newValue: string): this {
    this.setProperty('honorificSuffix', newValue)
    return this
  }

  public setJobTitle(newValue: string): this {
    this.setProperty('jobTitle', newValue)
    return this
  }

  public setFamilyName(newValue: string): this {
    this.setProperty('familyName', newValue)

    if (this.propagateToRelatedProperties) {
      this.setProperty('secondFamilyName', newValue)
    }
    return this
  }

  public setPostalCode(newValue: string): this {
    this.setProperty('postalCode', newValue)
    return this
  }

  public setPrefecture(newValue: string): this {
    this.setProperty('prefecture', newValue)
    return this
  }

  public setProvince(newValue: string): this {
    this.setProperty('province', newValue)

    if (this.propagateToRelatedProperties) {
      this.setProperty('do', newValue)
    }
    return this
  }

  public setRegion(newValue: string): this {
    this.setProperty('region', newValue)
    return this
  }

  public setRepublic(newValue: string): this {
    this.setProperty('republic', newValue)
    return this
  }

  public setSecondFamilyName(newValue: string): this {
    this.setProperty('secondFamilyName', newValue)

    if (this.propagateToRelatedProperties) {
      this.setProperty('familyName', newValue)
    }
    return this
  }

  public setAdditionalName(newValue: string): this {
    this.setProperty('additionalName', newValue)
    return this
  }

  public setSi(newValue: string): this {
    this.setProperty('si', newValue)

    if (this.propagateToRelatedProperties) {
      this.setProperty('city', newValue)
    }
    return this
  }

  public setState(newValue: string): this {
    this.setProperty('state', newValue)
    return this
  }

  public setTitle(newValue: string): this {
    this.setProperty('title', newValue)
    return this
  }

  public setPropagation(propagate: boolean): this {
    this.propagateToRelatedProperties = propagate
    return this
  }

  public setFormat({
    country,
    type,
    useTransforms,
  }: {
    country?: string
    type?: FormatTypes
    useTransforms?: boolean
  }): this {
    if (typeof country === 'string') {
      const countryAlpha2 = country.toUpperCase()
      if (!this.allowed.formatForCountry.includes(countryAlpha2)) {
        throw new PostalAddressError(
          `Country "${country}" is not in the provided formats`,
        )
      }
      this.formatForCountry = countryAlpha2
    }
    if (typeof type === 'string') {
      if (!this.allowed.formatForType.includes(type)) {
        throw new PostalAddressError(`Format type "${type}" is not valid`)
      }
      this.formatForType = type
    }
    if (typeof useTransforms === 'boolean') {
      this.useTransforms = useTransforms
    }

    return this
  }

  public addFormat({ country, format, type = 'default' }: AddFormatArgs): this {
    if (!country) {
      throw new PostalAddressError('Country is not specified, but is required')
    }

    if (typeof country !== 'string' || country.length !== 2) {
      throw new PostalAddressError('Country is not an ISO 3166-1 alpha-2 code')
    }

    if (!format) {
      throw new PostalAddressError('Format is not specified, but is required')
    }

    if (
      typeof type === 'string' &&
      !this.allowed.formatForType.includes(type)
    ) {
      throw new PostalAddressError(`Format type "${type}" is not valid`)
    }

    assertValidFormat(format, 'Format')

    const countryAlpha2 = country.toUpperCase()

    this.addressFormats = {
      ...this.addressFormats,
      [countryAlpha2]: {
        ...this.addressFormats[countryAlpha2],
        [type]: {
          array: copyFormat(format),
        },
      },
    }

    this.allowed.formatForCountry = Object.keys(this.addressFormats)

    return this
  }

  public fromObject(presetState: Partial<AddressObject>): this {
    const object = constructInitialObject(presetState)

    // A value the caller sets wins over a propagated one.
    if (this.propagateToRelatedProperties) {
      relatedAttributes.forEach(([first, second]) => {
        object[first] ||= object[second]
        object[second] ||= object[first]
      })
      // With a first surname set, familyName can hold both surnames.
      if (!object.firstFamilyName) {
        object.familyName ||= object.secondFamilyName
        object.secondFamilyName ||= object.familyName
      }
      object.countryAlpha2 ||=
        countryCodesByKey.get(toCountryKey(object.country)) ?? ''
    }

    this.object = object

    return this
  }

  public getAddressFormat({
    country,
    type = 'default',
  }: {
    country: string
    type?: FormatTypes
  }): AcceptAddressFormat | null {
    const { addressFormats } = this
    const formatsAvailable = addressFormats[country?.toUpperCase()]

    const outputType = formatsAvailable?.[type] || formatsAvailable?.default

    // Every instance shares the stored format.
    return outputType?.array ? copyFormat(outputType.array) : null
  }

  public toArray(): AddressOutputFormat {
    return this.format() || []
  }

  public toObject(): AddressObject {
    return { ...this.object }
  }

  public toString(): string {
    const output = this.toArray()

    if (output?.length) {
      return output.map((part) => part.join(' ')).join('\n')
    }

    return ''
  }
}

export default PostalAddress
