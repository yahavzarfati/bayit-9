import assert from 'node:assert/strict';
import { test } from 'node:test';
import { configurationDraftConflicts, loadConfiguration, rebaseConfigurationDraft, recoverConfigurationDraft, saveConfiguration } from '../src/dashboard-configuration.js';

function dashboard(initial = { title: 'Example', strategy: { type: 'custom:bayit-9', locale: 'en', unknown: true } }) {
  const calls = [];
  let config = initial;
  const hass = {
    user: { is_admin: true },
    async callWS(command) {
      calls.push(command);
      if (command.type === 'lovelace/dashboards/list') return [
        { url_path: 'example-home', mode: 'storage' },
        { url_path: 'another-home', mode: 'yaml' },
      ];
      if (command.type === 'lovelace/config') return structuredClone(config);
      if (command.type === 'lovelace/config/save') config = structuredClone(command.config);
    },
  };
  return { hass, calls, get config() { return config; } };
}

test('saves only the active storage dashboard strategy after rereading it', async () => {
  const { hass, calls } = dashboard();
  const base = await loadConfiguration(hass, '/example-home/home');
  const patch = { ...base.strategy, area_ids: ['bayit_room_1'] };
  await saveConfiguration(hass, base, patch);
  assert.deepEqual(calls.at(-1), {
    type: 'lovelace/config/save', url_path: 'example-home',
    config: { title: 'Example', strategy: patch },
  });
  assert.equal(calls.at(-2).force, true);
});

test('round-trips the effective legacy options, preserving outer and unknown keys', async () => {
  const type = 'custom:bayit-9';
  const options = { locale:'he', area_ids:['studio'], future_option:{ keep:true } };
  const input = { title:'Example', future_dashboard_key:47, strategy:{ type, options } };
  const fixture = dashboard(input);
  const base = await loadConfiguration(fixture.hass, '/example-home/home');
  assert.deepEqual(base.strategy, { type, ...options });
  assert.deepEqual(fixture.config, input);
  assert.equal(fixture.calls.some(call => call.type === 'lovelace/config/save'), false);

  await fixture.hass.callWS({ type:'lovelace/config/save',
    config:{ ...input, strategy:{ type, options:{ ...options, area_ids:['lounge'] } } } });
  await assert.rejects(() => saveConfiguration(fixture.hass, base, { ...base.strategy, title:'My draft' }),
    { code:'setup_conflict' });
  assert.equal(fixture.calls.filter(call => call.type === 'lovelace/config/save').length, 1);

  const current = await loadConfiguration(fixture.hass, '/example-home/home');
  await saveConfiguration(fixture.hass, current, { ...current.strategy, title:'Renamed' });
  assert.deepEqual(fixture.config, { ...input, strategy:{ type, ...options, area_ids:['lounge'], title:'Renamed' } });
});

test('uses the stored strategy type even when legacy options contain a type key', async () => {
  const type = 'custom:bayit-9';
  const fixture = dashboard({ strategy: { type, options: { type: 'legacy-local-option', locale: 'he' } } });
  const base = await loadConfiguration(fixture.hass, '/example-home/home');
  assert.deepEqual(base.strategy, { type, locale: 'he' });
  await saveConfiguration(fixture.hass, base, { ...base.strategy, locale: 'en' });
  assert.deepEqual(fixture.config.strategy, { type, locale: 'en' });
});

test('keeps an options key untouched in an already-flat strategy', async () => {
  const strategy = { type:'custom:bayit-9', options:{ future_option:true }, locale:'en' };
  const fixture = dashboard({ strategy });
  const base = await loadConfiguration(fixture.hass, '/example-home/home');
  assert.deepEqual(base.strategy, strategy);
  await saveConfiguration(fixture.hass, base, { ...strategy, locale:'he' });
  assert.deepEqual(fixture.config.strategy, { ...strategy, locale:'he' });
});

test('refuses to edit a YAML dashboard and avoids overwriting a concurrent strategy change', async () => {
  const { hass, calls } = dashboard();
  await assert.rejects(() => loadConfiguration(hass, '/another-home/home'), { code: 'setup_storage' });
  const base = await loadConfiguration(hass, '/example-home/home');
  await saveConfiguration(hass, base, { ...base.strategy, title: 'From another tab' });
  await assert.rejects(() => saveConfiguration(hass, base, { ...base.strategy, title: 'My draft' }), { code: 'setup_conflict' });
  assert.equal(calls.filter(call => call.type === 'lovelace/config/save').length, 1);
  hass.user.is_admin = false;
  await assert.rejects(() => loadConfiguration(hass, '/example-home/home'), { code: 'setup_storage' });
});

