const words = {
  en: {
    title: 'Review home setup',
    launch: 'Review discovered rooms',
    unassigned: '{count} items without a room',
    unassignedOne: '1 item without a room',
    rooms: 'Rooms',
    items: 'Devices and controls',
    roomList: 'Rooms on this dashboard',
    noRooms: 'Add rooms in Home Assistant to organize your dashboard.',
    assignment: 'Assign devices to rooms in Home Assistant, or organize them on this dashboard.',
    noDevices: 'Connect your devices in Home Assistant, then assign them to rooms.',
    nativeAreas: 'Open Home Assistant areas',
    nativeIntegrations: 'Open Home Assistant integrations',
    unassignedDeviceList: 'Find a device to assign',
    searchUnassigned: 'Search unassigned devices',
    noDeviceMatches: 'No matching devices.',
    moreDevices: 'Show more devices',
    nativeDevices: 'Open Home Assistant devices',
    nativeEntities: 'Open Home Assistant entities',
    assignHere: 'Assign to a dashboard room',
    assignmentRoom: 'Destination room',
    chooseRoom: 'Choose a room',
    searchItems: 'Search items without a room',
    noItemsMatch: 'No matching items.',
    moreItems: 'Show more items',
    selected: '{count} selected',
    assignSelected: 'Assign selected',
    assignmentError: 'Could not stage the assignment. Reopen this review and try again.',
    edit: 'Arrange rooms and devices',
    manage: 'Manage dashboard rooms',
    continue: 'Continue to dashboard',
    roomCount: '{count} devices and controls',
    roomCountOne: '1 device or control',
  },
  he: {
    title: 'סקירת הבית',
    launch: 'סקירת החדרים שהתגלו',
    unassigned: '{count} פריטים ללא שיוך לחדר',
    unassignedOne: 'פריט אחד ללא שיוך לחדר',
    rooms: 'חדרים',
    items: 'מכשירים ובקרות',
    roomList: 'חדרים בדשבורד',
    noRooms: 'הוסיפו חדרים ב־Home Assistant כדי לסדר את הדשבורד.',
    assignment: 'אפשר לשייך מכשירים לחדרים ב־Home Assistant או לסדר אותם בדשבורד הזה.',
    noDevices: 'חברו את המכשירים ב־Home Assistant ואז שייכו אותם לחדרים.',
    nativeAreas: 'פתיחת חדרים ב־Home Assistant',
    nativeIntegrations: 'פתיחת אינטגרציות ב־Home Assistant',
    unassignedDeviceList: 'איתור מכשיר לשיוך',
    searchUnassigned: 'חיפוש מכשירים ללא שיוך',
    noDeviceMatches: 'לא נמצאו מכשירים מתאימים.',
    moreDevices: 'הצגת מכשירים נוספים',
    nativeDevices: 'פתיחת מכשירים ב־Home Assistant',
    nativeEntities: 'פתיחת ישויות ב־Home Assistant',
    assignHere: 'שיוך לחדר בדשבורד',
    assignmentRoom: 'חדר היעד',
    chooseRoom: 'בחירת חדר',
    searchItems: 'חיפוש פריטים ללא שיוך',
    noItemsMatch: 'לא נמצאו פריטים מתאימים.',
    moreItems: 'הצגת פריטים נוספים',
    selected: '{count} נבחרו',
    assignSelected: 'שיוך הפריטים שנבחרו',
    assignmentError: 'לא ניתן היה להוסיף את השיוך לטיוטה. פתחו מחדש את הסקירה ונסו שוב.',
    edit: 'סידור חדרים ומכשירים',
    manage: 'ניהול חדרי הדשבורד',
    continue: 'המשך לדשבורד',
    roomCount: '{count} מכשירים ובקרות',
    roomCountOne: 'מכשיר או בקרה אחת',
  },
};

const dictionary = locale => words[/^he(?:-|$)/i.test(locale) ? 'he' : 'en'];
const countText = (text, count) => text.replace('{count}', String(count));
const unassignedText = (localized, count) => count === 1
  ? localized.unassignedOne : countText(localized.unassigned, count);
const initialStrategyKeys = new Set(['type', 'title', 'locale']);
const entityId = /^[a-z0-9_]+\.[a-z0-9_]+$/;

