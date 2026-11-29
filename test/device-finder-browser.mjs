import assert from 'node:assert/strict';
import { once } from 'node:events';
import http from 'node:http';
import { fileURLToPath } from 'node:url';
import { build } from 'esbuild';
import { chromium, webkit } from 'playwright-core';

const fixture = `<!doctype html>
<html lang="he" dir="rtl" style="color-scheme:dark"><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<style>
  * { box-sizing: border-box; }
  body { margin: 0; font: 16px system-ui; background: #293f3a; color: white; }
  [hidden] { display: none !important; }
  #modal { margin: 12px; padding: 10px; border: 1px solid #738881; border-radius: 24px; max-height: calc(100dvh - 24px); overflow: auto; }
  ha-icon { display: inline-block; width:20px; height:20px; }
</style>
<main id="modal"></main>
<script type="module" src="/fixture.js"></script>`;

const script = `
import { createDeviceFinder, getFinderFavorites, isFinderFavorite, toggleFinderFavorite } from './src/device-finder.js';
import { createHomeNavigation, createRoomFavorites, createFavoriteButton, navigationStyles } from './src/home-navigation.js';
const rooms = [{ id: 'kitchen', name: 'מטבח' }, { id: 'garden', name: 'גינה' }];
const devices = [
  { room: 'kitchen', entity: 'cover.kitchen', name: 'תריס שמאל', available: false },
  { room: 'garden', entity: 'light.garden', name: 'מנורת גינה' },
  ...Array.from({length: 55}, (_, i) => ({ room:'garden', entity:'light.garden_' + i, name:'מנורה ' + i })),
];
let finder;
const modal = document.querySelector('#modal');
const navigationStyle = document.createElement('style');
navigationStyle.textContent = navigationStyles;
document.head.append(navigationStyle);
window.opens = [];
window.mount = (userId, scope = 'bayit-home', state) => {
  finder?.dispose();
  finder = createDeviceFinder({ ownerDocument: document, locale: 'he', scope, userId, state,
    getEntries: () => ({ rooms, devices }),
    onRoom: (room, source) => opens.push([room, source.isConnected]),
    onDevice: (room, entity, source) => opens.push([room, entity, source.isConnected]),
  });
  modal.replaceChildren(finder.element);
};
window.dropCover = () => {
  devices.shift();
  finder.refresh();
};
const options = { ownerDocument:document, locale:'he', scope:'bayit-home', userId:'alice', inventory:{ rooms, devices } };
const openFavorite = (entry, source) => opens.push(['favorite', entry.key, source.isConnected]);
const renderIcon = glyph => {
  const element = document.createElement('ha-icon');
  element.setAttribute('icon', glyph);
  element.setAttribute('data-test-icon-renderer', '');
  return element;
};
window.showSwitcher = () => {
  finder?.dispose();
  const screens = [{ name:'לוח שנה', id:'calendar', kind:'calendar' }, { name:'חיישנים', id:'sensors', kind:'link' }];
  modal.replaceChildren(createHomeNavigation({ ...options, renderIcon, screens, favorites:getFinderFavorites(options),
    onFinder: (source, event, mode) => mount('alice', 'bayit-home', { mode }),
    onScreen: (item, source) => opens.push(['screen', item.id, source.isConnected]),
    onFavorite:openFavorite,
  }));
};
window.showRoom = () => {
  finder?.dispose();
  const target = { ...options, roomId:'kitchen', entityId:'cover.kitchen' };
  const favorites = document.createElement('div');
  const update = () => {
    const section = createRoomFavorites({ ...options, renderIcon, favorites:getFinderFavorites(target), onFavorite:openFavorite });
    favorites.replaceChildren(...(section ? [section] : []));
  };
  const pin = createFavoriteButton({ ...options, name:'תריס שמאל', pressed:isFinderFavorite(target), onToggle() {
    const pressed = toggleFinderFavorite(target);
    update();
    return pressed;
  } });
  update();
  modal.replaceChildren(pin, favorites);
};
mount('alice');`;

const { outputFiles: [{ contents: moduleSource }] } = await build({
  stdin: { contents: script, resolveDir: fileURLToPath(new URL('../', import.meta.url)) },
  bundle: true, format: 'esm', write: false,
});

const server = http.createServer((request, response) => {
  if (request.url === '/fixture.js') {
    response.writeHead(200, { 'Content-Type': 'text/javascript; charset=utf-8' }).end(moduleSource);
  } else response.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' }).end(fixture);
});
server.listen(0, '127.0.0.1');
await once(server, 'listening');

