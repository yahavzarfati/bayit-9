import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { once } from 'node:events';
import { mkdir, readFile } from 'node:fs/promises';
import http from 'node:http';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium, webkit } from 'playwright-core';
import { runBrowserEngines } from './browser-engines.mjs';

const baseline = process.env.BAYIT_WORKFLOW_BASELINE === '1';
const bundle = baseline
  ? execFileSync('git', ['show', 'fbe1a6b:dist/bayit-9.js'], {
    cwd: fileURLToPath(new URL('../', import.meta.url)), maxBuffer: 4 * 1024 * 1024,
  })
  : await readFile(process.env.BAYIT_WORKFLOW_BUNDLE ?? new URL('../dist/bayit-9.js', import.meta.url));
const screenshotDirectory = process.env.BAYIT_WORKFLOW_SCREENSHOTS;
if (screenshotDirectory) await mkdir(screenshotDirectory, { recursive: true });

const labels = {
  en: {
    discoveryEntry: 'Review discovered rooms', discovery: 'Review home setup', arrange: 'Arrange rooms and devices',
    continue: 'Continue to dashboard', appearance: 'Appearance', edit: 'Edit dashboard', review: 'Finish editing',
    save: 'Save dashboard', hide: 'Hide in room', pin: 'Pin to room card', add: 'Add device', unavailable: 'Unavailable',
    more: 'Show more', hideAll: 'Hide all', applyDraft: 'Apply to draft', close: 'Close', resume: 'Continue editing dashboard',
  },
  he: {
    discoveryEntry: 'סקירת החדרים שהתגלו', discovery: 'סקירת הבית', arrange: 'סידור חדרים ומכשירים',
    continue: 'המשך לדשבורד', appearance: 'מראה', edit: 'עריכת הדשבורד', review: 'סיום עריכה',
    save: 'שמירת הדשבורד', hide: 'הסתרה בחדר', pin: 'הצמדה לכרטיס החדר', add: 'הוספת מכשיר', unavailable: 'לא זמין',
    more: 'הצגת נוספים', hideAll: 'הסתרת הכול', applyDraft: 'החלה על הטיוטה', close: 'סגירה', resume: 'המשך עריכת הדשבורד',
  },
};
const lamp = number => 'light.den_' + String(number).padStart(2, '0');

