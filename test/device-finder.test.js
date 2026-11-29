import assert from 'node:assert/strict';
import test from 'node:test';
import { filterFinderEntries, finderFavoritesStorageKey, finderTitle, getFinderFavorites, indexFinderEntries,
  isFinderFavorite, readFinderFavorites, toggleFinderFavorite, watchFinderFavorites } from '../src/device-finder.js';

const inventory = {
  rooms: [
    { id: 'kitchen', name: 'מטבח', keywords: 'Cuisine' },
    { id: 'secure-room', name: 'ממ״ד' },
    { id: 'bathroom', name: 'אמבטיה' },
    { id: 'bathroom', name: 'Duplicate' },
  ],
  devices: [
    { room: 'kitchen', entity: 'cover.kitchen_left', name: 'תריס שמאל', available: false },
    { room: 'kitchen', entity: 'cover.kitchen_left', name: 'Duplicate' },
    { room: 'kitchen', entity: 'light.kitchen_strip', name: 'Éclairage', keywords: ['Kitchen strip', 'counter', null] },
    { room: 'secure-room', entity: 'light.night', name: 'מְנוֹרַת לילה' },
    { room: 'bathroom', entity: 'switch.ir_heater', name: 'חימום', kind: 'heater' },
    { room: 'bathroom', entity: 'switch.boiler', name: 'דוד', kind: 'boiler' },
    { room: 'unlisted', entity: 'light.hidden_group', name: 'Hidden' },
  ],
};
const keys = entries => entries.map(entry => entry.key);

test('indexes only declared navigation entries, retaining room context, kind, and availability', () => {
  const entries = indexFinderEntries(inventory, 'he');
  assert.deepEqual(keys(entries), [
    'room/kitchen',
    'room/secure-room',
    'room/bathroom',
    'device/kitchen/cover.kitchen_left',
    'device/kitchen/light.kitchen_strip',
    'device/secure-room/light.night',
    'device/bathroom/switch.ir_heater',
    'device/bathroom/switch.boiler',
  ]);
  assert.equal(entries[3].available, false);
  assert.equal(entries[3].roomName, 'מטבח');
  assert.equal(entries[6].category, 'תנורי חימום');
  assert.equal(entries[7].category, 'דודי מים');
});

test('matches mixed Hebrew and English terms across name, synonyms, room, category, and entity ID', () => {
  const entries = indexFinderEntries(inventory, 'he-IL');
  assert.equal(finderTitle('he-IL'), 'חיפוש חדרים ומכשירים');
  assert.deepEqual(keys(filterFinderEntries(entries, { query: '  תריס במטבח ' })), ['device/kitchen/cover.kitchen_left']);
  assert.deepEqual(keys(filterFinderEntries(entries, { query: 'ממד מנורת' })), ['device/secure-room/light.night']);
  assert.deepEqual(keys(filterFinderEntries(entries, { query: 'eclairage  cuisine' })), ['device/kitchen/light.kitchen_strip']);
  assert.deepEqual(keys(filterFinderEntries(entries, { query: 'counter cuisine' })), ['device/kitchen/light.kitchen_strip']);
  assert.deepEqual(keys(filterFinderEntries(entries, { query: 'cover.kitchen_left' })), ['device/kitchen/cover.kitchen_left']);
  assert.deepEqual(keys(filterFinderEntries(entries, { query: 'חימום אמבטיה' })), ['device/bathroom/switch.ir_heater']);
});

test('filters favorites to visible rows and limits stored records to well-formed routes', () => {
  const entries = indexFinderEntries(inventory);
  const favorites = readFinderFavorites(JSON.stringify([
    'device/kitchen/cover.kitchen_left', 'room/kitchen', 'room/kitchen',
    'device/hidden/light.night', 'bad', null,
  ]));
  assert.deepEqual(keys(filterFinderEntries(entries, { filter: 'favorites', favorites })),
    ['room/kitchen', 'device/kitchen/cover.kitchen_left']);
  assert.deepEqual(keys(filterFinderEntries(entries, { query: 'light', filter: 'favorites', favorites })), []);
  assert.equal(readFinderFavorites('{').size, 0);
  assert.equal(readFinderFavorites(JSON.stringify({ favorites: [...favorites] })).size, 0);
  assert.equal(readFinderFavorites(JSON.stringify(Array.from({ length: 121 }, (_, index) => 'room/' + index))).size, 100);
  assert.notEqual(finderFavoritesStorageKey('["A","B"]', 'C'), finderFavoritesStorageKey('["A"', '"B"],"C"'));
  assert.notEqual(finderFavoritesStorageKey('bayit', 'alice'), finderFavoritesStorageKey('bayit', 'bob'));
  assert.notEqual(finderFavoritesStorageKey('bayit', 'alice'), finderFavoritesStorageKey('bayit-copy', 'alice'));
  assert.equal(finderFavoritesStorageKey('bayit', undefined), undefined);
});

