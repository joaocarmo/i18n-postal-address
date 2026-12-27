import PostalAddress, { addressFormats } from './index.js'
import PostalAddressError from './postal-address-error.js'
import objectInitialState from './object-initial-state.js'
import type {
  AddFormatArgs,
  AddressFormatPart,
  AddressParts,
  FormatScripts,
  FormatTypes,
  PostalAddressOptions,
} from './types/address-format.js'
import * as formats from './formats/index.js'

const expectedOutputRUBusiness = `\
Правительство Москвы
ул. Тверская, д. 13
МОСКВА
РОССИЯ
125032`

const expectedOutputUSWithoutTransforms = `\
1100 Congress Ave
Austin, TX 78701`

const expectedOutputUSWithTransforms = `\
1100 Congress Ave
AUSTIN, TX 78701`

const customFormatOverwrite: AddFormatArgs = {
  country: 'RU',
  format: [
    ['familyName', { attribute: 'givenName', separator: ', ' }],
    ['city', 'postalCode'],
    ['country'],
  ],
  type: 'business',
}

const customFormatOutputOverwrite = `\
Иванова, Анна
Москва 125032
Россия`

// prettier-ignore
const customFormatNew: AddFormatArgs = {
  country: 'GB',
  format: [
    ['address1'],
    ['city', 'postalCode'],
  ],
}

const customFormatOutputNew = `\
10 Downing Street
London SW1A 2AA`

const create = (defaultFormat = 'US') =>
  new PostalAddress({ formats: addressFormats, defaultFormat })

const porto = (defaultFormat: string) =>
  new PostalAddress({
    formats: { US: formats.US, PT: formats.PT },
    defaultFormat,
  })
    .setCity('Porto')
    .setPostalCode('4049-001')
    .setState('Porto District')
    .toArray()

describe('Constructor', () => {
  it('should throw when no formats are provided', () => {
    expect(() => new PostalAddress({ formats: {} })).toThrow(
      'At least one format must be provided',
    )
  })

  it('should auto-default to the single format country', () => {
    const addr = new PostalAddress({ formats: { PT: formats.PT } })
    addr
      .setAddress1('Praça do Comércio')
      .setCity('Lisboa')
      .setPostalCode('1100-148')
    expect(addr.toString()).not.toBe('')
  })

  it('should throw when multiple formats are provided without a country', () => {
    expect(
      () => new PostalAddress({ formats: { US: formats.US, PT: formats.PT } }),
    ).toThrow('Multiple formats provided, but no default format specified')
  })

  it('should accept multiple formats with an explicit country', () => {
    expect(
      () =>
        new PostalAddress({
          formats: { US: formats.US, PT: formats.PT },
          defaultFormat: 'US',
        }),
    ).not.toThrow()
  })

  it('should throw when defaultFormat is not in the provided formats', () => {
    expect(
      () =>
        new PostalAddress({
          formats: { US: formats.US },
          defaultFormat: 'XX',
        }),
    ).toThrow('Default format "XX" is not in the provided formats')
  })

  it('should accept a defaultFormat in any case', () => {
    expect(porto('pt')).toEqual(porto('PT'))
    expect(porto('pt')).not.toEqual(porto('US'))
  })

  it('should throw its own error for a defaultFormat that is not a string', () => {
    expect(
      () =>
        new PostalAddress({
          formats: { US: formats.US, PT: formats.PT },
          defaultFormat: 42 as unknown as string,
        }),
    ).toThrow('Default format "42" is not in the provided formats')
  })

  it('should accept format keys in any case', () => {
    const addr = new PostalAddress({
      formats: { US: formats.US, xx: { local: { array: [['postalCode']] } } },
      defaultFormat: 'xx',
    })
      .setCity('Porto')
      .setPostalCode('4049-001')

    expect(addr.toArray()).toEqual([['4049-001']])
    expect(
      addr.setFormat({ country: 'US' }).setFormat({ country: 'xx' }).toArray(),
    ).toEqual([['4049-001']])
  })

  it('should support the full single-format-then-augment lifecycle', () => {
    // 1. Initiate with a single format
    const addr = new PostalAddress({ formats: { PT: formats.PT } })

    // 2. Defaults to that single format
    addr
      .setAddress1('Praça do Comércio')
      .setCity('Lisboa')
      .setPostalCode('1100-148')
    expect(addr.toString()).not.toBe('')

    // 2.1. Setting a different format throws
    expect(() => addr.setFormat({ country: 'US' })).toThrow(
      'Country "US" is not in the provided formats',
    )

    // 3. Augment with a new format
    addr.addFormat({
      country: 'US',
      format: [
        ['givenName', 'familyName'],
        ['address1'],
        ['city', 'state', 'postalCode'],
      ],
    })

    // 4. Default remains PT
    addr.setGivenName('Michael').setFamilyName('Carter')
    const outputBeforeSwitch = addr.toString()
    expect(outputBeforeSwitch).toContain('Lisboa')

    // 5. The new format is also available
    // 5.1. We can now switch to US (opposed to 2.1)
    addr.setFormat({ country: 'US' })
    const outputAfterSwitch = addr.toArray()
    // US custom format puts givenName/familyName on first line
    expect(outputAfterSwitch[0]).toEqual(['Michael', 'Carter'])
  })

  it('should accept a lowercase country code via setFormat', () => {
    const addr = new PostalAddress({
      formats: { PT: formats.PT, US: formats.US },
      defaultFormat: 'US',
    })
    addr
      .setCity('Lisboa')
      .setPostalCode('1100-148')
      .setFormat({ country: 'pt' })
    expect(addr.toArray()).toEqual(addr.setFormat({ country: 'PT' }).toArray())
    expect(addr.toArray()).not.toEqual(
      addr.setFormat({ country: 'US' }).toArray(),
    )
  })

  it('should throw on unknown country via setFormat', () => {
    const addr = new PostalAddress({ formats: { PT: formats.PT } })
    expect(() => addr.setFormat({ country: 'XX' })).toThrow(
      'Country "XX" is not in the provided formats',
    )
  })
})

