import {
  availableAutomaticToolbarKinds, dashboardToolbarEntries, discoverRooms, generateDashboard, hasDynamicPresenceIcon, isCompactAutomationActions, isCompactToolbarStatus, isReadingCards, isToolbarLightTile, isVacuumProgramAction, LOCAL_ROUTE,
  isToolbarReadoutEntity, isToolbarReadouts, isWeatherReadingsList, normalizeOverviewDiscovery, normalizeRoomIcon, normalizeRoomVacuumSummary,
  normalizeToolbarReadout, normalizeWeatherStatus, overviewSectionOptions, roomPanelOptions, ROOM_VACUUM_SUMMARY_DOMAINS,
  securityReadoutLabelStates, selectableRoomEntities, sensorComparisonMaxHours, sensorComparisonOptions,
  SENSOR_COMPARISON_INTERVALS, supportsSensorComparison,
  supportsCompactAutomationActions, supportsCompactToolbarStatus, supportsHorizonCard, supportsHourlyWeatherForecast, supportsReadingCards,
  supportsOverviewActivityList, supportsToolbarCompactHistory, supportsOverviewLightsOff, supportsStackedToolbarLocks,
  supportsSecurityDangerAction, supportsToolbarPanelIcon, supportsToolbarReadouts, supportsToolbarVacuumSummary,
  supportsWeatherReadingsList, supportsWeatherStatus, TOOLBAR_KINDS, TOOLBAR_ROLE_DOMAINS,
  TOOLBAR_OVERRIDE_KINDS, TOOLBAR_ROLES, TOOLBAR_SECTION_KINDS,
  toolbarOverrideEntry, toolbarPlacement, usesRoomPopupPosition,
} from './strategy-model.js';
import { normalizeOrefMap, OREF_MAP_ASPECT_RATIOS, OREF_MAP_DEFAULTS } from './oref-alert-map.js';
import { sameVacuumDevice } from './vacuum-map.js';
import { normalizeMediaStage } from './now-playing.js';
import { normalizeMediaRemote } from './media-device-support.mjs';
import { normalizeCalendarAgenda, supportsDailyForecast } from './calendar-agenda.js';
import { createPopupRouteId } from './popup-routes.js';
import { createIconKeyboard, iconKeyboardStyles } from './icon-keyboard.js';