export function isFreshHomeStrategy(config) {
  return Object.keys(config).every(key => initialStrategyKeys.has(key));
}

export function homeDiscoveryTitle(locale) {
  return dictionary(locale).title;
}

export function homeDiscoveryEntryLabel(locale, mode, unassignedCount) {
  const localized = dictionary(locale);
  return mode === 'edit' ? unassignedText(localized, unassignedCount) : localized.launch;
}

export function homeDiscoverySummary(rooms, hass, { unassignedRoomId, visible } = {}) {
  const states = hass?.states ?? {};
  const registry = hass?.entities ?? {};
  const devices = hass?.devices ?? {};
  const allItems = new Set();
  const unassignedItems = new Map();
  const unassignedDevices = new Map();
  const listedRooms = [];
  let unassignedHasDevices = false;
  let unassignedHasEntities = false;
  for (const room of rooms) {
    const items = new Set();
    for (const { entity, name: controlName } of room.entities ?? []) {
      const info = registry[entity];
      if (!entityId.test(entity) || !Object.hasOwn(states, entity) || states[entity] == null ||
          info?.disabled_by || info?.hidden_by || info?.hidden === true || (visible && !visible(entity))) continue;
      const deviceId = info?.device_id ?? info?.di;
      const hasDevice = typeof deviceId === 'string' && deviceId.length > 0;
      const key = hasDevice ? 'device/' + deviceId : 'entity/' + entity;
      items.add(key);
      allItems.add(key);
      if (room.id === unassignedRoomId) {
        const device = hasDevice && Object.hasOwn(devices, deviceId) && devices[deviceId];
        const name = device?.name_by_user || device?.name || controlName || states[entity].attributes?.friendly_name || entity;
        if (!unassignedItems.has(key)) unassignedItems.set(key, { key, name, entities: new Set() });
        unassignedItems.get(key).entities.add(entity);
        if (hasDevice && !info.area_id && !info.ai) {
          unassignedHasDevices = true;
          if (device && !unassignedDevices.has(deviceId)) unassignedDevices.set(deviceId, { id: deviceId, name });
        } else unassignedHasEntities = true;
      }
    }
    if (room.id !== unassignedRoomId) listedRooms.push({ id: room.id, name: room.name, count: items.size });
  }
  return {
    rooms: listedRooms, roomCount: listedRooms.length, itemCount: allItems.size,
    unassignedCount: unassignedItems.size, unassignedHasDevices, unassignedHasEntities,
    unassignedItems: [...unassignedItems.values()].map(item => ({ ...item, entities: [...item.entities] })),
    unassignedDevices: [...unassignedDevices.values()],
  };
}

const reviewedInView = new WeakMap();

function reviewKey(scope, userId) {
  return typeof scope === 'string' && scope.length && typeof userId === 'string' && userId.length
    ? 'bayit9/discovery-reviewed/1/' + JSON.stringify([scope, userId]) : undefined;
}

export function hasReviewedHomeDiscovery(view, scope, userId) {
  const key = reviewKey(scope, userId);
  if (!view || !key) return false;
  if (reviewedInView.get(view)?.has(key)) return true;
  try { return view.localStorage?.getItem(key) === '1'; }
  catch { return false; }
}

export function markHomeDiscoveryReviewed(view, scope, userId) {
  const key = reviewKey(scope, userId);
  if (!view || !key) return;
  let keys = reviewedInView.get(view);
  if (!keys) {
    keys = new Set();
    reviewedInView.set(view, keys);
  }
  keys.add(key);
  try { view.localStorage?.setItem(key, '1'); }
  catch {}
}


