import { DEFAULT_CONFIG } from './shared/defaults.js';

const CONTENT_JS = [
  'content/caret-coords.js',
  'content/particles.js',
  'content/power-mode.js',
];

/**
 * Ensure default Power Mode settings exist in chrome.storage.sync
 * and inject content scripts into already-open web tabs.
 */
chrome.runtime.onInstalled.addListener(async () => {
  const existing = await chrome.storage.sync.get(Object.keys(DEFAULT_CONFIG));
  const merged = { ...DEFAULT_CONFIG, ...existing };
  await chrome.storage.sync.set(merged);

  if (merged.enabled) {
    await injectIntoOpenTabs();
  }
});

/**
 * Inject content scripts into open http/https tabs that may have been
 * open before the extension was installed or reloaded.
 */
async function injectIntoOpenTabs() {
  const tabs = await chrome.tabs.query({ url: ['http://*/*', 'https://*/*'] });
  for (const tab of tabs) {
    if (!tab.id) continue;
    try {
      await chrome.scripting.executeScript({
        target: { tabId: tab.id },
        files: CONTENT_JS,
      });
    } catch {
      // Ignore restricted tabs (e.g. Chrome Web Store, discarded tabs)
    }
  }
}

chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
  if (message?.action === 'INJECT_OPEN_TABS') {
    (async () => {
      await injectIntoOpenTabs();
      sendResponse({ ok: true });
    })();
    return true;
  }
  return false;
});
