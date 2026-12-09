const defaultState = {history: [], limits: {monthly: 0}, sent: {}};
let queue = Promise.resolve();

function run(task) {
  const operation = queue.then(task);
  queue = operation.catch(console.error);
  return operation;
}

async function getState() {
  return {...defaultState, ...(await chrome.storage.local.get('monitor')).monitor};
}

async function commit(state, result) {
  if (result.error || (state.account && result.account !== state.account)) {
    state.error = result.error || 'The GitHub account changed. The last valid reading was kept.';
  } else {
    const time = Date.now();
    state.account = result.account;
    state.history = [...state.history, {time, cycle: result.cycle, credits: result.credits}].filter(
      (sample) => sample.time >= time - 120 * 86400000,
    );
    state.error = '';
  }
  await saveAndCheck(state);
}

async function showNotification(title, message) {
  if ((await chrome.notifications.getPermissionLevel()) !== 'granted') {
    throw new Error('Desktop notifications are blocked for this extension.');
  }
  const id = await chrome.notifications.create({
    type: 'basic',
    iconUrl: chrome.runtime.getURL('icon.png'),
    title,
    message,
    requireInteraction: true,
  });
  const active = await chrome.notifications.getAll();
  if (!active[id]) throw new Error('The browser did not keep the notification active.');
}

async function saveAndCheck(state) {
  const last = state.history.at(-1);
  const limit = state.limits.monthly;
  const reached = Boolean(last && limit > 0 && last.credits >= limit);
  if (!reached) state.notificationError = '';
  await chrome.storage.local.set({monitor: state});

  let badge = '';
  if (last)
    badge = last.credits >= 1000 ? Math.round(last.credits / 1000) + 'k' : String(last.credits);
  if (reached || state.error) badge = '!';
  await chrome.action.setBadgeText({text: badge});
  await chrome.action.setBadgeBackgroundColor({
    color: reached || state.error ? '#ba1a1a' : '#315da8',
  });
  await chrome.action.setTitle({
    title: reached ? 'Copilot monthly threshold reached' : 'compteur-copilot',
  });

  if (!reached || state.error) return;
  const alertKey = last.cycle + ':' + limit;
  if (state.sent.monthly === alertKey) return;

  try {
    await showNotification(
      'Copilot monthly threshold reached',
      last.credits.toLocaleString('en-US') +
        ' AI credits used. Your threshold is ' +
        limit.toLocaleString('en-US') +
        ' AI credits.',
    );
    state.sent = {monthly: alertKey};
    state.notificationError = '';
  } catch (error) {
    state.notificationError = error.message;
  }
  await chrome.storage.local.set({monitor: state});
}

const SETTINGS_URL = 'https://github.com/settings/copilot/features';
const GITHUB_ORIGINS = {origins: ['https://github.com/*']};
const SIGNED_OUT = 'Reconnect to GitHub. The last reading was kept.';

async function parseInOffscreen(html) {
  if (!(await chrome.offscreen.hasDocument())) {
    await chrome.offscreen.createDocument({
      url: 'offscreen.html',
      reasons: ['DOM_PARSER'],
      justification: 'Read the Copilot usage counter from the GitHub settings page.',
    });
  }
  try {
    return await chrome.runtime.sendMessage({target: 'offscreen', type: 'parse', html});
  } finally {
    await chrome.offscreen.closeDocument().catch(() => {});
  }
}

// Background mode: fetch the page from the service worker with the browser's GitHub session cookies.
async function readDirect() {
  let response;
  try {
    response = await fetch(SETTINGS_URL, {
      cache: 'no-store',
      credentials: 'include',
      signal: AbortSignal.timeout(20000),
    });
  } catch {
    return {error: 'GitHub could not be reached. The last reading was kept.'};
  }
  const path = new URL(response.url).pathname;
  if (path === '/login' || path.startsWith('/session') || response.status === 401) {
    return {error: SIGNED_OUT, signedOut: true};
  }
  if (!response.ok || path !== '/settings/copilot/features') {
    return {
      error:
        'Copilot settings unavailable (HTTP ' + response.status + '). The last reading was kept.',
    };
  }
  const html = await response.text();
  // A signed-out page can be served without a redirect; its user-login meta tag is then empty.
  if (/<meta name="user-login" content="">/.test(html)) return {error: SIGNED_OUT, signedOut: true};
  return parseInOffscreen(html);
}

async function readFromTab(tabId) {
  try {
    return await chrome.tabs.sendMessage(tabId, {type: 'poll'});
  } catch {
    return {
      error:
        'Copilot tab unavailable. Enable background mode in the popup, or open the GitHub Copilot settings page.',
    };
  }
}

async function poll() {
  const state = await getState();
  const background = await chrome.permissions.contains(GITHUB_ORIGINS);
  const result = background ? await readDirect() : await readFromTab(state.tabId);
  state.signedOut = Boolean(result?.signedOut);
  await commit(state, result || {error: 'GitHub usage is unavailable.'});
}

async function ensureAlarm() {
  if (!(await chrome.alarms.get('poll'))) await chrome.alarms.create('poll', {periodInMinutes: 15});
}

// Optional Azure DevOps theme sync: its content script runs only while access is granted.
const ADO_ORIGINS = {origins: ['https://dev.azure.com/*', 'https://*.visualstudio.com/*']};
const ADO_SCRIPT = 'ado-theme';

async function syncAdoScript() {
  const enabled = await chrome.permissions.contains(ADO_ORIGINS);
  const registered = await chrome.scripting.getRegisteredContentScripts({ids: [ADO_SCRIPT]});
  if (enabled && !registered.length) {
    await chrome.scripting.registerContentScripts([
      {id: ADO_SCRIPT, matches: ADO_ORIGINS.origins, js: ['ado-theme.js'], runAt: 'document_idle'},
    ]);
  } else if (!enabled && registered.length) {
    await chrome.scripting.unregisterContentScripts({ids: [ADO_SCRIPT]});
  }
}

async function start() {
  await syncAdoScript().catch(console.error);
  await ensureAlarm();
  await run(poll);
}

chrome.runtime.onInstalled.addListener(() => {
  void start();
});
chrome.runtime.onStartup.addListener(() => {
  void start();
});
chrome.permissions.onAdded.addListener(() => {
  void start();
});
chrome.permissions.onRemoved.addListener(() => {
  void syncAdoScript().catch(console.error);
});
chrome.alarms.onAlarm.addListener((alarm) => {
  if (alarm.name === 'poll') void run(poll);
});
chrome.runtime.onMessage.addListener((message, sender, respond) => {
  if (message.target === 'offscreen') return;
  let operation;
  if (message.type === 'sample' && sender.tab?.id !== undefined) {
    operation = run(async () => {
      await ensureAlarm();
      const state = await getState();
      state.tabId = sender.tab.id;
      state.signedOut = Boolean(message.error) && state.signedOut;
      await commit(state, message);
    });
  } else if (message.type === 'refresh') {
    operation = run(poll);
  } else if (message.type === 'limit') {
    operation = run(async () => {
      const {monthly} = message;
      if (!Number.isSafeInteger(monthly) || monthly < 0)
        throw new Error('Enter a whole number of AI credits.');
      const state = await getState();
      state.limits = {monthly};
      await saveAndCheck(state);
    });
  } else if (message.type === 'test') {
    operation = showNotification('compteur-copilot', 'Desktop notification test.');
  } else {
    return;
  }
  operation.then(
    () => respond({ok: true}),
    (error) => respond({error: error.message}),
  );
  return true;
});