test('room drafts merge unrelated changes without replacing the saved dashboard or authored room fields', async () => {
  const strategy = {
    type: 'custom:bayit-9',
    room_overrides: { kitchen: { icon:'mdi:fridge' } },
    profiles: [{ entity:'switch.heater', kind:'heater' }],
  };
  const fixture = dashboard({ title:'Example', strategy });
  const base = await loadConfiguration(fixture.hass, '/example-home/home');
  const saved = structuredClone(base.strategy);
  saved.room_overrides.kitchen.name = 'New kitchen';
  saved.room_overrides.lounge = { icon:'mdi:sofa' };
  saved.hidden_room_ids = ['garage'];
  await fixture.hass.callWS({ type:'lovelace/config/save', config:{ title:'New sidebar title', strategy:saved } });

  const local = structuredClone(base.strategy);
  local.room_overrides.kitchen.hidden_entities = ['light.counter'];
  local.room_overrides.kitchen.entity_order = ['cover.window', 'light.ceiling'];
  await saveConfiguration(fixture.hass, base, local, { mergeDraft:true });

  assert.deepEqual(fixture.config, {
    title:'New sidebar title',
    strategy: {
      ...saved,
      room_overrides: {
        ...saved.room_overrides,
        kitchen: { ...saved.room_overrides.kitchen, hidden_entities:['light.counter'],
          entity_order:['cover.window', 'light.ceiling'] },
      },
    },
  });
});

test('concurrent saves on the same connection merge against the first completed write', async () => {
  const fixture = dashboard();
  const base = await loadConfiguration(fixture.hass, '/example-home/home');
  const connection = {};
  const update = patch => saveConfiguration({ ...fixture.hass, connection }, base,
    { ...base.strategy, ...patch }, { mergeDraft: true });

  await Promise.all([
    update({ title: 'Shared room name' }),
    update({ room_order_mode: 'custom' }),
  ]);

  assert.equal(fixture.config.strategy.title, 'Shared room name');
  assert.equal(fixture.config.strategy.room_order_mode, 'custom');
});

test('browser locks serialize save operations from separate tabs on the same dashboard', async () => {
  const descriptors = Object.fromEntries(['isSecureContext', 'navigator']
    .map(key => [key, Object.getOwnPropertyDescriptor(globalThis, key)]));
  const locks = [];
  let previous = Promise.resolve();
  Object.defineProperty(globalThis, 'isSecureContext', { configurable:true, value:true });
  Object.defineProperty(globalThis, 'navigator', { configurable:true, value:{
    locks:{ request(name, write) {
      locks.push(name);
      const result = previous.then(write);
      previous = result.catch(() => {});
      return result;
    } },
  } });
  try {
    const fixture = dashboard();
    const base = await loadConfiguration(fixture.hass, '/example-home/home');
    const first = { ...fixture.hass, connection:{} };
    const second = { ...fixture.hass, connection:{} };
    await Promise.all([
      saveConfiguration(first, base, { ...base.strategy, title:'From tab one' }, { mergeDraft:true }),
      saveConfiguration(second, base, { ...base.strategy, layout:'header' }, { mergeDraft:true }),
    ]);
    assert.deepEqual(locks, ['bayit-9:lovelace:example-home', 'bayit-9:lovelace:example-home']);
    assert.deepEqual(fixture.calls.slice(2).map(call => call.type),
      ['lovelace/config', 'lovelace/config/save', 'lovelace/config', 'lovelace/config/save']);
    assert.deepEqual(fixture.config.strategy, { ...base.strategy, title:'From tab one', layout:'header' });
  } finally {
    for (const [key, descriptor] of Object.entries(descriptors)) {
      if (descriptor) Object.defineProperty(globalThis, key, descriptor);
      else delete globalThis[key];
    }
  }
});

test('room drafts preserve their changes when two editors change the same order', async () => {
  const strategy = { type:'custom:bayit-9', room_order_mode:'custom', room_order:['a', 'b', 'c'] };
  const fixture = dashboard({ strategy });
  const base = await loadConfiguration(fixture.hass, '/example-home/home');
  const saved = { ...strategy, room_order:['b', 'c', 'a'] };
  await fixture.hass.callWS({ type:'lovelace/config/save', config:{ strategy:saved } });
  const draft = { ...base.strategy, room_order:['c', 'a', 'b'] };
  await assert.rejects(() => saveConfiguration(fixture.hass, base, draft, { mergeDraft:true }), { code:'setup_conflict' });
  assert.deepEqual(fixture.config.strategy, saved);
  assert.deepEqual(draft.room_order, ['c', 'a', 'b']);
  assert.equal(fixture.calls.filter(call => call.type === 'lovelace/config/save').length, 1);
});