const styles = `
  .home-discovery { display: grid; gap: 12px; color: var(--ink, currentColor); }
  .home-discovery :is(dl,dt,dd,ul,p,h3) { margin: 0; }
  .home-discovery [hidden] { display: none; }
  .home-discovery-stats { display: grid; grid-template-columns: repeat(2, minmax(0,1fr)); gap: 8px; }
  .home-discovery-stats > div, .home-discovery-unassigned, .home-discovery-rooms {
    min-inline-size: 0; border: 1px solid var(--soft-line, currentColor); border-radius: 14px;
  }
  .home-discovery-stats > div { display: grid; gap: 3px; padding: 10px 12px; }
  .home-discovery-stats dt, .home-discovery-room-count, .home-discovery p {
    color: var(--secondary, currentColor); font-size: .9em;
  }
  .home-discovery-stats dd { font-size: 1.4em; font-weight: 720; font-variant-numeric: tabular-nums; }
  .home-discovery-unassigned { display: grid; gap: 8px; padding: 10px 12px; }
  .home-discovery h3 { font-size: 1em; }
  .home-discovery-rooms { padding-inline: 12px; }
  .home-discovery summary { box-sizing: border-box; min-block-size: 44px; padding-block: 11px; cursor: pointer; font-weight: 650; }
  .home-discovery ul { list-style: none; padding: 0; }
  .home-discovery li {
    display: grid; grid-template-columns: minmax(0,1fr) auto; gap: 8px; align-items: center;
    padding-block: 9px; border-block-start: 1px solid var(--soft-line, currentColor); overflow-wrap: anywhere;
  }
  .home-discovery-text-only {
    position: absolute; inline-size: 1px; block-size: 1px; overflow: hidden;
    clip-path: inset(50%); white-space: nowrap;
  }
  .home-discovery-actions { display: flex; flex-wrap: wrap; gap: 8px; }
  .home-discovery-actions > :is(button,a) {
    flex: 1 1 130px; min-block-size: 44px; min-inline-size: min(100%, 110px); box-sizing: border-box;
    display: grid; place-content: center; text-align: center; overflow-wrap: anywhere; padding: 6px 10px;
    border: 1px solid var(--soft-line, currentColor); border-radius: 12px; background: transparent;
    color: inherit; font: inherit; text-decoration: none; cursor: pointer;
  }
  .home-discovery-actions .home-discovery-primary { border-color: var(--line, currentColor); font-weight: 680; }
  .home-discovery-actions > button:disabled { cursor: wait; opacity: .62; }
  .home-discovery-next {
    display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 150px), 1fr));
  }
  .home-discovery-device-list[open] { padding-block-end: 4px; }
  .home-discovery-device-search {
    display: block; inline-size: 100%; min-block-size: 44px; color: inherit; background: transparent;
    border: 1px solid var(--soft-line, currentColor); border-radius: 12px; padding-inline: 10px;
    font: inherit; font-size: max(16px,1em); margin-block-end: 6px;
  }
  .home-discovery-assignment { border: 1px solid var(--line, currentColor); padding-inline: 10px; border-radius: 12px; }
  .home-discovery-assignment fieldset { display: grid; gap: 7px; min-inline-size: 0; margin: 0; padding: 0 0 10px; border: 0; }
  .home-discovery-assignment-room { display: grid; gap: 4px; font-size: .9em; }
  .home-discovery-assignment select {
    box-sizing: border-box; min-inline-size: 0; inline-size: 100%; min-block-size: 44px;
    padding-inline: 8px; color: inherit; background: transparent; font: inherit; font-size: max(16px,1em);
    border: 1px solid var(--soft-line, currentColor); border-radius: 10px;
  }
  .home-discovery-assignment option { color: var(--primary-text-color, CanvasText); background: var(--card-background-color, Canvas); }
  .home-discovery-picker li { display: block; padding: 0; }
  .home-discovery-choice {
    display: flex; gap: 8px; align-items: center; cursor: pointer; min-block-size: 44px; overflow-wrap: anywhere;
  }
  .home-discovery-choice input { flex: none; inline-size: 18px; block-size: 18px; accent-color: var(--accent-color, auto); }
  .home-discovery-assignment .home-discovery-assignment-error { color: var(--error-color, currentColor); }
  .home-discovery-assignment-error:empty { position: absolute; }
  .home-discovery-assignment button:disabled { cursor: default; }
  .home-discovery-device-list li > a {
    display: flex; align-items: center; min-block-size: 44px; color: inherit;
    text-decoration: underline; text-underline-offset: 3px;
  }
  .home-discovery-picker .home-discovery-no-device-matches { padding-block: 9px; }
  .home-discovery :is(a,button,summary,input,select):focus-visible { outline: 2px solid currentColor; outline-offset: 2px; }
  @media (hover:hover) {
    .home-discovery-actions > :is(button:not(:disabled),a):hover { background: var(--control, transparent); }
  }
  @media (forced-colors:active) {
    .home-discovery :is(a,button) { border-color: ButtonText; }
  }
`;

