// Bumps the version in projects/extension/manifest.json: node bump.mjs <patch|minor|major>.
import {readFileSync, writeFileSync} from 'node:fs';
import {join, resolve} from 'node:path';
import {fileURLToPath} from 'node:url';

const manifestPath = join(
  resolve(import.meta.dirname, '../..'),
  'projects/extension/manifest.json',
);
const LEVELS = ['major', 'minor', 'patch'];

export function nextVersion(version, level) {
  const index = LEVELS.indexOf(level);
  if (index === -1) throw new Error(`Level must be one of ${LEVELS.join(', ')}; got "${level}".`);
  const parts = version.split('.').map(Number);
  if (parts.length !== 3 || parts.some((part) => !Number.isInteger(part) || part < 0)) {
    throw new Error(`Version "${version}" is not major.minor.patch.`);
  }
  parts[index] += 1;
  parts.fill(0, index + 1);
  return parts.join('.');
}

export function bumpManifest(level, path = manifestPath) {
  const text = readFileSync(path, 'utf8');
  const {version} = JSON.parse(text);
  const next = nextVersion(version, level);
  // Replace only the version value so the rest of the file keeps its formatting.
  writeFileSync(path, text.replace(`"version": "${version}"`, `"version": "${next}"`));
  return {from: version, to: next};
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const {from, to} = bumpManifest(process.argv[2]);
  console.log(`manifest.json version ${from} -> ${to}`);
}
