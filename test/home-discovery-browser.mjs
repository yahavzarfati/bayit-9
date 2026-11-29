import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { chromium, webkit } from 'playwright-core';
import { runBrowserEngines } from './browser-engines.mjs';

const source = await readFile(new URL('../src/home-discovery.js', import.meta.url), 'utf8');
const fixture = source + `
  const locale = document.documentElement.lang;
  const calls = [];
  window.reviewFixture = {
    calls,
    paint(summary, fresh = false) {
      document.querySelector('main').replaceChildren(createHomeDiscoveryReview({
        ownerDocument: document, locale, summary,
        onEditLayout: fresh ? event => calls.push(event.currentTarget.type === 'button' ? 'edit' : 'unexpected') : undefined,
        onManageRooms: () => calls.push('manage'),
        onAssign: async (items, roomId) => {
          calls.push({ items: items.map(item => item.key), roomId });
          return false;
        },
        onContinue: () => calls.push('continue'),
      }));
    },
  };
`;

await runBrowserEngines([[chromium, 'en'], [webkit, 'he']], async (engine, locale) => {
  const browser = await engine.launch();
  try {
    const page = await browser.newPage({ viewport: { width: 320, height: 710 }, hasTouch: true });
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.setContent('<!doctype html><html lang="' + locale + '"><style>body{font:16px system-ui;margin:12px}main{padding:6px;--soft-line:#999}</style><main></main>');
    await page.addScriptTag({ type: 'module', content: fixture });
    await page.waitForFunction(() => window.reviewFixture);
    const name = locale === 'he' ? 'סדנה וחדר עבודה עם שם ממש ארוך' : 'A workshop with a very descriptive room name';
    const rooms = Array.from({ length: 6 }, (_, index) => ({ id: 'room-' + index, name: name + ' ' + index, count: index }));
    await page.evaluate(rooms => window.reviewFixture.paint({
      rooms, roomCount: rooms.length, itemCount: 7, unassignedCount: 2,
      unassignedHasDevices: true, unassignedHasEntities: true,
    }, true), rooms);
    const panel = page.locator('.home-discovery');
    const nativeLinks = panel.getByRole('link');
    assert.equal(await panel.getAttribute('dir'), locale === 'he' ? 'rtl' : 'ltr');
    assert.deepEqual(await nativeLinks.evaluateAll(links => links.map(link => link.getAttribute('href'))),
      ['/config/devices/dashboard', '/config/entities/dashboard']);
    const list = panel.locator('.home-discovery-rooms');
    assert.equal(await list.getAttribute('open'), null);
    await list.locator('summary').press('Enter');
    assert.equal(await list.locator('li').count(), 6);
    assert.ok(await list.getByText(name + ' 4', { exact: true }).isVisible());
    for (const action of await panel.locator('button, a, summary').all()) {
      assert.ok((await action.boundingBox()).height >= 44);
    }
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), 320);
    const arrange = panel.getByRole('button', { name: locale === 'he' ? 'סידור חדרים ומכשירים' : 'Arrange rooms and devices' });
    const manage = panel.getByRole('button', { name: locale === 'he' ? 'ניהול חדרי הדשבורד' : 'Manage dashboard rooms' });
    assert.equal(await manage.count(), 0);
    assert.ok((await arrange.boundingBox()).y < (await nativeLinks.first().boundingBox()).y);
    await arrange.tap();
    await panel.getByRole('button', { name: locale === 'he' ? 'המשך לדשבורד' : 'Continue to dashboard' }).press('Enter');
    assert.deepEqual(await page.evaluate(() => window.reviewFixture.calls), ['edit', 'continue']);
    await page.evaluate(() => window.reviewFixture.paint({
      rooms: [], roomCount: 0, itemCount: 0, unassignedCount: 0,
    }));
    assert.deepEqual(await nativeLinks.evaluateAll(links => links.map(link => link.getAttribute('href'))),
      ['/config/areas/dashboard', '/config/integrations/dashboard']);
    await manage.tap();
    assert.deepEqual(await page.evaluate(() => window.reviewFixture.calls), ['edit', 'continue', 'manage']);

    const devicePrefix = locale === 'he' ? 'מנורה חיצונית' : 'Outdoor lamp';
    const markedPrefix = locale === 'he' ? 'מְנוֹרָה חִיצוֹנִית' : 'Outdoor lámp';
    const devices = Array.from({ length: 13 }, (_, index) => ({
      id: 'device-' + (index + 1), name: (index === 11 ? markedPrefix : devicePrefix) + ' ' + (index + 1),
    }));
    await page.evaluate(unassignedDevices => window.reviewFixture.paint({
      rooms: [], roomCount: 0, itemCount: unassignedDevices.length, unassignedCount: unassignedDevices.length,
      unassignedHasDevices: true, unassignedHasEntities: false, unassignedDevices,
    }, true), devices);
    assert.deepEqual(await nativeLinks.evaluateAll(links => links.map(link => link.getAttribute('href'))),
      ['/config/areas/dashboard', '/config/devices/dashboard']);
    const deviceList = panel.locator('.home-discovery-device-list');
    await deviceList.locator('summary').tap();
    assert.equal(await deviceList.getByRole('link').count(), 8);
    const more = deviceList.getByRole('button', { name: locale === 'he' ? 'הצגת מכשירים נוספים' : 'Show more devices' });
    await more.press('Enter');
    assert.equal(await deviceList.getByRole('link').count(), devices.length);
    assert.equal(await page.locator(':focus').innerText(), devicePrefix + ' 9');
    const search = deviceList.getByRole('searchbox');
    await search.fill(devicePrefix.toUpperCase() + ' 12');
    const found = deviceList.getByRole('link');
    assert.equal(await found.count(), 1);
    assert.equal(await found.getAttribute('href'), '/config/devices/device/device-12');
    assert.equal(await more.isVisible(), false);
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), 320);
    await search.fill('does not match');
    assert.equal(await deviceList.getByRole('link').count(), 0);
    assert.ok(await deviceList.getByRole('status').isVisible());
    await page.evaluate(({ rooms, devices }) => window.reviewFixture.paint({
      rooms, roomCount: rooms.length, itemCount: devices.length, unassignedCount: devices.length,
      unassignedItems: devices.map(device => ({ ...device, key: 'device/' + device.id, entities: ['switch.' + device.id] })),
    }), { rooms, devices });
    const assignment = panel.locator('.home-discovery-assignment');
    await assignment.locator('summary').tap();
    const destination = assignment.getByRole('combobox', { name: locale === 'he' ? 'חדר היעד' : 'Destination room' });
    const assign = assignment.getByRole('button', { name: locale === 'he' ? 'שיוך הפריטים שנבחרו' : 'Assign selected' });
    const assignedSearch = assignment.getByRole('searchbox');
    const first = assignment.getByRole('checkbox', { name: devices[0].name, exact: true });
    assert.equal(await assign.isEnabled(), false);
    await first.check();
    assert.equal(await assign.isEnabled(), false, 'selection needs a destination');
    await destination.selectOption('room-4');
    await assignedSearch.fill('switch.device-12');
    const last = assignment.getByRole('checkbox');
    assert.equal(await last.count(), 1);
    await last.check();
    await assignedSearch.fill('');
    assert.equal(await first.isChecked(), true, 'selection survives filtering');
    assert.equal(await assignment.locator('p[role=status]').last().textContent(), locale === 'he' ? '2 נבחרו' : '2 selected');
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), 320);
    assert.ok((await destination.boundingBox()).height >= 44);
    assert.ok((await assignment.locator('.home-discovery-choice').first().boundingBox()).height >= 44);
    await assign.tap();
    await assignment.getByRole('alert').waitFor();
    assert.deepEqual(await page.evaluate(() => window.reviewFixture.calls.at(-1)), {
      items: ['device/device-1', 'device/device-12'], roomId: 'room-4',
    });
    assert.deepEqual(errors, []);
  } finally {
    await browser.close();
  }
});
