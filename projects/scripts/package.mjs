// Builds dist/compteur-copilot-<version>.zip from projects/extension (excluding tests and tooling).
import {mkdirSync, readdirSync, readFileSync, writeFileSync} from 'node:fs';
import {join, resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {zipSync} from 'fflate';

const root = resolve(import.meta.dirname, '../..');
const source = join(root, 'projects/extension');
const excluded = /(\.test\.mjs|\.config\.mjs|project\.json)$/;

export function packageExtension() {
  const manifest = JSON.parse(readFileSync(join(source, 'manifest.json'), 'utf8'));
  const files = {};
  for (const entry of readdirSync(source, {withFileTypes: true})) {
    if (entry.isFile() && !excluded.test(entry.name)) {
      files[entry.name] = new Uint8Array(readFileSync(join(source, entry.name)));
    }
  }
  const output = join(root, 'dist', `compteur-copilot-${manifest.version}.zip`);
  mkdirSync(join(root, 'dist'), {recursive: true});
  writeFileSync(output, zipSync(files, {mtime: new Date(2020, 0, 1)}));
  return {version: manifest.version, output, files: Object.keys(files)};
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const result = packageExtension();
  console.log(`Packaged ${result.files.length} files into ${result.output}`);
}
