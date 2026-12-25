import PostalAddressError from './postal-address-error.js'
import type PostalAddressInterface from './types/postal-address.js'
import type {
  AddFormatArgs,
  AddressFormat,
  AddressFormatPart,
  AddressFormats,
  AddressObject,
  AddressOutputFormat,
  ClassProperties,
  DeepReadonly,
  FormatScripts,
  FormatTypes,
  PostalAddressOptions,
} from './types/address-format.js'
import arrayParser from './address-parsers.js'
import {
  assertValidFormat,
  constructInitialObject,
  copyFormat,
  scriptOfLanguage,
} from './utils.js'
import { countryCodesByKey, toCountryKey } from './data/countries.js'

const checkedCopies = new WeakMap<
  DeepReadonly<AddressFormat>,
  DeepReadonly<AddressFormatPart[][]>
>()
const checkedSets = new WeakSet<AddressFormats>()

/**
 * Returns the checked copy of a format, and checks and copies it the first
 * time. Callers pass the same format objects to every instance, so each is
 * checked once, and a later change inside it reaches no instance.
 */
const toCheckedCopy = (
  format: DeepReadonly<AddressFormat>,
  label: string,
): DeepReadonly<AddressFormatPart[][]> => {
  let copy = checkedCopies.get(format)
  if (copy === undefined) {
    assertValidFormat(format.array, label)
    copy = copyFormat(format.array)
    checkedCopies.set(format, copy)
  }
  return copy
}

/** Throws when a country's `default` is not `local` or `latin`. */
const assertDefaultScript = (
  entries: AddressFormats[string] | undefined,
  country: string,
): void => {
  const pointer = entries?.default
  if (pointer !== undefined && pointer !== 'local' && pointer !== 'latin') {
    throw new PostalAddressError(
      `Format "default" of "${country}" must be "local" or "latin"`,
    )
  }
}

const adminAreas = [
  'do',
  'prefecture',
  'province',
  'region',
  'republic',
  'state',
] as const satisfies (keyof AddressObject)[]

// The output fills each attribute of a pair from the other when it is empty.
const relatedAttributes = [
  ['address1', 'dong'],
  ['city', 'si'],
  ['dependentLocality', 'gu'],
  ['do', 'province'],
] as const satisfies [keyof AddressObject, keyof AddressObject][]

/**
 * Formats a postal address by country. Each setter stores 1 attribute without
 * spaces at both ends, ignores a value that is not a string and returns the
 * instance, so calls chain. The output fills an empty attribute from a related
 * one: `city` and `si`, `address1` and `dong`, `dependentLocality` and `gu`,
 * and `do` and `province` fill each other.
 */
class PostalAddress implements PostalAddressInterface {
  private formatForCountry: string | undefined

  private defaultFormat: string

  private formatForType: FormatTypes | undefined

  // Unset means the script that the country's `default` names.
  private formatScript: FormatScripts | undefined

  private useTransforms: boolean

  private object: AddressObject

  private allowed: {
    [key in keyof ClassProperties]: ClassProperties[key][]
  }

  private addressFormats: AddressFormats

  /**
   * Creates an empty address. `formats` holds the formats by country code, in
   * any case. `defaultFormat` names the country whose format prints when no
   * other applies, and is required with 2 or more formats. Throws a
   * `PostalAddressError` when an option or a format is not valid.
   */
  public constructor(options: PostalAddressOptions) {
    // Country codes in any case, as setFormat() and addFormat() take them.
    const formats = Object.fromEntries(
      Object.entries(options.formats).map(([country, format]) => [
        country.toUpperCase(),
        format,
      ]),
    )
    const formatKeys = Object.keys(formats)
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

    if (!checkedSets.has(options.formats)) {
      Object.entries(formats).forEach(([country, types]) => {
        assertDefaultScript(types, country)
        Object.entries(types ?? {}).forEach(([type, format]) => {
          if (typeof format === 'object' && format?.array !== undefined) {
            toCheckedCopy(format, `Format "${type}" of "${country}"`)
          }
        })
      })
      checkedSets.add(options.formats)
    }

    this.defaultFormat = defaultFormat ?? formatKeys[0]
    this.useTransforms = true
    this.object = constructInitialObject()
    this.allowed = {
      formatForCountry: formatKeys,
      formatForType: ['business', 'personal'],
      formatScript: ['latin', 'local'],
    }
    this.addressFormats = { ...formats }
  }

