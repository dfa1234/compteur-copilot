// Tells whether the manifest permissions changed since a git ref: node permissions.mjs <ref>.
// Prints "true" or "false". A change needs the store Privacy tab updated before submission.
import {execFileSync} from 'node:child_process';
import {readFileSync} from 'node:fs';
import {join, resolve} from 'node:path';
import {fileURLToPath} from 'node:url';

const root = resolve(import.meta.dirname, '../..');
const MANIFEST = 'projects/extension/manifest.json';
const FIELDS = [
  'permissions',
  'optional_permissions',
  'host_permissions',
  'optional_host_permissions',
];

const sorted = (values = []) => [...values].sort();
const contentScriptMatches = (manifest) =>
  sorted((manifest.content_scripts || []).flatMap((script) => script.matches || []));

export function permissionsChanged(before, after) {
  return (
    FIELDS.some(
      (field) => JSON.stringify(sorted(before[field])) !== JSON.stringify(sorted(after[field])),
    ) ||
    JSON.stringify(contentScriptMatches(before)) !== JSON.stringify(contentScriptMatches(after))
  );
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const ref = process.argv[2];
  if (!ref) throw new Error('Usage: node permissions.mjs <git ref>');
  const before = JSON.parse(
    execFileSync('git', ['show', `${ref}:${MANIFEST}`], {cwd: root, encoding: 'utf8'}),
  );
  const after = JSON.parse(readFileSync(join(root, MANIFEST), 'utf8'));
  console.log(String(permissionsChanged(before, after)));
}
