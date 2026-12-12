import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

import {
  calculateBaziPillars,
  convertLunarToSolar,
  convertSolarToLunar,
  getChineseCalendar,
} from '../src/core/index.js';

interface GoldenFixture {
  baziCases: Array<{
    id: string;
    description: string;
    input: {
      birthDate: string;
      birthTime?: string;
      utcOffsetMinutes?: number;
    };
    expected: {
      year: string;
      month: string;
      day: string;
      time: string | null;
      dayMaster: string;
      zodiacByLichun: string;
      yearPillarAmbiguous: boolean;
      monthPillarAmbiguous: boolean;
      elements?: Record<'wood' | 'fire' | 'earth' | 'metal' | 'water', number>;
    };
  }>;
  conversionCases: Array<{
    solarDate: string;
    lunar: { year: number; month: number; day: number; isLeapMonth: boolean };
  }>;
}

const fixtures: GoldenFixture = JSON.parse(
  readFileSync(resolve(process.cwd(), 'tests/fixtures/golden-cases.json'), 'utf8'),
);

describe('Core BaZi & Solar-Term Calendar Golden Fixtures', () => {
  for (const tc of fixtures.baziCases) {
    it(`${tc.id}: ${tc.description}`, () => {
      const result = calculateBaziPillars(tc.input);
      expect(result.pillars.year.hanzi).toBe(tc.expected.year);
      expect(result.pillars.month.hanzi).toBe(tc.expected.month);
      expect(result.pillars.day.hanzi).toBe(tc.expected.day);
      expect(result.pillars.time?.hanzi ?? null).toBe(tc.expected.time);
      expect(result.dayMaster.hanzi).toBe(tc.expected.dayMaster);
      expect(result.zodiacByLichun.code).toBe(tc.expected.zodiacByLichun);
      expect(result.boundary.yearPillarAmbiguous).toBe(
        tc.expected.yearPillarAmbiguous,
      );
      expect(result.boundary.monthPillarAmbiguous).toBe(
        tc.expected.monthPillarAmbiguous,
      );
      if (tc.expected.elements) {
        expect({
          wood: result.fiveElementsCount.wood,
          fire: result.fiveElementsCount.fire,
          earth: result.fiveElementsCount.earth,
          metal: result.fiveElementsCount.metal,
          water: result.fiveElementsCount.water,
        }).toEqual(tc.expected.elements);
        expect(result.fiveElementsCount.totalCharactersCounted).toBe(8);
      }
    });
  }

  for (const cc of fixtures.conversionCases) {
    it(`round-trip conversion ${cc.solarDate}`, () => {
      const toLunar = convertSolarToLunar(cc.solarDate);
      expect(toLunar.lunar.year).toBe(cc.lunar.year);
      expect(toLunar.lunar.month).toBe(cc.lunar.month);
      expect(toLunar.lunar.day).toBe(cc.lunar.day);
      expect(toLunar.lunar.isLeapMonth).toBe(cc.lunar.isLeapMonth);

      const backToSolar = convertLunarToSolar(cc.lunar);
      expect(backToSolar.solarDate).toBe(cc.solarDate);
    });
  }

  it('formats leap lunar month Chinese display without duplicate leap prefix (P2-01)', () => {
    const leap = convertSolarToLunar('2025-07-25');
    expect(leap.lunar.monthInChinese).toBe('闰六月');
    expect(leap.lunar.displayZh).toBe('二〇二五年闰六月初一');
    expect(leap.lunar.displayZh).not.toContain('闰闰');
  });

  it('round-trips supported boundary dates 1900-01-01 and lunar 2100-12-02 (P2-02)', () => {
    const jan1900 = convertSolarToLunar('1900-01-01');
    expect(jan1900.lunar.year).toBe(1899);
    expect(convertLunarToSolar(jan1900.lunar).solarDate).toBe('1900-01-01');

    const end2100 = convertLunarToSolar({ year: 2100, month: 12, day: 2 });
    expect(end2100.solarDate).toBe('2101-01-01');
    expect(convertSolarToLunar(end2100.solarDate).lunar).toEqual(end2100.lunar);
  });

  it('flags boundary ambiguity when birthTime is known but utcOffsetMinutes is omitted near Lichun (P1-03)', () => {
    // 2027-02-03 20:47 at UTC-5 is 2027-02-04 09:47 UTC+8 (after Lichun -> Ding-Wei/Ren-Yin)
    // while at UTC+8 it is before Lichun (Bing-Wu/Xin-Chou).
    const res = calculateBaziPillars({
      birthDate: '2027-02-03',
      birthTime: '20:47',
    });
    expect(res.boundary.hasBirthTime).toBe(true);
    expect(res.boundary.hasUtcOffset).toBe(false);
    expect(res.boundary.yearPillarAmbiguous).toBe(true);
    expect(res.boundary.monthPillarAmbiguous).toBe(true);
    expect(new Set([res.pillars.year.hanzi, res.boundary.alternativeYearPillar])).toEqual(
      new Set(['丙午', '丁未']),
    );
    expect(new Set([res.pillars.month.hanzi, res.boundary.alternativeMonthPillar])).toEqual(
      new Set(['辛丑', '壬寅']),
    );
  });

  it('flags minute-spanning solar term transition in getChineseCalendar when seconds are omitted (P2-07)', () => {
    const cal = getChineseCalendar({
      date: '2027-02-04',
      time: '09:46',
      utcOffsetMinutes: 480,
    });
    expect(cal.boundary.minuteSpansYearTerm).toBe(true);
    expect(cal.boundary.minuteSpansMonthTerm).toBe(true);
  });

  it('distinguishes Lichun zodiac vs Lunar New Year zodiac on 2027-02-04 09:47 UTC+8', () => {
    const cal = getChineseCalendar({
      date: '2027-02-04',
      time: '09:47:00',
      utcOffsetMinutes: 480,
    });
    expect(cal.pillars.year.hanzi).toBe('丁未');
    expect(cal.zodiacByLichun.code).toBe('goat');
    expect(cal.zodiacByLichun.combinedEn).toBe('Fire Goat');
    expect(cal.zodiacByLunarNewYear.code).toBe('horse');
    expect(cal.solarTerms.previous.hanzi).toBe('立春');
    expect(cal.solarTerms.previous.utc8Timestamp).toBe(
      '2027-02-04 09:46:18 UTC+8',
    );
  });

  it('before 2027 Lichun (09:45:00) stays Bing-Wu Fire Horse and next term is Lichun', () => {
    const cal = getChineseCalendar({
      date: '2027-02-04',
      time: '09:45:00',
      utcOffsetMinutes: 480,
    });
    expect(cal.pillars.year.hanzi).toBe('丙午');
    expect(cal.zodiacByLichun.code).toBe('horse');
    expect(cal.zodiacByLichun.combinedEn).toBe('Fire Horse');
    expect(cal.solarTerms.next.hanzi).toBe('立春');
  });

  it('rejects invalid dates, impossible leap months, and out-of-range offsets', () => {
    expect(() => calculateBaziPillars({ birthDate: '2026-02-30' })).toThrow();
    expect(() => calculateBaziPillars({ birthDate: '1850-01-01' })).toThrow();
    expect(() =>
      calculateBaziPillars({ birthDate: '2026-05-01', birthTime: '25:00' }),
    ).toThrow();
    expect(() =>
      calculateBaziPillars({ birthDate: '2026-05-01', utcOffsetMinutes: 999 }),
    ).toThrow();
    expect(() =>
      convertLunarToSolar({
        year: 2026,
        month: 6,
        day: 1,
        isLeapMonth: true,
      }),
    ).toThrow(/no leap month/i);
  });
});
