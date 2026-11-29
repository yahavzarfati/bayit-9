import assert from 'node:assert/strict';
import { test } from 'node:test';
import { homeDiscoveryEntryLabel, homeDiscoverySummary, hasReviewedHomeDiscovery,
  isFreshHomeStrategy, markHomeDiscoveryReviewed } from '../src/home-discovery.js';
import { generateDashboard } from '../src/strategy-model.js';
import { addRoomDevices } from '../src/home-edit.js';

const state = { state: 'off', attributes: {} };
const card = (config, hass) => generateDashboard(config, hass).views[0].cards[0];

test('fresh discovery marks default strategies and emits only a populated, effective unassigned room reference', () => {
  const hass = {
    areas: { bayit9_unassigned: { name: 'Workshop' } },
    entities: {
      'light.workshop': { area_id: 'bayit9_unassigned' },
      'light.unassigned': {},
      'light.hidden': { hidden_by: 'user' },
      'sensor.diagnostic': { entity_category: 'diagnostic' },
      'input_number.helper': {},
    },
    states: {
      'light.workshop': state, 'light.unassigned': state, 'light.hidden': state,
      'sensor.diagnostic': state, 'input_number.helper': state,
    },
  };
  assert.equal(isFreshHomeStrategy({ type: 'custom:bayit-9', title: 'House', locale: 'he' }), true);
  assert.equal(isFreshHomeStrategy({ room_selection: 'manual' }), false);
  assert.deepEqual(card({ type: 'custom:bayit-9' }, hass).home_discovery,
    { fresh: true, unassigned_room: 'bayit9_unassigned_1' });
  assert.deepEqual(card({ layout: 'header' }, hass).home_discovery,
    { unassigned_room: 'bayit9_unassigned_1' });
  assert.equal(card({ show_unassigned: false }, hass).home_discovery, undefined);
  assert.deepEqual(card({ type: 'custom:bayit-9' }, {}).home_discovery, { fresh: true });
  const projected = card({}, hass);
  const summary = homeDiscoverySummary(projected.rooms, hass, { unassignedRoomId: projected.home_discovery.unassigned_room });
  assert.deepEqual(summary, {
    roomCount: 1, itemCount: 2, unassignedCount: 1, unassignedHasDevices: false, unassignedHasEntities: true,
    unassignedItems: [{ key: 'entity/light.unassigned', name: 'light.unassigned', entities: ['light.unassigned'] }],
    unassignedDevices: [], rooms: [{ id: 'bayit9_unassigned', name: 'Workshop', count: 1 }],
  });
});

test('room review counts shared devices once, tracks native assignment paths and respects current visibility', () => {
  const entity = entity => ({ entity });
  const hass = {
    devices: {
      'cover-bridge': { name_by_user: 'Porch shade', name: 'Shade device' },
      plug: { name: 'Plug' },
      bridge: { name: 'Assigned light bridge' },
    },
    entities: {
      'light.bridge_one': { device_id: 'bridge' },
      'light.bridge_two': { di: 'bridge' },
      'cover.free': { device_id: 'cover-bridge' },
      'sensor.free': { di: 'cover-bridge' },
      'switch.free': { di: 'plug', ai: 'missing-area' },
      'switch.disabled': { disabled_by: 'user' },
      'switch.hidden': { hidden: true },
    },
    states: {
      'light.bridge_one': state, 'light.bridge_two': state, 'cover.free': state, 'sensor.free': state,
      'switch.free': state, 'switch.hidden': state, 'switch.disabled': state, 'light.external': state,
    },
  };
  const rooms = [
    { id: 'living', name: 'Living', entities: [entity('light.bridge_one')] },
    { id: 'kitchen', name: 'Kitchen', entities: [entity('light.bridge_two'), entity('light.missing')] },
    { id: 'unassigned', name: 'Unassigned', entities: ['cover.free', 'sensor.free', 'switch.free',
      'switch.hidden', 'switch.disabled', 'light.external'].map(entity) },
  ];
  assert.deepEqual(homeDiscoverySummary(rooms, hass, {
    unassignedRoomId: 'unassigned', visible: id => id !== 'light.external',
  }), {
    rooms: [{ id: 'living', name: 'Living', count: 1 }, { id: 'kitchen', name: 'Kitchen', count: 1 }],
    roomCount: 2, itemCount: 3, unassignedCount: 2, unassignedHasDevices: true, unassignedHasEntities: true,
    unassignedItems: [
      { key: 'device/cover-bridge', name: 'Porch shade', entities: ['cover.free', 'sensor.free'] },
      { key: 'device/plug', name: 'Plug', entities: ['switch.free'] },
    ],
    unassignedDevices: [{ id: 'cover-bridge', name: 'Porch shade' }],
  });
});

