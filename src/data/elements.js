// All 118 elements: symbol | English name | Arabic name | atomic mass (u)
const RAW = `H|Hydrogen|هيدروجين|1.008
He|Helium|هيليوم|4.0026
Li|Lithium|ليثيوم|6.94
Be|Beryllium|بيريليوم|9.0122
B|Boron|بورون|10.81
C|Carbon|كربون|12.011
N|Nitrogen|نيتروجين|14.007
O|Oxygen|أكسجين|15.999
F|Fluorine|فلور|18.998
Ne|Neon|نيون|20.180
Na|Sodium|صوديوم|22.990
Mg|Magnesium|مغنيسيوم|24.305
Al|Aluminium|ألومنيوم|26.982
Si|Silicon|سيليكون|28.085
P|Phosphorus|فوسفور|30.974
S|Sulfur|كبريت|32.06
Cl|Chlorine|كلور|35.45
Ar|Argon|أرجون|39.95
K|Potassium|بوتاسيوم|39.098
Ca|Calcium|كالسيوم|40.078
Sc|Scandium|سكانديوم|44.956
Ti|Titanium|تيتانيوم|47.867
V|Vanadium|فاناديوم|50.942
Cr|Chromium|كروم|51.996
Mn|Manganese|منجنيز|54.938
Fe|Iron|حديد|55.845
Co|Cobalt|كوبالت|58.933
Ni|Nickel|نيكل|58.693
Cu|Copper|نحاس|63.546
Zn|Zinc|زنك|65.38
Ga|Gallium|جاليوم|69.723
Ge|Germanium|جرمانيوم|72.630
As|Arsenic|زرنيخ|74.922
Se|Selenium|سيلينيوم|78.971
Br|Bromine|بروم|79.904
Kr|Krypton|كريبتون|83.798
Rb|Rubidium|روبيديوم|85.468
Sr|Strontium|سترونشيوم|87.62
Y|Yttrium|إيتريوم|88.906
Zr|Zirconium|زركونيوم|91.224
Nb|Niobium|نيوبيوم|92.906
Mo|Molybdenum|موليبدينوم|95.95
Tc|Technetium|تكنيشيوم|98
Ru|Ruthenium|روثينيوم|101.07
Rh|Rhodium|روديوم|102.91
Pd|Palladium|بلاديوم|106.42
Ag|Silver|فضة|107.87
Cd|Cadmium|كادميوم|112.41
In|Indium|إنديوم|114.82
Sn|Tin|قصدير|118.71
Sb|Antimony|أنتيمون|121.76
Te|Tellurium|تيلوريوم|127.60
I|Iodine|يود|126.90
Xe|Xenon|زينون|131.29
Cs|Caesium|سيزيوم|132.91
Ba|Barium|باريوم|137.33
La|Lanthanum|لانثانم|138.91
Ce|Cerium|سيريوم|140.12
Pr|Praseodymium|براسيوديميوم|140.91
Nd|Neodymium|نيوديميوم|144.24
Pm|Promethium|بروميثيوم|145
Sm|Samarium|ساماريوم|150.36
Eu|Europium|يوروبيوم|151.96
Gd|Gadolinium|جادولينيوم|157.25
Tb|Terbium|تربيوم|158.93
Dy|Dysprosium|ديسبروسيوم|162.50
Ho|Holmium|هولميوم|164.93
Er|Erbium|إربيوم|167.26
Tm|Thulium|ثوليوم|168.93
Yb|Ytterbium|إتربيوم|173.05
Lu|Lutetium|لوتيشيوم|174.97
Hf|Hafnium|هافنيوم|178.49
Ta|Tantalum|تانتالوم|180.95
W|Tungsten|تنجستن|183.84
Re|Rhenium|رينيوم|186.21
Os|Osmium|أوسميوم|190.23
Ir|Iridium|إيريديوم|192.22
Pt|Platinum|بلاتين|195.08
Au|Gold|ذهب|196.97
Hg|Mercury|زئبق|200.59
Tl|Thallium|ثاليوم|204.38
Pb|Lead|رصاص|207.2
Bi|Bismuth|بزموت|208.98
Po|Polonium|بولونيوم|209
At|Astatine|أستاتين|210
Rn|Radon|رادون|222
Fr|Francium|فرانسيوم|223
Ra|Radium|راديوم|226
Ac|Actinium|أكتينيوم|227
Th|Thorium|ثوريوم|232.04
Pa|Protactinium|بروتكتينيوم|231.04
U|Uranium|يورانيوم|238.03
Np|Neptunium|نبتونيوم|237
Pu|Plutonium|بلوتونيوم|244
Am|Americium|أمريسيوم|243
Cm|Curium|كوريوم|247
Bk|Berkelium|بركيليوم|247
Cf|Californium|كاليفورنيوم|251
Es|Einsteinium|أينشتاينيوم|252
Fm|Fermium|فرميوم|257
Md|Mendelevium|مندليفيوم|258
No|Nobelium|نوبيليوم|259
Lr|Lawrencium|لورنسيوم|266
Rf|Rutherfordium|رذرفورديوم|267
Db|Dubnium|دوبنيوم|268
Sg|Seaborgium|سيبورجيوم|269
Bh|Bohrium|بوريوم|270
Hs|Hassium|هاسيوم|269
Mt|Meitnerium|مايتنريوم|278
Ds|Darmstadtium|دارمشتاتيوم|281
Rg|Roentgenium|رونتجينيوم|282
Cn|Copernicium|كوبرنيسيوم|285
Nh|Nihonium|نيهونيوم|286
Fl|Flerovium|فليروفيوم|289
Mc|Moscovium|موسكوفيوم|290
Lv|Livermorium|ليفرموريوم|293
Ts|Tennessine|تينيسين|294
Og|Oganesson|أوجانيسون|294
`