function fixture(locale) {
  return `<!doctype html><html lang="${locale}"><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<style>body { margin:0; font:16px system-ui; } bayit-dashboard { width:100%; }</style>
<script type="module">
import '/bayit-9.js';
const Strategy = customElements.get('ll-strategy-dashboard-bayit-9');
const card = document.createElement('bayit-dashboard');
const dashboard = location.pathname.split('/')[1];
const configKey = dashboard + '/strategy';
const callsKey = dashboard + '/requests';
const baseline = ${JSON.stringify({ strategy: { type: 'custom:bayit-9' } })};
const saved = () => JSON.parse(sessionStorage.getItem(configKey)) ?? baseline;
const calls = () => JSON.parse(sessionStorage.getItem(callsKey)) ?? [];
const record = request => sessionStorage.setItem(callsKey, JSON.stringify([...calls(), request]));
const member = new URL(location.href).searchParams.has('member');
const light = friendly_name => ({ state:'off', attributes:{ friendly_name,supported_color_modes:['onoff'] } });
const denLights = ${JSON.stringify(Array.from({ length: 7 }, (_, index) => lamp(index + 1)))};
let hass = {
  user:{ id:member ? 'member' : 'owner', is_admin:!member }, connected:true, connection:{ connected:true },
  locale:{ language:${JSON.stringify(locale)} }, language:${JSON.stringify(locale)},
  config:{ state:'RUNNING', country:'IL', unit_system:{temperature:'°C'} },
  areas:{ den:{name:'Den'}, kitchen:{name:'Kitchen'} },
  devices:{ bridge:{area_id:'den'}, loose:{} },
  entities:{ ...Object.fromEntries(denLights.map(entity => [entity,{device_id:'bridge'}])),
    'light.kitchen':{area_id:'kitchen'},'switch.loose':{device_id:'loose'},'light.diagnostic':{area_id:'den',entity_category:'diagnostic'},
    'light.hidden':{area_id:'den',hidden_by:'user'} },
  states:{ ...Object.fromEntries(denLights.map((entity,index) => [entity,light('Lamp '+(index+1))])),
    'light.kitchen':light('Kitchen light'),'switch.loose':{state:'unavailable',attributes:{friendly_name:'Loose switch'}},
    'light.diagnostic':light('Diagnostics'),'light.hidden':light('Hidden light') },
  services:{ light:{turn_on:{},turn_off:{}},switch:{turn_on:{},turn_off:{}} },
  async callWS(request) {
    record(request);
    if (request.type === 'lovelace/dashboards/list' && !member) return [{url_path:dashboard,mode:'storage'}];
    if (request.type === 'lovelace/config' && request.url_path === dashboard && !member) return structuredClone(saved());
    if (request.type === 'lovelace/config/save' && request.url_path === dashboard && !member) {
      sessionStorage.setItem(configKey,JSON.stringify(request.config));
      return {};
    }
    throw new Error('Unexpected fixture request: '+request.type);
  },
};
card.setConfig(Strategy.generate(saved().strategy, hass).views[0].cards[0]);
card.hass = hass;
document.body.append(card);
window.workflow = {
  saved: () => saved().strategy,
  calls,
  availability(entity, available) {
    const state = { ...hass.states[entity], state:available ? 'off' : 'unavailable' };
    hass = { ...hass, states:{ ...hass.states,[entity]:state } };
    card.hass = hass;
  },
};
</script>`;
}

const server = http.createServer((request, response) => {
  const path = new URL(request.url, 'http://fixture.invalid').pathname;
  if (path === '/bayit-9.js') {
    response.setHeader('Content-Type', 'text/javascript; charset=utf-8');
    return response.end(bundle);
  }
  const home = /^\/bayit-workflow-(en|he)\/home$/.exec(path);
  if (!home) {
    response.statusCode = 404;
    return response.end();
  }
  response.setHeader('Content-Type', 'text/html; charset=utf-8');
  response.end(fixture(home[1]));
});
server.listen(0, '127.0.0.1');
await once(server, 'listening');
const origin = 'http://127.0.0.1:' + server.address().port;

async function assertDeviceDragKeepsRoomOpen(page, draft, engine, first, target) {
  const handle = first.locator('.home-reorder');
  const handleBox = await handle.boundingBox();
  const targetBox = await target.boundingBox();
  const x = handleBox.x + handleBox.width / 2;
  const y = handleBox.y + handleBox.height / 2;
  const distance = targetBox.y + targetBox.height / 2 - y;
  assert.ok(distance >= 90 && y + distance < page.viewportSize().height,
    'the drag must travel over the popup dismissal threshold and end in the visible room: ' + JSON.stringify({handleBox, targetBox, distance}));
  assert.ok(x >= targetBox.x && x < targetBox.x + targetBox.width);
  const order = () => draft.locator('.device-group > [data-entity]').evaluateAll(nodes =>
    nodes.map(node => node.dataset.entity));
  const before = await order();
  if (engine === 'chromium') {
    const session = await page.context().newCDPSession(page);
    try {
      const touch = (type, x, y) => session.send('Input.dispatchTouchEvent', {
        type, touchPoints: type === 'touchEnd' ? [] : [{ x, y, id:1 }],
      });
      const dragTo = async endX => {
        await touch('touchStart', x, y);
        for (const step of [.2, .4, .6, .8, 1]) {
          await touch('touchMove', x + (endX - x) * step, y + distance * step);
        }
        await touch('touchEnd');
      };
      // Dropping in the column gap must never be interpreted as a request to close.
      const gap = targetBox.x + targetBox.width + 3;
      await dragTo(gap);
      assert.ok(await draft.isVisible(), 'dropping a room control between tiles must keep the editor open');
      assert.deepEqual(await order(), before);
      await dragTo(x);
    } finally { await session.detach(); }
  } else {
    // Playwright WebKit exposes taps only. Feed the popup's touch recognizer directly.
    await handle.evaluate((element, { x, y, distance }) => {
      const touch = (type, offset) => {
        const point = { identifier:1, target:element, clientX:x, clientY:y + offset };
        element.dispatchEvent(Object.assign(new Event(type, { bubbles:true, composed:true, cancelable:true }),
          { touches: type === 'touchend' ? [] : [point], changedTouches: [point] }));
      };
      touch('touchstart', 0);
      touch('touchmove', distance);
      touch('touchend', distance);
    }, { x, y, distance });
  }
  assert.ok(await draft.isVisible(), 'dragging a reorder handle must keep the room editor open');
  if (engine === 'chromium') {
    const targetId = await target.getAttribute('data-entity');
    const [moved, ...after] = before;
    after.splice(before.indexOf(targetId), 0, moved);
    assert.deepEqual(await order(), after);
    await draft.locator('[data-role=room-undo]').tap();
    assert.deepEqual(await order(), before);
  } else assert.deepEqual(await order(), before);
}

