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

/* ---------- вкладки по Spaces: фоновая часть ----------
   Панель может быть закрыта, поэтому новые вкладки относим к активному Space здесь, а ещё держим снимок адресов
   по Spaces (spaceTabs): после перезапуска браузера id вкладок меняются, и панель по снимку восстанавливает,
   какая вкладка какому Space принадлежала. Работает, только когда панель уже один раз «подхватила» сессию (booted). */
let q = Promise.resolve();
const queue = (fn) => { q = q.then(fn).catch((e) => console.warn('Spaces Sidebar: bg', e)); };
const sget = (keys) => chrome.storage.session.get(keys);

chrome.tabs.onCreated.addListener((x) => queue(async () => {
  const { booted, tabSpace = {}, parkWin } = await sget(['booted', 'tabSpace', 'parkWin']);
  if (!booted || x.pinned || x.windowId === parkWin || tabSpace[x.id]) return;
  const { state } = await chrome.storage.local.get('state');
  if (!state || state.settings?.spaceTabs === false || !state.activeSpaceId) return;
  const cur = (await sget('tabSpace')).tabSpace || {};
  if (cur[x.id]) return;
  cur[x.id] = state.activeSpaceId;
  await chrome.storage.session.set({ tabSpace: cur });
}));

let snapTimer;
const snapSoon = () => { clearTimeout(snapTimer); snapTimer = setTimeout(() => queue(snapshot), 1500); };
async function snapshot() {
  const { booted, tabSpace = {} } = await sget(['booted', 'tabSpace']);
  if (!booted) return;
  const out = {};
  const tabs = (await chrome.tabs.query({})).sort((a, b) => a.windowId - b.windowId || a.index - b.index);
  for (const x of tabs) {
    const sid = tabSpace[x.id], url = x.url || x.pendingUrl || '';
    if (x.pinned || !sid || !url || BLANK.test(url)) continue;
    (out[sid] = out[sid] || []).push(url);
  }
  await chrome.storage.local.set({ spaceTabs: out });
}
chrome.tabs.onCreated.addListener(snapSoon);
chrome.tabs.onUpdated.addListener((id, ch) => { if (ch.url) snapSoon(); });
chrome.tabs.onRemoved.addListener((id, info) => { if (!info.isWindowClosing) snapSoon(); });   // при закрытии окна/браузера снимок не трогаем
chrome.storage.onChanged.addListener((ch, area) => { if (area === 'session' && ch.tabSpace) snapSoon(); });

// окно-парковку закрыли вручную: вкладки пропали, но их адреса есть в снимке — превращаем в «призраков», откроем при переключении
chrome.windows.onRemoved.addListener((wid) => queue(async () => {
  const { parkWin, booted } = await sget(['parkWin', 'booted']);
  if (!booted || parkWin == null || parkWin !== wid) return;
  await chrome.storage.session.set({ parkWin: null });
  const { state, spaceTabs = {}, spaceGhosts = {} } = await chrome.storage.local.get(['state', 'spaceTabs', 'spaceGhosts']);
  if (!state) return;
  for (const [sid, urls] of Object.entries(spaceTabs)) if (sid !== state.activeSpaceId) spaceGhosts[sid] = [...(spaceGhosts[sid] || []), ...urls];
  await chrome.storage.local.set({ spaceGhosts });
}));