try {
  for (const launcher of [chromium, webkit]) {
    const browser = await launcher.launch();
    try {
      const page = await browser.newPage({ viewport: { width: 320, height: 812 }, isMobile: true, hasTouch: true });
      const errors = [];
      page.on('pageerror', error => errors.push(error.message));
      const address = 'http://127.0.0.1:' + server.address().port;
      await page.goto(address);
      const search = page.getByRole('searchbox', { name: 'חיפוש חדר או מכשיר' });
      const favorites = page.getByRole('button', { name: 'מועדפים', exact: true });
      const all = page.getByRole('button', { name: 'הכול', exact: true });
      const open = page.locator('.device-finder-open');
      const cover = open.filter({ hasText: 'תריס שמאל' });
      const pinCover = page.getByRole('button', { name: 'מועדף · תריס שמאל · מטבח' });

      await search.waitFor();
      assert.equal(await open.count(), 24, 'long inventory is paged');
      const more = page.getByRole('button', { name: 'הצגת פריטים נוספים' });
      const focusKey = () => page.evaluate(() => document.activeElement?.dataset.finderFocus);
      const inView = control => control.evaluate(element => {
        const row = element.getBoundingClientRect();
        const viewport = document.querySelector('#modal').getBoundingClientRect();
        return row.top >= viewport.top && row.bottom <= viewport.bottom;
      });
      await more.press('Enter');
      assert.equal(await open.count(), 48, 'keyboard paging exposes the next destinations');
      assert.equal(await focusKey(), 'device/garden/light.garden_20/open', 'keyboard paging moves to the first new result');
      assert.equal(await inView(open.nth(24)), true);
      await page.keyboard.press('Tab');
      assert.equal(await focusKey(), 'device/garden/light.garden_20/pin');
      await more.tap();
      assert.equal(await open.count(), 59, 'touch paging exposes the remaining destinations');
      assert.equal(await focusKey(), 'device/garden/light.garden_44/open', 'the final page reveals the first new result');
      assert.equal(await inView(open.nth(48)), true);
      assert.equal(await more.count(), 0);
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), 320);
      assert.ok((await pinCover.boundingBox()).width >= 44);
      await search.fill('תריס במטבח');
      assert.equal(await open.count(), 1);
      assert.match(await cover.innerText(), /לא זמין/);
      await search.press('Enter');
      assert.equal(await focusKey(), 'device/kitchen/cover.kitchen/open', 'Search moves focus to the first result');
      assert.equal(await inView(cover), true);
      assert.deepEqual(await page.evaluate(() => opens), [], 'Search never opens a result automatically');
      await page.keyboard.press('Enter');
      assert.deepEqual(await page.evaluate(() => opens), [['kitchen', 'cover.kitchen', true]]);
      await search.fill('room that does not exist');
      await search.press('Enter');
      assert.equal(await search.evaluate(input => input === document.activeElement), true);
      assert.equal(await open.count(), 0);
      await search.fill('תריס במטבח');
      await pinCover.click();
      assert.equal(await pinCover.getAttribute('aria-pressed'), 'true');
      assert.deepEqual(await page.evaluate(() => opens), [['kitchen', 'cover.kitchen', true]], 'pinning does not open or call a device');
      await page.getByRole('button', { name: 'ניקוי החיפוש' }).click();
      assert.equal(await search.inputValue(), '');
      await favorites.click();
      assert.equal(await open.count(), 1);

      await page.reload();
      await favorites.click();
      assert.equal(await open.count(), 1, 'favorites survive a reload');
      await page.evaluate(() => mount('bob'));
      await favorites.click();
      assert.equal(await open.count(), 0, 'favorites are isolated per user');
      await page.evaluate(() => mount('alice', 'another-dashboard'));
      await favorites.click();
      assert.equal(await open.count(), 0, 'favorites are isolated per dashboard');
      await page.evaluate(() => mount('alice'));
      await favorites.click();
      assert.equal(await open.count(), 1);
      await page.evaluate(() => showSwitcher());
      const screens = page.locator('.navigation-screens button');
      assert.equal(await page.locator('.home-navigation ha-icon[data-test-icon-renderer]').count(), 5);
      assert.deepEqual(await screens.allTextContents(), ['לוח שנה', 'חיישנים']);
      assert.equal(await screens.nth(0).getAttribute('aria-haspopup'), 'dialog');
      assert.equal(await screens.nth(1).getAttribute('aria-haspopup'), null);
      await screens.nth(0).tap();
      await page.locator('.navigation-favorites button').tap();
      assert.deepEqual(await page.evaluate(() => opens.slice(-2)), [
        ['screen','calendar',true], ['favorite','device/kitchen/cover.kitchen',true],
      ]);
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), 320);

      await page.evaluate(() => showRoom());
      const roomPin = page.getByRole('button', { name:'מועדף · תריס שמאל', exact:true });
      assert.equal(await roomPin.getAttribute('aria-pressed'), 'true');
      assert.equal(await page.locator('.room-favorites button').count(), 1);
      assert.equal(await page.locator('.room-favorites ha-icon[data-test-icon-renderer]').count(), 1);
      await roomPin.tap();
      assert.equal(await page.locator('.room-favorites').count(), 0);
      await roomPin.tap();
      assert.equal(await roomPin.getAttribute('aria-pressed'), 'true');
      await page.evaluate(() => showSwitcher());
      await page.getByRole('button', { name:'חיפוש חדרים ומכשירים', exact:true }).tap();
      await favorites.tap();
      assert.equal(await open.count(), 1, 'room and switcher entries read the same Finder pin');
      await page.evaluate(() => dropCover());
      assert.equal(await open.count(), 0, 'a removed entry cannot leak through favorites');
      await all.click();
      await open.filter({ hasText: /^מטבח$/ }).click();
      assert.deepEqual(await page.evaluate(() => opens.at(-1)), ['kitchen', true]);
      assert.deepEqual(errors, []);
      console.log('PASS ' + launcher.name() + ' mobile Finder, switcher and room favorites');
    } finally {
      await browser.close();
    }
  }
} finally {
  server.close();
}
