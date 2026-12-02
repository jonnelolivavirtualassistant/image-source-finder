importScripts('engines.js');

// Right-click any image on a page -> search it by URL.
chrome.runtime.onInstalled.addListener(() => {
  chrome.contextMenus.create({ id: 'root', title: 'Find image source', contexts: ['image'] });
  chrome.contextMenus.create({ id: 'all', parentId: 'root', title: 'All engines', contexts: ['image'] });
  for (const [id, e] of Object.entries(ENGINES)) {
    chrome.contextMenus.create({ id, parentId: 'root', title: e.label, contexts: ['image'] });
  }
});

chrome.contextMenus.onClicked.addListener(async (info, tab) => {
  const src = info.srcUrl;
  if (!src) return;

  // data:/blob: images can't be searched by URL — hand them to the upload flow instead.
  if (!/^https?:/i.test(src)) {
    await chrome.action.openPopup().catch(() => {});
    return;
  }

  const ids = info.menuItemId === 'all' ? Object.keys(ENGINES) : [info.menuItemId];
  let index = (tab?.index ?? 0) + 1;
  for (const id of ids) {
    try {
      await chrome.tabs.create({ url: ENGINES[id].byUrl(src), index: index++, active: id === ids[0] });
    } catch (err) {
      console.error(`Failed to open ${id}:`, err);
    }
  }
});
