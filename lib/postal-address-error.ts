export default class PostalAddressError extends Error {
  constructor(...args: string[]) {
    super(...args)
    this.name = 'PostalAddressError'
  }
}
