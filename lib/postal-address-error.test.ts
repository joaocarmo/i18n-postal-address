import PostalAddressError from './postal-address-error.js'

describe('PostalAddressError', () => {
  it('should set the name and the message', () => {
    const error = new PostalAddressError('message')

    expect(error).toBeInstanceOf(Error)
    expect(error.name).toBe('PostalAddressError')
    expect(error.message).toBe('message')
  })
})