const WORDS = {
  en: {
    layout: 'Toolbar layout', automatic: 'Automatic', custom: 'Custom',
    empty: 'Add the first toolbar button.', buttons: 'Toolbar buttons', addButton: 'Add button',
    buttonType: 'Button type', editButton: 'Edit toolbar button', label: 'Button label', icon: 'Icon',
    panelUnavailable: 'This panel is no longer available to edit.',
    dynamicPresenceIcon: 'Change icon with the number of people at home',
    localPath: 'Home Assistant path', invalidPath: 'Use a local path such as /config/areas.',
    up: 'Move up', down: 'Move down', remove: 'Remove', choose: 'Choose…',
    placement: 'Show in', toolbarPlace: 'Toolbar', settingsPlace: 'Screens', linkedPlace: 'Linked only',
    roomPopupPosition: 'Use the room popup position',
    panelContents: 'Panel contents', deviceList: 'Selected devices', grouped: 'Sections',
    scope: 'Devices', addEntity: 'Add device', entity: 'Device', noDevices: 'No devices selected.',
    unavailable: 'Unavailable', noChoices: 'No more devices available',
    sectionType: 'Section type', sectionName: 'Section title', sectionList: 'Panel sections',
    showHeading: 'Show section title', addSection: 'Add section', editSection: 'Edit section', sectionDisplay: 'Section display',
    overviewSource: 'Device source', overviewDiscover: 'Discover active lights', overviewExcluded: 'Exclude these lights',
    overviewDiscoverCovers: 'Discover active covers', overviewExcludedCovers: 'Exclude these covers',
    overviewDiscoverClimate: 'Discover active climate devices', overviewExcludedClimate: 'Exclude these climate devices',
    overviewIncludeClimate: 'Include specific climate devices', overviewClimatePrefixes: 'Include climate devices by ID prefix',
    overviewLightsOff: 'Show a button to turn off these lights',
    overviewExcludedIds: 'Exclude by text in entity ID', overviewInvalidIds: 'Enter up to 16 comma-separated ID fragments.',
    overviewActiveOnly: 'Show active devices only', overviewClosing: 'Include closing covers',
    deviceLabel: 'Device label', deviceRole: 'Display as', editDevice: 'Edit device display',
    ask: 'Ask before running', skip: 'Run immediately', askCustom: 'Custom confirmation',
    confirmation: 'Confirmation', confirmationText: 'Confirmation message', dangerAction: 'Highlight this action in red',
    graphHours: 'History hours',
    compactHistory: 'Compact history chart',
    graphDestination: 'Open on graph tap', graphDetails: 'Sensor details', graphLinkUnavailable: 'Destination unavailable', graphRoom: 'Room',
    runScript: 'Run script from this button',
    scriptButton: 'Script button behavior', scriptStartOnly: 'Start script only', scriptToggle: 'Start or stop script',
    mediaRemote: 'Media remote', mediaTransport: 'Playback device', mediaVolume: 'Volume device', mediaPower: 'Power device',
    mediaStandby: 'Show remote controls in standby',
    mediaStage: 'Large Now Playing artwork', mediaStageSource: 'Artwork and playback source',
    mediaStageIcon: 'Fallback artwork icon',
    orefMapTitle: 'Regional alerts',
    orefMap: 'Show the Oref alert map',
    orefMapHint: 'Requires the Oref Alert integration in Home Assistant.',
    orefMapShape: 'Map shape', orefMapShapes: { '4:3': 'Wide (4:3)', '1:1': 'Square (1:1)' },
    auto_fit: 'Fit the map to active alerts',
    hebrew_basemap: 'Hebrew basemap',
    show_pre_alert: 'Show advance warnings',
    show_end: 'Show end-of-alert notices',
    vacuumMapTitle: 'Roborock floor maps', vacuumMap: 'Show calibrated floor maps',
    vacuumMapHint: 'Requires the Xiaomi Vacuum Map Card and calibrated Roborock image entities.',
    vacuumMapPosition: 'Show map before section', vacuumMapEnd: 'End of the screen',
    vacuumMapCompact: 'Use compact robot and program controls',
    vacuumDevice: 'Roborock vacuum', vacuumSelector: 'Selected-map entity',
    vacuumSummary: 'Status in the robot header', vacuumNoReading: 'Do not show a reading',
    vacuumReadings: { status_entity: 'Robot status sensor', battery_entity: 'Battery level sensor',
      progress_entity: 'Cleaning progress sensor', cleaning_entity: 'Cleaning activity sensor' },
    floorOption: 'Map option', floorImage: 'Calibrated map image', floorName: 'Display name',
    addFloor: 'Add floor', removeFloor: 'Remove floor',
    calendarAgenda: 'Compact agenda', calendarAgendaHint: 'Choose the calendars to show. Tap to expand to seven days.',
    calendarMonth: 'Show month in the date column', calendarEventDetails: 'Open event details when tapped',
    calendarWeather: 'Daily forecast beside dates', calendarNoWeather: 'No forecast',
    calendarAccent: 'Calendar accent', calendarInvalidAccent: 'Enter a six-digit color such as #80BFFF.',
    compactStatus: 'Show status items side by side', compactSecurityLocks: 'Show compact lock controls',
    compactPeople: 'Show compact presence cards', stackedLocks: 'Place lock buttons below their status',
    overviewActivityList: 'Show active devices in a full-width list',
    compactAutomationActions: 'Show compact action buttons',
    weatherReadingsList: 'Show readings as a compact read-only list',
    horizonCard: 'Show the Sun and Moon with Horizon Card',
    weatherStatus: 'Meaning of the reading', weatherRain: 'Rain now', weatherWarning: 'Weather warning',
    clockWeatherCard: 'Use Clock Weather Card for the forecast',
    readingChartCards: 'Show readings as chart cards',
    hourlyForecast: 'Show the 24-hour forecast above the daily forecast',
    energyReadingCards: 'Show readings with large values',
    energyDashboardLink: 'Show the Home Assistant Energy dashboard link',
    energyPopupPosition: 'Center the popup with reading cards',
    panelIcon: 'Popup header icon',
    sensorComparison: 'Compare trends in a single chart', comparisonHours: 'Time range in hours',
    comparisonInterval: 'Average interval in minutes', seriesColor: 'Line color for this sensor',
    comparisonCompact: 'Use a compact comparison chart',
    compactReadouts: 'Show compact read-only status tiles', readoutOn: 'Label for on', readoutOff: 'Label for off',
    readoutSafe: 'Label for safe', readoutOk: 'Label for ok',
    readoutDanger: 'Highlight the on state in red', readoutUnit: 'Display unit for numeric readings',
    readoutLabels: 'Labels for reported values', readoutLabelsHint: 'One value = label pair per line, matching the state exactly.',
    readoutLabelsError: 'Enter each reported value once. Unknown and unavailable have built-in labels.',
    readoutPrecision: 'Decimal places (0–3)',
    activity: 'Activity', automations: 'Automations', security: 'Security', presence: 'Presence',
    weather: 'Weather', energy: 'Energy', settings: 'Settings', overview: 'Overview',
    sensors: 'Sensors', media: 'Media', vacuum: 'Vacuum', calendar: 'Calendar', link: 'Local link',
    actions: 'Actions', locks: 'Locks', covers: 'Covers', status: 'Status', devices: 'Devices',
    people: 'People', forecast: 'Forecast', sun: 'Sun', readings: 'Readings',
    electricity: 'Electricity', water: 'Water', action: 'Action', lock: 'Lock', cover: 'Cover',
    device: 'Device controls', light_tile: 'Light toggle tile', graph: 'History graph', person: 'Person', now_playing: 'Now Playing',
  },
  he: {
    layout: 'פריסת הסרגל', automatic: 'אוטומטית', custom: 'התאמה אישית',
    empty: 'הוסיפו את הכפתור הראשון לסרגל.', buttons: 'כפתורי הסרגל', addButton: 'הוספת כפתור',
    buttonType: 'סוג הכפתור', editButton: 'עריכת כפתור בסרגל', label: 'תווית הכפתור', icon: 'סמל',
    panelUnavailable: 'החלונית הזו כבר אינה זמינה לעריכה.',
    dynamicPresenceIcon: 'שינוי הסמל לפי מספר הנוכחים בבית',
    localPath: 'נתיב ב־Home Assistant', invalidPath: 'הזינו נתיב מקומי, למשל ‎/config/areas‎.',
    up: 'הזזה למעלה', down: 'הזזה למטה', remove: 'הסרה', choose: 'בחירה…',
    placement: 'מקום הצגה', toolbarPlace: 'סרגל', settingsPlace: 'מסכים', linkedPlace: 'דרך קישורים בלבד',
    roomPopupPosition: 'פתיחה במיקום של חלונית חדר',
    panelContents: 'תוכן החלונית', deviceList: 'מכשירים נבחרים', grouped: 'קבוצות',
    scope: 'מכשירים', addEntity: 'הוספת מכשיר', entity: 'מכשיר', noDevices: 'אין מכשירים שנבחרו.',
    unavailable: 'לא זמין', noChoices: 'אין עוד מכשירים זמינים',
    sectionType: 'סוג הקבוצה', sectionName: 'כותרת הקבוצה', sectionList: 'קבוצות בחלונית',
    showHeading: 'הצגת כותרת הקבוצה', addSection: 'הוספת קבוצה', editSection: 'עריכת קבוצה', sectionDisplay: 'תצוגת הקבוצה',
    overviewSource: 'מקור המכשירים', overviewDiscover: 'גילוי אורות דולקים', overviewExcluded: 'אורות להחרגה',
    overviewDiscoverCovers: 'גילוי תריסים ווילונות פעילים', overviewExcludedCovers: 'תריסים ווילונות להחרגה',
    overviewDiscoverClimate: 'גילוי מזגנים פעילים', overviewExcludedClimate: 'מזגנים להחרגה',
    overviewIncludeClimate: 'בחירת מזגנים מסוימים', overviewClimatePrefixes: 'הכללת מזגנים לפי תחילת מזהה הישות',
    overviewLightsOff: 'הצגת כפתור לכיבוי המנורות בקבוצה',
    overviewExcludedIds: 'החרגה לפי חלק ממזהה הישות', overviewInvalidIds: 'הזינו עד 16 קטעי מזהה מופרדים בפסיקים.',
    overviewActiveOnly: 'הצגת מכשירים פעילים בלבד', overviewClosing: 'הצגת תריסים בזמן סגירה',
    deviceLabel: 'תווית המכשיר', deviceRole: 'אופן התצוגה', editDevice: 'עריכת תצוגת המכשיר',
    ask: 'בקשת אישור לפני ההפעלה', skip: 'הפעלה מיידית', askCustom: 'הודעת אישור מותאמת',
    confirmation: 'אישור פעולה', confirmationText: 'הודעת אישור', dangerAction: 'הדגשת הפעולה באדום',
    graphHours: 'שעות היסטוריה',
    compactHistory: 'גרף היסטוריה קומפקטי',
    graphDestination: 'פתיחה בלחיצה על הגרף', graphDetails: 'פרטי החיישן', graphLinkUnavailable: 'היעד אינו זמין', graphRoom: 'חדר',
    runScript: 'הפעלת התסריט מהכפתור',
    scriptButton: 'פעולת כפתור התרחיש', scriptStartOnly: 'הפעלת תרחיש בלבד', scriptToggle: 'הפעלה או עצירה של תרחיש',
    mediaRemote: 'שלט מדיה', mediaTransport: 'מכשיר לניגון', mediaVolume: 'מכשיר לעוצמת שמע',
    mediaPower: 'מכשיר להפעלה וכיבוי',
    mediaStandby: 'הצגת פקדי השלט במצב המתנה',
    mediaStage: 'עטיפה גדולה לתוכן שמתנגן', mediaStageSource: 'מקור העטיפה ופרטי הניגון',
    mediaStageIcon: 'סמל כשאין עטיפה',
    orefMapTitle: 'התראות אזוריות',
    orefMap: 'הצגת מפת התרעות פיקוד העורף',
    orefMapHint: 'נדרשת אינטגרציית פיקוד העורף ב־Home Assistant.',
    orefMapShape: 'צורת המפה', orefMapShapes: { '4:3': 'רחבה (4:3)', '1:1': 'ריבועית (1:1)' },
    auto_fit: 'התאמת המפה להתרעות פעילות',
    hebrew_basemap: 'מפת בסיס בעברית',
    show_pre_alert: 'הצגת הנחיות מקדימות',
    show_end: 'הצגת הודעות סיום',
    vacuumMapTitle: 'מפות קומות של Roborock', vacuumMap: 'הצגת מפות קומות מכוילות',
    vacuumMapHint: 'נדרשים כרטיס Xiaomi Vacuum Map וישויות מפה מכוילות של Roborock.',
    vacuumMapPosition: 'הצגת המפה לפני הקבוצה', vacuumMapEnd: 'בסוף המסך',
    vacuumMapCompact: 'פקדים קומפקטיים לשואב ולתוכניות הניקוי',
    vacuumDevice: 'שואב Roborock', vacuumSelector: 'ישות לבחירת מפה',
    vacuumSummary: 'מצב השואב בכותרת', vacuumNoReading: 'ללא מדד',
    vacuumReadings: { status_entity: 'חיישן מצב השואב', battery_entity: 'חיישן רמת הסוללה',
      progress_entity: 'חיישן התקדמות הניקוי', cleaning_entity: 'חיישן פעילות הניקוי' },
    floorOption: 'אפשרות מפה', floorImage: 'תמונת מפה מכוילת', floorName: 'שם לתצוגה',
    addFloor: 'הוספת קומה', removeFloor: 'הסרת קומה',
    calendarAgenda: 'יומן בתצוגה מקוצרת', calendarAgendaHint: 'בחרו אילו יומנים להציג. לחיצה מציגה שבעה ימים.',
    calendarMonth: 'הצגת החודש בטור התאריך', calendarEventDetails: 'פתיחת פרטי אירוע בלחיצה',
    calendarWeather: 'תחזית יומית ליד התאריך', calendarNoWeather: 'ללא תחזית',
    calendarAccent: 'צבע היומן', calendarInvalidAccent: 'הזינו צבע בן שש ספרות, למשל ‎#80BFFF‎.',
    compactStatus: 'הצגת פריטי הסטטוס זה לצד זה', compactSecurityLocks: 'הצגת פקדי נעילה קומפקטיים',
    compactPeople: 'הצגת כרטיסי נוכחות קומפקטיים', stackedLocks: 'הצגת כפתורי הנעילה מתחת למצב',
    overviewActivityList: 'הצגת מכשירים פעילים ברשימה ברוחב מלא',
    compactAutomationActions: 'הצגת כפתורי פעולה קומפקטיים',
    weatherReadingsList: 'הצגת המדדים ברשימה קומפקטית לקריאה בלבד',
    horizonCard: 'הצגת השמש והירח באמצעות Horizon Card',
    weatherStatus: 'משמעות המדד', weatherRain: 'גשם עכשיו', weatherWarning: 'התראת מזג אוויר',
    clockWeatherCard: 'הצגת התחזית באמצעות Clock Weather Card',
    readingChartCards: 'הצגת המדדים ככרטיסי גרף',
    hourlyForecast: 'הצגת תחזית ל־24 שעות מעל התחזית היומית',
    energyReadingCards: 'הצגת ערכי המדידה בגדול',
    energyDashboardLink: 'הצגת קישור לדשבורד האנרגיה של Home Assistant',
    energyPopupPosition: 'מרכוז החלונית כשמוצגים כרטיסי מדידה',
    panelIcon: 'סמל בכותרת החלונית',
    sensorComparison: 'השוואת מגמות בגרף אחד', comparisonHours: 'טווח תצוגה בשעות',
    comparisonInterval: 'מרווח ממוצע בדקות', seriesColor: 'צבע הקו של החיישן',
    comparisonCompact: 'הצגת גרף השוואה קומפקטי',
    compactReadouts: 'הצגת אריחי מצב קומפקטיים לקריאה בלבד', readoutOn: 'תווית למצב פעיל', readoutOff: 'תווית למצב כבוי',
    readoutSafe: 'תווית למצב בטוח', readoutOk: 'תווית למצב תקין',
    readoutDanger: 'הדגשת מצב פעיל באדום', readoutUnit: 'יחידת תצוגה לערך מספרי',
    readoutLabels: 'תוויות לערכים שמדווחים מהמכשיר', readoutLabelsHint: 'כתבו ערך = תווית בכל שורה, עם הערך המדויק שהמכשיר מדווח.',
    readoutLabelsError: 'הזינו כל ערך מדווח פעם אחת. הערכים לא ידוע ולא זמין מקבלים תוויות מובנות.',
    readoutPrecision: 'ספרות אחרי הנקודה (0–3)',
    activity: 'פעילות', automations: 'אוטומציות', security: 'אבטחה', presence: 'נוכחות',
    weather: 'מזג אוויר', energy: 'אנרגיה', settings: 'הגדרות', overview: 'סקירה',
    sensors: 'חיישנים', media: 'מדיה', vacuum: 'שואב רובוטי', calendar: 'יומן', link: 'קישור מקומי',
    actions: 'פעולות', locks: 'מנעולים', covers: 'תריסים', status: 'מצב', devices: 'מכשירים',
    people: 'אנשים', forecast: 'תחזית', sun: 'שמש', readings: 'מדדים',
    electricity: 'חשמל', water: 'מים', action: 'פעולה', lock: 'מנעול', cover: 'תריס',
    device: 'פקדי המכשיר', light_tile: 'אריח הדלקה וכיבוי לתאורה', graph: 'גרף היסטוריה', person: 'אדם', now_playing: 'מתנגן עכשיו',
  },
};

const sectionDefaults = {
  automations: 'actions', security: 'status', presence: 'people', weather: 'forecast', energy: 'electricity',
  sensors: 'readings', media: 'media', vacuum: 'vacuum', calendar: 'devices',
};
const entityId = item => typeof item === 'string' ? item : item?.entity;
let fieldId = 0;

function node(tag, properties = {}, children = []) {
  const element = Object.assign(document.createElement(tag), properties);
  element.append(...children);
  return element;
}

function field(text, input) {
  const caption = node('span', { id: 'bayit-toolbar-field-' + ++fieldId, textContent: text });
  input.setAttribute('aria-labelledby', caption.id);
  return node('label', { className: 'field' }, [caption, input]);
}

