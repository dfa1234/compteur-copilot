// Parses the GitHub settings HTML fetched by the service worker, which has no DOMParser.
chrome.runtime.onMessage.addListener((message, sender, respond) => {
  if (message.target !== 'offscreen' || message.type !== 'parse') return;
  const page = new DOMParser().parseFromString(message.html, 'text/html');
  respond(readCounterSafe(page));
});