test('uses the current conflicting fields while retaining other edits in the same room', () => {
  const base = { title:'Old', rooms:{ kitchen:{ name:'Kitchen', icon:'old' }, patio:{ name:'Patio' } },
    room_order:['kitchen','patio'], locale:'en' };
  const draft = { ...base, title:'Draft', rooms:{ kitchen:{ name:'Renamed', icon:'old', hidden_entities:['light.counter'] },
    patio:{ name:'Garden' } },
    room_order:['patio','kitchen'], layout:'header' };
  const saved = { ...base, title:'Current', rooms:{ kitchen:{ name:'Current kitchen', icon:'new' } },
    room_order:['kitchen','den'], locale:'he' };

  assert.equal(rebaseConfigurationDraft(base, draft, saved), null);
  assert.deepEqual(recoverConfigurationDraft(base, draft, saved), {
    title:'Current', rooms:{ kitchen:{ name:'Current kitchen', icon:'new', hidden_entities:['light.counter'] } },
    room_order:['kitchen','den'], locale:'he', layout:'header',
  });
  assert.deepEqual(recoverConfigurationDraft(saved, { ...saved, layout:'header' }, saved), { ...saved, layout:'header' });
  assert.deepEqual(draft.rooms.patio, { name:'Garden' });
});

test('lists every conflicting setting with each version and treats shortcut order as a single value', () => {
  const desk = 'light.desk';
  const heater = 'switch.heater';
  const shelf = 'light.shelf';
  const base = { title:'Home', room_shortcuts:{ studio:[desk, heater, shelf], lounge:[shelf] },
    room_overrides:{ studio:{ name:'Studio', panel_hidden_entities:[heater] } } };
  const draft = { ...base, title:'My home', locale:'he', room_shortcuts:{ ...base.room_shortcuts, studio:[heater, desk, shelf] },
    room_overrides:{ studio:{ name:'My studio', panel_hidden_entities:undefined } } };
  const saved = { ...base, title:'Our home', room_shortcuts:{ ...base.room_shortcuts, studio:[shelf, heater, desk] },
    room_overrides:{ studio:{ name:'Our studio', panel_hidden_entities:[], icon:'mdi:desk' } } };

  assert.deepEqual(configurationDraftConflicts(base, draft, saved), [
    { path:['title'], draft:'My home', saved:'Our home' },
    { path:['room_shortcuts','studio'], draft:[heater, desk, shelf], saved:[shelf, heater, desk] },
    { path:['room_overrides','studio','name'], draft:'My studio', saved:'Our studio' },
    { path:['room_overrides','studio','panel_hidden_entities'], draft:undefined, saved:[] },
  ]);
  assert.deepEqual(configurationDraftConflicts(base, draft, { ...base, layout:'header' }), []);
  assert.equal(rebaseConfigurationDraft(base, draft, saved), null);
  assert.deepEqual(recoverConfigurationDraft(base, draft, saved), { ...saved, locale:'he' });
});

test('a conflicting save identifies its current strategy for editor recovery', async () => {
  const fixture = dashboard();
  const base = await loadConfiguration(fixture.hass, '/example-home/home');
  const latest = { ...base.strategy, title:'From another editor' };
  await saveConfiguration(fixture.hass, base, latest);
  await assert.rejects(() => saveConfiguration(fixture.hass, base, { ...base.strategy, title:'Draft' }, { mergeDraft:true }),
    { code:'setup_conflict', currentStrategy:latest });
  assert.equal(fixture.calls.filter(call => call.type === 'lovelace/config/save').length, 1);
});

test('retrying a draft already applied on the server avoids another write', async () => {
  const fixture = dashboard();
  const base = await loadConfiguration(fixture.hass, '/example-home/home');
  const draft = { ...base.strategy, title: 'Saved before the response was lost' };
  await saveConfiguration(fixture.hass, base, draft, { mergeDraft:true });
  assert.equal(await saveConfiguration(fixture.hass, base, draft, { mergeDraft:true }), true);
  assert.equal(fixture.calls.filter(call => call.type === 'lovelace/config/save').length, 1);
  assert.deepEqual(fixture.config.strategy, draft);
});

