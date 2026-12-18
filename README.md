# XuanSeal BaZi & Chinese Solar Calendar MCP Server

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)

A **local-only**, deterministic [Model Context Protocol (MCP)](https://modelcontextprotocol.io) server by [XuanSeal](https://xuanseal.com) for exact Chinese solar-term calendar lookup, Gregorian/Lunar date conversion, and Four Pillars (BaZi) structural calculation.

Language: **English** | [简体中文](./README.zh.md)

## Why use a deterministic engine instead of LLM guesswork?

General-purpose language models frequently miscalculate sexagenary (GanZhi) pillars, leap lunar months, and exact solar-term cutoffs — for example, confusing the 2026 Fire Horse (`丙午`) and 2027 Fire Goat (`丁未`) transition at **Lichun (2027-02-04 09:46:18 UTC+8)** versus Lunar New Year (2027-02-06).

`xuanseal-bazi-mcp` computes calendar facts deterministically on your own machine:

- **Exact solar-term cutoffs**: Year pillars switch at the exact UTC+8 Lichun instant; month pillars switch at the 12 month-opening solar terms (*Jie*).
- **Honest boundary detection**: When birth time or timezone offset is omitted on a solar-term transition day, the tool explicitly flags boundary ambiguity instead of guessing.
- **Explicit UTC offset arithmetic**: Zero reliance on host machine timezone settings — results are bit-for-bit identical across machines.
- **Local-only execution**: Runs locally over MCP `stdio` with zero telemetry and zero requests sent to XuanSeal servers.

## Quick Start

### Claude Desktop / Cursor / Windsurf

Add to your MCP client configuration:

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

## Available Tools

| Tool | Description |
| --- | --- |
| `calculate_bazi_pillars` | Computes structural Four Pillars (Year, Month, Day, optional Hour), Day Master stem/element, Lichun zodiac, lunar date, surface Five Elements counts, and solar-term boundary ambiguity status. |
| `get_chinese_calendar` | Returns Gregorian/Lunar date, exact GanZhi pillars, both Lichun and Lunar New Year zodiac conventions, and exact UTC+8 / UTC ISO timestamps for surrounding solar terms. |
| `convert_solar_lunar` | Deterministic bidirectional conversion between Gregorian (`YYYY-MM-DD`) and Chinese Lunar dates (including leap months, 1900–2100). |

## Available Resources

| Resource URI | Description |
| --- | --- |
| `xuanseal://methodology` | Concise reference on XuanSeal's solar-term cutoffs, late Zi hour convention, boundary uncertainty rules, and link to [xuanseal.com/methodology](https://xuanseal.com/methodology). |

## Agent Skill (`SKILL.md`)

A pure declarative [Agent Skills (`agentskills.io`)](https://agentskills.io) definition is available at [`skills/xuanseal-bazi/SKILL.md`](https://github.com/xuanseal/xuanseal-bazi-mcp/blob/main/skills/xuanseal-bazi/SKILL.md) for compatible AI coding and desktop agents. Installing the skill provides tool-usage guidance only and requires `xuanseal-bazi-mcp` to be configured in your MCP client separately.

## Privacy & Scope

- **Zero XuanSeal network calls**: All calendar and pillar arithmetic executes locally inside your Node.js process. No birth dates or queries are transmitted to XuanSeal servers.
- **Third-party runtime note**: Installing the package via `npx` downloads the npm package from the npm registry once. Tool responses (including echoed input fields in `calculate_bazi_pillars`) are returned to and processed by whichever AI client you connect to, under that client's privacy policy.
- **Scope & disclaimer**: This package provides deterministic cultural, historical, and structural calendar data only. For full chart tools and optional long-form readings, visit [XuanSeal](https://xuanseal.com/chinese-astrology/calculator). See our [Privacy Policy](https://xuanseal.com/privacy) and [Methodology](https://xuanseal.com/methodology).

## Development

```bash
pnpm install
pnpm run build
pnpm run test
```

## License

MIT © 2026 [XuanSeal](https://xuanseal.com) (LumenNest Labs LLC)