describe('Postal Address', () => {
  it('should be a valid constructor', () => {
    expect(
      () => new PostalAddress({ formats: addressFormats, defaultFormat: 'US' }),
    ).not.toThrow()
  })

  it('should format a business address (RU)', () => {
    const myAddressBusiness = new PostalAddress({
      formats: addressFormats,
      defaultFormat: 'US',
    })
    myAddressBusiness
      .setCompanyName('Правительство Москвы')
      .setAddress1('ул. Тверская, д. 13')
      .setCity('Москва')
      .setPostalCode('125032')
      .setCountry('Россия')
      .setFormat({
        country: 'RU',
        type: 'business',
      })

    expect(myAddressBusiness.toString()).toBe(expectedOutputRUBusiness)
  })

  it('should output a valid formatted postal address (US)', () => {
    const myAddressPersonal = new PostalAddress({
      formats: addressFormats,
      defaultFormat: 'US',
    })
    myAddressPersonal
      .setAddress1('1100 Congress Ave')
      .setCity('Austin')
      .setState('TX')
      .setPostalCode('78701')
      .setFormat({
        country: 'US',
        type: 'personal',
        useTransforms: false,
      })

    expect(myAddressPersonal.toString()).toBe(expectedOutputUSWithoutTransforms)

    myAddressPersonal.setFormat({
      country: 'US',
      type: 'personal',
      useTransforms: true,
    })
    expect(myAddressPersonal.toString()).toBe(expectedOutputUSWithTransforms)
  })

  it('should output a valid formatted postal address (CN)', () => {
    const myAddress = new PostalAddress({
      formats: addressFormats,
      defaultFormat: 'CN',
    })
    myAddress
      .setProvince('北京市')
      .setCity('海淀区')
      .setAddress1('颐和园路5号')
      .setPostalCode('100871')
      .setFamilyName('陈')
      .setGivenName('静')
      .setCountry('中国')

    expect(myAddress.toString()).toBe(
      '中国\n100871\n北京市 海淀区\n颐和园路5号\n陈静',
    )
  })

  it('should output a valid formatted postal address (CN, latin)', () => {
    const myAddress = new PostalAddress({
      formats: addressFormats,
      defaultFormat: 'CN',
    })
    myAddress
      .setProvince('Beijing')
      .setCity('Haidian District')
      .setAddress1('5 Yiheyuan Road')
      .setPostalCode('100871')
      .setFamilyName('Chen')
      .setGivenName('Jing')
      .setCountry('China')
      .setFormat({ country: 'CN', script: 'latin' })

    expect(myAddress.toString()).toBe(
      'Chen Jing\n5 Yiheyuan Road\nHaidian District\nBEIJING, 100871\nCHINA',
    )
  })

  it('should print the district after the city (CN)', () => {
    const myAddress = new PostalAddress({
      formats: addressFormats,
      defaultFormat: 'CN',
    })
    myAddress
      .setPostalCode('210018')
      .setProvince('江苏省')
      .setCity('南京市')
      .setDependentLocality('玄武区')
      .setAddress1('中山路1号')
      .setFamilyName('陈')
      .setGivenName('家英')

    expect(myAddress.toString()).toBe(
      '210018\n江苏省 南京市 玄武区\n中山路1号\n陈家英',
    )
  })

  it('should leave out a province that repeats the city (CN)', () => {
    const myAddress = new PostalAddress({
      formats: addressFormats,
      defaultFormat: 'CN',
    })
    myAddress
      .setPostalCode('200062')
      .setProvince('上海市')
      .setCity('上海市')
      .setDependentLocality('普陀区')
      .setAddress1('中山北路3185号1501室')
      .setFamilyName('陈')
      .setGivenName('家英')

    expect(myAddress.toString()).toBe(
      '200062\n上海市 普陀区\n中山北路3185号1501室\n陈家英',
    )
  })

  it('should print the district on its own line above the city (CN, latin)', () => {
    const myAddress = new PostalAddress({
      formats: addressFormats,
      defaultFormat: 'CN',
    })
    myAddress
      .setFamilyName('Chen')
      .setGivenName('Jiaying')
      .setAddress1('3185 Zhongshan North Road, Room 1501')
      .setDependentLocality('Putuo District')
      .setCity('Shanghai')
      .setProvince('Shanghai')
      .setPostalCode('200062')
      .setCountry('China')
      .setFormat({ country: 'CN', script: 'latin' })

    expect(myAddress.toString()).toBe(
      'Chen Jiaying\n3185 Zhongshan North Road, Room 1501\nPutuo District\nShanghai\nSHANGHAI, 200062\nCHINA',
    )
  })

  it('should print the neighborhood between the street and the postal code (BR)', () => {
    const myAddress = new PostalAddress({
      formats: addressFormats,
      defaultFormat: 'BR',
    })
    myAddress
      .setGivenName('João')
      .setFamilyName('da Silva')
      .setAddress1('Avenida Paulista 123, Loja B')
      .setDependentLocality('Paraíso')
      .setPostalCode('01311-000')
      .setCity('São Paulo')
      .setState('SP')

    expect(myAddress.toString()).toBe(
      'João da Silva\nAvenida Paulista 123, Loja B\nParaíso\n01311-000 SÃO PAULO/SP',
    )
  })

  it('should print a full state name in capitals (BR)', () => {
    const myAddress = new PostalAddress({
      formats: addressFormats,
      defaultFormat: 'BR',
    })
    myAddress
      .setPostalCode('01311-000')
      .setCity('São Paulo')
      .setState('São Paulo')

    expect(myAddress.toString()).toBe('01311-000 SÃO PAULO/SÃO PAULO')
  })

  it('should print the state with no slash when the city is empty (BR)', () => {
    const myAddress = new PostalAddress({
      formats: addressFormats,
      defaultFormat: 'BR',
    })
    myAddress.setPostalCode('01311-000').setState('SP')

    expect(myAddress.toArray()).toEqual([['01311-000', 'SP']])
  })

  it('should output a valid formatted postal address (JP)', () => {
    const myAddress = new PostalAddress({
      formats: addressFormats,
      defaultFormat: 'JP',
    })
    myAddress
      .setPrefecture('東京都')
      .setCity('中央区')
      .setAddress1('銀座4-6-16')
      .setPostalCode('104-0061')
      .setFamilyName('鈴木')
      .setGivenName('陽菜')
      .setCountry('日本')

    expect(myAddress.toString()).toBe(
      '日本\n104-0061\n東京都中央区\n銀座4-6-16\n鈴木 陽菜',
    )
  })

  it('should output a valid formatted postal address (JP, latin)', () => {
    const myAddress = new PostalAddress({
      formats: addressFormats,
      defaultFormat: 'JP',
    })
    myAddress
      .setPrefecture('Tokyo')
      .setCity('Chuo-ku')
      .setAddress1('4-6-16 Ginza')
      .setPostalCode('104-0061')
      .setFamilyName('Suzuki')
      .setGivenName('Haruna')
      .setCountry('Japan')
      .setFormat({ country: 'JP', script: 'latin' })

    expect(myAddress.toString()).toBe(
      'Suzuki Haruna\n4-6-16 Ginza\nChuo-ku, TOKYO\n104-0061 JAPAN',
    )
  })

  it('should print the building above the block number (JP, latin)', () => {
    const myAddress = new PostalAddress({
      formats: addressFormats,
      defaultFormat: 'JP',
    })
    myAddress
      .setPrefecture('Tokyo')
      .setCity('Chiyoda-ku')
      .setAddress1('3-1, Otemachi 2-chome')
      .setAddress2('Otemachi Place West Tower')
      .setPostalCode('100-8792')
      .setCompanyName('JAPAN POST Co., Ltd.')
      .setCountry('Japan')
      .setFormat({ country: 'JP', script: 'latin' })

    expect(myAddress.toString()).toBe(
      'JAPAN POST Co., Ltd.\nOtemachi Place West Tower\n3-1, Otemachi 2-chome\nChiyoda-ku, TOKYO\n100-8792 JAPAN',
    )
  })

  it('should output a valid formatted postal address (RU)', () => {
    const myAddress = new PostalAddress({
      formats: addressFormats,
      defaultFormat: 'RU',
    })
    myAddress
      .setCity('Москва')
      .setAddress1('ул. Тверская, д. 13')
      .setPostalCode('125032')
      .setFamilyName('Иванова')
      .setGivenName('Анна')
      .setAdditionalName('Сергеевна')
      .setCountry('Россия')

    expect(myAddress.toString()).toBe(
      'Иванова Анна Сергеевна\nул. Тверская, д. 13\nМОСКВА\nРОССИЯ\n125032',
    )
  })

  it('should print the subdistrict on the district line (TH)', () => {
    const myAddress = new PostalAddress({
      formats: addressFormats,
      defaultFormat: 'TH',
    })
    myAddress
      .setAddress1('ถนนหน้าพระลาน')
      .setDependentLocality('แขวงพระบรมมหาราชวัง')
      .setCity('เขตพระนคร')
      .setState('กรุงเทพมหานคร')
      .setPostalCode('10200')

    expect(myAddress.toArray()).toEqual([
      ['ถนนหน้าพระลาน'],
      ['แขวงพระบรมมหาราชวัง', 'เขตพระนคร'],
      ['กรุงเทพมหานคร', '10200'],
    ])
    expect(
      myAddress
        .setDependentLocality('')
        .setAddress2('แขวงพระบรมมหาราชวัง')
        .toArray(),
    ).toEqual([
      ['ถนนหน้าพระลาน'],
      ['แขวงพระบรมมหาราชวัง'],
      ['เขตพระนคร'],
      ['กรุงเทพมหานคร', '10200'],
    ])
  })

  it('should print the barangay on the city line (PH)', () => {
    const myAddress = new PostalAddress({
      formats: addressFormats,
      defaultFormat: 'PH',
    })
    myAddress
      .setAddress1('Malacañang Palace, J.P. Laurel Street')
      .setDependentLocality('San Miguel')
      .setCity('Manila')
      .setState('Metro Manila')
      .setPostalCode('1005')

    expect(myAddress.toArray()).toEqual([
      ['Malacañang Palace, J.P. Laurel Street'],
      ['San Miguel, Manila'],
      ['1005', 'Metro Manila'],
    ])
    expect(
      myAddress.setDependentLocality('').setAddress2('San Miguel').toArray(),
    ).toEqual([
      ['Malacañang Palace, J.P. Laurel Street'],
      ['San Miguel'],
      ['Manila'],
      ['1005', 'Metro Manila'],
    ])
  })

  it.each([
    [
      'CO',
      ['Carrera 8 # 7-26', 'La Candelaria', 'Bogotá', '', '111711'],
      [['Carrera 8 # 7-26'], ['La Candelaria'], ['BOGOTÁ, 111711']],
    ],
    [
      'IE',
      ['Lissadell House', 'Ballinfull', 'Sligo', 'Co. Sligo', ''],
      [['Lissadell House'], ['Ballinfull'], ['Sligo'], ['Co. Sligo']],
    ],
    [
      'IR',
      ['Golestan Street', 'Pasdaran', 'Tehran', 'Tehran Province', ''],
      [['Tehran Province'], ['Tehran, Pasdaran'], ['Golestan Street']],
    ],
    [
      'MX',
      [
        'Plaza de la Constitución S/N',
        'Centro',
        'Ciudad de México',
        'CDMX',
        '06000',
      ],
      [
        ['Plaza de la Constitución S/N'],
        ['Centro'],
        ['06000', 'CIUDAD DE MÉXICO, CDMX'],
      ],
    ],
    [
      'MY',
      [
        'Persiaran Perdana',
        'Presint 1',
        'Putrajaya',
        'Wilayah Persekutuan Putrajaya',
        '62000',
      ],
      [
        ['Persiaran Perdana'],
        ['Presint 1'],
        ['62000', 'PUTRAJAYA'],
        ['WILAYAH PERSEKUTUAN PUTRAJAYA'],
      ],
    ],
    [
      'NG',
      ['Plot 1181 Aguiyi Ironsi Street', 'Maitama', 'Abuja', 'FCT', '904101'],
      [
        ['Plot 1181 Aguiyi Ironsi Street'],
        ['Maitama'],
        ['ABUJA', '904101'],
        ['FCT'],
      ],
    ],
    [
      'NZ',
      ['Molesworth Street', 'Pipitea', 'Wellington', '', '6011'],
      [['Molesworth Street'], ['Pipitea'], ['Wellington', '6011']],
    ],
    [
      'PK',
      ['Constitution Avenue', 'G-5/2', 'Islamabad', '', '44000'],
      [['Constitution Avenue'], ['G-5/2'], ['Islamabad', '44000']],
    ],
    [
      'ZA',
      ['Government Avenue', 'Arcadia', 'Pretoria', '', '0083'],
      [['Government Avenue'], ['Arcadia'], ['Pretoria'], ['0083']],
    ],
  ] as const)(
    'should print the dependent locality where Google does (%s)',
    (
      country,
      [address1, dependentLocality, city, state, postalCode],
      expected,
    ) => {
      const myAddress = new PostalAddress({
        formats: addressFormats,
        defaultFormat: 'US',
      })
        .setAddress1(address1)
        .setDependentLocality(dependentLocality)
        .setCity(city)
        .setState(state)
        .setPostalCode(postalCode)
        .setFormat({ country })

      expect(myAddress.toArray()).toEqual(expected)
    },
  )

  it('should print both surnames on the name line (ES)', () => {
    const myAddress = new PostalAddress({
      formats: addressFormats,
      defaultFormat: 'ES',
    })
    myAddress
      .setHonorificPrefix('Sr. D.')
      .setGivenName('Pedro')
      .setFirstFamilyName('García')
      .setSecondFamilyName('López')
      .setAddress1('Plaza de las Descalzas 27, Esc 2, 3º C')
      .setPostalCode('45012')
      .setCity('Toledo')
      .setState('Toledo')

    expect(myAddress.toArray()).toEqual([
      ['Sr. D.', 'Pedro', 'García', 'López'],
      ['Plaza de las Descalzas 27, Esc 2, 3º C'],
      ['45012', 'TOLEDO'],
      ['Toledo'],
    ])
  })

  it('should separate the floor and door from the street with a comma (ES)', () => {
    const myAddress = new PostalAddress({
      formats: addressFormats,
      defaultFormat: 'ES',
    })
    myAddress
      .setAddress1('Calle Huertas 18')
      .setAddress2('4º, C')
      .setPostalCode('28014')
      .setCity('Madrid')

    expect(myAddress.toArray()).toEqual([
      ['Calle Huertas 18, 4º, C'],
      ['28014', 'MADRID'],
    ])
  })

  it('should print the district before the road (KR)', () => {
    const myAddress = new PostalAddress({
      formats: addressFormats,
      defaultFormat: 'KR',
    })
    myAddress
      .setDo('서울특별시')
      .setGu('중구')
      .setDong('세종대로')
      .setAddressNum('110')
      .setPostalCode('04524')

    expect(myAddress.toArray()).toEqual([
      ['서울특별시', '중구', '세종대로', '110'],
      ['04524'],
    ])
  })

  it('should print the company first and the floor on its own line (AR)', () => {
    const myAddress = new PostalAddress({
      formats: addressFormats,
      defaultFormat: 'AR',
    })
    myAddress
      .setCompanyName('SIGNUM SRL')
      .setGivenName('JUAN')
      .setFamilyName('LOPEZ')
      .setAddress1('SAN MARTIN 230')
      .setAddress2('PISO 4 DPTO. A')
      .setPostalCode('Y5900FNF')
      .setCity('VILLA MARIA')
      .setCountry('Argentina')

    expect(myAddress.toString()).toBe(
      'SIGNUM SRL\nJUAN LOPEZ\nSAN MARTIN 230\nPISO 4 DPTO. A\nY5900FNF VILLA MARIA\nARGENTINA',
    )
  })

  it('should print the title on its own line and no postal code or department (BO)', () => {
    const myAddress = new PostalAddress({
      formats: addressFormats,
      defaultFormat: 'BO',
    })
    myAddress
      .setHonorificPrefix('Señor')
      .setGivenName('Freddy')
      .setFirstFamilyName('Landivar')
      .setSecondFamilyName('G')
      .setAddress1('Calle Azurduy 158')
      .setCity('Sucre')
      .setState('Chuquisaca')
      .setPostalCode('0000')
      .setCountry('Bolivia')

    expect(myAddress.toString()).toBe(
      'Señor\nFreddy Landivar G\nCalle Azurduy 158\nSUCRE\nBOLIVIA',
    )
  })

  it('should print each line of a rural address (BO)', () => {
    const myAddress = new PostalAddress({
      formats: addressFormats,
      defaultFormat: 'BO',
    })
    myAddress
      .setCompanyName('La Poza del Pato')
      .setAddress1('Comunidad de Coimata')
      .setAddress2('La última casa en Coimata al lado de las Pozas')
      .setDependentLocality('Zona Turística en Tarija')
      .setCity('Tarija')
      .setCountry('Bolivia')

    expect(myAddress.toString()).toBe(
      'La Poza del Pato\nComunidad de Coimata\nLa última casa en Coimata al lado de las Pozas\nZona Turística en Tarija\nTARIJA\nBOLIVIA',
    )
  })

  it('should print the title on its own line (CL)', () => {
    const myAddress = new PostalAddress({
      formats: addressFormats,
      defaultFormat: 'CL',
    })
    myAddress
      .setHonorificPrefix('Señor')
      .setGivenName('Juan')
      .setFirstFamilyName('Pérez')
      .setAddress1('Moneda 1152')
      .setPostalCode('8340648')
      .setCity('Santiago')
      .setState('Región Metropolitana')
      .setCountry('Chile')

    expect(myAddress.toString()).toBe(
      'Señor\nJuan Pérez\nMoneda 1152\n8340648 SANTIAGO\nREGIÓN METROPOLITANA\nCHILE',
    )
  })

  it('should print the region in capitals on its own line (CL)', () => {
    const myAddress = new PostalAddress({
      formats: addressFormats,
      defaultFormat: 'CL',
    })
    myAddress
      .setAddress1('Avenida Palena 1084')
      .setAddress2('Depto. 505, Piso 5')
      .setPostalCode('9180794')
      .setCity('Estación Central')
      .setState('Región Metropolitana')
      .setCountry('Chile')

    expect(myAddress.toString()).toBe(
      'Avenida Palena 1084 Depto. 505, Piso 5\n9180794 ESTACIÓN CENTRAL\nREGIÓN METROPOLITANA\nCHILE',
    )
  })

  it('should print the department after the locality (PY)', () => {
    const myAddress = new PostalAddress({
      formats: addressFormats,
      defaultFormat: 'PY',
    })
    myAddress
      .setHonorificPrefix('Mr')
      .setGivenName('Juan')
      .setFirstFamilyName('Pérez')
      .setAddress1('Estrella Nº 340, casi Yegros')
      .setAddress2('Edif. España, Bloque A, Piso 3, Depto. 10')
      .setPostalCode('001218')
      .setCity('Asunción')
      .setState('Central')
      .setCountry('Paraguay')

    expect(myAddress.toString()).toBe(
      'Mr Juan Pérez\nEstrella Nº 340, casi Yegros\nEdif. España, Bloque A, Piso 3, Depto. 10\n001218 ASUNCIÓN, CENTRAL\nPARAGUAY',
    )
  })

  it('should print no comma after the locality without a department (PY)', () => {
    const myAddress = new PostalAddress({
      formats: addressFormats,
      defaultFormat: 'PY',
    })
    myAddress.setPostalCode('001218').setCity('Asunción')

    expect(myAddress.toArray()).toEqual([['001218', 'ASUNCIÓN']])
  })

  it('should print the Postfach on its own line above the town (CH)', () => {
    const myAddress = new PostalAddress({
      formats: addressFormats,
      defaultFormat: 'CH',
    })
    myAddress
      .setCompanyName('Meier AG')
      .setAddress1('Mühlegasse 15, Bolligen')
      .setAddress2('Postfach')
      .setPostalCode('3000')
      .setCity('Bern 8')

    expect(myAddress.toString()).toBe(
      'Meier AG\nMühlegasse 15, Bolligen\nPostfach\n3000 Bern 8',
    )
  })

  it('should keep a flat written with the house number on the street line (CH)', () => {
    const myAddress = new PostalAddress({
      formats: addressFormats,
      defaultFormat: 'CH',
    })
    myAddress
      .setGivenName('Anna')
      .setFamilyName('Muster')
      .setAddress1('Bahnhofstrasse 4a/8')
      .setPostalCode('8001')
      .setCity('Zürich')

    expect(myAddress.toString()).toBe(
      'Anna Muster\nBahnhofstrasse 4a/8\n8001 Zürich',
    )
  })

  it('should print the company first and no comma on the last line (AU)', () => {
    const myAddress = new PostalAddress({
      formats: addressFormats,
      defaultFormat: 'AU',
    })
    myAddress
      .setCompanyName('Department of the House of Representatives')
      .setGivenName('Emily')
      .setFamilyName('Nguyen')
      .setAddress1('Parliament House')
      .setCity('Canberra')
      .setState('ACT')
      .setPostalCode('2600')

    expect(myAddress.toString()).toBe(
      'Department of the House of Representatives\nEmily Nguyen\nParliament House\nCANBERRA ACT 2600',
    )
  })

  it('should print the company, town, street and postal code on separate lines (HU)', () => {
    const myAddress = new PostalAddress({
      formats: addressFormats,
      defaultFormat: 'HU',
    })
    myAddress
      .setCompanyName('Országgyűlés Hivatala')
      .setAddress1('Kossuth Lajos tér 1-3.')
      .setCity('Budapest')
      .setPostalCode('1055')

    expect(myAddress.toArray()).toEqual([
      ['Országgyűlés Hivatala'],
      ['BUDAPEST'],
      ['Kossuth Lajos tér 1-3.'],
      ['1055'],
    ])
  })

  it('should print the c/o line above the town and each address line on its own (HU)', () => {
    const myAddress = new PostalAddress({
      formats: addressFormats,
      defaultFormat: 'HU',
    })
    myAddress
      .setFamilyName('Kovács')
      .setGivenName('Anna')
      .setAdditionalName('Mária')
      .setCareOf('Szabó Péter')
      .setAddress1('Kossuth Lajos tér 1-3.')
      .setAddress2('II. emelet')
      .setCity('Budapest')
      .setPostalCode('1055')

    expect(myAddress.toArray()).toEqual([
      ['Kovács', 'Anna', 'Mária'],
      ['Szabó Péter'],
      ['BUDAPEST'],
      ['Kossuth Lajos tér 1-3.'],
      ['II. emelet'],
      ['1055'],
    ])
  })

  it('should print the town and the postcode on separate lines, the town as written (GY)', () => {
    const myAddress = new PostalAddress({
      formats: addressFormats,
      defaultFormat: 'GY',
    })
    myAddress
      .setHonorificPrefix('Ms.')
      .setGivenName('Alicia')
      .setFamilyName('Persaud')
      .setCompanyName('Guyana Post Office Corporation')
      .setAddress1('Robb Street')
      .setCity('Georgetown')
      .setState('Demerara-Mahaica')
      .setPostalCode('4130105')
      .setCountry('Guyana')

    expect(myAddress.toArray()).toEqual([
      ['Ms.', 'Alicia', 'Persaud'],
      ['Guyana Post Office Corporation'],
      ['Robb Street'],
      ['Georgetown'],
      ['4130105'],
      ['GUYANA'],
    ])
  })

  it('should print the district and the subject on separate lines (RU)', () => {
    const myAddress = new PostalAddress({
      formats: addressFormats,
      defaultFormat: 'RU',
    })
    myAddress
      .setFamilyName('Иванова')
      .setGivenName('Анна')
      .setAdditionalName('Сергеевна')
      .setCity('Ясная Поляна')
      .setRegion('Щёкинский р-н')
      .setState('Тульская обл.')
      .setPostalCode('301214')

    expect(myAddress.toArray()).toEqual([
      ['Иванова', 'Анна', 'Сергеевна'],
      ['ЯСНАЯ ПОЛЯНА'],
      ['Щёкинский р-н'],
      ['Тульская обл.'],
      ['301214'],
    ])
  })

  it.each([
    [
      'business',
      { companyName: 'Company AS' },
      [['Company AS'], ['Per', 'Post'], ['Storgata 15'], ['0161', 'OSLO']],
    ],
    [
      'personal',
      { companyName: 'Company AS' },
      [['Per', 'Post'], ['Company AS'], ['Storgata 15'], ['0161', 'OSLO']],
    ],
    [
      'personal',
      {
        givenName: 'Linda',
        familyName: 'Letter',
        careOf: 'c/o Per Post',
        address2: 'Residential number H0302',
      },
      [
        ['Linda', 'Letter'],
        ['c/o Per Post'],
        ['Residential number H0302'],
        ['Storgata 15'],
        ['0161', 'OSLO'],
      ],
    ],
  ] as const)(
    "should follow Posten's layout (NO, %s)",
    (type, extra, expected) => {
      const myAddress = new PostalAddress({
        formats: addressFormats,
        defaultFormat: 'NO',
      })
      myAddress
        .fromObject({
          givenName: 'Per',
          familyName: 'Post',
          address1: 'Storgata 15',
          postalCode: '0161',
          city: 'Oslo',
          ...extra,
        })
        .setFormat({ type })

      expect(myAddress.toArray()).toEqual(expected)
    },
  )
})

