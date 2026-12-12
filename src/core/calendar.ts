import { Lunar, LunarYear, Solar } from 'lunar-javascript';

import {
  BRANCH_BY_HANZI,
  ELEMENT_LABELS,
  ENGINE_VERSION,
  SOLAR_TERM_BY_HANZI,
  STEM_BY_HANZI,
  XUANSEAL_CALCULATOR_URL,
  XUANSEAL_METHODOLOGY_URL,
  type BranchMeta,
  type ElementCode,
  type PolarityCode,
  type SolarTermMeta,
  type StemMeta,
  type ZodiacCode,
} from './constants.js';

export const MIN_SUPPORTED_YEAR = 1900;
export const MAX_SUPPORTED_YEAR = 2100;
export const MIN_SUPPORTED_LUNAR_YEAR = 1899;
export const MAX_SUPPORTED_SOLAR_CONVERSION_YEAR = 2101;
export const UTC8_OFFSET_MINUTES = 480;
export const MIN_UTC_OFFSET_MINUTES = -720; // UTC-12
export const MAX_UTC_OFFSET_MINUTES = 840; // UTC+14

const DATE_RE = /^(\d{4})-(\d{2})-(\d{2})$/;
const TIME_RE = /^(\d{2}):(\d{2})(?::(\d{2}))?$/;

export interface CivilDateParts {
  year: number;
  month: number;
  day: number;
}

export interface CivilTimeParts {
  hour: number;
  minute: number;
  second: number;
}

export interface WallMomentParts extends CivilDateParts, CivilTimeParts {}

export interface PillarInfo {
  hanzi: string;
  pinyin: string;
  stem: {
    code: StemMeta['code'];
    hanzi: string;
    pinyin: string;
    element: ElementCode;
    polarity: PolarityCode;
  };
  branch: {
    code: BranchMeta['code'];
    hanzi: string;
    pinyin: string;
    element: ElementCode;
    polarity: PolarityCode;
    zodiacCode: ZodiacCode;
  };
}

export interface ZodiacLabel {
  code: ZodiacCode;
  en: string;
  zh: string;
  zhHant: string;
  elementEn: string;
  elementZh: string;
  elementZhHant: string;
  pillarHanzi: string;
  combinedEn: string;
}

export interface SolarTermInstant {
  code: string;
  hanzi: string;
  en: string;
  zh: string;
  zhHant: string;
  isMonthOpeningJie: boolean;
  utc8Timestamp: string;
  utcIso: string;
}

export interface LunarDateInfo {
  year: number;
  month: number;
  day: number;
  isLeapMonth: boolean;
  displayZh: string;
  monthInChinese: string;
  dayInChinese: string;
}

export interface SolarLunarConversionResult {
  direction: 'solar_to_lunar' | 'lunar_to_solar';
  solarDate: string;
  lunar: LunarDateInfo;
  zodiacByLunarNewYear: {
    code: ZodiacCode;
    en: string;
    zh: string;
    zhHant: string;
  };
  methodologyUrl: string;
  engineVersion: string;
}

export interface ChineseCalendarInput {
  date: string;
  time?: string;
  utcOffsetMinutes?: number;
}

export interface ChineseCalendarResult {
  input: {
    date: string;
    time: string;
    utcOffsetMinutes: number;
    utc8ReferenceMoment: string;
  };
  solar: {
    year: number;
    month: number;
    day: number;
    isoDate: string;
    weekdayIndex: number; // 0=Sunday..6=Saturday
    weekdayEn: string;
  };
  lunar: LunarDateInfo;
  pillars: {
    year: PillarInfo;
    month: PillarInfo;
    day: PillarInfo;
    time: PillarInfo;
  };
  zodiacByLichun: ZodiacLabel;
  zodiacByLunarNewYear: ZodiacLabel;
  solarTerms: {
    todayTerm: SolarTermMeta | null;
    previous: SolarTermInstant;
    next: SolarTermInstant;
  };
  boundary: {
    minuteSpansYearTerm: boolean;
    minuteSpansMonthTerm: boolean;
  };
  links: {
    methodologyUrl: string;
    calculatorUrl: string;
  };
  engineVersion: string;
  notes: string[];
}

