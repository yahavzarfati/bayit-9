import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { build } from 'esbuild';
import { chromium, webkit } from 'playwright-core';
import { runBrowserEngines } from './browser-engines.mjs';

const { outputFiles: [{ text: fixture }] } = await build({
  stdin: {
    resolveDir: fileURLToPath(new URL('../', import.meta.url)),
    contents: `
      import './src/index.js';
      const Strategy = customElements.get('ll-strategy-dashboard-bayit-9');
      const original = { type: 'custom:bayit-9' };
      let settings = original;
      let failRead = false;
      const calls = [];
      const state = { state: 'off', attributes: {} };
      let hass = {
        user: { id: 'owner-a', is_admin: true },
        areas: { den: { name: 'Den' }, kitchen: { name: 'Kitchen' } },
        devices: { bridge: { area_id: 'den' }, loose: { name_by_user: 'Hall plug' } },
        entities: {
          'light.den': { di: 'bridge' }, 'light.kitchen': { area_id: 'kitchen' },
          'switch.loose': { device_id: 'loose' }, 'sensor.loose': { di: 'loose' },
          'light.hidden': { hidden: true }, 'sensor.diagnostic': { entity_category: 'diagnostic' },
        },
        states: Object.fromEntries(['light.den', 'light.kitchen', 'switch.loose', 'sensor.loose',
          'light.hidden', 'sensor.diagnostic'].map(entity => [entity, state])),
        async callWS(request) {
          calls.push(request.type);
          if (request.type === 'lovelace/dashboards/list') return [{ url_path: 'bayit-discovery', mode: 'storage' }];
          if (request.type === 'lovelace/config') {
            if (failRead) {
              failRead = false;
              throw new Error('Fixture interrupted configuration read');
            }
            return { strategy: structuredClone(settings) };
          }
          if (request.type === 'lovelace/config/save') {
            settings = structuredClone(request.config.strategy);
            sessionStorage.setItem('test-saved-assignment', JSON.stringify({ settings, calls }));
            return;
          }
          throw new Error('Unexpected command ' + request.type);
        },
      };
      const card = document.createElement('bayit-dashboard');
      const render = () => {
        card.setConfig(Strategy.generate(settings, hass).views[0].cards[0]);
        card.hass = hass;
      };
      render();
      document.body.append(card);
      window.discoveryFixture = {
        calls,
        failNextRead() { failRead = true; },
        configure() { settings = { ...original, layout: 'header' }; render(); },
        user(id, is_admin) { hass = { ...hass, user: { id, is_admin } }; card.hass = hass; },
        expandUnassigned() {
          hass = {
            ...hass,
            entities: { ...hass.entities, 'light.hall': {}, 'switch.secondary': { di: 'loose' } },
            states: { ...hass.states, 'light.hall': { ...state, attributes: { friendly_name: 'Hall light' } },
              'switch.secondary': state },
          };
          render();
        },
        rooms() { return card.config.rooms.map(room => ({ id: room.id, entities: room.entities.map(device => device.entity) })); },
        registry() { return JSON.stringify([hass.entities, hass.devices, hass.areas]); },
        assignLooseDevice() {
          const previous = hass;
          hass = { ...hass, devices: { ...hass.devices, loose: { area_id: 'kitchen' } } };
          const changed = Strategy.shouldRegenerate(settings, previous, hass);
          if (changed) render();
          return changed;
        },
      };
    `,
  },
  bundle: true,
  format: 'esm',
  write: false,
});

