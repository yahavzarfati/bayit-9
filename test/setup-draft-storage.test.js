import assert from 'node:assert/strict';
import { test } from 'node:test';
import { setupDraftStore } from '../src/setup-draft-storage.js';

const strategy = { type:'custom:bayit-9', title:'Shared home', hidden_room_ids:['garage'] };
const base = { urlPath:'shared-home', strategy };
const draft = { ...strategy, hidden_room_ids:['garage', 'attic'] };

function storage() {
  const entries = new Map();
  return {
    entries,
    getItem: key => entries.get(key) ?? null,
    setItem(key, value) { entries.set(key, value); },
    removeItem(key) { entries.delete(key); },
  };
}

test('preserves a draft across a reload only for its original dashboard and account', () => {
  const sessionStorage = storage();
  const store = setupDraftStore({ sessionStorage });
  const session = { base, draft, undo:[strategy], pendingSave:Promise.resolve() };
  store.remember('owner', session);
  assert.equal(store.get('owner', base.urlPath), session, 'remounts use the live session and pending save');

  const reloaded = setupDraftStore({ sessionStorage });
  assert.equal(reloaded.get('other-owner', base.urlPath), undefined);
  assert.equal(reloaded.get('owner', 'other-home'), undefined);
  assert.deepEqual(reloaded.restore('owner', base), { base, draft });
  assert.equal(reloaded.restore('owner', { ...base, strategy:{ ...strategy, title:'New title' } }).draft.title, 'Shared home');
});

test('recovers an overlapping local edit even when another administrator changed the saved rule', () => {
  const sessionStorage = storage();
  setupDraftStore({ sessionStorage }).remember('owner', { base, draft });

  const reloaded = setupDraftStore({ sessionStorage });
  const latest = { ...base, strategy:{ ...strategy, hidden_room_ids:['garden'] } };
  assert.deepEqual(reloaded.restore('owner', latest), { base, draft });
});

test('clears a draft after a lost save response when the intended changes are already on the server', () => {
  const sessionStorage = storage();
  setupDraftStore({ sessionStorage }).remember('owner', { base, draft });

  const reloaded = setupDraftStore({ sessionStorage });
  const latest = { ...base, strategy:{ ...draft, title:'Changed in another tab' } };
  assert.equal(reloaded.restore('owner', latest), undefined);
  assert.equal(sessionStorage.entries.size, 0);
});

test('removes only the expected live draft and ignores malformed persisted strategies', () => {
  const sessionStorage = storage();
  const store = setupDraftStore({ sessionStorage });
  const first = { base, draft };
  const next = { base, draft:{ ...draft, title:'My home' } };
  store.remember('owner', first);
  store.remember('owner', next);
  store.remove('owner', base.urlPath, first);
  assert.equal(store.get('owner', base.urlPath), next);
  store.remove('owner', base.urlPath, next);
  assert.equal(setupDraftStore({ sessionStorage }).get('owner', base.urlPath), undefined);

  for (const value of ['{', '{"base":null}', JSON.stringify({ base:strategy, draft:{ type:'custom:other' } })]) {
    const key = 'bayit-9.setup-draft.v1:' + JSON.stringify(['owner', base.urlPath]);
    sessionStorage.setItem(key, value);
    assert.equal(setupDraftStore({ sessionStorage }).get('owner', base.urlPath), undefined);
  }
});

test('works in memory when browser storage is blocked and never persists a draft without an account ID', () => {
  const blockedView = { get sessionStorage() { throw new Error('Storage blocked'); } };
  const store = setupDraftStore(blockedView);
  const session = { base, draft };
  store.remember('owner', session);
  assert.equal(setupDraftStore(blockedView).get('owner', base.urlPath), session);
  store.remove('owner', base.urlPath, session);
  assert.equal(store.get('owner', base.urlPath), undefined);

  const sessionStorage = storage();
  const anonymousStore = setupDraftStore({ sessionStorage });
  anonymousStore.remember(undefined, session);
  assert.equal(sessionStorage.entries.size, 0);
});

test('missing drafts are checked once and do not prevent a later draft or its removal', () => {
  const sessionStorage = storage();
  const read = sessionStorage.getItem;
  let reads = 0;
  sessionStorage.getItem = key => { reads += 1; return read(key); };
  const store = setupDraftStore({ sessionStorage });
  assert.equal(store.get('owner', base.urlPath), undefined);
  assert.equal(store.get('owner', base.urlPath), undefined);
  assert.equal(reads, 1);

  const session = { base, draft };
  store.remember('owner', session);
  assert.equal(store.get('owner', base.urlPath), session);
  store.remove('owner', base.urlPath, session);
  assert.equal(store.get('owner', base.urlPath), undefined);
  assert.equal(reads, 1);
});
