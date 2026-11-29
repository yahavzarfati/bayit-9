import { MAX_ROOM_SHORTCUTS, roomSections, roomShortcutDevices, roomShortcutSettings, selectedRoomIds, usesAutomaticRoomDevices } from './strategy-model.js';

export const ROOM_ICONS = {
  'mdi:home-outline': { en: 'Home', he: 'בית' },
  'mdi:sofa-outline': { en: 'Living room', he: 'סלון' },
  'mdi:stove': { en: 'Kitchen', he: 'מטבח' },
  'mdi:bed-outline': { en: 'Bedroom', he: 'חדר שינה' },
  'mdi:shower': { en: 'Bathroom', he: 'מקלחת' },
  'mdi:desk': { en: 'Office', he: 'משרד' },
  'mdi:toy-brick-outline': { en: 'Playroom', he: 'חדר משחקים' },
  'mdi:washing-machine': { en: 'Laundry', he: 'כביסה' },
  'mdi:garage-variant': { en: 'Garage', he: 'חניה' },
  'mdi:tree-outline': { en: 'Garden', he: 'גינה' },
  'mdi:floor-plan': { en: 'Hallway', he: 'מסדרון' },
  'mdi:door-open': { en: 'Entrance', he: 'כניסה' },
};

const ids = value => Array.isArray(value) ? value.filter(item => typeof item === 'string') : [];

export function roomEditOverride(strategy, roomId) {
  return Object.hasOwn(strategy.room_overrides ?? {}, roomId) ? strategy.room_overrides[roomId] ?? {} : {};
}

function updateOverride(strategy, roomId, change) {
  const override = { ...roomEditOverride(strategy, roomId), ...change };
  for (const key of Object.keys(override)) if (override[key] === undefined) delete override[key];
  const roomOverrides = { ...strategy.room_overrides };
  if (Object.keys(override).length) roomOverrides[roomId] = override;
  else delete roomOverrides[roomId];
  return { ...strategy, room_overrides: roomOverrides };
}

export function moveHomeItem(items, source, target) {
  const from = items.indexOf(source);
  const to = items.indexOf(target);
  if (from < 0 || to < 0 || from === to) return items;
  const next = [...items];
  next.splice(from, 1);
  next.splice(to, 0, source);
  return next;
}

// Keep the slots of currently hidden or unavailable items when reordering visible neighbors.
function reorderSubset(previous, order) {
  const visible = new Set(order);
  let index = 0;
  const reordered = ids(previous).map(id => visible.has(id) ? order[index++] : id);
  return [...reordered, ...order.slice(index)];
}

export function reorderHomeRooms(strategy, ordered) {
  const selection = selectedRoomIds(strategy);
  return selection === null
    ? { ...strategy, room_order_mode: 'custom', room_order: reorderSubset(strategy.room_order, ordered) }
    : { ...strategy, room_selection: 'manual', area_ids: reorderSubset(selection, ordered) };
}

export function editRoomAppearance(strategy, roomId, change) {
  const override = roomEditOverride(strategy, roomId);
  const update = {};
  if (change.name !== undefined) update.name = change.name;
  if (change.icon !== undefined) update.icon = change.icon;
  if (Object.hasOwn(change, 'temperatureEntity')) {
    update.room_temperature_entity = change.temperatureEntity || undefined;
    if (!change.temperatureEntity || change.temperatureEntity.startsWith('climate.')) update.room_temperature_fallback_entity = undefined;
  }
  return Object.keys(update).some(key => override[key] !== update[key]) ? updateOverride(strategy, roomId, update) : strategy;
}

export function editRoomDeviceAppearance(strategy, roomId, entity, changes) {
  const override = roomEditOverride(strategy, roomId);
  const update = {};
  for (const [field, setting] of [['name', 'entity_names'], ['icon', 'entity_icons'], ['panelIcon', 'panel_entity_icons']]) {
    if (!Object.hasOwn(changes, field)) continue;
    const previous = override[setting];
    const entries = previous && typeof previous === 'object' && !Array.isArray(previous) ? { ...previous } : {};
    if (changes[field]) entries[entity] = changes[field];
    else delete entries[entity];
    update[setting] = Object.keys(entries).length ? entries : undefined;
  }
  return updateOverride(strategy, roomId, update);
}

