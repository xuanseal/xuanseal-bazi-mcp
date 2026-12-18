# XuanSeal BaZi & Chinese Solar Calendar MCP Server

`xuanseal-bazi-mcp` is an open-source, MIT-licensed, **local-only** Model Context Protocol (MCP) server maintained by [XuanSeal](https://xuanseal.com/). It provides deterministic Chinese solar-term calculations, Gregorian–Lunar conversions (1900–2100), and structural Four Pillars (BaZi) calendar computation over standard MCP `stdio` with zero external network calls or telemetry.

## Why Deterministic Calendar Calculation Matters

General-purpose language models routinely miscalculate sexagenary (*GanZhi*) pillars, leap lunar months, and exact solar-term boundaries. A recurring failure mode is conflating **Lunar New Year** with **Li Chun** (*Start of Spring*, 315° apparent solar longitude) — the astronomical boundary where the Four Pillars year pillar transitions from the 2026 **丙午 Fire Horse** year to the 2027 **丁未 Fire Goat** year.

To inspect interactive charts alongside this reference engine, see the [XuanSeal Four Pillars tool](https://xuanseal.com/chinese-astrology/calculator) and the full [XuanSeal astronomical methodology](https://xuanseal.com/methodology).

## Quick Start

### Claude Desktop, Cursor, or Windsurf

```json
{
  "mcpServers": {
    "xuanseal-bazi": {
      "command": "npx",
      "args": ["-y", "xuanseal-bazi-mcp"]
    }
  }
}
```

### Claude Code

```bash
claude mcp add xuanseal-bazi -- npx -y xuanseal-bazi-mcp
```

## Tools & Resources

| Interface | Type | Summary |
| --- | --- | --- |
| `calculate_bazi_pillars` | Tool | Computes structural Year, Month, Day, and optional Hour pillars, Day Master stem/element, Li Chun zodiac, lunar date, surface Five Elements distribution, and boundary ambiguity flags. |
| `get_chinese_calendar` | Tool | Returns Gregorian and Lunar dates, exact GanZhi pillars, both Li Chun and Lunar New Year zodiac conventions, and exact UTC+8 / UTC ISO timestamps for surrounding solar terms. |
| `convert_solar_lunar` | Tool | Deterministic bidirectional conversion between Gregorian (`YYYY-MM-DD`) and Chinese Lunar dates (including leap months across 1900–2100). |
| `xuanseal://methodology` | Resource | Machine-readable reference on solar-term cutoffs, late Zi hour handling, and boundary uncertainty flags. |

## Open Benchmark Dataset

All 201-year Li Chun vs. Lunar New Year transition timestamps (1900–2100) are archived as an open CC-BY-4.0 dataset on Zenodo: [DOI 10.5281/zenodo.25340170](https://doi.org/10.5281/zenodo.25340170).
