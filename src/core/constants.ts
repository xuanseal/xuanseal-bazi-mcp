export type ElementCode = 'wood' | 'fire' | 'earth' | 'metal' | 'water';
export type PolarityCode = 'yang' | 'yin';

export type StemCode =
  | 'jia'
  | 'yi'
  | 'bing'
  | 'ding'
  | 'wu'
  | 'ji'
  | 'geng'
  | 'xin'
  | 'ren'
  | 'gui';

export type BranchCode =
  | 'zi'
  | 'chou'
  | 'yin'
  | 'mao'
  | 'chen'
  | 'si'
  | 'wu'
  | 'wei'
  | 'shen'
  | 'you'
  | 'xu'
  | 'hai';

export type ZodiacCode =
  | 'rat'
  | 'ox'
  | 'tiger'
  | 'rabbit'
  | 'dragon'
  | 'snake'
  | 'horse'
  | 'goat'
  | 'monkey'
  | 'rooster'
  | 'dog'
  | 'pig';

export interface StemMeta {
  code: StemCode;
  hanzi: string;
  pinyin: string;
  element: ElementCode;
  polarity: PolarityCode;
  en: string;
  zh: string;
  zhHant: string;
}

export interface BranchMeta {
  code: BranchCode;
  hanzi: string;
  pinyin: string;
  element: ElementCode;
  polarity: PolarityCode;
  zodiacCode: ZodiacCode;
  zodiacEn: string;
  zodiacZh: string;
  zodiacZhHant: string;
  hourRange: string;
}

export interface SolarTermMeta {
  code: string;
  hanzi: string;
  en: string;
  zh: string;
  zhHant: string;
  isMonthOpeningJie: boolean;
}

export const ENGINE_VERSION = '1.0.0';
export const XUANSEAL_HOMEPAGE_URL = 'https://xuanseal.com/';
export const XUANSEAL_METHODOLOGY_URL = 'https://xuanseal.com/methodology';
export const XUANSEAL_CALCULATOR_URL =
  'https://xuanseal.com/chinese-astrology/calculator';
export const XUANSEAL_PRIVACY_URL = 'https://xuanseal.com/privacy';

export const STEMS: readonly StemMeta[] = [
  {
    code: 'jia',
    hanzi: '甲',
    pinyin: 'Jia',
    element: 'wood',
    polarity: 'yang',
    en: 'Yang Wood',
    zh: '阳木',
    zhHant: '陽木',
  },
  {
    code: 'yi',
    hanzi: '乙',
    pinyin: 'Yi',
    element: 'wood',
    polarity: 'yin',
    en: 'Yin Wood',
    zh: '阴木',
    zhHant: '陰木',
  },
  {
    code: 'bing',
    hanzi: '丙',
    pinyin: 'Bing',
    element: 'fire',
    polarity: 'yang',
    en: 'Yang Fire',
    zh: '阳火',
    zhHant: '陽火',
  },
  {
    code: 'ding',
    hanzi: '丁',
    pinyin: 'Ding',
    element: 'fire',
    polarity: 'yin',
    en: 'Yin Fire',
    zh: '阴火',
    zhHant: '陰火',
  },
  {
    code: 'wu',
    hanzi: '戊',
    pinyin: 'Wu',
    element: 'earth',
    polarity: 'yang',
    en: 'Yang Earth',
    zh: '阳土',
    zhHant: '陽土',
  },
  {
    code: 'ji',
    hanzi: '己',
    pinyin: 'Ji',
    element: 'earth',
    polarity: 'yin',
    en: 'Yin Earth',
    zh: '阴土',
    zhHant: '陰土',
  },
  {
    code: 'geng',
    hanzi: '庚',
    pinyin: 'Geng',
    element: 'metal',
    polarity: 'yang',
    en: 'Yang Metal',
    zh: '阳金',
    zhHant: '陽金',
  },
  {
    code: 'xin',
    hanzi: '辛',
    pinyin: 'Xin',
    element: 'metal',
    polarity: 'yin',
    en: 'Yin Metal',
    zh: '阴金',
    zhHant: '陰金',
  },
  {
    code: 'ren',
    hanzi: '壬',
    pinyin: 'Ren',
    element: 'water',
    polarity: 'yang',
    en: 'Yang Water',
    zh: '阳水',
    zhHant: '陽水',
  },
  {
    code: 'gui',
    hanzi: '癸',
    pinyin: 'Gui',
    element: 'water',
    polarity: 'yin',
    en: 'Yin Water',
    zh: '阴水',
    zhHant: '陰水',
  },
] as const;

