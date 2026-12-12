import { spawn } from 'node:child_process';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

const CLI_PATH = resolve(process.cwd(), 'dist/mcp/cli.js');

interface JsonRpcResponse {
  jsonrpc: string;
  id?: number;
  result?: Record<string, unknown>;
  error?: Record<string, unknown>;
}

function runMcpSession(requests: Array<Record<string, unknown>>): Promise<{
  responses: JsonRpcResponse[];
  rawStdoutLines: string[];
  stderr: string;
}> {
  return new Promise((resolvePromise, rejectPromise) => {
    const child = spawn(process.execPath, [CLI_PATH], {
      env: { ...process.env, TZ: 'America/New_York' },
      stdio: ['pipe', 'pipe', 'pipe'],
    });

    const responses: JsonRpcResponse[] = [];
    const rawStdoutLines: string[] = [];
    let stdoutBuf = '';
    let stderr = '';
    const expectedIds = new Set(
      requests
        .filter((r) => typeof r.id === 'number')
        .map((r) => r.id as number),
    );

    const timer = setTimeout(() => {
      child.kill('SIGKILL');
      rejectPromise(new Error(`MCP stdio test timed out. stderr=${stderr}`));
    }, 10_000);

    child.stdout.on('data', (chunk: Buffer) => {
      stdoutBuf += chunk.toString('utf8');
      const lines = stdoutBuf.split('\n');
      stdoutBuf = lines.pop() ?? '';
      for (const line of lines) {
        const trimmed = line.trim();
        if (!trimmed) continue;
        rawStdoutLines.push(trimmed);
        const parsed = JSON.parse(trimmed) as JsonRpcResponse;
        responses.push(parsed);
        if (typeof parsed.id === 'number') {
          expectedIds.delete(parsed.id);
        }
        if (expectedIds.size === 0) {
          clearTimeout(timer);
          child.stdin.end();
          child.kill('SIGTERM');
          resolvePromise({ responses, rawStdoutLines, stderr });
        }
      }
    });

    child.stderr.on('data', (chunk: Buffer) => {
      stderr += chunk.toString('utf8');
    });

    child.on('error', (err) => {
      clearTimeout(timer);
      rejectPromise(err);
    });

    for (const req of requests) {
      child.stdin.write(`${JSON.stringify(req)}\n`);
    }
  });
}

describe('MCP stdio protocol end-to-end (under foreign TZ=America/New_York)', () => {
  it('completes initialize, tools/list, tools/call, resources/read, and keeps stdout strictly JSON-RPC', async () => {
    const { responses, rawStdoutLines, stderr } = await runMcpSession([
      {
        jsonrpc: '2.0',
        id: 1,
        method: 'initialize',
        params: {
          protocolVersion: '2025-03-26',
          capabilities: {},
          clientInfo: { name: 'vitest-client', version: '1.0.0' },
        },
      },
      { jsonrpc: '2.0', method: 'notifications/initialized' },
      { jsonrpc: '2.0', id: 2, method: 'tools/list', params: {} },
      {
        jsonrpc: '2.0',
        id: 3,
        method: 'tools/call',
        params: {
          name: 'calculate_bazi_pillars',
          arguments: {
            birthDate: '2027-02-04',
            birthTime: '09:47',
            utcOffsetMinutes: 480,
          },
        },
      },
      {
        jsonrpc: '2.0',
        id: 4,
        method: 'tools/call',
        params: {
          name: 'convert_solar_lunar',
          arguments: {
            direction: 'lunar_to_solar',
            lunarYear: 2025,
            lunarMonth: 6,
            lunarDay: 1,
            isLeapMonth: true,
          },
        },
      },
      {
        jsonrpc: '2.0',
        id: 5,
        method: 'tools/call',
        params: {
          name: 'calculate_bazi_pillars',
          arguments: { birthDate: '2026-02-30' },
        },
      },
      { jsonrpc: '2.0', id: 6, method: 'resources/list', params: {} },
      {
        jsonrpc: '2.0',
        id: 7,
        method: 'resources/read',
        params: { uri: 'xuanseal://methodology' },
      },
    ]);

    expect(stderr).toBe('');
    // Every single stdout line must be valid JSON-RPC (zero console.log bleed).
    for (const line of rawStdoutLines) {
      const obj = JSON.parse(line) as { jsonrpc: string };
      expect(obj.jsonrpc).toBe('2.0');
    }

    const byId = new Map(responses.map((r) => [r.id, r]));

    const tools = (
      byId.get(2)?.result as { tools: Array<{ name: string }> }
    ).tools
      .map((t) => t.name)
      .sort();
    expect(tools).toEqual([
      'calculate_bazi_pillars',
      'convert_solar_lunar',
      'get_chinese_calendar',
    ]);

    const baziPayload = JSON.parse(
      (
        byId.get(3)?.result as {
          content: Array<{ text: string }>;
        }
      ).content[0]!.text,
    );
    expect(baziPayload.pillars.year.hanzi).toBe('丁未');
    expect(baziPayload.zodiacByLichun.combinedEn).toBe('Fire Goat');
    expect(baziPayload.links.methodologyUrl).toBe(
      'https://xuanseal.com/methodology',
    );

    const convPayload = JSON.parse(
      (
        byId.get(4)?.result as {
          content: Array<{ text: string }>;
        }
      ).content[0]!.text,
    );
    expect(convPayload.solarDate).toBe('2025-07-25');

    const errResult = byId.get(5)?.result as {
      isError: boolean;
      content: Array<{ text: string }>;
    };
    expect(errResult.isError).toBe(true);

    const resourceText = (
      byId.get(7)?.result as {
        contents: Array<{ text: string }>;
      }
    ).contents[0]!.text;
    expect(resourceText).toContain('https://xuanseal.com/methodology');
    expect(resourceText).toContain('2027-02-04 09:46:18 UTC+8');
  });
});
