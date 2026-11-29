import { createIconKeyboard, iconKeyboardStyles } from './icon-keyboard.js';

const copy = {
  en: {
    add: 'Add device', search: 'Search devices', suggested: 'Suggested for this room', results: 'Devices you can add',
    more: 'Show more devices', noDevices: 'There are no devices to add here.', noMatches: 'No matching devices.',
    pick: 'Choose a device to preview its tile.', preview: 'Preview', cancel: 'Cancel',
    room: 'Edit room', roomName: 'Room name', icon: 'Room icon', temperature: 'Temperature on home card',
    auto: 'Automatic', close: 'Close', unavailable: 'Unavailable',
    failed: 'Could not apply this change. Try again.',
  },
  he: {
    add: 'הוספת מכשיר', search: 'חיפוש מכשירים', suggested: 'מומלצים לחדר הזה', results: 'מכשירים להוספה',
    more: 'הצגת מכשירים נוספים', noDevices: 'אין מכשירים שאפשר להוסיף כאן.', noMatches: 'לא נמצאו מכשירים מתאימים.',
    pick: 'בחרו מכשיר כדי לראות את הכרטיס שלו.', preview: 'תצוגה מקדימה', cancel: 'ביטול',
    room: 'עריכת החדר', roomName: 'שם החדר', icon: 'סמל החדר', temperature: 'טמפרטורה בכרטיס הבית',
    auto: 'אוטומטי', close: 'סגירה', unavailable: 'לא זמין',
    failed: 'לא ניתן להחיל את השינוי. נסו שוב.',
  },
};

const entityIdPattern = /^[a-z0-9_]+\.[a-z0-9_]+$/;
const iconPattern = /^mdi:[a-z0-9-]+$/;
const resultsPageSize = 5;
const languageFor = locale => /^he(?:[-_]|$)/i.test(locale) ? 'he' : 'en';

function node(doc, tag, className, text) {
  const element = doc.createElement(tag);
  if (className) element.className = className;
  if (text != null) element.textContent = text;
  return element;
}

function control(doc, label, className = '') {
  const element = node(doc, 'button', ('control-button ' + className).trim(), label);
  element.type = 'button';
  return element;
}

function field(doc, label, element) {
  const wrapper = node(doc, 'label', 'home-edit-field');
  wrapper.append(node(doc, 'span', '', label), element);
  return wrapper;
}

function glyphFor(doc, renderIcon, icon, fallback) {
  const name = iconPattern.test(icon) ? icon : fallback;
  const glyph = renderIcon ? renderIcon(name) : node(doc, 'ha-icon');
  if (!renderIcon) glyph.setAttribute('icon', name);
  glyph.setAttribute('aria-hidden', 'true');
  return glyph;
}

function view(doc, language, heading, submitLabel, onCancel, dismissLabel = copy[language].cancel) {
  const element = node(doc, 'form', 'home-edit-control');
  element.dir = language === 'he' ? 'rtl' : 'ltr';
  element.setAttribute('aria-label', heading);
  const title = node(doc, 'h3', '', heading);
  title.dir = 'auto';
  const header = node(doc, 'div', 'home-edit-control-header');
  header.append(title);
  element.append(header);
  const status = node(doc, 'p');
  status.setAttribute('role', 'status');
  const actions = node(doc, 'div', 'home-edit-control-actions');
  const cancel = control(doc, dismissLabel);
  if (onCancel) {
    cancel.addEventListener('click', onCancel);
    header.append(cancel);
  }
  let submit;
  if (submitLabel) {
    submit = control(doc, submitLabel, 'home-edit-control-submit');
    submit.type = 'submit';
    submit.disabled = true;
    actions.append(submit);
  }
  return { element, title, status, actions, cancel, submit };
}