export function editRoomDeviceVisibility(strategy, roomId, entity, visible) {
  return editRoomDisplay(strategy, { id: roomId }, { visibility: [{ entity, visible }] });
}

export function editRoomDisplay(strategy, room, { visibility = [], shortcuts, automaticShortcuts }) {
  const override = roomEditOverride(strategy, room.id);
  const hiddenEverywhere = new Set(ids(override.hidden_entities));
  const hiddenInRoom = new Set(ids(override.panel_hidden_entities));
  for (const { entity, visible } of visibility) {
    if (visible) {
      hiddenInRoom.delete(entity);
      hiddenEverywhere.delete(entity);
    } else hiddenInRoom.add(entity);
  }
  for (const entity of shortcuts ?? []) {
    // An older membership exclusion can still be displayed just on the room card.
    if (hiddenEverywhere.delete(entity)) hiddenInRoom.add(entity);
  }
  const next = visibility.length || hiddenEverywhere.size !== ids(override.hidden_entities).length
    ? updateOverride(strategy, room.id, {
      hidden_entities: hiddenEverywhere.size ? [...hiddenEverywhere] : undefined,
      panel_hidden_entities: hiddenInRoom.size ? [...hiddenInRoom] : undefined,
    }) : strategy;
  if (automaticShortcuts) return updateOverride(next, room.id, {
    shortcut_selection: roomShortcutSettings(next, room.id).manual === null ? undefined : 'auto',
  });
  return shortcuts === undefined ? next : setRoomShortcuts(next, room, shortcuts, { exact: true });
}

export function addRoomDevice(strategy, room, entity, sectionId) {
  return addRoomDevices(strategy, room, [entity], sectionId);
}

export function addRoomDevices(strategy, room, entities, sectionId) {
  const incoming = new Set(entities);
  if (!incoming.size) return strategy;
  const override = roomEditOverride(strategy, room.id);
  const hidden = ids(override.hidden_entities).filter(id => !incoming.has(id));
  let sectionList = override.sections;
  if (sectionId) sectionList = sectionList?.map(section => section?.id === sectionId
    ? { ...section, entities: [...new Set([...ids(section.entities), ...incoming])] }
    : Array.isArray(section?.entities) ? { ...section, entities: section.entities.filter(id => !incoming.has(id)) } : section);
  const panelHidden = ids(override.panel_hidden_entities).filter(id => !incoming.has(id));
  const change = { hidden_entities: hidden.length ? hidden : undefined,
    panel_hidden_entities: panelHidden.length ? panelHidden : undefined, sections: sectionList };
  const existingMembers = new Set(room.entities.map(item => item.entity));
  const additions = [...incoming].filter(entity => !existingMembers.has(entity));
  if (additions.length) {
    if (usesAutomaticRoomDevices(override, roomSections(override.sections), !room.nativeArea)) {
      change.additional_entities = [...new Set([...ids(override.additional_entities), ...additions])];
    } else {
      const existing = [...ids(override.entities), ...(roomSections(override.sections) ?? []).flatMap(section => section.entities)];
      change.entities = [...new Set([...existing, ...additions])];
      change.keep_in_automatic_room_entities = [...new Set([...ids(override.keep_in_automatic_room_entities), ...additions])];
    }
  }
  return updateOverride(strategy, room.id, change);
}

export function reorderRoomDevices(strategy, room, ordered, sectionId, shown) {
  const override = roomEditOverride(strategy, room.id);
  const ranked = new Set(shown);
  let index = 0;
  const all = room.entities.map(({ entity }) => ranked.has(entity) ? ordered[index++] : entity);
  const change = { entity_order: reorderSubset(override.entity_order, all) };
  if (sectionId) change.sections = override.sections?.map(section => section?.id === sectionId
    ? { ...section, entities: reorderSubset(section.entities, ordered) } : section);
  return updateOverride(strategy, room.id, change);
}

