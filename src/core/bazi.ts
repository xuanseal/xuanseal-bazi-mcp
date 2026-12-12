import {
  ELEMENT_LABELS,
  ENGINE_VERSION,
  STEM_BY_HANZI,
  XUANSEAL_CALCULATOR_URL,
  XUANSEAL_METHODOLOGY_URL,
  type ElementCode,
  type PolarityCode,
  type StemMeta,
} from './constants.js';
import {
  buildZodiacLabelFromPillar,
  formatCivilDate,
  formatWallMoment,
  MAX_UTC_OFFSET_MINUTES,
  MIN_UTC_OFFSET_MINUTES,
  parseCivilDate,
  parseCivilTime,
  parsePillarHanzi,
  resolveExactYearMonthPillars,
  resolveLocalDayTimeAndLunar,
  UTC8_OFFSET_MINUTES,
  utcMsToUtc8Wall,
  validateUtcOffsetMinutes,
  wallMomentToUtc8,
  type LunarDateInfo,
  type PillarInfo,
  type WallMomentParts,
  type ZodiacLabel,
} from './calendar.js';

export interface CalculateBaziPillarsInput {
  /** Gregorian birth date in YYYY-MM-DD format (1900–2100). */
  birthDate: string;
  /** Optional local standard clock time in HH:mm (or HH:mm:ss). Omit if unknown. */
  birthTime?: string;
  /**
   * Optional fixed UTC offset in integer minutes for the birthplace standard
   * time (e.g. +480 for UTC+8, -300 for UTC-5). When omitted, solar-term
   * boundary certainty is checked across the full Earth civil UTC offset range
   * (UTC+14 to UTC-12) even when birthTime is provided, so overseas births near
   * a solar-term cutoff are never silently misclassified as certain.
   */
  utcOffsetMinutes?: number;
}

export interface FiveElementsSurfaceCount {
  wood: number;
  fire: number;
  earth: number;
  metal: number;
  water: number;
  totalCharactersCounted: number;
  countingBasis: 'visible_stems_and_branches_only';
}

export interface BaziBoundaryStatus {
  hasBirthTime: boolean;
  hasUtcOffset: boolean;
  yearPillarAmbiguous: boolean;
  monthPillarAmbiguous: boolean;
  windowStartUtc8: string;
  windowEndUtc8: string;
  alternativeYearPillar: string | null;
  alternativeMonthPillar: string | null;
}

export interface CalculateBaziPillarsResult {
  input: {
    birthDate: string;
    birthTime: string | null;
    utcOffsetMinutes: number | null;
    assumedUtcOffsetMinutes: number | null;
  };
  pillars: {
    year: PillarInfo;
    month: PillarInfo;
    day: PillarInfo;
    time: PillarInfo | null;
  };
  dayMaster: {
    code: StemMeta['code'];
    hanzi: string;
    pinyin: string;
    element: ElementCode;
    polarity: PolarityCode;
    en: string;
    zh: string;
    zhHant: string;
    elementLabelEn: string;
  };
  zodiacByLichun: ZodiacLabel;
  lunarDate: LunarDateInfo;
  fiveElementsCount: FiveElementsSurfaceCount;
  boundary: BaziBoundaryStatus;
  warnings: string[];
  links: {
    methodologyUrl: string;
    calculatorUrl: string;
  };
  disclaimer: string;
  engineVersion: string;
}

function countSurfaceElements(
  pillars: Array<PillarInfo | null>,
): FiveElementsSurfaceCount {
  const counts: Record<ElementCode, number> = {
    wood: 0,
    fire: 0,
    earth: 0,
    metal: 0,
    water: 0,
  };
  let total = 0;
  for (const pillar of pillars) {
    if (!pillar) continue;
    counts[pillar.stem.element] += 1;
    counts[pillar.branch.element] += 1;
    total += 2;
  }
  return {
    ...counts,
    totalCharactersCounted: total,
    countingBasis: 'visible_stems_and_branches_only',
  };
}