// Standard 18-column layout, used to give every element its group and period.
const LAYOUT = [
  ['H', '', '', '', '', '', '', '', '', '', '', '', '', '', '', '', '', 'He'],
  ['Li', 'Be', '', '', '', '', '', '', '', '', '', '', 'B', 'C', 'N', 'O', 'F', 'Ne'],
  ['Na', 'Mg', '', '', '', '', '', '', '', '', '', '', 'Al', 'Si', 'P', 'S', 'Cl', 'Ar'],
  ['K', 'Ca', 'Sc', 'Ti', 'V', 'Cr', 'Mn', 'Fe', 'Co', 'Ni', 'Cu', 'Zn', 'Ga', 'Ge', 'As', 'Se', 'Br', 'Kr'],
  ['Rb', 'Sr', 'Y', 'Zr', 'Nb', 'Mo', 'Tc', 'Ru', 'Rh', 'Pd', 'Ag', 'Cd', 'In', 'Sn', 'Sb', 'Te', 'I', 'Xe'],
  ['Cs', 'Ba', '', 'Hf', 'Ta', 'W', 'Re', 'Os', 'Ir', 'Pt', 'Au', 'Hg', 'Tl', 'Pb', 'Bi', 'Po', 'At', 'Rn'],
  ['Fr', 'Ra', '', 'Rf', 'Db', 'Sg', 'Bh', 'Hs', 'Mt', 'Ds', 'Rg', 'Cn', 'Nh', 'Fl', 'Mc', 'Lv', 'Ts', 'Og'],
]

const LANTHANIDES = ['La', 'Ce', 'Pr', 'Nd', 'Pm', 'Sm', 'Eu', 'Gd', 'Tb', 'Dy', 'Ho', 'Er', 'Tm', 'Yb', 'Lu']
const ACTINIDES = ['Ac', 'Th', 'Pa', 'U', 'Np', 'Pu', 'Am', 'Cm', 'Bk', 'Cf', 'Es', 'Fm', 'Md', 'No', 'Lr']

const POSITION = {}
LAYOUT.forEach((row, p) => {
  row.forEach((sym, g) => {
    if (sym) POSITION[sym] = { group: g + 1, period: p + 1 }
  })
})
LANTHANIDES.forEach((sym, i) => {
  POSITION[sym] = { group: 3, period: 6, fBlock: 'lanthanide', fIndex: i }
})
ACTINIDES.forEach((sym, i) => {
  POSITION[sym] = { group: 3, period: 7, fBlock: 'actinide', fIndex: i }
})

const ORBITALS = [
  ['1s', 2], ['2s', 2], ['2p', 6], ['3s', 2], ['3p', 6], ['4s', 2], ['3d', 10], ['4p', 6],
  ['5s', 2], ['4d', 10], ['5p', 6], ['6s', 2], ['4f', 14], ['5d', 10], ['6p', 6],
  ['7s', 2], ['5f', 14], ['6d', 10], ['7p', 6],
]

const NOBLE = [[2, 'He'], [10, 'Ne'], [18, 'Ar'], [36, 'Kr'], [54, 'Xe'], [86, 'Rn']]

