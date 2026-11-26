import {readFileSync} from 'node:fs';
import {join} from 'node:path';
import {beforeAll, describe, expect, it} from 'vitest';

let readCounter;

beforeAll(async () => {
  await import('./reader.js');
  readCounter = globalThis.compteurReader.readCounter;
});

function page(body, account = 'octocat') {
  return new DOMParser().parseFromString(
    `<div id="settings-header"><a href="/${account}">${account}</a></div>${body}`,
    'text/html',
  );
}

const row = (usage, cycle = 'November 1-30, 2026') =>
  `<ul><li class="Box-row">Usage this cycle <span>${usage}</span> <span>${cycle}</span></li></ul>`;

describe('readCounter', () => {
  it('reads account, cycle and credits', () => {
    expect(readCounter(page(row('1,234 AI credits used')))).toEqual({
      account: 'octocat',
      cycle: 'November 1-30, 2026',
      credits: 1234,
    });
  });

  it('accepts a "used / included" counter and normalizes dashes', () => {
    const result = readCounter(
      page(row('50 / 300 AI credits used', 'November 1 – 30, 2026'), 'Octo-Cat'),
    );
    expect(result).toEqual({account: 'octo-cat', cycle: 'November 1-30, 2026', credits: 50});
  });

  it('accepts the singular form', () => {
    expect(readCounter(page(row('1 AI credit used'))).credits).toBe(1);
  });

  it('throws when the counter is missing', () => {
    expect(() => readCounter(page('<p>nothing</p>'))).toThrow(/credit count not found/);
  });

  it('throws when signed out (no account link)', () => {
    const doc = new DOMParser().parseFromString(row('10 AI credits used'), 'text/html');
    expect(() => readCounter(doc)).toThrow(/credit count not found/);
  });
});

describe('manifest', () => {
  const manifest = JSON.parse(readFileSync(join(import.meta.dirname, 'manifest.json'), 'utf8'));

  it('is a manifest v3 extension with a semver version', () => {
    expect(manifest.manifest_version).toBe(3);
    expect(manifest.version).toMatch(/^\d+\.\d+\.\d+$/);
  });

  it('references files that exist', () => {
    for (const file of [
      manifest.background.service_worker,
      manifest.action.default_popup,
      manifest.action.default_icon,
      ...manifest.content_scripts.flatMap((script) => script.js),
    ]) {
      expect(() => readFileSync(join(import.meta.dirname, file))).not.toThrow();
    }
  });
});