describe('Custom Formats', () => {
  const customFormats: [unknown, string][] = [
    [
      {
        country: null,
        format: null,
      },
      'Country is not specified, but is required',
    ],
    [
      {
        country: 'Portugal',
        format: null,
      },
      'Country is not an ISO 3166-1 alpha-2 code',
    ],
    [
      {
        country: 'PT',
        format: null,
      },
      'Format is not specified, but is required',
    ],
    [
      {
        country: 'PT',
        format: [],
      },
      'Format is invalid: each part must be a string or an object with a string attribute, an optional string separator and an optional array of functions as transforms',
    ],
    [
      {
        country: 'PT',
        format: [
          [{ attribute: 'familyName' }, 'givenName'],
          ['town', 'postalCode'],
          ['country'],
        ],
      },
      'Format contains invalid tokens',
    ],
  ]

  it.each(customFormats)(
    'should throw for an invalid custom format: %s',
    (format, errorMessage) => {
      expect(() => {
        const myAddressBusiness = new PostalAddress({
          formats: addressFormats,
          defaultFormat: 'US',
        })
        myAddressBusiness.addFormat(format as AddFormatArgs)
      }).toThrow(new PostalAddressError(errorMessage))
    },
  )

  it('should allow custom formats (overwrite)', () => {
    const myAddressBusiness = new PostalAddress({
      formats: addressFormats,
      defaultFormat: 'US',
    })
    myAddressBusiness
      .setCompanyName('Правительство Москвы')
      .setAddress1('ул. Тверская, д. 13')
      .setCity('Москва')
      .setPostalCode('125032')
      .setCountry('Россия')
      .setFormat({
        country: 'RU',
        type: 'business',
      })

    expect(myAddressBusiness.toString()).toBe(expectedOutputRUBusiness)

    myAddressBusiness.addFormat(customFormatOverwrite)

    expect(myAddressBusiness.toString()).not.toBe(expectedOutputRUBusiness)

    myAddressBusiness.setGivenName('Анна').setFamilyName('Иванова')

    expect(myAddressBusiness.toString()).toBe(customFormatOutputOverwrite)
  })

  it('should allow custom formats (new)', () => {
    const myAddressBusiness = new PostalAddress({
      formats: addressFormats,
      defaultFormat: 'US',
    })
    myAddressBusiness
      .setCompanyName("Prime Minister's Office")
      .setAddress1('10 Downing Street')
      .setCity('London')
      .setPostalCode('SW1A 2AA')
      .setCountry('United Kingdom')
      .setFormat({
        country: 'GB',
        type: 'personal',
      })

    const outputBefore = myAddressBusiness.toString()

    expect(outputBefore).toBe(
      "Prime Minister's Office\n10 Downing Street\nLONDON\nSW1A 2AA\nUNITED KINGDOM",
    )

    myAddressBusiness.addFormat(customFormatNew).setFormat({
      country: 'GB',
      type: 'personal',
    })

    expect(myAddressBusiness.toString()).not.toBe(outputBefore)

    myAddressBusiness.setGivenName('Oliver').setFamilyName('Bennett')

    expect(myAddressBusiness.toString()).toBe(customFormatOutputNew)
  })

  it('should merge new format types without overwriting existing ones', () => {
    const myAddress = new PostalAddress({
      formats: addressFormats,
      defaultFormat: 'US',
    })

    const defaultBefore = myAddress.getFormat({ country: 'RU' })
    expect(defaultBefore).not.toBeNull()

    myAddress.addFormat({
      country: 'RU',
      format: [
        ['givenName', 'familyName'],
        ['city', 'postalCode'],
      ],
      script: 'latin',
    })

    const defaultAfter = myAddress.getFormat({ country: 'RU' })
    expect(defaultAfter).toEqual(defaultBefore)

    const latin = myAddress.getFormat({
      country: 'RU',
      script: 'latin',
    })
    expect(latin).toEqual([
      ['givenName', 'familyName'],
      ['city', 'postalCode'],
    ])

    myAddress.addFormat({
      country: 'RU',
      format: [['companyName'], ['address1'], ['city', 'postalCode']],
      type: 'business',
    })

    expect(myAddress.getFormat({ country: 'RU' })).toEqual(defaultBefore)
    expect(myAddress.getFormat({ country: 'RU', script: 'latin' })).toEqual(
      latin,
    )
    expect(myAddress.getFormat({ country: 'RU', type: 'business' })).toEqual([
      ['companyName'],
      ['address1'],
      ['city', 'postalCode'],
    ])
  })
})

describe('Initial Value [empty]', () => {
  const myAddress = new PostalAddress({
    formats: addressFormats,
    defaultFormat: 'US',
  })

  it('should have an empty address (string)', () => {
    expect(myAddress.toString()).toBe('')
  })

  it('should have an empty address (array)', () => {
    expect(myAddress.toArray()).toEqual([])
  })

  it('should have an empty address (object)', () => {
    expect(myAddress.toObject()).toEqual(objectInitialState)
  })
})

describe('Initial Value [full non-empty]', () => {
  const presetState = {
    address1: '1100 Congress Ave',
    address2: 'Capitol Extension',
    addressNum: '',
    careOf: '',
    city: 'Austin',
    companyName: 'Lone Star Survey Co.',
    country: 'United States',
    countryAlpha2: 'US',
    dependentLocality: '',
    do: '',
    dong: '1100 Congress Ave',
    firstFamilyName: '',
    givenName: 'Michael',
    gu: '',
    honorificPrefix: '',
    honorificSuffix: '',
    jobTitle: '',
    familyName: 'Carter',
    postalCode: '78701',
    prefecture: '',
    province: '',
    region: '',
    republic: '',
    secondFamilyName: 'Carter',
    additionalName: '',
    si: 'Austin',
    state: 'TX',
    title: '',
  }
  const myAddress = new PostalAddress({
    formats: addressFormats,
    defaultFormat: 'US',
  }).fromObject(presetState)

  it('should have a non-empty address (string)', () => {
    expect(myAddress.toString()).toBe(`\
Michael Carter
Lone Star Survey Co.
1100 Congress Ave
Capitol Extension
AUSTIN, TX 78701
UNITED STATES\
`)
  })

  it('should have a non-empty address (array)', () => {
    expect(myAddress.toArray()).toEqual([
      ['Michael', 'Carter'],
      ['Lone Star Survey Co.'],
      ['1100 Congress Ave'],
      ['Capitol Extension'],
      ['AUSTIN, TX', '78701'],
      ['UNITED STATES'],
    ])
  })

  it('should have a non-empty address (object)', () => {
    expect(myAddress.toObject()).toEqual(presetState)
  })
})

