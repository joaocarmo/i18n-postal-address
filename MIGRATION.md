# Migration guide

## From v1 to v2

The [v2.0.0 release notes][v2] list every change. This guide shows the v1 code and the v2 code for each breaking change, starting with the changes that reach the most callers.

### Checklist

1. Use Node.js 22 or later.
2. Pass a country to `setFormat()` if every address must print in 1 layout.
3. Replace `type: 'english'`, `'default'` and `'french'`.
4. Replace `getAddressFormat()` and remove `setPropagation()`.
5. Compare the output of each country you use with the table in the release notes, and run your TypeScript check.

### Node.js 22

The package requires Node.js 22 or later. Node.js 18 and 20 have reached end of life. (#522)

### The format follows the address's country

With no country from `setFormat()`, v1 always printed the `defaultFormat` layout. v2 prints the layout of the address's country, when a format exists for it. (#516)

```js
const address = new PostalAddress({
  formats: addressFormats,
  defaultFormat: 'US',
})
  .setCity('Porto')
  .setPostalCode('4050-265')
  .setCountry('Portugal')

address.toString()
// v1: PORTO, 4050-265\nPORTUGAL
// v2: 4050-265 Porto\nPORTUGAL
```

To keep 1 layout for every address, pass the country:

```js
address.setFormat({ country: 'US' })
```

`CN`, `JP`, `KR` and `KP` print their local order by default. For an address in Latin script, call `setFormat({ script: 'latin' })`.

### Output per country

Many formats print different lines. The table "Output changes to check" in the [release notes][v2] lists them by country. A caller that reads `toArray()` by index can get another part than before.

To check, print the addresses you use with v1 and save the text. Print them again after the upgrade and compare.

### `type` holds only the layout

`type` is `'business'` or `'personal'`. The script has its own option. (#435, #521)

```js
// v1
postalAddress.setFormat({ country: 'JP', type: 'english' })
// v2
postalAddress.setFormat({ country: 'JP', script: 'latin' })
```

`script` is `'local'` or `'latin'`. A caller who stores a locale can pass it as `language`, such as `setFormat({ language: 'ja-Latn' })`.

`type: 'french'` is removed. A French address in `CA` prints like an English one:

```js
// v1
postalAddress.setFormat({ country: 'CA', type: 'french' })
// v2
postalAddress.setFormat({ country: 'CA' })
```

`type: 'default'` is removed. To go back to the normal layout after `type: 'business'`, pass `type: 'personal'`. A call with no type keeps the type set before. `script: null` resets the script, so each country's `default` decides again.

```js
// v1
postalAddress.setFormat({ type: 'default' })
// v2
postalAddress.setFormat({ type: 'personal', script: null })
```

The `personal` entries of `NO` and `SE` are removed. `personal` prints the normal layout.

### `toObject()` returns only the values set

v1 also returned the related attributes and a `countryAlpha2` worked out from `country`. v2 returns what the setters stored, so `fromObject(toObject())` restores an address exactly. (#514, #516)

```js
const object = postalAddress.setCity('Seoul').setCountry('Portugal').toObject()
// v1: object.si === 'Seoul', object.countryAlpha2 === 'PT'
// v2: object.si === '', object.countryAlpha2 === ''

postalAddress.getCountryCode()
// v2: 'PT'
```

### `setPropagation()` is removed

The setters store only their own attribute. The output fills each empty attribute from a related one, such as `si` from `city`, so the order of the setters does not matter. (#492, #514)

```js
// v1
postalAddress.setPropagation(false)
// v2: delete the call
```

To leave a value out, leave its attribute unset, or use a custom format with `addFormat()`.

An empty string no longer blanks a related attribute:

```js
postalAddress.setCity('Seoul').setSi('').setFormat({ country: 'KR' }).toString()
// v1: (empty)
// v2: Seoul
```

### `familyName` and the 2 surnames

`familyName` is the whole surname. When it is set, the formats that print 2 surnames, such as `ES`, print it in their place. When it is empty, the output joins `firstFamilyName` and `secondFamilyName`. Set either `familyName` or the 2 parts. (#514)

```js
postalAddress
  .setGivenName('Ana')
  .setFirstFamilyName('García')
  .setSecondFamilyName('López')
  .setFormat({ country: 'US' })
  .toString()
// v1: Ana López
// v2: Ana García López
```

### `getAddressFormat()` is `getFormat()`

```js
// v1
postalAddress.getAddressFormat({ country: 'KR' })
// v2
postalAddress.getFormat({ country: 'KR' })
```

With no `type`, `getFormat()` uses the type from `setFormat()`. v1 used `default`. With no arguments, it returns the format that `toArray()` uses. (#516)

`getFormat()` returns a copy, so a change to the array changes no format. To change a format, pass the array to `addFormat()`. (#483)

### The shape of the formats

Each country holds its format in `local`, and in `latin` where the Latin order differs. `default` is now the string `'local'` or `'latin'`, and names the entry to print. (#521)

```js
// v1
addressFormats.US.default.array
// v2
addressFormats.US.local.array
```

A custom format in the v1 shape throws:

```js
// v1
new PostalAddress({ formats: { ZZ: { default: { array: [['city']] } } } })
// v2
new PostalAddress({ formats: { ZZ: { local: { array: [['city']] } } } })
```

### `addFormat()`

`addFormat()` takes `type: 'business'` or `script`. With neither, it replaces the entry that the country's `default` names. (#521)

```js
// v1
postalAddress.addFormat({ country: 'JP', type: 'english', format })
// v2
postalAddress.addFormat({ country: 'JP', script: 'latin', format })
```

`addFormat()` and the constructor throw for an unknown key, or a value of the wrong type, in a format part. v1 ignored them. (#490)

### `TW` and `MO` print the Chinese order

Like `CN`, they print the local order by default. `HK` keeps the Latin order. (#521)

```js
postalAddress
  .setGivenName('Wei')
  .setFamilyName('Chen')
  .setCity('Taipei')
  .setPostalCode('100')
  .setCountry('Taiwan')
  .setFormat({ country: 'TW' })
  .toArray()
// v1: [['Wei', 'Chen'], ['Taipei,', '100'], ['TAIWAN']]
// v2: [['TAIWAN'], ['100'], ['Taipei'], ['ChenWei']]
```

For the v1 order, call `setFormat({ script: 'latin' })`.

### The built-in formats are frozen

A write to `addressFormats`, or to a format from `i18n-postal-address/formats`, throws a `TypeError`. Use `addFormat()`. (#500, #518)

```js
addressFormats.US.local.array.push(['city'])
// v2: TypeError
```

In TypeScript, the built-in formats, `AddressFormats` and `CountryFormat` are read-only. To build formats step by step, give them your own mutable type. The constructor accepts it. (#519)

```ts
import PostalAddress from 'i18n-postal-address'
import type { PostalAddressType } from 'i18n-postal-address'

type MyFormats = Record<
  string,
  { local?: { array: PostalAddressType.AddressFormatPart[][] } }
>

const formats: MyFormats = {}
formats.ZZ = { local: { array: [['city']] } }

new PostalAddress({ formats, defaultFormat: 'ZZ' })
```

### TypeScript types

`AddressObject` has no index signature. An unknown attribute name fails the type check in a format, and in an object literal passed to `fromObject()`. An object stored in a variable first, or typed `Record<string, string>`, passes, and `fromObject()` ignores the unknown names. (#517)

```ts
// v1: passes, and the value is lost
// v2: fails the type check
postalAddress.fromObject({ postcode: '1000' })
```

Other types follow the changes above:

- `FormatTypes` is `'business' | 'personal'`.
- `AddFormatArgs` takes `type: 'business'` and `script`.
- A `TransformFunction` gets the address as its 2nd argument.
- `getFormat()` returns `AddressFormatPart[][]`.

### Rare removals

- The `business` entry of `HU`. `type: 'business'` on `HU` prints the normal layout, which is the same. (#454, #515)
- The transforms `capitalizeWhenTwo` and `pascalCase`. The package never exported them. (#411, #515)

<!-- References -->

[v2]: https://github.com/joaocarmo/i18n-postal-address/releases/tag/v2.0.0