function select(options, value) {
  const control = node('select', {}, options.map(([optionValue, name]) =>
    node('option', { value: optionValue, textContent: name })));
  control.value = value;
  return control;
}

function button(text, handler) {
  const control = node('button', { type: 'button', textContent: text });
  control.addEventListener('click', handler);
  return control;
}

function move(items, from, to) {
  const copy = [...items];
  copy.splice(to, 0, copy.splice(from, 1)[0]);
  return copy;
}

function nextId(prefix, items) {
  const taken = new Set(items.map(item => item.id));
  let index = 1;
  while (taken.has(prefix + index)) index++;
  return prefix + index;
}

function patch(item, edits) {
  const result = { ...item, ...edits };
  for (const [key, value] of Object.entries(edits)) if (value === undefined) delete result[key];
  return result;
}

function automaticEntries(config, hass) {
  const card = generateDashboard({ ...config, toolbar: undefined }, hass).views[0].cards[0];
  return availableAutomaticToolbarKinds(card, hass).map(kind => toolbarOverrideEntry(config, kind) ?? ({
    kind, id: kind, ...(kind === 'presence' && { presence_dynamic_icon: true }),
  }));
}

export function buildToolbarEditor({ config, hass = {}, locale = 'en', onChange, onOverridesChange, viewState = {}, target }) {
  const words = WORDS[locale] ?? WORDS.en;
  const panelContentsDrafts = viewState.panelContentsDrafts ??= new Map();
  const automatic = target?.automatic === true;
  const authored = dashboardToolbarEntries(config) ?? [];
  const selected = target && !automatic && authored.find(({ entry, id }) => id === target.id && entry.kind === target.kind);
  const automaticEntry = automatic && target.id === target.kind && TOOLBAR_OVERRIDE_KINDS.has(target.kind)
    ? toolbarOverrideEntry(config, target.kind) ?? { kind:target.kind, id:target.kind }
    : undefined;
  const sourceIndex = selected ? config.toolbar.indexOf(selected.entry) : -1;
  let selectedDraft = automaticEntry ? patch(automaticEntry, { kind:undefined, id:undefined, placement:undefined })
    : selected ? { ...selected.entry, id:selected.id } : undefined;
  const existingIds = new Map(authored.map(({ entry, id }) => [entry, id]));
  const taken = new Set(existingIds.values());
  let toolbar = Array.isArray(config.toolbar) ? config.toolbar
    .filter(entry => TOOLBAR_KINDS.has(entry?.kind))
    .map(entry => {
      // Keep the viewer's assigned IDs when importing a saved toolbar without an ID on every entry.
      const id = existingIds.get(entry) ?? createPopupRouteId('toolbar-', taken);
      taken.add(id);
      return { ...structuredClone(entry), id };
    }) : undefined;
  if (automaticEntry) toolbar = [...(toolbar ?? []), structuredClone(automaticEntry)];
  toolbar = toolbar?.map(entry => Array.isArray(entry.sections) ? {
    ...entry,
    sections: entry.sections.flatMap(section => {
      if (!TOOLBAR_SECTION_KINDS.has(section?.kind)) return [];
      if (Array.isArray(section.entities)) return [section];
      return overviewSectionOptions(entry.kind, section).discover ? [{ ...section, entities: [] }] : [];
    }),
  } : entry);
  let entryIndex = toolbar?.[viewState.entryIndex] ? viewState.entryIndex : 0;
  if (target) {
    if (automaticEntry) entryIndex = toolbar.length - 1;
    else if (selected) entryIndex = toolbar.findIndex(item => item.id === selected.id);
    else entryIndex = -1;
  }
  let sectionIndex = toolbar?.[entryIndex]?.sections?.[viewState.sectionIndex] ? viewState.sectionIndex : 0;
  let editedEntity = viewState.editedEntity;
  const available = new Map(selectableRoomEntities(config, hass).map(item => [item.entity, item]));
  const candidates = [...available.values()].sort((a, b) => (a.name || a.entity).localeCompare(b.name || b.entity, locale));
  const root = node('div', { className: 'toolbar-editor', dir: locale === 'he' ? 'rtl' : 'ltr' });
  const content = node('div', { className: 'toolbar-editor-stack' });
  root.append(node('style', { textContent: styles }), content);

  const optionNames = values => [...values].map(value => [value, words[value] ?? value]);
  const entryName = item => item.label || words[item.kind] || item.kind;
  const sectionName = item => item.title || words[item.kind] || item.kind;
  const displayName = item => item?.name || available.get(entityId(item))?.name || entityId(item);

  function commit(renderAgain = false, focusKey) {
    if (automatic) {
      const saved = config.toolbar_overrides;
      const overrides = saved && typeof saved === 'object' && !Array.isArray(saved) ? { ...saved } : {};
      if (Object.keys(selectedDraft).length) overrides[target.kind] = selectedDraft;
      else delete overrides[target.kind];
      onOverridesChange(Object.keys(overrides).length ? structuredClone(overrides) : undefined);
    } else if (target) {
      const updated = config.toolbar.map((entry, index) => index === sourceIndex ? selectedDraft : entry);
      onChange(structuredClone(updated));
    } else onChange(toolbar === undefined ? undefined : structuredClone(toolbar));
    if (renderAgain) render(focusKey);
  }

  function changeEntry(edits, structural, focusKey) {
    toolbar[entryIndex] = patch(toolbar[entryIndex], edits);
    if (target) selectedDraft = patch(selectedDraft, edits);
    commit(structural, focusKey);
  }

  function changeSection(edits, structural, focusKey) {
    const sections = [...toolbar[entryIndex].sections];
    sections[sectionIndex] = patch(sections[sectionIndex], edits);
    changeEntry({ sections }, structural, focusKey);
  }

  function nameControl(control, key, text) {
    control.setAttribute('aria-label', words[key] + ' · ' + text);
    control.title = control.getAttribute('aria-label');
  }

  function editHeading(text, group, tag = 'h3') {
    const heading = node(tag, { textContent: text, tabIndex: -1 });
    heading.dataset.toolbarFocus = group + '-details';
    return heading;
  }

  function renameItem(group, index, text) {
    const item = content.querySelector('[data-toolbar-focus="' + group + '-edit-' + index + '"]');
    if (!item) return;
    item.textContent = text;
    for (const control of item.parentElement.querySelectorAll('[data-toolbar-command]')) {
      nameControl(control, control.dataset.toolbarCommand, text);
    }
  }

  function list(items, name, listLabel, group, selectItem, moveItem, removeItem, canRemove = () => true) {
    const container = node('ol', { className: 'toolbar-ordered' });
    container.setAttribute('aria-label', listLabel);
    for (const [index, item] of items.entries()) {
      const text = name(item) || words.unavailable;
      const choice = selectItem ? button(text, () => selectItem(index)) : node('span', { textContent: text });
      choice.className = 'toolbar-editor-item-name';
      if (selectItem) {
        choice.dataset.toolbarFocus = group + '-edit-' + index;
        choice.setAttribute('aria-pressed', String(
          group === 'button' ? index === entryIndex : group === 'section' ? index === sectionIndex : entityId(item) === editedEntity));
      }
      const controls = node('span', { className: 'toolbar-editor-move' });
      for (const [key, glyph, disabled, action] of [
        ['up', '↑', index === 0, () => moveItem(index, index - 1)],
        ['down', '↓', index + 1 === items.length, () => moveItem(index, index + 1)],
        ['remove', '×', !canRemove(item), () => removeItem(index)],
      ]) {
        const control = button(glyph, action);
        control.disabled = disabled;
        control.dataset.toolbarCommand = key;
        nameControl(control, key, text);
        control.dataset.toolbarFocus = group + '-' + key + '-' + index;
        controls.append(control);
      }
      container.append(node('li', {}, [choice, controls]));
    }
    return container;
  }

  function addPicker(title, choices, addText, add, barrier) {
    const input = select([['', words.choose], ...choices], '');
    input.dataset.toolbarFocus = 'picker-' + addText;
    const extra = node('div', { hidden: true });
    const action = button(addText, () => {
      if (!action.disabled) add(input.value, barrier?.value?.());
    });
    action.dataset.toolbarFocus = addText;
    const sync = () => {
      extra.hidden = !barrier?.when?.(input.value);
      action.disabled = !input.value || (!extra.hidden && !barrier.valid());
    };
    if (barrier) {
      extra.append(barrier.field);
      barrier.input.addEventListener('input', sync);
    }
    input.addEventListener('change', sync);
    sync();
    return node('div', { className: 'toolbar-editor-add' }, [field(title, input), ...(barrier ? [extra] : []), action]);
  }

  function textField(text, value, update, { maxLength = 80, pattern, placeholder = '', error = '', dir } = {}) {
    const input = node('input', { value: value ?? '', maxLength, placeholder });
    if (dir) input.dir = dir;
    const problem = node('span', { className: 'toolbar-editor-error', textContent: error, hidden: true });
    problem.setAttribute('role', 'status');
    input.addEventListener('input', () => {
      problem.hidden = !pattern || pattern.test(input.value.trim()) || (!input.value.trim() && !input.required);
      input.setAttribute('aria-invalid', String(!problem.hidden));
    });
    input.addEventListener('change', () => {
      if (problem.hidden) update(input.value.trim());
    });
    const label = field(text, input);
    label.append(problem);
    return { field: label, input };
  }

  function iconPicker(value, update, { label = words.icon, fallback = 'mdi:home-outline' } = {}) {
    return createIconKeyboard({
      document: root.ownerDocument, locale, label, value, fallback, resetLabel: words.automatic, onChange: update,
    });
  }

  const iconField = (...args) => iconPicker(...args).element;

  function entityPicker(getItems, setItems, editable) {
    const items = getItems();
    const key = editable ? 'entity' : 'scope';
    const selected = new Set(items.map(entityId));
    const choices = candidates.filter(item => !selected.has(item.entity)).map(item =>
      [item.entity, item.name && item.name !== item.entity ? item.name + ' · ' + item.entity : item.entity]);
    const shown = items.length ? list(items, displayName, words.scope, key, editable ? index => {
      editedEntity = entityId(items[index]);
      render('entity-details');
    } : null, (from, to) => setItems(move(getItems(), from, to), key + '-' + (to < from ? 'up' : 'down') + '-' + to),
    index => {
      if (editedEntity === entityId(items[index])) editedEntity = undefined;
      setItems(getItems().filter((_, position) => position !== index), words.addEntity);
    }) : node('p', { textContent: words.noDevices });
    const add = choices.length ? addPicker(words.entity, choices, words.addEntity, value => {
      if (editable) editedEntity = value;
      setItems([...getItems(), editable ? { entity: value } : value], editable ? 'entity-details' : words.addEntity);
    }) : node('p', { textContent: words.noChoices });
    return node('div', { className: 'toolbar-editor-stack' }, [shown, add]);
  }

  function entityDetails(section, index, item) {
    const entity = entityId(item);
    const record = typeof item === 'string' ? { entity } : item;
    const domain = entity?.split('.')[0];
    const save = (edits, structural, focus = 'device-role') => {
      const latest = [...toolbar[entryIndex].sections[sectionIndex].entities];
      const current = typeof latest[index] === 'string' ? { entity } : latest[index];
      latest[index] = patch(current, edits);
      changeSection({ entities: latest }, structural, focus);
    };
    const roles = [...TOOLBAR_ROLES].filter(role => {
      if (role === 'graph') return domain === 'sensor';
      if (role === 'light_tile') return isToolbarLightTile(toolbar[entryIndex].kind, section.kind, { entity, role });
      return !TOOLBAR_ROLE_DOMAINS.has(role) || TOOLBAR_ROLE_DOMAINS.get(role) === domain;
    });
    const role = select([['', words.automatic], ...optionNames(roles)], record.role ?? '');
    role.dataset.toolbarFocus = 'device-role';
    role.addEventListener('change', () => save({
      role: role.value || undefined,
      ...(role.value && role.value !== 'status' && { readout: undefined, weather_status: undefined }),
      ...(role.value && role.value !== 'forecast' && { hourly_forecast: undefined, clock_weather_card: undefined }),
      ...(role.value && role.value !== 'sun' && { horizon_card: undefined }),
      ...(role.value !== 'device' && { vacuum_summary: undefined }),
      ...(role.value !== 'graph' && { graph_hours: undefined, compact_history_graph: undefined, graph_room_id: undefined,
        vacuum_panel_id: undefined, series_color: undefined }),
      ...(role.value !== 'action' && { command: undefined, action_appearance: undefined,
        ...(toolbar[entryIndex].sections[sectionIndex].entities[index]?.confirmation === false && { confirmation: undefined }) }),
    }, true));
    const fields = [
      editHeading(words.editDevice, 'entity', 'h4'),
      field(words.deviceRole, role),
      textField(words.deviceLabel, record.name, value => {
        save({ name: value || undefined });
        renameItem('entity', index, value || available.get(entity)?.name || entity);
      }, { placeholder: available.get(entity)?.name || entity }).field,
      iconField(record.icon, value => save({ icon: value }), { fallback: available.get(entity)?.icon }),
    ];
    const kind = toolbar[entryIndex].kind;
    if (supportsHourlyWeatherForecast(kind, section, record)) {
      const hourly = node('input', { type: 'checkbox', checked: record.hourly_forecast === true });
      hourly.addEventListener('change', () => save({ hourly_forecast: hourly.checked || undefined }));
      fields.push(node('label', { className: 'check' }, [hourly, words.hourlyForecast]));
      const clock = node('input', { type: 'checkbox', checked: record.clock_weather_card === true });
      clock.addEventListener('change', () => save({ clock_weather_card: clock.checked || undefined }));
      fields.push(node('label', { className: 'check' }, [clock, words.clockWeatherCard]));
    }
    if (supportsHorizonCard(kind, section, record)) {
      const horizon = node('input', { type: 'checkbox', checked: record.horizon_card === true });
      horizon.addEventListener('change', () => save({ horizon_card: horizon.checked || undefined }));
      fields.push(node('label', { className: 'check' }, [horizon, words.horizonCard]));
    }
    if (supportsWeatherStatus(kind, section, record)) {
      const meaning = select([['', words.automatic], ['rain', words.weatherRain], ['warning', words.weatherWarning]],
        normalizeWeatherStatus(kind, section, record) ?? '');
      meaning.addEventListener('change', () => save({ weather_status: meaning.value || undefined }));
      fields.push(field(words.weatherStatus, meaning));
    }
    if (supportsToolbarVacuumSummary(kind, section, record)) {
      let sources = normalizeRoomVacuumSummary(record.vacuum_summary);
      const readings = Object.entries(ROOM_VACUUM_SUMMARY_DOMAINS).map(([key, domain]) => {
        const selected = sources?.[key];
        const choices = candidates.filter(item => item.entity.startsWith(domain + '.'))
          .map(item => [item.entity, item.name && item.name !== item.entity ? item.name + ' · ' + item.entity : item.entity]);
        const missing = selected && !available.has(selected);
        if (missing) choices.push([selected, selected + ' · ' + words.unavailable]);
        const input = select([['', words.vacuumNoReading], ...choices], selected ?? '');
        if (missing) input.selectedOptions[0].disabled = true;
        input.addEventListener('change', () => {
          sources = normalizeRoomVacuumSummary({ ...sources, [key]: input.value });
          save({ vacuum_summary: sources });
        });
        return field(words.vacuumReadings[key], input);
      });
      fields.push(node('details', { open: !!sources }, [
        node('summary', { textContent: words.vacuumSummary }), ...readings,
      ]));
    }
    if (isToolbarReadouts(kind, section) && isToolbarReadoutEntity(kind, record)) {
      let settings = normalizeToolbarReadout(kind, section, record) ?? {};
      const updateReadout = edits => {
        const readout = normalizeToolbarReadout(kind, section, { ...record, readout: patch(settings, edits) });
        settings = readout ?? {};
        save({ readout });
      };
      if (kind === 'security' || domain === 'binary_sensor') {
        const captions = { on: words.readoutOn, off: words.readoutOff, safe: words.readoutSafe, ok: words.readoutOk };
        for (const state of securityReadoutLabelStates(record)) {
          fields.push(textField(captions[state], settings.state_labels?.[state], value => {
            updateReadout({ state_labels: patch(settings.state_labels ?? {}, { [state]: value || undefined }) });
          }, { maxLength: 48 }).field);
        }
      } else {
        const labels = node('textarea', { rows: 3, dir: 'auto',
          value: Object.entries(settings.state_labels ?? {}).map(([state, label]) =>
            state + (state.includes(' = ') ? '\t' : ' = ') + label).join('\n') });
        const hint = node('small', { id: 'bayit-readout-labels-' + ++fieldId, textContent: words.readoutLabelsHint });
        labels.setAttribute('aria-describedby', hint.id);
        const error = node('span', { hidden: true, className: 'toolbar-editor-error', textContent: words.readoutLabelsError });
        error.setAttribute('role', 'status');
        labels.addEventListener('change', () => {
          const pairs = labels.value.trim().split('\n').map(line => line.trim()).filter(Boolean).map(line => {
            const delimiter = line.includes('\t') ? '\t' : ' = ';
            const position = line.indexOf(delimiter);
            return position < 0 ? ['', ''] : [line.slice(0, position).trim(), line.slice(position + delimiter.length).trim()];
          });
          const state_labels = Object.fromEntries(pairs);
          const savedLabels = normalizeToolbarReadout(kind, section, { ...record, readout: { state_labels } })?.state_labels;
          error.hidden = pairs.length === Object.keys(savedLabels ?? {}).length;
          labels.setAttribute('aria-invalid', String(!error.hidden));
          if (error.hidden) updateReadout({ state_labels });
        });
        const labelField = field(words.readoutLabels, labels);
        labelField.append(hint, error);
        fields.push(labelField);
      }
      if (kind === 'security' && domain === 'binary_sensor') {
        const danger = node('input', { type: 'checkbox', checked: settings.danger_on === true });
        danger.addEventListener('change', () => updateReadout({ danger_on: danger.checked || undefined }));
        fields.push(node('label', { className: 'check' }, [danger, words.readoutDanger]));
      }
      if (domain === 'sensor') {
        fields.push(textField(words.readoutUnit, settings.unit,
          value => updateReadout({ unit: value || undefined }), { maxLength: 12 }).field);
        if (kind === 'vacuum') {
          const precision = node('input', { type: 'number', min: '0', max: '3', step: '1',
            value: settings.precision === undefined ? '' : String(settings.precision) });
          precision.addEventListener('change', () => {
            if (precision.validity.valid) updateReadout({ precision: precision.value === '' ? undefined : precision.valueAsNumber });
          });
          fields.push(field(words.readoutPrecision, precision));
        }
      }
    }
    const comparison = sensorComparisonOptions(kind, section);
    const compactGraph = supportsToolbarCompactHistory(kind, section, record);
    if (record.role === 'graph' && domain === 'sensor' && (comparison || kind === 'sensors' && compactGraph)) {
      fields.push(textField(words.seriesColor, record.series_color, value => save({ series_color: value || undefined }),
        { dir:'ltr', maxLength:7, placeholder:'#80BFFF', pattern:/^#[0-9a-f]{6}$/i,
          error:words.calendarInvalidAccent }).field);
    }
    if (record.role === 'graph' && !(domain === 'sensor' && comparison)) {
      const hours = node('input', { type: 'number', min: '1', max: '336', step: '1',
        value: record.graph_hours === undefined ? '' : String(record.graph_hours), placeholder: '24' });
      hours.addEventListener('change', () => {
        if (hours.validity.valid) save({ graph_hours: hours.value === '' ? undefined : hours.valueAsNumber });
      });
      fields.push(field(words.graphHours, hours));
      if (compactGraph) {
        const compactHistory = node('input', { type:'checkbox', checked:record.compact_history_graph === true });
        compactHistory.addEventListener('change', () => save({ compact_history_graph: compactHistory.checked || undefined }));
        fields.push(node('label', { className:'check' }, [compactHistory, words.compactHistory]));
      }
      if (domain === 'sensor' && toolbar[entryIndex].kind === 'sensors' && section.kind !== 'series') {
        const vacuumPanels = roomPanelOptions({ ...config, toolbar }, hass).filter(panel => panel.kind === 'vacuum');
        const rooms = discoverRooms(config, hass, locale);
        const links = new Map([
          ...rooms.map(room => ['room:' + room.id, words.graphRoom + ' · ' + room.name]),
          ...vacuumPanels.map(panel => ['vacuum:' + panel.id, panel.label || (vacuumPanels.length === 1 ? words.vacuum : panel.id)]),
        ]);
        const roomLink = record.graph_room_id ? 'room:' + record.graph_room_id : '';
        const vacuumLink = record.vacuum_panel_id ? 'vacuum:' + record.vacuum_panel_id : '';
        const chosen = [roomLink, vacuumLink].find(id => links.has(id)) || roomLink || vacuumLink;
        if (links.size || chosen) {
          const stale = chosen && !links.has(chosen);
          if (stale) links.set(chosen, words.graphLinkUnavailable);
          const destination = select([['', words.graphDetails], ...links], chosen);
          if (stale) destination.selectedOptions[0].disabled = true;
          destination.addEventListener('change', () => {
            const [kind, id] = destination.value.split(':');
            save({ graph_room_id: kind === 'room' ? id : undefined, vacuum_panel_id: kind === 'vacuum' ? id : undefined });
          });
          fields.push(field(words.graphDestination, destination));
        }
      }
    }
    if (domain === 'calendar' && toolbar[entryIndex].kind === 'calendar' &&
        toolbar[entryIndex].calendar_agenda?.enabled === true) {
      fields.push(textField(words.calendarAccent, record.accent_color, value => save({ accent_color: value || undefined }),
        { dir:'ltr', maxLength:7, placeholder:'#80BFFF', pattern:/^#[0-9a-f]{6}$/i,
          error:words.calendarInvalidAccent }).field);
    }
    const allowToggle = toolbar[entryIndex].kind === 'automations' && section.kind === 'actions';
    if (record.role === 'action' && domain === 'script') {
      const setCommand = (command, focus) => save({
        command,
        ...(command !== 'run_script' && { action_appearance: undefined }),
        ...(!command && toolbar[entryIndex].sections[sectionIndex].entities[index]?.confirmation === false
          && { confirmation: undefined }),
      }, true, focus);
      if (allowToggle) {
        const input = select([['', words.automatic], ['run_script', words.scriptStartOnly], ['toggle_script', words.scriptToggle]],
          record.command || '');
        input.dataset.toolbarFocus = 'script-command';
        input.addEventListener('change', () => setCommand(input.value || undefined, 'script-command'));
        fields.push(field(words.scriptButton, input));
      } else {
        const run = node('input', { type: 'checkbox', checked: record.command === 'run_script' });
        run.dataset.toolbarFocus = 'run-script';
        run.addEventListener('change', () => setCommand(run.checked ? 'run_script' : undefined, 'run-script'));
        fields.push(node('label', { className: 'check' }, [run, words.runScript]));
      }
    }
    const effectiveRole = record.role ?? (section.kind === 'actions' ? 'action' : undefined);
    if (['action', 'lock', 'cover', 'device', 'light_tile', 'now_playing'].includes(effectiveRole)
        || ['locks', 'covers', 'devices'].includes(section.kind) && !['status', 'graph'].includes(effectiveRole)) {
      const allowProgram = isVacuumProgramAction(toolbar[entryIndex].kind, section.kind, { ...record, command: 'vacuum_program' });
      const immediate = allowProgram && record.command === 'vacuum_program';
      const current = record.confirmation === true ? 'ask' : typeof record.confirmation === 'string' ? 'custom'
        : immediate || !allowProgram && record.confirmation === false ? 'skip' : '';
      const canSkip = allowProgram || record.command === 'run_script' || (allowToggle && record.command === 'toggle_script');
      const confirmation = select([['', words.automatic], ['ask', words.ask],
        ...(canSkip ? [['skip', words.skip]] : []), ['custom', words.askCustom]], current);
      const securityAction = supportsSecurityDangerAction(toolbar[entryIndex].kind, section.kind,
        { ...record, confirmation: true });
      const guarded = securityAction && supportsSecurityDangerAction(toolbar[entryIndex].kind, section.kind, record);
      const danger = securityAction && node('input', {
        type: 'checkbox', checked: record.action_appearance === 'danger' && guarded,
      });
      const dangerField = danger && node('label', { className: 'check', hidden: !guarded }, [danger, words.dangerAction]);
      if (danger) danger.addEventListener('change', () => save({ action_appearance: danger.checked ? 'danger' : undefined }));
      const saveConfirmation = value => {
        const explicit = value === true || typeof value === 'string';
        if (danger) {
          dangerField.hidden = !explicit;
          if (!explicit) danger.checked = false;
        }
        save({ confirmation: value, ...(!explicit && { action_appearance: undefined }) });
      };
      const message = textField(words.confirmationText,
        typeof record.confirmation === 'string' ? record.confirmation : '',
        value => saveConfirmation(value || true), { maxLength: 200 });
      message.field.hidden = current !== 'custom';
      confirmation.addEventListener('change', () => {
        message.field.hidden = confirmation.value !== 'custom';
        if (confirmation.value === 'custom') {
          saveConfirmation(message.input.value.trim() || true);
          const caption = message.field.firstElementChild;
          caption.tabIndex = -1;
          caption.focus({ preventScroll: true });
          caption.scrollIntoView({ block: 'nearest', inline: 'nearest' });
        } else if (allowProgram && confirmation.value !== 'ask') {
          save({ command: confirmation.value === 'skip' ? 'vacuum_program' : undefined, confirmation: undefined });
        } else saveConfirmation(({ ask: true, skip: false })[confirmation.value]);
      });
      fields.push(field(words.confirmation, confirmation), message.field);
      if (dangerField) fields.push(dangerField);
    }
    return node('div', { className: 'toolbar-editor-detail' }, fields);
  }

  function overviewFilters(active, discovery) {
    const fields = [];
    const sources = [['manual', words.deviceList]];
    if (active.kind === 'status') sources.push(['light', words.overviewDiscover], ['climate', words.overviewDiscoverClimate]);
    sources.push(['cover', words.overviewDiscoverCovers]);
    const source = select(sources, discovery?.domain ?? 'manual');
    source.dataset.toolbarFocus = 'overview-source';
    source.addEventListener('change', () => changeSection({
      discover: source.value === 'manual' ? undefined : { domain: source.value },
    }, true, 'overview-source'));
    fields.push(field(words.overviewSource, source));
    if (discovery) {
      const save = edits => {
        const current = normalizeOverviewDiscovery(toolbar[entryIndex].sections[sectionIndex].discover);
        const next = normalizeOverviewDiscovery({ ...current, ...edits });
        if (next) changeSection({ discover: next });
      };
      const domainIds = candidates.filter(item => item.entity.startsWith(discovery.domain + '.')).map(item => item.entity);
      const entityList = (key, label) => {
        const chosen = new Set(discovery[key]);
        const choices = [...new Set([...domainIds, ...chosen])];
        const options = choices.map(id => {
          const name = available.get(id)?.name;
          return node('option', { value: id, textContent: name && name !== id ? name + ' · ' + id : id, selected: chosen.has(id) });
        });
        const select = node('select', { multiple: true, size: Math.min(5, Math.max(2, choices.length)) }, options);
        select.addEventListener('change', () => save({ [key]: [...select.selectedOptions].map(option => option.value) }));
        return field(label, select);
      };
      const idFragments = (key, label, placeholder) => textField(label, discovery[key].join(', '), value => {
        save({ [key]: value ? value.split(',').map(fragment => fragment.trim().toLowerCase()) : [] });
      }, { pattern: /^[a-z0-9_]{1,64}(?:\s*,\s*[a-z0-9_]{1,64}){0,15}$/i, maxLength: 1054,
        dir: 'ltr', error: words.overviewInvalidIds, placeholder }).field;
      if (discovery.domain === 'climate') {
        fields.push(entityList('include_entities', words.overviewIncludeClimate),
          idFragments('include_id_prefixes', words.overviewClimatePrefixes, 'ac_, thermostat_'));
      }
      const excludeLabel = discovery.domain === 'climate' ? words.overviewExcludedClimate
        : discovery.domain === 'cover' ? words.overviewExcludedCovers : words.overviewExcluded;
      fields.push(entityList('exclude_entities', excludeLabel), idFragments('exclude_id_contains', words.overviewExcludedIds, 'helper, test'));
    } else {
      const activeOnly = node('input', { type: 'checkbox', checked: active.filter === 'active' });
      activeOnly.dataset.toolbarFocus = 'overview-active';
      activeOnly.addEventListener('change', () => changeSection({ filter: activeOnly.checked ? 'active' : undefined }, true, 'overview-active'));
      fields.push(node('label', { className: 'check' }, [activeOnly, words.overviewActiveOnly]));
    }
    if (discovery?.domain === 'cover' || !discovery && active.filter === 'active' &&
        (active.kind === 'covers' || active.entities.some(item => entityId(item)?.startsWith('cover.')))) {
      const closing = node('input', { type: 'checkbox', checked: active.include_closing === true });
      closing.addEventListener('change', () => changeSection({ include_closing: closing.checked ? true : undefined }));
      fields.push(node('label', { className: 'check' }, [closing, words.overviewClosing]));
    }
    if (supportsOverviewLightsOff('overview', active)) {
      const turnOff = node('input', { type: 'checkbox', checked: active.turn_off_active_lights === true });
      turnOff.addEventListener('change', () => changeSection({ turn_off_active_lights: turnOff.checked ? true : undefined }));
      fields.push(node('label', { className: 'check' }, [turnOff, words.overviewLightsOff]));
    }
    return fields;
  }

  function sectionsEditor() {
    const getSections = () => toolbar[entryIndex].sections;
    const sections = getSections();
    const listView = list(sections, sectionName, words.sectionList, 'section', index => {
      sectionIndex = index;
      editedEntity = undefined;
      render('section-details');
    }, (from, to) => {
      const currentSections = getSections();
      const current = currentSections[sectionIndex];
      const order = move(currentSections, from, to);
      sectionIndex = order.indexOf(current);
      changeEntry({ sections: order }, true, 'section-' + (to < from ? 'up' : 'down') + '-' + to);
    }, index => {
      const currentSections = getSections();
      const current = currentSections[sectionIndex];
      const remainder = currentSections.filter((_, position) => position !== index);
      sectionIndex = Math.max(0, remainder.indexOf(current));
      if (index === currentSections.indexOf(current)) editedEntity = undefined;
      changeEntry({ sections: remainder }, true, words.addSection);
    });
    const add = addPicker(words.sectionType, optionNames(TOOLBAR_SECTION_KINDS), words.addSection, kind => {
      const currentSections = getSections();
      sectionIndex = currentSections.length;
      editedEntity = undefined;
      changeEntry({ sections: [...currentSections, { id: nextId('section-', currentSections), kind, entities: [] }] },
        true, 'section-details');
    });
    const output = [listView, add];
    const active = sections[sectionIndex];
    if (!active) return output;
    const display = select(optionNames(TOOLBAR_SECTION_KINDS), active.kind);
    display.dataset.toolbarFocus = 'section-display';
    display.addEventListener('change', () => changeSection({ kind: display.value }, true, 'section-display'));
    const heading = node('input', { type: 'checkbox', checked: active.title !== '' });
    heading.addEventListener('change', () => changeSection({ title: heading.checked ? undefined : '' }, true, 'show-heading'));
    heading.dataset.toolbarFocus = 'show-heading';
    const title = textField(words.sectionName, active.title, value => {
      changeSection({ title: value || undefined });
      renameItem('section', sectionIndex, value || words[active.kind]);
    }, { placeholder: words[active.kind] });
    title.field.hidden = !heading.checked;
    const fields = [editHeading(words.editSection, 'section'), field(words.sectionDisplay, display),
      node('label', { className: 'check' }, [heading, words.showHeading]), title.field];
    const kind = toolbar[entryIndex].kind;
    if (supportsCompactAutomationActions(kind, active)) {
      const compact = node('input', { type:'checkbox', checked:isCompactAutomationActions(kind, active) });
      compact.dataset.toolbarFocus = 'compact-actions';
      compact.addEventListener('change', () =>
        changeSection({ layout:compact.checked ? 'compact-actions' : undefined }, true, 'compact-actions'));
      fields.push(node('label', { className:'check' }, [compact, words.compactAutomationActions]));
    }
    if (supportsCompactToolbarStatus(kind, active)) {
      const compact = node('input', { type: 'checkbox', checked: isCompactToolbarStatus(kind, active) });
      compact.dataset.toolbarFocus = 'compact-status';
      const refresh = (kind === 'overview' || kind === 'devices') && active.kind === 'status';
      compact.addEventListener('change', () =>
        changeSection({ layout: compact.checked ? 'compact' : undefined }, refresh, 'compact-status'));
      const title = active.kind === 'people' ? words.compactPeople : kind === 'security' ? words.compactSecurityLocks : words.compactStatus;
      fields.push(node('label', { className:'check' }, [compact, title]));
    }
    if (supportsOverviewActivityList(kind, active)) {
      const list = node('input', { type:'checkbox', checked:active.layout === 'activity-list' });
      list.dataset.toolbarFocus = 'overview-activity-list';
      list.addEventListener('change', () =>
        changeSection({ layout:list.checked ? 'activity-list' : undefined }, true, 'overview-activity-list'));
      fields.push(node('label', { className:'check' }, [list, words.overviewActivityList]));
    }
    if (supportsStackedToolbarLocks(kind, active)) {
      const stacked = node('input', { type:'checkbox', checked:active.stacked_lock_actions === true });
      stacked.addEventListener('change', () => changeSection({ stacked_lock_actions:stacked.checked ? true : undefined }));
      fields.push(node('label', { className:'check' }, [stacked, words.stackedLocks]));
    }
    if (supportsToolbarReadouts(kind, active)) {
      const readouts = node('input', { type: 'checkbox', checked: isToolbarReadouts(kind, active) });
      readouts.dataset.toolbarFocus = 'security-readouts';
      readouts.addEventListener('change', () =>
        changeSection({ layout: readouts.checked ? 'readouts' : undefined }, true, 'security-readouts'));
      fields.push(node('label', { className: 'check' }, [readouts, words.compactReadouts]));
    }
    if (supportsWeatherReadingsList(kind, active)) {
      const readings = node('input', { type: 'checkbox', checked: isWeatherReadingsList(kind, active) });
      readings.dataset.toolbarFocus = 'weather-readings-list';
      readings.addEventListener('change', () =>
        changeSection({ layout: readings.checked ? 'readings-list' : undefined }, true, 'weather-readings-list'));
      fields.push(node('label', { className: 'check' }, [readings, words.weatherReadingsList]));
    }
    if (supportsReadingCards(kind, active)) {
      const focus = kind + '-reading-cards';
      const cards = node('input', { type: 'checkbox', checked: isReadingCards(kind, active) });
      cards.dataset.toolbarFocus = focus;
      cards.addEventListener('change', () => changeSection({ layout: cards.checked ? 'reading-cards' : undefined }, true, focus));
      fields.push(node('label', { className: 'check' }, [cards, kind === 'energy' ? words.energyReadingCards : words.readingChartCards]));
    }
    if (supportsSensorComparison(kind, active)) {
      const options = sensorComparisonOptions(kind, active);
      const toggle = node('input', { type:'checkbox', checked:!!options });
      toggle.dataset.toolbarFocus = 'comparison-chart';
      toggle.addEventListener('change', () => changeSection({
        comparison: toggle.checked ? sensorComparisonOptions(kind, { ...active, comparison:{enabled:true} }) : undefined,
      }, true, 'comparison-chart'));
      fields.push(node('label', { className:'check' }, [toggle, words.sensorComparison]));
      if (options) {
        const saveComparison = updates => changeSection({
          comparison: patch(getSections()[sectionIndex].comparison, updates),
        });
        const compact = node('input', { type:'checkbox', checked:options.layout === 'compact' });
        compact.addEventListener('change', () => saveComparison({ layout: compact.checked ? 'compact' : undefined }));
        fields.push(node('label', { className:'check' }, [compact, words.comparisonCompact]));
        const hours = node('input', { type:'number', min:'1', max:String(sensorComparisonMaxHours(options.bucket_minutes)),
          step:'1', required:true, value:String(options.hours) });
        hours.addEventListener('change', () => {
          if (hours.validity.valid) saveComparison({ hours: hours.valueAsNumber });
        });
        const choices = SENSOR_COMPARISON_INTERVALS.map(value => [String(value), String(value)]);
        const interval = select(choices, String(options.bucket_minutes));
        interval.addEventListener('change', () => {
          const bucket = Number(interval.value);
          hours.max = String(sensorComparisonMaxHours(bucket));
          const maximum = Number(hours.max);
          const current = getSections()[sectionIndex].comparison.hours;
          const adjusted = Math.min(current, maximum);
          hours.value = String(adjusted);
          saveComparison({ hours: adjusted, bucket_minutes: bucket });
        });
        fields.push(field(words.comparisonHours, hours), field(words.comparisonInterval, interval));
      }
    }
    const { discover } = overviewSectionOptions(kind, active);
    if (kind === 'overview' && ['status', 'covers'].includes(active.kind)) fields.push(...overviewFilters(active, discover));
    if (!discover) {
      fields.push(entityPicker(() => getSections()[sectionIndex].entities,
        (entities, focus) => changeSection({ entities }, true, focus), true));
      const position = active.entities.findIndex(item => entityId(item) === editedEntity);
      if (position !== -1) fields.push(entityDetails(active, position, active.entities[position]));
    }
    output.push(node('div', { className: 'toolbar-editor-detail' }, fields));
    return output;
  }

  function editOrefMap(entry) {
    let settings = normalizeOrefMap({ ...entry.oref_map, enabled: true });
    const enabled = node('input', { type: 'checkbox', checked: entry.oref_map?.enabled === true });
    const options = Object.keys(OREF_MAP_DEFAULTS).map(key => {
      const input = node('input', { type: 'checkbox', checked: settings[key] });
      input.addEventListener('change', () => {
        settings = { ...settings, [key]: input.checked };
        changeEntry({ oref_map: settings });
      });
      return node('label', { className: 'check' }, [input, words[key]]);
    });
    const shape = select(OREF_MAP_ASPECT_RATIOS.map(value => [value, words.orefMapShapes[value]]), settings.aspect_ratio);
    shape.addEventListener('change', () => {
      settings = { ...settings, aspect_ratio: shape.value };
      changeEntry({ oref_map: settings });
    });
    const controls = node('div', { className: 'toolbar-editor-stack', hidden: !enabled.checked },
      [field(words.orefMapShape, shape), ...options]);
    enabled.addEventListener('change', () => {
      controls.hidden = !enabled.checked;
      changeEntry({ oref_map: { ...settings, enabled: enabled.checked } });
    });
    return node('fieldset', { className: 'toolbar-editor-detail' }, [
      node('legend', { textContent: words.orefMapTitle }),
      node('label', { className: 'check' }, [enabled, words.orefMap]),
      node('small', { textContent: words.orefMapHint }),
      controls,
    ]);
  }

  function editVacuumMap(entry) {
    const current = entry.vacuum_map ?? {};
    let settings = {
      enabled: current.enabled === true,
      vacuum: typeof current.vacuum === 'string' ? current.vacuum : '',
      selector: typeof current.selector === 'string' ? current.selector : '',
      ...(typeof current.before_section === 'string' && { before_section: current.before_section }),
      ...(current.compact_controls === true && { compact_controls: true }),
      floors: Array.isArray(current.floors) ? current.floors.filter(floor => typeof floor?.option === 'string')
        .map(floor => ({ option: floor.option, image: floor.image, name: floor.name })) : [],
    };
    const enabled = node('input', { type: 'checkbox', checked: settings.enabled });
    enabled.dataset.toolbarFocus = 'vacuum-map-enabled';
    const save = (edits, focus) => {
      settings = { ...settings, ...edits };
      changeEntry({ vacuum_map: settings }, Boolean(focus), focus);
    };
    enabled.addEventListener('change', () => save({ enabled: enabled.checked }, 'vacuum-map-enabled'));
    const output = [
      node('legend', { textContent: words.vacuumMapTitle }),
      node('label', { className: 'check' }, [enabled, words.vacuumMap]),
      node('small', { textContent: words.vacuumMapHint }),
    ];
    if (!settings.enabled) return node('fieldset', { className: 'toolbar-editor-detail' }, output);

    const compact = node('input', { type: 'checkbox', checked: settings.compact_controls === true });
    compact.addEventListener('change', () => save({ compact_controls: compact.checked || undefined }));
    output.push(node('label', { className: 'check' }, [compact, words.vacuumMapCompact]));
    const mapPositions = (entry.sections ?? []).map(section => [section.id, sectionName(section)]);
    if (settings.before_section && !mapPositions.some(([id]) => id === settings.before_section)) {
      mapPositions.push([settings.before_section, settings.before_section + ' · ' + words.unavailable]);
    }
    if (mapPositions.length) {
      const placement = select([['', words.vacuumMapEnd], ...mapPositions], settings.before_section ?? '');
      placement.addEventListener('change', () => save({ before_section: placement.value || undefined }));
      output.push(field(words.vacuumMapPosition, placement));
    }

    const entityChoices = domains => candidates.filter(item => domains.includes(item.entity.split('.')[0]))
      .map(item => [item.entity, item.name || item.entity]);
    function pick(label, key, value, options, change) {
      const list = [['', words.choose], ...options];
      if (value && !list.some(([id]) => id === value)) list.push([value, value + ' · ' + words.unavailable]);
      const input = select(list, value || '');
      input.dataset.toolbarFocus = key;
      input.addEventListener('change', () => change(input.value));
      return field(label, input);
    }
    output.push(pick(words.vacuumDevice, 'vacuum-map-device', settings.vacuum, entityChoices(['vacuum']), value => {
      const keep = sameVacuumDevice(value, settings.selector, hass.entities);
      save({ vacuum: value, ...(!keep && { selector: '', floors: [] }) }, 'vacuum-map-device');
    }));
    const selectors = entityChoices(['select']).filter(([id]) => sameVacuumDevice(settings.vacuum, id, hass.entities));
    output.push(pick(words.vacuumSelector, 'vacuum-map-selector', settings.selector, selectors, value =>
      save({ selector: value, floors: [] }, 'vacuum-map-selector')));

    const imageChoices = entityChoices(['image', 'camera']);
    const options = hass.states?.[settings.selector]?.attributes?.options;
    const mapOptions = Array.isArray(options) ? [...new Set(options.filter(option => typeof option === 'string' && option.trim()))] : [];
    for (const [index, floor] of settings.floors.entries()) {
      const editFloor = (edits, focus) => save({
        floors: settings.floors.map((item, position) => position === index ? { ...item, ...edits } : item),
      }, focus);
      const focusKey = 'vacuum-map-image-' + index;
      const images = imageChoices.filter(([id]) => id === floor.image || !settings.floors.some(item => item.image === id));
      const remove = button(words.removeFloor, () => save({
        floors: settings.floors.filter((_, position) => index !== position),
      }, words.addFloor));
      output.push(node('fieldset', { className: 'toolbar-editor-detail' }, [
        node('legend', { textContent: floor.option }),
        pick(words.floorImage, focusKey, floor.image, images, image => editFloor({ image }, focusKey)),
        textField(words.floorName, floor.name, name => editFloor({ name }), { placeholder: floor.option }).field,
        remove,
      ]));
    }
    const availableOptions = mapOptions.filter(option => !settings.floors.some(floor => floor.option === option));
    if (availableOptions.length) output.push(addPicker(words.floorOption, availableOptions.map(option => [option, option]),
      words.addFloor, option => save({ floors: [...settings.floors, { option, image: '' }] },
        'vacuum-map-image-' + settings.floors.length)));
    return node('fieldset', { className: 'toolbar-editor-detail' }, output);
  }

  function editMediaStage(entry) {
    const settings = normalizeMediaStage(entry.media_stage) ?? {};
    const players = candidates.filter(item => item.entity.startsWith('media_player.'))
      .map(item => [item.entity, item.name || item.entity]);
    const current = settings.source_entity;
    if (current && !players.some(([entity]) => entity === current)) players.push([current, current + ' · ' + words.unavailable]);
    const source = select([['', words.choose], ...players], current || '');
    source.dataset.toolbarFocus = 'media-stage-source';
    const save = (edits, structural = false) => changeEntry({
      media_stage: normalizeMediaStage({ ...settings, ...edits }),
    }, structural, source.dataset.toolbarFocus);
    source.addEventListener('change', () => save({ source_entity: source.value }, true));
    const fields = [node('legend', { textContent: words.mediaStage }), field(words.mediaStageSource, source)];
    if (current) fields.push(iconField(settings.fallback_icon, value => save({ fallback_icon: value }),
      { label: words.mediaStageIcon, fallback: 'mdi:music-note' }));
    return node('fieldset', { className: 'toolbar-editor-detail' }, fields);
  }

  function editMediaRemote(entry) {
    const settings = normalizeMediaRemote(entry.media_remote) ?? {};
    const players = candidates.filter(item => item.entity.startsWith('media_player.'))
      .map(item => [item.entity, item.name || item.entity]);
    const save = (edits, focus) => changeEntry({ media_remote: normalizeMediaRemote({ ...settings, ...edits }) }, true, focus);
    const fields = [
      ['transport_entity', words.mediaTransport], ['volume_entity', words.mediaVolume], ['power_entity', words.mediaPower],
    ].map(([key, title]) => {
      const choices = [['', words.choose], ...players];
      const current = settings[key];
      if (current && !players.some(([entity]) => entity === current)) choices.push([current, current + ' · ' + words.unavailable]);
      const input = select(choices, current || '');
      input.dataset.toolbarFocus = 'media-remote-' + key;
      input.addEventListener('change', () => save({ [key]: input.value }, input.dataset.toolbarFocus));
      return field(title, input);
    });
    const standby = node('input', { type: 'checkbox', checked: settings.allow_standby === true, disabled: !settings.transport_entity && !settings.volume_entity });
    standby.dataset.toolbarFocus = 'media-remote-standby';
    standby.addEventListener('change', () => save({ allow_standby: standby.checked }, standby.dataset.toolbarFocus));
    return node('fieldset', { className: 'toolbar-editor-detail' }, [
      node('legend', { textContent: words.mediaRemote }), ...fields,
      node('label', { className: 'check' }, [standby, words.mediaStandby]),
    ]);
  }

  function editCalendarAgenda(entry) {
    const settings = normalizeCalendarAgenda(entry.calendar_agenda);
    const enabled = node('input', { type:'checkbox', checked: !!settings });
    enabled.dataset.toolbarFocus = 'enable-agenda';
    enabled.addEventListener('change', () => {
      changeEntry({ calendar_agenda: enabled.checked ? { enabled:true } : undefined,
        ...(enabled.checked && !Array.isArray(entry.sections) && !Array.isArray(entry.entities) && { entities: [] }),
      }, true, 'enable-agenda');
    });
    const controls = [node('label', { className:'check' }, [enabled, words.calendarAgenda])];
    if (settings) {
      controls.push(node('small', { textContent: words.calendarAgendaHint }));
      const updateAgenda = edits => changeEntry({ calendar_agenda: patch(toolbar[entryIndex].calendar_agenda, edits) });
      const showMonth = node('input', { type:'checkbox', checked: settings.show_month === true });
      showMonth.addEventListener('change', () => updateAgenda({ show_month: showMonth.checked || undefined }));
      controls.push(node('label', { className:'check' }, [showMonth, words.calendarMonth]));
      const eventDetails = node('input', { type:'checkbox', checked: settings.event_details === true });
      eventDetails.addEventListener('change', () => updateAgenda({ event_details: eventDetails.checked || undefined }));
      controls.push(node('label', { className:'check' }, [eventDetails, words.calendarEventDetails]));
      const weather = candidates.filter(item => item.entity.startsWith('weather.') && supportsDailyForecast(hass.states?.[item.entity]))
        .map(item => [item.entity, item.name || item.entity]);
      if (settings.weather_entity && !weather.some(([id]) => id === settings.weather_entity)) {
        weather.push([settings.weather_entity, words.unavailable + ' · ' + settings.weather_entity]);
      }
      const forecast = select([['', words.calendarNoWeather], ...weather], settings.weather_entity ?? '');
      forecast.addEventListener('change', () => updateAgenda({ weather_entity: forecast.value || undefined }));
      controls.push(field(words.calendarWeather, forecast));
    }
    return node('div', { className:'toolbar-editor-stack' }, controls);
  }

  function entryDetails(entry) {
    const fields = [
      ...(target ? [] : [editHeading(words.editButton, 'button')]),
      textField(words.label, entry.label, value => {
        changeEntry({ label: value || undefined });
        renameItem('button', entryIndex, value || words[entry.kind]);
      }, { placeholder: words[entry.kind] }).field];
    const presenceOnToolbar = entry.kind === 'presence' && entry.placement !== 'settings';
    const dynamic = presenceOnToolbar && hasDynamicPresenceIcon(entry);
    if (presenceOnToolbar) {
      const toggle = node('input', { type: 'checkbox', checked: dynamic });
      toggle.dataset.toolbarFocus = 'presence-icon';
      toggle.addEventListener('change', () => changeEntry({ presence_dynamic_icon: toggle.checked }, true, 'presence-icon'));
      fields.push(field(words.dynamicPresenceIcon, toggle));
    }
    const defaultPanelIcon = supportsToolbarPanelIcon(entry.kind)
      ? entry.kind === 'energy' ? 'mdi:meter-electric-outline' : 'mdi:view-dashboard-outline'
      : undefined;
    const panelIcon = defaultPanelIcon && iconPicker(entry.panel_icon, value => changeEntry({ panel_icon: value }), {
      label: words.panelIcon, fallback: normalizeRoomIcon(entry.icon) ?? defaultPanelIcon,
    });
    if (!dynamic) fields.push(iconField(entry.icon, value => {
      changeEntry({ icon: value });
      panelIcon?.setFallback(value ?? defaultPanelIcon);
    }, { fallback: defaultPanelIcon }));
    if (!automatic && entry.kind !== 'settings') {
      const places = [['toolbar', words.toolbarPlace], ['settings', words.settingsPlace]];
      if (toolbarPlacement(entry.kind, 'linked')) places.push(['linked', words.linkedPlace]);
      const placement = select(places, toolbarPlacement(entry.kind, entry.placement) ?? 'toolbar');
      placement.dataset.toolbarFocus = 'placement';
      placement.addEventListener('change', () => changeEntry({ placement: toolbarPlacement(entry.kind, placement.value) },
        entry.kind === 'presence' || entry.kind === 'devices', 'placement'));
      fields.push(field(words.placement, placement));
    }
    if (entry.kind === 'devices' && entry.placement === 'settings') {
      const roomPosition = node('input', { type: 'checkbox', checked: usesRoomPopupPosition(entry) });
      roomPosition.addEventListener('change', () => changeEntry({ popup_position: roomPosition.checked ? 'room' : undefined }));
      fields.push(node('label', { className: 'check' }, [roomPosition, words.roomPopupPosition]));
    }
    if (panelIcon) fields.push(panelIcon.element);
    if (entry.kind === 'energy') {
      const shortcut = node('input', { type:'checkbox', checked:entry.energy_dashboard_link !== false });
      shortcut.addEventListener('change', () => changeEntry({ energy_dashboard_link: shortcut.checked ? undefined : false }));
      const centered = node('input', { type:'checkbox', checked:entry.popup_position === 'center' });
      centered.addEventListener('change', () => changeEntry({ popup_position: centered.checked ? 'center' : undefined }));
      fields.push(node('label', { className:'check' }, [shortcut, words.energyDashboardLink]),
        node('label', { className:'check' }, [centered, words.energyPopupPosition]));
    }
    if (entry.kind === 'security') fields.push(editOrefMap(entry));
    if (entry.kind === 'vacuum') fields.push(editVacuumMap(entry));
    if (entry.kind === 'media') fields.push(editMediaStage(entry), editMediaRemote(entry));
    if (entry.kind === 'calendar') fields.push(editCalendarAgenda(entry));
    if (entry.kind === 'link') {
      const path = textField(words.localPath, entry.path, value => {
        if (LOCAL_ROUTE.test(value)) changeEntry({ path: value });
      }, { dir: 'ltr', pattern: LOCAL_ROUTE, error: words.invalidPath, placeholder: '/config/areas', maxLength: 200 });
      path.input.required = true;
      fields.push(path.field);
    } else if (!['settings', 'activity'].includes(entry.kind)) {
      const grouped = Array.isArray(entry.sections);
      const mode = select([['automatic', words.automatic], ['entities', words.deviceList], ['sections', words.grouped]], grouped ? 'sections'
        : Array.isArray(entry.entities) ? 'entities' : 'automatic');
      mode.dataset.toolbarFocus = 'panel-mode';
      mode.addEventListener('change', () => {
        const current = toolbar[entryIndex];
        const draft = panelContentsDrafts.get(current.id) ?? {};
        if (Array.isArray(current.sections)) draft.sections = current.sections;
        if (Array.isArray(current.entities)) draft.entities = current.entities;
        panelContentsDrafts.set(current.id, draft);

        const contents = { sections: undefined, entities: undefined };
        if (mode.value === 'sections') {
          contents.sections = draft.sections ?? [{
            id: 'section-1', kind: sectionDefaults[entry.kind] || 'devices', entities: draft.entities ?? [],
          }];
        } else if (mode.value === 'entities') {
          contents.entities = draft.entities ??
            [...new Set((draft.sections ?? []).flatMap(section => section.entities.map(entityId)))];
        }
        sectionIndex = 0;
        editedEntity = undefined;
        changeEntry(contents, true, 'panel-mode');
      });
      fields.push(field(words.panelContents, mode));
      if (grouped) fields.push(...sectionsEditor());
      else if (Array.isArray(entry.entities)) {
        fields.push(entityPicker(() => toolbar[entryIndex].entities,
          (entities, focus) => changeEntry({ entities }, true, focus), false));
      }
    }
    return node('div', { className: 'toolbar-editor-detail' }, fields);
  }

  function render(focusKey) {
    Object.assign(viewState, { entryIndex, sectionIndex, editedEntity });
    if (target) {
      const entry = toolbar?.[entryIndex];
      if (entry) content.replaceChildren(entryDetails(entry));
      else {
        const unavailable = node('p', { textContent: words.panelUnavailable });
        unavailable.setAttribute('role', 'status');
        content.replaceChildren(unavailable);
      }
      restoreFocus(focusKey);
      return;
    }
    const mode = select([['automatic', words.automatic], ['custom', words.custom]],
      toolbar === undefined ? 'automatic' : 'custom');
    mode.dataset.toolbarFocus = 'toolbar-mode';
    mode.addEventListener('change', () => {
      panelContentsDrafts.clear();
      toolbar = mode.value === 'custom' ? automaticEntries(config, hass) : undefined;
      entryIndex = sectionIndex = 0;
      editedEntity = undefined;
      commit(true, 'toolbar-mode');
    });
    const fields = [field(words.layout, mode)];
    if (toolbar !== undefined) {
      const path = textField(words.localPath, '', () => {}, {
        pattern: LOCAL_ROUTE, error: words.invalidPath, dir: 'ltr', placeholder: '/config/areas', maxLength: 200,
      });
      fields.push(toolbar.length ? list(toolbar, entryName, words.buttons, 'button', index => {
        entryIndex = index;
        sectionIndex = 0;
        editedEntity = undefined;
        render('button-details');
      }, (from, to) => {
        const current = toolbar[entryIndex];
        toolbar = move(toolbar, from, to);
        entryIndex = toolbar.indexOf(current);
        commit(true, 'button-' + (to < from ? 'up' : 'down') + '-' + to);
      }, index => {
        const current = toolbar[entryIndex];
        const removingCurrent = current === toolbar[index];
        panelContentsDrafts.delete(toolbar[index].id);
        toolbar = toolbar.filter((_, position) => index !== position);
        entryIndex = Math.max(0, toolbar.indexOf(current));
        if (removingCurrent) {
          sectionIndex = 0;
          editedEntity = undefined;
        }
        commit(true, words.addButton);
      }, item => item.kind !== 'settings' || toolbar.filter(item => item.kind === 'settings').length > 1)
        : node('p', { textContent: words.empty }),
      addPicker(words.buttonType, optionNames(TOOLBAR_KINDS), words.addButton, (kind, route) => {
        entryIndex = toolbar.length;
        sectionIndex = 0;
        editedEntity = undefined;
        const id = createPopupRouteId('toolbar-', new Set(toolbar.map(item => item.id)));
        toolbar.push({ id, kind, ...(route && kind === 'link' && { path: route }) });
        commit(true, 'button-details');
      }, { ...path, when: kind => kind === 'link', value: () => path.input.value.trim(),
        valid: () => LOCAL_ROUTE.test(path.input.value.trim()) }));
      if (toolbar[entryIndex]) fields.push(entryDetails(toolbar[entryIndex]));
    }
    content.replaceChildren(...fields);
    restoreFocus(focusKey);
  }

  function restoreFocus(focusKey) {
    if (!focusKey) return;
    const controls = [...content.querySelectorAll('[data-toolbar-focus]')];
    const focus = controls.find(control => control.dataset.toolbarFocus === focusKey && !control.disabled)
      ?? controls.find(control => control.dataset.toolbarFocus === 'picker-' + focusKey)
      ?? controls.find(control => control.dataset.toolbarFocus === focusKey.replace(/-(up|down)-/, '-edit-'));
    if (!focus) return;
    focus.focus({ preventScroll: true });
    focus.scrollIntoView({ block: focusKey.endsWith('-details') ? 'start' : 'nearest', inline: 'nearest' });
  }

  render();
  return root;
}