describe('Initial Value [partial non-empty]', () => {
  const presetState = {
    address1: '1100 Congress Ave',
    address2: 'Capitol Extension',
    city: 'Austin',
    companyName: 'Lone Star Survey Co.',
    country: 'United States',
    countryAlpha2: 'US',
    dong: '1100 Congress Ave',
    givenName: 'Michael',
    familyName: 'Carter',
    postalCode: '78701',
    secondFamilyName: 'Carter',
    si: 'Austin',
    state: 'TX',
  }
  const myAddress = new PostalAddress({
    formats: addressFormats,
    defaultFormat: 'US',
  }).fromObject(presetState)

  it('should have a non-empty address (string)', () => {
    expect(myAddress.toString()).toBe(`\
Michael Carter
Lone Star Survey Co.
1100 Congress Ave
Capitol Extension
AUSTIN, TX 78701
UNITED STATES\
`)
  })

  it('should have a non-empty address (array)', () => {
    expect(myAddress.toArray()).toEqual([
      ['Michael', 'Carter'],
      ['Lone Star Survey Co.'],
      ['1100 Congress Ave'],
      ['Capitol Extension'],
      ['AUSTIN, TX', '78701'],
      ['UNITED STATES'],
    ])
  })

  it('should have a non-empty address (object)', () => {
    expect(myAddress.toObject()).toEqual({
      ...objectInitialState,
      ...presetState,
    })
  })
})

describe('Korean Address Format', () => {
  it('should output a valid formatted postal address (KR) with Korean-specific fields', () => {
    const myAddress = new PostalAddress({
      formats: addressFormats,
      defaultFormat: 'US',
    })
    myAddress
      .setFamilyName('김')
      .setGivenName('민준')
      .setCompanyName('서울특별시청')
      .setDo('서울특별시')
      .setGu('중구')
      .setDong('세종대로')
      .setAddressNum('110')
      .setPostalCode('04524')
      .setCountry('대한민국')
      .setFormat({ country: 'KR' })

    expect(myAddress.toArray()).toEqual([
      ['서울특별시', '중구', '세종대로', '110'],
      ['서울특별시청'],
      ['김', '민준'],
      ['04524'],
      ['대한민국'],
    ])
  })

  it('should output a valid formatted postal address (KR) with generic fields filled into related attributes', () => {
    const myAddress = new PostalAddress({
      formats: addressFormats,
      defaultFormat: 'US',
    })
    myAddress
      .setFamilyName('김')
      .setGivenName('민준')
      .setProvince('경기도')
      .setCity('파주시')
      .setAddress1('시청로 50')
      .setPostalCode('10932')
      .setCountry('대한민국')
      .setFormat({ country: 'KR' })

    const output = myAddress.toArray()

    expect(output).toEqual([
      ['경기도', '파주시', '시청로 50'],
      ['김', '민준'],
      ['10932'],
      ['대한민국'],
    ])
  })

  it('should output the Latin-script order for KR (latin)', () => {
    const myAddress = new PostalAddress({
      formats: addressFormats,
      defaultFormat: 'US',
    })
    myAddress
      .setFamilyName('Kim')
      .setGivenName('Minjun')
      .setDo('Seoul')
      .setGu('Jung-gu')
      .setDong('Sejong-daero')
      .setAddressNum('110')
      .setPostalCode('04524')
      .setCountry('South Korea')
      .setFormat({ country: 'KR', script: 'latin' })

    expect(myAddress.toArray()).toEqual([
      ['Kim, Minjun'],
      ['110, Sejong-daero, Jung-gu'],
      ['SEOUL', '04524'],
      ['SOUTH KOREA'],
    ])
  })

  it("should follow Korea Post's layout (KR)", () => {
    const myAddress = new PostalAddress({
      formats: addressFormats,
      defaultFormat: 'KR',
    })
    myAddress
      .setDo('전라남도')
      .setSi('나주시')
      .setDong('정보화길')
      .setAddressNum('1')
      .setAddress2('(빛가람동)')
      .setCompanyName('우정정보관리원')
      .setJobTitle('연구원')
      .setFamilyName('임')
      .setGivenName('꺽정')
      .setPostalCode('58217')

    expect(myAddress.toArray()).toEqual([
      ['전라남도', '나주시', '정보화길', '1'],
      ['(빛가람동)'],
      ['우정정보관리원'],
      ['연구원', '임', '꺽정'],
      ['58217'],
    ])
  })

  it("should follow Korea Post's Latin layout (KR, latin)", () => {
    const myAddress = new PostalAddress({
      formats: addressFormats,
      defaultFormat: 'KR',
    })
    myAddress
      .setHonorificPrefix('Mr.')
      .setFamilyName('Hong')
      .setGivenName('Gil Dong')
      .setAddress2('101-dong 103-ho')
      .setAddressNum('2275-12')
      .setDong('Dalgubeol-daero')
      .setGu('Suseong-gu')
      .setDo('Daegu')
      .setPostalCode('42007')
      .setCountry('Rep. of Korea')
      .setFormat({ script: 'latin' })

    expect(myAddress.toString()).toBe(
      'Mr. Hong, Gil Dong\n101-dong 103-ho\n2275-12, Dalgubeol-daero, Suseong-gu\nDAEGU 42007\nREP. OF KOREA',
    )
  })

  it('should print the city on the road line and the province with the postcode (KR, latin)', () => {
    const myAddress = new PostalAddress({
      formats: addressFormats,
      defaultFormat: 'KR',
    })
    myAddress
      .setAddressNum('50')
      .setDong('Sicheong-ro')
      .setSi('Paju-si')
      .setDo('Gyeonggi-do')
      .setPostalCode('10932')
      .setFormat({ script: 'latin' })

    expect(myAddress.toArray()).toEqual([
      ['50, Sicheong-ro, Paju-si'],
      ['GYEONGGI-DO', '10932'],
    ])
  })

  it("should print a county and a town in the decree's order (KR)", () => {
    const myAddress = new PostalAddress({
      formats: addressFormats,
      defaultFormat: 'KR',
    })
    myAddress
      .setDo('경상남도')
      .setSi('창녕군')
      .setGu('창녕읍')
      .setDong('종로')
      .setAddressNum('6')
      .setPostalCode('50329')

    expect(myAddress.toArray()).toEqual([
      ['경상남도', '창녕군', '창녕읍', '종로', '6'],
      ['50329'],
    ])

    myAddress
      .setDo('Gyeongsangnam-do')
      .setSi('Changnyeong-gun')
      .setGu('Changnyeong-eup')
      .setDong('Jong-ro')
      .setFormat({ script: 'latin' })

    expect(myAddress.toArray()).toEqual([
      ['6, Jong-ro, Changnyeong-eup, Changnyeong-gun'],
      ['GYEONGSANGNAM-DO', '50329'],
    ])
  })

  it('should print the North Korean local order (KP)', () => {
    const myAddress = new PostalAddress({
      formats: addressFormats,
      defaultFormat: 'KP',
    })
    myAddress
      .setFamilyName('리')
      .setGivenName('금희')
      .setDong('인민대학습당')
      .setGu('중구역')
      .setSi('평양시')
      .setCountry('조선민주주의인민공화국')

    expect(myAddress.toArray()).toEqual([
      ['조선민주주의인민공화국'],
      ['평양시'],
      ['중구역'],
      ['인민대학습당'],
      ['리', '금희'],
    ])
  })

  it('should output the Latin-script order for KP (latin)', () => {
    const myAddress = new PostalAddress({
      formats: addressFormats,
      defaultFormat: 'US',
    })
    myAddress
      .setFamilyName('Ri')
      .setGivenName('Kum-hui')
      .setDong("Grand People's Study House")
      .setGu('Chung-guyok')
      .setSi('Pyongyang')
      .setCountry('North Korea')
      .setFormat({ country: 'KP', script: 'latin' })

    expect(myAddress.toArray()).toEqual([
      ['Ri', 'Kum-hui'],
      ["Grand People's Study House"],
      ['Chung-guyok'],
      ['Pyongyang'],
      ['NORTH KOREA'],
    ])
  })

  it('should print address2, and the province and postal code on 1 line (KP, latin)', () => {
    const myAddress = new PostalAddress({
      formats: addressFormats,
      defaultFormat: 'KP',
    })
    myAddress
      .setFormat({ country: 'KP', script: 'latin' })
      .setFamilyName('Kim')
      .setGivenName('Chol')
      .setAddressNum('12')
      .setDong('Sungri Street')
      .setAddress2('Room 3')
      .setGu('Central District')
      .setSi('Pyongyang')
      .setDo('Pyongyang')
      .setPostalCode('00000')

    expect(myAddress.toString()).toBe(
      'Kim Chol\n12, Sungri Street\nRoom 3\nCentral District\nPyongyang\nPyongyang, 00000',
    )

    myAddress.setPostalCode('')

    expect(myAddress.toArray().at(-1)).toEqual(['Pyongyang'])
  })
})

const chinese = (country: string) =>
  create()
    .setFormat({ country, script: 'local' })
    .setFamilyName('陳')
    .setGivenName('大文')
    .setCompanyName('中華郵政')

describe('Local script', () => {
  it('should print the postal code first and the county and district on 1 line (TW)', () => {
    expect(
      chinese('TW')
        .setPostalCode('100')
        .setRegion('臺北市')
        .setCity('中正區')
        .setAddress1('忠孝東路一段1號')
        .setAddress2('5樓')
        .setCountry('臺灣')
        .toString(),
    ).toBe('臺灣\n100\n臺北市中正區\n忠孝東路一段1號 5樓\n中華郵政\n陳大文')
  })

  it('should print the area and district on separate lines (HK)', () => {
    expect(
      chinese('HK')
        .setRegion('香港島')
        .setCity('中西區')
        .setAddress1('干諾道中2號')
        .toString(),
    ).toBe('香港島\n中西區\n干諾道中2號\n中華郵政\n陳大文')
  })

  it('should print the address before the name (MO)', () => {
    expect(chinese('MO').setAddress1('議事亭前地').toString()).toBe(
      '議事亭前地\n中華郵政\n陳大文',
    )
  })

  it('should be the default order (CN)', () => {
    expect(create().getFormat({ country: 'CN', script: 'local' })).toEqual(
      create().getFormat({ country: 'CN' }),
    )
  })

  it.each(['MO', 'TW'])(
    'should print the local order by default (%s)',
    (country) => {
      expect(create().getFormat({ country })).toEqual(
        create().getFormat({ country, script: 'local' }),
      )
    },
  )

  it('should print the Latin order for an address in Latin script (TW)', () => {
    expect(
      create()
        .setFormat({ country: 'TW', script: 'latin' })
        .setGivenName('Ta-wen')
        .setFamilyName('Chen')
        .setAddress1('No. 55, Sec. 2, Jinshan S. Rd.')
        .setCity("Da'an Dist.")
        .setRegion('Taipei City')
        .setPostalCode('106')
        .setCountry('Taiwan')
        .toString(),
    ).toBe(
      "Ta-wen Chen\nNo. 55, Sec. 2, Jinshan S. Rd.\nDa'an Dist., Taipei City 106\nTAIWAN",
    )
  })

  it('should print the district above the country in the Latin order (MO)', () => {
    expect(
      create()
        .setFormat({ country: 'MO', script: 'latin' })
        .setHonorificPrefix('Sr.')
        .setGivenName('Manuel')
        .setFamilyName('Sousa')
        .setAddress1('P.O. Box 1000')
        .setAddress2('Estação Nova Taipa')
        .setCity('Taipa')
        .setCountry('Macao')
        .toString(),
    ).toBe('Sr. Manuel Sousa\nP.O. Box 1000\nEstação Nova Taipa\nTaipa\nMACAO')
  })

  it('should print the Latin order by default (HK)', () => {
    expect(create().getFormat({ country: 'HK' })).toEqual(
      create().getFormat({ country: 'HK', script: 'latin' }),
    )
  })
})

