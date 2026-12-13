# Spaces Sidebar

An Arc-style sidebar for Chrome: Spaces, folders and pinned tabs, in Chrome's native side panel.

Arc stops working on December 22, 2026. This extension keeps the part of it that was about people rather than AI: a vertical list of pinned tabs, grouped into Spaces, each of which opens in its own tab.

Not affiliated with The Browser Company.

## What it does

- **Spaces.** Icons at the bottom of the panel, each with its own color. Click or two-finger swipe to switch.
- **Pinned tabs and folders.** Click opens the page in a tab; the next click returns to that same tab instead of opening a duplicate. Closing the tab keeps the pin.
- **Open tabs.** The unpinned tabs of the window sit below the pins. Drag one up to pin it, drag it onto a Space icon to move it there.
- **Tab groups.** Chrome tab groups show up among the open tabs as folders outlined in the group's color. Ctrl/Cmd+click selects several tabs; right-click creates a group from them, adds them to an existing group, ungroups or closes them. Drag a tab onto a group header to add it. The group appears in Chrome's tab strip too.
- **Group by domain.** Right-click a tab and choose "Group tabs by <domain>": every open tab of that site goes into one group (an existing group named after the domain is reused).
- **Tabs opened from a page.** A link opened in a new tab nests under the tab it came from, as in Dia. The parent row shows a counter and collapses its children. Dragging a tab next to a nested one moves it into that block; dragging it elsewhere takes it out. Turn it off in the menu.
- **Split view.** Right-click a tab (or an open pin) and choose "Open side by side with current tab" to put both into Chrome's split view. Needs Chrome 155 or newer.
- **Separate tabs per Space.** Each Space has its own set of open tabs, like in Arc. Switching Spaces swaps the tabs of the window: the tabs of the other Spaces are moved to a minimized "parking" window and brought back, with their state intact, when you return. New tabs belong to the active Space; drag a tab onto a Space icon to move it. Chrome-pinned tabs are shared by all Spaces. Cmd/Ctrl+N opens a new tab in the active Space instead of a new window (a window made by dragging a tab out is left alone). Turn it off in the menu (the parked tabs come back). See "Tabs per Space: how it works" below.
- **Import from Arc.** Drop `StorableSidebar.json` on the panel. Spaces, folders, pinned tabs and Favorites come over. Also imports a standard `bookmarks.html`.
- **Backup.** Export and restore as JSON. Menu, "Auto-backup to Downloads" rewrites `Downloads/SpacesSidebar/spaces-sidebar-backup.json` after a change to your data (at most every 10 minutes, silently, without download popups or history entries; plus one copy per weekday), so removing the extension no longer loses everything. On by default; can be turned off in the menu.
- Search across all Spaces, drag-and-drop ordering, light and dark themes, English and Russian UI.

## Install

The extension is not in the Chrome Web Store. It installs from this repository in about a minute and works in Chrome, Edge, Brave and other Chromium browsers with a side panel (Chrome 116+).

