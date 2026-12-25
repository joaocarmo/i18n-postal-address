import type {
  AddFormatArgs,
  AddressFormatPart,
  AddressObject,
  AddressOutputFormat,
  FormatScripts,
  FormatTypes,
} from './address-format.js'

export default interface PostalAddressInterface {
  addFormat({ country, format, type, script }: AddFormatArgs): this
  fromObject(presetState: Partial<AddressObject>): this
  getCountryCode(): string | null
  getFormat({
    country,
    type,
  }?: {
    country?: string
    type?: FormatTypes
    script?: FormatScripts
  }): AddressFormatPart[][] | null
  setAdditionalName(newValue: string): this
  setAddress(newValue: string): this
  setAddress1(newValue: string): this
  setAddress2(newValue: string): this
  setAddressNum(newValue: string): this
  setCareOf(newValue: string): this
  setCity(newValue: string): this
  setCompanyName(newValue: string): this
  setCountry(newValue: string): this
  setDependentLocality(newValue: string): this
  setDo(newValue: string): this
  setDong(newValue: string): this
  setFamilyName(newValue: string): this
  setFirstFamilyName(newValue: string): this
  setGivenName(newValue: string): this
  setGu(newValue: string): this
  setHonorificPrefix(newValue: string): this
  setHonorificSuffix(newValue: string): this
  setJobTitle(newValue: string): this
  setPostalCode(newValue: string): this
  setPrefecture(newValue: string): this
  setProvince(newValue: string): this
  setRegion(newValue: string): this
  setRepublic(newValue: string): this
  setSecondFamilyName(newValue: string): this
  setSi(newValue: string): this
  setState(newValue: string): this
  setTitle(newValue: string): this
  setFormat({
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
  }): this
  toArray(): AddressOutputFormat
  toObject(): AddressObject
  toString(): string
}
