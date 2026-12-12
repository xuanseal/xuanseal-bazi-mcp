import { McpServer } from '@modelcontextprotocol/server';
import * as z from 'zod';

import {
  calculateBaziPillars,
  convertLunarToSolar,
  convertSolarToLunar,
  ENGINE_VERSION,
  getChineseCalendar,
  MAX_SUPPORTED_YEAR,
  MAX_UTC_OFFSET_MINUTES,
  MIN_SUPPORTED_LUNAR_YEAR,
  MIN_UTC_OFFSET_MINUTES,
  UTC8_OFFSET_MINUTES,
  XUANSEAL_CALCULATOR_URL,
  XUANSEAL_METHODOLOGY_URL,
  XUANSEAL_PRIVACY_URL,
  utcMsToUtc8Wall,
  formatCivilDate,
} from '../core/index.js';

const METHODOLOGY_MARKDOWN = `# XuanSeal Chinese Solar-Term Calendar & Four Pillars Methodology

- **Canonical methodology**: ${XUANSEAL_METHODOLOGY_URL}
- **Online Four Pillars calculator**: ${XUANSEAL_CALCULATOR_URL}
- **Privacy policy**: ${XUANSEAL_PRIVACY_URL}
- **Engine version**: ${ENGINE_VERSION}

## Core Calendar Conventions

1. **Year Pillar (Lichun / Start of Spring)**: Switches at the exact astronomical UTC+8 Lichun instant (for example, 2026 Bing-Wu Fire Horse switches to 2027 Ding-Wei Fire Goat on \`2027-02-04 09:46:18 UTC+8\`), not on January 1 or Lunar New Year.
2. **Month Pillar (12 Month-Opening Solar Terms / Jie)**: Switches at the exact UTC+8 instant of each month-opening solar term (Lichun, Jingzhe, Qingming, Lixia, Mangzhong, Xiaoshu, Liqiu, Bailu, Hanlu, Lidong, Daxue, Xiaohan).
3. **Day & Hour Pillars**: Computed on the local civil date and clock hour. Late Zi hour (23:00–23:59) keeps the same civil day pillar (traditional \`sect = 2\` convention).
4. **Honest Boundary Uncertainty**: When birth time or timezone offset is omitted on a solar-term transition date, this engine evaluates the closed boundary window (UTC+14 to UTC-12 when no offset is given) and explicitly reports ambiguity rather than guessing.
5. **Local-Only Execution**: All calculations run deterministically in the local Node.js process with zero requests sent to XuanSeal servers.

## Scope

This MCP server provides deterministic cultural, historical, and calendar structural facts only. It does not output long-form personal readings, relationship predictions, or medical, legal, or financial advice.
`;

function formatErrorResult(error: unknown) {
  const message =
    error instanceof Error && error.message
      ? error.message
      : 'Invalid input parameters.';
  return {
    isError: true as const,
    content: [
      {
        type: 'text' as const,
        text: JSON.stringify({ error: message }, null, 2),
      },
    ],
  };
}

function formatJsonResult(payload: unknown) {
  return {
    content: [
      {
        type: 'text' as const,
        text: JSON.stringify(payload, null, 2),
      },
    ],
  };
}

