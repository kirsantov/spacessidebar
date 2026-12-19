chrome.sidePanel.setPanelBehavior({ openPanelOnActionClick: true }).catch(() => {});

// Запоминаем, с какой вкладки открыта новая (ссылкой в новой вкладке). Панель может быть закрыта,
// поэтому пишем здесь, в session storage.
let openers = null, chain = Promise.resolve();
function edit(fn) {
  chain = chain.then(async () => {
    if (!openers) openers = (await chrome.storage.session.get('openers')).openers || {};
    fn(openers);
    await chrome.storage.session.set({ openers });
  }).catch((e) => console.warn('Spaces Sidebar: openers', e));
}
// Только вкладки, которые открыла сама страница: ссылка с target=_blank, Ctrl/Cmd+клик, клик колесом,
// window.open. tabs.onCreated не годится: Chrome ставит openerTabId = активная вкладка почти любой новой
// вкладке (закладки Chrome, вкладки от расширений), и они вкладывались под то, что было открыто.
chrome.webNavigation.onCreatedNavigationTarget.addListener(({ sourceTabId, tabId }) => {
  if (sourceTabId > 0 && tabId > 0 && sourceTabId !== tabId) edit((o) => { o[tabId] = sourceTabId; });
});
chrome.tabs.onRemoved.addListener((id) => edit((o) => {
  // дети закрытой вкладки переходят к её родителю
  for (const k of Object.keys(o)) if (o[k] === id) { if (o[id]) o[k] = o[id]; else delete o[k]; }
  delete o[id];
}));