const WEEKDAY_EN = [
  'Sunday',
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
] as const;

function pad2(n: number): string {
  return String(n).padStart(2, '0');
}

function pad4(n: number): string {
  return String(n).padStart(4, '0');
}

export function formatCivilDate(parts: CivilDateParts): string {
  return `${pad4(parts.year)}-${pad2(parts.month)}-${pad2(parts.day)}`;
}

export function formatWallMoment(parts: WallMomentParts): string {
  return `${formatCivilDate(parts)} ${pad2(parts.hour)}:${pad2(parts.minute)}:${pad2(parts.second)}`;
}

export function parseCivilDate(
  dateStr: string,
  maxYear: number = MAX_SUPPORTED_YEAR,
): CivilDateParts {
  if (typeof dateStr !== 'string') {
    throw new Error('Date must be a string in YYYY-MM-DD format.');
  }
  const trimmed = dateStr.trim();
  const match = DATE_RE.exec(trimmed);
  if (!match) {
    throw new Error(`Invalid date "${dateStr}". Expected YYYY-MM-DD.`);
  }
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);

  if (year < MIN_SUPPORTED_YEAR || year > maxYear) {
    throw new Error(
      `Year ${year} is out of supported range (${MIN_SUPPORTED_YEAR}–${maxYear}).`,
    );
  }
  if (month < 1 || month > 12 || day < 1 || day > 31) {
    throw new Error(`Invalid calendar date "${dateStr}".`);
  }

  const probe = new Date(Date.UTC(year, month - 1, day));
  if (
    probe.getUTCFullYear() !== year ||
    probe.getUTCMonth() + 1 !== month ||
    probe.getUTCDate() !== day
  ) {
    throw new Error(`Non-existent Gregorian date "${dateStr}".`);
  }

  return { year, month, day };
}

export function parseCivilTime(timeStr: string): CivilTimeParts {
  if (typeof timeStr !== 'string') {
    throw new Error('Time must be a string in HH:mm or HH:mm:ss format.');
  }
  const trimmed = timeStr.trim();
  const match = TIME_RE.exec(trimmed);
  if (!match) {
    throw new Error(`Invalid time "${timeStr}". Expected HH:mm or HH:mm:ss.`);
  }
  const hour = Number(match[1]);
  const minute = Number(match[2]);
  const second = match[3] !== undefined ? Number(match[3]) : 0;

  if (hour < 0 || hour > 23 || minute < 0 || minute > 59 || second < 0 || second > 59) {
    throw new Error(`Time "${timeStr}" is out of range (00:00:00–23:59:59).`);
  }

  return { hour, minute, second };
}

export function validateUtcOffsetMinutes(offsetMinutes: number): number {
  if (
    typeof offsetMinutes !== 'number' ||
    !Number.isInteger(offsetMinutes) ||
    offsetMinutes < MIN_UTC_OFFSET_MINUTES ||
    offsetMinutes > MAX_UTC_OFFSET_MINUTES
  ) {
    throw new Error(
      `utcOffsetMinutes must be an integer between ${MIN_UTC_OFFSET_MINUTES} (UTC-12) and ${MAX_UTC_OFFSET_MINUTES} (UTC+14).`,
    );
  }
  return offsetMinutes;
}

/**
 * Pure integer UTC epoch arithmetic: converts a wall moment at a known fixed
 * UTC offset into the exact wall moment in UTC+8 (Beijing time, no DST).
 */
export function wallMomentToUtc8(
  moment: WallMomentParts,
  utcOffsetMinutes: number,
): WallMomentParts {
  validateUtcOffsetMinutes(utcOffsetMinutes);
  const utcMs =
    Date.UTC(
      moment.year,
      moment.month - 1,
      moment.day,
      moment.hour,
      moment.minute,
      moment.second,
    ) -
    utcOffsetMinutes * 60_000;
  return utcMsToUtc8Wall(utcMs);
}