async function exercise(page, locale, engine) {
  const words = labels[locale];
  const home = origin + '/bayit-workflow-' + locale + '/home';
  const card = page.locator('bayit-dashboard');
  const modal = card.locator('dialog.modal:not(.confirm)[open]');
  const den = card.locator('.room[data-room=den]');
  const editing = card.locator('.shell[data-home-editing]');
  const draft = card.locator('dialog[data-room-draft][open]');
  const exact = (root, name) => root.getByRole('button', { name, exact: true });
  const close = () => modal.locator('[data-role=close]').tap();
  const calls = () => page.evaluate(() => window.workflow.calls());
  const stored = () => page.evaluate(() => window.workflow.saved());
  const shot = name => screenshotDirectory && page.screenshot({ path: join(screenshotDirectory,
    `${baseline ? 'baseline' : 'candidate'}-${engine}-${locale}-${name}.png`), animations:'disabled', scale:'css' });
  const editDevice = entity => draft.locator('[data-edit-focus="device:' + entity + '"]').tap();
  const available = (entity, value) => page.evaluate(([id, on]) => window.workflow.availability(id, on), [entity, value]);
  const device = entity => modal.locator('.device[data-entity="' + entity + '"]');
  const quick = entity => den.locator('.quick-button[data-entity="' + entity + '"]');
  const editorShortcut = entity => den.locator('[data-shortcut-edit="' + entity + '"]');
  const savedWrites = async () => (await calls()).filter(request => request.type === 'lovelace/config/save');
  const saveDraft = async screenshot => {
    const done = editing.locator('[data-role=home-edit-done]');
    if (baseline) {
      await done.tap();
      const review = card.getByRole('dialog', { name:words.review, exact:true });
      await review.waitFor();
      await shot(screenshot);
      await Promise.all([page.waitForEvent('load'), exact(review, words.save).tap()]);
    } else {
      await shot(screenshot);
      await Promise.all([page.waitForEvent('load'), done.tap()]);
    }
    await den.waitFor();
    await editing.waitFor({state:'hidden'});
  };
  const hideNumbers = [2, 4, 5];

  await page.goto(home);
  await den.waitFor();
  assert.deepEqual(await stored(), { type: 'custom:bayit-9' });
  assert.equal(await modal.count(), 0);
  await exact(card, words.discoveryEntry).tap();
  const discovery = card.getByRole('dialog', { name:words.discovery, exact:true });
  await discovery.waitFor();
  assert.deepEqual(await discovery.locator('dd').allTextContents(), ['2', '3']);
  await shot('discovery');
  assert.deepEqual(await calls(), []);

  const arrange = exact(discovery, words.arrange);
  if (baseline) {
    assert.equal(await arrange.count(), 0, 'baseline review has no direct contextual edit');
    await exact(discovery, words.continue).tap();
    await discovery.waitFor({state:'hidden'});
    await den.locator('.room-title').tap();
    await modal.locator('[data-role=room-edit]').tap();
  } else {
    await arrange.tap();
    await editing.waitFor();
    await den.locator('[data-edit-focus="room:den"]').tap();
  }
  await draft.waitFor();
  assert.equal(await den.locator('[data-shortcut-edit]').count(), 6);
  assert.equal(await device(lamp(7)).count(), 1);
  assert.equal(await device('light.diagnostic').count(), 0);
  assert.equal(await device('light.hidden').count(), 0);
  if (baseline) {
    assert.equal(await den.locator('.home-shortcut-add').count(), 0);
    await editDevice(lamp(7));
    const noSlot = exact(draft.locator('.room-device-inspector'), words.pin);
    assert.equal(await noSlot.isDisabled(), true);
    assert.equal(await noSlot.getAttribute('aria-describedby'), null);
    await shot('full-shortcuts');

    await editDevice(lamp(1));
    await exact(draft.locator('.room-device-inspector'), words.hide).tap();
    assert.equal(await device(lamp(1)).count(), 0);
    assert.equal(await editorShortcut(lamp(1)).count(), 1, 'hiding a room row leaves its Home shortcut');
    await shot('hidden-with-shortcut');
    await available(lamp(1), false);
    await exact(draft.locator('.room-draft-tools'), words.add).tap();
    await draft.getByRole('searchbox').fill(lamp(1));
    assert.equal(await draft.locator('.home-edit-result').count(), 0, 'the hidden unavailable device has no contextual restore row');
    await shot('restore-hidden-offline');
  } else {
    await assertDeviceDragKeepsRoomOpen(page, draft, engine, device(lamp(1)), device(lamp(3)));
    await shot('contextual-edit');
    const editor = modal.locator('[data-room-visibility-editor]');
    const roomTab = editor.locator('[data-room-visibility-tab=room]');
    const cardTab = editor.locator('[data-room-visibility-tab=home]');
    const roomControls = editor.locator('[data-room-visibility-panel=room]');
    const cardControls = editor.locator('[data-room-visibility-panel=home]');
    const checkbox = number => roomControls.getByRole('checkbox', { name:'Lamp ' + number, exact:true });
    const slots = () => cardControls.locator('[data-room-shortcut-slot]').evaluateAll(items =>
      items.map(item => item.dataset.entity).filter(Boolean));
    const applyButton = exact(editor, words.applyDraft);
    const closeOrganizer = () => exact(editor, words.close).tap();
    const assertQuietFocus = async control => {
      // A modal can be hidden before its queued close event restores focus.
      const focused = control.and(page.locator('button:focus'));
      await focused.waitFor();
      assert.equal(await focused.evaluate(button => getComputedStyle(button).outlineStyle), 'none');
    };
    const openDisplay = async () => {
      await draft.locator('[data-role=edit-room-display]').tap();
      await editor.waitFor();
      await roomControls.waitFor();
    };
    const openCard = async () => {
      await den.locator('[data-role=edit-room-shortcuts]').tap();
      await editor.waitFor();
      await cardControls.waitFor();
    };
    await openDisplay();
    assert.equal(await applyButton.count(), 0, 'the organizer needs no Apply action');
    const query = roomControls.getByRole('searchbox');
    await query.fill('Lamp 1');
    await checkbox(1).uncheck();
    await draft.locator('[data-role=room-undo]').tap();
    await roomControls.waitFor();
    assert.equal(await query.inputValue(), 'Lamp 1', 'undo keeps the organizer open with its search');
    assert.equal(await checkbox(1).isChecked(), true, 'undo restores room visibility');
    await query.fill('');
    await checkbox(1).uncheck();
    await closeOrganizer();
    await editor.waitFor({state:'hidden'});
    assert.equal(await device(lamp(1)).count(), 0);
    await assertQuietFocus(draft.locator('[data-role=edit-room-display]'));
    assert.deepEqual(await savedWrites(), []);
    await openDisplay();
    assert.equal(await checkbox(1).isChecked(), false, 'closing the organizer preserves the immediate edit');
    await exact(roomControls, words.more).tap();
    assert.equal(await roomControls.getByRole('checkbox').count(), 7);
    await exact(roomControls, words.hideAll).tap();
    for (const number of [3, 6, 7]) await checkbox(number).check();
    assert.deepEqual(await stored(), {type:'custom:bayit-9'}, 'Room visibility is still a local draft');
    await shot('room-display');
    await cardTab.tap();
    await cardControls.waitFor();
    const automatic = [1,2,3,4,5,6].map(lamp);
    assert.deepEqual(await slots(), automatic, 'hiding a room row alone leaves existing Home shortcuts');
    await cardControls.locator('[data-room-shortcut-candidate="' + lamp(7) + '"]').tap();
    assert.deepEqual(await slots(), automatic, 'a full card requires the user to choose a slot before replacement');
    assert.equal(await editorShortcut(lamp(7)).count(), 0, 'a pending replacement keeps the current shortcuts');
    await shot('choose-replacement');
    await cardControls.locator('[data-room-shortcut-slot="6"]').tap();
    const replacement = [1,2,3,4,5,7].map(lamp);
    assert.deepEqual(await slots(), replacement);
    await roomTab.tap();
    await roomControls.waitFor();
    assert.equal(await checkbox(1).isChecked(), false, 'tab changes preserve edited visibility');
    assert.equal(await editorShortcut(lamp(7)).count(), 1, 'the Home shortcut updates while the organizer is open');
    await closeOrganizer();
    await editor.waitFor({state:'hidden'});
    assert.equal(await device(lamp(1)).count(), 0);
    assert.equal(await editorShortcut(lamp(1)).count(), 1);
    assert.equal(await editorShortcut(lamp(7)).count(), 1);
    assert.equal(await editorShortcut(lamp(6)).count(), 0);

    await available(lamp(1), false);
    await openDisplay();
    assert.equal(await checkbox(1).isChecked(), false);
    assert.equal(await checkbox(1).isEnabled(), true, 'a hidden offline device can be restored here');
    await checkbox(1).check();
    await closeOrganizer();
    await editor.waitFor({state:'hidden'});
    await device(lamp(1)).waitFor();
    for (const number of hideNumbers) assert.equal(await device(lamp(number)).count(), 0);

    await exact(draft.locator('.room-draft-tools'), words.add).tap();
    const picker = draft.locator('.home-edit-control');
    await picker.getByRole('searchbox').fill('switch.loose');
    const offline = picker.locator('.home-edit-result');
    assert.equal(await offline.count(), 1, 'A registered offline switch can be added during setup');
    await offline.getByText(words.unavailable, { exact:true }).waitFor();
    await offline.tap();
    await exact(picker, words.add).tap();
    await device('switch.loose').waitFor();
    assert.match(await device('switch.loose').innerText(), new RegExp(words.unavailable));
    assert.deepEqual(await savedWrites(), []);

    await close();
    await draft.waitFor({state:'hidden'});

    await openCard();
    assert.deepEqual(await slots(), replacement);
    await cardControls.locator('[data-room-shortcut-clear]').tap();
    assert.deepEqual(await slots(), []);
    await closeOrganizer();
    await modal.waitFor({state:'hidden'});
    assert.equal(await den.locator('[data-shortcut-edit]').count(), 0);
    await assertQuietFocus(den.locator('[data-role=edit-room-shortcuts]'));
    assert.deepEqual(await savedWrites(), []);
    assert.deepEqual(await stored(), {type:'custom:bayit-9'}, 'configuration is untouched before final review');
    await page.reload();
    await den.waitFor();
    const resume = exact(card, words.resume);
    await resume.tap();
    await editing.waitFor();
    assert.equal(await resume.isVisible(), false);
    assert.equal(await den.locator('[data-shortcut-edit]').count(), 0, 'the draft resumes with its intentionally empty shortcut row');
    assert.deepEqual(await savedWrites(), []);
    await saveDraft('save-cleared-layout');
    assert.equal(await resume.isVisible(), false);
    assert.equal(await den.locator('.quick-button[data-entity]').count(), 0);
    const savedClear = await stored();
    assert.deepEqual(savedClear.room_shortcuts.den, []);
    assert.deepEqual(savedClear.room_overrides.den.additional_entities, ['switch.loose']);
    assert.deepEqual(savedClear.room_overrides.den.panel_hidden_entities.slice().sort(), hideNumbers.map(lamp));
    assert.equal((await savedWrites()).length, 1);

    await card.locator('.chrome-button[data-role=settings]').tap();
    await exact(modal, words.edit).tap();
    await editing.waitFor();
    await openCard();
    assert.deepEqual(await slots(), []);
    await cardControls.locator('[data-room-shortcut-auto]').tap();
    assert.deepEqual(await slots(), automatic);
    await closeOrganizer();
    await modal.waitFor({state:'hidden'});
    assert.equal(await den.locator('[data-shortcut-edit]').count(), 6);
    await saveDraft('save-automatic-layout');
    await quick(lamp(1)).waitFor();
    assert.equal(await den.locator('.quick-button[data-entity]').count(), 6);
    const savedAutomatic = await stored();
    assert.deepEqual(savedAutomatic.room_overrides.den.panel_hidden_entities.slice().sort(), hideNumbers.map(lamp));
    assert.equal((await savedWrites()).length, 2);
  }

  if (baseline) {
    assert.ok((await calls()).every(request => ['lovelace/config','lovelace/dashboards/list'].includes(request.type)));
    await close();
    await draft.waitFor({state:'hidden'});
    await saveDraft('review');
    const settings = await stored();
    assert.deepEqual(settings.room_overrides.den.panel_hidden_entities, [lamp(1)]);
    assert.equal(await quick(lamp(1)).count(), 1);
    assert.equal((await savedWrites()).length, 1);
  }

  const writesBeforeMember = await calls();
  await page.goto(home + '?member=1');
  await den.waitFor();
  assert.equal(await exact(card, words.discoveryEntry).count(), 0);
  await den.locator('.room-title').tap();
  await device(lamp(7)).waitFor();
  assert.equal(await modal.locator('[data-role=room-edit]').count(), 0);
  if (baseline) assert.equal(await device(lamp(1)).count(), 0);
  else {
    await device(lamp(1)).waitFor();
    await device('switch.loose').waitFor();
    assert.match(await device('switch.loose').innerText(), new RegExp(words.unavailable));
    for (const number of hideNumbers) assert.equal(await device(lamp(number)).count(), 0);
  }
  await close();
  await modal.waitFor({state:'hidden'});
  await card.locator('.chrome-button[data-role=settings]').tap();
  assert.equal(await exact(modal, words.edit).count(), 0);
  assert.deepEqual(await calls(), writesBeforeMember);
  assert.ok((await calls()).every(request => !request.domain && !request.type.startsWith('config/')));
  console.log(`${baseline ? 'Baseline' : 'Candidate'} ${engine} ${locale} new home workflow`);
}

try {
  await runBrowserEngines([[chromium, 'en', 390], [webkit, 'he', 320]], async (launcher, locale, width) => {
    const browser = await launcher.launch();
    try {
      const page = await browser.newPage({ viewport:{width,height:820}, locale, isMobile:true, hasTouch:true, reducedMotion:'reduce' });
      page.setDefaultTimeout(8000);
      const errors = [];
      page.on('pageerror', error => errors.push(error.message));
      await page.route(/https?:\/\//, route => new URL(route.request().url()).origin === origin ? route.continue() : route.abort());
      await exercise(page, locale, launcher.name());
      assert.deepEqual(errors, []);
    } finally {
      await browser.close();
    }
  });
} finally {
  server.closeAllConnections();
  server.close();
}
