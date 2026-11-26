// An unpacked extension has no dev server: the browser loads the folder directly.
console.log(
  [
    'Local development:',
    '1. Open chrome://extensions or edge://extensions and enable Developer mode.',
    '2. Click Load unpacked and select projects/extension.',
    '3. After each change, click Reload on the extension card.',
  ].join('\n'),
);