describe('fromObject', () => {
  it('should print the same as the setters (KR)', () => {
    const address = {
      province: '경기도',
      city: '성남시',
      address1: '판교역로',
      addressNum: '235',
      postalCode: '13494',
    }

    expect(create('KR').fromObject(address).toString()).toBe(
      create('KR')
        .setProvince(address.province)
        .setCity(address.city)
        .setAddress1(address.address1)
        .setAddressNum(address.addressNum)
        .setPostalCode(address.postalCode)
        .toString(),
    )
  })

  // Every setter named after an attribute, so a new fill shows here.
  const setters = Object.getOwnPropertyNames(PostalAddress.prototype)
    .filter((name) => name.startsWith('set'))
    .map((name) => [name, name[3].toLowerCase() + name.slice(4)])
    .filter(([, attribute]) => attribute in objectInitialState)

  // Reads every attribute, 1 per line, so the output shows every fill.
  const everyAttribute = (
    Object.keys(objectInitialState) as AddressParts[]
  ).map((attribute) => [attribute])

  it.each(setters)('should print what %s prints', (setter, attribute) => {
    const viaSetter = create('KR').addFormat({
      country: 'XX',
      format: everyAttribute,
    })
    ;(viaSetter as unknown as Record<string, (value: string) => unknown>)[
      setter
    ]('Portugal')

    expect(
      create('KR')
        .addFormat({ country: 'XX', format: everyAttribute })
        .fromObject({ [attribute]: 'Portugal' })
        .setFormat({ country: 'XX' })
        .toArray(),
    ).toEqual(viaSetter.setFormat({ country: 'XX' }).toArray())
  })

  it('should print familyName in place of the 2 surnames (ES)', () => {
    expect(
      new PostalAddress({ formats: addressFormats, defaultFormat: 'ES' })
        .fromObject({
          givenName: 'Ana',
          firstFamilyName: 'García',
          familyName: 'García López',
          city: 'Madrid',
        })
        .toArray(),
    ).toEqual([['Ana', 'García López'], ['MADRID']])
  })

  it('should keep a value the caller sets', () => {
    expect(
      create('KR')
        .fromObject({
          city: 'A',
          si: 'B',
          country: 'Portugal',
          countryAlpha2: 'BR',
        })
        .toObject(),
    ).toMatchObject({ city: 'A', si: 'B', countryAlpha2: 'BR' })
  })

  it('should store only the values it is given', () => {
    expect(
      create('KR')
        .fromObject({
          city: 'Porto',
          familyName: 'Carter',
          country: 'Portugal',
        })
        .toObject(),
    ).toMatchObject({
      si: '',
      firstFamilyName: '',
      secondFamilyName: '',
      countryAlpha2: '',
    })
  })

  it('should give back the same object', () => {
    const object = create('KR')
      .setCity('Porto')
      .setAddress1('Rua de Santa Catarina')
      .setCountry('Portugal')
      .toObject()

    expect(create('KR').fromObject(object).toObject()).toEqual(object)
  })
})

describe('Care Of', () => {
  it('should include care-of line when set', () => {
    const myAddress = new PostalAddress({
      formats: addressFormats,
      defaultFormat: 'US',
    })
    myAddress
      .setGivenName('Michael')
      .setFamilyName('Carter')
      .setCareOf('c/o Sarah Mitchell')
      .setAddress1('1100 Congress Ave')
      .setCity('Austin')
      .setState('TX')
      .setPostalCode('78701')
      .setFormat({ country: 'US' })

    expect(myAddress.toArray()).toEqual([
      ['Michael', 'Carter'],
      ['c/o Sarah Mitchell'],
      ['1100 Congress Ave'],
      ['AUSTIN, TX', '78701'],
    ])
  })

  it('should omit care-of line when empty', () => {
    const myAddress = new PostalAddress({
      formats: addressFormats,
      defaultFormat: 'US',
    })
    myAddress
      .setGivenName('Michael')
      .setFamilyName('Carter')
      .setAddress1('1100 Congress Ave')
      .setCity('Austin')
      .setState('TX')
      .setPostalCode('78701')
      .setFormat({ country: 'US' })

    const output = myAddress.toArray()
    const hasCareOf = output.some((line) => line.includes('c/o'))
    expect(hasCareOf).toBe(false)
  })
})

describe('Honorific Suffix', () => {
  it.each([
    ['JP', ['郵政', '太郎', '様', ''], ['郵政', '太郎', '様']],
    ['CN', ['李', '志敏', '先生', '收'], ['李志敏', '先生', '收']],
    ['KR', ['홍', '길동', '귀하', ''], ['홍', '길동', '귀하']],
  ])(
    'should print the honorifics after the name in the local order (%s)',
    (country, [familyName, givenName, prefix, suffix], expected) => {
      const myAddress = new PostalAddress({
        formats: addressFormats,
        defaultFormat: country,
      })
      myAddress
        .setFamilyName(familyName)
        .setGivenName(givenName)
        .setHonorificPrefix(prefix)
        .setHonorificSuffix(suffix)

      expect(myAddress.toArray()).toEqual([expected])
    },
  )

  it('should place suffix after familyName in US format', () => {
    const myAddress = new PostalAddress({
      formats: addressFormats,
      defaultFormat: 'US',
    })
    myAddress
      .setGivenName('Michael')
      .setFamilyName('Carter')
      .setHonorificSuffix('Jr.')
      .setAddress1('1100 Congress Ave')
      .setCity('Austin')
      .setState('TX')
      .setPostalCode('78701')

    expect(myAddress.toArray()).toEqual([
      ['Michael', 'Carter', 'Jr.'],
      ['1100 Congress Ave'],
      ['AUSTIN, TX', '78701'],
    ])
  })

  it('should place suffix before familyName in Hungarian format', () => {
    const myAddress = new PostalAddress({
      formats: addressFormats,
      defaultFormat: 'US',
    })
    myAddress
      .setHonorificSuffix('ifj.')
      .setFamilyName('Nagy')
      .setGivenName('Bence')
      .setAddress1('Kossuth Lajos tér 1-3.')
      .setCity('Budapest')
      .setPostalCode('1055')
      .setFormat({ country: 'HU' })

    expect(myAddress.toArray()).toEqual([
      ['ifj.', 'Nagy', 'Bence'],
      ['BUDAPEST'],
      ['Kossuth Lajos tér 1-3.'],
      ['1055'],
    ])
  })

  it('should place suffix after secondFamilyName in Argentine format', () => {
    const myAddress = new PostalAddress({
      formats: addressFormats,
      defaultFormat: 'US',
    })
    myAddress
      .setGivenName('Joaquín')
      .setFirstFamilyName('Gómez')
      .setSecondFamilyName('Ruiz')
      .setHonorificSuffix('h.')
      .setAddress1('Balcarce 50')
      .setCity('Ciudad Autónoma de Buenos Aires')
      .setPostalCode('C1064AAB')
      .setFormat({ country: 'AR' })

    expect(myAddress.toArray()).toEqual([
      ['Joaquín', 'Gómez', 'Ruiz', 'h.'],
      ['Balcarce 50'],
      ['C1064AAB', 'CIUDAD AUTÓNOMA DE BUENOS AIRES'],
    ])
  })

  it.each([
    [
      'BO',
      ['María', 'Rojas', 'Pérez'],
      ['Plaza Murillo', ''],
      ['La Paz', '', ''],
      [['María', 'Rojas', 'Pérez'], ['Plaza Murillo'], ['LA PAZ']],
    ],
    [
      'CL',
      ['María', 'Rojas', 'Pérez'],
      ['Moneda 1152', ''],
      ['Santiago', 'Región Metropolitana', '8340648'],
      [
        ['María', 'Rojas', 'Pérez'],
        ['Moneda 1152'],
        ['8340648', 'SANTIAGO'],
        ['REGIÓN METROPOLITANA'],
      ],
    ],
    [
      'EC',
      ['María', 'Rojas', 'Pérez'],
      ['García Moreno y Pasaje Chile', ''],
      ['Quito', 'Pichincha', '170401'],
      [
        ['María', 'Rojas', 'Pérez'],
        ['García Moreno y Pasaje Chile'],
        ['170401', 'QUITO'],
        ['Pichincha'],
      ],
    ],
    [
      'PY',
      ['María', 'Rojas', 'Pérez'],
      [
        'Estrella Nº 340, casi Yegros',
        'Edif. España, Bloque A, Piso 3, Dpto. 10',
      ],
      ['Asunción', '', '001218'],
      [
        ['María', 'Rojas', 'Pérez'],
        ['Estrella Nº 340, casi Yegros'],
        ['Edif. España, Bloque A, Piso 3, Dpto. 10'],
        ['001218', 'ASUNCIÓN'],
      ],
    ],
  ])(
    'should print the name on 1 line for %s',
    (
      country,
      [givenName, firstFamilyName, secondFamilyName],
      [address1, address2],
      [city, state, postalCode],
      expected,
    ) => {
      const myAddress = new PostalAddress({
        formats: addressFormats,
        defaultFormat: 'US',
      })
      myAddress
        .setGivenName(givenName)
        .setFirstFamilyName(firstFamilyName)
        .setSecondFamilyName(secondFamilyName)
        .setAddress1(address1)
        .setAddress2(address2)
        .setCity(city)
        .setPostalCode(postalCode)
        .setState(state)
        .setFormat({ country })

      expect(myAddress.toArray()).toEqual(expected)
    },
  )

  it.each([
    ['CO', 'Carrera 8 # 7-26', 'Bogotá', '', '111711', [['BOGOTÁ, 111711']]],
    [
      'PE',
      'Av. Larco 1301, Miraflores',
      'Lima',
      'Lima',
      '15074',
      [['LIMA', '15074'], ['Lima']],
    ],
    [
      'UY',
      'Avenida de las Leyes esq. Avenida Agraciada',
      'Montevideo',
      'Montevideo',
      '11800',
      [['11800', 'MONTEVIDEO']],
    ],
    [
      'VE',
      'Av. Fuerzas Armadas, Torre San José, Piso 5, Apartamento 20',
      'Caracas',
      'Distrito Capital',
      '1010',
      [['CARACAS'], ['DISTRITO CAPITAL'], ['1010']],
    ],
  ])(
    'should place the locality lines for %s',
    (country, address1, city, state, postalCode, localityLines) => {
      const myAddress = new PostalAddress({
        formats: addressFormats,
        defaultFormat: 'US',
      })
      myAddress
        .setGivenName('María')
        .setFirstFamilyName('Rojas')
        .setSecondFamilyName('Pérez')
        .setAddress1(address1)
        .setCity(city)
        .setState(state)
        .setPostalCode(postalCode)
        .setFormat({ country })

      expect(myAddress.toArray()).toEqual([
        ['María', 'Rojas', 'Pérez'],
        [address1],
        ...localityLines,
      ])
    },
  )
})

const addressInCity = (
  country: string,
  city: string,
  state: string,
  postalCode: string,
) =>
  new PostalAddress({ formats: addressFormats, defaultFormat: 'US' })
    .setCity(city)
    .setState(state)
    .setPostalCode(postalCode)
    .setFormat({ country })

describe('Region Same As City', () => {
  it.each([
    [
      'UY',
      'Punta del Este',
      'Maldonado',
      '20100',
      [['20100', 'PUNTA DEL ESTE, MALDONADO']],
    ],
    ['UY', 'Canelones', 'Canelones', '90000', [['90000', 'CANELONES']]],
    ['UY', 'Paysandu', 'Paysandú', '60000', [['60000', 'PAYSANDU']]],
    ['RO', 'Constanta', 'Constanța', '900001', [['900001', 'CONSTANTA']]],
    ['RO', 'Brașov', 'Brașov', '500030', [['500030', 'BRAȘOV']]],
    [
      'RO',
      'București',
      'Sector 1',
      '010086',
      [['010086', 'BUCUREȘTI'], ['Sector 1']],
    ],
  ])(
    'should print the region only when it differs from the city in %s (%s, %s)',
    (country, city, state, postalCode, expected) => {
      expect(addressInCity(country, city, state, postalCode).toArray()).toEqual(
        expected,
      )
    },
  )

  it('should treat a county with a cedilla as the same as the city in RO', () => {
    expect(addressInCity('RO', 'Brașov', 'Braşov', '500030').toArray()).toEqual(
      [['500030', 'BRAȘOV']],
    )
  })

  it('should print the region without transforms', () => {
    expect(
      addressInCity('UY', 'Montevideo', 'Montevideo', '11800')
        .setFormat({ country: 'UY', useTransforms: false })
        .toArray(),
    ).toEqual([['11800', 'Montevideo, Montevideo']])
  })
})

