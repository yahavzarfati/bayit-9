const words = {
  en: {
    title: 'Display and shortcuts', tabs: 'Display location', room: 'In the room', home: 'Room card',
    search: 'Search devices', roomCount: '{shown} of {total} shown in room', shortcutCount: '{used} of {total} slots',
    showAll: 'Show all', hideAll: 'Hide all', showResults: 'Show results', hideResults: 'Hide results',
    hiddenOnly: 'Hidden only', noHidden: 'No hidden devices.', pinNote: 'Shortcut on room card',
    showHiddenAll: 'Show all hidden devices', showHiddenResults: 'Show matching hidden devices',
    noDevices: 'No devices in this room.', noMatches: 'No matching devices.', noChoices: 'No more shortcuts to add.',
    more: 'Show more', slot: 'Shortcut {number} · {name}', add: 'Add {name}', remove: 'Remove',
    moveEarlier: 'Move earlier', moveLater: 'Move later', replaceHint: 'Choose a device below to replace a shortcut.',
    replacePrompt: 'Choose the slot for {name}.', cancelReplace: 'Cancel replacement',
    automatic: 'Automatic shortcuts', useAutomatic: 'Use automatic shortcuts', clearAll: 'Clear all shortcuts',
    automaticPreviewMissing: 'Shortcuts are selected automatically.',
    close: 'Close', failed: 'Could not update these settings. Try again.',
  },
  he: {
    title: 'תצוגה וקיצורים', tabs: 'מיקום התצוגה', room: 'בחדר', home: 'כרטיס במסך הבית',
    search: 'חיפוש מכשירים', roomCount: '{shown} מתוך {total} מוצגים בחדר', shortcutCount: '{used} מתוך {total} מקומות',
    showAll: 'הצגת הכול', hideAll: 'הסתרת הכול', showResults: 'הצגת התוצאות', hideResults: 'הסתרת התוצאות',
    hiddenOnly: 'מוסתרים בלבד', noHidden: 'אין מכשירים מוסתרים.', pinNote: 'קיצור בכרטיס החדר',
    showHiddenAll: 'הצגת כל המכשירים המוסתרים', showHiddenResults: 'הצגת המוסתרים שנמצאו',
    noDevices: 'אין מכשירים בחדר הזה.', noMatches: 'לא נמצאו מכשירים מתאימים.', noChoices: 'אין עוד קיצורים להוספה.',
    more: 'הצגת נוספים', slot: 'קיצור {number} · {name}', add: 'הוספה של {name}', remove: 'הסרה',
    moveEarlier: 'הזזה קדימה', moveLater: 'הזזה אחורה', replaceHint: 'בחרו מכשיר למטה כדי להחליף קיצור קיים.',
    replacePrompt: 'בחרו מקום עבור {name}.', cancelReplace: 'ביטול החלפה',
    automatic: 'קיצורים אוטומטיים', useAutomatic: 'שימוש בקיצורים אוטומטיים', clearAll: 'הסרת כל הקיצורים',
    automaticPreviewMissing: 'הקיצורים נבחרים אוטומטית.',
    close: 'סגירה', failed: 'לא ניתן לעדכן את ההגדרות. נסו שוב.',
  },
};

const entityIdPattern = /^[a-z0-9_]+\.[a-z0-9_]+$/;
const glyphPattern = /^mdi:[a-z0-9-]+$/;
const pageSize = 6;
let editorSequence = 0;