  /**
   * Returns the checked copy of the format for a country, type and script.
   * With no script, uses the one that the country's `default` names, else
   * `local`. A country with only 1 of `local` and `latin` prints it for both
   * scripts, and a type applies only to `local`. A format added or replaced after
   * construction is checked when it is first used.
   */
  private findFormat(
    country: string,
    type: FormatTypes | undefined,
    script: FormatScripts | undefined,
  ): DeepReadonly<AddressFormatPart[][]> | null {
    const entries = this.addressFormats[country]
    // A country added to the formats after they were checked skips the constructor.
    assertDefaultScript(entries, country)
    const wanted = script ?? entries?.default ?? 'local'
    const found =
      wanted === 'latin' && entries?.latin
        ? 'latin'
        : type === 'business' && entries?.business
          ? 'business'
          : entries?.local
            ? 'local'
            : 'latin'
    const format = entries?.[found]

    return format?.array === undefined
      ? null
      : toCheckedCopy(format, `Format "${found}" of "${country}"`)
  }

  private assertScript(script: FormatScripts): void {
    if (!this.allowed.formatScript.includes(script)) {
      throw new PostalAddressError(`Format script "${script}" is not valid`)
    }
  }

  /**
   * Returns the country whose format the address prints: the one given to
   * `setFormat()`, else the address's country when a format exists for it,
   * else the default format.
   */
  private formatCountry(): string {
    const code = this.getCountryCode()

    return (
      this.formatForCountry ??
      (code && this.findFormat(code, this.formatForType, this.formatScript)
        ? code
        : this.defaultFormat)
    )
  }

  /**
   * Returns the address as the formats read it: each empty attribute filled
   * from one that holds the same value under another name, and `familyName`,
   * when set, in place of the 2 surnames.
   */
  private withRelatedValues(
    format: DeepReadonly<AddressFormatPart[][]>,
  ): AddressObject {
    const { object } = this
    const { familyName, firstFamilyName, secondFamilyName } = object
    const filled = {
      ...object,
      countryAlpha2: object.countryAlpha2 || (this.getCountryCode() ?? ''),
    }

    relatedAttributes.forEach(([first, second]) => {
      filled[first] ||= object[second]
      filled[second] ||= object[first]
    })

    if (familyName) {
      filled.firstFamilyName = familyName
      filled.secondFamilyName = ''
    } else {
      filled.familyName = [firstFamilyName, secondFamilyName]
        .filter(Boolean)
        .join(' ')
    }

    // Formats name the first administrative level differently. Fill it only
    // when the format reads 1 of its names.
    const read = adminAreas.filter((area) =>
      format.some((line) =>
        line.some(
          (part) => (typeof part === 'object' ? part.attribute : part) === area,
        ),
      ),
    )

    if (read.length === 1) {
      const [attribute] = read
      filled[attribute] ||=
        adminAreas.map((area) => object[area]).find(Boolean) ?? ''
    }

    return filled
  }