function submitDraft(parts, words, read, apply) {
  let pending = false;
  const reflect = () => {
    parts.submit.disabled = pending || !read();
    parts.cancel.disabled = pending;
    if (pending) parts.element.setAttribute('aria-busy', 'true');
    else parts.element.removeAttribute('aria-busy');
  };
  parts.element.addEventListener('submit', async event => {
    event.preventDefault();
    const value = read();
    if (pending || !value) return;
    parts.status.textContent = '';
    pending = true;
    reflect();
    try {
      if ((await apply(value)) === false) parts.status.textContent = words.failed;
    } catch {
      parts.status.textContent = words.failed;
    } finally {
      pending = false;
      reflect();
    }
  });
  return reflect;
}

function searchKey(value) {
  return value.normalize('NFD').toLowerCase()
    .replace(/\p{M}/gu, '').replace(/['"׳״’‘“”]/g, '').replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
}

function cleanCandidates(candidates) {
  const unique = new Map();
  for (const candidate of candidates ?? []) {
    if (!candidate || !entityIdPattern.test(candidate.entity) || unique.has(candidate.entity)) continue;
    unique.set(candidate.entity, { ...candidate, name: candidate.name || candidate.entity });
  }
  return [...unique.values()];
}

function displayText(doc, name, metadata) {
  const texts = node(doc, 'span');
  const nameText = node(doc, 'b', '', name);
  nameText.dir = 'auto';
  texts.append(nameText);
  if (metadata) {
    const secondary = node(doc, 'small', '', metadata);
    secondary.dir = 'auto';
    texts.append(secondary);
  }
  return texts;
}

function previewTile(doc, name, glyph, metadata) {
  const preview = node(doc, 'div', 'home-edit-preview');
  preview.append(glyph, displayText(doc, name, metadata));
  return preview;
}

function focusAndReveal(target) {
  target.focus({ preventScroll: true });
  target.scrollIntoView({ block: 'nearest', inline: 'nearest' });
}

/** Select one existing device and explicitly apply it to the caller's draft. */
export function createRoomDevicePicker({ document: doc = globalThis.document, locale, candidates,
  kind, sectionName, icon, onAdd, onCancel }) {
  const language = languageFor(locale);
  const words = copy[language];
  const heading = sectionName ? words.add + ' · ' + sectionName : words.add;
  const parts = view(doc, language, heading, words.add, onCancel);
  const { element, title, status, actions } = parts;
  title.tabIndex = -1;
  const eligible = cleanCandidates(candidates).filter(candidate => !kind || candidate.kind === kind);
  eligible.sort((first, second) => Number(Boolean(second.suggested)) - Number(Boolean(first.suggested)) ||
    Number(first.available === false) - Number(second.available === false));
  for (const candidate of eligible) {
    candidate.search = searchKey([candidate.name, candidate.entity, candidate.roomName].filter(Boolean).join(' '));
  }

  const search = node(doc, 'input');
  search.type = 'search';
  search.dir = element.dir;
  search.placeholder = words.search;
  search.setAttribute('aria-label', words.search);
  search.autocomplete = 'off';
  search.autocapitalize = 'none';
  search.spellcheck = false;
  search.setAttribute('autocorrect', 'off');
  search.enterKeyHint = 'done';
  search.addEventListener('keydown', event => {
    if (event.key !== 'Enter' || event.isComposing) return;
    event.preventDefault();
    const first = choices.values().next().value;
    if (first) focusAndReveal(first);
    else search.blur();
  });
  const results = node(doc, 'div', 'home-edit-results');
  const preview = node(doc, 'div');
  preview.setAttribute('aria-live', 'polite');
  const more = control(doc, words.more, 'home-edit-picker-more');
  const choices = new Map();
  let chosen;
  let previewed;
  let shown = resultsPageSize;
  const reflect = submitDraft(parts, words, () => chosen?.entity, onAdd);

  function candidateDetails(candidate) {
    return [candidate.roomName, candidate.available === false && words.unavailable].filter(Boolean).join(' · ');
  }

  function showPreview() {
    for (const [id, button] of choices) button.setAttribute('aria-pressed', String(chosen?.entity === id));
    if (!preview.firstElementChild || previewed !== chosen) {
      previewed = chosen;
      preview.classList.toggle('home-edit-preview-hint', !chosen);
      const tile = chosen
        ? previewTile(doc, chosen.name, glyphFor(doc, icon, chosen.icon, 'mdi:devices'), [words.preview, candidateDetails(chosen)].filter(Boolean).join(' · '))
        : node(doc, 'p', 'home-edit-preview', words.pick);
      preview.replaceChildren(tile);
    }
    reflect();
  }

  function listRows(label, candidates) {
    const list = node(doc, 'div', 'home-edit-result-list');
    for (const candidate of candidates) {
      const button = control(doc, '', 'home-edit-result');
      button.append(glyphFor(doc, icon, candidate.icon, 'mdi:devices'), displayText(doc, candidate.name, candidateDetails(candidate)));
      button.addEventListener('click', () => {
        button.focus({ preventScroll: true });
        status.textContent = '';
        chosen = candidate;
        showPreview();
      });
      list.append(button);
      choices.set(candidate.entity, button);
    }
    results.append(node(doc, 'h4', '', label), list);
  }

  function showResults() {
    const terms = searchKey(search.value).split(' ').filter(Boolean);
    const matches = eligible.filter(candidate => terms.every(term => candidate.search.includes(term)));
    if (chosen && !matches.includes(chosen)) chosen = undefined;
    results.replaceChildren();
    choices.clear();
    if (!matches.length) {
      results.append(node(doc, 'p', '', eligible.length ? words.noMatches : words.noDevices));
    } else {
      const visible = matches.slice(0, shown);
      const suggested = terms.length ? [] : visible.filter(candidate => candidate.suggested);
      const other = visible.slice(suggested.length);
      if (suggested.length) listRows(words.suggested, suggested);
      if (other.length) listRows(words.results, other);
    }
    more.hidden = shown >= matches.length;
    preview.hidden = !matches.length;
    actions.hidden = !matches.length;
    showPreview();
    return matches;
  }

  search.addEventListener('input', () => {
    shown = resultsPageSize;
    status.textContent = '';
    showResults();
  });
  more.addEventListener('click', () => {
    const next = shown;
    shown += resultsPageSize;
    const matches = showResults();
    const firstAdded = choices.get(matches[next]?.entity);
    if (firstAdded) focusAndReveal(firstAdded);
  });
  actions.prepend(more);
  element.append(search, results, preview, status, actions);
  showResults();
  return { element, focus: () => focusAndReveal(title) };
}

/** Edit room metadata while keeping the preview and the caller's draft in sync. */
export function createRoomInspector({ document: doc = globalThis.document, locale,
  current, icons, temperatureCandidates, icon, onChange, onClose, closeLabel }) {
  const language = languageFor(locale);
  const words = copy[language];
  const { element, status } = view(doc, language, words.room, undefined, onClose && (() => {
    flush();
    onClose();
  }), closeLabel ?? words.close);
  element.classList.add('home-edit-room-inspector');
  const heading = element.querySelector('h3');
  heading.tabIndex = -1;
  let committed = { name: current.name, icon: current.icon, temperatureEntity: current.temperatureEntity || null };
  let nameEdit;
  let composing = false;
  const name = node(doc, 'input');
  name.type = 'text';
  name.dir = 'auto';
  name.maxLength = 80;
  name.value = current.name;
  const nameField = field(doc, words.roomName, name);
  const originalIcon = current.icon;
  let selectedIcon = originalIcon;
  const sensors = cleanCandidates(temperatureCandidates);
  const temperature = node(doc, 'select');
  const originalTemperature = current.temperatureEntity || '';
  const automatic = node(doc, 'option', '', words.auto);
  automatic.value = '';
  temperature.append(automatic);
  if (originalTemperature && !sensors.some(sensor => sensor.entity === originalTemperature)) {
    sensors.unshift({ entity: originalTemperature, name: originalTemperature, available: false });
  }
  const sensorById = new Map();
  for (const sensor of sensors) {
    const unavailable = sensor.available === false;
    if (unavailable && sensor.entity !== originalTemperature) continue;
    const option = node(doc, 'option', '', unavailable ? sensor.name + ' · ' + words.unavailable : sensor.name);
    option.value = sensor.entity;
    temperature.append(option);
    sensorById.set(sensor.entity, sensor);
  }
  temperature.value = originalTemperature;

  function flush(options) {
    if (!element.isConnected) return;
    const next = {
      name: composing ? committed.name : name.value.trim() || committed.name,
      icon: selectedIcon,
      temperatureEntity: temperature.value || null,
    };
    const patch = Object.fromEntries(Object.entries(next).filter(([key, value]) => value !== committed[key]));
    if (!Object.keys(patch).length) return;
    if (onChange(patch, options) === false) {
      status.textContent = words.failed;
      return;
    }
    committed = next;
    status.textContent = '';
  }

  const preview = node(doc, 'div');
  function showPreview() {
    const tempValue = sensorById.get(temperature.value)?.valueText ??
      (temperature.value === originalTemperature ? current.temperatureValue : undefined);
    preview.replaceChildren(previewTile(doc, name.value.trim() || words.roomName,
      glyphFor(doc, icon, selectedIcon, 'mdi:home-outline'), tempValue));
  }

  const keyboard = createIconKeyboard({
    document: doc, locale: language, label: words.icon, value: originalIcon, fallback: 'mdi:home-outline',
    suggestions: icons, renderIcon: icon,
    onChange: value => {
      selectedIcon = value ?? originalIcon;
      showPreview();
      flush();
    },
  });
  const changeName = () => {
    showPreview();
    if (!composing) flush({ coalesce: nameEdit ??= {} });
  };
  name.addEventListener('compositionstart', () => { composing = true; });
  name.addEventListener('compositionend', () => {
    composing = false;
    changeName();
  });
  name.addEventListener('input', changeName);
  name.addEventListener('blur', () => {
    composing = false;
    flush({ coalesce: nameEdit });
    nameEdit = undefined;
    name.value = name.value.trim() || committed.name;
    showPreview();
  });
  name.addEventListener('keydown', event => {
    if (event.key !== 'Enter' || event.isComposing) return;
    event.preventDefault();
    name.blur();
  });
  element.addEventListener('submit', event => event.preventDefault());
  temperature.addEventListener('change', () => {
    showPreview();
    flush();
  });
  element.append(preview, nameField, keyboard.element);
  if (sensorById.size) {
    const sensorField = field(doc, words.temperature, temperature);
    sensorField.classList.add('home-edit-temperature-field');
    element.append(sensorField);
  }
  element.append(status);
  showPreview();
  return { element, focus: () => heading.focus({ preventScroll: true }), flush };
}

export const homeEditControlsStyles = `
  .home-edit-control {
    display: grid; min-inline-size: 0; gap: 10px; padding: 11px;
    border: 1px solid var(--soft-line); border-radius: 16px;
    color: var(--ink); background: transparent;
  }
  .home-edit-control :is(h3,h4,p) { margin: 0; }
  .home-edit-control h3 { font-size: 15px; font-weight: 720; overflow-wrap: anywhere; }
  .home-edit-control-header {
    display: grid; grid-template-columns: minmax(0,1fr) auto; align-items: center; gap: 7px;
  }
  .home-edit-control-header:has(> :only-child) { grid-template-columns: 1fr; }
  .home-edit-control :is(h4,.home-edit-field > span) { font-size: 13px; font-weight: 650; }
  .home-edit-field, .home-edit-results { display: grid; gap: 5px; min-inline-size: 0; }
  .home-edit-control :is(input, select) {
    width: 100%; min-inline-size: 0; min-block-size: 44px; padding: 6px 10px;
    color: inherit; font: inherit; border: 1px solid var(--soft-line); border-radius: 12px; background: transparent;
  }
  .home-edit-control :is(input, select) { box-sizing: border-box; font-size: max(16px, 1em); }
  .home-edit-temperature-field { position: relative; }
  .home-edit-temperature-field select { appearance: none; padding-inline-end: 32px; }
  .home-edit-temperature-field::after {
    content: ''; position: absolute; inset-inline-end: 15px; inset-block-end: 20px;
    inline-size: 7px; block-size: 7px; border: solid currentColor; border-width: 0 1.5px 1.5px 0;
    transform: rotate(45deg); pointer-events: none;
  }
  .home-edit-control select option { color: var(--ink); background: var(--surface); }
  .home-edit-result-list { display: grid; border: 1px solid var(--soft-line); border-radius: 12px; }
  .home-edit-control .home-edit-result {
    border-radius: 0; border: 0; justify-content: start; text-align: start; width: 100%; min-inline-size: 0;
  }
  .home-edit-control .home-edit-result + .home-edit-result { border-block-start: 1px solid var(--soft-line); }
  .home-edit-control .home-edit-result[aria-pressed=true] { box-shadow: inset 0 0 0 1px currentColor; border-radius: 10px; }
  .home-edit-control .home-edit-result > span, .home-edit-preview > span { min-inline-size: 0; display: grid; }
  .home-edit-control b, .home-edit-control small { overflow-wrap: anywhere; }
  .home-edit-control small { color: var(--secondary); font-size: 0.85em; }
  .home-edit-control p { color: var(--secondary); }
  .home-edit-control .control-button { min-block-size: 44px; }
  .home-edit-control :is(button,input,select):focus-visible { outline-offset: -3px; }
  .home-edit-picker-more { margin-inline-end: auto; }
  .home-edit-preview {
    display: flex; align-items: center; gap: 8px; min-block-size: 54px; min-inline-size: 0;
    padding: 6px 9px; border: 1px solid var(--soft-line); border-radius: 12px;
  }
  .home-edit-preview > ha-icon, .home-edit-result > ha-icon { flex: 0 0 auto; }
  .home-edit-control-actions { display: flex; justify-content: end; flex-wrap: wrap; gap: 6px; }
  .home-edit-control-actions > .home-edit-control-submit { border-color: currentColor; }
  .home-edit-control [role=status]:empty, .home-edit-control-actions[hidden] { display: none; }
  @media (max-width: 430px) {
    .home-edit-control { gap: 6px; padding: 7px; border-radius: 13px; }
    .home-edit-control .control-button { min-inline-size: 44px; }
    .home-edit-control-header > button, .home-edit-control-actions > button {
      padding-inline: 7px;
    }
    .home-edit-control-actions { display: grid; grid-template-columns: minmax(0,1fr) max-content; }
    .home-edit-picker-more { justify-self: start; max-inline-size: 100%; margin: 0; }
    .home-edit-control-submit { grid-column: 2; }
    .home-edit-room-inspector .home-edit-field {
      grid-template-columns: minmax(0,1fr) minmax(0,1.5fr); align-items: center; column-gap: 6px;
    }
    .home-edit-room-inspector .home-edit-temperature-field::after {
      inset-block: 50% auto; margin-block-start: -5px;
    }
    .home-edit-control .home-edit-results { gap: 3px; }
    .home-edit-control .home-edit-preview { min-block-size: 34px; padding: 3px 7px; gap: 6px; }
    .home-edit-control .home-edit-preview-hint .home-edit-preview {
      display: block; min-block-size: 0; padding: 0; border: 0; font-size: 12px;
    }
  }
  @media (max-width: 350px) {
    .home-edit-room-inspector .home-edit-temperature-field {
      grid-template-columns: minmax(0,1fr); gap: 3px;
    }
    .home-edit-room-inspector .home-edit-temperature-field::after {
      inset-block: auto 20px; margin-block-start: 0;
    }
  }
  @media (forced-colors: active) {
    .home-edit-control .home-edit-result[aria-pressed=true] { outline: 1px solid Highlight; outline-offset: -1px; }
    .home-edit-temperature-field select { appearance: auto; }
    .home-edit-temperature-field::after { display: none; }
  }
` + iconKeyboardStyles;