test('one entity included in two rooms keeps the distinct Bayit destinations', () => {
  const entries = indexFinderEntries({
    rooms: [{ id: 'room-1', name: 'Room 1' }, { id: 'room-2', name: 'Room 2' }],
    devices: [
      { room: 'room-1', entity: 'light.shared', name: 'Shared lamp' },
      { room: 'room-2', entity: 'light.shared', name: 'Shared lamp' },
    ],
  });
  assert.deepEqual(keys(filterFinderEntries(entries, { filter: 'devices', query: 'shared lamp' })),
    ['device/room-1/light.shared', 'device/room-2/light.shared']);
  assert.deepEqual(keys(filterFinderEntries(entries, { filter: 'rooms', query: 'room 2' })), ['room/room-2']);
});

function favoriteBrowser() {
  const items = new Map();
  const view = new EventTarget();
  view.CustomEvent = CustomEvent;
  view.localStorage = {
    getItem: key => items.get(key) ?? null,
    setItem: (key, value) => items.set(key, value),
  };
  const ownerDocument = { defaultView: view };
  return { view, ownerDocument };
}

test('switcher and room can read the existing per-user pins, sharing a single visible result list', () => {
  const { view, ownerDocument } = favoriteBrowser();
  const options = { ownerDocument, scope:'bayit', userId:'alice', locale:'he', inventory };
  const storageKey = finderFavoritesStorageKey(options.scope, options.userId);
  view.localStorage.setItem(storageKey, JSON.stringify([
    'device/bathroom/switch.ir_heater', 'room/kitchen', 'device/kitchen/cover.kitchen_left',
    'device/kitchen/light.restricted',
  ]));
  assert.deepEqual(keys(getFinderFavorites(options)), [
    'device/bathroom/switch.ir_heater', 'room/kitchen', 'device/kitchen/cover.kitchen_left',
  ]);
  assert.deepEqual(keys(getFinderFavorites({ ...options, roomId:'kitchen' })), ['device/kitchen/cover.kitchen_left']);
  assert.deepEqual(getFinderFavorites({ ...options, userId:'bob' }), []);
  assert.deepEqual(getFinderFavorites({ ...options, scope:'second-dashboard' }), []);
});

test('toggle notifies only the matching view subscribers and saves the shared pin once', () => {
  const { view, ownerDocument } = favoriteBrowser();
  const options = { ownerDocument, scope:'bayit', userId:'alice', roomId:'kitchen', entityId:'cover.kitchen_left' };
  const seen = [];
  const stop = watchFinderFavorites(options, () => seen.push(isFinderFavorite(options)));
  const stopOther = watchFinderFavorites({ ...options, userId:'bob' }, () => seen.push('other user'));
  assert.equal(toggleFinderFavorite(options), true);
  assert.equal(toggleFinderFavorite({ ...options, roomId:'/' }), false);
  assert.equal(toggleFinderFavorite({ ...options, userId:undefined }), false);
  assert.equal(toggleFinderFavorite(options), false);
  assert.deepEqual(seen, [true, false]);

  const storageKey = finderFavoritesStorageKey(options.scope, options.userId);
  view.localStorage.setItem(storageKey, JSON.stringify(['device/kitchen/cover.kitchen_left']));
  const emitStorage = storageArea => view.dispatchEvent(Object.assign(new Event('storage'), { key:storageKey, storageArea }));
  emitStorage({});
  emitStorage(view.localStorage);
  assert.deepEqual(seen, [true, false, true]);
  stop();
  stopOther();
  toggleFinderFavorite(options);
  assert.deepEqual(seen, [true, false, true]);
});

test('blocked local storage retains pins in the current browser window and per signed-in user', () => {
  const { view, ownerDocument } = favoriteBrowser();
  view.localStorage.setItem = () => { throw new Error('Storage disabled'); };
  const options = { ownerDocument, scope:'bayit', userId:'alice', inventory, roomId:'kitchen' };
  assert.equal(toggleFinderFavorite(options), true);
  assert.equal(isFinderFavorite(options), true);
  assert.deepEqual(keys(getFinderFavorites({ ...options, roomId:undefined })), ['room/kitchen']);
  assert.equal(isFinderFavorite({ ...options, userId:'bob' }), false);
  assert.equal(toggleFinderFavorite(options), false);
  assert.equal(isFinderFavorite(options), false);
});