const addressInBuenosAires = (country: string, postalCode: string) =>
  new PostalAddress({ formats: addressFormats, defaultFormat: 'US' })
    .setCity('Buenos Aires')
    .setState('Ciudad Autónoma de Buenos Aires')
    .setPostalCode(postalCode)
    .setFormat({ country })

describe('Province With A Full CPA', () => {
  it.each([
    ['AR', 'C1064AAB', [['C1064AAB', 'BUENOS AIRES']]],
    ['AR', 'C1064 AAB', [['C1064 AAB', 'BUENOS AIRES']]],
    [
      'AR',
      '1064',
      [['1064', 'BUENOS AIRES'], ['Ciudad Autónoma de Buenos Aires']],
    ],
    [
      'CL',
      'C1064AAB',
      [['C1064AAB', 'BUENOS AIRES'], ['CIUDAD AUTÓNOMA DE BUENOS AIRES']],
    ],
  ])(
    'should print the province only when needed in %s with %s',
    (country, postalCode, expected) => {
      expect(addressInBuenosAires(country, postalCode).toArray()).toEqual(
        expected,
      )
    },
  )

  it('should print the province without transforms', () => {
    expect(
      addressInBuenosAires('AR', 'C1064AAB')
        .setFormat({ country: 'AR', useTransforms: false })
        .toArray(),
    ).toEqual([
      ['C1064AAB', 'Buenos Aires'],
      ['Ciudad Autónoma de Buenos Aires'],
    ])
  })
})

describe('Upper Case', () => {
  it.each([
    ['US', 'austin', 'tx', '78701', [['AUSTIN, TX', '78701']]],
    ['AU', 'canberra', 'act', '2600', [['CANBERRA', 'ACT', '2600']]],
    ['CA', 'ottawa', 'on', 'k1a 0a6', [['OTTAWA', 'ON  K1A 0A6']]],
    [
      'MY',
      'kuala lumpur',
      'wilayah persekutuan kuala lumpur',
      '50680',
      [['50680', 'KUALA LUMPUR'], ['WILAYAH PERSEKUTUAN KUALA LUMPUR']],
    ],
    ['NG', 'abuja', 'fct', '', [['ABUJA'], ['FCT']]],
    [
      'AR',
      'buenos aires',
      'ciudad autónoma de buenos aires',
      '1064',
      [['1064', 'BUENOS AIRES'], ['ciudad autónoma de buenos aires']],
    ],
  ] as const)(
    'should print the parts Google asks for in capitals for %s',
    (country, city, state, postalCode, expected) => {
      const myAddress = new PostalAddress({
        formats: addressFormats,
        defaultFormat: 'US',
      })
      myAddress
        .setCity(city)
        .setState(state)
        .setProvince(state)
        .setPostalCode(postalCode)
        .setFormat({ country })

      expect(myAddress.toArray()).toEqual(expected)
    },
  )
})

describe('Comma Separators', () => {
  it.each([
    ['US', 'local', 'Austin', '78701', 'AUSTIN 78701'],
    ['BB', 'local', 'Bridgetown', 'BB11000', 'Bridgetown BB11000'],
    ['SO', 'local', 'Mogadishu', '09010', 'MOGADISHU 09010'],
    ['TW', 'latin', 'Taipei City', '100', 'Taipei City 100'],
  ] as const)(
    'should print no comma before the postal code when the state is empty in %s',
    (country, script, city, postalCode, expected) => {
      expect(
        create()
          .setCity(city)
          .setPostalCode(postalCode)
          .setFormat({ country, script })
          .toString(),
      ).toBe(expected)
    },
  )

  it('should keep the commas when transforms are off', () => {
    expect(
      create()
        .setCity('Austin')
        .setState('TX')
        .setPostalCode('78701')
        .setFormat({ useTransforms: false })
        .toArray(),
    ).toEqual([['Austin, TX', '78701']])
  })

  it('should print no comma after the family name when the given name is empty (KR, latin)', () => {
    expect(
      create('KR')
        .setFamilyName('Hong')
        .setAdditionalName('Min')
        .setFormat({ script: 'latin' })
        .toString(),
    ).toBe('Hong Min')
  })
})

const caAddress = () =>
  new PostalAddress({ formats: addressFormats, defaultFormat: 'US' })
    .setCity('Ottawa')
    .setState('ON')
    .setPostalCode('K1A 0A6')
    .setFormat({ country: 'CA' })

describe('Administrative Area', () => {
  it('should print a value set as state in a format that reads province', () => {
    expect(caAddress().toArray()).toEqual([['OTTAWA', 'ON  K1A 0A6']])
  })

  it('should print 2 spaces between the province and the postal code', () => {
    expect(caAddress().toString()).toBe('OTTAWA ON  K1A 0A6')
  })

  it('should not copy the value into the address object', () => {
    expect(caAddress().toObject().province).toBe('')
  })

  it('should print the value the format reads when it is set', () => {
    expect(caAddress().setState('Ontario').setProvince('ON').toArray()).toEqual(
      [['OTTAWA', 'ON  K1A 0A6']],
    )
  })

  it('should not fall back in a format that reads several of them', () => {
    const myAddress = new PostalAddress({
      formats: addressFormats,
      defaultFormat: 'US',
    })
      .setCity('Красногорск')
      .setRegion('Московская обл.')
      .setFormat({ country: 'RU' })

    expect(myAddress.toArray()).toEqual([['КРАСНОГОРСК'], ['Московская обл.']])
  })
})

describe('getFormat', () => {
  it('should return the format that toArray() uses when no country is given', () => {
    const myAddress = new PostalAddress({
      formats: addressFormats,
      defaultFormat: 'US',
    }).setFormat({ country: 'NO', type: 'business' })

    expect(myAddress.getFormat()).toEqual(
      myAddress.getFormat({ country: 'NO', type: 'business' }),
    )
    expect(myAddress.getFormat()).not.toEqual(
      myAddress.getFormat({ country: 'NO', type: 'personal' }),
    )
  })

  it("should return the format of the address's country when setFormat() gave none", () => {
    const myAddress = new PostalAddress({
      formats: addressFormats,
      defaultFormat: 'US',
    }).setCountry('Portugal')

    expect(myAddress.getFormat()).toEqual(
      myAddress.getFormat({ country: 'PT' }),
    )
  })

  it('should accept a lowercase country code', () => {
    const myAddress = new PostalAddress({
      formats: addressFormats,
      defaultFormat: 'US',
    })

    expect(myAddress.getFormat({ country: 'kr' })).toEqual(
      myAddress.getFormat({ country: 'KR' }),
    )
  })

  it('should return the format array for a known country', () => {
    const myAddress = new PostalAddress({
      formats: addressFormats,
      defaultFormat: 'US',
    })
    const format = myAddress.getFormat({ country: 'KR' })

    expect(format).toEqual([
      ['do', 'si', 'gu', 'dong', 'addressNum'],
      ['address2'],
      ['companyName'],
      ['careOf'],
      [
        'jobTitle',
        'familyName',
        'givenName',
        'additionalName',
        'honorificPrefix',
        'honorificSuffix',
      ],
      ['postalCode'],
      [{ attribute: 'country', transforms: [expect.any(Function)] }],
    ])
  })

  it('should return the format for a specific type', () => {
    const myAddress = new PostalAddress({
      formats: addressFormats,
      defaultFormat: 'US',
    })
    const format = myAddress.getFormat({
      country: 'US',
      type: 'business',
    })

    expect(format).not.toBeNull()
    expect(Array.isArray(format)).toBe(true)
  })

  it('should fall back to default type when requested type does not exist', () => {
    const myAddress = new PostalAddress({
      formats: addressFormats,
      defaultFormat: 'US',
    })
    const defaultFormat = myAddress.getFormat({ country: 'KR' })
    const nonExistentType = myAddress.getFormat({
      country: 'KR',
      type: 'business',
    })

    expect(nonExistentType).toEqual(defaultFormat)
  })

  it('should return null for unknown countries', () => {
    const myAddress = new PostalAddress({
      formats: addressFormats,
      defaultFormat: 'US',
    })
    const unknownFormat = myAddress.getFormat({ country: 'ZZ' })

    expect(unknownFormat).toBeNull()
  })

  it('should return a copy that a change cannot leak into any instance', () => {
    const changed = create('DE').getFormat({ country: 'DE' })

    changed?.push(['jobTitle'])
    changed?.flat().forEach((part) => {
      if (typeof part === 'object') {
        part.transforms?.push(() => 'changed')
      }
    })

    const myAddress = create('DE')
      .setCity('Berlin')
      .setCountry('Deutschland')
      .setJobTitle('Ingenieur')

    expect(myAddress.getFormat({ country: 'DE' })).toEqual([
      [
        'honorificPrefix',
        'title',
        'givenName',
        'additionalName',
        'familyName',
        'honorificSuffix',
      ],
      ['companyName'],
      ['careOf'],
      ['address1'],
      ['address2'],
      ['postalCode', 'city'],
      [{ attribute: 'country', transforms: [expect.any(Function)] }],
    ])
    expect(myAddress.toArray()).toEqual([['Berlin'], ['DEUTSCHLAND']])
  })

  it('should keep a format added via addFormat apart from the caller array', () => {
    const myAddress = new PostalAddress({
      formats: addressFormats,
      defaultFormat: 'US',
    })
    const customFormat: AddressFormatPart[][] = [
      ['city'],
      [{ attribute: 'country', transforms: [(value) => value.toUpperCase()] }],
    ]

    myAddress
      .addFormat({ country: 'XX', format: customFormat })
      .setFormat({ country: 'XX' })
      .setCity('Berlin')
      .setCountry('Deutschland')
      .setJobTitle('Ingenieur')
    customFormat.push(['jobTitle'])
    customFormat.flat().forEach((part) => {
      if (typeof part === 'object') {
        part.transforms?.push(() => 'changed')
      }
    })

    expect(myAddress.toArray()).toEqual([['Berlin'], ['DEUTSCHLAND']])
  })

  it('should include custom formats added via addFormat', () => {
    const myAddress = new PostalAddress({
      formats: addressFormats,
      defaultFormat: 'US',
    })
    const customFormat: AddressFormatPart[][] = [
      ['familyName', 'givenName'],
      ['city', 'postalCode'],
    ]
    myAddress.addFormat({
      country: 'XX',
      format: customFormat,
      type: 'business',
    })

    const format = myAddress.getFormat({
      country: 'XX',
      type: 'business',
    })

    expect(format).toEqual(customFormat)
  })
})

describe('Setters', () => {
  it('should trim the value', () => {
    expect(create().setCity('  Austin ').toObject().city).toBe('Austin')
  })

  it('should print nothing for a value of only spaces', () => {
    expect(create().setCity('   ').setPostalCode('78701').toArray()).toEqual([
      ['78701'],
    ])
  })

  it('should print 1 comma for a value that ends with a comma and a space', () => {
    expect(
      create()
        .setCity('Austin, ')
        .setState('TX')
        .setPostalCode('78701')
        .toString(),
    ).toBe('AUSTIN, TX 78701')
  })

  const setters = [
    ['setAddress', 'address1'],
    ['setAdditionalName', 'additionalName'],
    ['setHonorificPrefix', 'honorificPrefix'],
    ['setJobTitle', 'jobTitle'],
    ['setPrefecture', 'prefecture'],
    ['setRegion', 'region'],
    ['setRepublic', 'republic'],
    ['setTitle', 'title'],
  ] as const

  it.each(setters)('should set the value with %s', (setter, property) => {
    const myAddress = new PostalAddress({
      formats: addressFormats,
      defaultFormat: 'US',
    })

    myAddress[setter]('value')

    expect(myAddress.toObject()[property]).toBe('value')
  })
})

const createWithRelated = (related: AddressFormatPart) =>
  new PostalAddress({ formats: addressFormats, defaultFormat: 'US' })
    .addFormat({ country: 'XX', format: [[related]] })
    .setFormat({ country: 'XX' })