function text(value) {
  return (typeof value === 'string' ? value : '').normalize('NFD').toLowerCase()
    .replace(/\p{M}/gu, '').replace(/['"׳״’‘“”]/g, '').replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
}

function format(message, values) {
  return message.replace(/\{(\w+)\}/g, (_, key) => values[key]);
}

function node(doc, tag, className, label) {
  const element = doc.createElement(tag);
  if (className) element.className = className;
  if (label != null) element.textContent = label;
  return element;
}

function control(doc, label, className = '') {
  const element = node(doc, 'button', ('control-button ' + className).trim(), label);
  element.type = 'button';
  return element;
}

function deviceText(doc, device, icon) {
  const name = node(doc, 'span', 'room-visibility-name', device.name);
  name.dir = 'auto';
  const value = glyphPattern.test(device.icon) ? device.icon : 'mdi:devices';
  const glyph = icon ? icon(value) : node(doc, 'ha-icon');
  if (!icon) glyph.setAttribute('icon', value);
  glyph.setAttribute('aria-hidden', 'true');
  return [glyph, name];
}

export function createRoomVisibilityEditor({ document: doc = globalThis.document, locale, roomName,
  devices = [], shortcuts = [], maxShortcuts = 6, initialTab = 'room', initialState, candidateEntity,
  automaticShortcuts = false, automaticOrder, icon, onChange, onClose }) {
  const language = /^he(?:[-_]|$)/i.test(locale) ? 'he' : 'en';
  const copy = words[language];
  const space = 'room-visibility-' + (++editorSequence);
  const records = new Map();
  for (const item of devices) {
    if (!item || !entityIdPattern.test(item.entity) || records.has(item.entity)) continue;
    const name = item.name || item.entity;
    records.set(item.entity, { ...item, name, search: text(name + ' ' + item.entity),
      visibleInRoom: item.visibleInRoom !== false });
  }
  const uniqueOrder = items => [...new Set(items.filter(item => entityIdPattern.test(item)))];
  const initialOrder = uniqueOrder(shortcuts);
  const getAutomaticOrder = () => {
    const current = typeof automaticOrder === 'function' ? automaticOrder() : automaticOrder;
    return Array.isArray(current) ? uniqueOrder(current) : automaticShortcuts ? initialOrder : undefined;
  };
  let defaultOrder = getAutomaticOrder();
  let order = [...initialOrder];
  let automatic = automaticShortcuts;
  const visibility = new Map([...records].map(([entity, entry]) => [entity, entry.visibleInRoom]));
  let active = (initialState?.tab ?? initialTab) === 'home' ? 'home' : 'room';
  let selectedSlot;
  let replacement;
  const candidate = records.get(candidateEntity);
  if (!initialState && active === 'home' && order.length >= maxShortcuts &&
      candidate && candidate.canShortcut !== false && !order.includes(candidateEntity)) replacement = candidate;

  const element = node(doc, 'section', 'room-visibility-editor');
  element.dataset.roomVisibilityEditor = '';
  element.dir = language === 'he' ? 'rtl' : 'ltr';
  element.setAttribute('aria-label', roomName ? copy.title + ' · ' + roomName : copy.title);
  const tablist = node(doc, 'div', 'room-visibility-tabs');
  tablist.setAttribute('role', 'tablist');
  tablist.setAttribute('aria-label', copy.tabs);
  const error = node(doc, 'p', 'room-visibility-error');
  error.setAttribute('role', 'status');
  const actions = node(doc, 'div', 'room-visibility-actions');
  if (onClose) {
    const close = control(doc, copy.close);
    close.addEventListener('click', onClose);
    actions.append(close);
  }

  function commit(patch) {
    error.textContent = '';
    try {
      if (onChange(patch) === true) return true;
    } catch { /* Keep the current values if the dashboard cannot stage this edit. */ }
    error.textContent = copy.failed;
    return false;
  }

  function setVisibility(entities, visible) {
    const changed = entities.filter(entity => visibility.get(entity) !== visible)
      .map(entity => ({ entity, visible }));
    if (!changed.length || !commit({ visibility: changed })) return false;
    for (const { entity } of changed) visibility.set(entity, visible);
    if (automatic && typeof automaticOrder === 'function') {
      defaultOrder = getAutomaticOrder();
      order = defaultOrder ?? order;
      if (!order.includes(selectedSlot)) selectedSlot = undefined;
      renderHome();
    }
    return true;
  }

  function makePanel(key) {
    const panel = node(doc, 'div', 'room-visibility-panel');
    panel.id = space + '-' + key + '-panel';
    panel.dataset.roomVisibilityPanel = key;
    panel.setAttribute('role', 'tabpanel');
    panel.setAttribute('aria-labelledby', space + '-' + key + '-tab');
    return panel;
  }

  function makeSearch(render, firstResult) {
    const input = node(doc, 'input', 'room-visibility-search');
    input.type = 'search';
    input.autocomplete = 'off';
    input.autocapitalize = 'none';
    input.spellcheck = false;
    input.setAttribute('autocorrect', 'off');
    input.enterKeyHint = 'done';
    input.placeholder = copy.search;
    input.setAttribute('aria-label', copy.search);
    input.addEventListener('keydown', event => {
      if (event.key !== 'Enter' || event.isComposing) return;
      event.preventDefault();
      const target = firstResult();
      if (target) focusInPanel(target);
      else input.blur();
    });
    input.addEventListener('input', render);
    return input;
  }

  function focusInPanel(target) {
    if (!target) return;
    target.focus({ preventScroll: true });
    const panel = target.closest('.room-visibility-panel');
    if (!panel?.offsetHeight) return;
    const visible = panel.getBoundingClientRect();
    const bounds = target.getBoundingClientRect();
    const delta = bounds.top < visible.top ? bounds.top - visible.top : Math.max(0, bounds.bottom - visible.bottom);
    const scale = visible.height / panel.offsetHeight;
    if (delta && scale > 0) panel.scrollTop += delta / scale;
  }

  function matches(device, query) {
    return query.every(term => device.search.includes(term));
  }

  const roomPanel = makePanel('room');
  const summary = node(doc, 'div', 'room-visibility-summary');
  const count = node(doc, 'p', 'room-visibility-count');
  count.setAttribute('aria-live', 'polite');
  const hiddenFilter = control(doc, copy.hiddenOnly);
  hiddenFilter.dataset.roomVisibilityHidden = '';
  summary.append(count, hiddenFilter);
  const roomBulk = node(doc, 'div', 'room-visibility-actions room-visibility-bulk');
  const show = control(doc, copy.showAll);
  const hide = control(doc, copy.hideAll);
  roomBulk.append(hide, show);
  summary.append(roomBulk);
  const roomRows = node(doc, 'div', 'room-visibility-list');
  const roomMore = control(doc, copy.more, 'room-visibility-more');
  let roomPage = initialState?.roomPage ?? pageSize;
  let roomResults = [];
  let hiddenOnly = initialState?.hiddenOnly === true;
  const checkboxes = new Map();
  const pinNotes = new Map();
  const roomSearch = makeSearch(() => {
    roomPage = pageSize;
    renderRoom();
  }, () => checkboxes.get(roomResults[0]?.entity));
  roomSearch.value = initialState?.roomQuery ?? '';

  function refreshRoomSelection() {
    const shown = [...visibility.values()].filter(Boolean).length;
    count.textContent = format(copy.roomCount, { shown, total: visibility.size });
    hide.disabled = !roomResults.some(item => visibility.get(item.entity));
    show.disabled = !roomResults.some(item => !visibility.get(item.entity));
    for (const [entity, checkbox] of checkboxes) {
      checkbox.checked = visibility.get(entity);
      const pin = pinNotes.get(entity);
      pin.hidden = !order.includes(entity);
      if (pin.hidden) checkbox.removeAttribute('aria-describedby');
      else checkbox.setAttribute('aria-describedby', pin.id);
    }
  }

  function renderRoom() {
    const query = text(roomSearch.value).split(' ').filter(Boolean);
    roomResults = [...records.values()].filter(item => (!hiddenOnly || !visibility.get(item.entity)) && matches(item, query));
    hiddenFilter.setAttribute('aria-pressed', String(hiddenOnly));
    hide.hidden = hiddenOnly;
    hide.textContent = query.length ? copy.hideResults : copy.hideAll;
    show.textContent = hiddenOnly ? (query.length ? copy.showHiddenResults : copy.showHiddenAll)
      : (query.length ? copy.showResults : copy.showAll);
    checkboxes.clear();
    pinNotes.clear();
    roomRows.replaceChildren();
    for (const device of roomResults.slice(0, roomPage)) {
      const label = node(doc, 'label', 'room-visibility-row');
      label.dataset.roomVisibilityOption = device.entity;
      const [glyph, name] = deviceText(doc, device, icon);
      const details = node(doc, 'span', 'room-visibility-device-details');
      const pin = node(doc, 'small', 'room-visibility-pin-note', copy.pinNote);
      pin.id = space + '-pin-' + device.entity;
      details.append(name, pin);
      const checkbox = node(doc, 'input');
      checkbox.type = 'checkbox';
      checkbox.setAttribute('aria-label', device.name);
      checkbox.addEventListener('change', () => {
        if (setVisibility([device.entity], checkbox.checked) && hiddenOnly) {
          const index = roomResults.indexOf(device);
          renderRoom();
          const next = roomResults[index] ?? roomResults.at(-1);
          focusInPanel(checkboxes.get(next?.entity) ?? hiddenFilter);
        } else refreshRoomSelection();
      });
      pinNotes.set(device.entity, pin);
      checkboxes.set(device.entity, checkbox);
      label.append(glyph, details, checkbox);
      roomRows.append(label);
    }
    if (!roomResults.length) {
      roomRows.append(node(doc, 'p', 'room-visibility-empty', !records.size ? copy.noDevices :
        hiddenOnly && !query.length ? copy.noHidden : copy.noMatches));
    }
    roomMore.hidden = roomResults.length <= roomPage;
    refreshRoomSelection();
  }

  function setResultVisibility(visible) {
    if (!setVisibility(roomResults.map(({ entity }) => entity), visible)) return;
    if (hiddenOnly) {
      renderRoom();
      focusInPanel(hiddenFilter);
    } else refreshRoomSelection();
  }
  hiddenFilter.onclick = () => {
    hiddenOnly = !hiddenOnly;
    roomPage = pageSize;
    renderRoom();
  };
  hide.onclick = () => setResultVisibility(false);
  show.onclick = () => setResultVisibility(true);
  roomMore.onclick = () => {
    const next = roomPage;
    roomPage += pageSize;
    renderRoom();
    focusInPanel(checkboxes.get(roomResults[next]?.entity));
  };
  roomPanel.append(roomSearch, summary, roomRows, roomMore);

  const homePanel = makePanel('home');
  const shortcutCount = node(doc, 'p', 'room-visibility-count');
  shortcutCount.setAttribute('aria-live', 'polite');
  const slots = node(doc, 'div', 'room-shortcut-slot-grid');
  const modeActions = node(doc, 'div', 'room-visibility-actions room-shortcut-mode-actions');
  const clearAll = control(doc, copy.clearAll);
  clearAll.dataset.roomShortcutClear = '';
  clearAll.onclick = () => setShortcutOrder([]);
  const useAutomatic = control(doc, copy.useAutomatic);
  useAutomatic.dataset.roomShortcutAuto = '';
  useAutomatic.onclick = () => {
    if (!commit({ automaticShortcuts:true })) return;
    automatic = true;
    defaultOrder = getAutomaticOrder();
    order = defaultOrder ?? [];
    selectedSlot = undefined;
    replacement = undefined;
    renderHome();
    homePanel.scrollTop = 0;
    tabButtons.home.focus({ preventScroll: true });
  };
  modeActions.append(clearAll, useAutomatic);
  const note = node(doc, 'p', 'room-shortcut-note');
  note.setAttribute('role', 'status');
  const slotActions = node(doc, 'div', 'room-visibility-actions room-shortcut-slot-actions');
  const devicesToPin = node(doc, 'div', 'room-visibility-list');
  const pinMore = control(doc, copy.more, 'room-visibility-more');
  let pinPage = initialState?.shortcutPage ?? pageSize;
  let pinResults = [];
  let candidateButtons = [];
  const pinSearch = makeSearch(() => {
    pinPage = pageSize;
    renderCandidates();
  }, () => candidateButtons[0]);
  pinSearch.value = initialState?.shortcutQuery ?? '';

  function renderCandidates() {
    const query = text(pinSearch.value).split(' ').filter(Boolean);
    pinResults = [...records.values()].filter(item => item.canShortcut !== false && !order.includes(item.entity) && matches(item, query));
    candidateButtons = [];
    devicesToPin.replaceChildren();
    for (const device of pinResults.slice(0, pinPage)) {
      const pick = control(doc, '', 'room-visibility-row room-shortcut-candidate');
      pick.dataset.roomShortcutCandidate = device.entity;
      pick.setAttribute('aria-label', format(copy.add, { name: device.name }));
      pick.append(...deviceText(doc, device, icon), node(doc, 'span', 'room-shortcut-plus', '+'));
      pick.lastElementChild.setAttribute('aria-hidden', 'true');
      pick.onclick = () => addShortcut(device);
      candidateButtons.push(pick);
      devicesToPin.append(pick);
    }
    if (!pinResults.length) devicesToPin.append(node(doc, 'p', 'room-visibility-empty', query.length ? copy.noMatches : copy.noChoices));
    pinMore.hidden = Boolean(replacement) || pinResults.length <= pinPage;
  }

  function setShortcutOrder(next, selected) {
    if (!commit({ shortcuts:next })) return;
    order = next;
    automatic = false;
    selectedSlot = selected;
    replacement = undefined;
    renderHome();
    const index = order.indexOf(selected);
    if (index >= 0) focusInPanel(slots.children[index]);
    else if (!useAutomatic.disabled) focusInPanel(useAutomatic);
    else tabButtons.home.focus({ preventScroll: true });
  }

  function addShortcut(device) {
    if (order.length < maxShortcuts) {
      setShortcutOrder([...order, device.entity], device.entity);
      return;
    }
    selectedSlot = undefined;
    replacement = device;
    renderHome();
    focusInPanel(slots.firstElementChild);
  }

  function chooseSlot(entity, index) {
    if (replacement) {
      const next = [...order];
      next[index] = replacement.entity;
      setShortcutOrder(next, replacement.entity);
      return;
    }
    selectedSlot = selectedSlot === entity ? undefined : entity;
    renderHome();
    focusInPanel(slots.children[index]);
  }

  function moveShortcut(index, delta) {
    const target = index + delta;
    if (target < 0 || target >= order.length) return;
    const next = [...order];
    [next[index], next[target]] = [next[target], next[index]];
    setShortcutOrder(next, next[target]);
  }

  function renderHome() {
    const countText = format(copy.shortcutCount, { used:order.length, total:maxShortcuts });
    const automaticWithoutPreview = automatic && !defaultOrder;
    shortcutCount.textContent = automatic ? [copy.automatic, !automaticWithoutPreview && countText].filter(Boolean).join(' · ') : countText;
    note.textContent = replacement ? format(copy.replacePrompt, { name: replacement.name }) :
      automaticWithoutPreview ? copy.automaticPreviewMissing : order.length >= maxShortcuts ? copy.replaceHint : '';
    modeActions.hidden = pinSearch.hidden = devicesToPin.hidden = Boolean(replacement);
    clearAll.disabled = !order.length && !automatic;
    useAutomatic.disabled = automatic;
    slots.replaceChildren();
    slotActions.replaceChildren();
    for (const [index, entity] of order.entries()) {
      const device = records.get(entity) ?? { entity, name:entity };
      const pick = control(doc, '', 'room-shortcut-slot');
      pick.dataset.roomShortcutSlot = String(index + 1);
      pick.dataset.entity = entity;
      pick.setAttribute('aria-label', format(copy.slot, { number:index + 1, name:device.name }));
      pick.setAttribute('aria-pressed', String(selectedSlot === entity));
      pick.append(...deviceText(doc, device, icon));
      pick.onclick = () => chooseSlot(entity, index);
      slots.append(pick);
    }
    if (replacement) {
      const abort = control(doc, copy.cancelReplace);
      abort.onclick = () => {
        const id = replacement.entity;
        replacement = undefined;
        renderHome();
        focusInPanel(candidateButtons.find(button => button.dataset.roomShortcutCandidate === id));
      };
      slotActions.append(abort);
    } else if (selectedSlot) {
      const index = order.indexOf(selectedSlot);
      const earlier = control(doc, copy.moveEarlier);
      earlier.disabled = index <= 0;
      earlier.onclick = () => moveShortcut(index, -1);
      const later = control(doc, copy.moveLater);
      later.disabled = index >= order.length - 1;
      later.onclick = () => moveShortcut(index, 1);
      const remove = control(doc, copy.remove);
      remove.onclick = () => setShortcutOrder(order.filter(id => id !== selectedSlot));
      slotActions.append(earlier, later, remove);
    }
    renderCandidates();
  }

  pinMore.onclick = () => {
    const next = pinPage;
    pinPage += pageSize;
    renderCandidates();
    focusInPanel(candidateButtons[next]);
  };
  homePanel.append(shortcutCount, note, slots, slotActions, modeActions, pinSearch, devicesToPin, pinMore);

  const panels = { room:roomPanel, home:homePanel };
  const tabButtons = {};
  const sections = ['room', 'home'];
  function useTab(key, focus) {
    if (key !== active && replacement) {
      replacement = undefined;
      renderHome();
    }
    active = key;
    for (const section of sections) {
      const current = key === section;
      panels[section].hidden = !current;
      tabButtons[section].setAttribute('aria-selected', String(current));
      tabButtons[section].tabIndex = current ? 0 : -1;
    }
    if (key === 'room') refreshRoomSelection();
    if (focus) tabButtons[key].focus({ preventScroll: true });
  }

  for (const key of sections) {
    const tab = control(doc, copy[key]);
    tab.id = space + '-' + key + '-tab';
    tab.dataset.roomVisibilityTab = key;
    tab.setAttribute('role', 'tab');
    tab.setAttribute('aria-controls', panels[key].id);
    tab.onclick = () => useTab(key, true);
    tab.addEventListener('keydown', event => {
      const target = event.key === 'Home' ? 'room' : event.key === 'End' ? 'home' :
        ['ArrowLeft','ArrowRight'].includes(event.key) ? sections.find(section => section !== key) : undefined;
      if (!target) return;
      event.preventDefault();
      useTab(target, true);
    });
    tabButtons[key] = tab;
    tablist.append(tab);
  }

  const footer = node(doc, 'div', 'room-visibility-footer');
  footer.append(error, actions);
  element.append(tablist, roomPanel, homePanel, footer);
  useTab(active);
  renderRoom();
  renderHome();
  if (initialState?.scrollTop) {
    const tab = active;
    queueMicrotask(() => {
      if (element.isConnected && tab === active) panels[tab].scrollTop = initialState.scrollTop;
    });
  }
  return {
    element,
    focus: () => tabButtons[active].focus({ preventScroll: true }),
    snapshot: () => ({
      tab: active, roomQuery: roomSearch.value, shortcutQuery: pinSearch.value, hiddenOnly,
      roomPage, shortcutPage: pinPage, scrollTop: panels[active].scrollTop,
    }),
  };
}

export const roomVisibilityEditorStyles = `
  .room-visibility-editor {
    display: grid; gap: 10px; padding: 10px; min-inline-size: 0;
    border: 1px solid var(--soft-line); border-radius: 16px; color: var(--ink);
  }
  .room-visibility-editor p { margin: 0; }
  .room-visibility-editor [hidden] { display: none; }
  .room-visibility-editor .control-button { min-block-size: 44px; min-inline-size: 44px; overflow-wrap: anywhere; }
  .room-visibility-tabs { display: grid; grid-template-columns: repeat(2,minmax(0,1fr)); gap: 4px; }
  .room-visibility-tabs [aria-selected=true] { border-color: currentColor; }
  .room-visibility-panel { display: grid; gap: 7px; min-inline-size: 0; }
  .room-visibility-search {
    inline-size: 100%; min-inline-size: 0; min-block-size: 44px; padding: 7px 10px;
    color: inherit; font: inherit; font-size: max(16px,1em);
    border: 1px solid var(--soft-line); border-radius: 12px; background: transparent;
  }
  .room-visibility-summary {
    display: grid; grid-template-columns: minmax(0,1fr) auto; align-items: center; gap: 5px;
  }
  .room-visibility-summary .room-visibility-bulk { grid-column: 1 / -1; }
  .room-visibility-summary [aria-pressed=true] { border-color: currentColor; }
  .room-visibility-count, .room-shortcut-note, .room-visibility-empty, .room-visibility-error {
    color: var(--secondary); font-size: 12px;
  }
  .room-shortcut-note:empty, .room-visibility-error:empty { position: absolute; inline-size: 0; block-size: 0; overflow: hidden; }
  .room-visibility-actions { display: flex; flex-wrap: wrap; gap: 5px; justify-content: end; }
  .modal-body:has(.room-visibility-editor),
  .modal-body [data-display-organizing],
  .modal-body .room-draft-editor:has(.room-visibility-editor) {
    display: flex; flex-direction: column; min-block-size: 0;
  }
  .modal-body:has(.room-visibility-editor) { overflow: hidden; }
  .modal-body .room-visibility-editor {
    min-block-size: 0; grid-template-rows: auto minmax(0,1fr) auto;
  }
  .modal-body .room-visibility-panel {
    min-block-size: 0; overflow-y: auto; overscroll-behavior: contain; scrollbar-width: thin;
    align-content: start;
  }
  .room-visibility-footer { display: grid; gap: 4px; }
  .modal-body .room-visibility-footer { border-block-start: 1px solid var(--soft-line); padding-block-start: 6px; }
  .room-visibility-footer .room-visibility-actions { flex-wrap: nowrap; }
  .room-visibility-bulk, .room-shortcut-slot-actions, .room-shortcut-mode-actions { justify-content: start; }
  .room-shortcut-slot-actions:empty { display: none; }
  .room-visibility-list { display: grid; border: 1px solid var(--soft-line); border-radius: 12px; }
  .room-visibility-list > * + * { border-block-start: 1px solid var(--soft-line); }
  .room-visibility-row {
    display: grid; grid-template-columns: 20px minmax(0,1fr) auto; gap: 8px; align-items: center;
    min-block-size: 44px; text-align: start; padding: 5px 10px;
  }
  .room-visibility-row:focus-within { outline: 2px solid currentColor; outline-offset: -2px; border-radius: 10px; }
  .room-visibility-device-details { display: grid; gap: 2px; min-inline-size: 0; }
  .room-visibility-pin-note { color: var(--secondary); font-size: 11px; }
  .room-visibility-row input[type=checkbox] { inline-size: 18px; block-size: 18px; margin: 0; accent-color: var(--moving); }
  .room-visibility-editor .room-shortcut-candidate {
    border: 0; border-radius: 0; font-weight: inherit; background: transparent;
  }
  .room-visibility-editor .room-shortcut-candidate + .room-shortcut-candidate { border-block-start: 1px solid var(--soft-line); }
  .room-shortcut-plus { font-size: 18px; font-weight: 450; color: var(--secondary); }
  .room-visibility-name { overflow-wrap: anywhere; min-inline-size: 0; }
  .room-visibility-list .room-visibility-empty { padding: 10px; }
  .room-visibility-more { justify-self: start; }
  .room-shortcut-slot-grid { display: grid; grid-template-columns: repeat(3,minmax(0,1fr)); gap: 5px; }
  .room-shortcut-slot-grid:empty { display: none; }
  .room-shortcut-slot {
    display: flex; flex-direction: column; padding: 5px; gap: 4px;
    min-block-size: 58px; font-size: 12px; line-height: 1.2;
  }
  .room-shortcut-slot[aria-pressed=true] { border-color: currentColor; }
  .room-visibility-editor :is(button,input):focus-visible { outline-offset: -3px; }
  @media (max-width: 430px) {
    .room-visibility-editor { gap: 6px; padding: 7px; border-radius: 13px; }
    .room-visibility-panel { gap: 5px; }
    .room-visibility-summary { grid-template-columns: minmax(0,1fr) minmax(0,2fr); gap: 4px; }
    .room-visibility-summary .room-visibility-count { grid-column: 1 / -1; }
    .room-visibility-summary .room-visibility-bulk { grid-column: auto; flex-wrap: nowrap; gap: 4px; }
    .room-visibility-summary .room-visibility-bulk button { flex: 1; }
    .room-visibility-summary button, .room-shortcut-mode-actions button, .room-shortcut-slot-actions button {
      padding-inline: 5px; font-size: 12px; line-height: 1.2;
    }
    .room-visibility-row { padding-inline: 7px; gap: 6px; }
    .room-shortcut-slot-grid { gap: 4px; }
    .room-visibility-editor .room-shortcut-slot { min-block-size: 50px; gap: 3px; padding: 4px; }
    .modal-body .room-visibility-footer { padding-block-start: 4px; }
  }
  @media (forced-colors:active) {
    .room-visibility-editor [aria-pressed=true], .room-visibility-tabs [aria-selected=true] {
      outline: 1px solid Highlight; outline-offset: -1px;
    }
  }
`;
