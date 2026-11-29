import assert from 'node:assert/strict';
import { once } from 'node:events';
import { readFile } from 'node:fs/promises';
import http from 'node:http';
import { chromium, webkit } from 'playwright-core';

const moduleSource = await readFile(new URL('../src/room-visibility-editor.js', import.meta.url));
const pageSource = `<!doctype html>
<html><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<style>
  * { box-sizing:border-box; }
  body { margin:0; background:#214139; font:14px system-ui; }
  main { --ink:white; --secondary:#e0f0eb; --soft-line:#849b94; --moving:#9edcff; padding:8px; }
  .control-button { display:inline-flex; align-items:center; justify-content:center; padding:4px 9px; color:inherit; font:inherit;
    background:transparent; border:1px solid var(--soft-line); border-radius:12px; }
  ha-icon { display:inline-block; width:20px; height:20px; }
  .modal-body { max-height:410px; overflow:auto; padding:0 10px 15px; }
</style>
<main></main>
<script type="module">
  import { createRoomVisibilityEditor, roomVisibilityEditorStyles } from '/organizer.js';
  const style = document.createElement('style');
  style.textContent = roomVisibilityEditorStyles;
  document.head.append(style);
  window.mount = (settings = {}) => {
    window.writes = [];
    window.rejectChanges = false;
    const common = Array.from({ length:6 }, (_, index) => ({
      entity:'switch.room_' + (index + 1), name:'Switch ' + (index + 1), icon:'mdi:power',
    }));
    const devices = [...common,
      { entity:'light.cabinet', name:'Cabinet lamp', icon:'mdi:lightbulb' },
      { entity:'light.offline', name:'Offline lamp', icon:'mdi:lightbulb', visibleInRoom:false },
      { entity:'sensor.window', name:'חיישן חלון עליון', icon:'mdi:window-open', canShortcut:false },
    ];
    const initial = common.map(item => item.entity);
    let autoOrder = initial;
    const { dynamicAutomatic, ...options } = settings;
    if (settings.scrolling) {
      devices.push(...Array.from({ length:30 }, (_, index) => ({
        entity:'switch.large_' + (index + 1), name:'Device ' + (index + 1), icon:'mdi:power',
      })));
    }
    const editor = createRoomVisibilityEditor({ locale:'en', roomName:'Kitchen', devices,
      shortcuts:initial, automaticShortcuts:true, automaticOrder:dynamicAutomatic ? () => autoOrder : initial,
      onChange:change => {
        if (window.rejectChanges) return false;
        const offline = change.visibility?.find(entry => entry.entity === 'light.offline');
        if (dynamicAutomatic && offline) {
          autoOrder = offline.visible ? ['light.offline', ...initial.slice(0, -1)] : initial;
        }
        writes.push(change);
        return true;
      },
      onClose:() => document.querySelector('main').replaceChildren(),
      ...options,
    });
    window.snapshotOrganizer = () => editor.snapshot();
    const viewport = document.querySelector('main');
    if (settings.scrolling) {
      const body = document.createElement('div');
      body.className = 'modal-body';
      body.append(editor.element);
      viewport.replaceChildren(body);
    } else viewport.replaceChildren(editor.element);
    editor.focus();
  };
  mount();
</script>
`;

const server = http.createServer((request, response) => {
  if (request.url === '/organizer.js') response.writeHead(200, { 'content-type':'text/javascript; charset=utf-8' }).end(moduleSource);
  else response.writeHead(200, { 'content-type':'text/html; charset=utf-8' }).end(pageSource);
});
server.listen(0, '127.0.0.1');
await once(server, 'listening');