export function utcMsToUtc8Wall(utcMs: number): WallMomentParts {
  const shifted = new Date(utcMs + UTC8_OFFSET_MINUTES * 60_000);
  return {
    year: shifted.getUTCFullYear(),
    month: shifted.getUTCMonth() + 1,
    day: shifted.getUTCDate(),
    hour: shifted.getUTCHours(),
    minute: shifted.getUTCMinutes(),
    second: shifted.getUTCSeconds(),
  };
}

export function utc8WallToUtcIso(parts: WallMomentParts): string {
  const utcMs =
    Date.UTC(
      parts.year,
      parts.month - 1,
      parts.day,
      parts.hour,
      parts.minute,
      parts.second,
    ) -
    UTC8_OFFSET_MINUTES * 60_000;
  return new Date(utcMs).toISOString();
}

export function resolveExactYearMonthPillars(utc8Moment: WallMomentParts): {
  yearHanzi: string;
  monthHanzi: string;
} {
  const lun = Solar.fromYmdHms(
    utc8Moment.year,
    utc8Moment.month,
    utc8Moment.day,
    utc8Moment.hour,
    utc8Moment.minute,
    utc8Moment.second,
  ).getLunar();
  return {
    yearHanzi: lun.getYearInGanZhiExact(),
    monthHanzi: lun.getMonthInGanZhiExact(),
  };
}

export function resolveLocalDayTimeAndLunar(localMoment: WallMomentParts): {
  dayHanzi: string;
  timeHanzi: string;
  lunarDate: LunarDateInfo;
} {
  const lun = Solar.fromYmdHms(
    localMoment.year,
    localMoment.month,
    localMoment.day,
    localMoment.hour,
    localMoment.minute,
    localMoment.second,
  ).getLunar();
  return {
    dayHanzi: lun.getDayInGanZhi(),
    timeHanzi: lun.getTimeInGanZhi(),
    lunarDate: extractLunarDateInfoInternal(lun),
  };
}

export function parsePillarHanzi(hanzi: string): PillarInfo {
  const chars = Array.from(hanzi);
  if (chars.length !== 2) {
    throw new Error(`Unexpected GanZhi pillar "${hanzi}".`);
  }
  const stem = STEM_BY_HANZI.get(chars[0]!);
  const branch = BRANCH_BY_HANZI.get(chars[1]!);
  if (!stem || !branch) {
    throw new Error(`Unknown GanZhi characters in "${hanzi}".`);
  }
  return {
    hanzi,
    pinyin: `${stem.pinyin}-${branch.pinyin}`,
    stem: {
      code: stem.code,
      hanzi: stem.hanzi,
      pinyin: stem.pinyin,
      element: stem.element,
      polarity: stem.polarity,
    },
    branch: {
      code: branch.code,
      hanzi: branch.hanzi,
      pinyin: branch.pinyin,
      element: branch.element,
      polarity: branch.polarity,
      zodiacCode: branch.zodiacCode,
    },
  };
}

export function buildZodiacLabelFromPillar(pillar: PillarInfo): ZodiacLabel {
  const branch = BRANCH_BY_HANZI.get(pillar.branch.hanzi);
  if (!branch) {
    throw new Error(`Unknown branch "${pillar.branch.hanzi}".`);
  }
  const el = ELEMENT_LABELS[pillar.stem.element];
  return {
    code: branch.zodiacCode,
    en: branch.zodiacEn,
    zh: branch.zodiacZh,
    zhHant: branch.zodiacZhHant,
    elementEn: el.en,
    elementZh: el.zh,
    elementZhHant: el.zhHant,
    pillarHanzi: pillar.hanzi,
    combinedEn: `${el.en} ${branch.zodiacEn}`,
  };
}

