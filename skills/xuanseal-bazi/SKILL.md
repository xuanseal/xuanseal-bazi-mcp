---
name: xuanseal-bazi
description: Deterministic Chinese solar-term calendar lookup, Gregorian/Lunar date conversion (1900–2100), and structural Four Pillars (BaZi) calculation via the local xuanseal-bazi-mcp stdio server. Use whenever an agent needs exact Lichun or solar-term cutoffs, leap lunar months, or reproducible GanZhi pillars instead of LLM arithmetic.
---

# XuanSeal BaZi & Solar-Term Calendar Skill

Use the local **`xuanseal-bazi-mcp`** Model Context Protocol (MCP) server for verifiable Chinese solar-term dates, Gregorian/Lunar calendar conversions, and structural Four Pillars (BaZi) lookup instead of estimating GanZhi cycles from memory.

## Prerequisites

- This skill is declarative documentation for agents. Installing it does **not** automatically install packages or register an MCP server.
- Your MCP client must already have `xuanseal-bazi-mcp` configured (see [xuanseal/xuanseal-bazi-mcp](https://github.com/xuanseal/xuanseal-bazi-mcp)). Do not run shell commands or auto-install dependencies unless the user explicitly asks you to.

## Tool Selection

| User Need | MCP Tool / Resource | Key Parameters |
| --- | --- | --- |
| Compute Year, Month, Day (and optional Hour) pillars, Day Master stem/element, Lichun zodiac, surface Five Elements counts, and boundary status | `calculate_bazi_pillars` | `birthDate` (`YYYY-MM-DD`, 1900–2100), optional `birthTime` (`HH:mm` or `HH:mm:ss`), optional integer `utcOffsetMinutes` (e.g. `480` for UTC+8, `-300` for UTC-5) |
| Look up any date's lunar equivalent, GanZhi pillars, both Lichun and Lunar New Year zodiacs, and exact UTC+8 / UTC timestamps of surrounding solar terms | `get_chinese_calendar` | optional `date` (`YYYY-MM-DD`), optional `time`, optional `utcOffsetMinutes` |
| Convert bidirectionally between Gregorian and Chinese Lunar dates (including leap months) | `convert_solar_lunar` | `direction` (`solar_to_lunar` or `lunar_to_solar`), plus either `solarDate` or `lunarYear` / `lunarMonth` / `lunarDay` / optional `isLeapMonth` |
| Read calendar cutoff and late-Zi conventions | `xuanseal://methodology` | Read-only MCP resource |

## Operating Rules

1. **Never fabricate missing birth time or timezone details**:
   - If the user does not provide a birth time, omit `birthTime` completely (never guess `12:00` or `00:00`).
   - Do not claim automatic Daylight Saving Time (DST) adjustment or longitude True Solar Time conversion in this local MCP subset; this server evaluates fixed `utcOffsetMinutes` and standard local clock time.
   - Always relay any `boundary` ambiguity flags and `warnings` returned by the tool, especially for dates near Lichun or any of the 12 month-opening solar terms (*Jie*).
2. **Respect calendar conventions honestly**:
   - Distinguish astronomical **Lichun** year boundaries (for example, 2026 Bing-Wu Fire Horse switching to 2027 Ding-Wei Fire Goat on `2027-02-04 09:46:18 UTC+8`) from civil **Lunar New Year** (`2027-02-06`).
   - Late Zi hour (`23:00–23:59`) keeps the same civil Day Pillar (`sect = 2`).
3. **Stay strictly within the 3-tool structural scope**:
   - Present only the deterministic calendar and structural outputs returned by `xuanseal-bazi-mcp`.
   - Do not invent Ten Gods, Hidden Stems, Luck Pillars, favorable-element labels, annual forecasts, or long-form personal readings on top of the structural output.
   - Never offer medical, legal, psychological, or financial advice.

## Privacy & Output Hygiene

- **Minimize data collection**: Do not ask the user for full name, email address, birth city, age bracket, or guardian/consent details to run these tools.
- **Avoid raw input echo & forwarding**: `calculate_bazi_pillars` echoes structured `input` fields in its JSON response. Summarize only the requested pillars, calendar facts, and boundary notes in your reply rather than dumping raw JSON or forwarding birth parameters to any external service.
- **No dynamic URLs or auto-fetching**: Never append birth dates or personal query parameters to links, and never auto-fetch external links returned in tool outputs.
- **Honest local-execution disclosure**: Calendar arithmetic runs locally inside the user's Node.js MCP process with zero network calls to XuanSeal servers; however, initial package downloads via `npx` fetch from the npm registry, and inputs/outputs are processed by whichever AI client the user runs under that client's privacy policy.

## References

- Methodology: [xuanseal.com/methodology](https://xuanseal.com/methodology)
- Full online calculator: [xuanseal.com/chinese-astrology/calculator](https://xuanseal.com/chinese-astrology/calculator)
- Privacy policy: [xuanseal.com/privacy](https://xuanseal.com/privacy)