export function createXuanSealMcpServer(): McpServer {
  const server = new McpServer({
    name: 'xuanseal-bazi-mcp',
    version: ENGINE_VERSION,
  });

  server.registerTool(
    'calculate_bazi_pillars',
    {
      title: 'Calculate Four Pillars (BaZi) Structure',
      description:
        'Deterministically compute Chinese Four Pillars (Year, Month, Day, optional Hour), Day Master stem/element, Lichun zodiac, lunar date, surface Five Elements counts, and solar-term boundary ambiguity flags. Runs 100% locally.',
      inputSchema: z.object({
        birthDate: z
          .string()
          .trim()
          .regex(/^\d{4}-\d{2}-\d{2}$/, 'Expected YYYY-MM-DD')
          .describe('Gregorian date in YYYY-MM-DD format (1900–2100).'),
        birthTime: z
          .string()
          .trim()
          .regex(/^\d{2}:\d{2}(?::\d{2})?$/, 'Expected HH:mm or HH:mm:ss')
          .optional()
          .describe(
            'Optional local standard clock time in HH:mm or HH:mm:ss. Omit when unknown.',
          ),
        utcOffsetMinutes: z
          .number()
          .int()
          .min(MIN_UTC_OFFSET_MINUTES)
          .max(MAX_UTC_OFFSET_MINUTES)
          .optional()
          .describe(
            'Optional fixed UTC offset in integer minutes (e.g. 480 for UTC+8, -300 for UTC-5). Defaults to 480 when birthTime is provided; omitted without birthTime checks the full Earth UTC+14 to UTC-12 window.',
          ),
      }),
      annotations: {
        readOnlyHint: true,
        destructiveHint: false,
        idempotentHint: true,
        openWorldHint: false,
      },
    },
    async ({ birthDate, birthTime, utcOffsetMinutes }) => {
      try {
        const result = calculateBaziPillars({
          birthDate,
          birthTime,
          utcOffsetMinutes,
        });
        return formatJsonResult(result);
      } catch (error) {
        return formatErrorResult(error);
      }
    },
  );

  server.registerTool(
    'get_chinese_calendar',
    {
      title: 'Get Chinese Solar-Term Calendar & GanZhi',
      description:
        'Look up Gregorian/Lunar date, exact Year/Month/Day/Hour GanZhi pillars, both Lichun and Lunar New Year zodiac labels, and exact UTC+8 / UTC timestamps for surrounding 24 solar terms. Runs 100% locally.',
      inputSchema: z.object({
        date: z
          .string()
          .trim()
          .regex(/^\d{4}-\d{2}-\d{2}$/, 'Expected YYYY-MM-DD')
          .optional()
          .describe(
            'Gregorian date in YYYY-MM-DD format (1900–2100). Defaults to the current UTC+8 civil date when omitted.',
          ),
        time: z
          .string()
          .trim()
          .regex(/^\d{2}:\d{2}(?::\d{2})?$/, 'Expected HH:mm or HH:mm:ss')
          .optional()
          .describe('Optional local clock time in HH:mm or HH:mm:ss (defaults to 12:00:00).'),
        utcOffsetMinutes: z
          .number()
          .int()
          .min(MIN_UTC_OFFSET_MINUTES)
          .max(MAX_UTC_OFFSET_MINUTES)
          .optional()
          .describe('Optional fixed UTC offset in integer minutes (defaults to 480 / UTC+8).'),
      }),
      annotations: {
        readOnlyHint: true,
        destructiveHint: false,
        idempotentHint: true,
        openWorldHint: false,
      },
    },
    async ({ date, time, utcOffsetMinutes }) => {
      try {
        const resolvedDate =
          date ?? formatCivilDate(utcMsToUtc8Wall(Date.now()));
        const result = getChineseCalendar({
          date: resolvedDate,
          time,
          utcOffsetMinutes: utcOffsetMinutes ?? UTC8_OFFSET_MINUTES,
        });
        return formatJsonResult(result);
      } catch (error) {
        return formatErrorResult(error);
      }
    },
  );

  server.registerTool(
    'convert_solar_lunar',
    {
      title: 'Convert Between Gregorian and Chinese Lunar Dates',
      description:
        'Deterministically convert between Gregorian (YYYY-MM-DD) and Chinese Lunar dates (including leap months) for years 1900–2100. Runs 100% locally.',
      inputSchema: z.object({
        direction: z
          .enum(['solar_to_lunar', 'lunar_to_solar'])
          .describe('Conversion direction: solar_to_lunar or lunar_to_solar.'),
        solarDate: z
          .string()
          .trim()
          .regex(/^\d{4}-\d{2}-\d{2}$/, 'Expected YYYY-MM-DD')
          .optional()
          .describe('Required when direction is solar_to_lunar (YYYY-MM-DD).'),
        lunarYear: z
          .number()
          .int()
          .min(MIN_SUPPORTED_LUNAR_YEAR)
          .max(MAX_SUPPORTED_YEAR)
          .optional()
          .describe('Required when direction is lunar_to_solar (1899–2100).'),
        lunarMonth: z
          .number()
          .int()
          .min(1)
          .max(12)
          .optional()
          .describe('Required when direction is lunar_to_solar (1–12).'),
        lunarDay: z
          .number()
          .int()
          .min(1)
          .max(30)
          .optional()
          .describe('Required when direction is lunar_to_solar (1–30).'),
        isLeapMonth: z
          .boolean()
          .optional()
          .describe('Set true for a leap lunar month when direction is lunar_to_solar.'),
      }),
      annotations: {
        readOnlyHint: true,
        destructiveHint: false,
        idempotentHint: true,
        openWorldHint: false,
      },
    },
    async ({
      direction,
      solarDate,
      lunarYear,
      lunarMonth,
      lunarDay,
      isLeapMonth,
    }) => {
      try {
        if (direction === 'solar_to_lunar') {
          if (!solarDate) {
            return formatErrorResult(
              new Error('solarDate (YYYY-MM-DD) is required for solar_to_lunar.'),
            );
          }
          return formatJsonResult(convertSolarToLunar(solarDate));
        }

        if (
          lunarYear === undefined ||
          lunarMonth === undefined ||
          lunarDay === undefined
        ) {
          return formatErrorResult(
            new Error(
              'lunarYear, lunarMonth, and lunarDay are required for lunar_to_solar.',
            ),
          );
        }
        return formatJsonResult(
          convertLunarToSolar({
            year: lunarYear,
            month: lunarMonth,
            day: lunarDay,
            isLeapMonth: isLeapMonth ?? false,
          }),
        );
      } catch (error) {
        return formatErrorResult(error);
      }
    },
  );

  server.registerResource(
    'methodology',
    'xuanseal://methodology',
    {
      title: 'XuanSeal BaZi & Solar-Term Calendar Methodology',
      description:
        'Summary of XuanSeal exact solar-term cutoffs, late Zi hour rules, boundary ambiguity checks, and local-only privacy guarantees.',
      mimeType: 'text/markdown',
    },
    async (uri) => ({
      contents: [
        {
          uri: uri.href,
          mimeType: 'text/markdown',
          text: METHODOLOGY_MARKDOWN,
        },
      ],
    }),
  );

  return server;
}