function buildSolarTermInstant(jieQiObj: {
  getName(): string;
  getSolar(): Solar;
}): SolarTermInstant {
  const rawName = jieQiObj.getName();
  const normalizedName = normalizeJieQiHanzi(rawName);
  const meta = SOLAR_TERM_BY_HANZI.get(normalizedName);
  if (!meta) {
    throw new Error(`Unrecognized solar term "${rawName}".`);
  }
  const s = jieQiObj.getSolar();
  const parts: WallMomentParts = {
    year: s.getYear(),
    month: s.getMonth(),
    day: s.getDay(),
    hour: s.getHour(),
    minute: s.getMinute(),
    second: s.getSecond(),
  };
  return {
    code: meta.code,
    hanzi: meta.hanzi,
    en: meta.en,
    zh: meta.zh,
    zhHant: meta.zhHant,
    isMonthOpeningJie: meta.isMonthOpeningJie,
    utc8Timestamp: `${formatWallMoment(parts)} UTC+8`,
    utcIso: utc8WallToUtcIso(parts),
  };
}

function normalizeJieQiHanzi(name: string): string {
  const map: Record<string, string> = {
    '驚蟄': '惊蛰',
    '穀雨': '谷雨',
    '小滿': '小满',
    '芒種': '芒种',
    '處暑': '处暑',
    'DA_XUE': '大雪',
  };
  return map[name] ?? name;
}

function extractLunarDateInfoInternal(lunar: Lunar): LunarDateInfo {
  const rawMonth = lunar.getMonth();
  const isLeapMonth = rawMonth < 0;
  const month = Math.abs(rawMonth);
  // lunar.getMonthInChinese() already prefixes "闰" for leap months (e.g. "闰六").
  // Strip any leading leap marker before formatting so we never emit "闰闰六月".
  const baseMonthName = lunar.getMonthInChinese().replace(/^[闰閏]/, '');
  const monthInChinese = `${isLeapMonth ? '闰' : ''}${baseMonthName}月`;
  const dayInChinese = lunar.getDayInChinese();
  return {
    year: lunar.getYear(),
    month,
    day: lunar.getDay(),
    isLeapMonth,
    displayZh: `${lunar.getYearInChinese()}年${monthInChinese}${dayInChinese}`,
    monthInChinese,
    dayInChinese,
  };
}

export function convertSolarToLunar(dateStr: string): SolarLunarConversionResult {
  // Allow up to 2101-01-28 so lunar year 2100 outputs can round-trip cleanly.
  const parts = parseCivilDate(dateStr, MAX_SUPPORTED_SOLAR_CONVERSION_YEAR);
  const solar = Solar.fromYmdHms(parts.year, parts.month, parts.day, 12, 0, 0);
  const lunar = solar.getLunar();
  const cnyYearPillar = parsePillarHanzi(lunar.getYearInGanZhi());
  const cnyZodiac = buildZodiacLabelFromPillar(cnyYearPillar);

  return {
    direction: 'solar_to_lunar',
    solarDate: formatCivilDate(parts),
    lunar: extractLunarDateInfoInternal(lunar),
    zodiacByLunarNewYear: {
      code: cnyZodiac.code,
      en: cnyZodiac.en,
      zh: cnyZodiac.zh,
      zhHant: cnyZodiac.zhHant,
    },
    methodologyUrl: XUANSEAL_METHODOLOGY_URL,
    engineVersion: ENGINE_VERSION,
  };
}

export interface LunarToSolarInput {
  year: number;
  month: number;
  day: number;
  isLeapMonth?: boolean;
}

