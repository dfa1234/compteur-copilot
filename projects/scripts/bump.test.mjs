import {mkdtempSync, readFileSync, writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {describe, expect, it} from 'vitest';
import {bumpManifest, nextVersion} from './bump.mjs';

describe('nextVersion', () => {
  it('bumps each level and resets the lower ones', () => {
    expect(nextVersion('1.2.3', 'patch')).toBe('1.2.4');
    expect(nextVersion('1.2.3', 'minor')).toBe('1.3.0');
    expect(nextVersion('1.2.3', 'major')).toBe('2.0.0');
  });

  it('rejects an unknown level or a malformed version', () => {
    expect(() => nextVersion('1.2.3', 'build')).toThrow(/Level/);
    expect(() => nextVersion('1.2', 'patch')).toThrow(/major.minor.patch/);
  });
});

describe('bumpManifest', () => {
  it('rewrites only the version value', () => {
    const path = join(mkdtempSync(join(tmpdir(), 'bump-')), 'manifest.json');
    writeFileSync(
      path,
      '{\n  "name": "x",\n  "version": "1.2.0",\n  "icons": {"64": "icon.png"}\n}\n',
    );
    expect(bumpManifest('minor', path)).toEqual({from: '1.2.0', to: '1.3.0'});
    expect(readFileSync(path, 'utf8')).toBe(
      '{\n  "name": "x",\n  "version": "1.3.0",\n  "icons": {"64": "icon.png"}\n}\n',
    );
  });
});