1. Download the code: [spacessidebar-main.zip](https://github.com/kirsantov/spacessidebar/archive/refs/heads/main.zip), or `git clone https://github.com/kirsantov/spacessidebar.git`.
2. Unzip it somewhere permanent. Chrome loads the extension from this folder every time, so do not leave it in Downloads if you clean that up.
3. Open `chrome://extensions`.
4. Turn on **Developer mode** (top right).
5. Click **Load unpacked** and select the unzipped folder, the one that contains `manifest.json`.
6. Pin the extension: puzzle icon in the toolbar, then the pin next to Spaces Sidebar.
7. Click the icon or press Alt+S. The panel opens on the side.

### Tabs per Space: how it works

Chrome has no API to hide tabs, so the extension parks them: tabs of inactive Spaces live in a separate minimized Chrome window, and `chrome.tabs.move` carries them back and forth. A moved tab is the same tab (scroll position, form input, playing audio, logged-in state), unlike close-and-reopen. The trade-offs:

- A minimized window exists while any other Space has tabs. It shows up in the Dock/taskbar and in the window switcher. Don't close it: its tabs go with it (their addresses are kept and reopened when you switch to that Space, but page state is lost).
- If you close the main window and keep the parking window, Chrome stays running with only the parked tabs.
- After a browser restart tab ids change, so the extension keeps a list of tab addresses per Space (in local extension storage, never in the exported backup) and matches the restored tabs to it. If Chrome did not restore the parking window, the other Spaces' tabs are reopened (lazily loaded) when you switch to them.
- The feature acts on the window the panel is open in; other windows are left alone.

### Left or right side

Chrome decides which side the panel opens on, not the extension: the side panel API has no position option. To switch sides, open `chrome://settings/appearance` and set **Side panel** to **Show on left** or **Show on right**. The setting applies to every side panel, and Spaces Sidebar moves at once, no reload needed.

To change the shortcut, open `chrome://extensions/shortcuts`.

### Update

With git: `git pull`, then press the reload arrow on the extension's card in `chrome://extensions`.

Without git: download the zip again, replace the folder contents, press the reload arrow. Always update in place: keep the same folder, replace its contents, press reload. Do not remove the extension, because Chrome erases its data on removal. The extension ID is pinned by the `key` in `manifest.json`, so it stays the same wherever the folder lives. Moving to 0.5.0 changes the ID once (the old one came from the folder path): export a backup from the old copy first, load the new one, then restore. Your Spaces live in the browser's storage, so they survive a reload. Auto-backup to Downloads keeps a restorable file anyway.

### Установка (по-русски)

1. Скачайте [архив](https://github.com/kirsantov/spacessidebar/archive/refs/heads/main.zip) и распакуйте в постоянную папку.
2. Откройте `chrome://extensions`, включите «Режим разработчика».
3. Нажмите «Загрузить распакованное расширение» и выберите папку, в которой лежит `manifest.json`.
4. Закрепите иконку расширения на панели и нажмите её (или Alt+S).

Панель можно поставить слева или справа: откройте `chrome://settings/appearance` и в пункте «Боковая панель» выберите «Показывать слева» или «Показывать справа». Сторону выбирает Chrome, расширение на неё не влияет.

Обновление: не удаляйте расширение! Оставьте ту же папку, замените её содержимое (или `git pull`) и нажмите стрелку перезагрузки на карточке расширения. Spaces хранятся в браузере и при перезагрузке сохраняются; при удалении Chrome стирает их. Включите в меню «Автобэкап в Загрузки» — копия будет лежать в `Загрузки/SpacesSidebar/` и восстанавливается через «Восстановить из бэкапа».

## Importing from Arc

An extension cannot read files outside the browser sandbox, so there is one manual step: give it the file.

| OS | Path |
|---|---|
| macOS | `~/Library/Application Support/Arc/StorableSidebar.json` |
| Windows | `%LOCALAPPDATA%\Packages\TheBrowserCompany.Arc_ttt1ap7aakyb4\LocalCache\Local\Arc\StorableSidebar.json` |

On macOS, `open -R "$HOME/Library/Application Support/Arc/StorableSidebar.json"` reveals the file in Finder; drag it onto the panel. The empty panel shows the same instructions with copy buttons.

The file is parsed locally. If the import finds nothing, the error dialog offers a diagnostics dump that contains only the file's structure (key names and counts, no URLs or titles) — attach it to an issue.

## Limits

- The link between a pin and its tab lives until the browser restarts. After that a pin re-attaches to an open tab only if the URL matches exactly.
- Chrome's own tab strip stays where it is. "Tabs per Space" tidies it with tab groups but cannot hide it.
- Unpinned ("Today") tabs and Arc themes are not imported. Split views become ordinary pins.
- No sync between devices yet; use the JSON backup.

## Development

No build step. Plain JS, Manifest V3.

- `panel.js` — UI and state
- `arc-import.js` — `StorableSidebar.json` and `bookmarks.html` parsers
- `icons.js` — icon set
- `_locales/` — UI strings
- `scripts/pack.sh` — builds a zip with only the extension files

## Privacy

No network requests, no analytics, no accounts. See [PRIVACY.md](PRIVACY.md).

## License

MIT