export function convertLunarToSolar(
  input: LunarToSolarInput,
): SolarLunarConversionResult {
  const { year, month, day, isLeapMonth = false } = input;
  // Support 1899–2100 so Gregorian 1900-01-01 (lunar 1899-12-01) round-trips cleanly.
  if (
    !Number.isInteger(year) ||
    year < MIN_SUPPORTED_LUNAR_YEAR ||
    year > MAX_SUPPORTED_YEAR
  ) {
    throw new Error(
      `Lunar year must be an integer between ${MIN_SUPPORTED_LUNAR_YEAR} and ${MAX_SUPPORTED_YEAR}.`,
    );
  }
  if (!Number.isInteger(month) || month < 1 || month > 12) {
    throw new Error('Lunar month must be an integer between 1 and 12.');
  }
  if (!Number.isInteger(day) || day < 1 || day > 30) {
    throw new Error('Lunar day must be an integer between 1 and 30.');
  }

  const lunarYearObj = LunarYear.fromYear(year);
  const leapMonthInYear = lunarYearObj.getLeapMonth();
  if (isLeapMonth && leapMonthInYear !== month) {
    throw new Error(
      leapMonthInYear === 0
        ? `Lunar year ${year} has no leap month.`
        : `Lunar year ${year} has leap month ${leapMonthInYear}, not leap month ${month}.`,
    );
  }

  const signedMonth = isLeapMonth ? -month : month;
  const monthObj = lunarYearObj.getMonth(signedMonth);
  if (!monthObj) {
    throw new Error(`Invalid lunar month ${signedMonth} in year ${year}.`);
  }
  const maxDays = monthObj.getDayCount();
  if (day > maxDays) {
    throw new Error(
      `Lunar ${year}-${isLeapMonth ? 'leap-' : ''}${month} only has ${maxDays} days (got ${day}).`,
    );
  }

  const lunar = Lunar.fromYmdHms(year, signedMonth, day, 12, 0, 0);
  const solar = lunar.getSolar();
  const cnyYearPillar = parsePillarHanzi(lunar.getYearInGanZhi());
  const cnyZodiac = buildZodiacLabelFromPillar(cnyYearPillar);

  return {
    direction: 'lunar_to_solar',
    solarDate: formatCivilDate({
      year: solar.getYear(),
      month: solar.getMonth(),
      day: solar.getDay(),
    }),
    lunar: extractLunarDateInfoInternal(lunar),
    zodiacByLunarNewYear: {
      code: cnyZodiac.code,
      en: cnyZodiac.en,
      zh: cnyZodiac.zh,
      zhHant: cnyZodiac.zhHant,
    },
    methodologyUrl: XUANSEAL_METHODOLOGY_URL,
    engineVersion: ENGINE_VERSION,
  };
}