describe('Related attributes', () => {
  const setters = [
    ['setAddress1', 'address1', 'dong'],
    ['setCity', 'city', 'si'],
    ['setDependentLocality', 'dependentLocality', 'gu'],
    ['setDo', 'do', 'province'],
    ['setDong', 'dong', 'address1'],
    ['setFamilyName', 'familyName', 'firstFamilyName'],
    ['setFirstFamilyName', 'firstFamilyName', 'familyName'],
    ['setGu', 'gu', 'dependentLocality'],
    ['setProvince', 'province', 'do'],
    ['setSecondFamilyName', 'secondFamilyName', 'familyName'],
    ['setSi', 'si', 'city'],
  ] as const

  it.each(setters)(
    'should print the value of %s (%s) where a format reads %s',
    (setter, property, related) => {
      const myAddress = createWithRelated(related)[setter]('value')

      expect(myAddress.toArray()).toEqual([['value']])
      expect(myAddress.toObject()[property]).toBe('value')
      expect(myAddress.toObject()[related]).toBe('')
    },
  )

  it('should print the value set over the related one', () => {
    expect(
      createWithRelated('si').setCity('Seoul').setSi('서울').toArray(),
    ).toEqual([['서울']])
  })

  it('should fill an attribute that was set to an empty string', () => {
    expect(
      createWithRelated('si').setCity('Seoul').setSi('').toArray(),
    ).toEqual([['Seoul']])
  })
})

const lisbon = () =>
  create()
    .setGivenName('Ana')
    .setAddress1('Avenida da Liberdade 10')
    .setPostalCode('1250-142')
    .setCity('Lisboa')

describe('Country', () => {
  it.each([
    ['Türkiye', 'TR'],
    ['Turkey', 'TR'],
    ['Eswatini', 'SZ'],
    ['North Macedonia', 'MK'],
    ['Korea, Republic of', 'KR'],
    ['South Korea', 'KR'],
    ['United States', 'US'],
    ['Côte d’Ivoire', 'CI'],
    ["Côte d'Ivoire", 'CI'],
    ['Kosovo', 'XK'],
    ['PORTUGAL', 'PT'],
    ['TÜRKİYE', 'TR'],
    ['Côte d’Ivoire'.normalize('NFD'), 'CI'],
    ['Cote d’Ivoire', 'CI'],
    ['Lao People’s Democratic Republic', 'LA'],
    [' Portugal ', 'PT'],
    ['Czech Republic', 'CZ'],
    ['Ivory Coast', 'CI'],
    ['East Timor', 'TL'],
    ['UK', 'GB'],
    ['Congo (DRC)', 'CD'],
    ['PT', 'PT'],
    ['pt', 'PT'],
  ])('should return the code of %j from getCountryCode()', (country, code) => {
    const myAddress = create().setCountry(country)

    expect(myAddress.getCountryCode()).toBe(code)
    expect(myAddress.toObject().countryAlpha2).toBe('')
  })

  it.each([null, undefined, 42])(
    'should ignore a country that is not a string (%s)',
    (country) => {
      const myAddress = create().setCountry(country as unknown as string)

      expect(myAddress.toObject().country).toBe('')
      expect(myAddress.getCountryCode()).toBeNull()
    },
  )

  it('should return null from getCountryCode() for an unknown country', () => {
    expect(create().setCountry('Atlantis').getCountryCode()).toBeNull()
  })

  it('should return a countryAlpha2 the caller set from getCountryCode()', () => {
    expect(
      create()
        .fromObject({ country: 'Portugal', countryAlpha2: 'br' })
        .getCountryCode(),
    ).toBe('BR')
  })

  it.each([
    ['UK', 'United Kingdom', 'GB'],
    ['PRT', 'Portugal', 'PT'],
    ['', 'Portugal', 'PT'],
  ])(
    'should return the code from countryAlpha2 %j and country %j as %s',
    (countryAlpha2, country, code) => {
      expect(
        create().fromObject({ country, countryAlpha2 }).getCountryCode(),
      ).toBe(code)
    },
  )

  it("should print the default format when the country's format lacks the type", () => {
    const myAddress = new PostalAddress({
      formats: { US: formats.US, XK: { business: { array: [['city']] } } },
      defaultFormat: 'US',
    })
      .setCountry('Kosovo')
      .setCity('Prishtina')

    expect(myAddress.getFormat()).toEqual(
      myAddress.getFormat({ country: 'US' }),
    )
  })

  it('should print a countryAlpha2 the caller set as it is', () => {
    expect(
      create()
        .addFormat({ country: 'XX', format: [['countryAlpha2']] })
        .setFormat({ country: 'XX' })
        .fromObject({ country: 'Portugal', countryAlpha2: 'br' })
        .toArray(),
    ).toEqual([['br']])
  })

  it('should print countryAlpha2 in a format that reads it', () => {
    expect(
      create()
        .addFormat({ country: 'XX', format: [['countryAlpha2']] })
        .setFormat({ country: 'XX' })
        .setCountry('Portugal')
        .toArray(),
    ).toEqual([['PT']])
  })

  const ptLines = [
    ['Ana'],
    ['Avenida da Liberdade 10'],
    ['1250-142', 'Lisboa'],
    ['PORTUGAL'],
  ]
  const usLines = [
    ['Ana'],
    ['Avenida da Liberdade 10'],
    ['LISBOA', '1250-142'],
    ['PORTUGAL'],
  ]

  it("should print the format of the address's country when setFormat() gave none", () => {
    expect(lisbon().setCountry('Portugal').toArray()).toEqual(ptLines)
  })

  it("should print the format given to setFormat() over the address's country", () => {
    expect(
      lisbon().setCountry('Portugal').setFormat({ country: 'US' }).toArray(),
    ).toEqual(usLines)
  })

  it('should print the default format for a country with no format', () => {
    expect(lisbon().setCountry('Atlantis').toArray()).toEqual([
      ...usLines.slice(0, 3),
      ['ATLANTIS'],
    ])
  })

  it('should take the format from a countryAlpha2 the caller set over the country name', () => {
    expect(
      create()
        .fromObject({ country: 'Portugal', countryAlpha2: 'US' })
        .getFormat(),
    ).toEqual(create().getFormat({ country: 'US' }))
  })

  it('should follow a country that changes', () => {
    const myAddress = create().setCountry('Portugal').setCountry('Narnia')

    expect(myAddress.getCountryCode()).toBeNull()
    expect(myAddress.getFormat()).toEqual(create().getFormat({ country: 'US' }))
  })

  it('should take the format of a country added with addFormat()', () => {
    expect(
      create()
        .addFormat({ country: 'XK', format: [['city']] })
        .setCountry('Kosovo')
        .setCity('Prishtina')
        .toArray(),
    ).toEqual([['Prishtina']])
  })
})

describe('Format without a matching type', () => {
  it('should output nothing when the country has only a business format and no type', () => {
    const myAddress = new PostalAddress({
      formats: addressFormats,
      defaultFormat: 'US',
    })
      .addFormat({ country: 'ZZ', format: [['city']], type: 'business' })
      .setCity('Porto')
      .setFormat({ country: 'ZZ' })

    expect(myAddress.toArray()).toEqual([])
    expect(myAddress.toString()).toBe('')
  })

  it('should print the latin format when the country has no local format', () => {
    const myAddress = new PostalAddress({
      formats: addressFormats,
      defaultFormat: 'US',
    })
      .addFormat({ country: 'ZZ', format: [['city']], script: 'latin' })
      .setCity('Porto')
      .setFormat({ country: 'ZZ', type: 'business' })

    expect(myAddress.toArray()).toEqual([['Porto']])
  })
})

describe('Format part checks', () => {
  it.each([
    [{ attribute: 'familyName', separator: 5 }],
    [{ attribute: 'city', transforms: 'capitalize' }],
  ])('should reject a part with a wrong option in addFormat: %o', (part) => {
    const myAddress = new PostalAddress({
      formats: addressFormats,
      defaultFormat: 'US',
    })

    expect(() =>
      myAddress.addFormat({
        country: 'ZZ',
        format: [['givenName', part]] as AddFormatArgs['format'],
      }),
    ).toThrow(
      new PostalAddressError(
        'Format is invalid: each part must be a string or an object with a string attribute, an optional string separator and an optional array of functions as transforms',
      ),
    )
  })
})

const createWithFormats = (value: unknown) =>
  new PostalAddress({
    formats: value as PostalAddressOptions['formats'],
    defaultFormat: 'ZZ',
  })

describe('Format checks in the constructor', () => {
  it('should reject a format part with a wrong option', () => {
    expect(() =>
      createWithFormats({
        ZZ: { local: { array: [[{ attribute: 'city', separator: 5 }]] } },
      }),
    ).toThrow(
      new PostalAddressError(
        'Format "local" of "ZZ" is invalid: each part must be a string or an object with a string attribute, an optional string separator and an optional array of functions as transforms',
      ),
    )
  })

  it('should reject an unknown attribute', () => {
    expect(() =>
      createWithFormats({ ZZ: { local: { array: [['town']] } } }),
    ).toThrow(
      new PostalAddressError('Format "local" of "ZZ" contains invalid tokens'),
    )
  })

  it.each([['latn'], [{ array: [['city']] }]])(
    'should reject a default that names no script: %o',
    (pointer) => {
      expect(() =>
        createWithFormats({
          ZZ: { default: pointer, local: { array: [['city']] } },
        }),
      ).toThrow(
        new PostalAddressError(
          'Format "default" of "ZZ" must be "local" or "latin"',
        ),
      )
    },
  )

  it.each([[{ local: {} }], [{ local: null }], [null]])(
    'should accept a country with no format array: %o',
    (country) => {
      expect(createWithFormats({ ZZ: country }).toArray()).toEqual([])
    },
  )

  it('should keep the format it checked when the caller changes it later', () => {
    const format = { array: [['city']] }
    const callerFormats = { ZZ: { local: format } }
    const before = createWithFormats(callerFormats)
      .setCity('Porto')
      .setPostalCode('4000-001')

    format.array[0].push('town')
    format.array.push(['postalCode'])

    expect(before.toArray()).toEqual([['Porto']])
    expect(
      createWithFormats(callerFormats)
        .setCity('Porto')
        .setPostalCode('4000-001')
        .toArray(),
    ).toEqual([['Porto']])
  })

  it('should check a format that replaces a checked one when it is used', () => {
    const callerFormats: Record<string, { local: { array: string[][] } }> = {
      ZZ: { local: { array: [['city']] } },
    }
    const myAddress = createWithFormats(callerFormats).setCity('Porto')

    callerFormats.ZZ.local = { array: [['town']] }

    expect(() => myAddress.toArray()).toThrow(
      new PostalAddressError('Format "local" of "ZZ" contains invalid tokens'),
    )
  })

  it('should use a country added to the formats after construction', () => {
    const callerFormats: Record<string, { local: { array: string[][] } }> = {
      ZZ: { local: { array: [['city']] } },
    }
    createWithFormats(callerFormats)

    callerFormats.YY = { local: { array: [['postalCode']] } }

    expect(
      new PostalAddress({
        formats: callerFormats as PostalAddressOptions['formats'],
        defaultFormat: 'YY',
      })
        .setPostalCode('4000-001')
        .toArray(),
    ).toEqual([['4000-001']])
  })

  it('should reject a default that names no script in a country added after construction', () => {
    const callerFormats: Record<string, Record<string, unknown>> = {
      ZZ: { local: { array: [['city']] } },
    }
    createWithFormats(callerFormats)

    callerFormats.YY = { default: { array: [['postalCode']] } }

    expect(() =>
      new PostalAddress({
        formats: callerFormats as PostalAddressOptions['formats'],
        defaultFormat: 'YY',
      }).toArray(),
    ).toThrow(
      new PostalAddressError(
        'Format "default" of "YY" must be "local" or "latin"',
      ),
    )
  })
})