test('batch assignment projects unassigned controls into native and dashboard-only destinations once', () => {
  const unassigned = ['switch.power', 'cover.free', 'light.free'];
  const hass = {
    areas: { den: { name: 'Den' }, studio: { name: 'Studio' } },
    devices: { plug: {} },
    entities: { 'light.den': { area_id: 'den' }, 'switch.power': { di: 'plug' }, 'cover.free': { device_id: 'plug' }, 'light.free': {} },
    states: Object.fromEntries(['light.den', ...unassigned].map(entity => [entity, state])),
  };
  const registry = structuredClone(hass);
  const strategy = {
    room_overrides: {
      bayit_room_yard: { name: 'Yard' },
      den: { hidden_entities: ['switch.power'], panel_hidden_entities: ['switch.power'] },
    },
  };
  const inventory = current => card(current, hass).rooms;
  const idsIn = (rooms, id) => rooms.find(room => room.id === id)?.entities.map(item => item.entity);
  for (const destination of ['den', 'bayit_room_yard']) {
    const before = inventory(strategy).find(room => room.id === destination);
    const draft = addRoomDevices(strategy, { ...before, nativeArea: destination === 'den' }, [...unassigned, unassigned[0]]);
    const rooms = inventory(draft);
    const other = destination === 'den' ? 'bayit_room_yard' : 'den';
    assert.deepEqual(new Set(idsIn(rooms, destination)), new Set(destination === 'den' ? ['light.den', ...unassigned] : unassigned));
    assert.equal(idsIn(rooms, destination).length, destination === 'den' ? 4 : 3);
    assert.deepEqual(idsIn(rooms, other), destination === 'den' ? [] : ['light.den']);
    assert.equal(card(draft, hass).home_discovery, undefined);
    const hidden = { ...draft, hidden_room_ids: [destination] };
    const fallback = card(hidden, hass).home_discovery.unassigned_room;
    assert.deepEqual(new Set(idsIn(inventory(hidden), fallback)), new Set(unassigned));
  }
  assert.deepEqual(hass, registry);
});

test('discovery acknowledgement is local, scoped, and works for the current document when storage is denied', () => {
  const records = new Map();
  const storage = { getItem: key => records.get(key), setItem: (key, value) => records.set(key, value) };
  const window = { localStorage: storage };
  const dashboard = 'bayit-home';
  assert.equal(hasReviewedHomeDiscovery(window, dashboard, 'owner'), false);
  markHomeDiscoveryReviewed(window, dashboard, 'owner');
  assert.equal(hasReviewedHomeDiscovery({ localStorage: storage }, dashboard, 'owner'), true);
  assert.equal(hasReviewedHomeDiscovery(window, dashboard, 'other'), false);
  assert.equal(hasReviewedHomeDiscovery(window, 'other-dashboard', 'owner'), false);
  assert.equal(hasReviewedHomeDiscovery(window, dashboard, undefined), false);
  const restricted = { get localStorage() { throw Error('storage unavailable'); } };
  markHomeDiscoveryReviewed(restricted, dashboard, 'owner');
  assert.equal(hasReviewedHomeDiscovery(restricted, dashboard, 'owner'), true);
  assert.equal(hasReviewedHomeDiscovery(restricted, dashboard, 'other'), false);
  assert.equal(homeDiscoveryEntryLabel('he-IL', 'edit', 2), '2 פריטים ללא שיוך לחדר');
  assert.equal(homeDiscoveryEntryLabel('en', 'welcome'), 'Review discovered rooms');
});
