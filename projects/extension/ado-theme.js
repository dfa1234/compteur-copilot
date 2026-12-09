// Optional Azure DevOps theme sync. Azure DevOps stores the theme as a user setting and ignores
// prefers-color-scheme, so this content script switches that setting between Light and Dark to
// follow the system. A high contrast theme, or any other theme, is left untouched.
const ADO_LIGHT = 'ms.vss-web.vsts-theme';
const ADO_DARK = 'ms.vss-web.vsts-theme-dark';
const ADO_THEME_KEY = 'WebPlatform/Theme';

// dev.azure.com/{organization}/... or {organization}.visualstudio.com/...
function adoSettingsUrl(url) {
  const {origin, hostname, pathname} = new URL(url);
  const organization = hostname === 'dev.azure.com' ? pathname.split('/')[1] : '';
  if (hostname === 'dev.azure.com' && !organization) return undefined;
  const base = organization ? origin + '/' + organization : origin;
  return base + '/_apis/Settings/Entries/globalme?api-version=7.1-preview.1';
}

// The theme to save, or undefined when nothing must change.
function adoTargetTheme(current, systemDark) {
  if (current !== ADO_LIGHT && current !== ADO_DARK) return undefined;
  const wanted = systemDark ? ADO_DARK : ADO_LIGHT;
  return current === wanted ? undefined : wanted;
}

async function syncAdoTheme() {
  const url = adoSettingsUrl(location.href);
  if (!url) return;
  const headers = {Accept: 'application/json', 'X-TFS-FedAuthRedirect': 'Suppress'};
  const response = await fetch(url, {headers, cache: 'no-store'});
  if (!response.ok) return;
  const current = (await response.json()).value?.[ADO_THEME_KEY];
  const target = adoTargetTheme(current, matchMedia('(prefers-color-scheme: dark)').matches);
  if (!target) {
    sessionStorage.removeItem('compteur-ado-theme');
    return;
  }
  // Never reload twice in a row for the same theme, in case the page keeps serving the old one.
  if (sessionStorage.getItem('compteur-ado-theme') === target) return;
  const saved = await fetch(url, {
    method: 'PATCH',
    headers: {...headers, 'Content-Type': 'application/json'},
    body: JSON.stringify({[ADO_THEME_KEY]: target}),
  });
  if (!saved.ok) return;
  sessionStorage.setItem('compteur-ado-theme', target);
  // Azure DevOps applies a saved theme on the next load. Unsaved forms still get their own prompt.
  location.reload();
}

if (
  /(^|\.)(dev\.azure\.com|visualstudio\.com)$/.test(location.hostname) &&
  typeof chrome !== 'undefined' &&
  chrome.runtime?.id
) {
  const run = () => syncAdoTheme().catch(() => {});
  void run();
  matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => {
    sessionStorage.removeItem('compteur-ado-theme');
    void run();
  });
}

// Exposed for unit tests; harmless in the content script isolated world.
globalThis.compteurAdoTheme = {adoSettingsUrl, adoTargetTheme};