test('a save confirmed by a retry does not write again after a lost acknowledgement', async () => {
  const fixture = dashboard();
  const connection = Object.assign(new EventTarget(), { connected:true });
  const hass = { ...fixture.hass, connection };
  const base = await loadConfiguration(hass, '/example-home/home');
  const draft = { ...base.strategy, layout:'header' };
  hass.callWS = async command => {
    const result = await fixture.hass.callWS(command);
    if (command.type === 'lovelace/config/save') {
      connection.connected = false;
      connection.dispatchEvent(new Event('disconnected'));
      connection.connected = true;
      throw new Error('Save acknowledgement lost');
    }
    return result;
  };
  await assert.rejects(() => saveConfiguration(hass, base, draft), { code:'setup_offline' });
  assert.deepEqual(fixture.config.strategy, draft);
  assert.equal(await saveConfiguration(hass, base, draft), true);
  assert.equal(fixture.calls.filter(call => call.type === 'lovelace/config/save').length, 1);
});

test('offline frontend or transport rejects configuration requests before they can be queued', async () => {
  const { hass, calls } = dashboard();
  const base = await loadConfiguration(hass, '/example-home/home');
  for (const offline of [{ connected:false }, { connected:true, connection:{ connected:false } }]) {
    const snapshot = { ...hass, ...offline };
    const callCount = calls.length;
    await assert.rejects(() => loadConfiguration(snapshot, '/example-home/home'), { code:'setup_offline' });
    await assert.rejects(() => saveConfiguration(snapshot, base, { ...base.strategy, title:'Offline draft' }),
      { code:'setup_offline' });
    assert.equal(calls.length, callCount);
  }
});

test('a fast reconnect invalidates the current configuration load before another read', async () => {
  const fixture = dashboard();
  const connection = Object.assign(new EventTarget(), { connected:true });
  const hass = { ...fixture.hass, connection };
  for (const droppedAt of ['lovelace/dashboards/list', 'lovelace/config']) {
    fixture.calls.length = 0;
    hass.callWS = async command => {
      const result = await fixture.hass.callWS(command);
      if (command.type === droppedAt) {
        connection.connected = false;
        connection.dispatchEvent(new Event('disconnected'));
        connection.connected = true;
      }
      return result;
    };
    await assert.rejects(() => loadConfiguration(hass, '/example-home/home'), { code:'setup_offline' });
    assert.equal(fixture.calls.at(-1).type, droppedAt);
  }

  hass.callWS = fixture.hass.callWS;
  const current = await loadConfiguration(hass, '/example-home/home');
  assert.deepEqual(current.strategy, fixture.config.strategy);
});

test('disconnecting during the freshness read leaves the draft unsent until a new save', async () => {
  const fixture = dashboard();
  const connection = { connected:true };
  const hass = { ...fixture.hass, connection };
  const base = await loadConfiguration(hass, '/example-home/home');
  const draft = { ...base.strategy, title:'Hold until online' };
  hass.callWS = async command => {
    const result = await fixture.hass.callWS(command);
    if (command.type === 'lovelace/config') connection.connected = false;
    return result;
  };
  await assert.rejects(() => saveConfiguration(hass, base, draft), { code:'setup_offline' });
  assert.deepEqual(fixture.config.strategy, base.strategy);
  connection.connected = true;
  hass.callWS = fixture.hass.callWS;
  assert.equal(fixture.calls.filter(call => call.type === 'lovelace/config/save').length, 0);
  assert.equal(await saveConfiguration(hass, base, draft), true);
  assert.deepEqual(fixture.config.strategy, draft);
});

test('a save started on a dropped transport cannot continue even after a fast reconnect', async () => {
  const fixture = dashboard();
  const connection = Object.assign(new EventTarget(), { connected:true });
  const hass = { ...fixture.hass, connection };
  const base = await loadConfiguration(hass, '/example-home/home');
  const draft = { ...base.strategy, title:'Retry explicitly' };
  hass.callWS = async command => {
    const result = await fixture.hass.callWS(command);
    if (command.type === 'lovelace/config') {
      connection.connected = false;
      connection.dispatchEvent(new Event('disconnected'));
      connection.connected = true;
    }
    return result;
  };
  await assert.rejects(() => saveConfiguration(hass, base, draft), { code:'setup_offline' });
  assert.equal(fixture.calls.filter(call => call.type === 'lovelace/config/save').length, 0);
  assert.deepEqual(fixture.config.strategy, base.strategy);
});