export function setRoomShortcuts(strategy, room, order, { exact = false } = {}) {
  if (order.length > MAX_ROOM_SHORTCUTS) return strategy;
  const { manual, automatic } = roomShortcutSettings(strategy, room.id);
  const visible = new Set(currentRoomShortcuts(room));
  const dormant = exact || automatic ? [] : manual.filter(id => !visible.has(id));
  const shortcuts = [...new Set([...order, ...dormant])].slice(0, MAX_ROOM_SHORTCUTS);
  const next = updateOverride(strategy, room.id, { shortcut_selection: undefined });
  return { ...next, room_shortcuts: { ...strategy.room_shortcuts, [room.id]: shortcuts } };
}

export function currentRoomShortcuts(room) {
  return roomShortcutDevices(room).map(device => device.entity);
}

function summarizeRoom(before, after) {
  if (!before || !after) return {};
  const beforeDevices = new Map(before.entities.map(device => [device.entity, device]));
  const afterDevices = new Map(after.entities.map(device => [device.entity, device]));
  const oldShown = [...beforeDevices.keys()].filter(id => !before.panelHidden?.has(id));
  const newShown = [...afterDevices.keys()].filter(id => !after.panelHidden?.has(id));
  const orderOf = (a, b) => a.filter(id => b.includes(id)).join('\0');
  const label = device => device.room_name || device.name || device.entity;
  return {
    renamed: before.name !== after.name ? before.name : undefined,
    icon: before.icon !== after.icon,
    temperature: before.temperatureEntity !== after.temperatureEntity,
    added: newShown.filter(id => !oldShown.includes(id)).map(id => label(afterDevices.get(id))),
    removed: oldShown.filter(id => !newShown.includes(id)).map(id => label(beforeDevices.get(id))),
    deviceNames: newShown.filter(id => beforeDevices.has(id) &&
      label(beforeDevices.get(id)) !== label(afterDevices.get(id))).map(id => label(afterDevices.get(id))),
    deviceIcons: newShown.filter(id => {
      const previous = beforeDevices.get(id);
      const current = afterDevices.get(id);
      return previous && (previous.icon !== current.icon || previous.room_icon !== current.room_icon);
    }).map(id => label(afterDevices.get(id))),
    devicesReordered: orderOf(oldShown, newShown) !== orderOf(newShown, oldShown) ||
      JSON.stringify(before.sections?.map(section => section.entities.map(device => device.entity))) !==
      JSON.stringify(after.sections?.map(section => section.entities.map(device => device.entity))),
    shortcuts: currentRoomShortcuts(before).join('\0') !== currentRoomShortcuts(after).join('\0'),
  };
}

export function summarizeHomeChanges(before, after) {
  const previous = new Map(before.map(room => [room.id, room]));
  const current = new Map(after.map(room => [room.id, room]));
  const rooms = [...current.values()].map(room => ({ name: room.name, created: !previous.has(room.id),
    ...summarizeRoom(previous.get(room.id), room) }));
  for (const room of before) if (!current.has(room.id)) rooms.push({ name: room.name, hidden: true });
  return {
    reordered: before.filter(room => current.has(room.id)).map(room => room.id).join('\0') !==
      after.filter(room => previous.has(room.id)).map(room => room.id).join('\0'),
    rooms: rooms.filter(({ name, ...changes }) => Object.values(changes).some(value => Array.isArray(value) ? value.length : value)),
  };
}