export function createHomeDiscoveryReview({ ownerDocument, locale, summary, onEditLayout, onManageRooms, onContinue, onAssign }) {
  const localized = dictionary(locale);
  const language = localized === words.he ? 'he' : 'en';
  const make = (tag, className, text) => {
    const element = ownerDocument.createElement(tag);
    if (className) element.className = className;
    if (text !== undefined) element.textContent = text;
    return element;
  };
  const actions = (...controls) => {
    const wrapper = make('div', 'home-discovery-actions');
    wrapper.append(...controls.filter(Boolean));
    return wrapper;
  };
  const button = (text, action, className) => {
    if (!action) return null;
    const control = make('button', className, text);
    control.type = 'button';
    control.addEventListener('click', action);
    return control;
  };
  const link = (text, href) => {
    const control = make('a', '', text);
    control.setAttribute('href', href);
    return control;
  };
  const itemPicker = (items, { searchLabel, emptyLabel, moreLabel }, createRow) => {
    const wrapper = make('div', 'home-discovery-picker');
    const search = make('input', 'home-discovery-device-search');
    search.type = 'search';
    search.placeholder = searchLabel;
    search.setAttribute('aria-label', searchLabel);
    const list = make('ul');
    const empty = make('p', 'home-discovery-no-device-matches', emptyLabel);
    empty.setAttribute('role', 'status');
    const collator = new Intl.Collator(language, { sensitivity: 'base', numeric: true });
    const searchText = value => value.normalize('NFD').replace(/\p{M}/gu, '').toLocaleLowerCase(language);
    const sorted = [...items].sort((first, second) => collator.compare(first.name, second.name));
    const keywords = sorted.map(item => searchText([item.name, ...(item.entities ?? [])].join(' ')));
    const pageSize = 8;
    let limit = pageSize;
    const more = button(moreLabel, () => {
      const firstNew = limit;
      limit += pageSize;
      render();
      list.children[firstNew]?.querySelector('a,input')?.focus();
    });
    function render() {
      const term = searchText(search.value.trim());
      const matches = sorted.filter((_item, index) => keywords[index].includes(term));
      list.replaceChildren(...matches.slice(0, limit).map(item => {
        const row = make('li');
        row.append(createRow(item));
        return row;
      }));
      empty.hidden = matches.length > 0;
      more.hidden = matches.length <= limit;
    }
    search.addEventListener('input', () => {
      limit = pageSize;
      render();
    });
    if (items.length > pageSize) wrapper.append(search);
    wrapper.append(list, empty, actions(more));
    render();
    return wrapper;
  };
  const deviceList = devices => {
    const details = make('details', 'home-discovery-device-list');
    const picker = itemPicker(devices, {
      searchLabel: localized.searchUnassigned, emptyLabel: localized.noDeviceMatches, moreLabel: localized.moreDevices,
    }, device => {
      const target = link(device.name, '/config/devices/device/' + encodeURIComponent(device.id));
      target.dir = 'auto';
      return target;
    });
    details.append(make('summary', '', localized.unassignedDeviceList), picker);
    return details;
  };
  const assignment = () => {
    const details = make('details', 'home-discovery-assignment');
    const fieldset = make('fieldset');
    const roomLabel = make('label', 'home-discovery-assignment-room');
    const room = make('select');
    const placeholder = make('option', '', localized.chooseRoom);
    placeholder.value = '';
    placeholder.disabled = placeholder.selected = true;
    room.append(placeholder);
    for (const { id, name } of summary.rooms) {
      const option = make('option', '', name);
      option.value = id;
      option.dir = 'auto';
      room.append(option);
    }
    roomLabel.append(make('span', '', localized.assignmentRoom), room);
    const selected = new Set();
    const status = make('p');
    status.setAttribute('role', 'status');
    const error = make('p', 'home-discovery-assignment-error');
    error.setAttribute('role', 'alert');
    const submit = button(localized.assignSelected, async event => {
      const control = event.currentTarget;
      error.textContent = '';
      const items = summary.unassignedItems.filter(item => selected.has(item.key));
      fieldset.disabled = true;
      try {
        if (!await onAssign(items, room.value, control)) error.textContent = localized.assignmentError;
      } finally {
        fieldset.disabled = false;
        if (control.isConnected && error.textContent) control.focus();
      }
    }, 'home-discovery-primary');
    const updateSelection = () => {
      submit.disabled = !(room.value && selected.size);
      status.textContent = countText(localized.selected, selected.size);
      error.textContent = '';
    };
    const picker = itemPicker(summary.unassignedItems, {
      searchLabel: localized.searchItems, emptyLabel: localized.noItemsMatch, moreLabel: localized.moreItems,
    }, item => {
      const choice = make('label', 'home-discovery-choice');
      const check = make('input');
      check.type = 'checkbox';
      check.checked = selected.has(item.key);
      check.addEventListener('change', () => {
        if (check.checked) selected.add(item.key);
        else selected.delete(item.key);
        updateSelection();
      });
      const name = make('span', '', item.name);
      name.dir = 'auto';
      choice.append(check, name);
      return choice;
    });
    room.addEventListener('change', updateSelection);
    fieldset.append(roomLabel, picker, status, actions(submit), error);
    details.append(make('summary', '', localized.assignHere), fieldset);
    updateSelection();
    return details;
  };
  const container = make('section', 'home-discovery');
  container.setAttribute('dir', language === 'he' ? 'rtl' : 'ltr');
  container.append(make('style', '', styles));

  const metrics = make('dl', 'home-discovery-stats');
  for (const [label, count] of [[localized.rooms, summary.roomCount], [localized.items, summary.itemCount]]) {
    const metric = make('div');
    metric.append(make('dt', '', label), make('dd', '', String(count)));
    metrics.append(metric);
  }
  container.append(metrics);

  if (onEditLayout) {
    const next = actions(button(localized.edit, onEditLayout, 'home-discovery-primary'),
      button(localized.continue, onContinue));
    next.classList.add('home-discovery-next');
    container.append(next);
  }

  if (summary.unassignedCount || !summary.roomCount || !summary.itemCount) {
    const note = make('section', 'home-discovery-unassigned');
    if (summary.unassignedCount) {
      note.append(make('h3', '', unassignedText(localized, summary.unassignedCount)),
        make('p', '', summary.roomCount ? localized.assignment : localized.noRooms));
    } else {
      note.append(make('p', '', summary.roomCount ? localized.noDevices : localized.noRooms));
    }
    if (onAssign && summary.roomCount && summary.unassignedItems?.length) note.append(assignment());
    note.append(actions(
      !summary.roomCount && link(localized.nativeAreas, '/config/areas/dashboard'),
      !summary.itemCount && link(localized.nativeIntegrations, '/config/integrations/dashboard'),
      summary.unassignedHasDevices && link(localized.nativeDevices, '/config/devices/dashboard'),
      summary.unassignedHasEntities && link(localized.nativeEntities, '/config/entities/dashboard'),
    ));
    if (summary.unassignedDevices?.length) note.append(deviceList(summary.unassignedDevices));
    container.append(note);
  }

  if (summary.roomCount) {
    const roomDetails = make('details', 'home-discovery-rooms');
    roomDetails.open = summary.roomCount <= 5;
    const list = make('ul');
    for (const { name, count } of summary.rooms) {
      const title = make('span', '', name);
      title.dir = 'auto';
      const number = make('span', 'home-discovery-room-count', String(count));
      number.setAttribute('aria-hidden', 'true');
      const reading = make('span', 'home-discovery-text-only', count === 1
        ? localized.roomCountOne : countText(localized.roomCount, count));
      const row = make('li');
      row.append(title, number, reading);
      list.append(row);
    }
    roomDetails.append(make('summary', '', localized.roomList), list);
    container.append(roomDetails);
  }

  if (!onEditLayout && (onManageRooms || onContinue)) container.append(actions(
    button(localized.manage, onManageRooms, 'home-discovery-primary'), button(localized.continue, onContinue),
  ));
  return container;
}