describe('Script', () => {
  it('should print the local order for a country with no Latin-script format (US)', () => {
    expect(create().getFormat({ country: 'US', script: 'latin' })).toEqual(
      create().getFormat({ country: 'US' }),
    )
  })

  it('should keep the business layout in a country written in Latin script (NL)', () => {
    expect(
      create().getFormat({ country: 'NL', type: 'business', script: 'latin' }),
    ).toEqual(create().getFormat({ country: 'NL', type: 'business' }))
  })

  it('should print the Latin order over the business layout', () => {
    const myAddress = create()
      .addFormat({ country: 'ZZ', format: [['city']] })
      .addFormat({
        country: 'ZZ',
        format: [['city', 'postalCode']],
        type: 'business',
      })
      .addFormat({ country: 'ZZ', format: [['postalCode']], script: 'latin' })

    expect(
      myAddress.getFormat({ country: 'ZZ', type: 'business', script: 'latin' }),
    ).toEqual([['postalCode']])
    expect(
      myAddress.getFormat({ country: 'ZZ', type: 'business', script: 'local' }),
    ).toEqual([['city', 'postalCode']])
  })

  it('should use the script from setFormat()', () => {
    const myAddress = create()
      .setFormat({ country: 'JP', script: 'latin' })
      .setPrefecture('Tokyo')
      .setCity('Chuo-ku')

    expect(myAddress.getFormat()).toEqual(
      create().getFormat({ country: 'JP', script: 'latin' }),
    )
    expect(myAddress.setFormat({ script: 'local' }).getFormat()).toEqual(
      create().getFormat({ country: 'JP' }),
    )
  })

  it('should add a format to the entry that the default names (HK)', () => {
    const myAddress = create()
      .addFormat({ country: 'HK', format: [['city']] })
      .setCity('Wan Chai')
      .setFormat({ country: 'HK' })

    expect(myAddress.toArray()).toEqual([['Wan Chai']])
    expect(myAddress.getFormat({ script: 'local' })).not.toEqual([['city']])
  })

  it('should reject a business format in Latin script in addFormat', () => {
    expect(() =>
      create().addFormat({
        country: 'ZZ',
        format: [['city']],
        type: 'business',
        script: 'latin',
      }),
    ).toThrow(
      new PostalAddressError(
        'Format type "business" has no Latin-script variant',
      ),
    )
  })

  it.each([
    ['setFormat', (script: FormatScripts) => create().setFormat({ script })],
    [
      'addFormat',
      (script: FormatScripts) =>
        create().addFormat({ country: 'ZZ', format: [['city']], script }),
    ],
  ])('should reject an unknown script in %s', (_, call) => {
    expect(() => call('cyrillic' as FormatScripts)).toThrow(
      new PostalAddressError('Format script "cyrillic" is not valid'),
    )
  })
})

describe('Script reset', () => {
  it('should print the order that the default names after script null', () => {
    const myAddress = create()
      .setFormat({ script: 'local' })
      .setFormat({ script: null })

    expect(myAddress.getFormat({ country: 'HK' })).toEqual(
      create().getFormat({ country: 'HK', script: 'latin' }),
    )
  })

  it('should ignore the language when the script is null', () => {
    const myAddress = create()
      .setFormat({ script: 'local' })
      .setFormat({ script: null, language: 'zh-Hant' })

    expect(myAddress.getFormat({ country: 'HK' })).toEqual(
      create().getFormat({ country: 'HK', script: 'latin' }),
    )
  })

  it('should keep the script when a call sets neither option', () => {
    const myAddress = create()
      .setFormat({ script: 'local' })
      .setFormat({ country: 'HK' })

    expect(myAddress.getFormat()).toEqual(
      create().getFormat({ country: 'HK', script: 'local' }),
    )
  })
})

describe('Language', () => {
  it.each([
    ['zh-Hant', 'TW', 'local'],
    ['zh-Latn', 'TW', 'latin'],
    ['ja', 'JP', 'local'],
    ['ja-Latn', 'JP', 'latin'],
    ['zh-HK', 'HK', 'local'],
    ['en-HK', 'HK', 'latin'],
    ['fr-CA', 'CA', 'latin'],
  ] as const)(
    'should pick the script of %s (%s)',
    (language, country, script) => {
      expect(create().setFormat({ country, language }).getFormat()).toEqual(
        create().getFormat({ country, script }),
      )
    },
  )

  it('should keep the business layout for a language in Latin script (NL)', () => {
    expect(
      create()
        .setFormat({ country: 'NL', type: 'business', language: 'nl-NL' })
        .getFormat(),
    ).toEqual(create().getFormat({ country: 'NL', type: 'business' }))
  })

  it('should let the script win over the language in 1 call', () => {
    expect(
      create()
        .setFormat({ country: 'JP', script: 'local', language: 'ja-Latn' })
        .getFormat(),
    ).toEqual(create().getFormat({ country: 'JP', script: 'local' }))
  })

  it('should let the last call win', () => {
    expect(
      create()
        .setFormat({ country: 'JP', script: 'latin' })
        .setFormat({ language: 'ja' })
        .getFormat(),
    ).toEqual(create().getFormat({ country: 'JP', script: 'local' }))
  })

  it('should reject a tag that is not valid', () => {
    expect(() => create().setFormat({ language: 'not a tag' })).toThrow(
      new PostalAddressError('Language "not a tag" is not a valid BCP 47 tag'),
    )
  })

  it('should keep the country and type when the tag is not valid', () => {
    const myAddress = create().setFormat({ country: 'JP', script: 'latin' })

    expect(() =>
      myAddress.setFormat({
        country: 'NL',
        type: 'business',
        language: 'not a tag',
      }),
    ).toThrow(PostalAddressError)
    expect(myAddress.getFormat()).toEqual(
      create().getFormat({ country: 'JP', script: 'latin' }),
    )
  })
})

describe('Format type checks', () => {
  it.each(['chinese', 'default', 'english', 'french'])(
    'should reject the removed %s type',
    (type) => {
      expect(() =>
        new PostalAddress({
          formats: addressFormats,
          defaultFormat: 'US',
        }).setFormat({ type: type as FormatTypes }),
      ).toThrow(new PostalAddressError(`Format type "${type}" is not valid`))
    },
  )

  it('should keep the country and script when the type is not valid', () => {
    const myAddress = new PostalAddress({
      formats: addressFormats,
      defaultFormat: 'US',
    }).setFormat({ country: 'JP', script: 'latin' })

    expect(() =>
      myAddress.setFormat({
        country: 'NL',
        type: 'unknown' as FormatTypes,
        script: 'local',
      }),
    ).toThrow(new PostalAddressError('Format type "unknown" is not valid'))
    expect(myAddress.getFormat()).toEqual(
      myAddress.getFormat({ country: 'JP', script: 'latin' }),
    )
  })

  it('should reject an unknown type in setFormat', () => {
    const myAddress = new PostalAddress({
      formats: addressFormats,
      defaultFormat: 'US',
    })

    expect(() =>
      myAddress.setFormat({ type: 'unknown' as FormatTypes }),
    ).toThrow(new PostalAddressError('Format type "unknown" is not valid'))
  })

  it('should reject the personal type in addFormat, which has no layout of its own', () => {
    expect(() =>
      new PostalAddress({
        formats: addressFormats,
        defaultFormat: 'US',
      }).addFormat({
        country: 'ZZ',
        format: [['city']],
        type: 'personal' as 'business',
      }),
    ).toThrow(new PostalAddressError('Format type "personal" is not valid'))
  })

  it('should reject an unknown type in addFormat', () => {
    const myAddress = new PostalAddress({
      formats: addressFormats,
      defaultFormat: 'US',
    })

    expect(() =>
      myAddress.addFormat({
        country: 'ZZ',
        format: [['city']],
        type: 'unknown' as 'business',
      }),
    ).toThrow(new PostalAddressError('Format type "unknown" is not valid'))
  })
})

describe('Values that are not strings', () => {
  it('should ignore a value that is not a string', () => {
    const myAddress = new PostalAddress({
      formats: addressFormats,
      defaultFormat: 'US',
    }).setCity(42 as unknown as string)

    expect(myAddress.toObject().city).toBe('')
  })
})

describe('Surnames', () => {
  type Surnames = Partial<
    Record<'familyName' | 'firstFamilyName' | 'secondFamilyName', string>
  >

  const name = (country: string, surnames: Surnames) =>
    create(country)
      .fromObject({ givenName: 'Ana', ...surnames })
      .toString()

  const setterOrders = [
    ['setFamilyName', 'setFirstFamilyName', 'setSecondFamilyName'],
    ['setFamilyName', 'setSecondFamilyName', 'setFirstFamilyName'],
    ['setFirstFamilyName', 'setFamilyName', 'setSecondFamilyName'],
    ['setFirstFamilyName', 'setSecondFamilyName', 'setFamilyName'],
    ['setSecondFamilyName', 'setFamilyName', 'setFirstFamilyName'],
    ['setSecondFamilyName', 'setFirstFamilyName', 'setFamilyName'],
  ] as const

  const values = {
    setFamilyName: 'familyName',
    setFirstFamilyName: 'firstFamilyName',
    setSecondFamilyName: 'secondFamilyName',
  } as const

  const mixedSurnames: Surnames[] = [
    { firstFamilyName: 'García', familyName: 'García López' },
    { firstFamilyName: 'García', secondFamilyName: 'López' },
    { familyName: 'García López', secondFamilyName: 'López' },
  ]

  it.each(
    setterOrders.flatMap((order) =>
      mixedSurnames.flatMap((surnames) =>
        ['ES', 'US'].map((country) => ({ order, surnames, country })),
      ),
    ),
  )(
    'should print the same as fromObject() with the setters in any order (%j)',
    ({ order, surnames, country }) => {
      const myAddress = create(country).setGivenName('Ana')
      order.forEach((setter) => {
        myAddress[setter](surnames[values[setter]] ?? '')
      })

      expect(myAddress.toString()).toBe(name(country, surnames))
    },
  )

  it.each([
    [
      'ES',
      { firstFamilyName: 'García', familyName: 'García López' },
      'Ana García López',
    ],
    [
      'US',
      { firstFamilyName: 'García', familyName: 'García López' },
      'Ana García López',
    ],
    [
      'ES',
      { firstFamilyName: 'García', secondFamilyName: 'López' },
      'Ana García López',
    ],
    [
      'US',
      { firstFamilyName: 'García', secondFamilyName: 'López' },
      'Ana García López',
    ],
    [
      'ES',
      { familyName: 'García López', secondFamilyName: 'López' },
      'Ana García López',
    ],
    ['ES', { familyName: 'Carter', secondFamilyName: 'López' }, 'Ana Carter'],
    ['ES', { familyName: 'Carter' }, 'Ana Carter'],
    ['US', { firstFamilyName: 'García' }, 'Ana García'],
    ['US', { secondFamilyName: 'López' }, 'Ana López'],
  ])(
    'should print the surnames in %s for %j',
    (country, surnames, expected) => {
      expect(name(country, surnames)).toBe(expected)
    },
  )

  it('should follow a familyName that changes (ES)', () => {
    expect(
      create('ES')
        .setGivenName('Ana')
        .setFamilyName('Carter')
        .setFamilyName('Mitchell')
        .toString(),
    ).toBe('Ana Mitchell')
  })

  it('should clear the surname when familyName is set to an empty string (ES)', () => {
    expect(
      create('ES')
        .setGivenName('Ana')
        .setFamilyName('Carter')
        .setFamilyName('')
        .toString(),
    ).toBe('Ana')
  })
})

describe('Built-in formats', () => {
  it('should throw when a caller changes a built-in format', () => {
    const lines = addressFormats.US.local?.array ?? []
    const part = addressFormats.AR.local?.array
      ?.flat()
      .find((cell) => typeof cell === 'object' && cell.transforms)

    // @ts-expect-error Writes to a read-only format to check the freeze.
    expect(() => lines.push(['careOf'])).toThrow(TypeError)
    // @ts-expect-error Writes to a read-only format to check the freeze.
    expect(() => lines[0].push('careOf')).toThrow(TypeError)
    expect(() =>
      // @ts-expect-error Writes to a read-only format to check the freeze.
      typeof part === 'object' ? part.transforms?.push((value) => value) : 0,
    ).toThrow(TypeError)
    expect(() => {
      // @ts-expect-error Writes to a read-only format to check the freeze.
      formats.US.local = { array: [] }
    }).toThrow(TypeError)
  })

  it('should throw when a caller adds a country to addressFormats', () => {
    expect(() => {
      // @ts-expect-error Writes to a read-only format to check the freeze.
      addressFormats.ZZ = { local: { array: [['city']] } }
    }).toThrow(TypeError)
  })

  it('should let a caller change the copy from getFormat()', () => {
    const copy = new PostalAddress({
      formats: addressFormats,
      defaultFormat: 'US',
    }).getFormat()

    copy?.push(['careOf'])

    expect(copy?.at(-1)).toEqual(['careOf'])
  })
})

// Never called: `tsc` fails if a write stops being a type error.
const writeToBuiltInFormats = () => {
  // @ts-expect-error The built-in formats are read-only.
  addressFormats.US.local?.array?.push(['careOf'])
  // @ts-expect-error The lines of a built-in format are read-only.
  addressFormats.US.local?.array?.[0].push('careOf')
  const part = addressFormats.AR.local?.array?.[5][0]
  // @ts-expect-error The transforms of a built-in format are read-only.
  if (typeof part === 'object') part.transforms?.push((value) => value)
}

describe('Read-only format types', () => {
  it('should reject a write to a built-in format in the type check', () => {
    expect(writeToBuiltInFormats).toBeTypeOf('function')
  })
})