export function bindHomeReorder(handle, { item, id, items, onMove, keyboardTarget }) {
  const view = item.ownerDocument.defaultView;
  let scroller;
  let drag;
  let suppressClick = false;
  const finish = (event, commit) => {
    if (!drag || drag.pointer !== event.pointerId) return;
    const { ghost, target, frame } = drag;
    drag = undefined;
    view.cancelAnimationFrame(frame);
    suppressClick = Boolean(ghost);
    ghost?.remove();
    target?.node.removeAttribute('data-home-drop');
    item.removeAttribute('data-home-dragging');
    if (commit && target) onMove(id, target.id);
  };
  handle.addEventListener('pointerdown', event => {
    if (!event.isPrimary || event.button !== 0 || items().length < 2) return;
    suppressClick = false;
    scroller = item.closest('.modal-body,.room-scroll');
    handle.setPointerCapture(event.pointerId);
    drag = { pointer: event.pointerId, x: event.clientX, y: event.clientY };
  });
  handle.addEventListener('pointermove', event => {
    if (!drag || drag.pointer !== event.pointerId) return;
    if (!drag.ghost && Math.hypot(event.clientX - drag.x, event.clientY - drag.y) < 7) return;
    if (!drag.ghost) {
      const bounds = item.getBoundingClientRect();
      const ghost = item.ownerDocument.createElement('div');
      ghost.className = 'home-drag-preview';
      ghost.inert = true;
      ghost.setAttribute('aria-hidden', 'true');
      ghost.textContent = handle.dataset.dragLabel;
      ghost.style.inlineSize = Math.min(bounds.width, 190) + 'px';
      const host = handle.closest('dialog') ?? item.getRootNode();
      host.append(ghost);
      drag.ghost = ghost;
      item.setAttribute('data-home-dragging', '');
    }
    drag.clientX = event.clientX;
    drag.clientY = event.clientY;
    drag.ghost.style.transform = `translate(${event.clientX}px, ${event.clientY}px) translate(-50%, -120%)`;
    hitTarget();
    if (!drag.frame) drag.frame = view.requestAnimationFrame(scrollWhileDragging);
  });
  function hitTarget() {
    const { clientX, clientY } = drag;
    const clip = scroller?.getBoundingClientRect();
    const target = (!clip || clientY >= clip.top && clientY <= clip.bottom) && items().find(candidate => {
      if (candidate.id === id) return false;
      const bounds = candidate.node.getBoundingClientRect();
      return clientX >= bounds.left && clientX <= bounds.right && clientY >= bounds.top && clientY <= bounds.bottom;
    });
    if (target?.node === drag.target?.node) return;
    drag.target?.node.removeAttribute('data-home-drop');
    drag.target = target || undefined;
    drag.target?.node.setAttribute('data-home-drop', '');
  }
  function scrollWhileDragging() {
    if (!drag) return;
    drag.frame = 0;
    if (!handle.isConnected) return finish({ pointerId: drag.pointer }, false);
    const bounds = scroller?.getBoundingClientRect();
    if (!bounds || scroller.scrollHeight <= scroller.clientHeight) return;
    const distance = drag.clientY < bounds.top + 32 ? drag.clientY - bounds.top - 32
      : Math.max(0, drag.clientY - bounds.bottom + 32);
    if (!distance) return;
    const previous = scroller.scrollTop;
    scroller.scrollTop += Math.sign(distance) * Math.min(13, Math.ceil(Math.abs(distance) / 4));
    if (scroller.scrollTop !== previous) {
      hitTarget();
      drag.frame = view.requestAnimationFrame(scrollWhileDragging);
    }
  }
  handle.addEventListener('click', event => {
    if (!suppressClick || !event.detail) return;
    suppressClick = false;
    event.preventDefault();
    event.stopImmediatePropagation();
  }, { capture: true });
  handle.addEventListener('pointerup', event => finish(event, true));
  handle.addEventListener('pointercancel', event => finish(event, false));
  handle.addEventListener('lostpointercapture', event => finish(event, false));
  handle.addEventListener('keydown', event => {
    if (!['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(event.key)) return;
    const target = keyboardTarget(event.key);
    event.preventDefault();
    if (target) onMove(id, target);
  });
}
