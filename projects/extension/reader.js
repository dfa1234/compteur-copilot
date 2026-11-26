function readCounter(page) {
  const account = page
    .querySelector('#settings-header a')
    ?.getAttribute('href')
    ?.match(/^\/([\w-]+)$/)?.[1];
  const creditPattern = /^([\d,]+)(?:\s*\/\s*[\d,]+)?\s+AI credits? used$/i;
  const cyclePattern =
    /\b(?:January|February|March|April|May|June|July|August|September|October|November|December)\s+\d{1,2}\s*[-–—]\s*\d{1,2},\s*\d{4}\b/;
  const rows = Array.from(page.querySelectorAll('li.Box-row')).filter((row) =>
    row.textContent.includes('Usage this cycle'),
  );
  const row = rows.find((candidate) =>
    Array.from(candidate.querySelectorAll('span')).some((span) =>
      creditPattern.test(span.textContent.trim()),
    ),
  );
  const amount =
    row &&
    Array.from(row.querySelectorAll('span'))
      .map((span) => span.textContent.trim().match(creditPattern))
      .find(Boolean);
  const cycle = row?.textContent.match(cyclePattern)?.[0]?.replace(/\s*[-–—]\s*/g, '-');
  const credits = amount && Number(amount[1].replaceAll(',', ''));
  if (!account || !cycle || !Number.isSafeInteger(credits)) {
    throw new Error(
      'GitHub credit count not found. Check that you are signed in and the page is in English.',
    );
  }
  return {account: account.toLowerCase(), cycle, credits};
}

// Also loaded by offscreen.html for parsing only, so act as a content script on github.com alone.
if (
  location.hostname === 'github.com' &&
  typeof chrome !== 'undefined' &&
  chrome.runtime?.onMessage
) {
  chrome.runtime.sendMessage({type: 'sample', ...readCounterSafe(document)}).catch(() => {});
  chrome.runtime.onMessage.addListener((message, sender, respond) => {
    if (message.type !== 'poll') return;
    void (async () => {
      try {
        const response = await fetch('/settings/copilot/features', {
          cache: 'no-store',
          credentials: 'same-origin',
          signal: AbortSignal.timeout(20000),
        });
        if (!response.ok || new URL(response.url).pathname !== '/settings/copilot/features') {
          throw new Error('Copilot settings unavailable. Check that you are signed in to GitHub.');
        }
        const page = new DOMParser().parseFromString(await response.text(), 'text/html');
        respond(readCounterSafe(page));
      } catch (error) {
        respond({error: error.message});
      }
    })();
    return true;
  });
}

function readCounterSafe(page) {
  try {
    return readCounter(page);
  } catch (error) {
    return {error: error.message};
  }
}

// Exposed for unit tests; harmless in the content script isolated world.
globalThis.compteurReader = {readCounter};