const EXCEPTIONS = {
  Cr: '1s2 2s2 2p6 3s2 3p6 3d5 4s1',
  Cu: '1s2 2s2 2p6 3s2 3p6 3d10 4s1',
  Nb: '1s2 2s2 2p6 3s2 3p6 3d10 4s2 4p6 4d4 5s1',
  Mo: '1s2 2s2 2p6 3s2 3p6 3d10 4s2 4p6 4d5 5s1',
  Pd: '1s2 2s2 2p6 3s2 3p6 3d10 4s2 4p6 4d10',
  Ag: '1s2 2s2 2p6 3s2 3p6 3d10 4s2 4p6 4d10 5s1',
  Pt: '1s2 2s2 2p6 3s2 3p6 3d10 4s2 4p6 4d9 5s1 5p6 5d9 6s1',
  Au: '1s2 2s2 2p6 3s2 3p6 3d10 4s2 4p6 4d10 5s2 5p6 4f14 5d10 6s1',
}

function fullConfig(z) {
  let left = z
  const parts = []
  for (const [name, cap] of ORBITALS) {
    if (left <= 0) break
    const n = Math.min(cap, left)
    parts.push(name + n)
    left -= n
  }
  return parts.join(' ')
}

function shortConfig(z, symbol) {
  const full = EXCEPTIONS[symbol] || fullConfig(z)
  let noble = null
  for (const [n, sym] of NOBLE) {
    if (z > n) noble = { n, sym }
  }
  if (!noble) return { full, short: full }
  const nobleFull = (EXCEPTIONS[noble.sym] || fullConfig(noble.n)).split(' ')
  const rest = full.split(' ').slice(nobleFull.length)
  return { full, short: '[' + noble.sym + '] ' + rest.join(' ') }
}

function categoryOf(z, symbol) {
  if ([3, 11, 19, 37, 55, 87].includes(z)) return 'alkali'
  if ([4, 12, 20, 38, 56, 88].includes(z)) return 'alkaline'
  if (symbol === 'H') return 'nonmetal'
  if (LANTHANIDES.includes(symbol)) return 'lanthanide'
  if (ACTINIDES.includes(symbol)) return 'actinide'
  if ([9, 17, 35, 53, 85, 117].includes(z)) return 'halogen'
  if ([2, 10, 18, 36, 54, 86, 118].includes(z)) return 'noble'
  if ((z >= 21 && z <= 30) || (z >= 39 && z <= 48) || (z >= 72 && z <= 80) || (z >= 104 && z <= 112)) return 'transition'
  if ([5, 14, 32, 33, 51, 52].includes(z)) return 'metalloid'
  if ([6, 7, 8, 15, 16, 34].includes(z)) return 'nonmetal'
  if ((z >= 13 && z <= 16) || (z >= 31 && z <= 35) || (z >= 49 && z <= 52) || (z >= 81 && z <= 86) || (z >= 113 && z <= 116)) return 'post'
  return 'unknown'
}

export const ELEMENT_CATEGORIES = [
  { id: 'alkali', ar: 'فلزات قلوية' },
  { id: 'alkaline', ar: 'فلزات قلوية ترابية' },
  { id: 'transition', ar: 'فلزات انتقالية' },
  { id: 'post', ar: 'فلزات أخرى' },
  { id: 'metalloid', ar: 'أشباه فلزات' },
  { id: 'nonmetal', ar: 'لافلزات' },
  { id: 'halogen', ar: 'هالوجينات' },
  { id: 'noble', ar: 'غازات نبيلة' },
  { id: 'lanthanide', ar: 'لانثانيدات' },
  { id: 'actinide', ar: 'أكتينيدات' },
  { id: 'unknown', ar: 'خصائص غير مؤكدة' },
]

export const ELEMENTS = RAW.trim()
  .split('\n')
  .map((line, i) => {
    const [symbol, en, ar, mass] = line.split('|')
    const z = i + 1
    const pos = POSITION[symbol] || { group: 0, period: 0 }
    const cfg = shortConfig(z, symbol)
    return {
      z,
      symbol,
      en,
      ar,
      mass: Number(mass),
      group: pos.group,
      period: pos.period,
      fBlock: pos.fBlock || null,
      fIndex: pos.fIndex === undefined ? null : pos.fIndex,
      category: categoryOf(z, symbol),
      config: cfg.short,
      configFull: cfg.full,
    }
  })

export const ELEMENTS_BY_SYMBOL = Object.fromEntries(ELEMENTS.map((e) => [e.symbol, e]))

export const CATEGORY_AR = Object.fromEntries(ELEMENT_CATEGORIES.map((c) => [c.id, c.ar]))
