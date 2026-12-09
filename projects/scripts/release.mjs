// Starts the Release workflow on GitHub: npm run release -- <patch|minor|major>.
// The workflow bumps, verifies, publishes the GitHub release and uploads to the Chrome Web Store.
import {execFileSync} from 'node:child_process';

const LEVELS = ['patch', 'minor', 'major'];
const level = process.argv[2];
if (!LEVELS.includes(level)) {
  console.error(`Usage: npm run release -- <${LEVELS.join('|')}>`);
  process.exit(1);
}
execFileSync('gh', ['workflow', 'run', 'release.yml', '--ref', 'main', '-f', `level=${level}`], {
  stdio: 'inherit',
});
console.log('Release started. Follow it with: gh run watch');