export const BRANCHES: readonly BranchMeta[] = [
  {
    code: 'zi',
    hanzi: '子',
    pinyin: 'Zi',
    element: 'water',
    polarity: 'yang',
    zodiacCode: 'rat',
    zodiacEn: 'Rat',
    zodiacZh: '鼠',
    zodiacZhHant: '鼠',
    hourRange: '23:00–00:59',
  },
  {
    code: 'chou',
    hanzi: '丑',
    pinyin: 'Chou',
    element: 'earth',
    polarity: 'yin',
    zodiacCode: 'ox',
    zodiacEn: 'Ox',
    zodiacZh: '牛',
    zodiacZhHant: '牛',
    hourRange: '01:00–02:59',
  },
  {
    code: 'yin',
    hanzi: '寅',
    pinyin: 'Yin',
    element: 'wood',
    polarity: 'yang',
    zodiacCode: 'tiger',
    zodiacEn: 'Tiger',
    zodiacZh: '虎',
    zodiacZhHant: '虎',
    hourRange: '03:00–04:59',
  },
  {
    code: 'mao',
    hanzi: '卯',
    pinyin: 'Mao',
    element: 'wood',
    polarity: 'yin',
    zodiacCode: 'rabbit',
    zodiacEn: 'Rabbit',
    zodiacZh: '兔',
    zodiacZhHant: '兔',
    hourRange: '05:00–06:59',
  },
  {
    code: 'chen',
    hanzi: '辰',
    pinyin: 'Chen',
    element: 'earth',
    polarity: 'yang',
    zodiacCode: 'dragon',
    zodiacEn: 'Dragon',
    zodiacZh: '龙',
    zodiacZhHant: '龍',
    hourRange: '07:00–08:59',
  },
  {
    code: 'si',
    hanzi: '巳',
    pinyin: 'Si',
    element: 'fire',
    polarity: 'yin',
    zodiacCode: 'snake',
    zodiacEn: 'Snake',
    zodiacZh: '蛇',
    zodiacZhHant: '蛇',
    hourRange: '09:00–10:59',
  },
  {
    code: 'wu',
    hanzi: '午',
    pinyin: 'Wu',
    element: 'fire',
    polarity: 'yang',
    zodiacCode: 'horse',
    zodiacEn: 'Horse',
    zodiacZh: '马',
    zodiacZhHant: '馬',
    hourRange: '11:00–12:59',
  },
  {
    code: 'wei',
    hanzi: '未',
    pinyin: 'Wei',
    element: 'earth',
    polarity: 'yin',
    zodiacCode: 'goat',
    zodiacEn: 'Goat',
    zodiacZh: '羊',
    zodiacZhHant: '羊',
    hourRange: '13:00–14:59',
  },
  {
    code: 'shen',
    hanzi: '申',
    pinyin: 'Shen',
    element: 'metal',
    polarity: 'yang',
    zodiacCode: 'monkey',
    zodiacEn: 'Monkey',
    zodiacZh: '猴',
    zodiacZhHant: '猴',
    hourRange: '15:00–16:59',
  },
  {
    code: 'you',
    hanzi: '酉',
    pinyin: 'You',
    element: 'metal',
    polarity: 'yin',
    zodiacCode: 'rooster',
    zodiacEn: 'Rooster',
    zodiacZh: '鸡',
    zodiacZhHant: '雞',
    hourRange: '17:00–18:59',
  },
  {
    code: 'xu',
    hanzi: '戌',
    pinyin: 'Xu',
    element: 'earth',
    polarity: 'yang',
    zodiacCode: 'dog',
    zodiacEn: 'Dog',
    zodiacZh: '狗',
    zodiacZhHant: '狗',
    hourRange: '19:00–20:59',
  },
  {
    code: 'hai',
    hanzi: '亥',
    pinyin: 'Hai',
    element: 'water',
    polarity: 'yin',
    zodiacCode: 'pig',
    zodiacEn: 'Pig',
    zodiacZh: '猪',
    zodiacZhHant: '豬',
    hourRange: '21:00–22:59',
  },
] as const;

export const STEM_BY_HANZI: ReadonlyMap<string, StemMeta> = new Map(
  STEMS.map((item) => [item.hanzi, item]),
);

export const BRANCH_BY_HANZI: ReadonlyMap<string, BranchMeta> = new Map(
  BRANCHES.map((item) => [item.hanzi, item]),
);

export const ELEMENT_LABELS: Readonly<
  Record<ElementCode, { en: string; zh: string; zhHant: string }>
> = {
  wood: { en: 'Wood', zh: '木', zhHant: '木' },
  fire: { en: 'Fire', zh: '火', zhHant: '火' },
  earth: { en: 'Earth', zh: '土', zhHant: '土' },
  metal: { en: 'Metal', zh: '金', zhHant: '金' },
  water: { en: 'Water', zh: '水', zhHant: '水' },
};

