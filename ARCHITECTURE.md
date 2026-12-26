# Architecture

This file says where the source code lives and how an address goes from its attributes to the output.

See [CONTRIBUTING.md](CONTRIBUTING.md) for setup, build and tests.

## How an address is written

1. The constructor of `PostalAddress` (`lib/postal-address.ts`) takes the formats to use and a default country. It checks them and starts with every attribute empty (`object-initial-state.ts`).
2. Each `set*()` method stores 1 attribute and ignores a value that is not a string.
3. `setFormat()` picks the country, the layout (`business`, or `personal` for the normal layout), the script (`local` or `latin`, or from a `language` tag) and whether the transforms run. `addFormat()` adds or replaces a format after checking it (`utils.ts`).
4. `toArray()` builds the output:
   - It takes the format for the country from `setFormat()`, else for the address's country (`getCountryCode()`, using `data/countries.ts`), else for the default country.
   - It picks the entry: `latin` when the script is `latin` and the country has one, else the chosen type when the country has it, else `local`, else `latin`. Without a script, the country's `default` names it.
   - It fills each empty attribute from a related one, such as `si` from `city`.
   - It passes the address and the format to `arrayParser()` (`address-parsers.ts`). The parser reads each part's attribute from the address, line by line, and applies the part's transforms. It joins a part to the part before it when the part sets a `separator`. It leaves out empty parts and empty lines.
5. `toString()` joins the parts of a line with spaces and the lines with new lines.

## Modules

Each module in `lib/` has 1 job:

- `index.ts`: the public exports.
- `postal-address.ts`: the `PostalAddress` class.
- `postal-address-error.ts`: the error class.
- `address-parsers.ts`: `arrayParser()`, which turns a format and an address into lines.
- `address-transforms.ts`: the transforms a format can apply to a part, such as `capitalize`.
- `formats/index.ts`: the formats of each country, 1 export per ISO 3166-1 alpha-2 code. The package also exports them as `i18n-postal-address/formats`.
- `data/countries.ts`: country names and their ISO 3166-1 alpha-2 codes.
- `object-initial-state.ts`: every attribute, empty.
- `utils.ts`: format checks and the initial address object.
- `types/`: the public types.

## Invariants

- `lib/` has no runtime dependency and does no I/O. Only `scripts/` uses the network.
- Formats are frozen data. `package.json` sets `sideEffects: false`, so `formats/index.ts` must stay free of side effects. Each format freezes itself in a call marked `/*#__PURE__*/`, so a bundler can drop the formats a caller does not import. `test/functional/tree-shaking.test.ts` checks it.
- The package is ESM-only. `dist/` must run on the oldest Node.js version that `engines` allows.

## Scripts

The scripts in `scripts/` compare the built-in formats with Google's data. `pnpm formats:update` runs them in this order:

1. `fetch-google-formats.ts`: downloads Google's data into `scripts/.cache/`.
2. `transform-google-formats.ts`: turns it into the library's format.
3. `diff-formats.ts`: compares the result with `lib/formats/index.ts`, each script with Google's format for it, and prints the differences.

## Tests

- Unit tests sit next to their module, in files named after it: `<module>.test.ts`. `lib/address-formats.test.ts` tests the built-in formats. The tests of a script sit next to the script.
- The functional tests live in `test/functional/`. They test the built package in `dist/`, with their own Vitest config (`vitest.functional.config.ts`).
- The smoke test lives in `test/smoke/`. It is a plain `node` script with no dependencies that imports the package by name, so it also checks `exports`, and runs `dist/` with no test runner. CI runs it on each Node.js version that `CONTRIBUTING.md` lists.
