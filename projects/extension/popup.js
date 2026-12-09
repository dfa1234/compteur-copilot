const byId = (id) => document.getElementById(id);
const format = new Intl.NumberFormat('en-US');
const formatUSD = new Intl.NumberFormat('en-US', {style: 'currency', currency: 'USD'});
const utcDay = (timestamp) => new Date(timestamp).toISOString().slice(0, 10);

async function load() {
  const {monitor} = await chrome.storage.local.get('monitor');
  return monitor || {};
}

const GITHUB_ORIGINS = {origins: ['https://github.com/*']};

async function renderMode() {
  const enabled = await chrome.permissions.contains(GITHUB_ORIGINS);
  byId('background').hidden = enabled;
  byId('mode').textContent = enabled
    ? 'Background mode: checks every 15 minutes while the browser is running, even with no GitHub tab open.'
    : 'Checks every 15 minutes while the GitHub settings tab is open and signed in.';
}

const ADO_ORIGINS = {origins: ['https://dev.azure.com/*', 'https://*.visualstudio.com/*']};

async function renderAdo() {
  const enabled = await chrome.permissions.contains(ADO_ORIGINS);
  byId('ado-mode').textContent = enabled
    ? 'Azure DevOps switches between Light and Dark with the system. A high contrast theme is kept.'
    : 'Make Azure DevOps follow the system light or dark mode.';
  byId('ado-toggle').textContent = enabled ? 'Turn off' : 'Follow system theme';
  byId('ado-toggle').className = enabled ? '' : 'primary';
}

function render(state) {
  byId('reconnect').hidden = !state.signedOut;
  const history = state.history || [];
  const last = history.at(-1);
  const status = [state.error];
  if (last) {
    byId('total').textContent = format.format(last.credits) + ' AI credits';
    byId('cycle').textContent =
      formatUSD.format(last.credits / 100) + ' gross usage · ' + last.cycle;
    const limit = state.limits?.monthly;
    byId('threshold').textContent =
      limit > 0 && last.credits >= limit
        ? 'Monthly threshold reached. ' + format.format(limit) + ' AI credits.'
        : '';
    const timestamp = new Date(last.time).toLocaleString('en-US');
    status.push('Last checked ' + timestamp + '.');
    if (Date.now() - last.time > 30 * 60000)
      status.push('This reading is more than 30 minutes old.');
    if (state.notificationError) status.push(state.notificationError);
  } else {
    status.push('Waiting for the first GitHub reading.');
  }
  byId('status').textContent = status.filter(Boolean).join(' ');

  const days = new Map(history.map((sample) => [utcDay(sample.time), sample.credits]));
  const rows = Array.from(days)
    .slice(-7)
    .reverse()
    .map(([day, credits]) => {
      const row = document.createElement('tr');
      row.insertCell().textContent = day;
      row.insertCell().textContent = format.format(credits);
      return row;
    });
  byId('history').replaceChildren(...rows);
}

async function command(message, success) {
  try {
    const response = await chrome.runtime.sendMessage(message);
    if (!response?.ok) throw new Error(response?.error || 'No response from the extension.');
    byId('feedback').textContent = success || '';
    render(await load());
  } catch (error) {
    byId('feedback').textContent = error.message;
  }
}

byId('refresh').onclick = () => command({type: 'refresh'});
byId('enable').onclick = async () => {
  try {
    // The background service worker starts a reading as soon as access is granted.
    if (!(await chrome.permissions.request(GITHUB_ORIGINS))) {
      byId('feedback').textContent = 'Access to github.com was not granted.';
    }
  } catch (error) {
    byId('feedback').textContent = error.message;
  }
  await renderMode();
};
byId('ado-toggle').onclick = async () => {
  try {
    // The background service worker registers or removes the content script on the change.
    if (await chrome.permissions.contains(ADO_ORIGINS)) {
      await chrome.permissions.remove(ADO_ORIGINS);
    } else if (await chrome.permissions.request(ADO_ORIGINS)) {
      byId('feedback').textContent = 'Reload open Azure DevOps tabs to apply the system theme.';
    } else {
      byId('feedback').textContent = 'Access to Azure DevOps was not granted.';
    }
  } catch (error) {
    byId('feedback').textContent = error.message;
  }
  await renderAdo();
};
byId('test').onclick = () =>
  command(
    {type: 'test'},
    'The browser accepted the test. If no banner appeared, check Windows notification settings.',
  );
byId('limits').onsubmit = (event) => {
  event.preventDefault();
  void command({type: 'limit', monthly: byId('monthly').valueAsNumber}, 'Threshold saved.');
};
chrome.storage.onChanged.addListener((changes) => {
  if (changes.monitor) render(changes.monitor.newValue || {});
});
void load().then((state) => {
  byId('monthly').value = state.limits?.monthly || 0;
  render(state);
});
void renderMode();
void renderAdo();
