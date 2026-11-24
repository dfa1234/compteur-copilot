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
    state.history = [...state.history, {time, cycle: result.cycle, credits: result.credits}]
      .filter(sample => sample.time >= time - 120 * 86400000);
    state.error = '';
  }
  await saveAndCheck(state);
}

async function showNotification(title, message) {
  if (await chrome.notifications.getPermissionLevel() !== 'granted') {
    throw new Error('Desktop notifications are blocked for this extension.');
  }
  const id = await chrome.notifications.create({
    type: 'basic',
    iconUrl: chrome.runtime.getURL('icon.png'),
    title,
    message,
    requireInteraction: true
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
  if (last) badge = last.credits >= 1000 ? Math.round(last.credits / 1000) + 'k' : String(last.credits);
  if (reached || state.error) badge = '!';
  await chrome.action.setBadgeText({text: badge});
  await chrome.action.setBadgeBackgroundColor({color: reached || state.error ? '#ba1a1a' : '#315da8'});
  await chrome.action.setTitle({title: reached ? 'Copilot monthly threshold reached' : 'compteur-copilot'});

  if (!reached || state.error) return;
  const alertKey = last.cycle + ':' + limit;
  if (state.sent.monthly === alertKey) return;

  try {
    await showNotification('Copilot monthly threshold reached',
      last.credits.toLocaleString('en-US') + ' AI credits used. Your threshold is ' +
      limit.toLocaleString('en-US') + ' AI credits.');
    state.sent = {monthly: alertKey};
    state.notificationError = '';
  } catch (error) {
    state.notificationError = error.message;
  }
  await chrome.storage.local.set({monitor: state});
}

async function poll() {
  const state = await getState();
  let result;
  try {
    result = await chrome.tabs.sendMessage(state.tabId, {type: 'poll'});
  } catch {
    result = {error: 'Copilot tab unavailable. Open or reload the GitHub Copilot settings page.'};
  }
  await commit(state, result || {error: 'GitHub usage is unavailable.'});
}

async function ensureAlarm() {
  if (!(await chrome.alarms.get('poll'))) await chrome.alarms.create('poll', {periodInMinutes: 15});
}

chrome.runtime.onInstalled.addListener(() => { void ensureAlarm(); });
chrome.runtime.onStartup.addListener(() => { void ensureAlarm(); });
chrome.alarms.onAlarm.addListener(alarm => {
  if (alarm.name === 'poll') void run(poll);
});
chrome.runtime.onMessage.addListener((message, sender, respond) => {
  let operation;
  if (message.type === 'sample' && sender.tab?.id !== undefined) {
    operation = run(async () => {
      await ensureAlarm();
      const state = await getState();
      state.tabId = sender.tab.id;
      await commit(state, message);
    });
  } else if (message.type === 'refresh') {
    operation = run(poll);
  } else if (message.type === 'limit') {
    operation = run(async () => {
      const {monthly} = message;
      if (!Number.isSafeInteger(monthly) || monthly < 0) throw new Error('Enter a whole number of AI credits.');
      const state = await getState();
      state.limits = {monthly};
      await saveAndCheck(state);
    });
  } else if (message.type === 'test') {
    operation = showNotification('compteur-copilot', 'Desktop notification test.');
  } else {
    return;
  }
  operation.then(() => respond({ok: true}), error => respond({error: error.message}));
  return true;
});


