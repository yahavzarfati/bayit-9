import { configurationDraftAlreadyApplied } from './dashboard-configuration.js';
import { STRATEGY_NAME } from './strategy-model.js';

const prefix = 'bayit-9.setup-draft.v1:';
const stores = new WeakMap();
const keyFor = (userId, urlPath) => prefix + JSON.stringify([userId, urlPath]);
const isStrategy = value => value?.type === 'custom:' + STRATEGY_NAME && !Array.isArray(value);

export function setupDraftStore(view) {
  if (stores.has(view)) return stores.get(view);
  const memory = new Map();

  function get(userId, urlPath) {
    const key = keyFor(userId, urlPath);
    if (memory.has(key)) return memory.get(key);
    if (!userId || !urlPath) return;
    let session;
    try {
      const stored = JSON.parse(view.sessionStorage.getItem(key));
      if (isStrategy(stored?.base) && isStrategy(stored.draft)) {
        session = { base: { urlPath, strategy: stored.base }, draft: stored.draft };
      }
    } catch { /* Storage can be blocked or contain an older value. */ }
    memory.set(key, session);
    return session;
  }

  function remove(userId, urlPath, session) {
    if (get(userId, urlPath) !== session) return;
    const key = keyFor(userId, urlPath);
    memory.set(key, undefined);
    if (!userId || !urlPath) return;
    try { view.sessionStorage.removeItem(key); } catch {}
  }

  function restore(userId, current) {
    const session = get(userId, current.urlPath);
    if (!session || session.pendingSave) return session;
    // A reload may follow a committed save before its response reached this tab.
    if (configurationDraftAlreadyApplied(session.base.strategy, session.draft, current.strategy)) {
      remove(userId, current.urlPath, session);
      return;
    }
    return session;
  }

  function remember(userId, session) {
    const { urlPath, strategy: base } = session.base;
    const key = keyFor(userId, urlPath);
    memory.set(key, session);
    if (!userId || !urlPath) return;
    try { view.sessionStorage.setItem(key, JSON.stringify({ base, draft: session.draft })); } catch {}
  }

  const store = { get, remove, restore, remember };
  stores.set(view, store);
  return store;
}
