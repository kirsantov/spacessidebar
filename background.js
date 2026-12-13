chrome.sidePanel.setPanelBehavior({ openPanelOnActionClick: true }).catch(() => {});

// Запоминаем, с какой вкладки открыта новая (ссылкой в новой вкладке). Chrome со временем
// «забывает» openerTabId, а панель может быть закрыта — поэтому пишем сами, в session storage.
let openers = null, chain = Promise.resolve();
function edit(fn) {
  chain = chain.then(async () => {
    if (!openers) openers = (await chrome.storage.session.get('openers')).openers || {};
    fn(openers);
    await chrome.storage.session.set({ openers });
  }).catch((e) => console.warn('Spaces Sidebar: openers', e));
}
// Chrome ставит openerTabId и пустым новым вкладкам, открытым поверх активной (Ctrl+T и т. п.),
// поэтому вкладку с about:blank или страницей новой вкладки за «открытую со страницы» не считаем.
const BLANK = /^(about:blank|about:newtab|chrome:\/\/new-?tab|chrome-search:|edge:\/\/newtab|brave:\/\/newtab)/i;
chrome.tabs.onCreated.addListener((x) => {
  if (x.openerTabId && !BLANK.test(x.pendingUrl || x.url || '')) edit((o) => { o[x.id] = x.openerTabId; });
});
chrome.tabs.onRemoved.addListener((id) => edit((o) => {
  // дети закрытой вкладки переходят к её родителю
  for (const k of Object.keys(o)) if (o[k] === id) { if (o[id]) o[k] = o[id]; else delete o[k]; }
  delete o[id];
}));