export function getChineseCalendar(
  input: ChineseCalendarInput,
): ChineseCalendarResult {
  const dateParts = parseCivilDate(input.date);
  const hasExplicitTime = input.time !== undefined;
  const hasExplicitSeconds =
    hasExplicitTime && input.time!.trim().split(':').length === 3;
  const timeParts = hasExplicitTime
    ? parseCivilTime(input.time!)
    : { hour: 12, minute: 0, second: 0 };
  const utcOffsetMinutes =
    input.utcOffsetMinutes !== undefined
      ? validateUtcOffsetMinutes(input.utcOffsetMinutes)
      : UTC8_OFFSET_MINUTES;

  const localMoment: WallMomentParts = { ...dateParts, ...timeParts };
  const utc8Moment = wallMomentToUtc8(localMoment, utcOffsetMinutes);

  const localLunar = Solar.fromYmdHms(
    localMoment.year,
    localMoment.month,
    localMoment.day,
    localMoment.hour,
    localMoment.minute,
    localMoment.second,
  ).getLunar();
  const utc8Lunar = Solar.fromYmdHms(
    utc8Moment.year,
    utc8Moment.month,
    utc8Moment.day,
    utc8Moment.hour,
    utc8Moment.minute,
    utc8Moment.second,
  ).getLunar();

  const yearPillar = parsePillarHanzi(utc8Lunar.getYearInGanZhiExact());
  const monthPillar = parsePillarHanzi(utc8Lunar.getMonthInGanZhiExact());
  const dayPillar = parsePillarHanzi(localLunar.getDayInGanZhi());
  const timePillar = parsePillarHanzi(localLunar.getTimeInGanZhi());

  let minuteSpansYearTerm = false;
  let minuteSpansMonthTerm = false;
  if (hasExplicitTime && !hasExplicitSeconds) {
    const minStart = resolveExactYearMonthPillars(
      wallMomentToUtc8(
        { ...dateParts, hour: timeParts.hour, minute: timeParts.minute, second: 0 },
        utcOffsetMinutes,
      ),
    );
    const minEnd = resolveExactYearMonthPillars(
      wallMomentToUtc8(
        { ...dateParts, hour: timeParts.hour, minute: timeParts.minute, second: 59 },
        utcOffsetMinutes,
      ),
    );
    minuteSpansYearTerm = minStart.yearHanzi !== minEnd.yearHanzi;
    minuteSpansMonthTerm = minStart.monthHanzi !== minEnd.monthHanzi;
  }

  const cnyYearPillar = parsePillarHanzi(localLunar.getYearInGanZhi());
  const zodiacByLichun = buildZodiacLabelFromPillar(yearPillar);
  const zodiacByLunarNewYear = buildZodiacLabelFromPillar(cnyYearPillar);

  const todayTermName = normalizeJieQiHanzi(utc8Lunar.getJieQi());
  const todayTerm = todayTermName
    ? (SOLAR_TERM_BY_HANZI.get(todayTermName) ?? null)
    : null;

  // Use wholeDay=false so previous/next solar terms reflect the exact UTC+8 instant.
  const previous = buildSolarTermInstant(utc8Lunar.getPrevJieQi(false));
  const next = buildSolarTermInstant(utc8Lunar.getNextJieQi(false));

  const weekdayIndex = new Date(
    Date.UTC(dateParts.year, dateParts.month - 1, dateParts.day),
  ).getUTCDay();

  const notes: string[] = [
    'Year and month GanZhi pillars switch at exact astronomical solar-term instants (Lichun and the 12 month-opening Jie) in UTC+8.',
    'Day pillar follows the local civil date (late Zi hour 23:00–23:59 stays on the same civil day).',
  ];

  if (minuteSpansYearTerm || minuteSpansMonthTerm) {
    notes.push(
      'Because seconds were omitted (HH:mm) and a solar-term transition occurs within this minute, pass HH:mm:ss for exact pillar resolution.',
    );
  }

  if (zodiacByLichun.code !== zodiacByLunarNewYear.code) {
    notes.push(
      `Between Lichun and Lunar New Year, the solar-term zodiac (${zodiacByLichun.combinedEn}) differs from the Lunar New Year folk zodiac (${zodiacByLunarNewYear.combinedEn}).`,
    );
  }

  return {
    input: {
      date: formatCivilDate(dateParts),
      time: `${pad2(timeParts.hour)}:${pad2(timeParts.minute)}:${pad2(timeParts.second)}`,
      utcOffsetMinutes,
      utc8ReferenceMoment: `${formatWallMoment(utc8Moment)} UTC+8`,
    },
    solar: {
      year: dateParts.year,
      month: dateParts.month,
      day: dateParts.day,
      isoDate: formatCivilDate(dateParts),
      weekdayIndex,
      weekdayEn: WEEKDAY_EN[weekdayIndex] ?? 'Sunday',
    },
    lunar: extractLunarDateInfoInternal(localLunar),
    pillars: {
      year: yearPillar,
      month: monthPillar,
      day: dayPillar,
      time: timePillar,
    },
    zodiacByLichun,
    zodiacByLunarNewYear,
    solarTerms: {
      todayTerm,
      previous,
      next,
    },
    boundary: {
      minuteSpansYearTerm,
      minuteSpansMonthTerm,
    },
    links: {
      methodologyUrl: XUANSEAL_METHODOLOGY_URL,
      calculatorUrl: XUANSEAL_CALCULATOR_URL,
    },
    engineVersion: ENGINE_VERSION,
    notes,
  };
}