await runBrowserEngines([[chromium], [webkit]], async engine => {
  const browser = await engine.launch();
  try {
    const page = await browser.newPage({ viewport: { width: 320, height: 790 }, hasTouch: true, reducedMotion: 'reduce' });
    page.setDefaultTimeout(7000);
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    const url = 'http://bayit-discovery-test.local/bayit-discovery/home';
    await page.route('http://bayit-discovery-test.local/**', route => route.fulfill({
      contentType: 'text/html', body: '<!doctype html><meta name="viewport" content="width=device-width,initial-scale=1">',
    }));
    const visit = async () => {
      await page.goto(url);
      await page.addScriptTag({ type: 'module', content: fixture });
      await page.waitForFunction(() => window.discoveryFixture);
    };
    const welcome = page.getByRole('button', { name: 'Review discovered rooms', exact: true });
    const unassigned = page.getByRole('button', { name: '1 item without a room', exact: true });
    const review = page.getByRole('dialog', { name: 'Review home setup', exact: true });
    const arrange = review.getByRole('button', { name: 'Arrange rooms and devices', exact: true });
    const manage = review.getByRole('button', { name: 'Manage dashboard rooms', exact: true });
    const continueToHome = review.getByRole('button', { name: 'Continue to dashboard', exact: true });
    const editing = page.locator('.shell[data-home-editing]');
    const commands = () => page.evaluate(() => window.discoveryFixture.calls);
    const user = (id, admin) => page.evaluate(([id, admin]) => window.discoveryFixture.user(id, admin), [id, admin]);
    await visit();
    await welcome.waitFor();
    assert.equal(await review.count(), 0, 'opening a fresh dashboard has no automatic popup');
    await welcome.tap();
    await review.waitFor();
    assert.deepEqual(await review.locator('dd').allTextContents(), ['2', '3']);
    assert.equal(await review.getByRole('heading', { name: '1 item without a room', exact: true }).count(), 1);
    assert.equal(await review.getByRole('link').first().getAttribute('href'), '/config/devices/dashboard');
    assert.deepEqual(await commands(), []);
    assert.equal(await manage.count(), 0);
    await page.evaluate(() => window.discoveryFixture.failNextRead());
    await arrange.tap();
    await review.getByText('Could not load or save dashboard settings.', { exact: true }).waitFor();
    assert.equal(await editing.count(), 0);
    assert.equal(await arrange.isEnabled(), true);
    await review.getByRole('button', { name: 'Close', exact: true }).tap();
    await review.waitFor({ state: 'hidden' });
    await welcome.tap();
    await review.waitFor();
    await arrange.tap();
    await review.waitFor({ state: 'hidden' });
    await editing.getByRole('button', { name: 'Room devices · Den', exact: true }).waitFor();
    await editing.locator('.home-edit-guide').waitFor();
    assert.match(await editing.locator('.home-edit-guide').textContent(), /Shortcuts/);
    assert.equal(await page.getByRole('dialog').count(), 0);
    assert.deepEqual(await commands(), ['lovelace/dashboards/list', 'lovelace/config', 'lovelace/dashboards/list', 'lovelace/config']);
    await editing.getByRole('button', { name: 'Done', exact: true }).tap();
    await editing.waitFor({ state: 'hidden' });
    await welcome.waitFor({ state: 'hidden' });

    await visit();
    await welcome.waitFor({ state: 'hidden' });
    assert.deepEqual(await commands(), []);
    await user('owner-b', true);
    await welcome.waitFor();
    await welcome.tap();
    await review.waitFor();
    await continueToHome.tap();
    await review.waitFor({ state: 'hidden' });
    await welcome.waitFor({ state: 'hidden' });
    assert.equal(await editing.count(), 0);
    await user('owner-c', true);
    await welcome.waitFor();
    await welcome.tap();
    await review.waitFor();
    await user('member', false);
    await review.waitFor({ state: 'hidden' });
    await welcome.waitFor({ state: 'hidden' });
    assert.deepEqual(await commands(), []);

    await user('owner-b', true);
    await page.evaluate(() => window.discoveryFixture.configure());
    await welcome.waitFor({ state: 'hidden' });
    await unassigned.waitFor({ state: 'hidden' });
    await page.getByRole('button', { name: 'Appearance', exact: true }).tap();
    await page.getByRole('button', { name: 'Edit dashboard', exact: true }).tap();
    await unassigned.waitFor();
    assert.equal(await editing.locator('.home-edit-guide').isVisible(), false);
    await unassigned.tap();
    await review.waitFor();
    assert.equal(await arrange.count(), 0);
    await continueToHome.tap();
    await review.waitFor({ state: 'hidden' });
    await unassigned.waitFor();
    assert.equal(await page.evaluate(() => window.discoveryFixture.assignLooseDevice()), true);
    await unassigned.waitFor({ state: 'hidden' });
    await editing.waitFor();
    assert.deepEqual(await commands(), ['lovelace/dashboards/list', 'lovelace/config']);

    await visit();
    await user('owner-d', true);
    await welcome.tap();
    await review.locator('.home-discovery-device-list > summary').tap();
    await review.getByRole('link', { name: 'Hall plug', exact: true }).tap();
    await page.waitForURL('**/config/devices/device/loose');

    await visit();
    await user('owner-e', true);
    await page.evaluate(() => window.discoveryFixture.expandUnassigned());
    const registry = await page.evaluate(() => window.discoveryFixture.registry());
    const rooms = () => page.evaluate(() => window.discoveryFixture.rooms());
    const selectItems = async () => {
      await review.getByText('Assign to a dashboard room', { exact: true }).tap();
      const choices = review.locator('.home-discovery-assignment');
      await choices.getByRole('combobox', { name: 'Destination room' }).selectOption('kitchen');
      assert.equal(await choices.getByRole('checkbox').count(), 2, 'both switches belong to one native device row');
      await choices.getByRole('checkbox', { name: 'Hall plug', exact: true }).check();
      await choices.getByRole('checkbox', { name: 'Hall light', exact: true }).check();
      return choices.getByRole('button', { name: 'Assign selected', exact: true });
    };
    await welcome.tap();
    const assign = await selectItems();
    await page.evaluate(() => window.discoveryFixture.failNextRead());
    await assign.tap();
    await review.getByRole('alert').getByText('Could not stage the assignment. Reopen this review and try again.').waitFor();
    assert.equal(await editing.count(), 0);
    assert.equal(await assign.isEnabled(), true);
    await assign.tap();
    await review.waitFor({ state: 'hidden' });
    const done = editing.getByRole('button', { name: 'Done', exact: true });
    await done.waitFor();
    const expectedMembers = ['light.kitchen', 'light.hall', 'switch.loose', 'sensor.loose', 'switch.secondary'];
    const preview = await rooms();
    assert.deepEqual(new Set(preview.find(room => room.id === 'kitchen').entities), new Set(expectedMembers));
    assert.equal(preview.find(room => room.id === 'kitchen').entities.length, expectedMembers.length);
    assert.equal(preview.length, 2);
    assert.deepEqual(await commands(), ['lovelace/dashboards/list', 'lovelace/config', 'lovelace/dashboards/list', 'lovelace/config']);
    assert.equal(await page.evaluate(() => window.discoveryFixture.registry()), registry);

    await editing.getByRole('button', { name: 'Undo last change', exact: true }).tap();
    const twoItems = editing.getByRole('button', { name: '2 items without a room', exact: true });
    await twoItems.waitFor();
    assert.equal((await rooms()).length, 3);
    await twoItems.tap();
    const assignAgain = await selectItems();
    await assignAgain.tap();
    await Promise.all([page.waitForEvent('framenavigated'), done.tap()]);
    const saved = await page.evaluate(() => JSON.parse(sessionStorage.getItem('test-saved-assignment')));
    assert.deepEqual(new Set(saved.settings.room_overrides.kitchen.additional_entities), new Set(expectedMembers.slice(1)));
    assert.equal(saved.calls.at(-1), 'lovelace/config/save');
    assert.ok(saved.calls.slice(0, -1).every(type => ['lovelace/dashboards/list', 'lovelace/config'].includes(type)));
    assert.deepEqual(errors, []);
  } finally {
    await browser.close();
  }
});