const styles = `
  .toolbar-editor-stack, .toolbar-editor-detail { display: grid; gap: 8px; min-width: 0; }
  .toolbar-editor-detail { padding: 8px; border: 1px solid var(--divider-color,#999); border-radius: 9px; }
  .toolbar-editor-detail h3, .toolbar-editor-detail h4 { margin: 0; font-size: .95em; }
  .toolbar-editor .field input, .toolbar-editor .field select { min-width: 0; }
  .toolbar-ordered { margin: 0; padding: 0; list-style: none; }
  .toolbar-ordered > li {
    display: grid; grid-template-columns: minmax(0,1fr) auto; align-items: center; gap: 5px;
    padding-block: 4px; border-block-end: 1px solid var(--divider-color,#999);
  }
  .toolbar-ordered > li:last-child { border-block-end: 0; }
  .toolbar-editor-item-name { min-width: 0; overflow-wrap: anywhere; text-align: start; }
  button.toolbar-editor-item-name[aria-pressed=true] {
    box-shadow: inset 0 0 0 1px var(--primary-color,#0286c2); font-weight: 700;
  }
  .toolbar-editor-move { display: flex; gap: 3px; }
  .toolbar-editor-move > button { inline-size: 44px; min-block-size: 44px; padding: 0; }
  .toolbar-editor button:disabled { opacity: .48; cursor: default; }
  .toolbar-editor-add {
    display: grid; grid-template-columns: minmax(0,1fr) auto; align-items: end; gap: 7px;
  }
  .toolbar-editor-add:has(> div:not([hidden])) { grid-template-columns: minmax(0,1fr); }
  .toolbar-editor-add:has(> div:not([hidden])) > button { justify-self: start; }
  .toolbar-editor-detail :is(h3,h4)[data-toolbar-focus] { scroll-margin-block-start: 6px; }
  .toolbar-editor-error { color: var(--error-color,#ac0028); font-size: .85em; }
  .toolbar-editor [hidden] { display: none !important; }
  @media (max-width: 430px) {
    .toolbar-editor { min-inline-size: 0; }
    .toolbar-editor-stack, .toolbar-editor-detail { gap: 6px; }
    .toolbar-editor-detail { padding: 6px; border-color: var(--setup-divider,var(--divider-color,#999)); }
    .toolbar-editor-detail .toolbar-editor-detail {
      padding-inline: 0;
      border-inline: 0;
      border-block-end: 0;
      border-radius: 0;
    }
    .toolbar-ordered > li { gap: 4px; padding-block: 3px; }
    button.toolbar-editor-item-name { padding-inline: 6px; line-height: 1.25; }
    button.toolbar-editor-item-name[aria-pressed=true] {
      box-shadow: none;
      border-color: var(--setup-control-line,currentColor);
      background-color: color-mix(in srgb, currentColor 9%, transparent);
    }
    .toolbar-editor-move { gap: 2px; }
    .toolbar-editor-add { gap: 5px; grid-template-columns: minmax(0,1fr) fit-content(42%); }
  }
  @media (max-width: 340px) {
    .toolbar-editor-add { grid-template-columns: minmax(0,1fr); }
    .toolbar-editor-add > button { justify-self: start; }
  }
` + iconKeyboardStyles;
