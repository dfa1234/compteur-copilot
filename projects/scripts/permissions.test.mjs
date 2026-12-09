import {describe, expect, it} from 'vitest';
import {permissionsChanged} from './permissions.mjs';

const base = {
  permissions: ['alarms', 'storage'],
  optional_host_permissions: ['https://github.com/*'],
  content_scripts: [{matches: ['https://github.com/settings/copilot'], js: ['reader.js']}],
};

describe('permissionsChanged', () => {
  it('ignores the version, file names and permission order', () => {
    const after = {
      ...base,
      version: '9.9.9',
      permissions: ['storage', 'alarms'],
      content_scripts: [{matches: ['https://github.com/settings/copilot'], js: ['other.js']}],
    };
    expect(permissionsChanged(base, after)).toBe(false);
  });

  it('detects a new permission', () => {
    expect(permissionsChanged(base, {...base, permissions: [...base.permissions, 'tabs']})).toBe(
      true,
    );
  });

  it('detects a new optional host permission', () => {
    const after = {...base, optional_host_permissions: ['https://github.com/*', 'https://x.io/*']};
    expect(permissionsChanged(base, after)).toBe(true);
  });

  it('detects a new content script match', () => {
    const after = {...base, content_scripts: [{matches: ['https://x.io/*'], js: ['reader.js']}]};
    expect(permissionsChanged(base, after)).toBe(true);
  });
});
