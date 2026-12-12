#!/usr/bin/env node
import { StdioServerTransport } from '@modelcontextprotocol/server/stdio';

import { ENGINE_VERSION, XUANSEAL_METHODOLOGY_URL } from '../core/constants.js';
import { createXuanSealMcpServer } from './server.js';

function printUsage(): void {
  process.stderr.write(
    [
      `xuanseal-bazi-mcp v${ENGINE_VERSION}`,
      'Local-only deterministic Chinese solar-term calendar and Four Pillars (BaZi) MCP server.',
      '',
      'Usage:',
      '  npx -y @xuanseal/bazi-mcp       Start MCP server on stdio',
      '  xuanseal-bazi-mcp --version     Print version and exit',
      '  xuanseal-bazi-mcp --help        Print this help message',
      '',
      `Methodology: ${XUANSEAL_METHODOLOGY_URL}`,
      '',
    ].join('\n'),
  );
}

async function main(): Promise<void> {
  const args = process.argv.slice(2);
  if (args.includes('--help') || args.includes('-h')) {
    printUsage();
    process.exit(0);
  }
  if (args.includes('--version') || args.includes('-v')) {
    process.stdout.write(`${ENGINE_VERSION}\n`);
    process.exit(0);
  }

  const server = createXuanSealMcpServer();
  const transport = new StdioServerTransport();
  await server.connect(transport);
}

main().catch((error: unknown) => {
  const message =
    error instanceof Error ? error.message : 'Fatal MCP server error.';
  process.stderr.write(`xuanseal-bazi-mcp error: ${message}\n`);
  process.exit(1);
});
