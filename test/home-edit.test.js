import assert from 'node:assert/strict';
import test from 'node:test';
import { addRoomDevice, editRoomAppearance, editRoomDeviceVisibility, editRoomDisplay, moveHomeItem, reorderHomeRooms,
  reorderRoomDevices, setRoomShortcuts, summarizeHomeChanges } from '../src/home-edit.js';

const room = { id: 'kitchen', name: 'Kitchen', nativeArea: true, entities: [
  { entity: 'light.ceiling', name: 'Ceiling' }, { entity: 'light.table', name: 'Table' }, { entity: 'cover.window' },
] };

test('visible room orders keep automatic discovery and hidden/manual members', () => {
  const auto = reorderHomeRooms({ room_order: ['kitchen', 'hidden', 'studio'] }, ['studio', 'kitchen']);
  assert.deepEqual(auto, { room_order_mode: 'custom', room_order: ['studio', 'hidden', 'kitchen'] });
  const manual = reorderHomeRooms({ room_selection: 'manual', area_ids: ['kitchen', 'hidden', 'studio'] }, ['studio', 'kitchen']);
  assert.deepEqual(manual, { room_selection: 'manual', area_ids: ['studio', 'hidden', 'kitchen'] });
  assert.deepEqual(moveHomeItem(['a','b','c'], 'a', 'c'), ['b','c','a']);
});

test('inline add mirrors an entity and preserves configured room behaviors', () => {
  const auto = { room_overrides: { kitchen: { panel_hidden_entities: ['light.table'], turn_off_entities: ['light.ceiling'] } } };
  assert.deepEqual(addRoomDevice(auto, room, 'light.wall').room_overrides.kitchen,
    { panel_hidden_entities: ['light.table'], turn_off_entities: ['light.ceiling'], additional_entities: ['light.wall'] });
  assert.deepEqual(addRoomDevice(auto, room, 'light.table').room_overrides.kitchen,
    { turn_off_entities: ['light.ceiling'] });
  const manual = { room_overrides: { kitchen: { entities: ['light.ceiling', 'light.unavailable'],
    sections: [{ id:'light', kind:'lights', entities:['light.ceiling'] }] } } };
  const next = addRoomDevice(manual, room, 'light.wall', 'light');
  assert.deepEqual(next.room_overrides.kitchen.entities, ['light.ceiling','light.unavailable','light.wall']);
  assert.deepEqual(next.room_overrides.kitchen.sections[0].entities, ['light.ceiling','light.wall']);
  assert.deepEqual(next.room_overrides.kitchen.keep_in_automatic_room_entities, ['light.wall']);
});

test('draft updates keep room-local scope and preserve other shortcuts and section members', () => {
  const previous = { room_shortcuts: { other: ['cover.other'] }, room_overrides: { kitchen: {
    shortcut_selection: 'auto', room_temperature_entity: 'sensor.kitchen', room_temperature_fallback_entity: 'climate.kitchen',
    sections: [{ id:'lights', kind:'lights', entities:['light.ceiling','light.missing','light.table'] }],
  } } };
  let edited = setRoomShortcuts(previous, room, ['cover.window','light.table']);
  edited = editRoomAppearance(edited, room.id, { name:'Main kitchen', temperatureEntity: null });
  edited = editRoomDeviceVisibility(edited, room.id, 'light.table', false);
  edited = reorderRoomDevices(edited, room, ['light.table','light.ceiling'], 'lights', ['light.ceiling','light.table']);
  assert.deepEqual(edited.room_shortcuts, { other:['cover.other'], kitchen:['cover.window','light.table'] });
  assert.deepEqual(edited.room_overrides.kitchen.sections[0].entities, ['light.table','light.missing','light.ceiling']);
  assert.equal(edited.room_overrides.kitchen.room_temperature_entity, undefined);
  assert.equal(edited.room_overrides.kitchen.room_temperature_fallback_entity, undefined);
  assert.deepEqual(edited.room_overrides.kitchen.panel_hidden_entities, ['light.table']);
  assert.equal(previous.room_overrides.kitchen.name, undefined);
});

test('room display and its Home shortcuts can be curated together without dropping room settings', () => {
  const legacy = { room_overrides: { kitchen: {
    hidden_entities: ['light.ceiling','light.table'], turn_off_entities: ['cover.window'],
    panel_hidden_entities: ['cover.window'],
  } }, room_shortcuts: { kitchen: ['cover.window','light.dormant'], other: ['cover.other'] } };
  const next = editRoomDisplay(legacy, room, {
    visibility: [{ entity:'light.ceiling', visible:true }], shortcuts: ['light.table'],
  });
  assert.deepEqual(next.room_overrides.kitchen, {
    panel_hidden_entities: ['cover.window','light.table'], turn_off_entities: ['cover.window'],
  });
  assert.deepEqual(next.room_shortcuts, { kitchen: ['light.table'], other: ['cover.other'] });
  const empty = editRoomDisplay(legacy, room, { shortcuts: [] });
  assert.deepEqual(empty.room_shortcuts.kitchen, [], 'Clearing the visible slots also clears saved entries that used to be dormant');
  const restored = editRoomDisplay(empty, room, { automaticShortcuts: true });
  assert.equal(restored.room_overrides.kitchen.shortcut_selection, 'auto');
  assert.deepEqual(restored.room_shortcuts.kitchen, []);
  const visibilityOnly = editRoomDisplay(legacy, room, { visibility: [{ entity:'cover.window', visible:true }] });
  assert.equal(visibilityOnly.room_shortcuts, legacy.room_shortcuts);
});

test('review distinguishes membership differences and reorder in visible room cards', () => {
  const other = { id:'studio', name:'Studio', entities:[] };
  const updated = { ...room, name:'Main kitchen', entities:[...room.entities, { entity:'light.wall', name:'Wall' }],
    panelHidden:new Set(['light.table']), shortcuts:['cover.window'] };
  const result = summarizeHomeChanges([room,other], [other,updated]);
  assert.equal(result.reordered, true);
  assert.equal(result.rooms.length, 1);
  assert.equal(result.rooms[0].renamed, 'Kitchen');
  assert.deepEqual(result.rooms[0].added, ['Wall']);
  assert.deepEqual(result.rooms[0].removed, ['Table']);
  assert.equal(result.rooms[0].shortcuts, true);
});