try {
  for (const engine of [chromium, webkit]) {
    const browser = await engine.launch();
    try {
      const page = await browser.newPage({ viewport:{ width:320, height:667 }, isMobile:true, hasTouch:true, reducedMotion:'reduce' });
      await page.goto('http://127.0.0.1:' + server.address().port);
      const editor = page.locator('[data-room-visibility-editor]');
      const inRoom = editor.getByRole('tab', { name:'In the room' });
      const roomCard = editor.getByRole('tab', { name:'Room card' });
      const room = editor.locator('[data-room-visibility-panel=room]');
      const home = editor.locator('[data-room-visibility-panel=home]');
      assert.equal(await editor.getByRole('button', { name:'Apply to draft' }).count(), 0);
      const showAfter = await inRoom.evaluate(node => node === document.activeElement && node.getAttribute('aria-selected') === 'true');
      assert.equal(showAfter, true);
      assert.equal(await room.getByRole('checkbox').count(), 6);
      const pinned = room.locator('[data-room-visibility-option="switch.room_1"]');
      await pinned.getByText('Shortcut on room card').waitFor();
      assert.ok(await pinned.getByRole('checkbox', { name:'Switch 1', exact:true }).getAttribute('aria-describedby'));
      await room.getByRole('button', { name:'Show more' }).tap();
      assert.equal(await room.getByRole('checkbox').count(), 9);
      await room.getByRole('searchbox').fill('lamp');
      assert.equal(await room.getByRole('checkbox').count(), 2);
      await room.getByRole('searchbox').press('Enter');
      const matchingDevice = room.getByRole('checkbox', { name:'Cabinet lamp' });
      assert.equal(await matchingDevice.evaluate(el => document.activeElement === el), true);
      assert.deepEqual(await page.evaluate(() => writes), [], 'submitting a search sends no settings changes');
      await room.getByRole('button', { name:'Hide results' }).tap();
      assert.ok(!await room.getByRole('checkbox', { name:'Cabinet lamp' }).isChecked());
      assert.deepEqual(await page.evaluate(() => writes), [
        { visibility:[{ entity:'light.cabinet', visible:false }] },
      ]);
      const hiddenOnly = room.getByRole('button', { name:'Hidden only', exact:true });
      await hiddenOnly.tap();
      assert.equal(await hiddenOnly.getAttribute('aria-pressed'), 'true');
      assert.equal(await room.getByRole('checkbox').count(), 2);
      await room.getByRole('searchbox').fill('offline');
      assert.equal(await room.getByRole('checkbox').count(), 1);
      await room.getByRole('button', { name:'Show matching hidden devices' }).tap();
      assert.equal(await room.getByRole('checkbox').count(), 0);
      assert.match(await room.locator('.room-visibility-count').innerText(), /8 of 9/);
      await hiddenOnly.tap();
      await room.getByRole('searchbox').fill('lamp');
      await inRoom.press('ArrowRight');
      assert.equal(await roomCard.getAttribute('aria-selected'), 'true');
      assert.equal(await home.locator('[data-room-shortcut-slot]').count(), 6);
      await home.getByRole('button', { name:'Add Cabinet lamp' }).tap();
      assert.deepEqual(await page.evaluate(() => writes), [
        { visibility:[{ entity:'light.cabinet', visible:false }] },
        { visibility:[{ entity:'light.offline', visible:true }] },
      ]);
      assert.match(await home.locator('.room-shortcut-note').innerText(), /Choose the slot for Cabinet lamp/);
      await home.locator('[data-room-shortcut-slot="2"]').tap();
      assert.equal(await home.locator('[data-room-shortcut-slot="2"]').getAttribute('data-entity'), 'light.cabinet');
      assert.deepEqual(await page.evaluate(() => writes.at(-1)), {
        shortcuts:['switch.room_1','light.cabinet','switch.room_3','switch.room_4','switch.room_5','switch.room_6'],
      });
      await home.getByRole('button', { name:'Move earlier' }).tap();
      assert.equal(await home.locator('[data-room-shortcut-slot="1"]').getAttribute('data-entity'), 'light.cabinet');
      assert.equal(await page.evaluate(() => writes.length), 4);
      assert.deepEqual(await page.evaluate(() => writes.at(-1)), {
        shortcuts:['light.cabinet','switch.room_1','switch.room_3','switch.room_4','switch.room_5','switch.room_6'],
      });
      await inRoom.tap();
      assert.equal(await inRoom.evaluate(el => document.activeElement === el), true);
      assert.equal(await room.getByRole('searchbox').inputValue(), 'lamp');
      assert.ok(await room.getByRole('checkbox', { name:'Offline lamp' }).isChecked());
      const cabinet = room.locator('[data-room-visibility-option="light.cabinet"]');
      assert.ok(!await cabinet.getByRole('checkbox', { name:'Cabinet lamp' }).isChecked());
      await cabinet.getByText('Shortcut on room card').waitFor();


      await page.evaluate(() => mount({ initialTab:'home', candidateEntity:'light.cabinet' }));
      assert.match(await home.locator('.room-shortcut-note').innerText(), /Choose the slot for Cabinet lamp/);
      await home.getByRole('button', { name:'Cancel replacement' }).tap();
      assert.deepEqual(await page.evaluate(() => writes), []);
      assert.equal(await home.locator('[data-room-shortcut-slot]').count(), 6);
      await home.getByRole('button', { name:'Clear all shortcuts' }).tap();
      assert.equal(await home.locator('[data-room-shortcut-slot]').count(), 0);
      assert.deepEqual(await page.evaluate(() => writes), [{ shortcuts:[] }]);
      await editor.getByRole('button', { name:'Close', exact:true }).tap();
      assert.equal(await editor.count(), 0);

      await page.evaluate(() => mount({ locale:'he', initialTab:'home', shortcuts:['light.cabinet'], automaticShortcuts:false }));
      assert.equal(await room.getAttribute('hidden'), '');
      await home.getByRole('button', { name:'שימוש בקיצורים אוטומטיים' }).tap();
      assert.equal(await home.locator('[data-room-shortcut-slot]').count(), 6);
      assert.equal(await editor.getByRole('button', { name:'החלה על הטיוטה' }).count(), 0);
      assert.deepEqual(await page.evaluate(() => writes), [{ automaticShortcuts:true }]);
      const fit = await editor.evaluate(element => ({
        width:element.scrollWidth, client:element.clientWidth, dir:element.dir,
        smallest:Math.min(...Array.from(element.querySelectorAll('button:not([disabled])')).filter(button => button.getClientRects().length)
          .map(button => button.getBoundingClientRect().height)),
      }));
      assert.equal(fit.dir, 'rtl');
      assert.ok(fit.width <= fit.client);
      assert.ok(fit.smallest >= 44);
      await editor.getByRole('button', { name:'סגירה', exact:true }).tap();
      assert.equal(await editor.count(), 0);

      await page.evaluate(() => {
        mount();
        window.rejectChanges = true;
      });
      const firstSwitch = room.getByRole('checkbox', { name:'Switch 1', exact:true });
      await firstSwitch.tap();
      assert.ok(await firstSwitch.isChecked(), 'a rejected visibility change restores the checkbox');
      await editor.getByText('Could not update these settings. Try again.', { exact:true }).waitFor();
      await roomCard.tap();
      await home.getByRole('button', { name:'Add Cabinet lamp' }).tap();
      await home.locator('[data-room-shortcut-slot="2"]').tap();
      assert.equal(await home.locator('[data-room-shortcut-slot="2"]').getAttribute('data-entity'), 'switch.room_2');
      assert.match(await home.locator('.room-shortcut-note').innerText(), /Choose the slot for Cabinet lamp/);
      assert.deepEqual(await page.evaluate(() => writes), []);
      await page.evaluate(() => { window.rejectChanges = false; });
      await home.locator('[data-room-shortcut-slot="2"]').tap();
      assert.equal(await home.locator('[data-room-shortcut-slot="2"]').getAttribute('data-entity'), 'light.cabinet');

      for (const automaticShortcuts of [true, false]) {
        await page.evaluate(automaticShortcuts => mount({ dynamicAutomatic:true, automaticShortcuts }), automaticShortcuts);
        await room.getByRole('searchbox').fill('offline');
        await room.getByRole('checkbox', { name:'Offline lamp' }).tap();
        await roomCard.tap();
        const firstSlot = home.locator('[data-room-shortcut-slot="1"]');
        if (!automaticShortcuts) {
          assert.equal(await firstSlot.getAttribute('data-entity'), 'switch.room_1');
          await home.getByRole('button', { name:'Use automatic shortcuts' }).tap();
        }
        assert.equal(await firstSlot.getAttribute('data-entity'), 'light.offline');
        await inRoom.tap();
        const lamp = room.locator('[data-room-visibility-option="light.offline"]');
        await lamp.getByText('Shortcut on room card').waitFor();
      }

      await page.evaluate(() => mount());
      await room.getByRole('searchbox').fill('offline');
      await room.getByRole('button', { name:'Hidden only', exact:true }).tap();
      await roomCard.tap();
      await home.getByRole('searchbox').fill('cabinet');
      await page.evaluate(() => {
        const initialState = snapshotOrganizer();
        mount({ initialState });
      });
      assert.equal(await roomCard.getAttribute('aria-selected'), 'true');
      assert.equal(await home.getByRole('searchbox').inputValue(), 'cabinet');
      await inRoom.tap();
      assert.equal(await room.getByRole('searchbox').inputValue(), 'offline');
      assert.equal(await room.getByRole('button', { name:'Hidden only', exact:true }).getAttribute('aria-pressed'), 'true');
      assert.deepEqual(await page.evaluate(() => writes), [], 'repainting restores filters without changing settings');

      const locales = [
        { width:320, locale:'he', close:'סגירה', more:'הצגת נוספים', last:'Device 3' },
        { width:390, locale:'en', close:'Close', more:'Show more', last:'Device 3' },
      ];
      for (const labels of locales) {
        await page.setViewportSize({ width:labels.width, height:667 });
        await page.evaluate(locale => mount({ locale, scrolling:true }), labels.locale);
        const footerClose = editor.getByRole('button', { name:labels.close, exact:true });
        const assertFooterReachable = async () => {
          const reachable = await footerClose.evaluate(button => {
            const body = button.closest('.modal-body').getBoundingClientRect();
            const buttonBounds = button.getBoundingClientRect();
            return buttonBounds.top >= body.top && buttonBounds.bottom <= body.bottom &&
              button.contains(document.elementFromPoint(buttonBounds.x + buttonBounds.width / 2,
                buttonBounds.y + buttonBounds.height / 2));
          });
          assert.ok(reachable, 'the action footer is visible and not overlapped at ' + labels.width + 'px');
        };
        await assertFooterReachable();
        await room.getByRole('checkbox', { name:'Switch 1', exact:true }).uncheck();
        await room.getByRole('button', { name:labels.more, exact:true }).tap();
        await assertFooterReachable();
        await room.evaluate(panel => { panel.scrollTop = panel.scrollHeight; });
        const tabs = await editor.getByRole('tablist').boundingBox();
        const modalBody = await page.locator('.modal-body').boundingBox();
        assert.ok(tabs.y >= modalBody.y && tabs.y + tabs.height <= modalBody.y + modalBody.height);
        await assertFooterReachable();
        const last = await room.getByRole('checkbox', { name:labels.last, exact:true }).locator('..').boundingBox();
        const closeBounds = await footerClose.boundingBox();
        assert.ok(last.y + last.height <= closeBounds.y, 'scrolling to the end fully exposes the final row');
        assert.deepEqual(await page.evaluate(() => writes), [
          { visibility:[{ entity:'switch.room_1', visible:false }] },
        ]);
        const beforeRepaint = await room.evaluate(panel => panel.scrollTop);
        assert.ok(beforeRepaint > 0);
        await page.evaluate(locale => {
          const initialState = snapshotOrganizer();
          mount({ locale, scrolling:true, initialState });
        }, labels.locale);
        await page.waitForFunction(expected => Math.abs(snapshotOrganizer().scrollTop - expected) <= 1, beforeRepaint);
        assert.equal(await room.getByRole('checkbox').count(), 12, 'the expanded list survives repaint');
        assert.deepEqual(await page.evaluate(() => writes), []);
        await assertFooterReachable();
        await footerClose.tap();

        await page.evaluate(locale => mount({ locale, scrolling:true, initialTab:'home',
          shortcuts:['switch.room_1'], automaticShortcuts:false }), labels.locale);
        await home.locator('[data-room-shortcut-candidate="light.cabinet"]').tap();
        const slot = home.locator('[data-room-shortcut-slot][data-entity="light.cabinet"]');
        const focus = await slot.evaluate(button => {
          const panel = button.closest('[data-room-visibility-panel]').getBoundingClientRect();
          const bounds = button.getBoundingClientRect();
          return { focused:document.activeElement === button, inside:bounds.top >= panel.top - 1 && bounds.bottom <= panel.bottom + 1 };
        });
        assert.deepEqual(focus, { focused:true, inside:true }, 'the newly added shortcut must be visible');
        assert.deepEqual(await page.evaluate(() => writes), [
          { shortcuts:['switch.room_1','light.cabinet'] },
        ]);
        await footerClose.tap();
      }
      console.log('PASS ' + engine.name() + ' room visibility and shortcut organizer');
    } finally {
      await browser.close();
    }
  }
} finally {
  server.closeAllConnections();
  server.close();
}
