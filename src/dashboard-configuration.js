import { STRATEGY_NAME } from './strategy-model.js';

const STRATEGY_TYPE = 'custom:' + STRATEGY_NAME;
const CONFLICT = Symbol('configuration conflict');
const saveQueues = new WeakMap();

const record = value => value !== null && typeof value === 'object' && !Array.isArray(value);

function sameValue(a, b) {
  if (Object.is(a, b)) return true;
  if (Array.isArray(a) && Array.isArray(b)) return a.length === b.length && a.every((value, index) => sameValue(value, b[index]));
  if (!record(a) || !record(b)) return false;
  const keys = Object.keys(a).filter(key => a[key] !== undefined);
  return keys.length === Object.values(b).filter(value => value !== undefined).length &&
    keys.every(key => Object.hasOwn(b, key) && sameValue(a[key], b[key]));
}

function rebaseValue(base, draft, saved, resolveConflict, path) {
  if (sameValue(base, draft) || sameValue(draft, saved)) return saved;
  if (sameValue(base, saved)) return draft;
  // Ordered lists are a single setting. A pair of edits to the same order
  // cannot be combined without choosing which user's placement takes priority.
  if ((base !== undefined && !record(base)) || !record(draft) || !record(saved)) {
    return resolveConflict ? resolveConflict(path, draft, saved) : CONFLICT;
  }
  const keys = new Set([...Object.keys(saved), ...Object.keys(draft), ...Object.keys(base ?? {})]);
  const entries = [];
  const at = (object, key) => object && Object.hasOwn(object, key) ? object[key] : undefined;
  for (const key of keys) {
    const merged = rebaseValue(at(base, key), at(draft, key), at(saved, key), resolveConflict, path?.concat(key));
    if (merged === CONFLICT) return CONFLICT;
    if (merged !== undefined) entries.push([key, merged]);
  }
  return Object.fromEntries(entries);
}

export function rebaseConfigurationDraft(base, draft, saved) {
  const merged = rebaseValue(base, draft, saved);
  return merged === CONFLICT ? null : merged;
}

export function recoverConfigurationDraft(base, draft, saved) {
  return rebaseValue(base, draft, saved, (_path, _draft, current) => current);
}

export function configurationDraftConflicts(base, draft, saved) {
  const conflicts = [];
  rebaseValue(base, draft, saved, (path, draft, saved) => {
    conflicts.push({ path, draft, saved });
    return saved;
  }, []);
  return conflicts;
}

export function configurationDraftAlreadyApplied(base, draft, saved) {
  return sameValue(rebaseConfigurationDraft(base, draft, saved), saved);
}

function configurationError(code) {
  const error = new Error(code);
  error.code = code;
  return error;
}

function dashboardPath(pathname) {
  const path = pathname.split('/')[1];
  return /^[a-z0-9][a-z0-9_-]*$/i.test(path ?? '') && path.includes('-') ? path : null;
}

export function isConfigurationOffline(hass) {
  return hass?.connected === false || hass?.connection?.connected === false;
}

function checkEditor(hass) {
  if (hass?.user?.is_admin !== true || typeof hass.callWS !== 'function') {
    throw configurationError('setup_storage');
  }
  if (isConfigurationOffline(hass)) throw configurationError('setup_offline');
}

// A dropped request can reject after Home Assistant has already reconnected.
async function withConfigurationConnection(hass, work) {
  checkEditor(hass);
  const connection = hass.connection ?? hass;
  let interrupted = false;
  const onDisconnect = () => { interrupted = true; };
  const requireConnection = () => {
    if (interrupted) throw configurationError('setup_offline');
    checkEditor(hass);
  };
  connection.addEventListener?.('disconnected', onDisconnect);
  try {
    return await work(requireConnection, connection);
  } catch (error) {
    if (interrupted || isConfigurationOffline(hass)) throw configurationError('setup_offline');
    throw error;
  } finally {
    connection.removeEventListener?.('disconnected', onDisconnect);
  }
}

async function readStrategy(hass, urlPath) {
  const config = await hass.callWS({ type: 'lovelace/config', url_path: urlPath, force: true });
  const { strategy } = config ?? {};
  if (strategy?.type !== STRATEGY_TYPE) throw configurationError('setup_storage');
  // Home Assistant unwraps this legacy shape before passing it to the renderer.
  if (Object.keys(strategy).length !== 2 || typeof strategy.options !== 'object') return config;
  const effective = { ...strategy.options, type: STRATEGY_TYPE };
  delete effective.options;
  return { ...config, strategy: effective };
}

export async function loadConfiguration(hass, pathname) {
  return withConfigurationConnection(hass, async requireConnection => {
    const urlPath = dashboardPath(pathname);
    if (!urlPath) throw configurationError('setup_storage');
    const dashboards = await hass.callWS({ type: 'lovelace/dashboards/list' });
    requireConnection();
    if (!dashboards.some(item => item.url_path === urlPath && item.mode === 'storage')) {
      throw configurationError('setup_storage');
    }
    const config = await readStrategy(hass, urlPath);
    requireConnection();
    return { urlPath, strategy: config.strategy };
  });
}

export async function saveConfiguration(hass, current, strategy, { shouldSave, mergeDraft = false } = {}) {
  return withConfigurationConnection(hass, async (requireConnection, connection) => {
    // HA gives each update a new hass object while retaining the same connection.
    let queue = saveQueues.get(connection);
    if (!queue) {
      queue = new Map();
      saveQueues.set(connection, queue);
    }
    const { urlPath } = current;
    const previous = queue.get(urlPath);
    const write = () => writeConfiguration(hass, current, strategy, { shouldSave, mergeDraft, requireConnection });
    const save = (previous ?? Promise.resolve()).catch(() => {}).then(() => {
      requireConnection();
      // Web Locks serialize Bayit 9 tabs on one HTTPS origin. The connection
      // queue remains available wherever the browser does not offer them.
      const locks = globalThis.isSecureContext ? globalThis.navigator?.locks : undefined;
      return locks ? locks.request('bayit-9:lovelace:' + urlPath, write) : write();
    });
    queue.set(urlPath, save);
    try {
      return await save;
    } finally {
      if (queue.get(urlPath) === save) queue.delete(urlPath);
    }
  });
}

async function writeConfiguration(hass, current, strategy, { shouldSave, mergeDraft, requireConnection }) {
  requireConnection();
  const latest = await readStrategy(hass, current.urlPath);
  if (shouldSave && !shouldSave()) return false;
  requireConnection();
  if (sameValue(strategy, latest.strategy)) return true;
  const sameBaseline = sameValue(latest.strategy, current.strategy);
  const updated = sameBaseline ? strategy
    : mergeDraft ? rebaseConfigurationDraft(current.strategy, strategy, latest.strategy) : null;
  if (!updated) {
    const error = configurationError('setup_conflict');
    error.currentStrategy = latest.strategy;
    throw error;
  }
  if (sameValue(updated, latest.strategy)) return true;
  const config = { ...latest, strategy: { ...updated, type: STRATEGY_TYPE } };
  await hass.callWS({ type: 'lovelace/config/save', url_path: current.urlPath, config });
  return true;
}
