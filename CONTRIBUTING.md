# Contributing

Use the Node.js version in `.nvmrc` (Node.js 26). Install [pnpm][pnpm], which Node.js 25 and later no longer include, then run `pnpm install`.

## Checks

Run `pnpm check` before you open a PR. It runs the same checks as CI, in this order:

```sh
pnpm lint             # oxlint; pnpm lint:fix fixes what it can
pnpm pretty           # oxfmt; pnpm pretty:fix formats every file
pnpm type-check
pnpm build
pnpm test:coverage    # unit tests; coverage of lib/ must stay at 100%
pnpm test:functional  # type checks and runs the tests against dist/
pnpm test:smoke       # runs dist/ with plain node
```

`pnpm test` runs the unit tests without coverage, so a filtered run such as `pnpm test lib/utils.test.ts` works.

CI runs the tests on Node.js 22, 24 and 26, the maintained LTS lines. 22 is the oldest version `engines` allows. `tsconfig.build.json` targets ES2022 so that `dist/` runs there.

## Design rules

- The library formats a complete mailing label from structured parts: the recipient block ordered per country, the format variants and formats checked against the postal operators. Keep these over a smaller package, a bare function or Google's literal text.
- The library does not validate addresses, parse address strings or rename its attributes to another model. Form libraries and geocoding services do the first 2. A rename would break every caller.
- The output reads a value under the name each format uses, such as `si` from `city`, or `familyName` from the 2 surnames. A whole value, such as `familyName`, wins over its parts. The library does not split a value or guess what it means.
- Semantic versioning:
  - patch: a bug fix, including a fix to a country's format;
  - minor: new API, a new country or format type, or a deprecation;
  - major: a removal. Deprecate first, and add a section to `MIGRATION.md`.
- Code, comments and commit messages use American English. Docs, PRs and issues use British English, short sentences and digits for quantities.
- A comment says only what the code cannot show. Leave ticket IDs, dates and history out of comments and test names, except in `TODO(#123)`. A reason for leaving something out goes in the commit or PR, not in a comment.
- A comment that documents a function or method uses JSDoc (`/** */`), with no types or `@param` and `@returns` that repeat the signature. A function's comment starts with a verb in the third person. A comment about the implementation uses `//`.
- Test names start with "should".
- A new dependency needs a reason that a few lines of code cannot cover, and a healthy project: recent releases, active maintenance and wide use on GitHub and npm. `pnpm-workspace.yaml` makes pnpm reject a version that is less than 1 day old, or that has weaker proof of origin than an earlier version.
- GitHub Actions use a full version tag, such as `uses: actions/checkout@v7.0.1`. `.github/workflows/actions.lock` pins each action to a commit. After you change a `uses:` line, run [`gh actions-lock`][gh-actions-lock] and commit the lockfile.

## Address formats

Each country's formats live in `lib/formats/index.ts`, as an export named after its ISO 3166-1 alpha-2 code. They come from [Google's Address Data Service][google-address-data].

To compare the built-in formats with Google's latest data:

```sh
pnpm formats:update
```

