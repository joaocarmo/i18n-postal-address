# i18n-postal-address

[![npm version](https://badge.fury.io/js/i18n-postal-address.svg)](https://badge.fury.io/js/i18n-postal-address)
[![Tests](https://github.com/joaocarmo/i18n-postal-address/actions/workflows/tests.yml/badge.svg)](https://github.com/joaocarmo/i18n-postal-address/actions/workflows/tests.yml)

A JavaScript library that formats international postal addresses by country, for Node.js and the web. It has formats for **249 countries and territories**. They start from [Google's Address Data Service][google-address-data], with [changes for some countries](CONTRIBUTING.md#deliberate-differences-from-google).

**Try it out in the [playground]!**

## Installation

```sh
npm install i18n-postal-address

# or

pnpm add i18n-postal-address
```

> **Note:** This package is ESM-only and needs Node.js 22 or later.

## Usage

The constructor needs a `formats` object. `addressFormats` holds every format:

```js
import PostalAddress, { addressFormats } from 'i18n-postal-address'

const myAddress = new PostalAddress({
  formats: addressFormats,
  defaultFormat: 'US',
})
```

### Tree-shakeable imports

To keep the bundle small, import only the countries you need:

```js
import PostalAddress from 'i18n-postal-address'
import { US, PT } from 'i18n-postal-address/formats'

// 2 or more formats need a defaultFormat
const myAddress = new PostalAddress({
  formats: { US, PT },
  defaultFormat: 'US',
})

// A single format is the default
const ptAddress = new PostalAddress({ formats: { PT } })
```

## Example

Each setter returns the instance, so calls chain.

```js
import PostalAddress, { addressFormats } from 'i18n-postal-address'

const myAddressPersonal = new PostalAddress({
  formats: addressFormats,
  defaultFormat: 'US',
})

myAddressPersonal
  .setAddress1('Rua das Flores, 15')
  .setCity('Porto')
  .setCountry('Portugal')
  .setGivenName('Ana')
  .setHonorificPrefix('Sra.')
  .setFamilyName('Ferreira')
  .setPostalCode('4050-265')
  .setAdditionalName('Sousa')

console.log(myAddressPersonal.toArray())

console.log(myAddressPersonal.toString())
```

`toArray()`

```txt
[ [ 'Sra.', 'Ana', 'Sousa', 'Ferreira' ],
  [ 'Rua das Flores, 15' ],
  [ '4050-265', 'Porto' ],
  [ 'PORTUGAL' ] ]
```

`toString()`

```txt
Sra. Ana Sousa Ferreira
Rua das Flores, 15
4050-265 Porto
PORTUGAL
```

## Available class methods

The snippets below use an instance named `postalAddress`.

### Address attributes

```js
setAdditionalName(string)
setAddress(string) // alias of setAddress1
setAddress1(string)
setAddress2(string)
setAddressNum(string)
setCareOf(string)
setCity(string)
setCompanyName(string)
setCountry(string)
setDependentLocality(string)
setDo(string)
setDong(string)
setFamilyName(string)
setFirstFamilyName(string)
setGivenName(string)
setGu(string)
setHonorificPrefix(string)
setHonorificSuffix(string)
setJobTitle(string)
setPostalCode(string)
setPrefecture(string)
setProvince(string)
setRegion(string)
setRepublic(string)
setSecondFamilyName(string)
setSi(string)
setState(string)
setTitle(string)
```

The setters and `fromObject()` remove spaces at both ends of a value and ignore a value that is not a string. A value of only spaces prints nothing.

### Options

`setFormat()` sets how the address prints. Each option keeps its value for later addresses until a call sets it again.

```js
postalAddress.setFormat({ country, type, script, language, useTransforms })
```

- `country`: an ISO 3166-1 alpha-2 code, in any case. It picks the format. Without one, the format comes from the address's country, when a format exists for it, else from `defaultFormat`.
- `type`: `'business'` prints the business layout of a country that has one, such as `NO`. `'personal'` prints the normal layout. A type applies only to the local order.
- `script`: the order for the script the address is written in. `'local'` is the order of the country's own script, and `'latin'` the order for an address in Latin script. It does not transliterate the values. Without a script, each country prints the order its `default` names, and `null` goes back to that. A country with only 1 of the 2 orders prints it for both scripts.
- `language`: a BCP 47 tag that sets the script, for callers who store a locale with each address. A tag whose likely script is Latin, such as `ja-Latn`, `en-HK` or `fr-CA`, gives `'latin'`. Any other script gives `'local'`, such as `zh-Hant` or `ja`. When a call sets both, `script` wins.
- `useTransforms`: `false` turns off the transforms of a format, such as capitals.

An option that is not valid throws a `PostalAddressError` and changes nothing.

`CN`, `JP`, `KR`, `KP`, `TW` and `MO` print the local order by default. In `CN`, `JP`, `KP`, `TW` and `MO`, it runs from the largest area to the name. For an address in Latin script, call `setFormat({ script: 'latin' })`.

`HK` prints the Latin order by default, as Hongkong Post asks. For an address written in Chinese, call `setFormat({ script: 'local' })`.

In the local order of `CN`, `JP`, `KR` and `KP`, `honorificPrefix` and `honorificSuffix` both print after the name, in that order, because these languages put honorifics there: `郵政 太郎 様`, `李志敏 先生 收`. The Latin order prints `honorificPrefix` before the name.

The local order of `CN` prints the name without spaces, and that of `JP` prints the prefecture and city without a space, as the postal operators write them: `東京都中央区`. A name in Latin script belongs in the Latin order.

### Related attributes

Each setter stores only its own attribute. The output fills an empty attribute from a related one, so the order of the setters does not matter:

- `city` and `si`, `address1` and `dong`, `dependentLocality` and `gu`, and `do` and `province` fill each other.
- `familyName` is the whole surname. When it is set, the formats that print 2 surnames print it in their place. When it is empty, it is `firstFamilyName` and `secondFamilyName`, joined with a space.

```js
postalAddress
  .setGivenName('Ana')
  .setFirstFamilyName('García')
  .setSecondFamilyName('López')
  .setFormat({ country: 'US' })
  .toString()
// => Ana García López
```

The output also works out `countryAlpha2` from `country`, which picks the format. `country` can be an ISO 3166-1 alpha-2 code or an English name: the current or an earlier ISO 3166-1 short name, the name that browsers show, or a common alternative, such as Ivory Coast. Case, accents and spaces around the name do not matter. A `countryAlpha2` set with `fromObject()` wins when it gives a code.

The output also fills the first administrative level. Formats read it as `do`, `prefecture`, `province`, `region`, `republic` or `state`. When a format reads only 1 of them and it is empty, it prints the first of the others that is set, in this order. For example, a value set with `setState()` prints in the `CA` format, which reads `province`.

### Objects

```js
// Replaces every attribute; the ones left out become empty
postalAddress.fromObject({ givenName: 'Ana', city: 'Porto' })

// Returns a copy of every attribute, as set
postalAddress.toObject()
```

### Querying address formats

```js
// Get the format that toArray() uses
const currentFormat = postalAddress.getFormat()

// Get the format for a country
const format = postalAddress.getFormat({ country: 'KR' })
// => [['do', 'si', 'gu', 'dong', 'addressNum'], ['address2'], ...]

// Get a format type
const businessFormat = postalAddress.getFormat({
  country: 'NO',
  type: 'business',
})

// Get the order for an address in Latin script
const latinFormat = postalAddress.getFormat({ country: 'JP', script: 'latin' })
```

`getFormat()` returns a copy, or `null` when no format exists for the country.

`getCountryCode()` returns the ISO 3166-1 alpha-2 code of the address's country, as the output works it out, or `null` when the country has no code:

```js
postalAddress.setCountry('Portugal').getCountryCode()
// => 'PT'
```

You can also read the format definitions directly:

```js
import { addressFormats } from 'i18n-postal-address'

const usFormat = addressFormats.US.local.array
```

Each country holds its format in `local`, in the order of the country's own script, and in `latin` where the order for an address in Latin script differs. `default` names the entry that prints when the caller picks no other: `'local'`, or `'latin'` in `HK`. Formats passed to the constructor use the same shape, such as `{ ZZ: { local: { array: [['city']] } } }`.

The built-in formats are frozen. A change to `addressFormats`, or to a format exported by `i18n-postal-address/formats`, throws a `TypeError`. An instance checks and copies each format object the first time it gets it, so a later change inside the object reaches no instance. To change a format, use `addFormat()`.

### Custom formats

`addFormat()` adds a format or replaces one.

```js
const addCommaAfter = (value) => `${value},`

postalAddress.addFormat({
  country: 'PT',
  format: [
    [{ attribute: 'familyName', transforms: [addCommaAfter] }, 'givenName'],
    ['city', 'postalCode'],
    ['country'],
  ],
})

postalAddress.addFormat({
  country: 'JP',
  format: [
    ['postalCode'],
    ['prefecture', { attribute: 'city', separator: '' }],
    ['address1'],
  ],
})
```

- `country` is an ISO 3166-1 alpha-2 code, in any case.
- `format` is an array of lines. Each line is an array of parts. A part is an attribute name or an object.
- An object needs an `attribute`.
- An object can hold `transforms`, an array of functions that run in order on the value. Each has the signature `(value, address) => string`, where `address` holds every attribute, such as `address.city`. The address is read-only: a write to it throws in strict mode, which every ES module uses.
- A comma that a transform adds to the last part of a line is dropped, so the comma prints only when another part follows.
- An object can hold a `separator`, a string that replaces the space between the part and the part before it, when both have a value. An empty part with a separator is skipped, so the next part with a separator joins the part before it.
- Any other key, or a value of the wrong type, throws a `PostalAddressError` in `addFormat()` and in the constructor.
- `type: 'business'` stores the format as the business layout. `script` stores it as the `'local'` or `'latin'` order.

The package also exports `PostalAddressError` and its types: `PostalAddressType`, `CountryName` and `CountryAlpha2`.

#### Valid attributes

A format can use every attribute that has a setter, such as `city` for `setCity()`, and `countryAlpha2`.

In TypeScript, any other name fails the type check in a format, and in an object literal passed to `fromObject()`. An object stored in a variable first, or typed `Record<string, string>`, passes the check, and `fromObject()` ignores the unknown names.

Only the `KR` and `KP` formats print `addressNum`. Only the `KR` local order prints `jobTitle`, before the name, as Korea Post asks.

In `KR`, `si` holds a city or county (`-si`, `-gun`), and `gu` holds the level below it (`-gu`, `-eup`, `-myeon`). Leave `si` empty for an autonomous district of Seoul or a metropolitan city, which goes in `gu`. `address2` holds the detailed address (building, floor, unit) and the reference item in brackets, such as `(어진동)`.

In `JP`, `address2` holds the building and the room. The Latin order prints it above `address1`, as Japan Post asks.

In `CH`, write the flat with the house number in `address1`, such as `Bahnhofstrasse 4a/8`. `address2` prints on its own line, for a `Postfach`.

In `RU`, `region` holds the district (район) and prints below the town. `republic` or `state` holds the subject (republic, krai or oblast).

## Background

### Why

Applications store a postal address in parts, such as the company name, street, postal code, city and country. This library prints them in the layout of each country.

### Data sources

[Google's Address Data Service][google-address-data] is the data behind Chrome autofill and Android address input. [CONTRIBUTING.md](CONTRIBUTING.md#address-formats) ranks the sources and lists the differences from it.

[UPU S42][upu-s42] is the international standard for postal address templates.

### Field mapping

The attributes map to the [HTML autofill tokens][autofill] and to the fields of Google's data. Use the table to fill an address from a form or another source.

| Attribute                                                     | HTML autofill           | Google's data              |
| ------------------------------------------------------------- | ----------------------- | -------------------------- |
| `honorificPrefix`                                             | `honorific-prefix`      | Name (`%N`)                |
| `givenName`                                                   | `given-name`            | Name (`%N`)                |
| `additionalName`                                              | `additional-name`       | Name (`%N`)                |
| `familyName`, `firstFamilyName`, `secondFamilyName`           | `family-name`           | Name (`%N`)                |
| `honorificSuffix`                                             | `honorific-suffix`      | Name (`%N`)                |
| `jobTitle`                                                    | `organization-title`    | None                       |
| `companyName`                                                 | `organization`          | Organization (`%O`)        |
| `address1`, `dong`                                            | `address-line1`         | Street address (`%A`)      |
| `address2`                                                    | `address-line2`         | Street address (`%A`)      |
| `addressNum`                                                  | Part of `address-line1` | Street address (`%A`)      |
| `state`, `province`, `region`, `prefecture`, `do`, `republic` | `address-level1`        | Administrative area (`%S`) |
| `city`, `si`                                                  | `address-level2`        | Locality (`%C`)            |
| `dependentLocality`, `gu`                                     | `address-level3`        | Dependent locality (`%D`)  |
| `postalCode`                                                  | `postal-code`           | Postal code (`%Z`)         |
| `country`                                                     | `country-name`          | None                       |
| `countryAlpha2`                                               | `country`               | Region code                |

`title` and `careOf` have no counterpart in either. [Related attributes](#related-attributes) says how a value set under 1 of the 6 names of the first administrative level prints in a format that reads another.

### Inspiration

The library does not recreate these:

- MSDN, [Appendix V International Address Formats][msappendix]
- schema.org, [PostalAddress][pa]

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md) for setup, checks, address formats and releases.

<!-- References -->

[autofill]: https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Attributes/autocomplete
[google-address-data]: https://chromium-i18n.appspot.com/ssl-address
[msappendix]: https://learn.microsoft.com/en-us/previous-versions/cc195167(v=msdn.10)
[pa]: https://schema.org/PostalAddress
[playground]: https://joaocarmo.com/i18n-postal-address-playground
[upu-s42]: https://www.upu.int/en/Postal-Solutions/Programmes-Services/Addressing-Solutions