  private format(): AddressOutputFormat | null {
    const format = this.findFormat(
      this.formatCountry(),
      this.formatForType,
      this.formatScript,
    )

    if (format) {
      return arrayParser(
        this.withRelatedValues(format),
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

  /** Sets `address1`, as `setAddress1()` does. */
  public setAddress(newValue: string): this {
    this.setAddress1(newValue)
    return this
  }

  /** Sets the first line of the street address. */
  public setAddress1(newValue: string): this {
    this.setProperty('address1', newValue)
    return this
  }

  /** Sets the second line of the street address. */
  public setAddress2(newValue: string): this {
    this.setProperty('address2', newValue)
    return this
  }

  /** Sets the street number. Only the `KR` and `KP` formats print it. */
  public setAddressNum(newValue: string): this {
    this.setProperty('addressNum', newValue)
    return this
  }

  /** Sets the care-of line. It prints as given, such as `c/o Ana Ferreira`. */
  public setCareOf(newValue: string): this {
    this.setProperty('careOf', newValue)
    return this
  }

  /** Sets the city. */
  public setCity(newValue: string): this {
    this.setProperty('city', newValue)
    return this
  }

  /** Sets the company name. */
  public setCompanyName(newValue: string): this {
    this.setProperty('companyName', newValue)
    return this
  }

  /** Sets the country, as an ISO 3166-1 alpha-2 code or an English name. */
  public setCountry(newValue: string): this {
    this.setProperty('country', newValue)
    return this
  }

  /** Sets the dependent locality, the level below the city. */
  public setDependentLocality(newValue: string): this {
    this.setProperty('dependentLocality', newValue)
    return this
  }

  /** Sets the first administrative level of a Korean address. */
  public setDo(newValue: string): this {
    this.setProperty('do', newValue)
    return this
  }

  /** Sets the Korean street address. */
  public setDong(newValue: string): this {
    this.setProperty('dong', newValue)
    return this
  }

  /** Sets the first of 2 surnames. */
  public setFirstFamilyName(newValue: string): this {
    this.setProperty('firstFamilyName', newValue)
    return this
  }

  /** Sets the given name. */
  public setGivenName(newValue: string): this {
    this.setProperty('givenName', newValue)
    return this
  }

  /** Sets the Korean level below `si` (`-gu`, `-eup`, `-myeon`). */
  public setGu(newValue: string): this {
    this.setProperty('gu', newValue)
    return this
  }

  /** Sets the honorific prefix, such as `Sra.` */
  public setHonorificPrefix(newValue: string): this {
    this.setProperty('honorificPrefix', newValue)
    return this
  }

  /** Sets the honorific suffix, such as `Jr.` */
  public setHonorificSuffix(newValue: string): this {
    this.setProperty('honorificSuffix', newValue)
    return this
  }

  /** Sets the job title. Only the `KR` default format prints it. */
  public setJobTitle(newValue: string): this {
    this.setProperty('jobTitle', newValue)
    return this
  }

  /** Sets the whole surname, which prints in place of the 2 surnames. */
  public setFamilyName(newValue: string): this {
    this.setProperty('familyName', newValue)
    return this
  }

  /** Sets the postal code. */
  public setPostalCode(newValue: string): this {
    this.setProperty('postalCode', newValue)
    return this
  }

  /** Sets the prefecture, such as `東京都`. */
  public setPrefecture(newValue: string): this {
    this.setProperty('prefecture', newValue)
    return this
  }

  /** Sets the province. */
  public setProvince(newValue: string): this {
    this.setProperty('province', newValue)
    return this
  }

  /** Sets the region. In `RU`, it holds the district (район). */
  public setRegion(newValue: string): this {
    this.setProperty('region', newValue)
    return this
  }

  /** Sets the republic, or in `RU` the subject (republic, krai or oblast). */
  public setRepublic(newValue: string): this {
    this.setProperty('republic', newValue)
    return this
  }

  /** Sets the second of 2 surnames. */
  public setSecondFamilyName(newValue: string): this {
    this.setProperty('secondFamilyName', newValue)
    return this
  }

  /** Sets the additional name, such as a middle name. */
  public setAdditionalName(newValue: string): this {
    this.setProperty('additionalName', newValue)
    return this
  }

  /** Sets the Korean city or county (`-si`, `-gun`). */
  public setSi(newValue: string): this {
    this.setProperty('si', newValue)
    return this
  }

  /** Sets the state. */
  public setState(newValue: string): this {
    this.setProperty('state', newValue)
    return this
  }

  /** Sets the title. Formats that read it print it before the given name. */
  public setTitle(newValue: string): this {
    this.setProperty('title', newValue)
    return this
  }

  /**
   * Sets how the address prints. Each option keeps its value for later
   * addresses until a call sets it again.
   * - `country` picks the format. Until a call sets it, the format comes from
   *   the address's country when a format exists for it, else from
   *   `defaultFormat`.
   * - `type` picks `business` or `personal`. A type applies only to the local
   *   order.
   * - `script` picks the `local` or `latin` order. It does not transliterate.
   *   `null` clears it, so each country's `default` decides again.
   * - `language` sets the script from a BCP 47 tag: `latin` when the tag's
   *   likely script is Latin, else `local`. `script` wins, even `null`.
   * - `useTransforms` turns the format's transforms on or off.
   *
   * Throws a `PostalAddressError` when an option is not valid, such as a
   * country with no format.
   */
  public setFormat({
    country,
    type,
    script,
    language,
    useTransforms,
  }: {
    country?: string
    type?: FormatTypes
    script?: FormatScripts | null
    language?: string
    useTransforms?: boolean
  }): this {
    // Every option is checked first, so an invalid one changes nothing.
    let newScript = this.formatScript
    if (typeof script === 'string') {
      this.assertScript(script)
      newScript = script
    } else if (script === null) {
      newScript = undefined
    } else if (typeof language === 'string') {
      newScript = scriptOfLanguage(language)
    }
    const countryAlpha2 =
      typeof country === 'string' ? country.toUpperCase() : undefined
    if (
      countryAlpha2 !== undefined &&
      !this.allowed.formatForCountry.includes(countryAlpha2)
    ) {
      throw new PostalAddressError(
        `Country "${country}" is not in the provided formats`,
      )
    }
    if (
      typeof type === 'string' &&
      !this.allowed.formatForType.includes(type)
    ) {
      throw new PostalAddressError(`Format type "${type}" is not valid`)
    }
    if (countryAlpha2 !== undefined) {
      this.formatForCountry = countryAlpha2
    }
    if (typeof type === 'string') {
      this.formatForType = type
    }
    this.formatScript = newScript
    if (typeof useTransforms === 'boolean') {
      this.useTransforms = useTransforms
    }

    return this
  }

  /**
   * Adds or replaces a format after checking it. A `business` type stores the
   * business layout. Otherwise the format goes to the entry for `script`, or
   * to the one that the country's `default` names, else `local`.
   */
  public addFormat({ country, format, type, script }: AddFormatArgs): this {
    if (!country) {
      throw new PostalAddressError('Country is not specified, but is required')
    }

    if (typeof country !== 'string' || country.length !== 2) {
      throw new PostalAddressError('Country is not an ISO 3166-1 alpha-2 code')
    }

    if (!format) {
      throw new PostalAddressError('Format is not specified, but is required')
    }

    if (type !== undefined && type !== 'business') {
      throw new PostalAddressError(`Format type "${type}" is not valid`)
    }

    if (script !== undefined) {
      this.assertScript(script)
      if (script === 'latin' && type === 'business') {
        throw new PostalAddressError(
          `Format type "${type}" has no Latin-script variant`,
        )
      }
    }

    assertValidFormat(format, 'Format')

    const countryAlpha2 = country.toUpperCase()
    const key =
      type ?? script ?? this.addressFormats[countryAlpha2]?.default ?? 'local'

    this.addressFormats = {
      ...this.addressFormats,
      [countryAlpha2]: {
        ...this.addressFormats[countryAlpha2],
        [key]: {
          array: copyFormat(format),
        },
      },
    }

    this.allowed.formatForCountry = Object.keys(this.addressFormats)

    return this
  }

  /**
   * Replaces every attribute with the one in `presetState`, without spaces at
   * both ends. An attribute left out, or not a string, becomes empty. It
   * ignores unknown names.
   */
  public fromObject(presetState: Partial<AddressObject>): this {
    this.object = constructInitialObject(presetState)

    return this
  }

  /**
   * Returns a copy of the format for a country, type and script, picked as
   * `toArray()` picks it. With no country, type or script, uses the ones that
   * `toArray()` uses. Returns `null` when no format exists for the country.
   */
  public getFormat({
    country,
    type,
    script,
  }: {
    country?: string
    type?: FormatTypes
    script?: FormatScripts
  } = {}): AddressFormatPart[][] | null {
    const format = this.findFormat(
      country?.toUpperCase() ?? this.formatCountry(),
      type ?? this.formatForType,
      script ?? this.formatScript,
    )

    // Every instance shares the checked copy.
    return format ? copyFormat(format) : null
  }

  /**
   * Returns the ISO 3166-1 alpha-2 code of the address's country, from
   * `countryAlpha2`, else from `country`. Each can be a code or an English
   * name. Returns `null` when neither gives a code.
   */
  public getCountryCode(): string | null {
    const { country, countryAlpha2 } = this.object

    return (
      countryCodesByKey.get(toCountryKey(countryAlpha2)) ??
      countryCodesByKey.get(toCountryKey(country)) ??
      null
    )
  }

  /**
   * Returns the lines of the address, each an array of its parts, in the
   * order of the format. Leaves out empty parts and empty lines. Returns an
   * empty array when the picked country has no order for the type and script,
   * such as a country with only a `business` format and no type.
   */
  public toArray(): AddressOutputFormat {
    return this.format() || []
  }

  /**
   * Returns a copy of every attribute as set, before the output fills related
   * attributes.
   */
  public toObject(): AddressObject {
    return { ...this.object }
  }

  /**
   * Returns the lines of `toArray()` as text: the parts of a line joined with
   * spaces, and the lines with new lines.
   */
  public toString(): string {
    const output = this.toArray()

    if (output?.length) {
      return output.map((part) => part.join(' ')).join('\n')
    }

    return ''
  }
}

export default PostalAddress