This prints the matches, the differences and the missing countries. [ARCHITECTURE.md](ARCHITECTURE.md#scripts) lists the steps. It compares `local` with Google's local-script format, and `latin` with Google's Latin-script format where the library has one. It changes no file in `lib/`. Apply the changes you want to `lib/formats/index.ts` by hand, and add a test for each country you change.

### Sources

When sources disagree, follow the first that applies:

1. The format that the national postal operator or regulator publishes, or a government standard, such as the order of a romanised name.
2. A format this library wrote for that country. Keep it unless a higher source contradicts it or it harms delivery.
3. Google's data. It is the baseline where the library has no format of its own.

Cite the source of each format change in the PR. A change that only matches Google, against a format written for that country, needs another reason.

The formats leave out Google's literal text, such as `〒` or the `CH-` prefix, because the country prints on its own line. They also leave out the sorting code, such as CEDEX. Add either when a caller asks.

### Deliberate differences from Google

`pnpm formats:update` reports these differences. They stay:

- Name lines: the library splits the name into more parts and orders them per country, such as `title` in `DE` and 2 surnames in `AR` and `ES`.
- Level-1 attributes: some formats read another attribute than Google's `state`, such as `province` in `CA` and `IT`, and `do` in `KP`.
- The city in capitals in `CL`, `PY`, `NO` and `SE`. Capitals never harm sorting.
- A `state` line in `BG`, `HU` and `EC`. It prints only when it is set.
- `CN`, `JP`, `KR` and `KP`: the family name first in the Latin order, as the Chinese, Japanese and Korean standards for romanised names ask. The local order prints the honorifics after the name, as the README shows.
- `CN`, `JP`, `KP`, `HK`, `MO` and `TW`: the local order prints the country on the first line, because the address starts with the largest area. All except `KP` print `address1` and `address2` on 1 line.
- `CN`: the local order leaves out the province when it repeats the city, such as `上海市`. GB/T 22657.1 starts the address of a municipality with the city.
- `HK` defaults to the Latin order. Hongkong Post asks for an address in Roman letters and accepts Chinese characters for local mail. Google's local-script format is the Chinese order.
- `MO`: the Latin order prints `city` above the country, for the village, town or district. Macao Post's UPU addressing sheet prints it in a P.O. box address: `Estação Nova Taipa`, then `Taipa`. A Portuguese address uses the Latin order, which matches the sheet's other lines.
- `JP`: the Latin order prints `address2` (the building and room) above `address1`, and the postal code and country on 1 line, as Japan Post's guide to addresses in Roman letters shows: `111-1111 Japan`. Between them, it prints the city, then the prefecture in capitals, as Japan Post and the UPU addressing sheet show: `Bunkyo-ku, TOKYO`.
- `KR` and `KP`: `si` in place of Google's `city`, and `dong` and `addressNum` (the road and the building number) in place of `address1`. The README's field mapping lists them.
- `KR`, local order: `jobTitle` before the name (`연구원 임꺽정`), and the province, city, district, road and building number on 1 line, with spaces (`세종특별자치시 도움5로 19`), as Korea Post's layout shows.
- `KR`, local order: `careOf` after the company, above the name. This is the library's own order. Korea Post's layout and Google's data have no care-of line: the diff script adds `careOf` above the address.
- `KR`, Latin order, as the UPU addressing sheet shows: a comma after the family name (`Mr. Hong, Gil Dong`), `address2` above the road line (`101-dong 103-ho`), the building number, road, district and city on 1 line with commas (`2275-12, Dalgubeol-daero, Suseong-gu`), then the province in capitals and the postal code (`DAEGU 42007`).
- `KR`: no capitals for the postal code, which has only digits.
- `KP`: `gu` for the district, which Google's format lacks. The Latin order prints it on its own line above `si`, as the local order prints it below `si`. The UPU sheet for `KP` has no layout.
- `AR`: no province line when the postal code is a full CPA, such as `C1043AAZ`. Correo Argentino: the CPA makes the province unnecessary. The company prints above the name, as the UPU addressing sheet shows.
- `BO` and `CL`: the title (`honorificPrefix`) on its own line, above the name, as the UPU addressing sheets show: `Señor`, then `Juan Pérez`.
- `BR`: the postal code, city and state on 1 line, with a slash before the state, as the Correios guide shows: `01311-000 São Paulo/SP`.
- `CA`: `address1` and `address2` on 1 line, which Canada Post accepts with the unit after the street type, and 2 spaces between the province and the postal code, as Canada Post asks.
- `CL`: the region in capitals, and `address1` and `address2` on 1 line, because the floor and flat follow the street and number. The UPU addressing sheet shows both: `Avenida Palena 1084, Depto. 505, Piso 5`.
- `EC`: the regulator's example prints the postal code and city on 1 line.
- `ES`: `address1` and `address2` on 1 line, after a comma, because the floor and door follow the street and number, such as `Calle Huertas 18, 4º, C` in the UPU addressing sheet. Then the postal code and city on 1 line, then the province, as in common practice. Correos publishes no layout.
- `MZ`: a space between the city and the province. Google writes none, which would run the 2 names together.
- `PY`: the department after the locality, on the postal code line, as the UPU addressing sheet shows.
- `RO`: Poșta Română prints the postal code and locality, then the county.
- `RU`: the district (`region`) and the subject (`republic` or `state`) on separate lines, and the postal code after the country, as Order 382 and Russian Post's UPU sheet show.
- `TT`: TTPost prints the postal code on the city line.
- `UY` and `RO` leave out the department or county when it repeats the city, ignoring case and accents, as Correo Uruguayo and Poșta Română ask.
- `VE`: the city, state and postal code on separate lines, as IPOSTEL's sample envelope shows.

Other reports are not reviewed yet.

## Release

The release tag is the only source of the version. On `main`, `package.json` stays at `0.0.0-development`.

1. Create a GitHub release on `main` with tag `vX.Y.Z` and publish it. A tag on another branch fails the workflow. A pre-release gets the npm dist-tag `next`, a release gets `latest`.
2. The `Publish` workflow runs all checks on the tagged commit. Then 2 jobs run:
   - `build` writes the version from the tag into `package.json`, builds, removes the `prepare` script (it sets up Git hooks) and packs the package.
   - `publish` stages that package on npm, where nobody can install it yet. It uses the `npm` environment, which only `v*` tags can use, and runs no code from the repository.
3. Open the **Staged Packages** tab on npmjs.com, check the version and approve it with two-factor authentication (2FA). npm publishes it then. A workflow can't approve a version, so a stolen GitHub token can't publish one.
4. Check the version on npm. If the publish step fails for an external reason, use "Re-run failed jobs", which runs on the same commit. If a check fails, fix it on `main` and release a new version.

Release notes live in the GitHub releases. `CHANGELOG.md` covers the versions before them and is no longer updated.

## Documentation

- `README.md`: what the library does, installation, usage and the API. It links to the rest.
- `ARCHITECTURE.md`: the source layout and how an address is built.
- `AGENTS.md`: instructions for coding agents.
- `MIGRATION.md`: how to move from one major version to the next.

The [security policy][security] is shared by all joaocarmo repositories.

Markdown files keep link references at the end, after a `<!-- References -->` comment, and use no em dashes.

## Differences from vcard-creator

This repo follows the setup of [vcard-creator][vcard-creator], with these deliberate differences:

- `CHANGELOG.md` stays, because it is the only record of versions 0.0.1 to 0.0.7.
- `tsx` runs the `formats:*` scripts, which have no counterpart in vcard-creator.

<!-- References -->

[gh-actions-lock]: https://github.com/github/gh-actions-lock
[google-address-data]: https://chromium-i18n.appspot.com/ssl-address
[pnpm]: https://pnpm.io/installation
[security]: https://github.com/joaocarmo/.github/blob/main/SECURITY.md
[vcard-creator]: https://github.com/joaocarmo/vcard-creator
