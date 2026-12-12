import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

import * as publicApi from '../src/index.js';
import { calculateBaziPillars, getChineseCalendar } from '../src/core/index.js';

function collectTrackedTextFiles(dir: string, acc: string[] = []): string[] {
  const skipDirs = new Set(['node_modules', '.git', 'dist', 'coverage']);
  for (const entry of readdirSync(dir)) {
    if (skipDirs.has(entry)) continue;
    const full = join(dir, entry);
    const stat = statSync(full);
    if (stat.isDirectory()) {
      collectTrackedTextFiles(full, acc);
    } else if (!/\.(png|ico|zip|tgz)$/i.test(entry)) {
      acc.push(full);
    }
  }
  return acc;
}

describe('Compliance, privacy, zero-network, and public-API boundary guards', () => {
  const root = process.cwd();
  const allRepoTextFiles = collectTrackedTextFiles(root);
  const srcFiles = allRepoTextFiles.filter((f) => f.includes('/src/'));

  it('package.json and server.json metadata are strictly aligned', () => {
    const pkg = JSON.parse(readFileSync(resolve(root, 'package.json'), 'utf8'));
    const srv = JSON.parse(readFileSync(resolve(root, 'server.json'), 'utf8'));

    expect(pkg.mcpName).toBe(srv.name);
    expect(pkg.version).toBe(srv.version);
    expect(srv.packages[0].identifier).toBe(pkg.name);
    expect(srv.packages[0].version).toBe(pkg.version);
    expect(srv.packages[0].transport.type).toBe('stdio');
    expect(srv.websiteUrl).toBe('https://xuanseal.com/methodology');
    expect(srv.repository.url).toBe(
      'https://github.com/xuanseal/xuanseal-bazi-mcp',
    );
    expect(srv.title.length).toBeLessThanOrEqual(100);
    expect(srv.description.length).toBeLessThanOrEqual(100);
  });

  it('public npm API exports only approved high-level functions and never exposes raw underlying calendar classes (P1-02)', () => {
    const exportedKeys = Object.keys(publicApi).sort();
    expect(exportedKeys).toEqual([
      'ENGINE_VERSION',
      'XUANSEAL_CALCULATOR_URL',
      'XUANSEAL_HOMEPAGE_URL',
      'XUANSEAL_METHODOLOGY_URL',
      'XUANSEAL_PRIVACY_URL',
      'calculateBaziPillars',
      'convertLunarToSolar',
      'convertSolarToLunar',
      'createXuanSealMcpServer',
      'getChineseCalendar',
    ]);
  });

  it('published declaration files contain zero direct imports of lunar-javascript (P2-05)', () => {
    const distDtsFiles = readdirSync(resolve(root, 'dist/core'))
      .filter((f) => f.endsWith('.d.ts'))
      .map((f) => resolve(root, 'dist/core', f));
    distDtsFiles.push(resolve(root, 'dist/index.d.ts'));

    for (const file of distDtsFiles) {
      const content = readFileSync(file, 'utf8');
      expect(content, `${file} must not leak lunar-javascript types`).not.toContain(
        'lunar-javascript',
      );
    }
  });

  it('contains zero network calls, zero console.log leaks, and zero private repo imports in src/', () => {
    const forbiddenSrcPatterns: Array<[string, RegExp]> = [
      ['fetch()', /\bfetch\s*\(/],
      ['node:http/https', /node:https?|from\s+['"]https?['"]/],
      ['XMLHttpRequest', /\bXMLHttpRequest\b/],
      ['WebSocket', /\bWebSocket\b/],
      ['console.log', /\bconsole\.log\s*\(/],
      ['private @/shared import', /@\/shared\//],
      ['paid Ten-Gods / Luck-Pillar calls', /\b(?:getEightChar|getDaYun|getShiShen|getHideGan)\b/],
    ];

    for (const file of srcFiles) {
      const content = readFileSync(file, 'utf8');
      for (const [label, regex] of forbiddenSrcPatterns) {
        expect(content, `${file} must not match ${label}`).not.toMatch(regex);
      }
    }
  });

  it('no tracked file anywhere in the repo leaks personal email domains or banned payment terms (P1-01)', () => {
    // Generic pattern checks (never hardcode personal identifiers in public tests).
    const personalEmailRe = /[a-z0-9._%+-]+@(?:qq|gmail|163|126|hotmail|outlook)\.com\b/i;
    // Construct banned-word regexes dynamically so the test file itself stays clean.
    const bannedPatterns: Array<[string, RegExp]> = [
      ['personal email address', personalEmailRe],
      ['prohibited term 1', new RegExp(`\\b${'psy'}${'chic'}\\b`, 'i')],
      ['prohibited term 2', new RegExp(`\\b${'fortune'}[\\s-]+${'teller'}\\b`, 'i')],
      ['prohibited term 3', new RegExp(`\\b${'occ'}${'ult'}\\b`, 'i')],
      ['legacy slogan', new RegExp(`${'three'}\\s+${'systems'}.*${'one'}\\s+${'oracle'}`, 'i')],
      ['audit key 1', new RegExp(`\\b${'subject'}_${'age'}_${'band'}\\b`, 'i')],
      ['audit key 2', new RegExp(`\\b${'minor'}_${'flag'}\\b`, 'i')],
    ];

    for (const file of allRepoTextFiles) {
      const content = readFileSync(file, 'utf8');
      for (const [label, regex] of bannedPatterns) {
        expect(content, `${file} must not match ${label}`).not.toMatch(regex);
      }
    }

    // Optional external identifier blocklist injected via env at CI/release time.
    const extraDeny = (process.env.XUANSEAL_DENYLIST ?? '')
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    for (const token of extraDeny) {
      for (const file of allRepoTextFiles) {
        const content = readFileSync(file, 'utf8');
        expect(content.toLowerCase(), `${file} matched external denylist`).not.toContain(
          token.toLowerCase(),
        );
      }
    }
  });

  it('runtime outputs never expose paid/cannibalization fields or age-audit keys', () => {
    const baziJson = JSON.stringify(
      calculateBaziPillars({
        birthDate: '1990-05-15',
        birthTime: '14:30',
        utcOffsetMinutes: 480,
      }),
    );
    const calJson = JSON.stringify(
      getChineseCalendar({ date: '2027-02-04', time: '09:47:00' }),
    );
    const combined = `${baziJson}\n${calJson}`;

    for (const forbiddenKey of [
      'tenGod',
      'hiddenStem',
      'luckPillar',
      'daYun',
      'favorableElement',
      'xiYong',
      'birthDate=',
    ]) {
      expect(combined).not.toContain(forbiddenKey);
    }
  });
});
