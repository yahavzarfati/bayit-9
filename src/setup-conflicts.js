const labels = new Map(Object.entries({
  title: 'setup_conflict_title', locale: 'setup_conflict_language',
  background: 'background', layout: 'layout', shape: 'shape',
  area_ids: 'setup_conflict_rooms', room_order: 'setup_conflict_room_order',
  hidden_room_ids: 'setup_conflict_hidden_rooms', room_order_mode: 'setup_conflict_room_order_mode',
  room_selection: 'setup_conflict_room_selection', room_shortcuts: 'setup_conflict_shortcuts',
  name: 'setup_conflict_room_name', icon: 'setup_conflict_room_icon',
  entity_names: 'home_edit_device_name', entity_order: 'setup_conflict_device_order',
  entity_icons: 'home_edit_device_icon', panel_entity_icons: 'home_edit_device_panel_icon',
  entities: 'home_edit_manage_devices', additional_entities: 'home_edit_add_device',
  hidden_entities: 'setup_conflict_hidden_devices', panel_hidden_entities: 'setup_conflict_panel_hidden_devices',
  room_temperature_entity: 'room_temperature', shortcut_selection: 'setup_conflict_shortcut_mode',
}));

const roomLists = new Set(['area_ids', 'room_order', 'hidden_room_ids', 'manual_area_ids']);
const entityId = /^[a-z][a-z0-9_]*\.[a-z0-9_]+$/;

function roomName(id, rooms, strategy, hass) {
  return rooms.get(id)?.name ?? strategy.room_overrides?.[id]?.name ?? hass.areas?.[id]?.name ?? id;
}

function deviceName(id, room, strategy, hass) {
  return strategy.room_overrides?.[room?.id]?.entity_names?.[id] ??
    room?.entities.find(device => device.entity === id)?.name ??
    hass.states?.[id]?.attributes?.friendly_name ?? hass.entities?.[id]?.name ?? hass.entities?.[id]?.en ?? id;
}

export function renderSetupConflicts(section, { conflicts, draft, saved, hass, previewRooms, t }) {
  const create = (tag, value, dir) => {
    const element = section.ownerDocument.createElement(tag);
    if (value != null) element.textContent = value;
    if (dir) element.dir = dir;
    return element;
  };
  const heading = create('h3', t('setup_conflict_heading'));
  heading.id = 'bayit-setup-conflicts';
  heading.tabIndex = -1;
  section.setAttribute('aria-labelledby', heading.id);
  const draftRooms = new Map(previewRooms(draft).map(room => [room.id, room]));
  const savedRooms = new Map(previewRooms(saved).map(room => [room.id, room]));

  const cards = conflicts.map(({ path, draft: draftValue, saved: savedValue }) => {
    const [group, id, field] = path;
    const roomId = ['room_overrides', 'room_shortcuts'].includes(group) ? id : undefined;
    const setting = group === 'room_overrides' ? field : group;
    const extraKeys = path.slice(group === 'room_overrides' ? 3 : group === 'room_shortcuts' ? 2 : 1);
    const label = labels.has(setting) ? t(labels.get(setting)) : setting ?? t('setup_conflict_room_settings');
    const room = savedRooms.get(roomId) ?? draftRooms.get(roomId);
    const scope = roomId && (room?.name ?? roomName(roomId, savedRooms, saved, hass));
    const device = extraKeys.length === 1 && entityId.test(extraKeys[0]) ? deviceName(extraKeys[0], room, saved, hass) : '';
    const title = create('h4');
    for (const part of [scope, label, device || extraKeys.join(' · ')].filter(Boolean)) {
      if (title.childNodes.length) title.append(' · ');
      title.append(create('bdi', part));
    }
    const article = create('article');
    article.title = path.join(' · ');
    const values = create('dl');
    const versions = [
      ['setup_conflict_draft_value', draftValue, draft, draftRooms],
      ['setup_conflict_saved_value', savedValue, saved, savedRooms],
    ];
    const resolve = (item, strategy, rooms) => roomLists.has(group) ? roomName(item, rooms, strategy, hass)
      : entityId.test(item) ? deviceName(item, rooms.get(roomId) ?? { id: roomId, entities: [] }, strategy, hass) : item;
    const idsByName = new Map();
    for (const [, value, strategy, rooms] of versions) {
      if (!Array.isArray(value)) continue;
      for (const item of value) {
        if (typeof item !== 'string') continue;
        const name = resolve(item, strategy, rooms);
        if (!idsByName.has(name)) idsByName.set(name, new Set());
        idsByName.get(name).add(item);
      }
    }
    for (const [version, value, strategy, rooms] of versions) {
      const row = create('div');
      const body = create('dd');
      if (Array.isArray(value) && value.length && value.every(item => typeof item === 'string')) {
        const list = create('ol');
        for (const item of value) {
          const name = resolve(item, strategy, rooms);
          const entry = create('li');
          entry.append(create('bdi', name));
          if (idsByName.get(name).size > 1) entry.append(' ', create('bdi', `(${item})`, 'ltr'));
          if (name !== item) entry.title = item;
          list.append(entry);
        }
        body.append(list);
      } else if (value === undefined || Array.isArray(value) && !value.length) {
        body.append(create('span', t(value === undefined ? 'setup_conflict_inherited' : 'setup_conflict_empty')));
      } else if (value !== null && typeof value === 'object') {
        body.append(create('pre', JSON.stringify(value, null, 2), 'ltr'));
      } else {
        const text = typeof value === 'string' && value ? resolve(value, strategy, rooms) : JSON.stringify(value);
        body.append(create('span', text, 'auto'));
      }
      row.append(create('dt', t(version)), body);
      values.append(row);
    }
    article.append(title, values);
    return article;
  });
  section.replaceChildren(heading, ...cards);
}