export function calculateBaziPillars(
  input: CalculateBaziPillarsInput,
): CalculateBaziPillarsResult {
  const dateParts = parseCivilDate(input.birthDate);
  const hasBirthTime =
    typeof input.birthTime === 'string' && input.birthTime.trim().length > 0;
  const hasExplicitOffset = input.utcOffsetMinutes !== undefined;
  const explicitOffset = hasExplicitOffset
    ? validateUtcOffsetMinutes(input.utcOffsetMinutes!)
    : null;

  const warnings: string[] = [];

  let localMoment: WallMomentParts;
  let referenceUtc8: WallMomentParts;
  let windowStartUtc8: WallMomentParts;
  let windowEndUtc8: WallMomentParts;
  let assumedUtcOffsetMinutes: number | null = null;

  if (hasBirthTime) {
    const timeParts = parseCivilTime(input.birthTime!);
    const hasExplicitSeconds = input.birthTime!.trim().split(':').length === 3;
    const minSec = hasExplicitSeconds ? timeParts.second : 0;
    const maxSec = hasExplicitSeconds ? timeParts.second : 59;
    localMoment = { ...dateParts, ...timeParts };

    if (explicitOffset !== null) {
      referenceUtc8 = wallMomentToUtc8(localMoment, explicitOffset);
      windowStartUtc8 = wallMomentToUtc8(
        { ...dateParts, hour: timeParts.hour, minute: timeParts.minute, second: minSec },
        explicitOffset,
      );
      windowEndUtc8 = wallMomentToUtc8(
        { ...dateParts, hour: timeParts.hour, minute: timeParts.minute, second: maxSec },
        explicitOffset,
      );
    } else {
      // Fix P1-03: birthTime is known, but UTC offset is unknown.
      // Reference pillars default to UTC+8, while boundary certainty MUST span
      // every valid civil UTC offset on Earth (UTC+14 earliest .. UTC-12 latest).
      assumedUtcOffsetMinutes = UTC8_OFFSET_MINUTES;
      referenceUtc8 = wallMomentToUtc8(localMoment, UTC8_OFFSET_MINUTES);
      const earliestUtcMs =
        Date.UTC(
          dateParts.year,
          dateParts.month - 1,
          dateParts.day,
          timeParts.hour,
          timeParts.minute,
          minSec,
        ) -
        MAX_UTC_OFFSET_MINUTES * 60_000;
      const latestUtcMs =
        Date.UTC(
          dateParts.year,
          dateParts.month - 1,
          dateParts.day,
          timeParts.hour,
          timeParts.minute,
          maxSec,
        ) -
        MIN_UTC_OFFSET_MINUTES * 60_000;
      windowStartUtc8 = utcMsToUtc8Wall(earliestUtcMs);
      windowEndUtc8 = utcMsToUtc8Wall(latestUtcMs);
      warnings.push(
        'No utcOffsetMinutes was provided; reference year/month pillars default to UTC+8 (+480), and solar-term boundary certainty was checked across the full Earth UTC+14 to UTC-12 range. Pass utcOffsetMinutes for exact non-UTC+8 resolution.',
      );
    }
  } else {
    localMoment = { ...dateParts, hour: 12, minute: 0, second: 0 };
    if (explicitOffset !== null) {
      referenceUtc8 = wallMomentToUtc8(localMoment, explicitOffset);
      windowStartUtc8 = wallMomentToUtc8(
        { ...dateParts, hour: 0, minute: 0, second: 0 },
        explicitOffset,
      );
      windowEndUtc8 = wallMomentToUtc8(
        { ...dateParts, hour: 23, minute: 59, second: 59 },
        explicitOffset,
      );
    } else {
      referenceUtc8 = { ...dateParts, hour: 12, minute: 0, second: 0 };
      const earliestUtcMs =
        Date.UTC(dateParts.year, dateParts.month - 1, dateParts.day, 0, 0, 0) -
        MAX_UTC_OFFSET_MINUTES * 60_000;
      const latestUtcMs =
        Date.UTC(dateParts.year, dateParts.month - 1, dateParts.day, 23, 59, 59) -
        MIN_UTC_OFFSET_MINUTES * 60_000;
      windowStartUtc8 = utcMsToUtc8Wall(earliestUtcMs);
      windowEndUtc8 = utcMsToUtc8Wall(latestUtcMs);
      warnings.push(
        'Birth time is unknown; hour pillar is omitted and solar-term boundary certainty was checked across the full Earth UTC+14 to UTC-12 window.',
      );
    }
  }

  const localResolved = resolveLocalDayTimeAndLunar(localMoment);
  const refYM = resolveExactYearMonthPillars(referenceUtc8);
  const startYM = resolveExactYearMonthPillars(windowStartUtc8);
  const endYM = resolveExactYearMonthPillars(windowEndUtc8);

  const yearPillarAmbiguous = startYM.yearHanzi !== endYM.yearHanzi;
  const monthPillarAmbiguous = startYM.monthHanzi !== endYM.monthHanzi;

  const yearPillar = parsePillarHanzi(refYM.yearHanzi);
  const monthPillar = parsePillarHanzi(refYM.monthHanzi);
  const dayPillar = parsePillarHanzi(localResolved.dayHanzi);
  const timePillar = hasBirthTime
    ? parsePillarHanzi(localResolved.timeHanzi)
    : null;

  const alternativeYearPillar = yearPillarAmbiguous
    ? yearPillar.hanzi === startYM.yearHanzi
      ? endYM.yearHanzi
      : startYM.yearHanzi
    : null;
  const alternativeMonthPillar = monthPillarAmbiguous
    ? monthPillar.hanzi === startYM.monthHanzi
      ? endYM.monthHanzi
      : startYM.monthHanzi
    : null;

  if (yearPillarAmbiguous) {
    warnings.push(
      `This moment spans the Lichun (Start of Spring) solar-term boundary: year pillar could be ${startYM.yearHanzi} or ${endYM.yearHanzi} depending on exact birth time and UTC offset.`,
    );
  }
  if (monthPillarAmbiguous) {
    warnings.push(
      `This moment spans a month-opening solar-term (Jie) boundary: month pillar could be ${startYM.monthHanzi} or ${endYM.monthHanzi} depending on exact birth time and UTC offset.`,
    );
  }

  const dayMasterMeta = STEM_BY_HANZI.get(dayPillar.stem.hanzi);
  if (!dayMasterMeta) {
    throw new Error(`Unexpected Day Master stem "${dayPillar.stem.hanzi}".`);
  }

  return {
    input: {
      birthDate: formatCivilDate(dateParts),
      birthTime: hasBirthTime ? input.birthTime!.trim() : null,
      utcOffsetMinutes: explicitOffset,
      assumedUtcOffsetMinutes,
    },
    pillars: {
      year: yearPillar,
      month: monthPillar,
      day: dayPillar,
      time: timePillar,
    },
    dayMaster: {
      code: dayMasterMeta.code,
      hanzi: dayMasterMeta.hanzi,
      pinyin: dayMasterMeta.pinyin,
      element: dayMasterMeta.element,
      polarity: dayMasterMeta.polarity,
      en: dayMasterMeta.en,
      zh: dayMasterMeta.zh,
      zhHant: dayMasterMeta.zhHant,
      elementLabelEn: ELEMENT_LABELS[dayMasterMeta.element].en,
    },
    zodiacByLichun: buildZodiacLabelFromPillar(yearPillar),
    lunarDate: localResolved.lunarDate,
    fiveElementsCount: countSurfaceElements([
      yearPillar,
      monthPillar,
      dayPillar,
      timePillar,
    ]),
    boundary: {
      hasBirthTime,
      hasUtcOffset: explicitOffset !== null,
      yearPillarAmbiguous,
      monthPillarAmbiguous,
      windowStartUtc8: `${formatWallMoment(windowStartUtc8)} UTC+8`,
      windowEndUtc8: `${formatWallMoment(windowEndUtc8)} UTC+8`,
      alternativeYearPillar,
      alternativeMonthPillar,
    },
    warnings,
    links: {
      methodologyUrl: XUANSEAL_METHODOLOGY_URL,
      calculatorUrl: XUANSEAL_CALCULATOR_URL,
    },
    disclaimer:
      'Deterministic Chinese solar-term calendar and Four Pillars structural computation for cultural, historical, and educational reference only. Not medical, legal, financial, or relationship advice.',
    engineVersion: ENGINE_VERSION,
  };
}
