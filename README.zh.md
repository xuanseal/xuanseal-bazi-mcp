# XuanSeal 八字四柱与节气历法 MCP 服务器

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)

由 [XuanSeal（玄印）](https://xuanseal.com) 提供的**纯本地、确定性** [Model Context Protocol (MCP)](https://modelcontextprotocol.io) 服务器，用于精确计算中国二十四节气历法、公历/农历（含闰月）互转与八字四柱基础结构。

语言：[English](./README.md) | **简体中文**

## 为什么需要确定性历法引擎？

通用大模型直接推算干支四柱、农历闰月和精确节气切换时极易出现幻觉——例如混淆 2026 丙午火马年与 2027 丁未火羊年的**立春精确切换时刻（2027-02-04 09:46:18 UTC+8）**与农历春节（2027-02-06）。

`xuanseal-bazi-mcp` 在你本机执行纯数学历法计算：

- **精确节气切换**：年柱按 UTC+8 精确立春时刻切换，月柱按十二节精确时刻切换。
- **诚实边界标注**：若未提供出生时辰或时区且日期落在节气边界日，明确标注边界不确定性，绝不静默猜测。
- **跨时区零漂移**：采用纯整数 UTC 偏移量计算，不依赖宿主电脑时区设置，任意环境结果完全一致。
- **纯本地零上传**：通过 MCP `stdio` 在本机进程运行，零遥测、不向 XuanSeal 服务器发送任何查询数据。

## 快速接入

### Claude Desktop / Cursor / Windsurf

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

## 工具列表

| 工具名 | 功能说明 |
| --- | --- |
| `calculate_bazi_pillars` | 计算基础四柱（年、月、日、可选时）、日主天干五行、立春口径生肖、对应农历日期、表层五行计数与节气边界不确定性状态。 |
| `get_chinese_calendar` | 查询任意公历日期（1900–2100）的公历/农历、精确干支、立春与春节双口径生肖，以及前后节气的精确 UTC+8 / UTC ISO 时刻。 |
| `convert_solar_lunar` | 公历与农历（含闰月）双向精确互转。 |

## 只读资源

| 资源 URI | 说明 |
| --- | --- |
| `xuanseal://methodology` | XuanSeal 节气切换、晚子时口径与边界不确定性方法说明，附官网 [xuanseal.com/methodology](https://xuanseal.com/methodology)。 |

## Agent Skill（`SKILL.md`）

仓库附带一份符合 [Agent Skills（`agentskills.io`）](https://agentskills.io) 规范的纯声明式技能文件：[`skills/xuanseal-bazi/SKILL.md`](https://github.com/xuanseal/xuanseal-bazi-mcp/blob/main/skills/xuanseal-bazi/SKILL.md)。安装该技能仅提供工具调用指引，不会自动安装或注册 MCP 服务器，需先在你的 AI 客户端中配置好 `xuanseal-bazi-mcp`。

## 隐私与范围说明

- **零上传至 XuanSeal**：全部计算在你的本地 Node.js 进程内完成，不向 XuanSeal 服务器发送任何出生日期或查询记录。
- **第三方环境说明**：首次使用 `npx` 启动需要联网从 npm 下载程序包；本工具返回给你的 AI 客户端的结构化结果（含 `calculate_bazi_pillars` 回显的输入参数）由你自行选用的 AI 客户端按其隐私政策处理。
- **用途声明**：本工具仅提供传统文化、历法与四柱结构化参考数据。如需在线完整排盘与更多工具，请访问 [XuanSeal](https://xuanseal.com/chinese-astrology/calculator)。隐私政策见 [xuanseal.com/privacy](https://xuanseal.com/privacy)。

## 本地开发与测试

```bash
pnpm install
pnpm run build
pnpm run test
```

## 开源协议

MIT © 2026 [XuanSeal](https://xuanseal.com) (LumenNest Labs LLC)