export const SOLAR_TERMS: readonly SolarTermMeta[] = [
  { code: 'lichun', hanzi: '立春', en: 'Start of Spring (Lichun)', zh: '立春', zhHant: '立春', isMonthOpeningJie: true },
  { code: 'yushui', hanzi: '雨水', en: 'Rain Water (Yushui)', zh: '雨水', zhHant: '雨水', isMonthOpeningJie: false },
  { code: 'jingzhe', hanzi: '惊蛰', en: 'Awakening of Insects (Jingzhe)', zh: '惊蛰', zhHant: '驚蟄', isMonthOpeningJie: true },
  { code: 'chunfen', hanzi: '春分', en: 'Spring Equinox (Chunfen)', zh: '春分', zhHant: '春分', isMonthOpeningJie: false },
  { code: 'qingming', hanzi: '清明', en: 'Clear and Bright (Qingming)', zh: '清明', zhHant: '清明', isMonthOpeningJie: true },
  { code: 'guyu', hanzi: '谷雨', en: 'Grain Rain (Guyu)', zh: '谷雨', zhHant: '穀雨', isMonthOpeningJie: false },
  { code: 'lixia', hanzi: '立夏', en: 'Start of Summer (Lixia)', zh: '立夏', zhHant: '立夏', isMonthOpeningJie: true },
  { code: 'xiaoman', hanzi: '小满', en: 'Grain Buds (Xiaoman)', zh: '小满', zhHant: '小滿', isMonthOpeningJie: false },
  { code: 'mangzhong', hanzi: '芒种', en: 'Grain in Ear (Mangzhong)', zh: '芒种', zhHant: '芒種', isMonthOpeningJie: true },
  { code: 'xiazhi', hanzi: '夏至', en: 'Summer Solstice (Xiazhi)', zh: '夏至', zhHant: '夏至', isMonthOpeningJie: false },
  { code: 'xiaoshu', hanzi: '小暑', en: 'Minor Heat (Xiaoshu)', zh: '小暑', zhHant: '小暑', isMonthOpeningJie: true },
  { code: 'dashu', hanzi: '大暑', en: 'Major Heat (Dashu)', zh: '大暑', zhHant: '大暑', isMonthOpeningJie: false },
  { code: 'liqiu', hanzi: '立秋', en: 'Start of Autumn (Liqiu)', zh: '立秋', zhHant: '立秋', isMonthOpeningJie: true },
  { code: 'chushu', hanzi: '处暑', en: 'End of Heat (Chushu)', zh: '处暑', zhHant: '處暑', isMonthOpeningJie: false },
  { code: 'bailu', hanzi: '白露', en: 'White Dew (Bailu)', zh: '白露', zhHant: '白露', isMonthOpeningJie: true },
  { code: 'qiufen', hanzi: '秋分', en: 'Autumn Equinox (Qiufen)', zh: '秋分', zhHant: '秋分', isMonthOpeningJie: false },
  { code: 'hanlu', hanzi: '寒露', en: 'Cold Dew (Hanlu)', zh: '寒露', zhHant: '寒露', isMonthOpeningJie: true },
  { code: 'shuangjiang', hanzi: '霜降', en: 'Frost Descent (Shuangjiang)', zh: '霜降', zhHant: '霜降', isMonthOpeningJie: false },
  { code: 'lidong', hanzi: '立冬', en: 'Start of Winter (Lidong)', zh: '立冬', zhHant: '立冬', isMonthOpeningJie: true },
  { code: 'xiaoxue', hanzi: '小雪', en: 'Minor Snow (Xiaoxue)', zh: '小雪', zhHant: '小雪', isMonthOpeningJie: false },
  { code: 'daxue', hanzi: '大雪', en: 'Major Snow (Daxue)', zh: '大雪', zhHant: '大雪', isMonthOpeningJie: true },
  { code: 'dongzhi', hanzi: '冬至', en: 'Winter Solstice (Dongzhi)', zh: '冬至', zhHant: '冬至', isMonthOpeningJie: false },
  { code: 'xiaohan', hanzi: '小寒', en: 'Minor Cold (Xiaohan)', zh: '小寒', zhHant: '小寒', isMonthOpeningJie: true },
  { code: 'dahan', hanzi: '大寒', en: 'Major Cold (Dahan)', zh: '大寒', zhHant: '大寒', isMonthOpeningJie: false },
] as const;

export const SOLAR_TERM_BY_HANZI: ReadonlyMap<string, SolarTermMeta> = new Map(
  SOLAR_TERMS.map((item) => [item.hanzi, item]),
);
