// Publishes the packaged extension as a GitHub release (tag v<version>).
// Use --dry-run to verify everything without publishing.
import {execFileSync} from 'node:child_process';
import {packageExtension} from './package.mjs';

const dryRun = process.argv.includes('--dry-run');
const {version, output} = packageExtension();
const tag = `v${version}`;
const gh = (...args) =>
  execFileSync('gh', args, {encoding: 'utf8', stdio: ['ignore', 'pipe', 'inherit']});

function releaseExists() {
  try {
    gh('release', 'view', tag);
    return true;
  } catch {
    return false;
  }
}

if (releaseExists()) {
  console.log(`Release ${tag} already exists; bump the version in manifest.json to publish again.`);
  process.exit(dryRun ? 0 : 1);
}
if (dryRun) {
  console.log(`[dry-run] Would create release ${tag} with ${output}`);
  process.exit(0);
}
const url = gh(
  'release',
  'create',
  tag,
  output,
  '--title',
  tag,
  '--generate-notes',
  '--target',
  'main',
).trim();
console.log(`Published ${url}`);
