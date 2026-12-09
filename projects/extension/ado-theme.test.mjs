import {readFileSync} from 'node:fs';
import {join} from 'node:path';
import {beforeAll, describe, expect, it} from 'vitest';

let adoSettingsUrl;
let adoTargetTheme;

beforeAll(async () => {
  await import('./ado-theme.js');
  ({adoSettingsUrl, adoTargetTheme} = globalThis.compteurAdoTheme);
});

const LIGHT = 'ms.vss-web.vsts-theme';
const DARK = 'ms.vss-web.vsts-theme-dark';

describe('adoSettingsUrl', () => {
  it('scopes dev.azure.com to the organization in the path', () => {
    expect(adoSettingsUrl('https://dev.azure.com/contoso/Project/_boards?x=1')).toBe(
      'https://dev.azure.com/contoso/_apis/Settings/Entries/globalme?api-version=7.1-preview.1',
    );
  });

  it('uses the origin for a visualstudio.com organization', () => {
    expect(adoSettingsUrl('https://contoso.visualstudio.com/Project')).toBe(
      'https://contoso.visualstudio.com/_apis/Settings/Entries/globalme?api-version=7.1-preview.1',
    );
  });

  it('returns undefined on the dev.azure.com root', () => {
    expect(adoSettingsUrl('https://dev.azure.com/')).toBeUndefined();
  });
});

describe('adoTargetTheme', () => {
  it('switches between Light and Dark to match the system', () => {
    expect(adoTargetTheme(LIGHT, true)).toBe(DARK);
    expect(adoTargetTheme(DARK, false)).toBe(LIGHT);
  });

  it('changes nothing when the theme already matches', () => {
    expect(adoTargetTheme(DARK, true)).toBeUndefined();
    expect(adoTargetTheme(LIGHT, false)).toBeUndefined();
  });

  it('keeps a high contrast or unknown theme', () => {
    expect(adoTargetTheme('ms.vss-web.vsts-theme-hc-dark', false)).toBeUndefined();
    expect(adoTargetTheme(undefined, true)).toBeUndefined();
  });
});

describe('manifest', () => {
  const manifest = JSON.parse(readFileSync(join(import.meta.dirname, 'manifest.json'), 'utf8'));

  it('keeps Azure DevOps access optional', () => {
    expect(manifest.host_permissions).toBeUndefined();
    expect(manifest.optional_host_permissions).toEqual(
      expect.arrayContaining(['https://dev.azure.com/*', 'https://*.visualstudio.com/*']),
    );
  });
});
