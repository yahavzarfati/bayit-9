import { styles } from './bayit-dashboard-style.js';
import { createShortcutGuide, shortcutGuideStyles } from './shortcut-guide.js';
import { languages } from './bayit-dashboard-i18n.js';
import { commandNotice, noticeText } from './command-notices.js';
import { automaticToolbarKinds, classicRoomTitle, dashboardRoomMemberships, dashboardRoomOptions, DEVICE_ICONS, entityPresentationIcon, generateDashboard, hasDynamicPresenceIcon, isAutomationScriptToggle, isCompactToolbarStatus, isToolbarReadouts, isVacuumProgramAction,
  isCompactAutomationActions, isEnergyReadingCards, isReadingCards, isSecurityDangerAction, isWeatherReadingsList,
  isVisibleEntity, MAX_ROOM_SHORTCUTS, normalizeClimatePresetShortcut, normalizeRoomControlName, normalizeRoomIcon, normalizeShortcutDetailEntities,
  normalizeRoomVacuumSummary, normalizeToolbarReadout, normalizeRoomTemperatureGraphColor, normalizeShortcutDetailRoutes, normalizeUnreportedSwingMode, normalizeWeatherStatus, overviewSectionOptions,
  roomShortcutSettings, selectableRoomEntities, supportsRoomSectionColumns,
  ROOM_PANEL_KINDS, normalizeShortcutPowerEntities, roomShortcutDevices, roomTemperatureUnit, roomVacuumPresentation, roomVacuumSummary, supportsRoomTemperatureSource, supportsRoomApplianceTile, supportsRoomBoilerQuickPower, supportsRoomBoilerScheduleEntry, supportsRoomCompactDevice, shortcutDetailPanels, STRATEGY_NAME, supportsNativeShortcutDetails,
  sensorComparisonOptions, sensorSeriesColor, settingsScreenEntries, stackedToolbarLockOptions, supportsHorizonCard, supportsHourlyWeatherForecast, supportsShortcutWithoutDetails,
  supportsToolbarCompactHistory, supportsToolbarPanelIcon, supportsToolbarVacuumSummary, TOOLBAR_OVERRIDE_KINDS, toolbarOverrideEntry, toolbarPanelHasContents,
  toolbarPlacement, toolbarPopupPosition, usesRoomPopupPosition } from './strategy-model.js';
import { configurationDraftConflicts, isConfigurationOffline, loadConfiguration, recoverConfigurationDraft, saveConfiguration } from './dashboard-configuration.js';
import { setupDraftStore } from './setup-draft-storage.js';
import { renderSetupConflicts } from './setup-conflicts.js';
import { createEntityRegistryLookup, createScriptRegistry } from './entity-registry-lookup.js';
import { createDeviceFinder, finderTitle, getFinderFavorites, isFinderFavorite, toggleFinderFavorite,
  watchFinderFavorites } from './device-finder.js';
import { createFavoriteButton, createHomeNavigation, createRoomFavorites, homeNavigationTitle, navigationStyles } from './home-navigation.js';
import { createHomeDiscoveryReview, hasReviewedHomeDiscovery, homeDiscoveryEntryLabel, homeDiscoverySummary,
  homeDiscoveryTitle, markHomeDiscoveryReviewed } from './home-discovery.js';
import { addRoomDevice, addRoomDevices, bindHomeReorder, currentRoomShortcuts, editRoomAppearance, editRoomDeviceAppearance, editRoomDisplay,
  editRoomDeviceVisibility, moveHomeItem, reorderHomeRooms, reorderRoomDevices, roomEditOverride, setRoomShortcuts,
  ROOM_ICONS, summarizeHomeChanges } from './home-edit.js';
import { createRoomDevicePicker, createRoomInspector, homeEditControlsStyles } from './home-edit-controls.js';
import { createIconKeyboard } from './icon-keyboard.js';
import { createRoomVisibilityEditor, roomVisibilityEditorStyles } from './room-visibility-editor.js';
import { roomGroupActions, roomGroupMembers } from './room-group-actions.mjs';
import { bundledHomeIcon } from './home-icon-paths.js';
import { allowsCoverRailAction, availableLightFixedColorScript, canSendDeviceCommands, climatePowerServiceRegistered, compactRoomLockCommand, createDeviceController, fixedLightColorScriptActive, getDeviceModel, homeHeaterPowerAction, isPairedLightCompanion, isPairedLightStatusRefresh, isReadOnlyRole, pairedLightEffectOptions, roomBoilerQuickPowerAction, roomClimatePowerAction, roomClimatePowerState, roomShutdownTargets, routesFixedLightColor,
  simpleTimerStatusEntity, simpleTimerUsageResetAvailable, supportsHomeHeaterPower, supportsRoomShutdown } from './device-control.mjs';
import { bindDeviceDetails, createPopupMotion } from './popup-motion.js';
import { createPopupScrollMemory } from './popup-scroll.js';
import { createPopupSwipe } from './popup-swipe.js';
import { createPopupHistory, normalizePopupAliasCloseRoutes, normalizePopupAliases, popupRouteFragment, resolvePopupRoute } from './popup-routes.js';
import { preserveToolbarPopupPress } from './popup-toolbar-press.js';
import { preserveMoreInfoReturn } from './native-more-info.js';
import { buildPanelControls, climateOptionLabel, panelControlStyles } from './panel-controls.js';
import { lightColorHex, lightWhiteRailColor, parseLightColor } from './light-color.mjs';
import { activityKinds, applianceActivity, normalizeRoomActivities } from './room-appliance.mjs';
import { createLightEffectGallery, createLightWhitePresets, lightEffectCategoryOptions, lightEffectCategoryTitles, lightEffectStyles, owningLightEffectCategory,
  normalizeLightEffectCategorySource, normalizeLightEffectGroups, normalizeLightModeSource, organizeLightModes } from './light-effects.js';
import { createLightColorPalette, lightColorPaletteStyles } from './light-color-palette.js';
import { createRoomGraphs, createToolbarPanel, toolbarPanelStyles } from './toolbar-panels.js';
import { roomTemperatureChartStyles } from './room-temperature-chart.js';
import { normalizeOrefMap } from './oref-alert-map.js';
import { normalizeVacuumMap } from './vacuum-map.js';
import { normalizeMediaStage } from './now-playing.js';
import { compactMediaMutePlaceholder, compactRoomMediaCommands, normalizeMediaRemote, returningVacuumLocate } from './media-device-support.mjs';
import { calendarAccent, normalizeCalendarAgenda } from './calendar-agenda.js';
import { createWallpaperController, createWallpaperGallery, personalWallpaperId, wallpaperChoices, wallpaperStyles } from './wallpapers.js';
import { normalizeSharedWallpapers } from './shared-wallpapers.js';
import { appearanceHelperChoices, normalizeAppearanceHelpers, reportedAppearanceHelper } from './appearance-helpers.js';
import { createPageChrome, homePreferencePaths, isActiveDashboardPage } from './page-chrome.js';
import { openBoilerHistory, boilerHistoryStyles } from './boiler-history.js';
import { canCreateBoilerSchedule, canEditBoilerSchedule, canOpenBoilerSchedule, createBoilerSchedulePanel, isBoilerScheduleProfile } from './boiler-schedule.js';

export const backgrounds = Object.freeze(Object.keys(wallpaperChoices));
const options = { background: backgrounds, shape: appearanceHelperChoices('shape'), layout: appearanceHelperChoices('layout') };
const appearanceReturns = new WeakMap();
const finderHandoffs = new WeakMap();
const appearanceReturnMs = 12000;

function forgetAppearanceReturn(view, entry = appearanceReturns.get(view)) {
  if (!entry || appearanceReturns.get(view) !== entry) return;
  entry.watch.abort();
  view.clearTimeout(entry.timer);
  appearanceReturns.delete(view);
}

function readStoredAppearance(view, { storageKey, fallbackStorageKeys }) {
  for (const key of [storageKey, ...fallbackStorageKeys]) {
    try {
      const candidate = JSON.parse(view.localStorage.getItem(key));
      if (candidate && typeof candidate === 'object' && !Array.isArray(candidate)) return candidate;
    } catch { /* A corrupt older setting does not prevent recovery. */ }
  }
}

function clearSavedAppearanceOverrides(view, config, preferences, entries) {
  const latest = readStoredAppearance(view, config);
  if (!latest) return;
  const cleared = entries.filter(([key]) => Object.hasOwn(preferences, key) && latest[key] === preferences[key]);
  if (!cleared.length) return;
  for (const [key] of cleared) delete latest[key];
  try {
    const newValue = JSON.stringify(latest);
    view.localStorage.setItem(config.storageKey, newValue);
    // Native storage events reach other tabs. The replacement in this tab needs the same update.
    view.dispatchEvent(new view.StorageEvent('storage', { key:config.storageKey, newValue, storageArea:view.localStorage }));
  } catch { /* Storage may be unavailable in this browser. */ }
}

const iconPattern = /^mdi:[a-z0-9-]+$/;
const entityPattern = /^[a-z0-9_]+\.[a-z0-9_]+$/;
const controlIcons = {
  turn_on: 'mdi:power-on', turn_off: 'mdi:power-off', open: 'mdi:arrow-up', close: 'mdi:arrow-down',
  stop: 'mdi:stop', lock: 'mdi:lock-outline', unlock: 'mdi:lock-open-variant-outline',
  start_timed: 'mdi:timer-play-outline', stop_timed: 'mdi:timer-stop-outline',
  media_play: 'mdi:play', media_pause: 'mdi:pause', media_stop: 'mdi:stop',
  media_previous_track: 'mdi:skip-previous', media_next_track: 'mdi:skip-next', volume_up: 'mdi:volume-plus',
  volume_down: 'mdi:volume-minus', mute: 'mdi:volume-off', unmute: 'mdi:volume-high',
  vacuum_start: 'mdi:play', vacuum_pause: 'mdi:pause', vacuum_stop: 'mdi:stop', return_to_base: 'mdi:home-map-marker',
  locate: 'mdi:map-marker-radius-outline', press_button: 'mdi:gesture-tap-button', run_script: 'mdi:play',
};
const curtainControlIcons = { open: 'mdi:arrow-expand-horizontal', close: 'mdi:arrow-collapse-horizontal' };
const contextKeys = ['automations', 'security', 'presence', 'weather', 'energy', 'media', 'vacuum', 'calendar', 'sensors', 'devices'];
const toolbarIcons = {
  activity: 'mdi:home-automation', automations: 'mdi:home-automation', security: 'mdi:shield-home-outline',
  presence: 'mdi:account-group-outline', weather: 'mdi:weather-partly-cloudy', energy: 'mdi:meter-electric-outline',
  overview: 'mdi:view-dashboard-outline', settings: 'mdi:cog-outline', link: 'mdi:arrow-top-right',
  media: 'mdi:play-box-multiple-outline', vacuum: 'mdi:robot-vacuum', calendar: 'mdi:calendar-month-outline', sensors: 'mdi:chart-line',
  devices: 'mdi:devices',
};
const presenceIcons = ['mdi:home-off-outline', 'mdi:account', 'mdi:account-group'];
const powerDomains = new Set(['light', 'switch', 'fan', 'climate', 'water_heater']);
const lightPowerStates = new Map([['turn_on', 'on'], ['turn_off', 'off']]);
const roomSectionKinds = new Set(['lights', 'covers', 'climate', 'heating', 'sensors', 'devices', 'garage', 'weather', 'security', 'media', 'vacuum', 'laundry']);
const localPath = /^\/(?!\/)[a-z0-9][a-z0-9/_-]*(?:#[a-z0-9_-]+)?$/i;
const deviceGroups = {
  light: 'room_lights', cover: 'room_covers', climate: 'room_climate',
  fan: 'room_climate', water_heater: 'room_climate', lock: 'room_security',
  alarm_control_panel: 'room_security', camera: 'room_security',
  sensor: 'room_sensors', binary_sensor: 'room_sensors', weather: 'room_sensors',
};
const domainFor = config => config.entity.split('.')[0];
const defaultRoomSection = config => ['heater', 'boiler'].includes(config.kind) ? 'room_heating'
  : config.room_device_compact ? 'room_devices' : deviceGroups[domainFor(config)] ?? 'room_devices';
const isTemperatureSensor = (domain, attributes) => domain === 'sensor' &&
  (attributes?.device_class === 'temperature' || /^(?:°C|°F)$/i.test(attributes?.unit_of_measurement ?? ''));
const movement = new Set(['open','close','set_position']);
const scriptOperations = new Set(['start_script', 'stop_script']);
const coverMovingStates = new Set(['opening', 'closing']);
const heaterLevelFeedbackLimitMs = 120000;
const heaterLevelReadbackGraceMs = 1500;
const heaterLevelBinding = config => JSON.stringify([
  config.entity, config.kind, config.level_steps, config.level_read_entity, config.level_preselect_entity,
  config.level_select_script, config.level_activity_script, config.timed?.simple_timer_entity,
  config.timed?.simple_timer_target ?? config.entity,
]);
const roomCompactMediaActions = new Set(['turn_on','turn_off','media_play','media_pause','media_stop','media_next_track','mute','unmute']);
const roomVacuumCleaningActions = new Set(['vacuum_start', 'vacuum_pause', 'vacuum_stop', 'return_to_base']);
const inlineLightActions = new Set(['set_brightness', 'set_color_temp_kelvin']);
const whiteLightModes = new Set(['onoff', 'brightness', 'white', 'color_temp']);
const rangeActions = new Set(['set_position', 'set_brightness', 'set_color_temp_kelvin', 'set_percentage', 'volume_set']);
const stateKeys = {
  set_position: 'current_position', set_percentage: 'percentage', set_brightness: 'brightness',
  set_color_temp_kelvin: 'color_temp_kelvin', set_effect: 'effect',
  set_temperature: 'temperature', set_fan_mode: 'fan_mode', set_preset_mode: 'preset_mode',
  set_operation_mode: 'operation_mode', set_swing_mode: 'swing_mode', set_swing_horizontal_mode: 'swing_horizontal_mode',
  select_source: 'source', set_fan_speed: 'fan_speed',
};
const actionsInOrder = ['turn_on', 'turn_off', 'open', 'stop', 'close', 'lock', 'unlock',
  'set_position', 'set_brightness', 'set_color_temp_kelvin', 'set_light_color', 'set_effect',
  'set_percentage', 'set_hvac_mode', 'set_temperature',
  'set_temperature_range', 'set_fan_mode', 'set_swing_mode', 'set_swing_horizontal_mode', 'set_preset_mode',
  'set_operation_mode', 'set_heating_level',
  'preselect_heating_level',
  'start_timed', 'extend_timed', 'stop_timed', 'run_script', 'press_button',
  'media_previous_track','media_play','media_pause','media_next_track','media_stop',
  'volume_down','mute','unmute','volume_up','volume_set','select_source',
  'vacuum_start','vacuum_pause','vacuum_stop','return_to_base','locate','set_fan_speed','select_option'];
const statusNames = new Set(['on', 'off', 'open', 'closed', 'opening', 'closing', 'locked',
  'unlocked', 'locking', 'unlocking', 'jammed', 'cool', 'heat', 'heat_cool', 'dry', 'fan_only',
  'auto', 'idle', 'active', 'paused', 'playing', 'cleaning', 'returning', 'docked', 'unavailable', 'unknown']);
let nextId = 0;

function make(tag, className, text) {
  const el = document.createElement(tag);
  if (className) el.className = className;
  if (text != null) el.textContent = text;
  return el;
}

function validIcon(value, fallback = 'mdi:information-outline') {
  return typeof value === 'string' && iconPattern.test(value) ? value : fallback;
}

const homeIcons = new WeakSet();

function icon(value, forHome = false) {
  const el = make('ha-icon');
  if (forHome) homeIcons.add(el);
  setIcon(el, value);
  el.setAttribute('aria-hidden', 'true');
  return el;
}

function label(el, text) {
  if (el.getAttribute('aria-label') !== text) {
    el.title = text;
    el.setAttribute('aria-label', text);
  }
}

function roomBadge(kind, glyph) {
  const element = make('span', 'room-status');
  element.dataset.badge = kind;
  element.setAttribute('role', 'img');
  element.hidden = true;
  const symbol = icon(glyph, true);
  const text = make('span');
  element.append(symbol, text);
  return { element, symbol, text };
}

function updateRoomBadge(badge, value) {
  badge.element.hidden = !value;
  if (!value) return;
  setText(badge.text, value.text || '');
  label(badge.element, value.label);
  if (value.glyph) setIcon(badge.symbol, value.glyph);
  if (value.tone) badge.element.dataset.tone = value.tone;
}

function isHeatDevice(model) {
  return model.kind === 'heater' || model.kind === 'boiler' || model.domain === 'water_heater';
}

function activityDeviceIcon(model) {
  if (model.kind === 'boiler' || model.domain === 'water_heater') return 'mdi:water-boiler';
  if (model.kind === 'heater') return 'mdi:radiator';
  if (model.domain === 'climate') return 'mdi:air-conditioner';
  return 'mdi:timer-outline';
}

function updateRoomActivities(view, readings) {
  const { activityBadges, activityAnchor, article } = view;
  const multiple = readings.length > 1;
  article.toggleAttribute('data-concurrent-activities', multiple);
  while (activityBadges.length < readings.length) {
    const badge = roomBadge('activity', 'mdi:timer-outline');
    activityAnchor.before(badge.element);
    activityBadges.push(badge);
  }
  for (const [index, badge] of activityBadges.entries()) {
    const reading = readings[index];
    if (multiple && reading?.concurrentGlyph) reading.glyph = reading.concurrentGlyph;
    updateRoomBadge(badge, reading);
  }
}

function button(className, text, glyph, iconOnly = false) {
  const el = make('button', className);
  el.type = 'button';
  if (glyph) el.append(icon(glyph));
  if (iconOnly) label(el, text);
  else if (text) el.append(text);
  return el;
}

function homeButton(className, text, glyph) {
  const el = button(className, text, undefined, true);
  el.append(icon(glyph, true));
  return el;
}

const textInput = /^(text|search|email|url|tel|number|password)$/;

function revealWithinScroll(container, target, inset = 6) {
  const region = container.getBoundingClientRect();
  const item = target.getBoundingClientRect();
  const above = item.top < region.top + inset;
  const below = item.bottom > region.bottom - inset;
  if (above || below) {
    container.scrollTop += above ? item.top - region.top - inset : item.bottom - region.bottom + inset;
  }
}

function text(value) { return typeof value === 'string' ? value.trim() : ''; }

function number(value) {
  if (value == null || value === '') return null;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : null;
}

function brightnessPercent(value) {
  const brightness = number(value);
  return brightness === null ? null : Math.round(brightness / 255 * 100);
}

function ltr(value) {
  return '\u2066' + value + '\u2069';
}

function setText(el, value) {
  if (el.textContent !== String(value)) el.textContent = value;
}

function setIcon(el, value) {
  const name = validIcon(value);
  if (el.getAttribute('icon') === name) return;
  el.setAttribute('icon', name);
  // The original attribute identifies the configured icon. Home Assistant renders its reactive property.
  if (homeIcons.has(el)) el.icon = bundledHomeIcon(name, el.ownerDocument.defaultView);
}

function normalizeEntity(item) {
  const entity = text(typeof item === 'string' ? item : item?.entity);
  if (!entityPattern.test(entity)) throw new Error('Invalid Home Assistant entity in Bayit 9.');
  const entry = { entity };
  if (text(item.name)) entry.name = text(item.name);
  const popupName = normalizeRoomControlName(item.popup_name);
  if (popupName) entry.popup_name = popupName;
  const roomName = normalizeRoomControlName(item.room_name);
  if (roomName !== undefined) entry.room_name = roomName;
  const roomIcon = normalizeRoomIcon(item.room_icon);
  if (roomIcon) entry.room_icon = roomIcon;
  if (item.room_light_controls === true && entity.startsWith('light.')) {
    entry.room_light_controls = true;
    if (item.room_light_controls_compact === true) entry.room_light_controls_compact = true;
  }
  if (item.room_dual_light_detail === true && entity.startsWith('light.')) entry.room_dual_light_detail = true;
  if (item.room_compact_light_reading === true && entity.startsWith('light.')) entry.room_compact_light_reading = true;
  if (iconPattern.test(text(item.icon))) entry.icon = item.icon;
  if (['heater', 'boiler'].includes(item.kind)) entry.kind = item.kind;
  if (entityPattern.test(text(item.level_entity)) && item.level_entity.startsWith('number.')) {
    entry.level_entity = item.level_entity;
  }
  if (Number.isSafeInteger(item.level_steps) && item.level_steps >= 2 && item.level_steps <= 12) {
    entry.level_steps = item.level_steps;
    if (/^input_number\.[a-z0-9_]+$/.test(item.level_read_entity ?? '')) entry.level_read_entity = item.level_read_entity;
  }
  if (item.timed && typeof item.timed === 'object' && !Array.isArray(item.timed)) entry.timed = { ...item.timed };
  if (entry.kind === 'heater' && entity.startsWith('fan.') && /^automation\.[a-z0-9_]+$/.test(item.home_heater_cutoff_automation ?? '')) {
    entry.home_heater_cutoff_automation = item.home_heater_cutoff_automation;
  }
  if (item.heater_popup_quick_power === true && supportsHomeHeaterPower(entry)) entry.heater_popup_quick_power = true;
  if (entry.kind === 'heater' && entity.startsWith('fan.') && entry.level_read_entity &&
      /^sensor\.[a-z0-9_]+$/.test(entry.timed?.simple_timer_entity ?? '')) {
    for (const key of ['level_select_script', 'level_activity_script']) {
      if (/^script\.[a-z0-9_]+$/.test(item[key] ?? '')) entry[key] = item[key];
    }
  }
  if (entry.kind === 'heater' && entity.startsWith('fan.') && entry.level_steps && !entry.level_entity &&
      /^sensor\.[a-z0-9_]+$/.test(entry.timed?.simple_timer_entity ?? '') &&
      /^switch\.[a-z0-9_]+$/.test(entry.timed?.simple_timer_target ?? '') &&
      /^input_number\.[a-z0-9_]+$/.test(item.level_preselect_entity ?? '')) {
    entry.level_preselect_entity = item.level_preselect_entity;
  }
  if (entry.kind === 'boiler' && item.boiler_timer_with_details === true &&
      (/^sensor\.[a-z0-9_]+$/.test(entry.timed?.simple_timer_entity ?? '') ||
       /^timer\.[a-z0-9_]+$/.test(entry.timed?.timer_entity ?? ''))) {
    entry.boiler_timer_with_details = true;
    const preference = item.boiler_detail_preference_entity;
    if (supportsNativeShortcutDetails(item) && /^sensor\.[a-z0-9_]+$/.test(entry.timed?.simple_timer_entity ?? '') &&
        typeof preference === 'string' && /^input_boolean\.[a-z0-9_]+$/.test(preference)) {
      entry.boiler_detail_preference_entity = preference;
    }
  }
  if (entry.kind === 'boiler' && item.schedule && typeof item.schedule === 'object') {
    entry.schedule = Object.fromEntries(['save_script', 'delete_script'].flatMap(key =>
      /^script\.[a-z0-9_]+$/.test(item.schedule[key] ?? '') ? [[key, item.schedule[key]]] : []));
  }
  if (typeof item.role === 'string') entry.role = item.role;
  const domain = domainFor(entry);
  if (domain === 'light' && supportsNativeShortcutDetails(entry) && /^button\.[a-z0-9_]+$/.test(text(item.light_status_refresh_button))) {
    entry.light_status_refresh_button = item.light_status_refresh_button;
  }
  if (domain === 'light' && item.room_white_light_presets === true && !isReadOnlyRole(entry.role)) entry.room_white_light_presets = true;
  const modeSource = domain === 'light' && supportsNativeShortcutDetails(entry) && normalizeLightModeSource(item.light_mode_source);
  if (modeSource) entry.light_mode_source = modeSource;
  if (domain === 'cover' && item.room_cover_native_details === true && supportsNativeShortcutDetails(entry)) {
    entry.room_cover_native_details = true;
  }
  if (domain === 'light' && !entry.kind && item.room_light_native_hold === true && supportsNativeShortcutDetails(entry)) {
    entry.room_light_native_hold = true;
  }
  if (domain === 'climate' && entry.role !== 'status' && !['heater', 'boiler'].includes(entry.kind)) {
    if (item.room_climate_power === true) entry.room_climate_power = true;
    if (item.room_climate_controls_compact === true) entry.room_climate_controls_compact = true;
    const shortcut = normalizeClimatePresetShortcut(item.room_climate_preset);
    if (shortcut) entry.room_climate_preset = shortcut;
    const unreported = item.kind === 'climate' && normalizeUnreportedSwingMode(item.unreported_swing_mode);
    if (unreported) entry.unreported_swing_mode = unreported;
  }
  if (domain === 'sensor') {
    const color = normalizeRoomTemperatureGraphColor(item.room_temperature_graph_color);
    if (color) entry.room_temperature_graph_color = color;
  }
  if (domain === 'media_player' && entry.role !== 'status' && item.room_media_compact === true) entry.room_media_compact = true;
  if (item.room_appliance_tile === true && supportsRoomApplianceTile(entry)) entry.room_appliance_tile = true;
  if (item.room_boiler_quick_power === true && supportsRoomBoilerQuickPower(entry)) entry.room_boiler_quick_power = true;
  if (item.room_boiler_schedule_entry === true && supportsRoomBoilerScheduleEntry(entry)) entry.room_boiler_schedule_entry = true;
  if (item.room_device_compact === true && supportsRoomCompactDevice(entry)) entry.room_device_compact = true;
  if (domain === 'calendar') {
    const accent = calendarAccent(item.accent_color);
    if (accent) entry.accent_color = accent;
  }
  const panelKind = ROOM_PANEL_KINDS.get(domain) ?? (domain === 'sensor' && entry.role === 'graph' ? 'vacuum' : undefined);
  const panelId = item[panelKind + '_panel_id'];
  if (panelKind && typeof panelId === 'string' && /^[a-z0-9][a-z0-9_-]{0,63}$/.test(panelId)) {
    entry[panelKind + '_panel_id'] = panelId;
    if (domain === 'vacuum') {
      if (item.room_vacuum_panel_on_hold === true) entry.room_vacuum_panel_on_hold = true;
      const display = roomVacuumPresentation(item.room_vacuum_presentation);
      if (display) entry.room_vacuum_presentation = display;
      const summary = normalizeRoomVacuumSummary(item.room_vacuum_summary);
      if (summary) entry.room_vacuum_summary = summary;
    }
  }
  if (entity.startsWith('light.') && entry.role !== 'status') {
    const groups = normalizeLightEffectGroups(item.effect_groups);
    if (groups.length) {
      entry.effect_groups = groups;
      if (item.effect_favorites === true) entry.effect_favorites = true;
      if (item.effect_scene_grid === true) {
        entry.effect_scene_grid = true;
        if (item.effect_scene_on_select === true && supportsNativeShortcutDetails(entry)) entry.effect_scene_on_select = true;
      }
      const categorySource = supportsNativeShortcutDetails(entry) && normalizeLightEffectCategorySource(item.effect_category_source, groups);
      if (categorySource) entry.effect_category_source = categorySource;
    }
  }
  if (item.command === 'run_script') entry.command = item.command;
  if (typeof item.confirmation === 'boolean' || typeof item.confirmation === 'string') entry.confirmation = item.confirmation;
  if (Number.isInteger(item.graph_hours) && item.graph_hours >= 1 && item.graph_hours <= 336) entry.graph_hours = item.graph_hours;
  return entry;
}

export function normalizeDashboardConfig(config = {}) {
  if (!config || typeof config !== 'object' || Array.isArray(config)) throw new Error('Invalid Bayit 9 configuration.');
  const locale = /^he(?:-|$)/i.test(text(config.locale)) ? 'he' : 'en';
  const known = new Set();
  const rawRooms = config.rooms ?? [];
  if (!Array.isArray(rawRooms)) throw new Error('Bayit 9 rooms must be a list.');
  const rooms = rawRooms.map(room => {
    const id = text(room?.id);
    const name = text(room?.name);
    if (!/^[a-z0-9][a-z0-9_-]*$/i.test(id) || !name || known.has(id)) {
      throw new Error('Each Bayit 9 room needs a unique id and name.');
    }
    known.add(id);
    const rawEntities = room.entities ?? [];
    const unique = new Map();
    if (!Array.isArray(rawEntities)) throw new Error('Bayit 9 room entities must be a list.');
    for (const item of rawEntities) {
      const entry = normalizeEntity(item);
      if (!unique.has(entry.entity)) unique.set(entry.entity, entry);
    }
    const parsed = { id, name, icon: validIcon(room.icon, 'mdi:door-open'), entities: [...unique.values()],
      classicTitle: classicRoomTitle(name, room.classic_title_break),
      ...(room.group_controls === true && { groupControls: true }),
      activities: normalizeRoomActivities(room.activities).filter(activity => activity.kind !== 'boiler' ||
        unique.get(activity.boiler_entity)?.kind === 'boiler') };
    if (Array.isArray(room.panel_hidden_entities)) {
      const panelHidden = new Set(room.panel_hidden_entities.filter(entity => unique.has(entity)));
      if (panelHidden.size) parsed.panelHidden = panelHidden;
    }
    if (Array.isArray(room.room_activity_badge_excluded_entities)) {
      const excluded = new Set(room.room_activity_badge_excluded_entities.filter(entity => unique.has(entity)));
      if (excluded.size) parsed.activityBadgeExcluded = excluded;
    }
    if (typeof room.room_temperature_entity === 'string' &&
        /^(sensor|climate)\./.test(room.room_temperature_entity) && unique.has(room.room_temperature_entity)) {
      parsed.temperatureEntity = room.room_temperature_entity;
      const fallback = room.room_temperature_fallback_entity;
      if (parsed.temperatureEntity.startsWith('sensor.') && typeof fallback === 'string' &&
          fallback.startsWith('climate.') && unique.has(fallback)) parsed.temperatureFallback = fallback;
    }
    if (Array.isArray(room.lighting_count_entities)) {
      const lightingCount = new Set(room.lighting_count_entities.filter(entity =>
        typeof entity === 'string' && entity.startsWith('light.') && unique.has(entity)));
      if (lightingCount.size) parsed.lightingCount = lightingCount;
    }
    if (Array.isArray(room.turn_off_entities)) {
      parsed.turnOff = [...new Set(room.turn_off_entities)].filter(supportsRoomShutdown)
        .map(entity => unique.get(entity)).filter(device => device && device.role !== 'status');
    }
    if (Array.isArray(room.shortcuts)) {
      parsed.shortcuts = [...new Set(room.shortcuts)].filter(entity => unique.has(entity)).slice(0, MAX_ROOM_SHORTCUTS);
    }
    if (Array.isArray(room.shortcut_no_details)) {
      const excluded = new Set(room.shortcut_no_details);
      parsed.shortcutNoDetails = new Set(roomShortcutDevices(parsed).filter(device =>
        supportsShortcutWithoutDetails(device) && excluded.has(device.entity)).map(device => device.entity));
    }
    parsed.shortcutPower = new Set(normalizeShortcutPowerEntities(parsed, room.shortcut_power_entities));
    parsed.shortcutDetailEntities = normalizeShortcutDetailEntities(parsed, room.shortcut_detail_entities, parsed.shortcutNoDetails);
    if (Array.isArray(room.sections)) {
      parsed.sections = room.sections.filter(section => roomSectionKinds.has(section?.kind)).map(section => ({
        id: text(section.id), kind: section.kind, title: typeof section.title === 'string' ? section.title : undefined,
        ...(supportsRoomSectionColumns(section.kind) && section.columns === 2 && { columns: 2 }),
        ...(section.kind === 'devices' && section.tile_status === 'attention' && { tileStatus: 'attention' }),
        entities: [...new Set((Array.isArray(section.entities) ? section.entities : []).map(item => item?.entity ?? item))]
          .map(entity => unique.get(entity)).filter(Boolean),
      }));
    }
    return parsed;
  });
  const entities = new Map(rooms.flatMap(room => room.entities.map(device => [device.entity, device])));
  const popupAliases = normalizePopupAliases(config.popup_aliases);
  const overview = Array.isArray(config.overview)
    ? [...new Set(config.overview)].filter(id => entities.has(id)).map(id => entities.get(id)) : [];
  const context = Object.fromEntries(contextKeys.map(key => {
    const configs = Array.isArray(config.context?.[key]) ? config.context[key].map(normalizeEntity) : [];
    const unique = new Map(configs.map(entry => [entry.entity, entities.get(entry.entity) ?? entry]));
    return [key, [...unique.values()]];
  }));
  const normalizeToolbar = items => items.flatMap(item => {
    if (!Object.hasOwn(toolbarIcons, item?.kind) || (item.kind === 'link' && !localPath.test(item.path))) return [];
    const orefMap = item.kind === 'security' ? normalizeOrefMap(item.oref_map) : undefined;
    const vacuumMap = item.kind === 'vacuum' ? normalizeVacuumMap(item.vacuum_map) : undefined;
    const mediaStage = item.kind === 'media' ? normalizeMediaStage(item.media_stage) : undefined;
    const mediaRemote = item.kind === 'media' ? normalizeMediaRemote(item.media_remote) : undefined;
    const agenda = item.kind === 'calendar' ? normalizeCalendarAgenda(item.calendar_agenda) : undefined;
    const placement = toolbarPlacement(item.kind, item.placement);
    const popupPosition = toolbarPopupPosition(item);
    const panelIcon = supportsToolbarPanelIcon(item.kind) ? normalizeRoomIcon(item.panel_icon) : undefined;
    return [{ kind: item.kind, id: text(item.id), label: text(item.label), path: item.path,
      ...(item.kind === 'presence' && { presence_dynamic_icon: hasDynamicPresenceIcon(item) }),
      ...(item.kind === 'energy' && item.energy_dashboard_link === false && { energy_dashboard_link: false }),
      ...(panelIcon && { panel_icon: panelIcon }),
      ...(placement && { placement }),
      ...(popupPosition && { popup_position: popupPosition }),
      ...(orefMap && { oref_map: orefMap }),
      ...(vacuumMap && { vacuum_map: vacuumMap }),
      ...(mediaStage && { media_stage: mediaStage }),
      ...(mediaRemote && { media_remote: mediaRemote }),
      ...(agenda && { calendar_agenda: agenda }),
      icon: validIcon(item.icon, toolbarIcons[item.kind]),
      ...(Array.isArray(item.entities) && { entities: item.entities.map(normalizeEntity) }),
      ...(Array.isArray(item.sections) && { sections: item.sections.flatMap(section => {
        if (!section || typeof section !== 'object' || Array.isArray(section)) return [];
        const overview = overviewSectionOptions(item.kind, section);
        const selected = Array.isArray(section.entities) ? section.entities : overview.discover ? [] : null;
        if (!selected) return [];
        const comparison = sensorComparisonOptions(item.kind, section);
        const members = selected.map(raw => {
          const entity = normalizeEntity(raw);
          if (isAutomationScriptToggle(item.kind, section.kind, raw)) entity.command = 'toggle_script';
          if (isVacuumProgramAction(item.kind, section.kind, raw)) entity.command = 'vacuum_program';
          if (isSecurityDangerAction(item.kind, section.kind, raw)) entity.action_appearance = 'danger';
          const readout = normalizeToolbarReadout(item.kind, section, raw);
          if (readout) entity.readout = readout;
          if (supportsToolbarVacuumSummary(item.kind, section, raw)) {
            const summary = normalizeRoomVacuumSummary(raw.vacuum_summary);
            if (summary) entity.vacuum_summary = summary;
          }
          const compactHistory = raw?.compact_history_graph === true && supportsToolbarCompactHistory(item.kind, section, raw);
          const seriesColor = (comparison || item.kind === 'sensors' && compactHistory) && sensorSeriesColor(raw);
          if (seriesColor) entity.series_color = seriesColor;
          if (compactHistory) entity.compact_history_graph = true;
          if (supportsHourlyWeatherForecast(item.kind, section, raw)) {
            if (raw.hourly_forecast === true) entity.hourly_forecast = true;
            if (raw.clock_weather_card === true) entity.clock_weather_card = true;
          }
          if (raw?.horizon_card === true && supportsHorizonCard(item.kind, section, raw)) entity.horizon_card = true;
          const weatherStatus = normalizeWeatherStatus(item.kind, section, raw);
          if (weatherStatus) entity.weather_status = weatherStatus;
          if (item.kind === 'sensors' && section.kind !== 'series' && entity.role === 'graph' &&
              domainFor(entity) === 'sensor' && known.has(raw.graph_room_id)) entity.graph_room_id = raw.graph_room_id;
          return entity;
        });
        return [{ id: text(section.id), kind: text(section.kind), title: typeof section.title === 'string' ? section.title : undefined,
          ...(isCompactAutomationActions(item.kind, section) && { layout: 'compact-actions' }),
          ...(isCompactToolbarStatus(item.kind, section) && { layout: 'compact' }),
          ...stackedToolbarLockOptions(item.kind, { ...section, entities: members }),
          ...(isToolbarReadouts(item.kind, section) && { layout: 'readouts' }),
          ...(isWeatherReadingsList(item.kind, section) && { layout: 'readings-list' }),
          ...(isReadingCards(item.kind, section) && { layout: 'reading-cards' }),
          ...(comparison && { comparison }),
          ...(section.filter === 'active' && {filter:'active'}), ...overview, entities: members }];
      }) }) }];
  });
  const toolbar = Array.isArray(config.toolbar) ? normalizeToolbar(config.toolbar) : null;
  const toolbar_overrides = Object.fromEntries(normalizeToolbar([...TOOLBAR_OVERRIDE_KINDS]
    .flatMap(kind => toolbarOverrideEntry(config, kind) ?? [])).map(item => [item.kind, item]));
  const detailPanels = shortcutDetailPanels(toolbar);
  for (const [index, room] of rooms.entries()) {
    const routes = normalizeShortcutDetailRoutes(room, rawRooms[index].shortcut_detail_routes, detailPanels, room.shortcutNoDetails);
    if (Object.keys(routes).length) room.shortcutDetailRoutes = routes;
  }
  const preferenceKey = text(config.preference_key);
  const preferencePaths = preferenceKey ? [preferenceKey]
    : config.page === true ? homePreferencePaths(location.pathname) : [location.pathname];
  const [storageKey, ...fallbackStorageKeys] = preferencePaths.map(key => 'bayit-9.preferences.v1:' + key);
  const sharedWallpapers = normalizeSharedWallpapers(config.shared_wallpapers);
  const background = backgrounds.includes(config.background) || sharedWallpapers.some(item => item.id === config.background)
    ? config.background : 'aurora';
  return {
    locale, rooms, overview, context, toolbar, toolbar_overrides, page: config.page === true, fullscreen: config.fullscreen === true,
    setupRoomsOnEmpty: config.page === true && config.setup_rooms_on_empty === true,
    homeDiscovery: config.page === true && config.home_discovery ? { fresh: config.home_discovery.fresh === true,
      unassignedRoom: text(config.home_discovery.unassigned_room) } : undefined,
    hiddenEntities: new Set(Array.isArray(config.hidden_entities)
      ? config.hidden_entities.filter(id => typeof id === 'string' && entityPattern.test(id)) : []),
    popupAliases: new Map(Object.entries(popupAliases)),
    popupAliasCloseRoutes: new Map(Object.entries(normalizePopupAliasCloseRoutes(config.popup_alias_close_routes, popupAliases))),
    title: text(config.title) || languages[locale].home,
    background, sharedWallpapers, appearanceSync: config.appearance_sync === true,
    appearanceHelpers: normalizeAppearanceHelpers(config.appearance_helpers, sharedWallpapers),
    wideLeft: config.wide_alignment === 'left',
    layout: options.layout.includes(config.layout) ? config.layout : 'classic',
    shape: options.shape.includes(config.shape) ? config.shape : 'soft',
    storageKey, fallbackStorageKeys,
  };
}

const layout = `
  <main class="shell">
    <header class="toolbar">
      <div class="brand"><h1></h1></div>
      <div class="toolbar-actions"></div>
      <div class="home-edit-bar" hidden>
        <p class="home-edit-caption"></p>
        <div class="home-edit-actions"></div>
      </div>
      <div class="connection-status" data-role="home-connection" role="status" aria-atomic="true" hidden></div>
    </header>
    <div class="room-scroll"><div class="rooms" role="region"></div></div>
    <div class="home-empty" hidden>
      <p class="empty" data-role="empty-message"></p>
      <button type="button" class="control-button" data-role="empty-setup" hidden>
        <span></span>
      </button>
    </div>
    <div class="notice" data-role="page-notice" role="status" aria-atomic="true"></div>
    <dialog class="modal">
      <header class="modal-header">
        <button type="button" class="round-action" data-role="back" hidden></button>
        <div class="modal-heading"><h2></h2></div>
        <div class="modal-heading-actions" hidden></div>
        <button type="button" class="round-action" data-role="close" autofocus></button>
      </header>
      <div class="connection-status" data-role="panel-connection" role="status" aria-atomic="true" hidden></div>
      <div class="modal-body"><div data-role="content"></div></div>
      <div class="notice" data-role="modal-notice" role="status" aria-atomic="true"></div>
      <div class="setup-footer" data-role="setup-footer" hidden></div>
    </dialog>
    <dialog class="modal confirm">
      <header class="modal-header"><h2></h2></header>
      <div class="connection-status" data-role="confirm-connection" role="status" aria-atomic="true" hidden></div>
      <div class="modal-body"><p class="confirmation-text"></p>
        <div class="confirmation-actions">
          <button type="button" class="control-button" data-role="abort" autofocus></button>
          <button type="button" class="control-button" data-role="accept"></button>
        </div>
      </div>
    </dialog>
  </main>
`;

export class BayitDashboard extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: 'open' }).innerHTML = '<style>' + styles + panelControlStyles + toolbarPanelStyles +
      wallpaperStyles + boilerHistoryStyles + lightEffectStyles + lightColorPaletteStyles + roomTemperatureChartStyles + homeEditControlsStyles + roomVisibilityEditorStyles + navigationStyles + shortcutGuideStyles + '</style>' + layout;
    const get = selector => this.shadowRoot.querySelector(selector);
    const role = name => get('[data-role="' + name + '"]');
    this.nodes = {
      shell: get('.shell'), toolbar: get('.toolbar'), toolbarActions: get('.toolbar-actions'),
      homeEditBar: get('.home-edit-bar'), homeEditCaption: get('.home-edit-caption'), homeEditActions: get('.home-edit-actions'),
      roomScroll: get('.room-scroll'), rooms: get('.rooms'), title: get('h1'),
      empty: get('.home-empty'), emptyMessage: role('empty-message'), emptySetup: role('empty-setup'),
      back: role('back'), close: role('close'),
      modal: get('dialog:not(.confirm)'), modalHeading: get('.modal-heading'), modalTitle: get('dialog:not(.confirm) h2'),
      modalHeadingActions: get('.modal-heading-actions'),
      modalBody: get('dialog:not(.confirm) .modal-body'), content: role('content'), setupFooter: role('setup-footer'),
      confirm: get('.confirm'), confirmTitle: get('.confirm h2'), confirmText: get('.confirmation-text'),
      accept: role('accept'), abort: role('abort'), pageNotice: role('page-notice'), modalNotice: role('modal-notice'),
      homeConnection: role('home-connection'), panelConnection: role('panel-connection'), confirmConnection: role('confirm-connection'),
    };
    const n = this.nodes;
    n.discoveryEntry = homeButton('control-button home-discovery-entry', '', 'mdi:home-search-outline');
    n.discoveryEntry.hidden = true;
    n.discoveryEntry.onclick = activation => this.openHomeDiscovery(n.discoveryEntry, activation);
    n.resumeDraft = homeButton('control-button home-edit-resume', '', 'mdi:pencil-outline');
    n.resumeDraft.dataset.role = 'home-edit-resume';
    n.resumeDraft.hidden = true;
    n.resumeDraft.append(make('span'));
    n.resumeDraft.onclick = activation => this.beginHomeEditing(n.resumeDraft, { activation });
    n.toolbar.insertBefore(n.resumeDraft, n.homeConnection);
    n.title.before(icon('mdi:home-variant-outline', true));
    n.emptySetup.prepend(icon('mdi:tune-variant', true));
    n.back.append(icon('mdi:chevron-left', true));
    n.close.append(icon('mdi:close', true));
    const prefix = 'bayit-9-' + ++nextId;
    n.confirmTitle.id = prefix + '-confirm';
    n.confirmText.id = prefix + '-message';
    n.confirm.setAttribute('aria-labelledby', n.confirmTitle.id);
    n.confirm.setAttribute('aria-describedby', n.confirmText.id);
    this.popupMotion = createPopupMotion({ dialog: n.modal, clip: n.roomScroll, toolbar: n.toolbar });
    this.popupScroll = createPopupScrollMemory(n.modalBody, n.content);
    this.popupSwipe = createPopupSwipe({
      dialog: n.modal, body: n.modalBody, header: get('.modal-header'),
      enabled: () => n.modal.open && !n.modal.hasAttribute('data-closing') && !n.confirm.open && !this.nativeMoreInfoReturn,
      onDismiss: swipeOffset => this.dismissPanel({ swipeOffset }),
    });
    this.pageChrome = createPageChrome(this, { onChange: () => this.fitPage() });
    n.emptySetup.onclick = () => {
      if (!n.emptySetup.hidden) this.openSetup(n.emptySetup, { setupRooms: true });
    };
    // WebKit can carry the modal's focus-visible state back to a launcher after a tap.
    // Keep the focus itself so keyboard navigation can resume from that control.
    n.shell.addEventListener('pointerdown', event => {
      if (event.isTrusted) n.shell.setAttribute('data-pointer-input', '');
    }, { capture: true, passive: true });
    this.resetPointerFocus = event => {
      if (event.isTrusted) n.shell.removeAttribute('data-pointer-input');
    };
    n.shell.addEventListener('keydown', event => {
      const editing = event.target.closest?.('input, select, textarea, [contenteditable=true]');
      if (event.key === '/' && !event.defaultPrevented && !editing && !event.ctrlKey && !event.metaKey && !event.altKey &&
          this.config?.page && !this.homeEditing && !n.modal.open) {
        event.preventDefault();
        this.openFinder(event.target.closest?.('button'), { keyboard: true });
        return;
      }
      if (event.key !== 'Escape' || event.defaultPrevented || !this.homeEditing || n.modal.open) return;
      event.preventDefault();
      this.setHomeEditing(false);
    });
    n.back.onclick = activation => this.backFromPanel(activation);
    n.close.onclick = () => this.dismissPanel();
    n.abort.onclick = () => n.confirm.close();
    n.accept.onclick = () => this.acceptAction();
    n.modal.addEventListener('cancel', event => {
      event.preventDefault();
      this.dismissPanel();
    });
    n.modal.addEventListener('focusin', () => this.fitPopupViewport());
    n.modal.addEventListener('focusout', () => queueMicrotask(() => this.fitPopupViewport()));
    n.modal.addEventListener('close', () => this.closePanel());
    n.confirm.addEventListener('close', () => {
      if (n.confirm.open) return;
      const source = this.confirming?.source;
      this.confirming = null;
      this.updateConnectionStatus();
      if (source?.isConnected && !source.disabled) source.focus({ preventScroll: true });
    });
    for (const dialog of [n.modal, n.confirm]) dialog.addEventListener('click', event => {
      const bounds = dialog.getBoundingClientRect();
      if (event.target === dialog && (event.clientX < bounds.left || event.clientX > bounds.right ||
          event.clientY < bounds.top || event.clientY > bounds.bottom)) {
        if (dialog === n.modal) this.dismissPanel();
        else dialog.close();
      }
    });
    this.roomViews = new Map();
    this.applianceRoomsInView = new Set();
    this.applianceVisibility = () => this.update();
    this.connectionChanged = () => this.update();
    if (typeof IntersectionObserver === 'function') this.applianceObserver = new IntersectionObserver(entries => {
      for (const { target, isIntersecting } of entries) {
        if (!target.isConnected) continue;
        if (isIntersecting) this.applianceRoomsInView.add(target);
        else this.applianceRoomsInView.delete(target);
      }
      if (this.isConnected) this.update();
    });
    this.deviceViews = new Set();
    this.pending = new Map();
    this.heaterLevelFeedback = new Map();
    this.preferences = {};
    this.scriptRegistry = createScriptRegistry(() => {
      if (this.isConnected && this.config) this.update();
    });
    this.controller = createDeviceController({ getHass: () => this._hass, getScriptRegistryEntry: this.scriptRegistry.get });
    this.resize = () => this.fitPage();
    this.viewportScroll = () => this.fitPopupViewport();
    this.storageChange = event => {
      if (!this.config || (event.key !== this.config.storageKey &&
          !this.config.fallbackStorageKeys.includes(event.key))) return;
      this.readPreferences();
      this.applyPreferences();
    };
  }

  static getStubConfig() { return { locale: 'en', rooms: [] }; }
  getCardSize() { return Math.max(2, Math.ceil((this.config?.rooms.length || 0) / 2) * 3 + 1); }
  getGridOptions() { return { columns: 12, min_columns: 6, rows: 'auto' }; }

  setConfig(raw) {
    const next = normalizeDashboardConfig(raw);
    this.clearCommandNotice();
    if (next.page && next.storageKey === this.config?.storageKey) this.keepFinderHandoff();
    this.dropQueuedScriptStops();
    this.retireChangedHeaterFeedback(next);
    this.prepareAppearanceReturn(next);
    this.popupScroll.stop();
    this.nativeMoreInfoReturn?.();
    if (this.config?.storageKey !== next.storageKey) {
      this.preferences = {};
      this.homeEditing = false;
      this.homeSession = undefined;
    }
    this.popupHistory?.stop({ handoff: this.config?.storageKey === next.storageKey && next.page });
    this.popupHistory = undefined;
    this.releaseFavoriteWatch?.();
    this.disposeFinder();
    if (this.nodes.confirm.open) this.nodes.confirm.close();
    this.popupSwipe.reset();
    this.popupMotion.reset();
    this.toolbarPanel?.dispose();
    this.wallpaperGallery?.dispose();
    this.roomGraphs?.dispose();
    this.boilerView?.dispose();
    this.config = next;
    this.savedHomeRooms = next.rooms;
    if (!next.page) this.homeEditing = false;
    if (!this.homeEditing) this.homeSession = undefined;
    const devices = [
      ...next.rooms.flatMap(room => room.entities),
      ...Object.values(next.context).flat(),
      ...(next.toolbar ?? []).flatMap(panel => [
        ...(panel.entities ?? []), ...(panel.sections ?? []).flatMap(section => section.entities),
      ]),
    ];
    this.fixedColorScripts = devices.flatMap(device =>
      device.light_mode_source?.apply_effects && device.light_mode_source.fixed_color_script
        ? [device.light_mode_source.fixed_color_script] : []);
    if (this.isConnected) this.scriptRegistry.update(this._hass, this.fixedColorScripts);
    this.words = languages[next.locale];
    const n = this.nodes;
    n.shell.lang = next.locale;
    n.shell.dir = next.locale === 'he' ? 'rtl' : 'ltr';
    n.shell.dataset.page = String(next.page);
    n.shell.toggleAttribute('data-wide-left', next.wideLeft);
    n.shell.style.setProperty('--bayit-room-rows', String(Math.max(1, Math.ceil(next.rooms.length / 2))));
    n.shell.style.setProperty('--bayit-room-rows-wide', String(Math.max(1, Math.ceil(next.rooms.length / 4))));
    setText(n.title, next.title);
    setText(n.emptyMessage, this.t('empty'));
    setText(n.emptySetup.lastElementChild, this.t('setup_rooms'));
    label(n.back, this.t('back_to_room'));
    setIcon(n.back.firstElementChild, next.locale === 'he' ? 'mdi:chevron-right' : 'mdi:chevron-left');
    label(n.close, this.t('close'));
    n.rooms.setAttribute('aria-label', this.t('rooms'));
    setText(n.confirmTitle, this.t('confirm_title'));
    setText(n.abort, this.t('cancel'));
    setText(n.accept, this.t('confirm'));
    this.readPreferences();
    this.buildToolbar();
    this.buildRooms();
    n.homeEditActions.replaceChildren();
    n.homeEditGuide?.remove();
    n.homeEditAdd = n.homeEditDone = n.homeEditGuide = undefined;
    if (this.homeEditing && this.homeSession) this.refreshHomeDraft({ roomPopup: false });
    else this.syncHomeEditing();
    this.applyPreferences();
    this.pageChrome.update({ enabled: next.page && next.fullscreen });
    this.update();
    this.fitPage();
    this.startPopupHistory();
  }

  set hass(hass) {
    const previousUser = this._hass?.user;
    this._hass = hass;
    this.watchConnection();
    const handoff = previousUser?.id !== hass?.user?.id;
    if (handoff) this.clearCommandNotice();
    const authorityChanged = handoff || previousUser?.is_admin !== hass?.user?.is_admin;
    if (authorityChanged) this.setupAuthorityEpoch = (this.setupAuthorityEpoch ?? 0) + 1;
    if (handoff && this.panel?.finderReturn) {
      this.panel.finderReturn = undefined;
      this.updatePanelBack();
    }
    if (handoff && this.nodes.confirm.open) this.nodes.confirm.close();
    if (this.nodes.modal.open && ((handoff && this.panel?.type === 'screens') ||
        (authorityChanged && this.panel?.type === 'settings'))) {
      this.dismissPanel({ immediate: true, restoreFocus: false });
    } else if (handoff && this.nodes.modal.open && this.panel && !this.panel.editRoom) {
      this.refreshFavoriteAccount();
    }
    if ((this.panel?.type === 'setup' || this.panel?.editRoom || this.panel?.type === 'discovery') &&
        (handoff || !hass?.user?.is_admin)) {
      this.dismissPanel({ immediate: true, restoreFocus: false });
    }
    if (authorityChanged && this.nodes.modal.open) this.syncToolbarEditLauncher();
    if (this.homeEditing && (handoff || !this.canEditHome())) this.setHomeEditing(false, { focus: false });
    this.dropInvalidScriptStops();
    if (this.setup?.editor) this.setup.editor.hass = hass;
    if (this.isConnected && this.fixedColorScripts) this.scriptRegistry.update(hass, this.fixedColorScripts);
    if (!this.isConnected || this.frame || !this.config) return;
    this.frame = requestAnimationFrame(() => {
      this.frame = 0;
      this.update();
      const helpers = this.readAppearanceHelpers();
      if (JSON.stringify(helpers) !== this.appearanceHelperVersion) this.applyPreferences(helpers);
      this.popupHistory?.refresh();
      this.restoreFinderHandoff();
      this.restoreAppearanceReturn();
      this.refreshFavoriteAvailability();
    });
  }

  connectedCallback() {
    this.watchConnection();
    const view = this.ownerDocument.defaultView;
    if (typeof view.ResizeObserver === 'function') {
      this.noticeResize ??= new view.ResizeObserver(([record]) => {
        const height = record.borderBoxSize?.[0]?.blockSize ?? record.target.offsetHeight;
        const pixels = height + 'px';
        const style = this.nodes.shell.style;
        if (style.getPropertyValue('--page-notice-height') !== pixels) style.setProperty('--page-notice-height', pixels);
      });
      this.noticeResize.observe(this.nodes.pageNotice);
    }
    if (this.fixedColorScripts) this.scriptRegistry.update(this._hass, this.fixedColorScripts);
    window.addEventListener('storage', this.storageChange);
    window.addEventListener('resize', this.resize);
    window.visualViewport?.addEventListener('resize', this.resize);
    window.visualViewport?.addEventListener('scroll', this.viewportScroll);
    this.ownerDocument.addEventListener('visibilitychange', this.applianceVisibility);
    this.ownerDocument.addEventListener('keydown', this.resetPointerFocus, true);
    for (const view of this.roomViews.values()) {
      if (view.appliances.length || view.boilerActivity) this.applianceObserver?.observe(view.article);
    }
    if (this.config) this.applyPreferences();
    this.pageChrome.update({ enabled: this.config?.page && this.config.fullscreen });
    this.fitPage();
    this.update();
    this.startPopupHistory();
  }

  disconnectedCallback() {
    this.watchConnection();
    this.keepFinderHandoff();
    this.dropQueuedScriptStops();
    this.scriptRegistry.dispose();
    const returning = appearanceReturns.get(this.ownerDocument.defaultView);
    if (returning?.owner === this) {
      this.captureAppearanceReturn(returning);
      returning.owner = undefined;
    }
    this.popupScroll.stop();
    this.nativeMoreInfoReturn?.();
    this.popupHistory?.stop({ handoff: true });
    this.popupHistory = this.popupHistoryPath = undefined;
    window.removeEventListener('storage', this.storageChange);
    window.removeEventListener('resize', this.resize);
    window.visualViewport?.removeEventListener('resize', this.resize);
    window.visualViewport?.removeEventListener('scroll', this.viewportScroll);
    cancelAnimationFrame(this.frame);
    clearInterval(this.ticker);
    this.heaterLevelFeedback.clear();
    this.scheduleApplianceUpdate(0);
    this.applianceObserver?.disconnect();
    this.noticeResize?.disconnect();
    this.applianceRoomsInView.clear();
    this.ownerDocument.removeEventListener('visibilitychange', this.applianceVisibility);
    this.ownerDocument.removeEventListener('keydown', this.resetPointerFocus, true);
    this.nodes.shell.removeAttribute('data-pointer-input');
    this.clearCommandNotice();
    clearTimeout(this.noticeTimer);
    this.frame = this.ticker = 0;
    this.releaseFavoriteWatch?.();
    this.disposeFinder();
    if (this.nodes.confirm.open) this.nodes.confirm.close();
    this.popupSwipe.reset();
    this.popupMotion.reset();
    this.toolbarPanel?.dispose();
    this.wallpaperGallery?.dispose();
    this.roomGraphs?.dispose();
    this.boilerView?.dispose();
    this.pageChrome.dispose();
    this.wallpaper?.destroy();
    this.wallpaper = this.wallpaperKey = this.activeWallpaper = this.pendingWallpaper = undefined;
  }

  focusedEditorText() {
    const { modal } = this.nodes;
    if (!modal.open || !(this.panel?.editRoom || this.panel?.type === 'setup')) return;
    let field = this.shadowRoot.activeElement;
    if (!field || !modal.contains(field)) return;
    while (field.shadowRoot?.activeElement) field = field.shadowRoot.activeElement;
    if (field.matches('textarea, [contenteditable=true]') ||
        field.localName === 'input' && textInput.test(field.type)) return field;
  }

  fitPopupViewport() {
    if (!this.config || !this.isConnected) return;
    const view = this.ownerDocument.defaultView;
    const viewport = view.visualViewport;
    // A keyboard can pan the visible area independently of the layout viewport.
    // Keep the layout fixed when the viewport is instead being pinch-zoomed.
    const unzoomed = viewport && Math.abs(viewport.scale - 1) < .01;
    const top = unzoomed ? Math.max(0, viewport.offsetTop) : 0;
    const bottom = unzoomed ? Math.min(view.innerHeight, top + viewport.height) : view.innerHeight;
    const { modal, confirm, modalBody } = this.nodes;
    const narrowOrTouch = view.innerWidth <= 600 || view.navigator.maxTouchPoints > 0;
    const field = unzoomed && narrowOrTouch ? this.focusedEditorText() : undefined;
    let editor = this.editorViewport;
    if (!unzoomed || editor?.width !== view.innerWidth) editor = undefined;
    if (field && !editor) {
      editor = { width: view.innerWidth, layoutHeight: view.innerHeight, visualHeight: viewport.height };
    }
    const keyboard = Boolean(editor && (editor.visualHeight - viewport.height >= 72 ||
      editor.layoutHeight - view.innerHeight >= 72));
    const reveal = field && keyboard && (editor.field !== field || editor.lastHeight !== viewport.height);
    if (editor) {
      editor.field = field;
      editor.lastHeight = viewport.height;
    }
    this.editorViewport = field || keyboard ? editor : undefined;
    for (const dialog of [modal, confirm]) {
      for (const [property, value] of [['--bayit-popup-view-top', top], ['--bayit-popup-view-bottom', bottom]]) {
        const pixels = value + 'px';
        if (dialog.style.getPropertyValue(property) !== pixels) dialog.style.setProperty(property, pixels);
      }
    }
    modal.toggleAttribute('data-editor-typing', Boolean(this.editorViewport && modal.open));
    modal.toggleAttribute('data-editor-keyboard', keyboard && modal.open);
    if (keyboard && modal.open) {
      const height = Math.ceil(modal.offsetHeight - modalBody.clientHeight + modalBody.scrollHeight);
      const pixels = height + 'px';
      if (modal.style.getPropertyValue('--bayit-popup-editor-height') !== pixels) {
        modal.style.setProperty('--bayit-popup-editor-height', pixels);
      }
    } else if (modal.style.getPropertyValue('--bayit-popup-editor-height')) {
      modal.style.removeProperty('--bayit-popup-editor-height');
    }
    if (reveal) view.requestAnimationFrame(() => {
      if (this.editorViewport !== editor || field !== this.focusedEditorText() ||
          !modal.style.getPropertyValue('--bayit-popup-editor-height')) return;
      revealWithinScroll(field.closest('[data-room-visibility-panel]') ?? modalBody, field);
    });
    return this.editorViewport?.layoutHeight;
  }

  fitPage() {
    const editLayoutHeight = this.fitPopupViewport();
    if (!this.isConnected || !this.config?.page) return;
    // Keep the room grid anchored through a keyboard transition while the popup uses the visible area.
    const bottom = Math.max(editLayoutHeight ?? 0, this.ownerDocument.defaultView.innerHeight);
    const bounds = this.getBoundingClientRect();
    if (bounds.top < 0) return;
    this.nodes.shell.style.setProperty('--bayit-view-height', Math.max(0, bottom - bounds.top) + 'px');
    this.nodes.shell.style.setProperty('--bayit-page-top', bounds.top + 'px');
  }

  startPopupHistory() {
    if (!this.isConnected || !this.config?.page || this.popupHistory) return;
    const view = this.ownerDocument.defaultView;
    this.popupHistoryPath ??= view.location.pathname;
    this.popupHistory = createPopupHistory({
      view, pathname: this.popupHistoryPath, scope: this.config.storageKey, resolve: hash => this.resolvePopup(hash),
      onChange: event => this.showPopupRoute(event),
    });
    this.popupHistory.start();
    this.restoreFinderHandoff();
  }

  resolvePopup(hash) {
    if (!this._hass?.states) return null;
    return resolvePopupRoute(hash, route => {
      if (route.kind === 'panel') return Boolean(this.popupToolbar(route.panel));
      const room = this.roomViews.get(route.room)?.room;
      if (route.kind === 'room') return !!room;
      const device = room?.entities.find(item => item.entity === route.entity);
      if (route.detail === 'schedule/new') return canCreateBoilerSchedule(device, this._hass, this.config.hiddenEntities);
      if (route.detail === 'schedule/edit') return canEditBoilerSchedule(device, this._hass, this.config.hiddenEntities);
      return !!device && (!route.detail || canOpenBoilerSchedule(device, this._hass, this.config.hiddenEntities));
    }, this.config.popupAliases);
  }

  popupToolbar(id) {
    const visible = this.toolbarViews.filter(view => !view.element.hidden).map(view => view.panel);
    const extra = this.config.page ? this.settingsScreens({ includeMirroredOverview: false }) : [];
    const navigation = this.screensToolbar ? [this.screensToolbar] : [];
    const linked = this.config.toolbar?.filter(item => item.placement === 'linked') ?? [];
    const matches = [...visible, ...extra, ...linked, ...navigation].filter(panel => panel.kind !== 'link' && (panel.id || panel.kind) === id);
    // The automatic overview can appear in both the bar and the screen switcher.
    return matches.length === 1 || !this.config.toolbar ? matches[0] : undefined;
  }

  showPopupRoute({ route, hash, reason, source, roomLink }) {
    if (reason === 'open' || reason === 'close') return;
    this.setup?.editor?.shadowRoot.activeElement?.blur();
    if (this.nodes.confirm.open) {
      this.confirming = null;
      this.nodes.confirm.close();
    }
    const finderReturn = this.panel?.finderReturn;
    if (finderReturn?.href === this.ownerDocument.defaultView.location.href && this.returnToFinder({ locationChanged: true })) return;
    if (!route) {
      if (this.panel?.routeHash) this.popupMotion.dismiss({ immediate: true, restoreFocus: false });
      return;
    }
    if (this.homeEditing) this.setHomeEditing(false, { focus: false });
    const linkedRoom = roomLink && this.roomViews.get(roomLink.room)?.room;
    const returnTo = linkedRoom && { room:linkedRoom, entity:roomLink.entity };
    if (route.kind === 'panel') {
      const panel = this.popupToolbar(route.panel);
      this.openPanel(panel.kind, null, undefined, undefined, panel, undefined, { hash, returnTo });
    } else {
      const room = this.roomViews.get(route.room)?.room;
      if (reason === 'room-return' || reason === 'browser-room-return') {
        this.restoreRoomFromPanel(room, source, { hash, browserReturn:reason === 'browser-room-return' });
      } else this.openPanel(route.kind, null, room, route.entity, undefined, undefined,
        { hash, detail:route.detail, scheduleId:route.scheduleId, returnTo });
    }
  }

  t(key) { return this.words?.[key] || key; }

  readPreferences() {
    const saved = readStoredAppearance(this.ownerDocument.defaultView, this.config);
    this.preferences = {};
    for (const [key, choices] of Object.entries(options)) {
      const selected = saved?.[key];
      const extraWallpaper = key === 'background' && (selected === personalWallpaperId ||
        this.config.sharedWallpapers.some(item => item.id === selected));
      if (choices.includes(selected) || extraWallpaper) {
        this.preferences[key] = selected;
      }
    }
  }

  readAppearanceHelper(key) {
    const binding = this.config.appearanceHelpers[key];
    if (!binding) return;
    const { states = {}, entities, services, callWS } = this._hass ?? {};
    const { entity } = binding;
    if (!isVisibleEntity(entity, states, entities, this.config.hiddenEntities)) return;
    const reported = reportedAppearanceHelper(binding, states[entity]);
    if (!reported) return;
    return { ...reported, canWrite: typeof callWS === 'function' && !isConfigurationOffline(this._hass) &&
        Object.hasOwn(services?.input_select ?? {}, 'select_option'),
      busy: !this.canRequest(entity, 'select_option') };
  }

  readAppearanceHelpers() {
    return Object.fromEntries(Object.keys(this.config.appearanceHelpers).map(key => [key, this.readAppearanceHelper(key)]));
  }

  householdAppearance(key) {
    return this.appearanceHelperStates[key]?.selected ?? this.config[key];
  }

  displayedAppearance(key) {
    const local = this.preferences[key];
    if (local && !Object.hasOwn(this.config.appearanceHelpers[key]?.options ?? {}, local)) return local;
    return this.householdAppearance(key);
  }

  applyPreferences(helpers = this.readAppearanceHelpers()) {
    this.appearanceHelperStates = helpers;
    this.appearanceHelperVersion = JSON.stringify(helpers);
    this.appearanceOffline = isConfigurationOffline(this._hass);
    for (const key of ['layout','shape']) this.nodes.shell.dataset[key] = this.displayedAppearance(key);
    this.applySavedWallpaper();
    const header = this.nodes.shell.dataset.layout === 'header';
    for (const {room,article,heading,name} of this.roomViews.values()) {
      if (room.classicTitle) setText(name, header ? room.name : room.classicTitle);
      if (header && article.firstElementChild !== heading) article.prepend(heading);
      if (!header && article.lastElementChild !== heading) article.append(heading);
    }
    this.wallpaper?.refresh();
    if (this.panel?.type !== 'settings') return;
    this.wallpaperGallery?.select(this.activeWallpaper || this.config.background);
    const busy = this.canSyncAppearance() && Boolean(this.appearanceSave);
    this.wallpaperGallery?.syncChoices();
    for (const item of this.nodes.content.querySelectorAll('[data-preference]')) {
      const key = item.dataset.preference;
      item.setAttribute('aria-pressed', String(item.value === this.nodes.shell.dataset[key]));
      if (this.sharesAppearance(key, item.value)) {
        item.setAttribute('aria-disabled', String(!this.canChooseAppearance(key, item.value)));
      } else item.removeAttribute('aria-disabled');
    }
    for (const item of this.nodes.content.querySelectorAll('.setup-entry, .appearance-actions button')) {
      if (busy) item.setAttribute('aria-disabled', 'true');
      else item.removeAttribute('aria-disabled');
    }
    const appearance = this.appearanceActions;
    if (appearance?.panel === this.panel) {
      setText(appearance.layoutValue, this.t(this.nodes.shell.dataset.layout));
      setText(appearance.shapeValue, this.t(this.nodes.shell.dataset.shape));
      appearance.reset.hidden = !Object.keys(this.preferences).some(key =>
        this.displayedAppearance(key) !== this.householdAppearance(key));
      if (appearance.share) {
        appearance.share.disabled = Boolean(this.appearanceSave) || this.appearanceOffline;
        appearance.share.hidden = this.appearanceSave !== appearance && !Object.keys(this.appearanceChanges()).length;
      }
      appearance.element.hidden = appearance.reset.hidden && (!appearance.share || appearance.share.hidden) &&
        !appearance.status.textContent;
    }
  }

  applySavedWallpaper() {
    const { storageKey, fallbackStorageKeys, background, sharedWallpapers } = this.config;
    const wallpaperKey = JSON.stringify([storageKey, sharedWallpapers.map(({ id, path }) => [id, path])]);
    if (this.wallpaperKey !== wallpaperKey) {
      this.wallpaper?.destroy();
      this.wallpaper = createWallpaperController(this.nodes.shell, { storageKey, fallbackStorageKeys, sharedWallpapers,
        onWallpaper: background => this.pageChrome.setWallpaper(background) });
      this.wallpaperKey = wallpaperKey;
      this.activeWallpaper = this.pendingWallpaper = undefined;
    }
    const saved = this.displayedAppearance('background');
    if (this.activeWallpaper === saved || this.pendingWallpaper?.id === saved) return;
    if (!this.activeWallpaper && !backgrounds.includes(saved)) {
      const fallback = backgrounds.includes(background) ? background : 'aurora';
      void this.wallpaper.apply(fallback);
      this.activeWallpaper = fallback;
    }
    void this.selectWallpaper(saved, { save: false });
  }

  async selectWallpaper(id, { save = true, file } = {}) {
    const controller = this.wallpaper;
    if (!controller) return false;
    const request = { id };
    this.pendingWallpaper = request;
    const applied = file ? await controller.upload(file) : await controller.apply(id);
    if (this.pendingWallpaper !== request || this.wallpaper !== controller) return false;
    this.pendingWallpaper = undefined;
    if (!applied) {
      const fallback = this.config.background;
      if (!save && id !== fallback && this.activeWallpaper !== fallback) {
        void this.selectWallpaper(fallback, { save: false });
      }
      return false;
    }
    this.activeWallpaper = id;
    if (save) this.setPreference('background', id);
    this.wallpaperGallery?.select(id);
    return true;
  }

  persistPreferences() {
    try { localStorage.setItem(this.config.storageKey, JSON.stringify(this.preferences)); } catch {}
    this.applyPreferences();
  }

  setPreference(key, value) {
    if (!this.config.appearanceHelpers[key] && value === this.config[key]) {
      if (!Object.hasOwn(this.preferences, key)) return;
      delete this.preferences[key];
    } else {
      this.preferences[key] = value;
    }
    this.persistPreferences();
  }

  canSyncAppearance() {
    return this.config?.appearanceSync && this.config.page && this._hass?.user?.is_admin === true;
  }

  sharesAppearance(key, value) {
    if (value === personalWallpaperId) return false;
    const binding = this.config.appearanceHelpers[key];
    return binding ? Object.hasOwn(binding.options, value) : this.canSyncAppearance();
  }

  canChooseAppearance(key, value) {
    const binding = this.config.appearanceHelpers[key];
    if (!this.sharesAppearance(key, value)) return true;
    if (isConfigurationOffline(this._hass)) return false;
    if (!binding) return !this.appearanceSave;
    const state = this.appearanceHelperStates[key];
    return state?.canWrite === true && !state.busy && Object.hasOwn(state.options, value);
  }

  chooseAppearance(key, value) {
    if (this.sharesAppearance(key, value)) {
      if (isConfigurationOffline(this._hass)) return { applied:false, feedback:this.t('connection_lost') };
      return this.config.appearanceHelpers[key]
        ? this.saveAppearanceHelper(key, value)
        : this.saveAppearance(this.appearanceActions, { [key]:value });
    }
    if (key === 'background') return this.selectWallpaper(value);
    this.setPreference(key, value);
  }

  async saveAppearanceHelper(key, value) {
    const config = this.config;
    const actions = this.appearanceActions;
    const { entity } = config.appearanceHelpers[key];
    const throughGallery = key === 'background';
    const previous = this.preferences[key];
    const user = this._hass?.user?.id;
    const isCurrent = () => this.isConnected && config === this.config && user === this._hass?.user?.id &&
      actions?.panel === this.panel && this.panel?.type === 'settings' && this.nodes.modal.open &&
      !this.nodes.modal.hasAttribute('data-closing');
    const result = (applied, message) => {
      const feedback = this.t(message);
      if (!throughGallery && isCurrent()) {
        actions.status.textContent = feedback;
        this.applyPreferences();
      }
      return { applied, feedback };
    };
    const state = this.readAppearanceHelper(key);
    if (!isCurrent() || !state?.canWrite || state.busy || !Object.hasOwn(state.options, value)) {
      return result(false, 'appearance_helper_unavailable');
    }
    const clearLocal = () => {
      if (this.config === config && this.preferences[key] === previous && previous !== undefined) {
        delete this.preferences[key];
        this.persistPreferences();
      }
    };
    if (state.selected === value) {
      clearLocal();
      return result(true, 'appearance_saved');
    }
    const action = 'select_option';
    const token = { id: action, value: state.options[value] };
    const target = { entity, role: 'action' };
    this.pending.set(entity, token);
    if (!throughGallery) actions.status.textContent = this.t('appearance_helper_saving');
    this.applyPreferences();
    try {
      let prepared;
      if (throughGallery && config.sharedWallpapers.some(item => item.id === value) && this.activeWallpaper !== value) {
        try { prepared = await this.wallpaper?.prepareSharedPhoto(value); } catch {}
        if (!prepared) return result(false, 'appearance_photo_unavailable');
        prepared.dispose();
      }
      const current = this.readAppearanceHelper(key);
      if (!isCurrent() || !current?.canWrite || current.options[value] !== token.value ||
          this.pending.get(entity) !== token) return result(false, 'appearance_helper_unavailable');
      const response = current.selected === value ? { status:'confirmed' }
        : await this.controller.execute(target, action, token.value);
      if (response.status === 'confirmed' && config === this.config && user === this._hass?.user?.id &&
          this.readAppearanceHelper(key)?.selected === value) {
        clearLocal();
        return result(true, 'appearance_saved');
      }
      return result(false, 'appearance_helper_unconfirmed');
    } catch {
      return result(false, 'appearance_helper_failed');
    } finally {
      if (this.pending.get(entity) === token) this.pending.delete(entity);
      if (this.isConnected && this.config === config) this.applyPreferences();
    }
  }

  appearanceChanges() {
    return Object.fromEntries(Object.entries(this.preferences)
      .filter(([key, value]) => !this.config.appearanceHelpers[key] && value !== this.config[key] && value !== personalWallpaperId));
  }

  configurationErrorText(error) {
    return this.t(['setup_storage', 'setup_conflict', 'setup_offline'].includes(error.code) ? error.code : 'setup_error');
  }

  captureAppearanceReturn(returning) {
    const { content, modal, modalBody, close } = this.nodes;
    if (this.panel?.type !== 'settings' || !modal.open || modal.hasAttribute('data-closing') ||
        location.href !== returning.href) return;
    const layout = content.querySelector('.appearance-layout');
    if (!layout || !this.wallpaperGallery) return;
    const focused = this.shadowRoot.activeElement;
    const previous = returning.snapshot;
    const gallery = this.wallpaperGallery.captureView();
    if (!this.isConnected) gallery.focus ??= previous?.gallery.focus;
    returning.snapshot = {
      layoutOpen:layout.open,
      gallery,
      scrollTop:this.isConnected ? modalBody.scrollTop : previous?.scrollTop ?? 0,
      focus:focused?.dataset.preference ? { key:focused.dataset.preference, value:focused.value }
        : focused === layout.querySelector('summary') ? 'layout' : focused === close ? 'close'
          : this.isConnected ? undefined : previous?.focus,
    };
  }

  keepAppearanceOnRefresh(config, userId, changes) {
    const view = this.ownerDocument.defaultView;
    if (!this.panel?.routeHash || view.location.hash !== this.panel.routeHash) return;
    forgetAppearanceReturn(view);
    const href = view.location.href;
    const watch = new view.AbortController();
    const expected = ['background','layout','shape'].map(key => [key, changes[key] ?? config[key]]);
    const returning = { owner:this, storageKey:config.storageKey, href, userId, changes, expected, watch };
    this.captureAppearanceReturn(returning);
    if (!returning.snapshot) return;
    appearanceReturns.set(view, returning);
    const moved = () => { if (view.location.href !== href) forgetAppearanceReturn(view, returning); };
    for (const event of ['location-changed','hashchange','popstate']) view.addEventListener(event, moved, { signal:watch.signal });
    returning.timer = view.setTimeout(() => forgetAppearanceReturn(view, returning), appearanceReturnMs);
    return returning;
  }

  prepareAppearanceReturn(next) {
    this.pendingAppearanceReturn = undefined;
    const view = this.ownerDocument.defaultView;
    const returning = appearanceReturns.get(view);
    if (!returning || returning.storageKey !== next.storageKey || returning.href !== view.location.href) return;
    returning.owner?.captureAppearanceReturn(returning);
    returning.owner = undefined;
    if (!next.appearanceSync || !returning.expected.every(([key,value]) => next[key] === value)) {
      if (returning.confirmed) forgetAppearanceReturn(view, returning);
      return;
    }
    returning.confirmed = true;
    this.pendingAppearanceReturn = returning;
  }

  restoreAppearanceReturn() {
    const returning = this.pendingAppearanceReturn;
    const { content, modal, modalBody, close } = this.nodes;
    if (!returning || this.panel?.type !== 'settings' || !modal.open || modal.hasAttribute('data-closing') || !this._hass?.user) return;
    this.pendingAppearanceReturn = undefined;
    const view = this.ownerDocument.defaultView;
    if (appearanceReturns.get(view) !== returning || returning.href !== view.location.href ||
        returning.userId !== this._hass.user.id || !this.canSyncAppearance()) return;
    const layout = content.querySelector('.appearance-layout');
    if (!layout || !this.wallpaperGallery) return;
    const { layoutOpen, gallery, scrollTop, focus } = returning.snapshot;
    layout.open = layoutOpen;
    const galleryFocus = this.wallpaperGallery.restoreView(gallery, !focus ? returning.changes.background : undefined);
    const [key, value] = Object.entries(returning.changes)[0];
    const choice = typeof focus === 'object' ? focus : { key, value };
    const layoutFocus = layout.open ? [...layout.querySelectorAll('[data-preference]')]
      .find(item => item.dataset.preference === choice.key && item.value === choice.value) : undefined;
    const active = focus === 'close' ? close : focus === 'layout' ? layout.querySelector('summary')
      : (typeof focus === 'object' ? layoutFocus : galleryFocus ?? layoutFocus);
    returning.owner = this;
    this.appearanceActions.status.textContent = this.t('appearance_saved');
    this.applyPreferences();
    active?.focus({ preventScroll:true });
    modalBody.scrollTop = scrollTop;
  }

  async saveAppearance(actions, direct) {
    const throughGallery = direct?.background !== undefined;
    const result = (applied, feedback = '') => {
      if (!throughGallery && actions) actions.status.textContent = feedback;
      return { applied, feedback };
    };
    if (!actions || this.appearanceSave) return { applied:false, feedback:'' };
    if (!this._hass?.user?.is_admin) return result(false, this.t('setup_storage'));
    if (isConfigurationOffline(this._hass)) return result(false, this.t('connection_lost'));
    const changes = direct ?? this.appearanceChanges();
    const config = this.config;
    const previousPreferences = { ...this.preferences };
    const entries = Object.entries(changes);
    if (!entries.length || direct && entries.every(([key, value]) =>
      config[key] === value && !Object.hasOwn(previousPreferences, key))) return result(true);

    const pathname = location.pathname;
    const href = location.href;
    const userId = this._hass?.user?.id;
    const { modal } = this.nodes;
    const currentView = () => this.isConnected && this.config === config && this.panel === actions.panel &&
      modal.open && !modal.hasAttribute('data-closing') && href === location.href &&
      this._hass?.user?.is_admin && this._hass.user.id === userId && !isConfigurationOffline(this._hass) &&
      (!direct || this.canSyncAppearance());
    this.appearanceSave = actions;
    actions.status.textContent = throughGallery ? '' : this.t('setup_saving');
    this.applyPreferences();
    let prepared;
    let returning;
    const wallpaper = this.wallpaper;
    try {
      const current = await loadConfiguration(this._hass, pathname);
      if (!currentView()) return result(false);
      const shared = config.sharedWallpapers.find(item => item.id === changes.background);
      if (direct && current.strategy.appearance_sync !== true ||
          shared && !normalizeSharedWallpapers(current.strategy.shared_wallpapers)
            .some(item => item.id === shared.id && item.path === shared.path)) {
        throw Object.assign(new Error('Household appearance changed'), { code:'setup_conflict' });
      }
      const drafts = setupDraftStore(this.ownerDocument.defaultView);
      if (direct && drafts.restore(userId, current)) return result(false, this.t('appearance_finish_draft'));
      if (direct && shared && this.activeWallpaper !== shared.id) {
        try { prepared = await wallpaper?.prepareSharedPhoto(shared.id); } catch {}
        if (!prepared) return result(false, this.t('appearance_photo_unavailable'));
        if (!currentView()) return result(false);
        if (drafts.get(userId, current.urlPath)) return result(false, this.t('appearance_finish_draft'));
      }
      if (entries.some(([key, value]) => current.strategy[key] !== value)) {
        const saved = await saveConfiguration(this._hass, current, { ...current.strategy, ...changes },
          { shouldSave: () => {
            if (!currentView()) return false;
            if (direct) returning = this.keepAppearanceOnRefresh(config, userId, changes);
            return true;
          } });
        if (!saved) return result(false);
      }
      if (!this.isConnected || this.config?.storageKey !== config.storageKey || pathname !== location.pathname) {
        if (this._hass?.user?.id === userId) {
          clearSavedAppearanceOverrides(this.ownerDocument.defaultView, config, previousPreferences, entries);
        }
        return result(true);
      }
      if (this.config === config) Object.assign(config, changes);
      for (const [key, value] of entries) {
        if (this.preferences[key] === (direct ? previousPreferences[key] : value)) delete this.preferences[key];
      }
      if (prepared && this.wallpaper === wallpaper && !this.preferences.background &&
          this.config.background === changes.background && prepared.apply()) this.activeWallpaper = changes.background;
      this.persistPreferences();
      return result(true, this.t('appearance_saved'));
    } catch (error) {
      if (returning) forgetAppearanceReturn(this.ownerDocument.defaultView, returning);
      return result(false, this.configurationErrorText(error));
    } finally {
      prepared?.dispose();
      this.appearanceSave = undefined;
      if (this.isConnected && this.panel?.type === 'settings') this.applyPreferences();
    }
  }

  model(config, options) {
    try {
      // Cover rails retain their controls in a disabled state when a registry update hides them.
      const hidden = domainFor(config) !== 'cover' && !this.entityVisible(config.entity);
      const model = getDeviceModel(hidden ? { ...config, role:'status' } : config,
        this._hass?.states ?? {}, Date.now(), options);
      const defaultIcon = model.domain === 'media_player' && model.attributes.device_class === 'tv'
        ? 'mdi:television' : DEVICE_ICONS[model.kind || model.domain];
      return { ...model, available: model.available && !hidden, icon: validIcon(model.icon, defaultIcon) };
    }
    catch {
      return { ...config, name: config.name || config.entity, icon: validIcon(config.icon),
        actions: {}, attributes: {}, state: 'unavailable', available: false };
    }
  }

  buildToolbar() {
    const settings = this.config;
    const automatic = automaticToolbarKinds(settings.context);
    const items = settings.toolbar?.filter(item => !item.placement) ?? automatic.map(kind => ({
      kind, icon: toolbarIcons[kind], ...(kind === 'presence' && { presence_dynamic_icon: true }),
      ...settings.toolbar_overrides[kind], automatic: true,
    }));
    if ((settings.fullscreen || settings.page) && !items.some(item => item.kind === 'settings')) {
      items.push({ kind: 'settings', icon: toolbarIcons.settings, adminOnly: !settings.fullscreen });
    }
    this.nodes.toolbarActions.replaceChildren();
    this.toolbarViews = items.map(item => {
      const { kind } = item;
      const name = item.label || this.t(kind);
      const entities = item.sections?.flatMap(section => section.entities) ?? item.entities ??
        (item.calendar_agenda ? [] : kind === 'overview' ? settings.overview : settings.context[kind] ?? []);
      const panel = { ...item, name, entities };
      const presenceIds = kind === 'presence' ? [...new Set(entities.filter(entry => {
        const domain = domainFor(entry);
        return domain === 'person' || (domain === 'device_tracker' && entry.role !== 'person');
      }).map(entry => entry.entity))] : [];
      if (item.presence_dynamic_icon) panel.icon = presenceIcons[0];
      const element = homeButton('chrome-button', name, panel.icon);
      element.dataset.role = kind;
      if (kind !== 'link') {
        element.setAttribute('aria-haspopup', 'dialog');
        if (settings.page) this.preserveToolbarPress(element, panel);
      }
      const badge = ['presence', 'activity'].includes(kind) ? make('span', 'badge') : null;
      if (badge) {
        badge.hidden = true;
        badge.setAttribute('aria-hidden', 'true');
        element.append(badge);
      }
      element.onclick = activation => {
        if (this.homeEditing) return;
        if (kind === 'link') return location.assign(item.path);
        this.openPanel(kind, element, undefined, undefined, panel, undefined, { activation });
      };
      const discovered = kind === 'overview' ? settings.overview : settings.context[kind];
      const missingContent = !settings.toolbar && (kind === 'overview' || contextKeys.includes(kind)) &&
        !toolbarPanelHasContents(settings.toolbar_overrides[kind], discovered);
      this.nodes.toolbarActions.append(element);
      return { kind, element, badge, missingContent, panel, presenceIds };
    });
    this.screensToolbar = undefined;
    if (settings.page) this.mountScreensButton();
  }

  canEditHome() {
    return this.config?.page === true && this._hass?.user?.is_admin === true;
  }

  async beginHomeEditing(control, { roomId, activation, guided = false, retainPanel = false } = {}) {
    if (!this.canEditHome() || this.homeEditing || (this.canSyncAppearance() && this.appearanceSave)) return;
    const panel = this.panel;
    const userId = this._hass.user.id;
    const epoch = this.setupAuthorityEpoch;
    const view = this.ownerDocument.defaultView;
    const drafts = setupDraftStore(view);
    const path = view.location.pathname;
    const current = () => control.isConnected && this.panel === panel && !this.nodes.modal.hasAttribute('data-closing') &&
      view.location.pathname === path && this.setupAuthorityEpoch === epoch &&
      this._hass?.user?.id === userId && this.canEditHome();
    control.disabled = true;
    try {
      let base = await loadConfiguration(this._hass, path);
      const pending = drafts.get(userId, base.urlPath)?.pendingSave;
      if (pending) {
        await pending.catch(() => {});
        base = await loadConfiguration(this._hass, path);
      }
      if (!current() || (this.canSyncAppearance() && this.appearanceSave)) return;
      this.homeSession = drafts.restore(userId, base) ?? { base, draft: base.strategy };
      this.homeSession.undo ??= [];
      this.homeEditGuided = guided;
      if (!roomId && panel && !retainPanel) this.dismissPanel({ immediate: true, restoreFocus: false });
      this.setHomeEditing(true, { focus: !roomId && !retainPanel });
      if (roomId) this.openRoomForEditing(roomId, this.roomViews.get(roomId)?.editActions?.firstElementChild, activation);
      return this.homeEditing;
    } catch (error) {
      if (current()) this.announce(this.configurationErrorText(error));
    } finally {
      control.disabled = false;
    }
  }

  buildHomeEditBar() {
    const n = this.nodes;
    const add = homeButton('control-button', this.t('home_edit_add_room'), 'mdi:plus');
    const rooms = homeButton('control-button', this.t('home_edit_manage_rooms'), 'mdi:home-edit-outline');
    const settings = homeButton('control-button', this.t('home_edit_settings'), 'mdi:tune-variant');
    const done = homeButton('control-button', this.t('home_edit_done'), 'mdi:check');
    const undo = homeButton('control-button home-edit-undo', this.t('home_edit_undo'), 'mdi:undo-variant');
    for (const [control, role, key] of [[add, 'add', 'home_edit_add_room'],
      [rooms, 'rooms', 'home_edit_manage_rooms'], [settings, 'settings', 'home_edit_settings'],
      [done, 'done', 'home_edit_done']]) {
      control.dataset.role = 'home-edit-' + role;
      control.append(make('span', 'home-edit-full-label', this.t(role === 'settings' ? 'home_edit_settings_short' : key)));
      if (role === 'add' || role === 'rooms') {
        const compactLabel = make('span', 'home-edit-compact-label',
          this.t(role === 'add' ? 'home_edit_add_short' : 'home_edit_rooms_short'));
        compactLabel.setAttribute('aria-hidden', 'true');
        control.append(compactLabel);
      }
    }
    add.setAttribute('aria-haspopup', 'dialog');
    rooms.setAttribute('aria-haspopup', 'dialog');
    settings.setAttribute('aria-haspopup', 'dialog');
    add.onclick = activation => this.openHomeEditor(add, activation, { create: true });
    rooms.onclick = activation => this.openHomeEditor(rooms, activation, { manage: true });
    settings.onclick = activation => this.openHomeEditor(settings, activation);
    done.onclick = activation => {
      if (this.homeEditDraft()) this.openHomeEditor(done, activation, { review: true, autoSave: true });
      else this.setHomeEditing(false);
    };
    undo.onclick = () => this.undoHomeChange();
    n.homeEditUndo = undo;
    n.homeEditDone = done.lastElementChild;
    n.homeEditGuide = make('p', 'home-edit-guide', this.t('home_edit_guide'));
    n.homeEditBar.insertBefore(n.homeEditGuide, n.homeEditActions);
    n.homeEditAdd = add;
    n.homeEditActions.replaceChildren(add, rooms, settings, undo, done);
    n.homeEditBar.append(n.discoveryEntry);
  }

  setHomeEditing(enabled, { focus = true } = {}) {
    const editing = enabled && this.canEditHome();
    if (this.homeEditing === editing) return;
    this.homeEditing = editing;
    if (editing && this.homeSession && this.homeEditDraft()) this.refreshHomeDraft({ roomPopup: false });
    else if (!editing && this.config.rooms !== this.savedHomeRooms) this.paintHomeRooms(this.savedHomeRooms);
    else this.syncHomeEditing();
    if (!editing) {
      this.homeSession = undefined;
      this.homeEditGuided = false;
      this.homeEditPreviewPending = false;
    }
    if (focus) {
      const control = editing ? this.nodes.homeEditAdd
        : this.toolbarViews.find(view => view.kind === 'settings' && !view.element.hidden)?.element;
      control?.focus({ preventScroll: true });
    }
  }

  syncHomeEditing() {
    const editing = Boolean(this.homeEditing);
    const n = this.nodes;
    n.shell.toggleAttribute('data-home-editing', editing);
    n.homeEditBar.hidden = !editing;
    n.toolbarActions.inert = editing;
    if (editing && !n.homeEditAdd) this.buildHomeEditBar();
    this.updateHomeEditCaption();
    for (const view of this.roomViews.values()) {
      if (editing && !view.editActions) {
        view.editActions = this.buildRoomEditActions(view);
        const shortcuts = this.buildShortcutEditor(view.room);
        view.shortcutEditor = shortcuts.row;
        view.shortcutManage = shortcuts.manage;
        if (shortcuts.manage) view.article.append(shortcuts.manage);
        view.article.append(shortcuts.row, view.editActions);
      }
      if (view.editActions) view.editActions.hidden = !editing;
      const editsProperties = editing && view.room.id !== this.config.homeDiscovery?.unassignedRoom;
      view.heading.inert = editing && !editsProperties;
      view.heading.toggleAttribute('data-edit-properties', editsProperties);
      label(view.heading, editsProperties ? this.t('home_edit_room_options') + ' · ' + view.room.name : view.room.name);
      view.quick.inert = editing;
      if (view.shortcutEditor) view.shortcutEditor.hidden = !editing || !view.shortcutEditor.childElementCount;
      if (view.shortcutManage) view.shortcutManage.hidden = !editing;
      if (view.turnOff) view.turnOff.inert = editing;
    }
    this.updateEmptySetup();
  }

  updateEmptySetup() {
    this.nodes.emptySetup.hidden = this.homeEditing || !this.config.setupRoomsOnEmpty ||
      this.roomViews.size > 0 || !this.canEditHome();
  }

  homeEditDraft() {
    if (!this.canEditHome()) return;
    const view = this.ownerDocument.defaultView;
    return setupDraftStore(view).get(this._hass.user.id, view.location.pathname.split('/')[1]);
  }

  updateHomeEditCaption() {
    const caption = this.t('home_edit_mode');
    const draft = Boolean(this.homeEditDraft());
    this.updateHomeEditResume();
    const pending = this.homeEditing && draft;
    this.nodes.homeEditBar.toggleAttribute('data-dirty', pending);
    setText(this.nodes.homeEditCaption, pending ? caption + ' · ' + this.t('home_edit_unsaved') : caption);
    if (this.nodes.homeEditGuide) this.nodes.homeEditGuide.hidden = !this.homeEditGuided || pending || !this.roomViews.size;
    if (this.nodes.homeEditUndo) this.nodes.homeEditUndo.disabled = !this.homeSession?.undo?.length;
  }

  updateHomeEditResume() {
    const { resumeDraft } = this.nodes;
    const draft = !this.homeEditing && this.homeEditDraft();
    resumeDraft.hidden = !draft || Boolean(draft.pendingSave);
    if (!resumeDraft.hidden) {
      const caption = this.t('home_edit_resume');
      if (resumeDraft.getAttribute('aria-label') !== caption) label(resumeDraft, caption);
      setText(resumeDraft.lastElementChild, caption);
    }
  }

  previewHomeRooms(strategy) {
    const raw = generateDashboard(strategy, this._hass).views[0].cards[0];
    return normalizeDashboardConfig(raw).rooms;
  }

  paintHomeRooms(rooms) {
    const scroll = this.nodes.roomScroll.scrollTop;
    this.config.rooms = rooms;
    this.nodes.shell.style.setProperty('--bayit-room-rows', String(Math.max(1, Math.ceil(rooms.length / 2))));
    this.nodes.shell.style.setProperty('--bayit-room-rows-wide', String(Math.max(1, Math.ceil(rooms.length / 4))));
    this.buildRooms();
    this.syncHomeEditing();
    this.applyPreferences();
    this.update();
    this.nodes.roomScroll.scrollTop = scroll;
  }

  refreshHomeDraft({ roomPopup = true, focus, retainEditor = false, editor } = {}) {
    const session = this.homeSession;
    if (!session || !this.homeEditing) return;
    const roomId = roomPopup && this.panel?.editRoom && this.panel.room.id;
    const scroll = this.nodes.modalBody.scrollTop;
    this.paintHomeRooms(this.homeEditDraft() ? this.previewHomeRooms(session.draft) : this.savedHomeRooms);
    if (roomId) {
      const room = this.roomViews.get(roomId)?.room;
      if (!room) return this.dismissPanel({ immediate: true });
      this.panel.room = room;
      if (roomPopup === 'metadata' || roomPopup === 'organizer' || retainEditor) {
        const { modal, modalTitle, modalHeadingActions, content } = this.nodes;
        modal.setAttribute('aria-label', room.name);
        modalTitle.replaceChildren(icon(room.icon, true), room.name);
        const undo = modalHeadingActions.querySelector('[data-role=room-undo]');
        if (undo) undo.disabled = !session.undo.length;
        if (retainEditor && focus?.startsWith('device:')) {
          const entity = focus.slice('device:'.length);
          const device = room.entities.find(item => item.entity === entity);
          if (device) {
            for (const view of this.deviceViews.values()) {
              if (view.config.entity === entity && view.room) view.config = device;
            }
            const control = [...content.querySelectorAll('[data-edit-focus]')]
              .find(item => item.dataset.editFocus === focus);
            if (control) label(control, this.t('home_edit_edit_device').replace('{name}', device.room_name || device.name || entity));
            this.updateDevices();
          }
        }
        return;
      }
      this.paintRoomDraft(room, { editor });
      this.nodes.modalBody.scrollTop = focus === 'room-properties' ? 0 : scroll;
      if (focus) {
        const control = [...this.nodes.content.querySelectorAll('[data-edit-focus]')]
          .find(element => element.dataset.editFocus === focus);
        if (control) {
          revealWithinScroll(this.nodes.modalBody, control);
          control.focus({ preventScroll: true });
        }
      }
    } else if (focus) {
      [...this.nodes.rooms.querySelectorAll('[data-edit-focus]')]
        .find(control => control.dataset.editFocus === focus)?.focus({ preventScroll: true });
    }
  }

  recordHomeDraft(session, next, { repaint = true, coalesce, ...preview } = {}) {
    if (session.pendingSave || JSON.stringify(session.draft) === JSON.stringify(next)) return false;
    session.undo ??= [];
    if (!coalesce || session.lastCoalesce !== coalesce || !session.undo.length) {
      session.undo.push(session.draft);
      if (session.undo.length > 40) session.undo.shift();
    }
    session.lastCoalesce = coalesce;
    session.draft = next;
    this.rememberHomeDraft(session);
    if (repaint) this.refreshHomeDraft(preview);
    return true;
  }

  rememberHomeDraft(session) {
    const drafts = setupDraftStore(this.ownerDocument.defaultView);
    const userId = this._hass?.user?.id;
    if (JSON.stringify(session.draft) === JSON.stringify(session.base.strategy)) {
      drafts.remove(userId, session.base.urlPath, session);
    } else drafts.remember(userId, session);
    this.updateHomeEditCaption();
  }

  applyInlineEdit(action, focus, options) {
    const session = this.homeSession;
    if (!session || !this.homeEditing || !this.canEditHome()) return false;
    return this.recordHomeDraft(session, action(session.draft), { ...options, focus });
  }

  undoHomeChange() {
    const session = this.homeSession;
    if (!this.homeEditing || !this.canEditHome() || !session?.undo?.length || session.pendingSave) return;
    const organizer = this.panel?.roomOrganizer?.snapshot();
    session.draft = session.undo.pop();
    session.lastCoalesce = undefined;
    this.rememberHomeDraft(session);
    this.refreshHomeDraft({ editor: organizer && { organizer } });
    if (this.panel?.editRoom) {
      const undo = this.nodes.modalHeadingActions.querySelector('[data-role=room-undo]');
      if (undo && !undo.disabled) undo.focus({ preventScroll: true });
      else this.panel.roomOrganizer?.focus();
    }
  }

  openRoomForEditing(roomId, source, activation, editor) {
    if (!this.homeEditing || !this.homeSession || !this.canEditHome()) return;
    const room = this.roomViews.get(roomId)?.room;
    if (room) this.openPanel('room', source, room, undefined, undefined, undefined,
      { activation, editRoom: true, roomEditor: editor });
  }

  openHomeEditor(source, activation, setupTarget) {
    if (!this.homeEditing || !this.canEditHome()) return;
    const setupTitle = setupTarget?.create ? this.t('home_edit_add_room')
      : setupTarget?.manage ? this.t('home_edit_manage_rooms')
        : setupTarget?.focus === 'contents' ? source.getAttribute('aria-label') : undefined;
    this.openSetup(source, { activation, setupTarget, setupTitle });
  }

  entityVisible(entity) {
    return isVisibleEntity(entity, this._hass?.states ?? {}, this._hass?.entities, this.config.hiddenEntities);
  }

  deviceActionVisible(config, id) {
    const effectSource = id === 'set_effect' && config.light_mode_source?.apply_effects && config.light_mode_source.entity;
    if (routesFixedLightColor(config, id) &&
        (!this.entityVisible(config.light_mode_source.entity) || !this.entityVisible(config.light_mode_source.fixed_color_script) ||
          !availableLightFixedColorScript(this._hass, config, this.scriptRegistry.get(config.light_mode_source.fixed_color_script)))) return false;
    return id === 'more_info' || (canSendDeviceCommands(this._hass) && this.entityVisible(config.entity) &&
      (!effectSource || this.entityVisible(effectSource)));
  }

  quickCommand(config, model) {
    const { domain, state } = model;
    let action;
    if (domain === 'cover') action = this.coverIsMoving(model)
      ? 'stop' : state === 'open' ? 'close' : state === 'closed' ? 'open' : undefined;
    else if (domain === 'lock') action = state === 'locked' ? 'unlock' : state === 'unlocked' ? 'lock' : undefined;
    else if (powerDomains.has(domain) && !config.kind) action = state === 'off' ? 'turn_on' : 'turn_off';
    if (action && model.actions[action] && canSendDeviceCommands(this._hass)) return action;
  }

  quickAction(config, source, room, { details = true, shortcutCurrent } = {}) {
    const model = this.model(config);
    const action = this.quickCommand(config, model);
    if (action) {
      this.requestAction(config, action, undefined, source, { confirmShortcut: model.domain === 'lock', shortcutCurrent });
    } else if (details) this.openDeviceDetails(config, source, room);
  }

  homeShortcutPowerAction(config) {
    if (!canSendDeviceCommands(this._hass) || !isVisibleEntity(config.entity, this._hass?.states ?? {}, this._hass?.entities, this.config.hiddenEntities)) return;
    if (config.room_boiler_quick_power) return this.roomPowerTileAction(config);
    if (config.home_heater_shortcut) return homeHeaterPowerAction(this._hass, config);
    const action = roomClimatePowerAction(this.model(config));
    if (climatePowerServiceRegistered(this._hass, action)) return action;
  }

  roomPowerTileAction(config, reported = null) {
    if (config.room_boiler_quick_power) {
      const model = this.model(config, { roomBoilerQuickPower: true });
      const { states = {}, entities } = this._hass ?? {};
      if (isVisibleEntity(config.entity, states, entities, this.config.hiddenEntities) &&
          isVisibleEntity(model.timer?.entity ?? '', states, entities, this.config.hiddenEntities)) {
        return roomBoilerQuickPowerAction(this._hass, model);
      }
      return;
    }
    const model = reported ?? this.model(config);
    if (!model.available || !['on', 'off'].includes(model.state)) return;
    const next = model.state === 'off' ? 'turn_on' : 'turn_off';
    if (model.actions[next]) return next;
  }

  openDeviceDetails(config, source, room) {
    if (room) this.openPanel('device', source, room, config.entity);
    else this.moreInfo(config, source);
  }

  shortcutDetailDestination(config, room) {
    const route = room.shortcutDetailRoutes?.[config.entity];
    if (route === 'native') return { native: true };
    const panel = route && this.popupToolbar(route.slice('panel:'.length));
    if (panel && panel.kind !== 'settings' && panel.placement !== 'settings') return { panel };
    const alternate = room.shortcutDetailEntities[config.entity];
    const device = alternate && this.entityVisible(alternate) && room.entities.find(item => item.entity === alternate);
    return { device: device || config };
  }

  openShortcutDetails(config, source, room) {
    const active = () => this.isConnected && source.isConnected && this.roomViews.get(room.id)?.room === room;
    if (!active() || !this.entityVisible(config.entity)) return;
    const { native, panel, device } = this.shortcutDetailDestination(config, room);
    if (native) this.moreInfo(config, source, { shortcutActive: active });
    else if (panel) this.openPanel(panel.kind, source, undefined, undefined, panel);
    else this.openDeviceDetails(device, source, room);
  }

  describeShortcut(control, config, model, room, stale, powerAction) {
    const { el, powerConfig, details } = control;
    const name = model.name || config.name || config.entity;
    const none = this.t('shortcut_guide_none');
    const ownDetails = this.t('shortcut_guide_details');
    const action = stale ? undefined : powerConfig ? powerAction : this.quickCommand(config, model);
    const destination = !stale && details ? this.shortcutDetailDestination(config, room) : null;
    let hold = none;
    if (destination?.native) hold = this.t('shortcut_guide_native');
    else if (destination?.panel) {
      const panel = destination.panel;
      hold = this.t('shortcut_guide_open_named').replace('{name}', () => panel.name || panel.label || this.t(panel.kind));
    } else if (destination?.device) {
      const target = destination.device;
      hold = target === config ? ownDetails : this.t('shortcut_guide_open_named')
        .replace('{name}', () => target.popup_name || target.name || this.model(target).name);
    }
    const actionModel = action && model.actions[action];
    const confirmation = Boolean(action && (model.domain === 'lock' || actionModel?.requiresConfirmation));
    const opensDetails = !stale && !action && details;
    const tap = action ? (confirmation ? this.t('shortcut_guide_confirm').replace('{action}', this.actionLabel(action))
      : this.actionLabel(action)) : opensDetails ? (powerConfig ? hold : ownDetails) : none;
    const tapKind = confirmation || opensDetails ? 'panel' : action ? 'command' : 'none';
    if (el.dataset.shortcutTap !== tapKind) el.dataset.shortcutTap = tapKind;
    const description = this.t('shortcut_guide_description')
      .replace('{tap}', () => tap).replace('{hold}', () => hold);
    if (el.getAttribute('aria-description') !== description) el.setAttribute('aria-description', description);
    const tooltip = el.getAttribute('aria-label') + '\n' + description;
    if (el.title !== tooltip) el.title = tooltip;
    control.gestures = { name, tap, hold };
  }

  coverIsMoving(model) {
    return model.available && (coverMovingStates.has(model.state) || movement.has(this.pending.get(model.entity)?.id));
  }

  coverFeedback(model, pending) {
    if (model.domain !== 'cover' || !model.available) return null;
    if (coverMovingStates.has(model.state)) return { direction: model.state };
    if (pending?.coverDirection) return {
      direction: pending.coverDirection, requestLabel: this.t(pending.coverDirection + '_requested'),
    };
    return null;
  }

  buildRooms() {
    const n = this.nodes;
    this.applianceObserver?.disconnect();
    this.applianceRoomsInView.clear();
    this.roomViews.clear();
    n.rooms.replaceChildren();
    for (const room of this.config.rooms) {
      const article = make('article', 'room');
      article.dataset.room = room.id;
      const heading = button('room-title');
      label(heading, room.name);
      const editGlyph = icon('mdi:pencil-outline', true);
      editGlyph.className = 'room-title-edit-icon';
      editGlyph.setAttribute('aria-hidden', 'true');
      const count = make('span', 'room-count');
      count.setAttribute('aria-hidden', 'true');
      const name = make('span', 'room-name', room.name);
      heading.append(icon(room.icon, true), name, count, editGlyph);
      const openRoom = activation => {
        if (!this.homeEditing) this.openPanel('room', heading, room, undefined, undefined, undefined, { activation });
      };
      heading.onclick = activation => {
        if (heading.hasAttribute('data-edit-properties')) {
          this.openRoomForEditing(room.id, heading, activation, { properties: true });
        } else openRoom(activation);
      };
      bindDeviceDetails(heading, activation => {
        if (!n.modal.open) openRoom(activation);
      }, { pointerSurface: article });
      article.onclick = event => {
        if (!event.target.closest('button')) openRoom(event);
      };
      const status = make('div', 'room-status-strip');
      const temperature = roomBadge('temperature', 'mdi:thermometer');
      const activity = roomBadge('activity', 'mdi:timer-outline');
      const availability = roomBadge('availability', 'mdi:alert-circle-outline');
      const boilerActivity = room.activities.find(item => item.kind === 'boiler');
      const appliances = room.activities.filter(item => item !== boilerActivity).map(mapping => ({
        mapping, badge: roomBadge(mapping.kind, activityKinds[mapping.kind].icon),
      }));
      status.append(temperature.element, activity.element, ...appliances.map(item => item.badge.element), availability.element);
      const quick = make('div', 'quick');
      const shortcut = new Map();
      for (const config of roomShortcutDevices(room)) {
        const el = homeButton('quick-button', config.name || config.entity, config.icon);
        el.dataset.entity = config.entity;
        const marker = make('span', 'shortcut-tap-chevron');
        marker.setAttribute('aria-hidden', 'true');
        el.append(marker);
        const details = !room.shortcutNoDetails?.has(config.entity);
        let powerConfig;
        if (room.shortcutPower.has(config.entity)) {
          const flag = config.kind === 'heater' ? 'home_heater_shortcut'
            : domainFor(config) === 'climate' ? 'room_climate_power' : 'room_boiler_quick_power';
          powerConfig = { ...config, [flag]: true };
        }
        const shortcutCurrent = () => this.isConnected && el.isConnected && !this.nodes.modal.open && !this.homeEditing &&
          this.roomViews.get(room.id)?.shortcut.get(config.entity)?.el === el && this.entityVisible(config.entity);
        const showDetails = () => {
          if (shortcutCurrent()) this.openShortcutDetails(config, el, room);
        };
        if (powerConfig) {
          let armedAction;
          bindDeviceDetails(el, () => {
            armedAction = undefined;
            showDetails();
          }, { holdOnRelease: true, requireShortTap: true, activationStart: () => { armedAction = el.dataset.action ?? ''; } });
          el.onclick = () => {
            if (!shortcutCurrent()) return;
            const armed = armedAction ?? el.dataset.action;
            armedAction = undefined;
            const action = this.homeShortcutPowerAction(powerConfig);
            if (action && action === armed && action === el.dataset.action) {
              this.requestAction(powerConfig, action, undefined, el, {
                roomPowerTile: powerConfig.room_boiler_quick_power, shortcutCurrent,
              });
            } else if (!action) showDetails();
          };
        } else {
          el.onclick = () => {
            if (shortcutCurrent()) this.quickAction(config, el, room, { details, shortcutCurrent });
          };
          bindDeviceDetails(el, details ? showDetails : undefined, { holdOnRelease: true });
        }
        shortcut.set(config.entity, { el, powerConfig, details });
        quick.append(el);
      }
      article.append(status, quick, heading);
      let turnOff;
      if (room.turnOff?.length) {
        turnOff = homeButton('room-turn-off', this.t('turn_off_room').replace('{name}', room.name), room.icon);
        turnOff.onclick = () => {
          if (!this.homeEditing) this.turnOffRoom(room);
        };
        article.append(turnOff);
      }
      n.rooms.append(article);
      this.roomViews.set(room.id, {
        room, article, heading, name, count, turnOff, quick, temperature, activityBadges: [activity],
        activityAnchor: appliances[0]?.badge.element ?? availability.element, appliances, boilerActivity, availability, shortcut,
      });
      if (this.isConnected && (appliances.length || boilerActivity)) this.applianceObserver?.observe(article);
    }
    n.roomScroll.hidden = this.roomViews.size === 0;
    n.empty.hidden = !n.roomScroll.hidden;
  }

  buildRoomEditActions({ room, article }) {
    const actions = make('div', 'room-edit-actions');
    actions.hidden = true;
    const unassigned = this.config.homeDiscovery?.unassignedRoom;
    const wording = room.id === unassigned ? homeDiscoveryTitle(this.config.locale) : this.t('home_edit_room_devices');
    const edit = homeButton('room-edit-button', wording + ' · ' + room.name,
      room.id === unassigned ? 'mdi:home-search-outline' : 'mdi:pencil-outline');
    edit.append(make('span', '', wording));
    edit.setAttribute('aria-haspopup', 'dialog');
    edit.dataset.editFocus = 'room:' + room.id;
    edit.onclick = activation => room.id === unassigned ? this.openHomeDiscovery(edit, activation)
      : this.openRoomForEditing(room.id, edit, activation);
    actions.append(edit);
    if (room.id !== unassigned) actions.append(this.makeReorderHandle({
      item: article, id: room.id, name: room.name, focus: 'reorder-room:' + room.id,
      entries: () => [...this.roomViews.values()].filter(view => view.room.id !== unassigned)
        .map(view => ({ id: view.room.id, node: view.article })),
      move: reorderHomeRooms,
    }));
    return actions;
  }

  makeReorderHandle({ item, id, name, entries, move, focus, glyph = 'mdi:drag' }) {
    const handle = homeButton('control-button home-reorder', this.t('home_edit_move').replace('{name}', name), glyph);
    handle.dataset.dragLabel = name;
    handle.dataset.editFocus = focus;
    handle.setAttribute('aria-keyshortcuts', 'ArrowLeft ArrowRight ArrowUp ArrowDown');
    bindHomeReorder(handle, {
      item, id, items: entries,
      onMove: (source, target) => {
        const order = entries().map(entry => entry.id);
        const next = moveHomeItem(order, source, target);
        if (next !== order && this.applyInlineEdit(strategy => move(strategy, next), focus)) {
          this.announce(this.t('home_edit_moved').replace('{name}', name));
        }
      },
      keyboardTarget: key => {
        const cells = entries();
        const index = cells.findIndex(entry => entry.id === id);
        if (index < 0) return undefined;
        if (key === 'ArrowLeft' || key === 'ArrowRight') {
          const rtl = getComputedStyle(item.parentElement).direction === 'rtl';
          return cells[index + ((key === 'ArrowLeft') === rtl ? 1 : -1)]?.id;
        }
        const up = key === 'ArrowUp';
        const search = up ? cells.slice(0, index).reverse() : cells.slice(index + 1);
        const bounds = item.getBoundingClientRect();
        return search.find(entry => {
          const next = entry.node.getBoundingClientRect();
          return (up ? next.bottom <= bounds.top : next.top >= bounds.bottom) &&
            Math.abs(next.left - bounds.left) < Math.max(10, bounds.width / 2);
        })?.id ?? cells[index + (up ? -1 : 1)]?.id;
      },
    });
    return handle;
  }

  buildShortcutEditor(room) {
    const row = make('div', 'home-shortcut-edit');
    row.setAttribute('aria-label', this.t('home_edit_shortcuts'));
    const entries = () => Array.from(row.querySelectorAll('[data-shortcut-edit]'),
      node => ({ id: node.dataset.shortcutEdit, node }));
    for (const device of roomShortcutDevices(room)) {
      const tile = make('div', 'home-shortcut-edit-tile');
      tile.dataset.shortcutEdit = device.entity;
      const name = device.room_name || device.name || device.entity;
      const edit = this.makeReorderHandle({
        item: tile, id: device.entity, name, glyph: device.icon, entries,
        focus: 'reorder-shortcut:' + room.id + ':' + device.entity,
        move: (strategy, next) => setRoomShortcuts(strategy, room, next),
      });
      edit.setAttribute('aria-haspopup', 'dialog');
      edit.setAttribute('aria-label', name + ' · ' + this.t('home_edit_shortcuts'));
      edit.onclick = activation => this.openRoomForEditing(room.id, edit, activation, { device: device.entity });
      tile.append(edit);
      row.append(tile);
    }
    let manage;
    if (room.id !== this.config.homeDiscovery?.unassignedRoom) {
      const caption = this.t('home_edit_manage_shortcuts').replace('{room}', () => room.name);
      manage = homeButton('control-button home-shortcut-manage', caption, 'mdi:view-grid-outline');
      manage.dataset.role = 'edit-room-shortcuts';
      manage.setAttribute('aria-haspopup', 'dialog');
      const count = make('bdi', '', currentRoomShortcuts(room).length + '/' + MAX_ROOM_SHORTCUTS);
      count.dir = 'ltr';
      manage.append(make('span', '', this.t('home_edit_shortcuts')), count);
      manage.onclick = activation => this.openRoomForEditing(room.id, manage, activation, { shortcuts: true });
    }
    return { row, manage };
  }

  addRoomEditLauncher(room) {
    if (!this.canEditHome()) return;
    const unassigned = room.id === this.config.homeDiscovery?.unassignedRoom;
    const control = homeButton('round-action', unassigned ? homeDiscoveryTitle(this.config.locale) : this.t('home_edit_room'),
      unassigned ? 'mdi:home-search-outline' : 'mdi:pencil-outline');
    control.dataset.role = 'room-edit';
    control.onclick = activation => unassigned ? this.openHomeDiscovery(control, activation)
      : void this.beginHomeEditing(control, { roomId: room.id, activation });
    const actions = this.nodes.modalHeadingActions;
    actions.hidden = false;
    actions.append(control);
  }

  editRoomCandidates(room, section) {
    const strategy = this.homeSession.draft;
    const hass = this._hass;
    const areas = new Map(dashboardRoomOptions(strategy, hass).map(item => [item.id, item.name]));
    const members = new Map(room.entities.map(device => [device.entity, device]));
    return selectableRoomEntities(strategy, hass).flatMap(item => {
      const { entity } = item;
      const candidate = members.get(entity) ?? item;
      const state = hass.states[entity];
      const type = domainFor(candidate);
      const naturalGroup = defaultRoomSection(candidate);
      const accepts = !section || section.key === naturalGroup || (section.id &&
        (section.key === 'room_devices' || section.key === 'room_lights' && type === 'switch' ||
          section.key === 'room_weather' && ['sensor', 'weather'].includes(type) ||
          section.key === 'room_garage' && type === 'cover' ||
          section.key === 'room_media' && type === 'media_player' ||
          section.key === 'room_vacuum' && type === 'vacuum'));
      if (!state || !accepts || (members.has(entity) && !room.panelHidden?.has(entity))) return [];
      const registry = hass.entities?.[entity];
      const areaId = registry?.area_id ?? registry?.ai ?? hass.devices?.[registry?.device_id ?? registry?.di]?.area_id ??
        state.attributes?.area_id;
      return [{ entity, name: candidate.room_name || candidate.name || entity,
        icon: candidate.room_icon || candidate.icon || DEVICE_ICONS[type] || 'mdi:devices',
        roomName: areas.get(areaId), suggested: areaId === room.id,
        available: !['unknown', 'unavailable'].includes(state.state) }];
    });
  }

  roomDisplayDevices(room) {
    const strategy = this.homeSession.draft;
    const override = roomEditOverride(strategy, room.id);
    const hiddenMembership = new Set(Array.isArray(override.hidden_entities) ? override.hidden_entities : []);
    const present = room.entities.filter(device => this.entityVisible(device.entity))
      .map(device => ({ ...device, visibleInRoom: !room.panelHidden?.has(device.entity) }));
    if (hiddenMembership.size) {
      const membership = dashboardRoomMemberships(strategy, this._hass, this.config.locale, { includeLocallyHidden: true })
        .find(members => members.id === room.id);
      const eligible = new Set(membership?.entities.filter(entity => hiddenMembership.has(entity)));
      present.push(...selectableRoomEntities(strategy, this._hass).filter(device => eligible.has(device.entity)).map(device => ({
        ...device, visibleInRoom: false,
        room_name: normalizeRoomControlName(override.entity_names?.[device.entity]),
      })));
    }
    return present.map(device => ({
      entity: device.entity, name: device.room_name || device.name || device.entity,
      icon: device.room_icon || device.icon || DEVICE_ICONS[domainFor(device)] || 'mdi:devices',
      visibleInRoom: device.visibleInRoom,
    }));
  }

  paintRoomDraft(room, { editor, focusProperties = false } = {}) {
    const n = this.nodes;
    const panel = this.panel;
    if (!panel?.editRoom || !this.homeSession || !this.canEditHome()) return;
    panel.roomOrganizer = undefined;
    const roomOptions = dashboardRoomOptions(this.homeSession.draft, this._hass);
    const nativeArea = roomOptions.some(item => item.id === room.id && !item.custom);
    const unassigned = this.config.homeDiscovery?.unassignedRoom === room.id;
    n.modal.setAttribute('aria-label', room.name);
    n.modal.setAttribute('data-room-draft', '');
    n.modalTitle.replaceChildren(icon(room.icon, true), room.name);
    const undo = homeButton('round-action', this.t('home_edit_undo'), 'mdi:undo-variant');
    undo.dataset.role = 'room-undo';
    undo.disabled = !this.homeSession.undo.length;
    undo.onclick = () => this.undoHomeChange();
    n.modalHeadingActions.replaceChildren(undo);
    n.modalHeadingActions.hidden = false;
    const change = (action, target, options) => {
      if (this.panel !== panel || !n.modal.open || n.modal.hasAttribute('data-closing')) return false;
      return this.applyInlineEdit(action, target, options);
    };
    const tools = make('div', 'room-draft-tools');
    const slot = make('div', 'room-draft-editor');
    const focusControl = target => [...n.content.querySelectorAll('[data-edit-focus]')]
      .find(control => control.dataset.editFocus === target)?.focus({ preventScroll: true });
    const closeEditor = target => {
      n.content.removeAttribute('data-display-organizing');
      slot.replaceChildren();
      focusControl(target);
    };
    const mount = (component, anchor = tools, focusEditor = true) => {
      anchor.after(slot);
      slot.replaceChildren(component.element);
      if (focusEditor) {
        component.focus();
        const active = this.shadowRoot.activeElement;
        if (slot.contains(active)) revealWithinScroll(n.modalBody, active);
      }
    };
    const picker = (section, anchor, focusEditor) => {
      const target = section ? 'add-group:' + (section.id || section.key) : 'room-add';
      mount(createRoomDevicePicker({
        document: this.ownerDocument, locale: this.config.locale,
        candidates: this.editRoomCandidates(room, section),
        sectionName: section?.title, icon: glyph => icon(glyph, true),
        onCancel: () => closeEditor(target),
        onAdd: entity => {
          if (!this.editRoomCandidates(room, section).some(item => item.entity === entity)) return false;
          return change(strategy => addRoomDevice(strategy, { ...room, nativeArea }, entity, section?.id), 'device:' + entity);
        },
      }), anchor, focusEditor);
    };
    const editDisplay = ({ initialTab = 'room', candidateEntity, fromCard = false, focusEditor = true, initialState } = {}) => {
      n.content.setAttribute('data-display-organizing', '');
      const devices = this.roomDisplayDevices(room);
      const organizer = createRoomVisibilityEditor({
        document: this.ownerDocument, locale: this.config.locale, roomName: room.name,
        devices, initialTab, candidateEntity, initialState, maxShortcuts: MAX_ROOM_SHORTCUTS,
        shortcuts: currentRoomShortcuts(room),
        automaticShortcuts: roomShortcutSettings(this.homeSession.draft, room.id).automatic,
        automaticOrder: () => currentRoomShortcuts({ ...panel.room, shortcuts: undefined }),
        icon: glyph => icon(glyph, true),
        onClose: () => {
          if (fromCard) this.dismissPanel();
          else this.refreshHomeDraft({ focus: 'room-display' });
        },
        onChange: patch => {
          if (this.panel !== panel || !this.homeSession || !this.canEditHome()) return false;
          const current = panel.room;
          const eligible = new Set(this.roomDisplayDevices(current).map(device => device.entity));
          if (patch.visibility?.some(({ entity }) => !eligible.has(entity)) ||
              patch.shortcuts?.some(entity => !eligible.has(entity))) return false;
          return change(strategy => editRoomDisplay(strategy, current, patch), undefined, { roomPopup: 'organizer' });
        },
      });
      panel.roomOrganizer = organizer;
      mount(organizer, tools, focusEditor);
      n.modalBody.scrollTop = 0;
    };
    let showProperties;
    if (!unassigned) {
      const tool = (className, key, glyph) => {
        const caption = this.t(key);
        const control = homeButton(className, caption, glyph);
        control.append(make('span', '', caption));
        return control;
      };
      const display = tool('control-button room-display-entry', 'home_edit_display', 'mdi:view-dashboard-outline');
      display.dataset.role = 'edit-room-display';
      display.dataset.editFocus = 'room-display';
      display.onclick = () => editDisplay();
      tools.append(display);
      const properties = tool('control-button', 'home_edit_room_options', 'mdi:pencil-outline');
      properties.dataset.editFocus = 'room-properties';
      showProperties = () => {
        const room = panel.room;
        const saved = roomEditOverride(this.homeSession.draft, room.id);
        const temperatureCandidates = room.entities.filter(device => device.entity === saved.room_temperature_entity ||
          supportsRoomTemperatureSource(device.entity, this._hass.states[device.entity]?.attributes)).map(device => {
          const record = this._hass.states[device.entity];
          const value = device.entity.startsWith('climate.') ? record?.attributes.current_temperature : record?.state;
          return { entity: device.entity, name: device.room_name || device.name || device.entity,
            valueText: value != null && Number.isFinite(Number(value)) ? value + '°' : undefined };
        });
        mount(createRoomInspector({
          document: this.ownerDocument, locale: this.config.locale,
          current: { name: room.name, icon: room.icon, temperatureEntity: saved.room_temperature_entity },
          icons: Object.entries(ROOM_ICONS).map(([glyph, names]) => ({ icon: glyph, name: names[this.config.locale] })),
          temperatureCandidates, icon: glyph => icon(glyph, true),
          closeLabel: panel.editPropertiesFromHome ? undefined : this.t('back_to_room'),
          onClose: () => {
            if (panel.editPropertiesFromHome) return this.dismissPanel();
            const scroll = panel.roomPropertiesReturnScroll;
            delete panel.roomPropertiesReturnScroll;
            this.paintRoomDraft(panel.room);
            n.modalBody.scrollTop = scroll;
            focusControl('room-properties');
          },
          onChange: (patch, options) => change(strategy => editRoomAppearance(strategy, room.id, patch),
            undefined, { ...options, roomPopup: 'metadata' }),
        }), tools, focusProperties);
      };
      properties.onclick = () => {
        panel.roomPropertiesReturnScroll = n.modalBody.scrollTop;
        n.modalBody.scrollTop = 0;
        this.paintRoomDraft(panel.room, { focusProperties: true });
      };
      const add = tool('control-button', 'home_edit_add_device', 'mdi:plus');
      add.dataset.editFocus = 'room-add';
      add.onclick = () => picker();
      tools.append(properties, add);
    }
    this.roomGraphs?.dispose();
    this.roomGraphs = undefined;
    this.deviceViews.clear();
    this.roomGroupControls = [];
    n.content.removeAttribute('data-display-organizing');
    n.content.setAttribute('data-edit-room', '');
    const propertiesOnly = panel.editPropertiesFromHome || panel.roomPropertiesReturnScroll !== undefined;
    n.content.toggleAttribute('data-room-properties-only', propertiesOnly);
    n.homeEditBar.toggleAttribute('data-room-properties-open', propertiesOnly);
    if (propertiesOnly) {
      n.content.className = 'devices';
      n.content.dataset.room = 'true';
      n.content.replaceChildren(tools, slot);
      showProperties?.();
      return;
    }
    this.buildDevices(room.entities, room);
    if (tools.childElementCount) n.content.prepend(tools, slot);
    else n.content.prepend(slot);
    const devices = new Map(room.entities.map(device => [device.entity, device]));
    const showDeviceEditor = (device, anchor, focusEditor) => {
      mount(this.createRoomDeviceEditor(panel.room, device, change, () => closeEditor('device:' + device.entity),
        () => editDisplay({ initialTab: 'home', candidateEntity: device.entity })), anchor, focusEditor);
    };
    for (const group of n.content.querySelectorAll('.device-group')) {
      const section = { key: group.dataset.group, id: group.dataset.roomSection,
        title: group.querySelector('h3')?.textContent || this.t(group.dataset.group) };
      if (!unassigned) {
        if (!group.querySelector('h3')) group.prepend(make('h3', 'device-group-title', section.title));
        const add = homeButton('round-action room-draft-group-add', this.t('home_edit_add_in').replace('{name}', section.title), 'mdi:plus');
        add.dataset.editFocus = 'add-group:' + (section.id || section.key);
        add.onclick = () => picker(section, add);
        group.prepend(add);
      }
      const entries = () => Array.from(group.querySelectorAll(':scope > [data-entity]'), node => ({ id: node.dataset.entity, node }));
      for (const { id, node } of entries()) {
        const device = devices.get(id);
        if (!device) continue;
        for (const child of node.children) child.inert = true;
        if (unassigned) { node.inert = true; continue; }
        const name = device.room_name || device.name || id;
        const tools = make('div', 'room-device-edit-tools');
        const edit = homeButton('round-action', this.t('home_edit_edit_device').replace('{name}', name), 'mdi:pencil-outline');
        edit.dataset.editFocus = 'device:' + id;
        const editDevice = () => {
          const current = panel.room.entities.find(item => item.entity === id);
          if (current) showDeviceEditor(current, node);
        };
        edit.onclick = editDevice;
        if (node.matches('.device:not(button)')) {
          node.onclick = event => {
            if (!event.target.closest('.room-device-edit-tools, button')) editDevice();
          };
        }
        tools.append(edit, this.makeReorderHandle({
          item: node, id, name, entries, focus: 'reorder-device:' + id,
          move: (strategy, ordered) => reorderRoomDevices(strategy, room, ordered, section.id, entries().map(entry => entry.id)),
        }));
        node.append(tools);
      }
    }
    if (editor?.organizer && !unassigned) {
      editDisplay({ initialState: editor.organizer, fromCard: panel.editShortcutsFromHome, focusEditor: false });
    } else if (editor?.shortcuts && !unassigned) {
      editDisplay({ initialTab: 'home', fromCard: true, focusEditor: false });
    }
    if (editor?.device && !unassigned && devices.has(editor.device)) showDeviceEditor(devices.get(editor.device), tools, false);
  }

  createRoomDeviceEditor(room, device, change, closeEditor, replaceShortcut) {
    const entity = device.entity;
    const element = make('section', 'room-device-inspector');
    const nativeName = device.name || entity;
    const heading = make('h3', '', device.room_name || nativeName);
    const form = make('form', 'room-device-appearance-edit');
    const field = make('label');
    const input = make('input');
    input.maxLength = 80;
    const override = roomEditOverride(this.homeSession.draft, room.id);
    let savedName = normalizeRoomControlName(override.entity_names?.[entity]) || undefined;
    let sharedIcon = normalizeRoomIcon(override.entity_icons?.[entity]);
    let panelIcon = normalizeRoomIcon(override.panel_entity_icons?.[entity]);
    const nativeIcon = entityPresentationIcon(this._hass?.states?.[entity], this._hass?.entities?.[entity]);
    const defaultIcon = this.model(sharedIcon ? { ...device, icon: nativeIcon } : device).icon;
    const graphIcon = normalizeRoomTemperatureGraphColor(device.room_temperature_graph_color) ? 'mdi:thermometer' : undefined;
    const update = (appearance, options) => change(strategy => editRoomDeviceAppearance(strategy, room.id, entity, appearance),
      'device:' + entity, { retainEditor: true, ...options });
    let nameEdit = {};
    const saveName = () => {
      const name = normalizeRoomControlName(input.value) || undefined;
      if (name === savedName || !update({ name }, { coalesce: nameEdit })) return;
      savedName = name;
      setText(heading, name ?? nativeName);
    };
    input.enterKeyHint = 'done';
    input.value = savedName ?? '';
    input.placeholder = nativeName;
    input.onfocus = () => { nameEdit = {}; };
    input.oninput = event => { if (!event.isComposing) saveName(); };
    input.oncompositionend = input.onchange = saveName;
    form.onsubmit = event => {
      event.preventDefault();
      saveName();
      input.blur();
    };
    field.append(make('span', '', this.t('home_edit_device_name')), input);
    const keyboardOptions = {
      document: this.ownerDocument, locale: this.config.locale, renderIcon: glyph => icon(glyph, true),
    };
    const panelKeyboard = createIconKeyboard({
      ...keyboardOptions,
      label: this.t('home_edit_device_panel_icon'),
      value: panelIcon,
      fallback: graphIcon ?? sharedIcon ?? defaultIcon,
      resetLabel: this.t(graphIcon ? 'home_edit_device_default_icon' : 'home_edit_device_inherited_icon'),
      onChange: chosen => {
        saveName();
        if (update({ panelIcon: chosen })) panelIcon = chosen;
        else panelKeyboard.setValue(panelIcon);
      },
    });
    const deviceKeyboard = createIconKeyboard({
      ...keyboardOptions,
      label: this.t('home_edit_device_icon'),
      value: sharedIcon,
      fallback: defaultIcon,
      resetLabel: this.t('home_edit_device_default_icon'),
      onChange: chosen => {
        saveName();
        if (update({ icon: chosen })) {
          sharedIcon = chosen;
          if (!graphIcon) panelKeyboard.setFallback(chosen ?? defaultIcon);
        } else deviceKeyboard.setValue(sharedIcon);
      },
    });
    form.append(field, panelKeyboard.element, deviceKeyboard.element);
    const actions = make('div', 'room-device-inspector-actions');
    const order = currentRoomShortcuts(room);
    const pinned = order.includes(entity);
    const full = !pinned && order.length >= MAX_ROOM_SHORTCUTS;
    const pin = button('control-button', this.t(pinned ? 'home_edit_unpin_shortcut' : full ? 'home_edit_replace_shortcut' : 'home_edit_pin_shortcut'));
    pin.onclick = full ? replaceShortcut : () => change(strategy => setRoomShortcuts(strategy, room, pinned
      ? order.filter(id => id !== entity) : [...order, entity]), 'device:' + entity);
    const hide = button('control-button', this.t(room.panelHidden?.has(entity) ? 'home_edit_show_in_room' : 'home_edit_hide_in_room'));
    hide.onclick = () => change(strategy => editRoomDeviceVisibility(strategy, room.id, entity, room.panelHidden?.has(entity)), 'room-add');
    const close = homeButton('round-action device-inspector-close', this.t('close'), 'mdi:close');
    close.onclick = () => {
      saveName();
      closeEditor();
    };
    const favorite = this.createPin(room, device);
    actions.append(pin, hide);
    if (favorite) actions.append(favorite);
    const header = make('div', 'room-device-inspector-header');
    header.append(heading, close);
    element.append(header, form, actions);
    heading.tabIndex = -1;
    return { element, focus: () => heading.focus({ preventScroll: true }) };
  }

  roomOffTargets(room) {
    const states = this._hass?.states ?? {};
    const devices = room.turnOff.filter(({ entity }) =>
      isVisibleEntity(entity, states, this._hass?.entities, this.config.hiddenEntities));
    return roomShutdownTargets(devices, states);
  }

  async turnOffRoom(room) {
    if (room.turnOff.some(device => this.pending.has(device.entity))) return;
    return this.turnOffEntities(this.roomOffTargets(room), room.name);
  }

  async turnOffEntities(entities, name) {
    if (!canSendDeviceCommands(this._hass) || !entities.length || entities.some(entity => this.pending.has(entity))) return;
    const token = { id: 'turn_off' };
    for (const entity of entities) this.pending.set(entity, token);
    const notice = this.claimCommandNotice();
    const action = this.t(entities.length === 1 ? 'room_group_shutdown_one' : 'room_group_shutdown')
      .replace('{count}', entities.length);
    const show = status => notice(noticeText(key => this.t(key), { name, action, status,
      reason: status === 'unconfirmed' ? 'request_timeout' : undefined }));
    show('sending');
    this.update();
    try {
      show(await this.controller.turnOffRoom(entities));
    } catch {
      show('failed');
    } finally {
      for (const entity of entities) if (this.pending.get(entity) === token) this.pending.delete(entity);
      if (this.isConnected) this.update();
    }
  }

  tone(model) {
    if (!model.available) return 'quiet';
    if (model.domain === 'cover' && ['open','opening','closing'].includes(model.state)) return 'moving';
    if (model.domain === 'climate' && !['heater','boiler'].includes(model.kind) && model.state !== 'off') return 'moving';
    if (model.domain === 'lock' && ['unlocked','unlocking','jammed'].includes(model.state)) return 'critical';
    if (model.timer?.state === 'active' || ['on','playing','cleaning'].includes(model.state) ||
        ['heating','cooling','drying','fan'].includes(model.attributes?.hvac_action)) return 'warm';
    return 'quiet';
  }

  stateLabel(model, surface) {
    if (!model.available) return this.t('unavailable');
    const attrs = model.attributes || {};
    const state = model.state;
    const localized = key => statusNames.has(key) ? this.t(key) : String(key || this.t('unknown'));
    if (model.domain === 'cover') {
      const position = number(attrs.current_position);
      return (state === 'open' ? this.t('opened') : localized(state)) + (position === null ? '' : ' · ' + ltr(position + '%'));
    }
    if (model.domain === 'sensor' && attrs.unit_of_measurement) return ltr(state + ' ' + attrs.unit_of_measurement);
    if (surface === 'overview' && model.domain === 'light' && state === 'on' &&
        Number.isFinite(attrs.brightness) && attrs.brightness >= 0 && attrs.brightness <= 255) {
      return localized(state) + ' · ' + ltr(brightnessPercent(attrs.brightness) + '%');
    }
    if (model.domain === 'climate') {
      const temp = number(attrs.current_temperature);
      const unit = this._hass?.config?.unit_system?.temperature || '°';
      if (!surface) return localized(state) + (temp === null ? '' : ' · ' + ltr(temp + ' ' + unit));
      const shortUnit = unit === '°C' ? '°' : unit;
      const roundTemperature = value => Number.isInteger(value + 0.5) ? 2 * Math.round(value / 2) : Math.round(value);
      const showTemperature = value => ltr(roundTemperature(value) + shortUnit);
      const target = state === 'off' ? null : number(attrs.temperature);
      const targetText = target === null ? '' : this.t('target_short') + ' ' + showTemperature(target);
      if (surface === 'overview') {
        const ambientText = temp === null ? '' : this.t('ambient_short') + ' ' + showTemperature(temp);
        return [localized(state), targetText, ambientText].filter(Boolean).join(' · ');
      }
      return localized(state) + (temp === null ? '' : ' · ' + showTemperature(temp)) +
        (targetText ? ' · ' + targetText : '');
    }
    if (statusNames.has(state)) return localized(state);
    const record = this._hass?.states?.[model.entity];
    return String((record && this._hass?.formatEntityState?.(record)) || state || this.t('unknown'));
  }

  temperatureBadge(value, unit, highValue, { keepReportedTenth = false } = {}) {
    const temperature = number(value);
    const high = number(highValue);
    if (temperature === null || (highValue !== undefined && (high === null || high < temperature))) return undefined;
    const suffix = unit || this._hass?.config?.unit_system?.temperature || '°';
    const fullUnit = typeof suffix === 'string' && suffix.trim().length <= 3 ? suffix.trim() : '°';
    const compactUnit = fullUnit === '°C' ? '°' : fullUnit;
    const tenth = temperature.toFixed(1);
    const rounded = Number(tenth);
    const upper = high === null ? rounded : Number(high.toFixed(1));
    const singleReading = keepReportedTenth && /^[+-]?\d+\.0$/.test(text(value)) ? tenth : String(rounded);
    const reading = upper === rounded ? singleReading : rounded + '–' + upper;
    return { text: ltr(reading + compactUnit), fullText: ltr(reading + fullUnit) };
  }

  selectedTemperatureBadge(value, unit, formatting) {
    if (typeof value !== 'number' &&
        !(typeof value === 'string' && /^[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:e[+-]?\d+)?$/i.test(value.trim()))) return;
    const sourceUnit = roomTemperatureUnit(unit ?? this._hass?.config?.unit_system?.temperature);
    return this.temperatureBadge(value, sourceUnit ?? '°', undefined, formatting);
  }

  roomClimateBadge(model, tone) {
    const heating = isHeatDevice(model);
    if (heating && tone === 'warm') return {
      text: this.t('on'), label: model.name + ' · ' + this.stateLabel(model),
      glyph: activityDeviceIcon(model), tone: 'heat',
    };
    if (model.domain !== 'climate' || heating || tone !== 'moving') return undefined;
    const mode = statusNames.has(model.state) ? this.t(model.state) : model.state;
    const { temperature, target_temp_low: low, target_temp_high: high } = model.attributes;
    const target = ['cool','heat','heat_cool','auto'].includes(model.state)
      ? this.temperatureBadge(temperature) ?? this.temperatureBadge(low, undefined, high ?? null) : undefined;
    return {
      text: target?.text || mode,
      label: [model.name, mode, target && this.t('target_short') + ' ' + target.fullText].filter(Boolean).join(' · '),
      glyph: 'mdi:air-conditioner', tone,
    };
  }

  scheduleApplianceUpdate(nextAt) {
    if (this.applianceUpdateAt === nextAt) return;
    clearTimeout(this.applianceUpdate);
    this.applianceUpdateAt = nextAt;
    if (nextAt) this.applianceUpdate = setTimeout(() => {
      this.applianceUpdateAt = 0;
      this.update();
    }, Math.max(30, nextAt - Date.now()));
  }

  applianceBadge(kind, status, name = this.t('activity_' + kind)) {
    const { type, minutes } = status;
    const state = this.t('activity_' + type);
    if (kind === 'vacuum') {
      const progress = status.progress === undefined ? undefined : ltr(status.progress + '%');
      return { text: progress ?? state, tone: 'success',
        label: [name, state, progress && this.t('vacuum_room_progress').replace('{value}', progress)].filter(Boolean).join(' · ') };
    }
    const tone = kind === 'boiler' ? 'heat' : 'warm';
    if (minutes === undefined) return { text: state, label: name + ' · ' + state,
      tone: type === 'finished' ? 'finished' : tone };
    const clock = ltr(String(Math.floor(minutes / 60)).padStart(2, '0') + ':' + String(minutes % 60).padStart(2, '0'));
    const text = type === 'elapsed' && kind !== 'boiler' && minutes < 60 ? ltr(minutes) + ' ' + this.t('activity_short_minutes') : clock;
    return { text, label: name + ' · ' + state + ' · ' + text, tone };
  }

  watchConnection() {
    const connection = this.isConnected ? this._hass?.connection : undefined;
    if (connection === this.statusConnection) return;
    for (const event of ['ready', 'disconnected']) {
      this.statusConnection?.removeEventListener?.(event, this.connectionChanged);
      connection?.addEventListener?.(event, this.connectionChanged);
    }
    this.statusConnection = connection;
  }

  updateConnectionStatus() {
    if (!this.config) return;
    const { homeConnection, panelConnection, confirmConnection, modal, confirm, accept } = this.nodes;
    const offline = isConfigurationOffline(this._hass);
    const current = confirm.open ? confirmConnection : modal.open ? panelConnection : homeConnection;
    for (const notice of [homeConnection, panelConnection, confirmConnection]) {
      notice.hidden = !offline || notice !== current;
      setText(notice, notice.hidden ? '' : this.t('connection_lost'));
    }
    accept.disabled = offline;
    this.setup?.syncConnection?.(offline);
  }

  update() {
    if (!this.config) return;
    const n = this.nodes;
    this.updateConnectionStatus();
    this.updateHomeEditResume();
    this.updateEmptySetup();
    this.updateHomeDiscovery();
    const active = new Map();
    const haveStates = !!this._hass?.states;
    const visible = entity => this.entityVisible(entity);
    const now = Date.now();
    let applianceNext = Infinity;
    let countdown = false;
    for (const [id, view] of this.roomViews) {
      let lit = 0;
      const unavailable = [];
      let lightUnavailable = false;
      let temperature;
      let ambient;
      const source = view.room.temperatureEntity;
      const temperatureFallback = view.room.temperatureFallback;
      const activities = [];
      const countMinutes = !this.applianceObserver || this.applianceRoomsInView.has(view.article);
      for (const config of view.room.entities) {
        const model = this.model(config);
        const retainedLevel = this.retainedHeaterLevel(model, config);
        countdown ||= !!retainedLevel;
        const tone = this.tone(model);
        const countedLight = (model.domain === 'light' || domainFor(config) === 'light') &&
          (!view.room.lightingCount || view.room.lightingCount.has(config.entity));
        if (haveStates && !model.available) {
          unavailable.push(model.name);
          lightUnavailable ||= countedLight;
        }
        if (countedLight && model.domain === 'light' && model.state === 'on') lit++;
        if (tone !== 'quiet' && !active.has(config.entity)) active.set(config.entity, { config, model, room: view.room });
        if (model.available) {
          if (!source) {
            if (isTemperatureSensor(model.domain, model.attributes)) {
              temperature ||= this.temperatureBadge(model.state, model.attributes.unit_of_measurement);
            }
            if (model.domain === 'climate') ambient ||= this.temperatureBadge(model.attributes?.current_temperature);
          } else if ((model.entity === source || model.entity === temperatureFallback) &&
              isVisibleEntity(model.entity, this._hass.states, this._hass.entities, this.config.hiddenEntities)) {
            if (model.entity === source && supportsRoomTemperatureSource(source, model.attributes)) {
              temperature = model.domain === 'climate' ? this.selectedTemperatureBadge(model.attributes.current_temperature)
                : this.selectedTemperatureBadge(model.state, model.attributes.unit_of_measurement || undefined,
                  { keepReportedTenth: true });
            }
            if (model.entity === temperatureFallback) {
              ambient = this.selectedTemperatureBadge(model.attributes.current_temperature);
            }
          }
        }
        const trackBoiler = view.boilerActivity?.boiler_entity === model.entity;
        const elapsed = trackBoiler && applianceActivity(view.boilerActivity, this._hass?.states, now);
        const timerActive = !elapsed && model.available && model.timer?.state === 'active';
        const showActivity = !view.room.activityBadgeExcluded?.has(config.entity);
        countdown ||= timerActive;
        if (elapsed) {
          activities.push({ ...this.applianceBadge('boiler', elapsed, model.name), glyph: activityDeviceIcon(model) });
          if (countMinutes) applianceNext = Math.min(applianceNext, elapsed.nextAt);
        } else if (timerActive && showActivity) {
          const deviceGlyph = activityDeviceIcon(model);
          activities.push({
            text: this.timerLabel(model.timer, true),
            label: model.name + ' · ' + this.t('remaining_time') + ' · ' + this.timerLabel(model.timer),
            glyph: model.domain === 'climate' ? 'mdi:timer-outline' : deviceGlyph,
            concurrentGlyph: deviceGlyph,
            tone: isHeatDevice(model) ? 'heat' : 'warm',
          });
        } else if (model.available && showActivity) {
          const activity = this.roomClimateBadge(model, tone);
          if (activity) activities.push(activity);
        }
        const quickControl = view.shortcut.get(config.entity);
        if (!quickControl) continue;
        const { el: shortcut, powerConfig } = quickControl;
        const stale = haveStates && !this.entityVisible(config.entity);
        if (stale) shortcut.setAttribute('aria-disabled', 'true');
        else shortcut.removeAttribute('aria-disabled');
        const pending = this.pending.get(config.entity);
        const feedback = this.coverFeedback(model, pending);
        const levelPending = model.kind === 'heater' &&
          (pending?.id === 'set_heating_level' || pending?.id === 'preselect_heating_level');
        const heatingLevel = model.available && (model.levelActivity || levelPending || !!retainedLevel);
        const stop = model.domain === 'cover' && model.actions.stop && this.coverIsMoving(model) &&
          this.canRequest(config.entity, 'stop');
        setIcon(shortcut.firstElementChild, model.icon);
        const status = stale ? this.t('unavailable') : feedback?.requestLabel || this.stateLabel(model);
        const powerAction = powerConfig && this.homeShortcutPowerAction(powerConfig);
        if (powerConfig) shortcut.dataset.action = powerAction || '';
        const actionLabel = stale ? '' : stop ? this.t('stop') : powerAction ? this.actionLabel(powerAction) : '';
        const savingPreselection = levelPending && pending.id === 'preselect_heating_level' && !model.levelActivity;
        const updateLabel = !stale && heatingLevel ? this.t(savingPreselection ? 'heating_preselect_saving' : 'heating_level_changing') : '';
        label(shortcut, [model.name, status, updateLabel, actionLabel].filter(Boolean).join(' · '));
        this.describeShortcut(quickControl, config, model, view.room, stale, powerAction);
        shortcut.dataset.tone = stale ? 'quiet' : feedback ? 'moving' : tone === 'warm' && isHeatDevice(model) ? 'heat' : tone;
        shortcut.dataset.transition = stale ? '' : feedback?.direction || (heatingLevel ? 'heating-level' : '');
        shortcut.toggleAttribute('data-unavailable', this.config.page && haveStates && (stale || !model.available));
        const busy = heatingLevel || (!!pending && (model.available || (model.domain !== 'cover' && !levelPending)));
        shortcut.setAttribute('aria-busy', String(!stale && busy));
      }
      const reading = temperature || ambient;
      updateRoomBadge(view.temperature, reading && { text: reading.text, label: this.t('room_temperature') + ' · ' + reading.fullText });
      updateRoomActivities(view, activities);
      let visibleAppliance = false;
      for (const { mapping, badge } of view.appliances) {
        const status = applianceActivity(mapping, this._hass?.states, now, visible);
        updateRoomBadge(badge, status && this.applianceBadge(mapping.kind, status));
        if (!status) continue;
        visibleAppliance = true;
        if (status.nextAt && countMinutes) {
          applianceNext = Math.min(applianceNext, status.nextAt);
        }
      }
      view.article.toggleAttribute('data-appliance-status', visibleAppliance);
      updateRoomBadge(view.availability, unavailable.length && {
        text: unavailable.length > 1 ? unavailable.length : '',
        label: this.t('unavailable') + ' · ' + unavailable.join(', '),
      });
      const lightingStatus = lit || (lightUnavailable ? '—' : this.t('off'));
      if (view.turnOff) {
        const targets = this.roomOffTargets(view.room);
        const busy = view.room.turnOff.some(device => this.pending.has(device.entity));
        view.turnOff.setAttribute('aria-busy', String(busy));
        view.turnOff.setAttribute('aria-disabled', String(busy || !targets.length || !canSendDeviceCommands(this._hass)));
      }
      setText(view.count, lightingStatus);
      const lightingDescription = this.t('room_lights') + ' · ' + (lightingStatus === '—' ? this.t('unavailable') : lightingStatus);
      if (view.heading.getAttribute('aria-description') !== lightingDescription) {
        view.heading.setAttribute('aria-description', lightingDescription);
      }
      view.count.dataset.tone = lit ? 'warm' : 'quiet';
      view.article.toggleAttribute('data-current', this.panel?.roomOrigin === true && this.panel.room?.id === id);
    }
    this.scheduleApplianceUpdate(this.isConnected && !this.ownerDocument.hidden && Number.isFinite(applianceNext)
      ? applianceNext : 0);
    this.activeDevices = active;
    const panel = this.panel?.type;
    if (panel === 'settings' && this.appearanceOffline !== isConfigurationOffline(this._hass)) this.applyPreferences();
    if (this.panel?.returnTo || this.panel?.finderReturn) this.updatePanelBack();
    if (panel === 'room' || panel === 'device' || panel === 'overview' || contextKeys.includes(panel)) {
      const activeTimer = this.updateDevices();
      countdown ||= activeTimer;
    }
    this.toolbarPanel?.update(this._hass);
    this.roomGraphs?.update(this._hass);
    this.boilerView?.update(this._hass);
    if (panel === 'activity') this.paintActivity();
    if (panel === 'screens') this.panel.shortcutGuide?.refresh();
    if (panel === 'finder' && this.nodes.modal.open) {
      if (!this.finder || this.panel.finderUser !== this._hass?.user?.id) this.paintFinder();
      else this.finder.refresh();
    }
    for (const { kind, element, badge, missingContent, panel, presenceIds } of this.toolbarViews) {
      element.hidden = (panel.adminOnly && !this.canEditHome()) ||
        (missingContent && (kind !== 'energy' || !this._hass?.panels?.energy));
      if (badge) {
        const count = kind === 'activity' ? active.size
          : presenceIds.filter(entity => this._hass?.states?.[entity]?.state === 'home').length;
        if (kind === 'presence') {
          const description = this.t('presence_count').replace('{count}', count);
          if (element.getAttribute('aria-description') !== description) element.setAttribute('aria-description', description);
          if (panel.presence_dynamic_icon) {
            panel.icon = presenceIcons[Math.min(count, presenceIcons.length - 1)];
            setIcon(element.firstElementChild, panel.icon);
          }
        }
        badge.hidden = !count;
        setText(badge, count);
      }
    }
    if (countdown && !this.ticker && this.isConnected) this.ticker = setInterval(() => this.update(), 1000);
    if (!countdown && this.ticker) { clearInterval(this.ticker); this.ticker = 0; }
    if (haveStates) this.pageChrome.markRendered();
  }

  openPanel(type, source, room, entity, toolbar, returnFromRoom, navigation = {}) {
    if (!this.config) return;
    const n = this.nodes;
    const selected = type === 'device' ? room?.entities.find(item => item.entity === entity) : null;
    if (type === 'device' && !selected) return;
    this.clearCommandNotice();
    const model = selected ? this.model(selected) : null;
    const boilerControls = selected?.kind === 'boiler' && selected.role !== 'status';
    const standaloneHeater = selected?.kind === 'heater' && !!selected.timed && selected.role !== 'status';
    const standaloneClimate = model?.domain === 'climate' && model.kind === 'climate' && !!selected.timed &&
      selected.room_climate_controls_compact === true && selected.role !== 'status';
    const compactDeviceHeading = standaloneHeater || standaloneClimate;
    const fromRoomDetail = selected && this.panel?.type === 'room' &&
      this.panel.room === room && n.modal.open && n.content.contains(source);
    const fromLinkedRoom = (type === 'media' || type === 'vacuum') && returnFromRoom && this.panel?.type === 'room' &&
      this.panel.room === returnFromRoom.room && n.modal.open && n.content.contains(source);
    const returnTo = fromRoomDetail ? { room, entity: selected.entity } : fromLinkedRoom ? returnFromRoom : navigation.returnTo;
    const sameDevice = selected && this.panel?.type === 'device' && room === this.panel.room && selected === this.panel.device;
    const finderReturn = navigation.finderReturn ?? ((fromRoomDetail || fromLinkedRoom || sameDevice)
      ? this.panel?.finderReturn : undefined);
    this.popupSwipe.reset();
    this.popupScroll.stop();
    const editRoom = type === 'room' && navigation.editRoom === true;
    const scrollRoute = type === 'room' && !editRoom ? { kind: 'room', room: room.id }
      : boilerControls && this.config.page ? { kind: 'device', room: room.id, entity,
        detail:navigation.detail, scheduleId:navigation.scheduleId } : null;
    const panel = { type, room, device: selected, toolbar, returnTo, finderReturn, roomOrigin: type === 'room' && Boolean(source),
      toolbarReturn: type === 'setup' ? navigation.toolbarReturn : undefined,
      setupRooms: type === 'setup' && navigation.setupRooms === true,
      editRoom,
      editShortcutsFromHome: navigation.roomEditor?.shortcuts === true,
      editPropertiesFromHome: navigation.roomEditor?.properties === true,
      setupTarget: type === 'setup' ? navigation.setupTarget : undefined,
      finderState: type === 'finder' ? navigation.finderState : undefined,
      scrollHash: popupRouteFragment(scrollRoute), routeHash: navigation.hash ?? this.panel?.routeHash };
    this.dropQueuedScriptStops();
    this.panel = panel;
    this.releaseFavoriteWatch?.();
    this.disposeFinder();
    this.roomGroupControls = [];
    this.updatePanelBack();
    n.setupFooter.hidden = true;
    n.setupFooter.replaceChildren();
    this.setup = null;
    this.toolbarPanel?.dispose();
    this.wallpaperGallery?.dispose();
    this.roomGraphs?.dispose();
    this.boilerView?.dispose();
    this.toolbarPanel = this.wallpaperGallery = this.roomGraphs = this.boilerView = undefined;
    this.deviceViews.clear();
    this.activitySignature = null;
    setText(n.modalNotice, '');
    const glyph = model?.icon || room?.icon || toolbar?.panel_icon || toolbar?.icon ||
      source?.querySelector('ha-icon')?.getAttribute('icon');
    const title = selected?.popup_name || model?.name || room?.name || toolbar?.name || toolbar?.label || navigation.setupTitle ||
      this.t(panel.setupTarget?.review ? 'home_edit_review' : type);
    const settingsGlass = ['settings', 'setup', 'discovery', 'screens'].includes(type);
    n.modal.setAttribute('aria-label', title);
    n.modal.toggleAttribute('data-settings-glass', settingsGlass);
    n.modal.removeAttribute('data-room-draft');
    n.content.removeAttribute('data-edit-room');
    n.content.removeAttribute('data-display-organizing');
    n.content.removeAttribute('data-room-properties-only');
    n.homeEditBar.removeAttribute('data-room-properties-open');
    n.modal.toggleAttribute('data-standalone-heater', standaloneHeater);
    n.modal.toggleAttribute('data-standalone-climate', standaloneClimate);
    n.modalTitle.removeAttribute('tabindex');
    n.modalHeading.replaceChildren(n.modalTitle);
    n.modalHeadingActions.replaceChildren();
    n.modalHeadingActions.hidden = true;
    if (compactDeviceHeading) n.modalTitle.replaceChildren(title);
    else n.modalTitle.replaceChildren(icon(glyph, settingsGlass), title);
    if (type === 'room') {
      if (panel.editRoom) this.paintRoomDraft(room, { editor: navigation.roomEditor });
      else {
        this.buildDevices(room.entities, room);
        this.addRoomEditLauncher(room);
        this.addFavoritePin(room);
        this.paintRoomFavorites(room);
      }
    }
    if (selected) {
      const titleInDialog = ['light', 'climate'].includes(domainFor(selected)) || ['heater', 'boiler'].includes(selected.kind);
      this.buildDevices([selected], undefined, { titleInDialog, compactDeviceHeading, showRoomPreset: !room.panelHidden?.has(entity) });
      if (boilerControls) this.buildBoilerView(selected, navigation.detail, navigation.scheduleId);
      if (!compactDeviceHeading) this.addFavoritePin(room, selected);
    }
    if (type === 'overview') {
      if (toolbar?.sections) this.openToolbarPanel('overview', toolbar);
      else this.buildDevices(toolbar?.entities ?? this.config.overview);
    }
    if (contextKeys.includes(type)) this.openToolbarPanel(type, toolbar);
    if (type === 'settings') this.paintSettings();
    if (type === 'screens') this.paintHomeNavigation();
    if (type === 'discovery') this.paintHomeDiscovery();
    if (type === 'setup') void this.paintSetup();
    if (type === 'finder') this.paintFinder();
    if (type === 'activity') this.paintActivity();
    if (type !== 'screens') this.syncToolbarEditLauncher();
    const kind = type === 'room' || type === 'device' ? type : 'toolbar';
    const roomPosition = usesRoomPopupPosition(toolbar);
    const alignEnergyReadingsToToolbar = type === 'energy' && toolbar?.popup_position !== 'center' &&
      toolbar?.sections?.some(section => isEnergyReadingCards(type, section));
    const centeredToolbar = kind === 'toolbar' && !settingsGlass && !roomPosition && !alignEnergyReadingsToToolbar &&
      (type === 'energy' || !n.toolbarActions.contains(source ?? null));
    this.popupMotion.open(source, {
      kind,
      roomPosition,
      centeredToolbar,
      activation: navigation.activation,
      highlighted: type === 'room' ? this.roomViews.get(room.id)?.article : source,
    });
    if (panel.scrollHash) this.restorePopupScroll(panel);
    else n.modalBody.scrollTop = 0;
    if (type === 'settings') this.restoreAppearanceReturn();
    this.update();
    if (!navigation.hash && this.popupHistory && !panel.editRoom) {
      const route = type === 'room' ? { kind: type, room: room.id }
        : type === 'device' ? { kind: type, room: room.id, entity, detail:navigation.detail, scheduleId:navigation.scheduleId }
        : toolbar ? { kind: 'panel', panel: toolbar.id || type } : null;
      const hash = popupRouteFragment(route);
      if (hash) {
        this.popupHistory.open(route, { source, replace: navigation.replace,
          fromRoom: returnTo?.room.id, fromEntity: returnTo?.entity, finderOrigin: navigation.finderReturn?.href });
        const location = this.ownerDocument.defaultView.location;
        if (location.pathname === this.popupHistoryPath && popupRouteFragment(this.resolvePopup(location.hash)) === hash) {
          panel.routeHash = location.hash;
        }
      }
    }
  }

  restorePopupScroll(panel) {
    const { modal } = this.nodes;
    if (!panel?.scrollHash || !modal.open) return;
    const view = this.ownerDocument.defaultView;
    const { pathname } = view.location;
    const key = JSON.stringify([homePreferencePaths(pathname)[0], panel.scrollHash]);
    this.popupScroll.start(key, {
      persistent: this.config.page,
      active: () => this.panel === panel && modal.open && !modal.hasAttribute('data-closing') &&
        !this.nativeMoreInfoReturn && view.location.pathname === pathname,
    });
  }

  roomReturnAvailable(target) {
    const room = target?.room;
    const launcher = room && this.roomViews.get(room.id);
    return Boolean(this.isConnected && launcher && launcher.room === room && launcher.heading.isConnected &&
      !launcher.heading.disabled && !launcher.heading.closest('[hidden]') &&
      room.entities.some(item => item.entity === target.entity) && !room.panelHidden?.has(target.entity) &&
      this.entityVisible(target.entity));
  }

  updatePanelBack() {
    const toolbar = this.panel?.toolbarReturn?.toolbar;
    const toRoom = this.roomReturnAvailable(this.panel?.returnTo);
    this.nodes.back.hidden = !toolbar && !toRoom && !this.finderReturnAvailable();
    const toolbarCaption = { screens: 'back_to_screens', settings: 'back_to_settings' };
    const caption = toolbar ? (toolbarCaption[toolbar.kind] ?? 'back_to_toolbar_panel')
      : !toRoom && this.panel?.finderReturn ? 'back_to_search' : 'back_to_room';
    label(this.nodes.back, this.t(caption));
  }

  backFromPanel(activation) {
    const panel = this.panel;
    const { modal } = this.nodes;
    if (!modal.open || modal.hasAttribute('data-closing')) return;
    if (panel.toolbarReturn) {
      this.setup?.editor?.shadowRoot.activeElement?.blur();
      const { toolbar, scrollTop, returnTo, finderReturn } = panel.toolbarReturn;
      this.openPanel(toolbar.kind, this.nodes.back, undefined, undefined, toolbar, undefined,
        { hash: panel.routeHash ?? '', activation, returnTo, finderReturn });
      this.nodes.modalBody.scrollTop = scrollTop;
      this.nodes.content.querySelector(toolbar.kind === 'settings' ? '.setup-entry' : '[data-role=toolbar-edit-index]')
        ?.focus({ preventScroll: true });
      this.nodes.modalHeadingActions.querySelector('[data-role=toolbar-panel-edit]')?.focus({ preventScroll: true });
      return;
    }
    if (!this.roomReturnAvailable(panel?.returnTo)) {
      this.returnToFinder();
      return;
    }
    const { room, entity } = panel.returnTo;
    const fallback = () => {
      if (this.panel === panel && modal.open && !modal.hasAttribute('data-closing') && this.roomReturnAvailable(panel.returnTo)) {
        this.restoreRoomFromPanel(room, entity, { replace: true });
      }
    };
    if (!this.popupHistory?.backToRoom(room.id, { source: entity, fallback })) fallback();
  }

  restoreRoomFromPanel(room, entity, navigation) {
    const source = room && this.roomViews.get(room.id)?.heading;
    if (!source) return;
    this.openPanel('room', navigation?.browserReturn ? null : source, room, undefined, undefined, undefined,
      { ...navigation, finderReturn: this.panel?.finderReturn });
    if (!this.roomReturnAvailable({ room, entity })) return;
    const view = Array.from(this.deviceViews).find(item => item.config.entity === entity);
    const control = view?.more ?? view?.tile;
    if (control?.isConnected && !control.disabled && !control.closest('[hidden]')) control.focus({ preventScroll: true });
  }

  dismissPanel(options) {
    if (!options?.immediate && options?.restoreFocus !== false && this.returnToFinder()) return;
    this.clearCommandNotice();
    if (options?.swipeOffset === undefined) this.popupSwipe.reset();
    if (this.panel?.type === 'settings') {
      const view = this.ownerDocument.defaultView;
      const returning = appearanceReturns.get(view);
      if (returning?.storageKey === this.config?.storageKey) forgetAppearanceReturn(view, returning);
    }
    this.setup?.editor?.shadowRoot.activeElement?.blur();
    this.popupScroll.stop();
    const routeHash = this.panel?.routeHash;
    if (routeHash) {
      const destination = this.config.popupAliasCloseRoutes.get(routeHash);
      if (destination && this.config.popupAliases.get(routeHash) === popupRouteFragment(this.resolvePopup(routeHash)) &&
          this.popupHistory?.close(routeHash, destination)) return;
      this.popupHistory?.close(routeHash);
    }
    this.popupMotion.dismiss(options);
  }

  closePanel() {
    const n = this.nodes;
    if (n.modal.open) return;
    this.dropQueuedScriptStops();
    this.nativeMoreInfoReturn?.();
    const routeHash = this.panel?.routeHash;
    this.popupScroll.stop();
    n.back.hidden = true;
    n.setupFooter.hidden = true;
    n.setupFooter.replaceChildren();
    n.homeEditBar.removeAttribute('data-room-properties-open');
    const preview = this.panel?.type === 'setup' && this.homeEditPreviewPending;
    const editRoom = this.panel?.editRoom && this.panel.room?.id;
    const { editShortcutsFromHome, editPropertiesFromHome } = this.panel ?? {};
    this.panel = null;
    this.setup = null;
    this.fitPopupViewport();
    this.releaseFavoriteWatch?.();
    this.disposeFinder();
    this.roomGroupControls = [];
    this.toolbarPanel?.dispose();
    this.wallpaperGallery?.dispose();
    this.roomGraphs?.dispose();
    this.boilerView?.dispose();
    this.toolbarPanel = this.wallpaperGallery = this.roomGraphs = this.boilerView = undefined;
    this.deviceViews.clear();
    clearInterval(this.ticker);
    this.ticker = 0;
    if (preview) {
      this.homeEditPreviewPending = false;
      this.refreshHomeDraft({ roomPopup: false });
    } else this.update();
    if (editRoom && this.homeEditing) {
      const view = this.roomViews.get(editRoom);
      const target = editShortcutsFromHome ? view?.shortcutManage
        : editPropertiesFromHome ? view?.heading : view?.editActions?.firstElementChild;
      target?.focus({ preventScroll: true });
    }
    if (routeHash) this.popupHistory?.close(routeHash);
  }

  buildDevices(entities, room, presentation) {
    const content = this.nodes.content;
    content.className = 'devices';
    if (room) content.dataset.room = 'true';
    else delete content.dataset.room;
    content.replaceChildren();
    if (!room) {
      for (const config of entities) this.buildDevice(config, content, undefined, undefined, presentation);
    } else {
      const shown = device => !room.panelHidden?.has(device.entity);
      const explicit = room.sections?.map(section => ({
        ...section, key: 'room_' + section.kind, entities: section.entities.filter(shown),
      })) ?? [];
      const configured = new Set(explicit.flatMap(section => section.entities.map(device => device.entity)));
      const ungrouped = entities.filter(device => shown(device) && !configured.has(device.entity));
      const groups = [...explicit, ...this.defaultRoomSections(ungrouped)];
      for (const { id, key, title, columns, tileStatus, entities: members } of groups) {
        if (!members.length) continue;
        const group = make('section', 'device-group');
        group.dataset.group = key;
        if (id) group.dataset.roomSection = id;
        if (columns === 2) group.dataset.columns = '2';
        if (title !== '') group.append(make('h3', 'device-group-title', title ?? this.t(key)));
        const single = members.length === 1 ? members[0] : null;
        const timed = single?.timed;
        const inlineClimate = key === 'room_climate' && single && domainFor(single) === 'climate' &&
          Boolean(timed?.simple_timer_entity || timed?.timer_entity || timed?.start_script || timed?.stop_script) &&
          single.role !== 'status' && !['heater', 'boiler'].includes(single.kind);
        for (const config of members) {
          const temperature = (key === 'room_sensors' || key === 'room_weather') &&
            (config.room_temperature_graph_color || isTemperatureSensor(domainFor(config), this._hass?.states?.[config.entity]?.attributes));
          if (!temperature || this.panel?.editRoom) {
            this.buildDevice(config, group, room, key, { inlineClimate, tileStatus });
            continue;
          }
          this.roomGraphs ??= createRoomGraphs(content, this._hass, {
            make, icon, locale: this.config.locale, t: name => this.t(name),
            moreInfo: (item, source) => this.moreInfo(item, source),
          });
          const fallback = content.ownerDocument.createDocumentFragment();
          if (!config.room_temperature_graph_color) this.buildDevice(config, fallback, room, key);
          const chart = this.roomGraphs.mount(config, fallback.firstElementChild);
          chart.dataset.entity = config.entity;
          group.append(chart);
        }
        if (room.groupControls && !this.panel?.editRoom) this.addRoomGroupControls(group, room, key, members);
        content.append(group);
      }
    }
    if (!content.childElementCount) content.append(make('p', 'empty', this.t('empty_room')));
    this.updateDevices();
  }

  addRoomGroupControls(group, room, key, devices) {
    const domain = { room_lights: 'light', room_covers: 'cover' }[key];
    if (!domain || devices.filter(device => domainFor(device) === domain).length < 2) return;
    const controls = make('div', 'room-group-controls');
    controls.hidden = true;
    this.roomGroupControls.push({ controls, actions: Object.keys(roomGroupActions[domain]).map(action => {
      const control = button('control-button', this.t('room_group_' + domain + '_' + action));
      const entry = { control, room, devices, domain, action };
      control.disabled = true;
      control.setAttribute('aria-haspopup', 'dialog');
      control.onclick = () => this.confirmRoomGroupAction(entry);
      controls.append(control);
      return entry;
    }) });
    group.append(controls);
  }

  roomGroupSelection({ room, devices, domain, action }) {
    return roomGroupMembers(devices, {
      domain, action, states: this._hass?.states, services: this._hass?.services, registry: this._hass?.entities,
      visible: entity => !room.panelHidden?.has(entity) && this.entityVisible(entity),
      pending: entity => this.pending.has(entity),
    });
  }

  updateRoomGroupControls() {
    const commandsReady = canSendDeviceCommands(this._hass);
    for (const { controls, actions } of this.roomGroupControls ?? []) {
      for (const entry of actions) {
        const { candidates, targets } = this.roomGroupSelection(entry);
        entry.control.hidden = candidates.length < 2;
        entry.control.disabled = !commandsReady || !targets.length;
      }
      controls.hidden = actions.every(entry => entry.control.hidden);
    }
  }

  confirmRoomGroupAction(entry) {
    const panel = this.panel;
    const n = this.nodes;
    const active = () => this.panel === panel && panel?.type === 'room' && panel.room === entry.room &&
      entry.control.isConnected && n.modal.open && !n.modal.hasAttribute('data-closing') &&
      canSendDeviceCommands(this._hass);
    if (!active() || n.confirm.open || entry.control.disabled || entry.control.hidden) return;
    const selection = this.roomGroupSelection(entry);
    if (selection.candidates.length < 2 || !selection.targets.length) return;
    const requested = new Set(selection.targets.map(device => device.entity));
    const name = entry.room.name;
    const action = entry.control.textContent;
    this.confirming = { source: entry.control, acceptGroup: () => {
      if (!active()) return;
      const { targets } = this.roomGroupSelection(entry);
      const remaining = targets.filter(device => requested.has(device.entity));
      if (!remaining.length) {
        const notice = this.claimCommandNotice();
        return notice(this.t('room_group_result').replace(/\{(name|action|outcomes)\}/g, (_, key) =>
          ({ name, action, outcomes: this.t('room_group_no_targets') })[key]));
      }
      return this.executeRoomGroupAction(remaining, entry.action, name, action);
    } };
    setText(n.confirmText, this.t('room_group_confirm').replace('{action}', () => action)
      .replace('{room}', () => name).replace('{count}', requested.size));
    n.confirm.showModal();
    this.updateConnectionStatus();
    n.abort.focus({ preventScroll: true });
  }

  async executeRoomGroupAction(devices, action, name, label) {
    const token = { id: action, coverDirection: action === 'open' ? 'opening' : action === 'close' ? 'closing' : undefined };
    for (const { entity } of devices) this.pending.set(entity, token);
    const notice = this.claimCommandNotice();
    notice(noticeText(key => this.t(key), { name, action: label, status: 'sending' }));
    this.update();
    try {
      const results = await Promise.allSettled(devices.map(device =>
        this.controller.execute(device, action, undefined)));
      const counts = { confirmed: 0, sent: 0, unconfirmed: 0, failed: 0 };
      for (const result of results) {
        const status = result.status === 'rejected' ? 'failed' : result.value?.status;
        counts[Object.hasOwn(counts, status) ? status : 'unconfirmed']++;
      }
      const outcomes = Object.entries(counts).flatMap(([status, count]) =>
        count ? [this.t('room_group_count_' + status).replace('{count}', count)] : []).join(' · ');
      notice(this.t('room_group_result').replace(/\{(name|action|outcomes)\}/g, (_, key) =>
        ({ name, action: label, outcomes })[key]));
    } finally {
      for (const { entity } of devices) if (this.pending.get(entity) === token) this.pending.delete(entity);
      if (this.isConnected) this.update();
    }
  }

  defaultRoomSections(entities) {
    const groups = new Map();
    for (const config of entities) {
      const key = defaultRoomSection(config);
      if (!groups.has(key)) groups.set(key, { key, entities: [] });
      groups.get(key).entities.push(config);
    }
    return groups.values();
  }

  buildDevice(config, parent, room, groupKey, {
    titleInDialog = false, inlineClimate = false, toolbarLightTile = false, toolbarCoverRail = false, showRoomPreset = false,
    tileStatus, compactDeviceHeading = false, toolbarVacuumCompact = false, toolbarVacuumStatusLabels,
  } = {}) {
    const item = make('section', 'device');
    const domain = domainFor(config);
    const panelKind = ROOM_PANEL_KINDS.get(domain);
    const panelId = config[panelKind + '_panel_id'];
    const panelTarget = room && panelId && this.config.toolbar?.find(
      entry => entry.kind === panelKind && entry.id === panelId);
    const vacuumDisplay = panelTarget && panelKind === 'vacuum' ? config.room_vacuum_presentation : undefined;
    const applianceTile = !!room && config.room_appliance_tile === true;
    const boilerQuick = !!room && config.room_boiler_quick_power === true;
    const roomPowerTile = applianceTile || boilerQuick;
    const tileMode = roomPowerTile || vacuumDisplay === 'tile' || toolbarLightTile ||
      groupKey === 'room_lights' && ['light', 'switch'].includes(domain) && !config.kind;
    const panelOpensOnTap = panelKind === 'vacuum' && config.room_vacuum_panel_on_hold !== true;
    const cover = domain === 'cover' && (!!room || toolbarCoverRail);
    const coverPanel = cover && config.role !== 'status';
    const boilerPanel = !!room && config.kind === 'boiler' && config.role !== 'status';
    const compactDevice = !!room && config.room_device_compact === true;
    const launchFromHeader = !!panelTarget || boilerPanel || coverPanel || compactDevice || toolbarVacuumCompact;
    item.dataset.entity = config.entity;
    item.dataset.treatment = config.kind || domain;
    item.toggleAttribute('data-inline-climate', inlineClimate);
    item.toggleAttribute('data-room-appliance-tile', applianceTile);
    item.toggleAttribute('data-toolbar-vacuum-compact', toolbarVacuumCompact);
    item.toggleAttribute('data-room-boiler-quick', boilerQuick);
    if (compactDevice) item.dataset.roomCompactDevice = domain;
    const roomIcon = room && config.room_icon;
    const glyph = icon(roomIcon || config.icon || 'mdi:information-outline', this.panel?.editRoom === true);
    glyph.className = 'device-icon';
    const name = make(tileMode || launchFromHeader ? 'span' : room ? 'h4' : 'h3', 'device-name');
    const state = make('span', 'current');
    const inlineLight = tileMode && domain === 'light' && config.role !== 'status' && config.room_light_controls === true;
    const compactInlineLight = inlineLight && config.room_light_controls_compact === true;
    const compactHeater = !!(titleInDialog || room) && config.kind === 'heater' && !!config.timed && config.role !== 'status';
    item.toggleAttribute('data-compact-heater', compactHeater);
    const standaloneBoiler = titleInDialog && config.kind === 'boiler' && config.role !== 'status';
    const roomVacuumSummarySources = panelTarget && panelKind === 'vacuum' && vacuumDisplay !== 'tile'
      ? config.room_vacuum_summary : undefined;
    const vacuumSummary = roomVacuumSummarySources ?? config.vacuum_summary;
    const roomVacuumStatusLabels = roomVacuumSummarySources?.status_entity && panelTarget.sections?.flatMap(section => section.entities)
      .find(entry => entry.entity === roomVacuumSummarySources.status_entity && entry.readout?.state_labels)?.readout.state_labels;
    const vacuumStatusLabels = toolbarVacuumStatusLabels ?? roomVacuumStatusLabels;
    const view = { config, item, glyph, name, state, fields: [], room, inlineClimate, inlineLight, compactInlineLight, compactHeater, toolbarVacuumCompact,
      compactClimateControls: Boolean(room || showRoomPreset) && config.room_climate_controls_compact === true,
      standaloneBoiler, compactCover: cover, vacuumCleaningControls: vacuumDisplay === 'cleaning-controls',
      vacuumSummary, vacuumStatusLabels, roomPowerTile, compactDevice,
      compactMedia: !!room && domain === 'media_player' && (compactDevice || config.room_media_compact === true),
      dualLightDetail: titleInDialog && config.room_dual_light_detail === true,
      compactLightReading: (titleInDialog || !!room) && config.room_compact_light_reading === true };
    const bindPanelLaunch = source => {
      const targetName = panelTarget.label || this.t(panelKind);
      const hint = panelOpensOnTap ? this.t('vacuum_room_hold') : this.t('room_panel_hold').replace('{name}', targetName);
      const open = () => this.openPanel(panelKind, source, undefined, undefined,
        { ...panelTarget, name: targetName }, { room, entity: config.entity });
      const showDetails = () => this.moreInfo(config, source);
      source.onclick = panelOpensOnTap ? open : showDetails;
      source.setAttribute('aria-description', hint);
      bindDeviceDetails(source, panelOpensOnTap ? showDetails : open);
      view.panelLaunch = { action: panelOpensOnTap ? this.t('vacuum_room_open').replace('{name}', targetName)
        : this.t('more_info'), hint };
    };
    if (tileMode) {
      item.dataset.compact = 'tile';
      const tile = button('device-tile');
      tile.append(glyph, name, state);
      tile.setAttribute('aria-haspopup', 'dialog');
      if (vacuumDisplay === 'tile') bindPanelLaunch(tile);
      else if (roomPowerTile) {
        let activationAction;
        const visible = () => tile.isConnected && this.panel?.room === room && this.nodes.modal.open &&
          isVisibleEntity(config.entity, this._hass?.states ?? {}, this._hass?.entities, this.config.hiddenEntities);
        tile.setAttribute('aria-description', this.t(boilerQuick ? 'boiler_room_hold' : 'appliance_room_hold'));
        if (boilerQuick) tile.setAttribute('aria-keyshortcuts', 'Shift+Enter Shift+Space Shift+F10');
        bindDeviceDetails(tile, () => {
          activationAction = undefined;
          if (!visible()) return;
          if (boilerQuick) this.openDeviceDetails(config, tile, room);
          else this.moreInfo(config, tile, { shortcutActive: visible });
        }, { requireShortTap: true, activationStart: () => { activationAction = tile.dataset.action ?? ''; } });
        tile.onclick = () => {
          const armed = activationAction ?? tile.dataset.action;
          activationAction = undefined;
          const action = this.roomPowerTileAction(config);
          if (action && action === armed && action === tile.dataset.action && visible()) {
            this.requestAction(config, action, undefined, tile, { roomPowerTile: true });
          }
        };
      } else {
        tile.onclick = () => this.quickAction(config, tile, room);
        const nativeRoomLightHold = room && !toolbarLightTile && config.room_light_native_hold === true;
        bindDeviceDetails(tile, () => {
          if (!nativeRoomLightHold) this.openDeviceDetails(config, tile, room);
          else if (isVisibleEntity(config.entity, this._hass?.states ?? {}, this._hass?.entities,
            this.config.hiddenEntities)) this.moreInfo(config, tile);
        });
      }
      if (tileStatus === 'attention') {
        tile.setAttribute('data-attention-status', '');
        view.tileHint = tile.getAttribute('aria-description');
      }
      view.tile = tile;
      item.append(tile);
      if (inlineLight) {
        item.dataset.inlineLight = '';
        view.group = make('div', 'action-list');
        item.append(view.group);
      }
    } else {
      const details = make(launchFromHeader ? 'span' : 'div', 'device-detail');
      details.append(name, state);
      const nativeRoomCover = coverPanel && !!room && config.room_cover_native_details === true;
      const nativeHeader = nativeRoomCover || compactDevice || toolbarVacuumCompact;
      const hasPanel = (cover && !!room && !nativeRoomCover) || boilerPanel;
      if (cover) item.dataset.compact = 'cover';
      const more = launchFromHeader ? button('device-head device-panel-launch')
        : button('round-action', this.t(hasPanel ? 'device_controls' : 'more_info'),
          cover ? roomIcon || config.icon || DEVICE_ICONS.cover : 'mdi:information-outline', true);
      if (hasPanel || nativeHeader) more.setAttribute('aria-haspopup', 'dialog');
      const openDetails = detail => this.openPanel('device', more, room, config.entity, undefined, undefined, { detail });
      more.onclick = () => {
        if (toolbarVacuumCompact) {
          const { modal } = this.nodes;
          if (this.panel?.type !== 'vacuum' || !more.isConnected || !modal.open ||
              modal.hasAttribute('data-closing') || !modal.contains(more)) return;
        }
        if (hasPanel) {
          const schedule = view.boilerScheduleLink && canOpenBoilerSchedule(config, this._hass, this.config.hiddenEntities);
          openDetails(schedule ? 'schedule' : undefined);
        } else if (!nativeHeader || this.entityVisible(config.entity)) this.moreInfo(config, more);
      };
      const head = launchFromHeader ? more : make('header', 'device-head');
      if (titleInDialog) {
        head.classList.add('device-state-head');
        head.classList.toggle('boiler-state-head', standaloneBoiler);
        glyph.hidden = !standaloneBoiler && !compactDeviceHeading;
        name.hidden = true;
      }
      if (panelTarget) {
        head.append(glyph, details);
        if (!compactDevice) head.append(icon(panelOpensOnTap ? 'mdi:arrow-top-right' : 'mdi:information-outline'));
        bindPanelLaunch(more);
      } else if (launchFromHeader) {
        head.append(glyph, details);
        if (toolbarVacuumCompact) {
          const marker = make('span', 'round-action');
          marker.setAttribute('aria-hidden', 'true');
          marker.append(icon('mdi:information-outline', true));
          head.append(marker);
        }
        if (boilerPanel) {
          const arrow = icon('mdi:arrow-top-right');
          if (config.room_boiler_schedule_entry) {
            const indicator = make('span', 'boiler-room-entry');
            indicator.setAttribute('aria-hidden', 'true');
            const caption = make('span', '', this.t('boiler_schedule'));
            caption.hidden = true;
            indicator.append(arrow, caption);
            head.append(indicator);
            view.boilerScheduleLink = { glyph:arrow, caption };
          } else head.append(arrow);
        }
        bindDeviceDetails(more, view.boilerScheduleLink ? () => openDetails() : more.onclick);
        const native = toolbarCoverRail || nativeHeader;
        view.panelLaunch = { action: this.t(native ? 'more_info' : 'device_controls'), native };
      } else {
        if (titleInDialog && domain === 'light' && config.role !== 'status' &&
            (config.room_light_controls === true || view.dualLightDetail || view.compactLightReading)) {
          const power = button('round-action compact-light-power', this.t('turn_on'), 'mdi:power', true);
          power.hidden = true;
          power.onclick = () => this.requestAction(config, power.dataset.action, undefined, power);
          head.append(power);
          view.lightPower = power;
        }
        if ((room || showRoomPreset) && config.room_climate_power === true) {
          const compact = view.compactClimateControls && !compactDeviceHeading;
          const power = button('round-action room-climate-power', this.t('climate_power'),
            compact ? config.icon || 'mdi:air-conditioner' : 'mdi:power', true);
          power.toggleAttribute('data-compact', compact);
          glyph.hidden = !this.panel?.editRoom;
          head.append(power);
          const visible = () => isVisibleEntity(config.entity, this._hass?.states ?? {}, this._hass?.entities, this.config.hiddenEntities);
          power.onclick = () => {
            const action = roomClimatePowerAction(this.model(config));
            if (visible() && action === power.dataset.action && climatePowerServiceRegistered(this._hass, action)) {
              this.requestAction(config, action, undefined, power);
            }
          };
          bindDeviceDetails(power, () => { if (visible()) this.moreInfo(config, power); });
          view.climatePower = power;
        }
        head.append(glyph, details);
        const shortcut = (room || showRoomPreset) && config.room_climate_preset;
        if (shortcut) {
          const action = button('round-action climate-preset-shortcut', '', shortcut.icon || 'mdi:tune-variant', true);
          const caption = make('span', '', shortcut.label || this.t('set_preset_mode'));
          action.append(caption);
          label(action, (shortcut.label ? shortcut.label + ' · ' : '') +
            this.t('climate_apply_preset').replace('{preset}', this.presetName(shortcut.preset)));
          action.onclick = () => {
            if (this.canUseRoomPreset(config, this.model(config))) {
              this.requestAction(config, 'set_preset_mode', shortcut.preset, action);
            }
          };
          head.append(action);
          view.presetShortcut = action;
        }
        if (titleInDialog && config.light_status_refresh_button) {
          const refresh = button('round-action light-status-refresh', this.t('light_refresh_status'), 'mdi:refresh', true);
          refresh.disabled = true;
          refresh.onclick = () => {
            if (!refresh.isConnected || this.panel?.type !== 'device' || !this.nodes.modal.open ||
                this.nodes.modal.hasAttribute('data-closing')) return;
            const target = this.lightStatusRefreshTarget(config);
            if (target) this.requestAction(target, 'press_button', undefined, refresh);
          };
          head.append(refresh);
          view.lightStatusRefresh = refresh;
        }
        head.append(more);
      }
      const group = make('div', 'action-list');
      if (compactDeviceHeading) {
        more.classList.add('compact-device-heading-info');
        more.setAttribute('aria-haspopup', 'dialog');
        if (config.heater_popup_quick_power) this.bindHeaterHeadingPower(view, more);
        glyph.hidden = false;
        more.replaceChildren(glyph);
        this.nodes.modalHeading.append(more, state);
        const headingActions = this.nodes.modalHeadingActions;
        if (view.presetShortcut) headingActions.append(view.presetShortcut);
        if (view.climatePower) headingActions.append(view.climatePower);
        headingActions.hidden = !headingActions.childElementCount;
      } else item.append(head);
      item.append(group);
      Object.assign(view, { more, group });
    }
    parent.append(item);
    this.deviceViews.add(view);
  }

  bindHeaterHeadingPower(view, control) {
    const config = { ...view.config, home_heater_shortcut: true };
    const { modal, modalHeading } = this.nodes;
    const current = () => this.isConnected && this.deviceViews.has(view) && this.panel?.type === 'device' &&
      modal.open && !modal.hasAttribute('data-closing') && modalHeading.contains(control) && this.entityVisible(config.entity);
    const showDetails = () => { if (current()) this.moreInfo(view.config, control); };
    let armedAction;
    bindDeviceDetails(control, () => {
      armedAction = undefined;
      showDetails();
    }, { requireShortTap: true, activationStart: () => { armedAction = control.dataset.action; } });
    control.setAttribute('data-heater-power', '');
    control.setAttribute('aria-description', this.t('heater_popup_hold'));
    control.onclick = () => {
      const armed = armedAction ?? control.dataset.action;
      armedAction = undefined;
      if (!current() || this.pending.has(config.entity)) return;
      const action = homeHeaterPowerAction(this._hass, config) ?? '';
      if (action !== armed || action !== control.dataset.action) return;
      if (action) this.requestAction(config, action, undefined, control, { shortcutCurrent: current });
      else showDetails();
    };
    view.heaterHeadingPower = config;
  }

  openToolbarPanel(type, toolbar) {
    const content = this.nodes.content;
    content.className = 'toolbar-panes';
    delete content.dataset.room;
    content.replaceChildren();
    this.toolbarPanel = createToolbarPanel(type, {
      sections: toolbar?.sections,
      entities: toolbar?.entities ?? (toolbar?.calendar_agenda ? [] : this.config.context[type]) ?? [],
      orefMap: toolbar?.oref_map,
      vacuumMap: toolbar?.vacuum_map,
      mediaStage: toolbar?.media_stage,
      mediaRemote: toolbar?.media_remote,
      calendarAgenda: toolbar?.calendar_agenda,
      energyDashboardLink: toolbar?.energy_dashboard_link !== false,
    }, {
      host: content, dialog: this.nodes.modal, hass: this._hass, getHass: () => this._hass,
      locale: this.config.locale, hiddenEntities: this.config.hiddenEntities,
      make, button, icon, label, t: key => this.t(key),
      modelFor: item => this.model(item), stateLabel: model => this.stateLabel(model, type === 'overview' ? 'overview' : undefined),
      moreInfo: (item, source) => this.moreInfo(item, source), pending: entity => this.pending.has(entity),
      scriptStopState: (item, revision, current) => this.scriptStopState(item, revision, current),
      request: (item, action, value, source, options) => this.requestAction(item, action, value, source, options),
      turnOffEntities: (entities, name) => this.turnOffEntities(entities, name),
      buildDevice: (item, slot, presentation) => this.buildDevice(item, slot, undefined, undefined, presentation),
      graphDestination: item => {
        if (type !== 'sensors') return;
        const room = this.roomViews.get(item.graph_room_id)?.room;
        if (room) return { kind: 'room', room };
        const vacuum = item.vacuum_panel_id && this.config.toolbar?.find(
          entry => entry.kind === 'vacuum' && entry.id === item.vacuum_panel_id);
        if (vacuum) return { kind: 'vacuum', vacuum };
      },
      openGraphDestination: ({ kind, room, vacuum }, source) => {
        if (this.panel?.type !== 'sensors' || !content.contains(source)) return;
        if (kind === 'room') this.openPanel('room', source, room);
        else this.openPanel('vacuum', source, undefined, undefined, { ...vacuum, name: vacuum.label || this.t('vacuum') });
      },
    });
  }

  buildBoilerView(config, detail, scheduleId) {
    const content = this.nodes.content;
    const controls = make('div', 'boiler-pane');
    controls.append(...content.childNodes);
    const host = make('div', 'boiler-pane boiler-history-host');
    host.hidden = true;
    const tabs = make('div', 'boiler-tabs');
    tabs.dir = 'ltr';
    let panel;
    let openNew = detail === 'schedule/new';
    let editId = scheduleId;
    const popup = this.panel;
    const { modal, modalTitle } = this.nodes;
    const boilerTitle = [...modalTitle.childNodes];
    const boilerLabel = modal.getAttribute('aria-label');
    const presentDraft = mode => {
      if (this.panel !== popup) return;
      tabs.hidden = Boolean(mode);
      if (!mode) {
        modalTitle.replaceChildren(...boilerTitle);
        modalTitle.removeAttribute('tabindex');
        modal.setAttribute('aria-label', boilerLabel);
        return;
      }
      const editing = mode === 'edit';
      const title = this.t(editing ? 'boiler_schedule_edit_title' : 'boiler_schedule_create_title');
      modalTitle.replaceChildren(icon(editing ? 'mdi:calendar-edit' : 'mdi:plus-circle-outline'), title);
      modalTitle.tabIndex = -1;
      modal.setAttribute('aria-label', title);
      return modalTitle;
    };
    const editHref = detail === 'schedule/edit' ? id => popupRouteFragment({
      kind:'device', room:popup.room.id, entity:config.entity, detail:'schedule/edit', scheduleId:id,
    }) : undefined;
    const isCurrent = () => {
      const { location } = this.ownerDocument.defaultView;
      return this.isConnected && this.panel === popup && modal.open && !modal.hasAttribute('data-closing') &&
        (!popup?.routeHash || (location.pathname === this.popupHistoryPath && location.hash === popup.routeHash));
    };
    const stacked = config.boiler_timer_with_details === true;
    if (stacked) {
      host.dataset.compactHistory = '';
      host.tabIndex = 0;
      host.setAttribute('role', 'region');
      label(host, this.t('boiler_history'));
    }
    const choices = [
      {label:'timed', icon:'mdi:timer-outline', element:controls},
      {label:'boiler_history', icon:'mdi:history', element:host,
        open:() => openBoilerHistory({host, config, locale:this.config.locale, hass:this._hass, t:key=>this.t(key)})},
    ];
    if (isBoilerScheduleProfile(config) && (config.schedule || this._hass?.services?.scheduler)) {
      const scheduleHost = make('div','boiler-pane boiler-schedule-host');
      scheduleHost.hidden = true;
      choices.splice(1,0,{label:'boiler_schedule',icon:'mdi:calendar-clock',element:scheduleHost,open:() => {
        const pauseScrollMemory = stacked && popup?.scrollHash ? () => {
          this.popupScroll.stop();
          return () => { if (isCurrent()) this.restorePopupScroll(popup); };
        } : undefined;
        const schedule = createBoilerSchedulePanel(config, {
          host: scheduleHost, viewport: this.nodes.modalBody, hass: this._hass, locale: this.config.locale,
          compact: stacked, openNew, editId, editHref, pauseScrollMemory, presentDraft, isCurrent,
        });
        openNew = false;
        editId = undefined;
        return {update:schedule.update,dispose:schedule.destroy};
      }});
    }
    const compactNavigation = !stacked && !!(config.timed?.simple_timer_entity ||
      (config.timed?.start_script && config.timed.timer_entity));
    const [timer, ...secondary] = choices;
    const selectable = stacked ? secondary : choices;
    const detailPreference = this.config.storageKey + ':boiler-detail:' + config.entity;
    const schedulePane = secondary.find(item => item.label === 'boiler_schedule');
    const historyPane = secondary.find(item => item.label === 'boiler_history');
    const linkedPane = detail === 'schedule' || openNew || editHref ? schedulePane : undefined;
    const helper = stacked && schedulePane ? config.boiler_detail_preference_entity : undefined;
    const target = helper ? { entity:helper, role:'action', boiler_detail_preference:true } : undefined;
    const readPreference = hass => {
      const states = hass?.states ?? {};
      if (!helper || ![config.entity, helper].every(id => isVisibleEntity(id, states, hass?.entities, this.config.hiddenEntities))) return;
      const state = states[helper].state;
      if (state === 'on' || state === 'off') return state;
    };
    const paneFor = state => state === 'on' ? historyPane : state === 'off' ? schedulePane : undefined;
    let sharedState = readPreference(this._hass);
    let linkedOverride = Boolean(linkedPane);
    let active = timer;
    let returnButton;
    let timerScroll = 0;
    const activate = (item, remember = false) => {
      if (active === item) return;
      if (!stacked && active === timer) this.popupScroll.stop();
      if (compactNavigation && active === timer) {
        returnButton = item.tab;
        timerScroll = this.nodes.modalBody.scrollTop;
      }
      panel?.dispose();
      active = item;
      for (const choice of selectable) {
        choice.element.hidden = choice !== item;
        choice.tab.setAttribute('aria-pressed', String(choice === item));
      }
      panel = item.open?.();
      panel?.update(this._hass);
      if (compactNavigation) {
        const returning = item === timer;
        timer.tab.hidden = returning;
        this.nodes.modalBody.scrollTop = returning ? timerScroll : 0;
        if (returning) returnButton?.focus({ preventScroll: true });
      }
      if (!stacked && item === timer) this.restorePopupScroll(this.panel);
      if (stacked && remember) {
        try { localStorage.setItem(detailPreference, item.label); } catch {}
      }
    };
    const updateSharedView = hass => {
      if (!helper) return;
      const reported = readPreference(hass);
      if (reported !== sharedState) {
        sharedState = reported;
        if (reported && !linkedOverride) activate(paneFor(reported));
      }
      const pending = this.pending.has(helper);
      tabs.setAttribute('aria-busy', String(pending));
      for (const choice of selectable) choice.tab.setAttribute('aria-disabled', String(pending));
    };
    for (const item of selectable) {
      const tab = button('control-button', this.t(item.label), item.icon);
      tab.id = 'boiler-tab-' + item.label;
      item.element.id = 'boiler-pane-' + item.label;
      item.element.setAttribute('role', 'region');
      item.element.setAttribute('aria-labelledby', tab.id);
      tab.setAttribute('aria-controls', item.element.id);
      tab.hidden = compactNavigation && item === timer;
      tab.setAttribute('aria-pressed', String(item === active));
      tab.onclick = () => {
        if (active === item || (helper && (!isCurrent() || this.pending.has(helper)))) return;
        linkedOverride = false;
        const current = readPreference(this._hass);
        const action = item === historyPane ? 'turn_on' : 'turn_off';
        if (current && paneFor(current) === item) {
          activate(item);
          return;
        }
        if (current && Object.hasOwn(this._hass.services?.input_boolean ?? {}, action) &&
            typeof this._hass.callWS === 'function' && this.model(target).actions[action]) {
          this.requestAction(target, action, undefined, tab);
          return;
        }
        activate(item, true);
      };
      tabs.append(tab);
      item.tab = tab;
    }
    content.className = stacked ? 'boiler-panel boiler-panel-stacked' : 'boiler-panel';
    const secondaryPanes = secondary.map(item => item.element);
    if (stacked || compactNavigation) content.append(controls, tabs, ...secondaryPanes);
    else content.append(tabs, controls, ...secondaryPanes);
    this.boilerView = {
      update: hass => {
        const prior = panel;
        updateSharedView(hass);
        if (panel === prior) panel?.update(hass);
      },
      dispose: () => panel?.dispose(),
    };
    if (linkedPane) activate(linkedPane);
    else if (stacked) {
      let saved;
      try { saved = localStorage.getItem(detailPreference); } catch {}
      activate(paneFor(sharedState) ?? secondary.find(item => item.label === saved) ?? secondary[0]);
    }
  }

  lightUsesFixedColorSource(config) {
    if (!config.light_mode_source) return false;
    const { entity, fixed_color_option } = config.light_mode_source;
    const { states = {}, entities } = this._hass ?? {};
    const source = states[entity];
    return source?.state === fixed_color_option && Array.isArray(source.attributes?.options) &&
      source.attributes.options.includes(fixed_color_option) &&
      isPairedLightCompanion(config.entity, entity, 'select', entities) &&
      [config.entity, entity].every(id => isVisibleEntity(id, states, entities, this.config.hiddenEntities));
  }

  lightEffectUnavailableReason(config, option) {
    return this.lightEffectRoute(config, option).reason;
  }

  lightEffectRoute(config, value) {
    const source = config.light_mode_source;
    if (!source?.apply_effects) return {};
    const options = this.entityVisible(source.entity) && pairedLightEffectOptions(this._hass, config);
    if (!options) return { reason: 'light_effect_selector_unavailable' };
    if (fixedLightColorScriptActive(this._hass, config)) return { reason: 'light_effect_fixed_color_busy' };
    if (options.includes(value)) return {};
    const current = this.lightEffectCategoryState(config);
    if (current?.canWrite && !current.pending && value !== source.fixed_color_option) {
      const option = owningLightEffectCategory(config.effect_groups ?? [], value, current.options);
      if (option && option !== current.selected) {
        return { category: { entity:config.effect_category_source.entity, selected:current.selected, option } };
      }
    }
    return { reason: 'light_effect_not_in_selector' };
  }

  lightEffectCategoryState(config) {
    const source = config.effect_category_source;
    if (!source) return;
    const { entity } = source;
    const { states = {}, entities, services, callWS } = this._hass ?? {};
    if (![config.entity, entity].every(id => isVisibleEntity(id, states, entities, this.config.hiddenEntities))) return;
    const record = states[entity];
    const options = lightEffectCategoryOptions(record);
    if (!options.includes(record.state)) return;
    return { options, selected: record.state, pending: !this.canRequest(entity, 'select_option'),
      canWrite: typeof callWS === 'function' && Object.hasOwn(services?.input_select ?? {}, 'select_option') };
  }

  requestLightEffectCategory(view, option, control) {
    if (!this.deviceViews.has(view) || !this.nodes.modal.open || this.nodes.modal.hasAttribute('data-closing') ||
        !this.nodes.modal.contains(control) || this.panel?.type !== 'device') return false;
    const config = view.config;
    const source = config.effect_category_source;
    const current = this.lightEffectCategoryState(config);
    if (!current?.canWrite || current.pending || current.selected === option || !current.options.includes(option)) return false;
    const effects = this.model(config).actions.set_effect?.options;
    const groups = config.effect_groups;
    const isAll = option === source.all_option;
    if (!effects?.length || (!isAll && !lightEffectCategoryTitles(groups).has(option)) ||
        !groups.some(group => (isAll || group.title === option) && group.effects.some(item => effects.includes(item.effect)))) return false;
    const target = { entity: source.entity, role: 'action' };
    if (!this.model(target).actions.select_option?.options.includes(option)) return false;
    this.requestAction(target, 'select_option', option, control);
    return true;
  }

  lightStatusRefreshTarget(config) {
    const entity = config.light_status_refresh_button;
    const { states = {}, entities, services } = this._hass ?? {};
    if (!canSendDeviceCommands(this._hass) || !isPairedLightStatusRefresh(config.entity, entity, entities) ||
        !Object.hasOwn(services?.button ?? {}, 'press') || this.pending.has(config.entity) ||
        !this.canRequest(entity, 'press_button') ||
        ![config.entity, entity].every(id => isVisibleEntity(id, states, entities, this.config.hiddenEntities))) return;
    const target = { entity, role: 'action', light_status_refresh_for: config.entity };
    if (this.model(target).actions.press_button) return target;
  }

  timerHistoryEntity(config, model) {
    const timer = model.timer?.entity;
    if (!this.canShowTimerUsage(timer)) return;
    if (config.timed?.simple_timer_entity === timer) {
      const reportedTarget = this._hass?.states?.[timer]?.attributes?.switch_entity_id;
      const configuredTarget = config.timed.simple_timer_target ?? config.entity;
      if (typeof reportedTarget === 'string' && /^[a-z_]+\.[a-z0-9_]+$/.test(reportedTarget) &&
          reportedTarget !== configuredTarget) return;
      const status = simpleTimerStatusEntity(this._hass, timer);
      if (this.canShowTimerUsage(status)) return status;
    }
    return timer;
  }

  canShowTimerUsage(entity) {
    return typeof entity === 'string' &&
      isVisibleEntity(entity, this._hass?.states ?? {}, this._hass?.entities, this.config.hiddenEntities);
  }

  canResetTimerUsage(entity) {
    return this.canShowTimerUsage(entity) && simpleTimerUsageResetAvailable(this._hass, entity);
  }

  presetName(preset) {
    return climateOptionLabel('set_preset_mode', preset, [], key => this.t(key));
  }

  canUseRoomPreset(config, model) {
    const hass = this._hass;
    return model.actions.set_preset_mode?.options.includes(config.room_climate_preset.preset) === true &&
      Object.hasOwn(hass?.services?.climate ?? {}, 'set_preset_mode') &&
      isVisibleEntity(config.entity, hass?.states ?? {}, hass?.entities, this.config.hiddenEntities);
  }

  moreInfo(config, source, { shortcutActive, returnTo } = {}) {
    if (this.homeEditing) return;
    if (!this.model(config).actions.more_info) return;
    this.clearCommandNotice();
    this.nativeMoreInfoReturn?.();
    const view = this.ownerDocument.defaultView;
    const event = new view.CustomEvent('hass-more-info', {
      detail: { entityId: config.entity }, bubbles: true, composed: true,
    });
    const panel = this.panel;
    const { modal, modalBody } = this.nodes;
    const fromPanel = panel && modal.open && !modal.hasAttribute('data-closing') && source && modal.contains(source);
    if (fromPanel || shortcutActive) {
      this.nativeMoreInfoReturn = preserveMoreInfoReturn(view, {
        event, source, body: fromPanel ? modalBody : undefined, returnTo,
        active: fromPanel
          ? () => this.isConnected && this.panel === panel && modal.open && !modal.hasAttribute('data-closing')
          : () => !this.panel && shortcutActive(),
        stopped: () => { this.nativeMoreInfoReturn = undefined; },
      });
    }
    this.dispatchEvent(event);
  }

  timerLabel(timer, compact = false) {
    if (!timer || ['idle','unavailable'].includes(timer.state)) return '';
    if (timer.remainingMs === null) return this.t(compact && timer.state === 'active' ? 'timed' : timer.state);
    const seconds = Math.max(0, Math.ceil(timer.remainingMs / 1000));
    const remaining = ltr(Math.floor(seconds/60) + ':' + String(seconds%60).padStart(2,'0'));
    return compact ? remaining : this.t('timed') + ' · ' + remaining;
  }

  updateDevices() {
    const commandsReady = canSendDeviceCommands(this._hass);
    this.updateRoomGroupControls();
    let countdown = false;
    for (const view of this.deviceViews.values()) {
      const model = this.model(view.config);
      const retainedLevel = this.retainedHeaterLevel(model, view.config);
      countdown ||= !!retainedLevel;
      const roomName = view.room ? view.config.room_name : undefined;
      const labelName = roomName || model.name;
      setText(view.name, labelName);
      if (view.standaloneBoiler && view.config.boiler_timer_with_details) {
        view.name.hidden = !view.config.popup_name || view.config.popup_name === labelName;
      }
      view.name.toggleAttribute('data-room-name-hidden', roomName === '' || (view.inlineClimate && roomName === undefined));
      setIcon(view.glyph, (view.room && view.config.room_icon) || model.icon);
      if (model.timer?.state === 'active') countdown = true;
      const media = model.domain === 'media_player' && view.config.role !== 'now_playing' &&
        typeof model.attributes.media_title === 'string'
        ? model.attributes.media_title.trim().slice(0, 160) : '';
      const pending = this.pending.get(view.config.entity);
      const coverVisible = model.domain !== 'cover' || this.entityVisible(view.config.entity);
      const feedback = coverVisible && this.coverFeedback(model, pending);
      if (view.compactCover) {
        view.item.toggleAttribute('data-cover-motion', coverVisible && model.available && coverMovingStates.has(model.state));
      }
      if (view.climatePower) {
        const power = view.climatePower;
        const action = roomClimatePowerAction(model);
        power.dataset.action = action ?? '';
        power.disabled = !commandsReady || !!pending || !climatePowerServiceRegistered(this._hass, action) ||
          !isVisibleEntity(model.entity, this._hass?.states ?? {}, this._hass?.entities, this.config.hiddenEntities);
        const powered = roomClimatePowerState(model);
        label(power, this.t('climate_power') + ' · ' + labelName);
        if (powered !== undefined) power.setAttribute('aria-pressed', String(powered));
        else power.removeAttribute('aria-pressed');
        power.setAttribute('aria-busy', String(!!pending));
      }
      if (view.heaterHeadingPower) {
        const power = view.more;
        const action = homeHeaterPowerAction(this._hass, view.heaterHeadingPower);
        power.dataset.action = action ?? '';
        label(power, action ? this.t('heater_power') + ' · ' + labelName : this.t('more_info'));
        if (action) power.setAttribute('aria-pressed', String(model.state === 'on'));
        else power.removeAttribute('aria-pressed');
        power.setAttribute('aria-busy', String(!!pending));
      }
      if (view.presetShortcut) {
        const action = view.presetShortcut;
        const shortcut = view.config.room_climate_preset;
        const active = model.attributes.preset_mode;
        const observed = model.actions.set_preset_mode?.options.includes(active);
        action.hidden = !this.canUseRoomPreset(view.config, model);
        view.onlyPresetShortcut = shortcut.shortcut_only === true && !action.hidden;
        action.disabled = action.hidden || !!pending;
        action.toggleAttribute('data-highlighted', !!observed && active === (shortcut.highlight_when ?? shortcut.preset));
        action.setAttribute('aria-busy', String(pending?.id === 'set_preset_mode'));
        if (observed) action.setAttribute('aria-description', this.t('climate_current_preset').replace('{preset}', this.presetName(active)));
        else action.removeAttribute('aria-description');
      }
      const deviceStatus = coverVisible
        ? feedback?.requestLabel || this.stateLabel(model, view.inlineClimate ? 'inline-climate' : undefined)
        : this.t('unavailable');
      if (view.vacuumSummary) {
        const stateFor = id => id && isVisibleEntity(id, this._hass?.states ?? {}, this._hass?.entities, this.config.hiddenEntities)
          ? this._hass.states[id] : undefined;
        const vacuumReady = !view.config.vacuum_summary || (model.available && this.entityVisible(model.entity));
        const summary = vacuumReady ? roomVacuumSummary(view.vacuumSummary, stateFor, model.state, view.vacuumStatusLabels) : undefined;
        const parts = [summary?.status ?? (vacuumReady ? deviceStatus : this.t('unavailable'))];
        if (summary?.battery !== undefined) parts.push(this.t('vacuum_room_battery').replace('{value}', ltr(summary.battery + '%')));
        if (summary?.progress !== undefined) parts.push(this.t('vacuum_room_progress').replace('{value}', ltr(summary.progress + '%')));
        const reading = parts.join(' · ');
        setText(view.state, reading);
        const description = [view.panelLaunch?.hint, reading].filter(Boolean).join(' · ');
        if (view.more.getAttribute('aria-description') !== description) view.more.setAttribute('aria-description', description);
      } else if (view.compactMedia) {
        const volume = model.attributes.volume_level;
        const parts = [deviceStatus, model.available && media];
        if (model.available && Number.isFinite(volume) && volume >= 0 && volume <= 1) {
          parts.push(this.t('room_media_volume').replace('{value}', ltr(Math.round(volume * 100) + '%')));
        }
        const reading = parts.filter(Boolean).join(' · ');
        setText(view.state, reading);
        if (view.panelLaunch) {
          const description = [view.panelLaunch.hint, reading].filter(Boolean).join(' · ');
          if (view.more.getAttribute('aria-description') !== description) view.more.setAttribute('aria-description', description);
        }
      } else setText(view.state, deviceStatus + (media ? ' · ' + media : ''));
      if (view.compactDevice && model.domain === 'lock') {
        view.more.setAttribute('aria-description', deviceStatus);
        view.item.dataset.lockState = model.available ? model.state : '';
      }
      view.state.dataset.tone = !coverVisible ? 'quiet' : feedback ? 'moving' : this.tone(model);
      if (view.standaloneBoiler) view.item.toggleAttribute('data-boiler-heating', model.available && model.state === 'on');
      const powerTileAction = view.roomPowerTile && !pending && this.roomPowerTileAction(view.config, model);
      if (view.tileHint !== undefined) {
        const sending = pending && model.available ? this.t('sending').replace('{name}', labelName) : '';
        const attention = model.available ? sending : deviceStatus;
        view.state.hidden = !attention;
        if (attention) setText(view.state, attention);
        // Power tiles with no available action already include the reported state in their label.
        const reported = view.roomPowerTile && !powerTileAction ? '' : deviceStatus;
        const description = [view.tileHint, reported, sending].filter(Boolean).join(' · ');
        if (view.tile.getAttribute('aria-description') !== description) view.tile.setAttribute('aria-description', description);
      }
      if (view.roomPowerTile) {
        const action = powerTileAction;
        if (action) view.tile.dataset.action = action;
        else delete view.tile.dataset.action;
        const actionLabel = action === 'stop_timed' ? this.t('boiler_room_stop') : action ? this.t(action) : deviceStatus;
        label(view.tile, labelName + ' · ' + actionLabel);
        const assumedBoiler = view.config.room_boiler_quick_power && model.attributes.assumed_state === true;
        if (!assumedBoiler && model.available && view.config.role !== 'status' && ['on','off'].includes(model.state)) {
          view.tile.setAttribute('aria-pressed', String(model.state === 'on'));
        } else view.tile.removeAttribute('aria-pressed');
        view.tile.setAttribute('aria-busy', String(!!pending));
        continue;
      }
      if (view.tile && !view.panelLaunch) {
        const actionId = model.state === 'off' ? 'turn_on' : 'turn_off';
        const toggles = !!model.actions[actionId];
        label(view.tile, labelName + ' · ' + this.t(toggles ? actionId : 'more_info'));
        if (toggles) view.tile.setAttribute('aria-pressed', String(model.state === 'on'));
        else view.tile.removeAttribute('aria-pressed');
        if (model.domain === 'light') {
          if (toggles && !this.canRequest(view.config.entity, actionId, view.config)) {
            view.tile.setAttribute('aria-disabled', 'true');
          } else view.tile.removeAttribute('aria-disabled');
        }
        view.tile.setAttribute('aria-busy', String(!!pending));
        if (!view.room) view.tile.disabled = !toggles && !model.actions.more_info;
        if (!view.inlineLight) continue;
      }
      if (view.panelLaunch) {
        const launch = view.more ?? view.tile;
        const scheduleEntry = view.boilerScheduleLink;
        const schedule = scheduleEntry && canOpenBoilerSchedule(view.config, this._hass, this.config.hiddenEntities);
        if (scheduleEntry) {
          launch.toggleAttribute('data-room-boiler-schedule', schedule);
          setIcon(scheduleEntry.glyph, schedule ? 'mdi:calendar-clock' : 'mdi:arrow-top-right');
          scheduleEntry.caption.hidden = !schedule;
          if (schedule) launch.setAttribute('aria-description',
            this.t('room_panel_hold').replace('{name}', this.t('device_controls')));
          else launch.removeAttribute('aria-description');
        }
        label(launch, labelName + ' · ' + (schedule ? this.t('boiler_schedule') : view.panelLaunch.action));
        if (view.panelLaunch.native) launch.disabled = !model.actions.more_info;
        if (view.panelLaunch.hint && launch.title !== view.panelLaunch.hint) launch.title = view.panelLaunch.hint;
        if (view.tile) continue;
      } else if (view.more) {
        view.more.hidden = !model.actions.more_info;
        if (view.inlineClimate) label(view.more, this.t('more_info') + ' · ' + labelName);
      }
      const timerLayout = model.timer ? [model.timer.state, Number.isFinite(model.timer.usedSeconds), model.state === 'on'] : null;
      const coverClass = model.domain === 'cover' ? model.attributes.device_class : null;
      const confirmedIdle = model.available && model.state === 'off' && model.timer?.state === 'idle';
      const hideIdleTimedOff = confirmedIdle &&
        (view.compactHeater || (view.standaloneBoiler && !!model.actions.start_timed));
      const compactCommands = view.compactDevice && this.roomCompactCommands(model);
      const mutePlaceholder = view.compactDevice && view.compactMedia && compactMediaMutePlaceholder(model);
      const lightModes = model.attributes.supported_color_modes;
      const filledStandaloneRail = view.lightPower && view.compactLightReading && !view.dualLightDetail &&
        Array.isArray(lightModes) && lightModes.every(mode => whiteLightModes.has(mode));
      view.filledWhiteLightRail = Boolean((view.compactInlineLight || filledStandaloneRail) && model.actions.set_color_temp_kelvin);
      const signature = JSON.stringify([actionsInOrder.map(id => model.actions[id] || null), timerLayout,
        model.levelAction, coverClass, hideIdleTimedOff, compactCommands, mutePlaceholder, mutePlaceholder && model.attributes.is_volume_muted === true,
        view.filledWhiteLightRail, view.onlyPresetShortcut, returningVacuumLocate(model)]);

      if (signature !== view.signature) {
        view.signature = signature;
        this.buildActions(view, model, hideIdleTimedOff, compactCommands, mutePlaceholder);
      }
      if (view.lightPower && (view.compactLight || view.compactColorLight)) {
        const power = view.lightPower;
        const actionId = model.state === 'on' ? 'turn_off' : 'turn_on';
        power.dataset.action = actionId;
        power.toggleAttribute('data-powered', model.state === 'on');
        power.disabled = !commandsReady || !this.canRequest(view.config.entity, actionId);
        label(power, this.t(actionId));
      }
      if (view.lightStatusRefresh) {
        view.lightStatusRefresh.disabled = !this.lightStatusRefreshTarget(view.config);
        view.lightStatusRefresh.setAttribute('aria-busy', String(this.pending.has(view.config.light_status_refresh_button)));
      }
      view.item.setAttribute('aria-busy', String(!!pending));
      for (const control of view.group.querySelectorAll('button,input,select')) {
        if (control.dataset.lightMode || control.hasAttribute('data-room-mute-placeholder') ||
            control.classList.contains('target-reading')) continue;
        const id = control.dataset.action;
        const requiresConnection = id && id !== 'more_info';
        control.disabled = (requiresConnection && !commandsReady) || !coverVisible ||
          !this.canRequest(view.config.entity, id, view.config) ||
          (routesFixedLightColor(view.config, id) && !this.deviceActionVisible(view.config, id)) ||
          (id === 'locate' && !model.actions.locate) ||
          (view.compactCover && !allowsCoverRailAction(model, id));
      }
      view.special.update(model, pending, retainedLevel);
      view.effectGallery?.update(model, commandsReady && this.canRequest(view.config.entity, 'set_effect'));
      view.colorPalette?.update(model, pending);
      view.whitePresets?.update(model);
      for (const field of view.fields) {
        this.syncField(field, model);
        if (field.valid && !field.valid(field.input.value)) field.apply.disabled = true;
      }
    }
    return countdown;
  }

  preserveToolbarPress(element, panel) {
    preserveToolbarPopupPress(element, panel.kind, panel.id || panel.kind,
      () => this.isConnected && !this.nodes.modal.open && !this.homeEditing,
      () => this.popupHistoryPath === this.ownerDocument.defaultView.location.pathname && isActiveDashboardPage(this));
  }

  mountScreensButton() {
    const name = homeNavigationTitle(this.config.locale);
    const glyph = 'mdi:apps';
    const screens = homeButton('chrome-button', name, glyph);
    const usedIds = new Set(this.config.toolbar?.map(item => item.id) ?? []);
    let id = 'bayit9-screens';
    for (let index = 2; usedIds.has(id); index++) id = 'bayit9-screens-' + index;
    this.screensToolbar = { kind: 'screens', id, name, icon: glyph };
    screens.dataset.role = 'screens';
    screens.setAttribute('aria-haspopup', 'dialog');
    screens.onclick = activation => {
      if (!this.homeEditing) this.openPanel('screens', screens, undefined, undefined, this.screensToolbar, undefined, { activation });
    };
    this.preserveToolbarPress(screens, this.screensToolbar);
    const tail = this.toolbarViews.at(-1);
    this.nodes.toolbarActions.insertBefore(screens, tail?.kind === 'settings' ? tail.element : null);
  }

  favoriteScope() {
    return { ownerDocument: this.ownerDocument, locale: this.config.locale, scope: this.config.storageKey,
      userId: this._hass?.user?.id };
  }

  favorites(roomId) {
    const scope = this.favoriteScope();
    if (!scope.userId) return [];
    return getFinderFavorites({ ...scope, inventory: this.finderEntries(), roomId });
  }

  createPin(room, device) {
    if (!this.config.page || !room || !this._hass?.user?.id) return null;
    const scope = this.favoriteScope();
    const key = { ...scope, roomId: room.id, entityId: device?.entity };
    const name = device?.room_name || device?.name || device?.entity || room.name;
    return createFavoriteButton({
      ...scope, name, pressed: isFinderFavorite(key),
      onToggle: () => {
        const current = this.roomViews.get(room.id)?.room;
        if (this._hass?.user?.id !== scope.userId || !current ||
            (device && (current.panelHidden?.has(device.entity) || !this.entityVisible(device.entity)))) return undefined;
        return toggleFinderFavorite(key);
      },
    });
  }

  addFavoritePin(room, device) {
    const pin = this.createPin(room, device);
    if (!pin) return;
    this.nodes.modalHeadingActions.append(pin);
    this.nodes.modalHeadingActions.hidden = false;
  }

  watchFavorites(refresh) {
    this.releaseFavoriteWatch?.();
    const dispose = watchFinderFavorites(this.favoriteScope(), refresh);
    this.releaseFavoriteWatch = () => {
      this.releaseFavoriteWatch = undefined;
      dispose();
    };
  }

  openFavorite(entry, source, activation, finderReturn) {
    const view = this.roomViews.get(entry.room);
    if (!view) return;
    if (!entry.entity) {
      if (view.heading.closest('[hidden]')) return;
      this.openPanel('room', view.heading, view.room, undefined, undefined, undefined, { activation, finderReturn });
      return;
    }
    const device = view.room.entities.find(item => item.entity === entry.entity);
    if (!device || !this.entityVisible(entry.entity) || view.room.panelHidden?.has(entry.entity)) return;
    const fromRoom = this.panel?.type === 'room' && this.panel.room === view.room;
    const shortcut = view.shortcut.get(entry.entity)?.el;
    const visibleShortcut = shortcut?.isConnected && !shortcut.closest('[hidden]') ? shortcut : null;
    const useNativeDetails = (!fromRoom && visibleShortcut && view.room.shortcutDetailRoutes?.[entry.entity] === 'native') ||
      (supportsShortcutWithoutDetails(device) && view.room.shortcutNoDetails?.has(entry.entity));
    if (useNativeDetails) this.moreInfo(device, source);
    // Search results and favorites name a specific device. Alternate room shortcut
    // actions apply only when that shortcut is held.
    else this.openPanel('device', fromRoom ? source : visibleShortcut ?? view.heading, view.room,
      device.entity, undefined, undefined, { activation, finderReturn });
  }

  paintHomeNavigation(observe = true) {
    const { content, modalHeadingActions } = this.nodes;
    content.className = 'navigation-page';
    const active = this.shadowRoot.activeElement;
    const focused = active?.dataset.favoriteRoute;
    const focusedEdit = content.contains(active) && active?.dataset.role === 'toolbar-edit-index';
    const favorites = this.favorites();
    this.panel.visibleFavorites = favorites;
    content.replaceChildren(createHomeNavigation({
      ...this.favoriteScope(), screens: this.settingsScreens(), favorites, renderIcon: glyph => icon(glyph, true),
      onScreen: (item, source, activation) => {
        if (item.kind === 'link') location.assign(item.path);
        else this.openPanel(item.kind, source, undefined, undefined, item, undefined, { activation });
      },
      onFavorite: (entry, source, activation) => this.openFavorite(entry, source, activation),
      onFinder: (source, activation, mode) => this.openFinder(source, { activation, state: { mode } }),
    }));
    const rooms = [...this.roomViews.values()].filter(view => view.shortcut.size)
      .map(view => ({ name: view.room.name, controls: [...view.shortcut.values()] }));
    if (rooms.length) {
      const guide = createShortcutGuide({ document: this.ownerDocument, translate: key => this.t(key), rooms,
        icon: glyph => icon(glyph) });
      this.panel.shortcutGuide = guide;
      const navigation = content.firstElementChild;
      navigation.firstElementChild.after(guide.element);
    }
    this.syncToolbarEditLauncher();
    if (focusedEdit) content.querySelector('[data-role=toolbar-edit-index]')?.focus({ preventScroll: true });
    if (focused) [...content.querySelectorAll('[data-favorite-route]')]
      .find(node => node.dataset.favoriteRoute === focused)?.focus({ preventScroll: true });
    if (!observe) return;
    modalHeadingActions.replaceChildren();
    if (this.canEditHome()) {
      const edit = homeButton('round-action', this.t('home_edit_dashboard'), 'mdi:pencil-outline');
      edit.onclick = () => void this.beginHomeEditing(edit);
      modalHeadingActions.append(edit);
    }
    const settings = this.toolbarViews.find(view => view.kind === 'settings' && !view.element.hidden);
    if (settings) {
      const gear = homeButton('round-action navigation-settings', settings.panel.name, settings.panel.icon);
      gear.setAttribute('aria-haspopup', 'dialog');
      gear.onclick = activation => this.openPanel('settings', gear, undefined, undefined, settings.panel, undefined, { activation });
      modalHeadingActions.append(gear);
    }
    modalHeadingActions.hidden = !modalHeadingActions.childElementCount;
    this.watchFavorites(() => this.paintHomeNavigation(false));
  }

  paintRoomFavorites(room, observe = true) {
    if (!this.config.page || this.panel?.editRoom) return;
    const { content, close } = this.nodes;
    const previous = content.querySelector('.room-favorites');
    const active = this.shadowRoot.activeElement;
    const focused = previous?.contains(active) ? active.dataset.favoriteRoute : undefined;
    previous?.remove();
    const favorites = this.favorites(room.id);
    this.panel.visibleFavorites = favorites;
    const section = createRoomFavorites({
      ...this.favoriteScope(), favorites, renderIcon: glyph => icon(glyph, true),
      onFavorite: (entry, source, activation) => this.openFavorite(entry, source, activation),
    });
    if (section) content.prepend(section);
    if (focused) {
      const target = [...(section?.querySelectorAll('[data-favorite-route]') ?? [])]
        .find(node => node.dataset.favoriteRoute === focused);
      (target ?? close).focus({ preventScroll: true });
    }
    if (observe) this.watchFavorites(() => this.paintRoomFavorites(room, false));
  }

  refreshFavoriteAccount() {
    const { type, room, device } = this.panel;
    if (type !== 'room' && type !== 'device') return;
    const { modal, modalHeadingActions } = this.nodes;
    modalHeadingActions.querySelector('.navigation-favorite-pin')?.remove();
    if (type === 'room') {
      modalHeadingActions.querySelector('[data-role=room-edit]')?.remove();
      this.addRoomEditLauncher(room);
      this.addFavoritePin(room);
      this.paintRoomFavorites(room);
    } else if (!modal.matches('[data-standalone-heater],[data-standalone-climate]')) {
      this.addFavoritePin(room, device);
    }
    modalHeadingActions.hidden = !modalHeadingActions.childElementCount;
  }

  refreshFavoriteAvailability() {
    const panel = this.panel;
    if (!panel?.visibleFavorites?.some(({ entity, available }) => {
      if (!entity) return false;
      const state = this._hass?.states?.[entity]?.state;
      return !this.entityVisible(entity) || (!['unavailable', 'unknown'].includes(state) !== available);
    })) return;
    if (panel.type === 'screens') this.paintHomeNavigation(false);
    if (panel.type === 'room') this.paintRoomFavorites(panel.room, false);
  }

  discoverySummary(rooms = this.config.rooms) {
    return homeDiscoverySummary(rooms, this._hass, {
      unassignedRoomId: this.config.homeDiscovery?.unassignedRoom, visible: entity => this.entityVisible(entity),
    });
  }

  updateHomeDiscovery() {
    const { discoveryEntry, roomScroll, rooms, empty, homeEditBar } = this.nodes;
    const mode = this.homeEditing ? 'edit' : 'initial';
    const user = this._hass?.user?.id;
    const info = this.config.homeDiscovery;
    const view = this.ownerDocument.defaultView;
    // The discovery prompt is for a new dashboard, or an administrator actively arranging this home.
    const initial = mode === 'initial' && info?.fresh && !hasReviewedHomeDiscovery(view, this.config.storageKey, user);
    const unassignedCount = mode === 'edit' && info?.unassignedRoom ? this.discoverySummary().unassignedCount : 0;
    discoveryEntry.hidden = !user || !this.canEditHome() || !(initial || unassignedCount);
    if (discoveryEntry.hidden) return;
    const caption = homeDiscoveryEntryLabel(this.config.locale, mode, unassignedCount);
    label(discoveryEntry, caption);
    if (!discoveryEntry.lastElementChild?.classList.contains('discovery-caption')) discoveryEntry.append(make('span', 'discovery-caption'));
    setText(discoveryEntry.lastElementChild, caption);
    const parent = mode === 'edit' ? homeEditBar : this.roomViews.size ? roomScroll : empty;
    if (discoveryEntry.parentElement !== parent) {
      if (parent === roomScroll) roomScroll.insertBefore(discoveryEntry, rooms);
      else parent.append(discoveryEntry);
    }
  }

  openHomeDiscovery(source, activation) {
    if (!this.canEditHome() || source.hidden) return;
    this.openPanel('discovery', source, undefined, undefined, undefined, undefined,
      { activation, setupTitle: homeDiscoveryTitle(this.config.locale) });
  }

  paintHomeDiscovery() {
    const { content } = this.nodes;
    const finish = () => {
      markHomeDiscoveryReviewed(this.ownerDocument.defaultView, this.config.storageKey, this._hass?.user?.id);
    };
    content.className = 'discovery-page';
    content.replaceChildren(createHomeDiscoveryReview({
      ...this.favoriteScope(), summary: this.discoverySummary(),
      onEditLayout: this.homeEditing ? undefined : async activation => {
        if (await this.beginHomeEditing(activation.currentTarget, { activation, guided: true })) finish();
      },
      onAssign: (items, roomId, control) => this.assignDiscoveredItems(items, roomId, control, finish),
      onContinue: () => {
        finish();
        this.dismissPanel();
      },
    }));
  }

  async assignDiscoveredItems(items, roomId, control, finish) {
    const panel = this.panel;
    const { modal } = this.nodes;
    if (!items.length || !this.canEditHome() || panel?.type !== 'discovery') return false;
    const startEditing = !this.homeEditing;
    if (startEditing && !await this.beginHomeEditing(control, { guided: true, retainPanel: true })) return false;
    if (this.panel !== panel || !modal.open || modal.hasAttribute('data-closing') || !control.isConnected) return false;

    const { draft } = this.homeSession;
    const rooms = this.previewHomeRooms(draft);
    const unassigned = this.discoverySummary(rooms);
    const eligible = new Map(unassigned.unassignedItems.map(item => [item.key, item.entities]));
    const room = unassigned.rooms.some(item => item.id === roomId) && rooms.find(item => item.id === roomId);
    const unchanged = items.every(item => {
      const current = eligible.get(item.key);
      return current?.length === item.entities.length && item.entities.every(entity => current.includes(entity));
    });
    if (room && unchanged) {
      const nativeArea = dashboardRoomOptions(draft, this._hass).some(item => item.id === room.id && !item.custom);
      const entities = items.flatMap(item => item.entities);
      if (this.applyInlineEdit(strategy => addRoomDevices(strategy, { ...room, nativeArea }, entities))) {
        finish();
        this.dismissPanel({ immediate: true, restoreFocus: false });
        this.nodes.homeEditDone?.parentElement?.focus({ preventScroll: true });
        this.announce(this.t('home_edit_assignment_staged'));
        return true;
      }
    }
    if (startEditing) this.setHomeEditing(false, { focus: false });
    return false;
  }

  settingsScreens(options) {
    return settingsScreenEntries(this.config, options).map(item => ({
      ...item, icon:item.icon ?? toolbarIcons[item.kind], name:item.label || this.t(item.kind),
    }));
  }

  openFinder(source, { activation, keyboard = false, state, hash } = {}) {
    if (!this.config?.page) return;
    this.openPanel('finder', source, undefined, undefined, undefined, undefined,
      { activation, setupTitle: finderTitle(this.config.locale), finderState: state, hash });
    const restoreScroll = () => { this.nodes.modalBody.scrollTop = state.scrollTop; };
    if (state?.scrollTop) restoreScroll();
    if (keyboard) this.finder?.focus();
    else if (state?.resultFocus) this.finder?.focusResult(state.resultFocus, restoreScroll);
  }

  finderSnapshot(source) {
    const view = this.ownerDocument.defaultView;
    const user = this._hass?.user?.id;
    if (!user || !this.finder || this.panel?.finderUser !== user || !this.nodes.modal.open ||
        this.nodes.modal.hasAttribute('data-closing') || view.location.pathname !== this.popupHistoryPath ||
        view.location.hash !== (this.panel.routeHash ?? '')) return;
    return { scope: this.config.storageKey, user, href: view.location.href, state: {
      ...this.finder.snapshot(),
      scrollTop: this.nodes.modalBody.scrollTop,
      resultFocus: source?.dataset.finderFocus,
    } };
  }

  finderReturnAvailable() {
    const transfer = this.panel?.finderReturn;
    return Boolean(transfer && this.config?.page && transfer.scope === this.config.storageKey &&
      transfer.user === this._hass?.user?.id && this.isConnected);
  }

  returnToFinder({ locationChanged = false } = {}) {
    const panel = this.panel;
    const { modal } = this.nodes;
    const active = () => this.panel === panel && this.finderReturnAvailable() && modal.open && !modal.hasAttribute('data-closing');
    if (!active()) return false;
    const { href, state } = panel.finderReturn;
    const view = this.ownerDocument.defaultView;
    const show = () => {
      this.openFinder(null, { state, hash: view.location.hash });
      return true;
    };
    if (view.location.href === href) return show();
    if (locationChanged) return false;
    const replace = () => {
      if (active() && this.popupHistory?.restoreFinderLocation(panel.routeHash, href)) return show();
      return false;
    };
    return this.popupHistory?.backToFinder(href, replace) || replace();
  }

  keepFinderHandoff() {
    const view = this.ownerDocument.defaultView;
    let transfer = this.finderSnapshot();
    const detail = this.panel?.finderReturn;
    const { modal } = this.nodes;
    if (!transfer && detail && detail.user === this._hass?.user?.id && detail.scope === this.config?.storageKey &&
        modal.open && !modal.hasAttribute('data-closing') && view.location.pathname === this.popupHistoryPath &&
        view.location.hash === this.panel.routeHash) {
      transfer = { ...detail, detailHref: view.location.href };
    }
    if (!transfer) return;
    const previous = finderHandoffs.get(view);
    view.clearTimeout(previous?.timeout);
    transfer.timeout = view.setTimeout(() => {
      if (finderHandoffs.get(view) === transfer) finderHandoffs.delete(view);
    }, 4000);
    finderHandoffs.set(view, transfer);
  }

  restoreFinderHandoff() {
    const view = this.ownerDocument.defaultView;
    const transfer = finderHandoffs.get(view);
    if (!transfer || !this.config?.page || !this.isConnected || !this._hass?.states ||
        transfer.scope !== this.config.storageKey || transfer.user !== this._hass?.user?.id ||
        (transfer.detailHref ?? transfer.href) !== view.location.href || this.nodes.confirm.open) return;
    if (transfer.detailHref && (!this.nodes.modal.open || this.panel?.routeHash !== view.location.hash)) return;
    finderHandoffs.delete(view);
    view.clearTimeout(transfer.timeout);
    if (transfer.detailHref) {
      const { scope, user, href, state } = transfer;
      this.panel.finderReturn = { scope, user, href, state };
      this.updatePanelBack();
    } else this.openFinder(null, { state: transfer.state, keyboard: transfer.state.focused, hash: view.location.hash });
  }

  disposeFinder() {
    this.finderRegistry?.dispose();
    this.finderRegistry = undefined;
    this.finder?.dispose();
    this.finder = undefined;
  }

  finderEntries() {
    const states = this._hass?.states ?? {};
    const registry = this._hass?.entities ?? {};
    const rooms = this.config.rooms;
    const devices = rooms.flatMap(room => room.entities.flatMap(device => {
      const { entity } = device;
      if (!this.entityVisible(entity) || room.panelHidden?.has(entity)) return [];
      const { attributes = {}, state } = states[entity];
      const info = registry[entity];
      const metadata = this.finderRegistry?.get(entity) ?? info;
      const name = device.room_name || device.name || info?.name || attributes.friendly_name || entity;
      const glyph = device.room_icon || device.icon || attributes.icon || DEVICE_ICONS[domainFor(device)];
      return [{ room: room.id, entity, name, icon: glyph, kind: device.kind,
        keywords: [attributes.friendly_name, metadata?.original_name, ...(Array.isArray(metadata?.aliases) ? metadata.aliases : [])]
          .filter(value => typeof value === 'string' && value),
        available: !['unavailable', 'unknown'].includes(state) }];
    }));
    this.finderRegistry?.update(this._hass, devices.map(device => device.entity));
    return { rooms, devices };
  }

  paintFinder() {
    const { content } = this.nodes;
    this.disposeFinder();
    this.panel.finderUser = this._hass?.user?.id;
    const state = this.panel.finderState;
    this.panel.finderState = undefined;
    this.finderRegistry = createEntityRegistryLookup(() => this.finder?.refresh(), {
      project: entry => entry && { aliases: entry.aliases, original_name: entry.original_name },
    });
    this.finder = createDeviceFinder({
      ownerDocument: this.ownerDocument, locale: this.config.locale,
      scope: this.config.storageKey, userId: this.panel.finderUser, state,
      getEntries: () => this.finderEntries(),
      onRoom: (roomId, source, activation) => this.openFavorite({ room: roomId }, source, activation, this.finderSnapshot(source)),
      onDevice: (roomId, entityId, source, activation) =>
        this.openFavorite({ room: roomId, entity: entityId }, source, activation, this.finderSnapshot(source)),
    });
    content.className = 'finder-page';
    content.replaceChildren(this.finder.element);
  }

  paintSettings() {
    const content = this.nodes.content;
    content.className = 'settings';
    content.replaceChildren();
    const deviceAppearance = make('section', 'appearance-preferences');
    const appearanceRows = make('div', 'settings-list');
    const household = this.canSyncAppearance() || Object.keys(this.config.appearanceHelpers).length;
    deviceAppearance.setAttribute('aria-label', this.t(household ? 'appearance_household' : 'appearance_browser'));
    deviceAppearance.append(make('h3', 'settings-group-title', this.t('settings_appearance')), appearanceRows);
    this.wallpaperGallery = createWallpaperGallery({ locale: this.config.locale, controller: this.wallpaper,
      selected: this.activeWallpaper || this.config.background, sharedWallpapers: this.config.sharedWallpapers,
      isHouseholdChoice: id => this.sharesAppearance('background', id),
      canChoose: id => this.canChooseAppearance('background', id),
      onSelect: id => this.chooseAppearance('background', id),
      onUpload: file => this.selectWallpaper(personalWallpaperId, { file }) });
    appearanceRows.append(this.wallpaperGallery.element);
    const arrange = make('details', 'appearance-disclosure appearance-layout');
    const layoutSummary = make('summary');
    const layoutValue = make('span');
    const shapeValue = make('span');
    const layoutPreview = make('span', 'appearance-layout-current');
    layoutPreview.append(layoutValue, shapeValue);
    layoutSummary.append(icon('mdi:view-dashboard-outline', true),
      make('span', 'appearance-layout-label', this.t('appearance_layout')), layoutPreview);
    const arrangement = make('div', 'appearance-layout-options');
    arrange.append(layoutSummary, arrangement);
    for (const key of ['shape','layout']) {
      const shape = key === 'shape';
      const values = shape ? ['circle', ...options.shape.filter(value => value !== 'circle')] : options.layout;
      const group = make('fieldset', 'prefs-group');
      group.append(make('legend', '', this.t(key)));
      const choices = make('div', 'prefs-options');
      choices.dataset.appearanceChoices = key;
      for (const value of values) {
        const el = button('control-button', this.t(value));
        if (shape) {
          const swatch = make('span', 'shape-swatch');
          swatch.setAttribute('aria-hidden', 'true');
          el.prepend(swatch);
        }
        el.value = value;
        el.dataset.preference = key;
        el.onclick = () => this.chooseAppearance(key, value);
        choices.append(el);
      }
      group.append(choices);
      arrangement.append(group);
    }
    const appearanceActions = make('div', 'appearance-actions');
    const focusSummary = (control, wallpaperChanged) => {
      if (this.shadowRoot.activeElement !== control) return;
      const wallpaperSummary = !arrange.open && wallpaperChanged && this.wallpaperGallery.element.querySelector('summary');
      (wallpaperSummary || layoutSummary).focus({ preventScroll: true });
    };
    const status = make('p', 'setup-status');
    status.setAttribute('role', 'status');
    const reset = button('control-button', this.t('appearance_reset'));
    reset.onclick = () => {
      if (this.canSyncAppearance() && this.appearanceSave) return;
      focusSummary(reset, this.displayedAppearance('background') !== this.householdAppearance('background'));
      status.textContent = '';
      this.preferences = {};
      this.persistPreferences();
    };
    const actions = { element: appearanceActions, panel: this.panel, reset, status, layoutValue, shapeValue };
    this.appearanceActions = actions;
    appearanceActions.append(reset);
    if (this.config.page && this._hass?.user?.is_admin && !this.canSyncAppearance()) {
      actions.share = button('control-button', this.t('appearance_share'), 'mdi:content-save-outline');
      actions.share.onclick = () => {
        focusSummary(actions.share, Object.hasOwn(this.appearanceChanges(), 'background'));
        void this.saveAppearance(actions);
      };
      appearanceActions.append(actions.share);
    }
    appearanceActions.append(status);
    appearanceRows.append(arrange);
    deviceAppearance.append(appearanceActions);
    content.append(deviceAppearance);
    this.applyPreferences();

    const settingsAction = (name, glyph, noteKey) => {
      const control = button('control-button settings-action');
      control.append(icon(glyph, true));
      const caption = make('span', 'settings-caption');
      caption.dir = 'auto';
      caption.append(make('span', 'settings-label', name));
      if (noteKey) {
        const description = make('small', 'settings-description', this.t(noteKey));
        description.id = noteKey;
        control.setAttribute('aria-label', name);
        control.setAttribute('aria-describedby', description.id);
        caption.append(description);
      }
      control.append(caption);
      return control;
    };
    const manage = make('section', 'settings-management');
    const managementRows = make('div', 'settings-list');
    if (this.canEditHome()) {
      const edit = settingsAction(this.t('home_edit_dashboard'), 'mdi:pencil-outline', 'settings_edit_note');
      edit.classList.add('home-edit-entry');
      edit.onclick = () => void this.beginHomeEditing(edit);
      managementRows.append(edit);
    }
    if (this._hass?.user?.is_admin) {
      const setup = settingsAction(this.t('setup'), 'mdi:tune-variant', 'settings_setup_note');
      setup.classList.add('setup-entry');
      setup.onclick = activation => {
        const toolbar = this.panel?.toolbar ?? { kind: 'settings', name: this.t('settings'), icon: toolbarIcons.settings };
        this.openSetup(setup, { activation, toolbarReturn: { toolbar, scrollTop: this.nodes.modalBody.scrollTop } });
      };
      managementRows.append(setup);
    }
    if (managementRows.childElementCount) {
      manage.append(make('h3', 'settings-group-title', this.t('settings_manage')), managementRows);
      content.prepend(manage);
    }
    if (this.config.page) {
      const title = finderTitle(this.config.locale);
      const finder = homeButton('round-action finder-entry', title, 'mdi:magnify');
      finder.title = title;
      finder.setAttribute('aria-haspopup', 'dialog');
      finder.setAttribute('aria-keyshortcuts', '/');
      finder.onclick = activation => this.openFinder(finder, { activation });
      const { modalHeadingActions } = this.nodes;
      modalHeadingActions.replaceChildren(finder);
      modalHeadingActions.hidden = false;
    }
    const system = make('div', 'settings-system');
    if (this.config.page && this.config.fullscreen) {
      const bypass = new URL(location.href).searchParams.has('disable_km');
      const menu = settingsAction(this.t(bypass ? 'fullscreen' : 'ha_menu'), 'mdi:menu');
      menu.onclick = () => {
        this.dismissPanel({ immediate: true, restoreFocus: false });
        this.pageChrome.toggleHomeAssistantMenu();
      };
      system.append(menu);
    }
    if (system.childElementCount) content.append(system);
  }

  syncToolbarEditLauncher() {
    const panel = this.panel;
    const toolbar = panel?.toolbar;
    if (!toolbar || toolbar.kind === 'settings') return;
    const screens = toolbar.kind === 'screens';
    const { content, modalHeadingActions } = this.nodes;
    const host = screens ? content.querySelector('.home-navigation') : modalHeadingActions;
    if (!host) return;
    const role = screens ? 'toolbar-edit-index' : 'toolbar-panel-edit';
    const current = host.querySelector('[data-role=' + role + ']');
    if (!this.canEditHome()) {
      current?.remove();
      if (!screens) host.hidden = !host.childElementCount;
      return;
    }
    if (current) return;
    const control = screens ? button('navigation-tile', this.t('toolbar_manage'), 'mdi:tune-variant')
      : homeButton('round-action', this.t('toolbar_edit_panel'), 'mdi:pencil-outline');
    control.dataset.role = role;
    control.setAttribute('aria-haspopup', 'dialog');
    control.onclick = activation => {
      if (this.panel !== panel || !this.canEditHome() || !this.nodes.modal.open ||
          this.nodes.modal.hasAttribute('data-closing')) return;
      const { returnTo, finderReturn } = panel;
      this.openSetup(control, {
        activation,
        setupTarget: { toolbar: true, toolbarPanel: screens ? undefined : {
          id: toolbar.id || toolbar.kind, kind: toolbar.kind, automatic: toolbar.automatic === true,
        } },
        setupTitle: screens ? this.t('toolbar_manage') : this.t('toolbar_edit_named')
          .replace('{name}', () => toolbar.name || toolbar.label || this.t(toolbar.kind)),
        toolbarReturn: { toolbar, returnTo, finderReturn, scrollTop: this.nodes.modalBody.scrollTop },
      });
    };
    host.append(control);
    host.hidden = false;
  }

  openSetup(source, navigation) {
    if (!this._hass?.user?.is_admin || (this.canSyncAppearance() && this.appearanceSave)) return;
    this.openPanel('setup', source, undefined, undefined, undefined, undefined, navigation);
  }

  buildHomeEditReview(session) {
    const review = make('section', 'home-edit-review');
    const realRooms = strategy => this.previewHomeRooms(strategy).filter(room => room.id !== this.config.homeDiscovery?.unassignedRoom);
    const summary = summarizeHomeChanges(realRooms(session.base.strategy), realRooms(session.draft));
    if (summary.reordered) review.append(make('p', 'home-edit-review-order', this.t('home_edit_review_order')));
    for (const item of summary.rooms) {
      const section = make('section', 'home-edit-review-room');
      section.append(make('h3', '', item.name));
      const list = make('ul');
      const change = (condition, label) => { if (condition) list.append(make('li', '', label)); };
      change(item.created, this.t('home_edit_review_created'));
      change(item.hidden, this.t('home_edit_review_hidden'));
      change(item.renamed, this.t('home_edit_review_renamed').replace('{name}', item.renamed));
      change(item.icon, this.t('home_edit_review_icon'));
      change(item.temperature, this.t('home_edit_review_temperature'));
      for (const [key, listItems] of [['added', item.added], ['removed', item.removed],
        ['names', item.deviceNames], ['device_icons', item.deviceIcons]]) {
        if (listItems?.length) change(true, this.t('home_edit_review_' + key) + ' · ' + listItems.join(', '));
      }
      change(item.devicesReordered, this.t('home_edit_review_devices'));
      change(item.shortcuts, this.t('home_edit_review_shortcuts'));
      section.append(list);
      review.append(section);
    }
    review.append(make('p', 'setup-status', this.t('home_edit_review_message')));
    return review;
  }

  async paintSetup() {
    const page = this.panel;
    const review = page.setupTarget?.review === true;
    const autoSave = page.setupTarget?.autoSave === true;
    const userId = this._hass?.user?.id;
    const authority = this.setupAuthorityEpoch;
    const view = this.ownerDocument.defaultView;
    const drafts = setupDraftStore(view);
    const { content, setupFooter } = this.nodes;
    setupFooter.hidden = true;
    setupFooter.replaceChildren();
    const status = make('p', 'setup-status', this.t('setup_loading'));
    status.setAttribute('role', 'status');
    content.className = 'setup-page';
    content.replaceChildren(status);
    this.setup = null;
    const owner = () => this.setupAuthorityEpoch === authority &&
      this._hass?.user?.id === userId && this._hass?.user?.is_admin === true;
    const active = () => this.panel === page && owner() && !this.nodes.modal.hasAttribute('data-closing');
    try {
      let current = await loadConfiguration(this._hass, location.pathname);
      if (!active()) return;
      const pending = drafts.get(userId, current.urlPath)?.pendingSave;
      if (pending) {
        // A dismissed editor can be reopened before its save request finishes.
        await pending.catch(() => {});
        if (!active()) return;
        current = await loadConfiguration(this._hass, location.pathname);
        if (!active()) return;
      }
      const restored = drafts.restore(userId, current);
      const session = restored ?? (this.homeSession?.base.urlPath === current.urlPath ? this.homeSession :
        { base: current, draft: current.strategy });
      const save = button('control-button', this.t('setup_save'), 'mdi:content-save-outline');
      const recover = button('control-button', this.t('setup_resolve_conflicts'));
      const discard = button('control-button', this.t('setup_discard'));
      const compare = button('control-button', this.t('setup_compare_conflicts'));
      const comparison = make('section', 'setup-conflicts');
      comparison.id = 'bayit-setup-conflict-list';
      compare.setAttribute('aria-controls', comparison.id);
      const focusComparison = () => {
        const heading = comparison.querySelector('h3');
        heading?.focus({ preventScroll: true });
        heading?.scrollIntoView({ block: 'start' });
      };
      compare.onclick = focusComparison;
      let editor;
      let recovering = false;
      let announceRestoredDraft = restored && this.homeSession !== session;
      let feedback = '';
      let renderedOffline;
      let conflictValues;
      let comparedDraft;
      let comparedSaved;
      const dirty = () => JSON.stringify(session.draft) !== JSON.stringify(session.base.strategy);
      const updateActions = () => {
        const conflicts = configurationDraftConflicts(session.base.strategy, session.draft, current.strategy);
        const conflict = conflicts.length > 0;
        const values = JSON.stringify(conflicts);
        if (conflict && (conflictValues !== values || comparedDraft !== session.draft || comparedSaved !== current.strategy)) {
          renderSetupConflicts(comparison, {
            conflicts, draft: session.draft, saved: current.strategy, hass: this._hass,
            previewRooms: strategy => this.previewHomeRooms(strategy), t: key => this.t(key),
          });
          comparedDraft = session.draft;
          comparedSaved = current.strategy;
        }
        conflictValues = values;
        comparison.hidden = compare.hidden = !conflict;
        if (!conflict) comparison.replaceChildren();
        const hasEdits = dirty();
        const busy = recovering || Boolean(session.pendingSave);
        const offline = isConfigurationOffline(this._hass);
        renderedOffline = offline;
        save.disabled = !hasEdits || conflict || busy || offline;
        save.hidden = (this.homeEditing && !review) || (autoSave && (!feedback || busy || conflict));
        recover.hidden = !conflict;
        recover.disabled = busy || offline;
        discard.hidden = (!hasEdits && !conflict) || (autoSave && busy);
        discard.disabled = busy;
        if (editor) editor.inert = busy;
        const draftStatus = conflict ? this.t('setup_draft_conflict') : announceRestoredDraft ? this.t('setup_draft_restored') : '';
        setText(status, offline && (hasEdits || conflict) ? this.t('setup_offline') : feedback || draftStatus);
      };
      if (!review) {
        editor = customElements.get('ll-strategy-dashboard-' + STRATEGY_NAME).getConfigElement();
        editor.classList.add('setup-editor');
        editor.setConfig(structuredClone(session.draft));
        editor.hass = this._hass;
        editor.addEventListener('config-changed', event => {
          if (!active() || recovering) return;
          announceRestoredDraft = false;
          feedback = '';
          if (this.recordHomeDraft(session, event.detail.config, { repaint: false }) && this.homeSession === session) {
            this.homeEditPreviewPending = true;
          }
          updateActions();
        });
      }
      this.setup = { editor, syncConnection: offline => {
        if (!active() || renderedOffline === offline) return;
        if (!offline && feedback === this.t('setup_offline')) feedback = '';
        updateActions();
      } };
      recover.onclick = async () => {
        if (!active() || recover.disabled || editor?.focusPendingRoom() || editor?.focusPendingProfile()) return;
        const path = view.location.pathname;
        const canApply = () => active() && view.location.pathname === path && !this.nodes.modal.hasAttribute('data-closing');
        recovering = true;
        feedback = this.t('setup_loading');
        updateActions();
        let applied = false;
        let reviewLatest = false;
        try {
          const latest = await loadConfiguration(this._hass, path);
          if (!canApply()) return;
          const conflicts = configurationDraftConflicts(session.base.strategy, session.draft, latest.strategy);
          if (conflicts.length && JSON.stringify(conflicts) !== conflictValues) {
            current = latest;
            feedback = this.t('setup_conflict_updated');
            reviewLatest = true;
            return;
          }
          session.draft = recoverConfigurationDraft(session.base.strategy, session.draft, latest.strategy);
          current = session.base = latest;
          session.undo = [];
          this.rememberHomeDraft(session);
          if (this.homeSession === session) this.homeEditPreviewPending = true;
          if (editor) editor.setConfig(structuredClone(session.draft));
          else content.replaceChildren(comparison, this.buildHomeEditReview(session));
          feedback = this.t(dirty() ? 'setup_conflicts_resolved' : 'setup_current_restored');
          applied = true;
        } catch (error) {
          feedback = this.configurationErrorText(error);
        } finally {
          recovering = false;
          if (canApply()) {
            updateActions();
            if (applied && autoSave && !save.disabled) void save.onclick();
            else if (applied) (save.hidden || save.disabled ? this.nodes.close : save).focus({ preventScroll: true });
            else if (reviewLatest) focusComparison();
          }
        }
      };
      discard.onclick = () => {
        if (!active()) return;
        drafts.remove(userId, current.urlPath, session);
        if (this.homeSession === session) {
          session.draft = session.base.strategy;
          session.undo = [];
          this.homeEditPreviewPending = true;
        }
        this.updateHomeEditCaption();
        if (review) {
          this.dismissPanel({ immediate: true, restoreFocus: false });
          this.setHomeEditing(false);
        } else void this.paintSetup();
      };
      save.onclick = async () => {
        if (!active() || save.disabled || isConfigurationOffline(this._hass) ||
            editor?.focusPendingRoom() || editor?.focusPendingProfile()) return;
        const initialUrl = view.location.href;
        const route = page.routeHash && view.location.hash === page.routeHash ? page.routeHash : null;
        const watch = new view.AbortController();
        let stayedOnRoute = true;
        if (route) {
          const observeNavigation = event => {
            if (event.type === 'popstate' || view.location.href !== initialUrl) stayedOnRoute = false;
          };
          for (const event of ['location-changed', 'hashchange', 'popstate']) {
            view.addEventListener(event, observeNavigation, { signal: watch.signal });
          }
        }
        const initialPath = view.location.pathname;
        session.pendingSave = saveConfiguration(this._hass, session.base, session.draft, {
          mergeDraft: true, shouldSave: () => owner() && view.location.pathname === initialPath && !isConfigurationOffline(this._hass),
        });
        feedback = this.t('setup_saving');
        updateActions();
        let saved = false;
        let detectedConflict = false;
        try {
          saved = await session.pendingSave;
          if (!saved) {
            feedback = isConfigurationOffline(this._hass) ? this.t('setup_save_interrupted') : '';
            return;
          }
          drafts.remove(userId, current.urlPath, session);
          this.updateHomeEditCaption();
          if (route) {
            if (!stayedOnRoute || view.location.href !== initialUrl) return;
            // Home Assistant can remount the dashboard when it broadcasts the saved configuration.
            if (!this.popupHistory?.close(route)) {
              const home = new URL(initialUrl);
              home.hash = '';
              view.history.replaceState(view.history.state, '', home);
            }
          } else if (this.panel !== page || !this.isConnected) return;
          view.location.reload();
        } catch (error) {
          if (this.panel !== page) return;
          if (error.code === 'setup_conflict' && error.currentStrategy) {
            current = { ...current, strategy: error.currentStrategy };
            feedback = '';
            detectedConflict = true;
          } else feedback = error.code === 'setup_offline' || isConfigurationOffline(this._hass)
            ? this.t('setup_save_interrupted') : this.configurationErrorText(error);
        } finally {
          watch.abort();
          session.pendingSave = undefined;
          if (active() && !saved) {
            updateActions();
            if (detectedConflict) focusComparison();
          }
        }
      };
      updateActions();
      content.replaceChildren(comparison, editor ?? this.buildHomeEditReview(session));
      setupFooter.replaceChildren(status, save, compare, recover, discard);
      setupFooter.hidden = false;
      const target = page.setupTarget;
      if (target?.toolbar) editor.openToolbar(target.toolbarPanel);
      else if (target?.shortcuts) {
        if (!editor.openRoomShortcuts(target.roomId)) editor.openRooms({ roomId: target.roomId });
      } else if (editor && (target || page.setupRooms)) editor.openRooms(target);
      if (autoSave && !save.disabled) void save.onclick();
    } catch (error) {
      if (!active()) return;
      const offline = error.code === 'setup_offline' || isConfigurationOffline(this._hass);
      status.textContent = offline ? this.t('setup_offline') : this.configurationErrorText(error);
      if (offline) {
        this.setup = { syncConnection: offline => { if (!offline && active()) void this.paintSetup(); } };
        this.setup.syncConnection(isConfigurationOffline(this._hass));
      }
    }
  }

  paintActivity() {
    const records = [...(this.activeDevices || new Map()).values()];
    const signature = JSON.stringify(records.map(({model,room})=>[model.entity,model.name,this.stateLabel(model),room.id]));
    if (signature === this.activitySignature) return;
    this.activitySignature = signature;
    const content = this.nodes.content;
    content.className = '';
    const list = make('ul', 'activity-list');
    for (const { model, room, config } of records) {
      const item = make('li');
      const el = button('control-button');
      el.append(make('span', '', model.name + ' · ' + room.name), make('span', '', this.stateLabel(model)));
      el.onclick = () => this.openPanel('device', el, room, config.entity);
      item.append(el);
      list.append(item);
    }
    content.replaceChildren(records.length ? list : make('p', 'empty', this.t('quiet')));
  }


  actionLabel(id) { return this.t(id === 'close' ? 'close_device' : id); }

  roomCompactCommands(model) {
    if (model.domain !== 'lock') return compactRoomMediaCommands(model);
    const action = compactRoomLockCommand(model);
    return action ? [action] : [];
  }

  canUseRoomCompactCommand(config, model, action) {
    return isVisibleEntity(config.entity, this._hass?.states ?? {}, this._hass?.entities, this.config.hiddenEntities) &&
      this.roomCompactCommands(model).includes(action);
  }

  buildActions(view, model, hideIdleTimedOff, compactCommands, mutePlaceholder) {
    const active = this.shadowRoot.activeElement;
    const focused = active && view.group.contains(active) ? active.dataset : undefined;
    view.fields = [];
    if (view.config.effect_favorites && view.effectGallery) view.effectGallerySession = view.effectGallery.capture();
    view.effectGallery = null;
    view.colorPalette = null;
    view.whitePresets = null;
    const basic = make('div', 'basic-actions');
    const complex = new Map();
    const standaloneClimate = this.panel?.type === 'device' && model.kind === 'climate';
    const compactRoomClimate = view.inlineClimate && view.compactClimateControls;
    const advancedClimate = standaloneClimate || compactRoomClimate ? make('details', 'climate-extra-controls') : undefined;
    const climateSummaryFocused = active?.localName === 'summary' && active.parentElement === view.climateExtraControls;
    const advancedVacuum = view.toolbarVacuumCompact ? make('details', 'vacuum-extra-controls') : undefined;
    const { actions } = model;
    view.compactLight = !!((view.lightPower || view.inlineLight) && actions.set_brightness && actions.set_color_temp_kelvin &&
      actions.turn_on && actions.turn_off && (view.compactInlineLight || !actions.set_light_color && !actions.set_effect));
    view.item.toggleAttribute('data-inline-light-compact', view.compactInlineLight && view.compactLight);
    view.compactColorLight = Boolean(view.lightPower && view.compactLightReading && actions.set_brightness &&
      actions.turn_on && actions.turn_off && (actions.set_light_color || actions.set_effect));
    const compactLightPower = view.compactLight || view.compactColorLight;
    view.item.toggleAttribute('data-compact-light', compactLightPower);
    if (view.lightPower) {
      view.lightPower.hidden = !compactLightPower;
      if (view.lightPower.hidden && active === view.lightPower) view.more.focus({ preventScroll: true });
    }
    if (view.compactLight) complex.set('compact_light', this.buildCompactLightAdjustments(view, model));
    const curtain = model.domain === 'cover' && model.attributes.device_class === 'curtain';
    const timing = view.config.timed;
    const timerPreferenceKey = timing && 'bayit-9.timer-duration.v1:' +
      (timing.simple_timer_entity ?? timing.timer_entity ?? view.config.entity);
    view.special = buildPanelControls(model, { make, button, icon, label, t: key => this.t(key),
      compactTimer: view.inlineClimate || view.compactHeater || standaloneClimate || view.standaloneBoiler,
      timerPreferenceKey,
      countdownHistory: model.domain === 'climate' || view.compactHeater,
      compactClimateControls: view.compactClimateControls,
      unreportedSwingMode: view.config.unreported_swing_mode,
      targetTemperatureInfo: source => {
        const { states = {}, entities } = this._hass ?? {};
        const modal = this.nodes.modal;
        if (this.deviceViews.has(view) && modal.open && !modal.hasAttribute('data-closing') &&
            modal.contains(source) && isVisibleEntity(view.config.entity, states, entities, this.config.hiddenEntities)) {
          this.moreInfo(view.config, source);
        }
      },
      historyFor: current => this.timerHistoryEntity(view.config, current),
      historyInfo: (entity, source) => {
        if (source.isConnected && this.nodes.modal.open && !this.nodes.modal.hasAttribute('data-closing') &&
            entity && entity === this.timerHistoryEntity(view.config, this.model(view.config))) {
          const returnTo = source.matches('.timer-clock-history') ? () =>
            view.group.querySelector('.timer-clock-history:not([hidden]):enabled') ??
            view.group.querySelector('.timer-history:not([hidden]):enabled') : undefined;
          this.moreInfo({ entity }, source, { returnTo });
        }
      },
      usageInfo: (entity, source) => { if (this.canShowTimerUsage(entity)) this.moreInfo({ entity }, source); },
      canShowUsage: entity => this.canShowTimerUsage(entity),
      canResetUsage: entity => this.canResetTimerUsage(entity),
      resetOptIn: timing?.allow_daily_usage_reset === true && !!timing.simple_timer_entity,
      canStopTimed: current => current.actions.stop_timed && this.deviceActionVisible(view.config, 'stop_timed') &&
        this.canRequest(view.config.entity, 'stop_timed', view.config),
      buildClimateDetail: this.panel?.type === 'device' ? id => {
        const control = this.buildField(view, model.actions[id], id, model);
        if (!advancedClimate) return control;
        advancedClimate.append(control);
      } : undefined,
      request: (id, value, control, options) => this.requestAction(view.config, id, value, control, options) });
    for (const id of compactCommands || actionsInOrder) {
      if (view.onlyPresetShortcut && id === 'set_preset_mode') continue;
      if (view.climatePower && (id === 'turn_on' || id === 'turn_off')) continue;
      if (view.vacuumCleaningControls && !roomVacuumCleaningActions.has(id)) continue;
      if (view.compactMedia && !roomCompactMediaActions.has(id)) continue;
      const locatePlaceholder = id === 'locate' && !isReadOnlyRole(view.config.role) && returningVacuumLocate(model);
      const action = actions[id] ?? (locatePlaceholder ? {} : undefined);
      if (!action || view.special.used.has(id) || (view.compactCover && id === 'set_position')) continue;
      if (hideIdleTimedOff && id === 'turn_off') continue;
      if (view.inlineLight && !inlineLightActions.has(id)) continue;
      if (compactLightPower && (id === 'turn_on' || id === 'turn_off')) continue;
      if (view.compactLight && inlineLightActions.has(id)) continue;
      if (action.color && this.panel?.type !== 'device') continue;
      if (action.color && view.compactColorLight) {
        view.colorPalette = createLightColorPalette({ make, button, label, t: key => this.t(key),
          request: (value, control) => this.requestAction(view.config, id, value, control) });
        complex.set(id, view.colorPalette.element);
        continue;
      }
      if (id === 'set_effect' && this.panel?.type === 'device') {
        view.effectGallery = createLightEffectGallery(view.config.effect_groups, action.options, { make, button, icon,
          t: key => this.t(key), request: (value, control) => this.requestAction(view.config, id, value, control),
          unavailableReason: value => this.lightEffectUnavailableReason(view.config, value),
          sceneGrid: view.config.effect_scene_grid,
          sceneOnSelect: view.config.effect_scene_on_select,
          ...(view.config.effect_category_source && { categorySource: {
            allOption: view.config.effect_category_source.all_option,
            read: () => this.lightEffectCategoryState(view.config),
            request: (option, control) => this.requestLightEffectCategory(view, option, control),
          } }),
          ...(view.config.effect_favorites && { personalFavorites: {
            entity: view.config.entity, view: this.ownerDocument.defaultView, user: () => this._hass?.user?.id,
            restore: view.effectGallerySession,
          } }),
        });
        if (view.effectGallery) {
          complex.set(id, view.effectGallery.content);
          continue;
        }
      }
      if (action.color || rangeActions.has(id) || action.options || typeof action.min === 'number' ||
          ['set_temperature_range','start_timed'].includes(id)) {
        const field = this.buildField(view, action, id, model);
        if (advancedClimate && id === 'set_preset_mode') advancedClimate.append(field);
        else if (advancedVacuum) advancedVacuum.append(field);
        else complex.set(id, field);
        continue;
      }
      const name = this.actionLabel(id);
      const compactIcon = view.compactDevice && ({ turn_on:'mdi:power', turn_off:'mdi:power', mute:'mdi:volume-high',
        unmute:'mdi:volume-off' })[id];
      const control = button('control-button', view.compactDevice || view.toolbarVacuumCompact ? undefined : name,
        compactIcon || (curtain && curtainControlIcons[id]) || controlIcons[id]);
      label(control, name);
      control.dataset.action = id;
      if (locatePlaceholder) {
        control.disabled = true;
        control.setAttribute('aria-description', this.t('returning'));
      } else {
        control.onclick = () => this.requestAction(view.config, id, undefined, control,
          { compactCover: view.compactCover, compactDevice: view.compactDevice });
      }
      basic.append(control);
    }
    if (mutePlaceholder) {
      const muted = model.attributes.is_volume_muted === true;
      const control = button('control-button', undefined, muted ? 'mdi:volume-off' : 'mdi:volume-high');
      label(control, this.t(muted ? 'unmute' : 'mute'));
      control.dataset.roomMutePlaceholder = '';
      control.disabled = true;
      basic.append(control);
    }
    if (view.effectGallery) {
      const initial = organizeLightModes(complex, view.lightMode, mode => {
        view.lightMode = mode;
        if (mode !== 'set_light_color') view.colorPalette?.cancel();
      }, { make, button, t: key => this.t(key), model,
        fixedColorFallback: !view.lightMode && this.lightUsesFixedColorSource(view.config) });
      if (view.config.light_mode_source && !view.lightMode) view.lightMode = initial;
    }
    const hasAdvanced = !!advancedClimate?.childElementCount;
    if (hasAdvanced) {
      advancedClimate.open = view.climateExtraControls?.open ?? false;
      const heading = compactRoomClimate ? 'set_preset_mode' : 'climate_extra_controls';
      advancedClimate.prepend(make('summary', '', this.t(heading)));
    }
    view.climateExtraControls = hasAdvanced ? advancedClimate : undefined;
    const hasAdvancedVacuum = !!advancedVacuum?.childElementCount;
    const vacuumSummaryFocused = active?.localName === 'summary' && active.parentElement === view.vacuumExtraControls;
    if (hasAdvancedVacuum) {
      advancedVacuum.open = view.vacuumExtraControls?.open ?? false;
      const summary = make('summary');
      label(summary, this.t('vacuum_more_controls'));
      summary.append(icon('mdi:tune-variant'));
      advancedVacuum.prepend(summary);
    }
    view.vacuumExtraControls = hasAdvancedVacuum ? advancedVacuum : undefined;
    view.group.replaceChildren(...(basic.childElementCount ? [basic] : []), ...view.special.content, ...complex.values(),
      ...(hasAdvanced ? [advancedClimate] : []), ...(hasAdvancedVacuum ? [advancedVacuum] : []));
    if (climateSummaryFocused) (view.climateExtraControls?.firstElementChild || view.more)?.focus({ preventScroll: true });
    if (vacuumSummaryFocused) (advancedVacuum?.querySelector('summary') || view.more)?.focus({ preventScroll: true });
    if (focused?.action || focused?.lightMode || focused?.effectFavoriteControl) {
      const successor = [...view.group.querySelectorAll('[data-action], [data-light-mode], [data-effect-favorite-control]')].find(el =>
        !el.disabled && !el.closest('[hidden]') && (focused.action && el.dataset.action === focused.action &&
          el.dataset.whitePreset === focused.whitePreset ||
          focused.lightMode && el.dataset.lightMode === focused.lightMode ||
          focused.effectFavoriteControl && el.dataset.effectFavoriteControl === focused.effectFavoriteControl));
      (successor || view.more || view.tile).focus({ preventScroll: true });
    }
  }

  buildCompactLightAdjustments(view, model) {
    const { actions } = model;
    const brightness = this.buildField(view, actions.set_brightness, 'set_brightness', model);
    const temperature = this.buildField(view, actions.set_color_temp_kelvin, 'set_color_temp_kelvin', model);
    const controls = make('div', view.dualLightDetail ? 'dual-light-detail-controls' : 'compact-light-controls');
    controls.append(brightness, temperature);
    const presets = view.whitePresets?.content;
    if (presets) controls.append(presets);
    if (view.dualLightDetail) return controls;
    controls.toggleAttribute('data-filled-white-rail', view.filledWhiteLightRail);
    const mode = button('round-action', this.t('set_color_temp_kelvin'), 'mdi:thermometer', true);
    mode.dataset.lightMode = 'compact-temperature';
    const update = () => {
      const showTemperature = view.compactTemperature === true;
      brightness.hidden = showTemperature;
      temperature.hidden = !showTemperature;
      if (presets) presets.hidden = !showTemperature;
      if (view.compactInlineLight || view.filledWhiteLightRail) {
        setIcon(mode.firstElementChild, showTemperature ? 'mdi:brightness-4' : 'mdi:thermometer');
      }
      if (view.compactInlineLight) label(mode, this.t(showTemperature ? 'set_brightness' : 'set_color_temp_kelvin'));
      else mode.setAttribute('aria-pressed', String(showTemperature));
    };
    mode.onclick = () => {
      view.compactTemperature = !view.compactTemperature;
      update();
    };
    update();
    controls.append(mode);
    return controls;
  }

  numberInput(action, type) {
    const input = make('input');
    input.type = type;
    for (const key of ['min','max','step']) if (typeof action[key] === 'number') input[key] = String(action[key]);
    if (type === 'number' && action.step == null) input.step = 'any';
    return input;
  }

  buildField(view, action, id, model) {
    const row = make('div', 'field-row');
    const title = id === 'start_timed' ? this.t('duration') : this.actionLabel(id);
    const compactInline = view.inlineLight && view.compactLight;
    const compactBrightness = view.compactColorLight && id === 'set_brightness';
    const compactWhiteTemperature = view.compactColorLight && id === 'set_color_temp_kelvin';
    row.classList.toggle('compact-brightness', compactBrightness);
    row.classList.toggle('compact-white-temperature', compactWhiteTemperature);
    const caption = make('label', '', compactInline || compactBrightness ? undefined : title);
    const isRange = rangeActions.has(id);
    const compactRange = view.compactLight && inlineLightActions.has(id);
    const dualLightRange = compactRange && view.dualLightDetail;
    const compactLightReading = compactBrightness || compactWhiteTemperature ||
      (compactRange && !dualLightRange && view.compactLightReading);
    const reportedLightRange = dualLightRange || compactLightReading || (compactRange && view.compactInlineLight);
    const minimumBrightness = compactLightReading && id === 'set_brightness';
    const { percentages } = action;
    const range = percentages ? { min: 0, max: percentages.length - 1, step: 1 }
      : minimumBrightness ? { ...action, min: 1 } : action;
    const directRange = view.inlineLight || compactBrightness || compactWhiteTemperature || (compactRange && !dualLightRange);
    const field = { action: range, id, reportedLightRange, compactLightReading, percentages };
    if (dualLightRange) field.valid = () => field.observed || field.dirty;
    if (action.options) {
      field.input = make('select');
      if (id === 'set_effect' || id === 'set_swing_horizontal_mode') {
        field.valid = id === 'set_effect' ? value => Boolean(value) && !this.lightEffectUnavailableReason(view.config, value) : Boolean;
        const placeholder = make('option', '', this.t('available_option'));
        placeholder.value = '';
        placeholder.disabled = true;
        field.input.append(placeholder);
      }
      for (const value of action.options) {
        const localized = id === 'set_effect' ? value : climateOptionLabel(id, value, action.options, key => this.t(key));
        const op = make('option', '', localized);
        op.value = value;
        field.input.append(op);
      }
    } else if (action.color) {
      field.input = make('input', 'light-color-choice');
      field.input.type = 'color';
      field.valid = parseLightColor;
    } else field.input = this.numberInput(range, isRange ? 'range' : 'number');
    field.input.dataset.action = id;
    if (compactRange && view.filledWhiteLightRail) {
      field.paintProgress = value => {
        const percent = value === null ? 0 : id === 'set_brightness' ? value
          : 100 * (value - range.min) / (range.max - range.min);
        field.input.style.setProperty('--white-rail-progress', percent + '%');
        field.input.toggleAttribute('data-empty-rail', value === null && !view.compactInlineLight);
      };
    }
    if (field.paintProgress || compactWhiteTemperature) {
      const cancel = () => {
        if (!field.dirty || this.pending.get(view.config.entity)?.id === id) return;
        field.dirty = false;
        this.syncField(field, this.model(view.config), true);
      };
      field.input.addEventListener('pointercancel', cancel);
      field.input.addEventListener('blur', cancel);
    }
    if (directRange || dualLightRange || id === 'set_color_temp_kelvin') field.input.setAttribute('aria-label', title);
    caption.append(field.input);
    if (id === 'set_temperature_range') {
      field.input.setAttribute('aria-label', title + ' · ' +this.t('min'));
      field.second = this.numberInput(action, 'number');
      field.second.dataset.action = id;
      field.second.setAttribute('aria-label', title + ' · ' + this.t('max'));
      caption.append(field.second);
    }
    if (isRange) {
      field.output = make('output', 'duration-label');
      field.output.dir = 'ltr';
      caption.append(field.output);
    }
    if (isRange) field.unit = id === 'set_color_temp_kelvin' ? ' K' : '%';
    const apply = directRange ? field.input
      : button('control-button', id === 'start_timed' ? this.actionLabel(id) : this.t('apply'));
    field.apply = apply;
    const touched = () => {
      field.dirty = true;
      if (field.output) this.paintFieldReading(field);
      field.paintProgress?.(field.input.valueAsNumber);
      if (reportedLightRange) field.input.setAttribute('aria-valuetext', field.input.value + field.unit);
      if (field.valid) apply.disabled = !field.valid(field.input.value) || !this.canRequest(view.config.entity, id) ||
        (routesFixedLightColor(view.config, id) && !this.deviceActionVisible(view.config, id));
    };
    field.input.addEventListener('input', touched);
    if (action.color) field.input.addEventListener('change', touched);
    field.second?.addEventListener('input', touched);
    apply.dataset.action = id;
    if (!directRange) label(apply, id === 'start_timed' ? this.actionLabel(id) : this.t('apply') + ' · ' + title);
    const commit = () => {
      if (dualLightRange && !field.valid()) return;
      const single = action.color || field.input.localName === 'select' ? field.input.value
        : percentages ? percentages[field.input.valueAsNumber] : field.input.valueAsNumber;
      const value = field.second ? { low: field.input.valueAsNumber, high: field.second.valueAsNumber } : single;
      if ((compactLightReading && !field.dirty) || (minimumBrightness && (!Number.isFinite(value) || value < 1))) return;
      this.requestAction(view.config, id, value, apply);
    };
    if (directRange) {
      field.input.addEventListener('change', commit);
      row.append(caption);
    } else {
      apply.onclick = commit;
      row.append(caption, apply);
    }
    if (id === 'set_color_temp_kelvin' && this.panel?.type === 'device' && view.config.room_white_light_presets) {
      view.whitePresets = createLightWhitePresets(range, { make, button, t: key => this.t(key), request: (next, control) => {
        if (!control.disabled && this.nodes.modal.open && !this.nodes.modal.hasAttribute('data-closing') &&
            this.nodes.modal.contains(control) && !control.closest('[hidden]')) {
          this.requestAction(view.config, id, next, control, { preserveLightBrightness: true });
        }
      } });
      if (!compactRange) row.append(view.whitePresets.content);
    }
    view.fields.push(field);
    this.syncField(field, model);
    return row;
  }

  paintFieldReading(field) {
    const value = field.percentages?.[field.input.valueAsNumber] ?? field.input.value;
    const reading = value + field.unit;
    setText(field.output, reading);
    if (field.percentages) field.input.setAttribute('aria-valuetext', reading);
  }

  syncField(field, model, force = false) {
    const { id, input, second, action } = field;
    const active = this.shadowRoot.activeElement;
    if (!force && (field.dirty || !field.compactLightReading && (active === input || (second && active === second)))) return;
    const attrs = model.attributes;
    if (field.reportedLightRange) {
      const raw = id === 'set_brightness' ? attrs.brightness : attrs.color_temp_kelvin;
      const observed = typeof raw === 'number' && Number.isFinite(raw) &&
        (id === 'set_brightness' ? raw >= 0 && raw <= 255 : raw >= action.min && raw <= action.max);
      field.observed = observed;
      const reading = observed ? (id === 'set_brightness' ? brightnessPercent(raw) : raw) : null;
      const shown = observed ? reading + field.unit : '—';
      input.value = String(reading ?? action.min);
      setText(field.output, shown);
      input.setAttribute('aria-valuetext', observed ? shown : this.t('light_reading_unreported'));
      if (field.paintProgress) {
        const color = model.state === 'on' ? lightWhiteRailColor(attrs) : null;
        if (color) input.style.setProperty('--white-rail-color', color);
        else input.style.removeProperty('--white-rail-color');
        field.paintProgress(reading);
      }
      return;
    }
    if (second) {
      input.value = String(attrs.target_temp_low ?? action.min ?? 18);
      second.value = String(attrs.target_temp_high ?? action.max ?? 25);
    } else if (id === 'set_hvac_mode') input.value = model.state;
    else if (id === 'select_option') input.value = model.state;
    else if (id === 'start_timed') input.value = String(action.min ?? 15);
    else if (id === 'set_heating_level') input.value = String(number(model.level) ?? action.min);
    else if (id === 'set_brightness') input.value = String(brightnessPercent(attrs.brightness) ?? action.min ?? 0);
    else if (action.color) input.value = model.state === 'on' ? lightColorHex(attrs) || '#ffffff' : '#ffffff';
    else if (id === 'volume_set') input.value = String(Math.round((number(attrs.volume_level) ?? 0) * 100));
    else if (id === 'set_percentage') {
      const reported = model.state === 'on' ? number(attrs.percentage) ?? 0 : 0;
      const reportedSlot = field.percentages?.indexOf(reported);
      const position = field.percentages && reportedSlot < 0
        ? Math.round(reported * (field.percentages.length - 1) / 100) : reportedSlot ?? reported;
      input.value = String(position);
    } else if (input.localName === 'select') input.value = attrs[stateKeys[id]] ?? input.options[0]?.value ?? '';
    else input.value = String(number(attrs[stateKeys[id]]) ?? action.min ?? 0);
    if (input.localName === 'select' && input.selectedIndex === -1) input.selectedIndex = 0;
    if (field.output) this.paintFieldReading(field);
  }

  canInterruptTimer(config, pending) {
    const runtime = config?.timed?.simple_timer_entity;
    return Boolean(runtime && pending.acknowledged && pending.timer === runtime &&
      pending.timerTarget === (config.timed.simple_timer_target ?? config.entity) &&
      this.entityVisible(runtime) && Object.hasOwn(this._hass?.services?.simple_timer ?? {}, 'cancel_timer') &&
      this.model(config).actions.stop_timed);
  }

  canRequest(entity, id, config) {
    const previous = this.pending.get(entity);
    if (!previous) return true;
    const power = previous.lightPower;
    const nextState = lightPowerStates.get(id);
    // An acknowledged binary light change can be reversed as soon as HA reports it.
    const canReverseLight = power && previous.acknowledged && nextState && nextState !== power.state &&
      this._hass?.connection === power.connection && this._hass?.states?.[entity]?.state === power.state;
    return Boolean(canReverseLight) || (id === 'stop' && movement.has(previous.id)) ||
      (id === 'stop_timed' && this.canInterruptTimer(config, previous));
  }

  scriptStopState(config, revision, current) {
    const start = this.pending.get(config.entity);
    const toggle = start?.scriptToggle;
    if (toggle?.config !== config || toggle.current !== current || toggle.connection !== this._hass?.connection ||
        !revision || revision === start.value || !current() ||
        !this.deviceActionVisible(config, 'stop_script')) return;
    return start.queuedScriptStop ? 'queued' : 'ready';
  }

  queuedScriptStopIsCurrent(config, stop) {
    return stop.current() && stop.connection === this._hass?.connection && this.deviceActionVisible(config, 'stop_script') &&
      this.model(config).actions.stop_script?.scriptRevision === stop.revision;
  }

  dropQueuedScriptStop(start) {
    const stop = start.queuedScriptStop;
    if (!stop) return;
    delete start.queuedScriptStop;
    stop.connection?.removeEventListener?.('disconnected', stop.disconnected);
    return stop;
  }

  dropQueuedScriptStops() {
    for (const start of this.pending.values()) this.dropQueuedScriptStop(start);
  }

  dropInvalidScriptStops() {
    for (const start of this.pending.values()) {
      const stop = start.queuedScriptStop;
      if (stop && !this.queuedScriptStopIsCurrent(start.scriptToggle.config, stop)) {
        this.dropQueuedScriptStop(start);
        if (stop.current()) stop.notify(this.commandMessage(this.model(start.scriptToggle.config), 'stop_script', undefined, 'script_expired'));
      }
    }
  }

  queueScriptStop(config, revision, current, confirmed) {
    const start = this.pending.get(config.entity);
    const stop = { revision, current, confirmed, connection:this._hass?.connection, notify:this.claimCommandNotice() };
    stop.disconnected = () => {
      if (start.queuedScriptStop !== stop) return;
      this.dropQueuedScriptStop(start);
      if (current()) stop.notify(this.commandMessage(this.model(config), 'stop_script', undefined, 'script_expired'));
      if (this.isConnected) this.update();
    };
    start.queuedScriptStop = stop;
    stop.connection?.addEventListener?.('disconnected', stop.disconnected);
    if (start.acknowledged) this.dispatchQueuedScriptStop(start);
    else {
      stop.notify(this.commandMessage(this.model(config), 'stop_script', undefined, 'script_waiting'));
      this.update();
    }
  }

  dispatchQueuedScriptStop(start) {
    const { config } = start.scriptToggle;
    const stop = this.dropQueuedScriptStop(start);
    if (!stop || this.pending.get(config.entity) !== start || !this.queuedScriptStopIsCurrent(config, stop)) return;
    this.pending.delete(config.entity);
    this.send(config, 'stop_script', stop.revision, { confirmed:stop.confirmed, scriptToggleCurrent:stop.current, notify:stop.notify });
  }

  requestAction(config, id, value, source, { confirmShortcut = false, compactCover = false, compactDevice = false,
    roomPowerTile = false, shortcutCurrent, preserveLightBrightness = false, timerStartViaSlider = false, scriptToggleCurrent } = {}) {
    if (this.homeEditing) return;
    const queueStop = id === 'stop_script' && this.scriptStopState(config, value, scriptToggleCurrent) === 'ready';
    if (!this.deviceActionVisible(config, id) || (shortcutCurrent && !shortcutCurrent()) ||
        (scriptToggleCurrent && !scriptToggleCurrent()) || (!queueStop && !this.canRequest(config.entity, id, config))) return;
    if (id === 'set_effect' && config.light_mode_source?.apply_effects) {
      const panel = this.panel;
      const originalScope = shortcutCurrent;
      const sceneChoices = config.effect_scene_on_select && source.closest('.light-effect-choices');
      shortcutCurrent = () => {
        const pending = sceneChoices && this.pending.get(config.entity);
        // Applying across categories can replace the scene tile after the request has started.
        const activeSource = pending?.id === id && pending.value === value ? sceneChoices : source;
        return this.isConnected && this.panel === panel && panel?.type === 'device' &&
          this.nodes.modal.open && !this.nodes.modal.hasAttribute('data-closing') &&
          this.nodes.modal.contains(activeSource) && !activeSource.closest('[hidden]') && (!originalScope || originalScope());
      };
      if (!shortcutCurrent() || this.lightEffectUnavailableReason(config, value)) return;
    }
    const roomBoilerQuickPower = roomPowerTile && config.room_boiler_quick_power === true;
    const model = this.model(config, { roomBoilerQuickPower });
    const action = model.actions[id];
    if (this.staleScriptAction(model, id, value) || this.staleUsageReset(config, model, id, value) || !action ||
        (compactCover && !allowsCoverRailAction(model, id)) ||
        (compactDevice && !this.canUseRoomCompactCommand(config, model, id))) return;
    if (!action.requiresConfirmation && !confirmShortcut) {
      return action.requiresCode ? this.moreInfo(config, source)
        : this.send(config, id, value, { roomBoilerQuickPower, shortcutCurrent, preserveLightBrightness, timerStartViaSlider, scriptToggleCurrent });
    }
    this.confirming = { config, id, value, source, compactCover, compactDevice, roomPowerTile, roomBoilerQuickPower,
      shortcutCurrent, preserveLightBrightness, timerStartViaSlider, scriptToggleCurrent, native: action.requiresCode };
    const n = this.nodes;
    const prompt = id === 'reset_daily_usage' ? this.t('timer_reset_confirm').replace('{name}', model.name)
      : this.t('confirm_action').replace('{name}', model.name).replace('{action}', this.actionLabel(id));
    setText(n.confirmText, (!['stop_script', 'reset_daily_usage'].includes(id) && action.confirmationText) || prompt);
    if (!n.confirm.open) n.confirm.showModal();
    this.updateConnectionStatus();
    n.abort.focus({ preventScroll: true });
  }

  acceptAction() {
    const request = this.confirming;
    if (!request || !this.nodes.confirm.open || !canSendDeviceCommands(this._hass)) return;
    this.nodes.confirm.close();
    if (request.acceptGroup) return request.acceptGroup();
    if (request.shortcutCurrent && !request.shortcutCurrent()) return;
    if (request.compactCover && !allowsCoverRailAction(this.model(request.config), request.id)) return;
    if (request.roomPowerTile && this.roomPowerTileAction(request.config) !== request.id) return;
    if (request.compactDevice &&
        !this.canUseRoomCompactCommand(request.config, this.model(request.config), request.id)) return;
    if (request.native) return this.moreInfo(request.config, request.source);
    return this.send(request.config, request.id, request.value, {
      confirmed: true, roomBoilerQuickPower: request.roomBoilerQuickPower, shortcutCurrent: request.shortcutCurrent,
      preserveLightBrightness: request.preserveLightBrightness,
      timerStartViaSlider: request.timerStartViaSlider,
      scriptToggleCurrent: request.scriptToggleCurrent,
    });
  }

  async send(config, id, value, { confirmed = false, roomBoilerQuickPower = false, shortcutCurrent,
    preserveLightBrightness = false, timerStartViaSlider = false, scriptToggleCurrent, notify } = {}) {
    const queueStop = id === 'stop_script' && this.scriptStopState(config, value, scriptToggleCurrent) === 'ready';
    if (!this.deviceActionVisible(config, id) || (shortcutCurrent && !shortcutCurrent()) ||
        (scriptToggleCurrent && !scriptToggleCurrent()) || (!queueStop && !this.canRequest(config.entity, id, config))) return;
    const model = this.model(config, { roomBoilerQuickPower });
    if (this.staleScriptAction(model, id, value) || this.staleUsageReset(config, model, id, value) || !model.actions[id]) return;
    if (queueStop) {
      if (!model.actions[id].requiresConfirmation || confirmed) this.queueScriptStop(config, value, scriptToggleCurrent, confirmed);
      return;
    }
    const effectRoute = id === 'set_effect' ? this.lightEffectRoute(config, value) : {};
    if (effectRoute.reason || (effectRoute.category && !shortcutCurrent)) return;
    const category = effectRoute.category;
    const token = { id, value };
    const lightPowerState = model.domain === 'light' && lightPowerStates.get(id);
    if (lightPowerState) token.lightPower = { state:lightPowerState, connection:this._hass?.connection };
    if (id === 'start_script' && config.role === 'action' && config.command === 'toggle_script' && scriptToggleCurrent) {
      token.scriptToggle = { config, current:scriptToggleCurrent, connection:this._hass?.connection };
    }
    if (id === 'set_heating_level' && config.level_select_script && model.state === 'on' && !model.levelChanging) {
      token.heaterFeedback = { value, binding:heaterLevelBinding(config), deadline:performance.now() + heaterLevelFeedbackLimitMs };
    }
    const interruptedTimer = id === 'stop_timed' ? this.pending.get(config.entity) : undefined;
    const timer = config.timed?.simple_timer_entity;
    if (timer && (id === 'start_timed' || id === 'extend_timed')) {
      token.timer = timer;
      token.timerTarget = config.timed.simple_timer_target ?? config.entity;
    }
    if (model.domain === 'cover' && movement.has(id)) {
      if (id === 'open') token.coverDirection = 'opening';
      if (id === 'close') token.coverDirection = 'closing';
      if (id === 'set_position') {
        const position = model.attributes.current_position;
        if (Number.isFinite(position) && Number.isFinite(value) && value !== position) {
          token.coverDirection = value > position ? 'opening' : 'closing';
        }
      }
    }
    const lightRefreshTarget = id === 'press_button' ? config.light_status_refresh_for : undefined;
    const lightRefreshDevice = lightRefreshTarget && (this.panel?.device?.entity === lightRefreshTarget
      ? this.panel.device
      : this.panel?.room?.entities.find(device => device.entity === lightRefreshTarget) ?? { entity:lightRefreshTarget });
    const noticeId = lightRefreshDevice ? 'refresh_light' : id;
    const name = lightRefreshDevice ? this.model(lightRefreshDevice).name : model.name;
    notify ??= this.claimCommandNotice();
    const report = (status, reason) => notify(this.commandMessage(model, noticeId, value, status, { name, reason, roomBoilerQuickPower }));
    const reportStopExpired = () => {
      const stop = token.queuedScriptStop;
      if (!stop?.current()) return false;
      stop.notify(this.commandMessage(model, 'stop_script', undefined, 'script_expired'));
      return true;
    };
    this.heaterLevelFeedback.delete(config.entity);
    this.pending.set(config.entity, token);
    if (category) this.pending.set(category.entity, token);
    report('sending');
    this.update();
    let confirmedByHomeAssistant = false;
    try {
      if (!this.deviceActionVisible(config, id) || (shortcutCurrent && !shortcutCurrent()) ||
          (scriptToggleCurrent && !scriptToggleCurrent()) ||
          (interruptedTimer && !this.canInterruptTimer(config, interruptedTimer))) {
        report('unavailable');
        if (interruptedTimer && this.pending.get(config.entity) === token) {
          this.pending.set(config.entity, interruptedTimer);
          if (this.isConnected) this.update();
        }
        return;
      }
      const onAcknowledged = token.timer || token.scriptToggle || token.lightPower ? () => {
        if (this.pending.get(config.entity) !== token) return;
        token.acknowledged = true;
        if (token.scriptToggle) this.dispatchQueuedScriptStop(token);
        if (this.isConnected) this.update();
      } : undefined;
      const options = { confirmed, roomBoilerQuickPower, onAcknowledged, preserveLightBrightness, timerStartViaSlider };
      const result = category
        ? await this.controller.applyEffectAcrossCategories(config, value, { ...options, category,
          current: () => shortcutCurrent() && this.deviceActionVisible(config, id) && this.entityVisible(category.entity) &&
            this.pending.get(config.entity) === token && this.pending.get(category.entity) === token,
        })
        : await this.controller.execute(config, id, value, options);
      if (this.pending.get(config.entity) !== token) return;
      if (result?.reason === 'superseded' || !['confirmed','sent','unconfirmed'].includes(result?.status)) return;
      let status = result.status;
      const heaterFeedback = token.heaterFeedback;
      if (heaterFeedback && this.isConnected && ['request_timeout', 'state_timeout'].includes(result?.reason)) {
        const current = this.model(config);
        if (current.available && current.state === 'on' && current.levelChanging && current.level !== value) {
          this.heaterLevelFeedback.set(config.entity, heaterFeedback);
          status = 'changing';
        }
      }
      if (status !== 'unconfirmed' || !reportStopExpired()) report(status, result.reason);
      confirmedByHomeAssistant = result?.status === 'confirmed';
    } catch (error) {
      if (this.pending.get(config.entity) === token && !reportStopExpired()) {
        const code = error?.code;
        if (scriptOperations.has(id) && ['stale_script_state', 'action_unavailable'].includes(code)) report('script_changed');
        else if (code === 'stale_usage_reset') report('timer_changed');
        else if (['action_unavailable', 'service_unavailable'].includes(code)) report('unavailable');
        else report('failed');
      }
    } finally {
      this.dropQueuedScriptStop(token);
      if (category && this.pending.get(category.entity) === token) this.pending.delete(category.entity);
      if (this.pending.get(config.entity) === token) {
        this.pending.delete(config.entity);
        for (const view of this.deviceViews) {
          const syncImmediately = view.inlineLight || (view.compactLight && inlineLightActions.has(id)) ||
            (view.compactColorLight && id === 'set_color_temp_kelvin') || id === 'set_swing_horizontal_mode';
          if (view.config.entity !== config.entity || (!confirmedByHomeAssistant && !syncImmediately)) continue;
          for (const field of view.fields) {
            if (field.id !== id) continue;
            field.dirty = false;
            if (syncImmediately) this.syncField(field, this.model(view.config), true);
          }
        }
        if (this.isConnected) this.update();
      }
    }
  }

  retireChangedHeaterFeedback(next) {
    const pending = [...this.pending.values()].filter(token => token.heaterFeedback);
    if (!this.heaterLevelFeedback.size && !pending.length) return;
    const bindings = new Set();
    if (this.config?.storageKey === next.storageKey) {
      const entities = [
        ...next.rooms.flatMap(room => room.entities),
        ...Object.values(next.context).flat(),
        ...(next.toolbar ?? []).flatMap(item => item.sections?.flatMap(section => section.entities) ?? item.entities ?? []),
      ];
      for (const config of entities) {
        if (config.kind === 'heater' && config.level_select_script && !isReadOnlyRole(config.role) &&
            !next.hiddenEntities.has(config.entity)) bindings.add(heaterLevelBinding(config));
      }
    }
    for (const [entity, feedback] of this.heaterLevelFeedback) {
      if (!bindings.has(feedback.binding)) this.heaterLevelFeedback.delete(entity);
    }
    for (const token of pending) {
      if (!bindings.has(token.heaterFeedback.binding)) delete token.heaterFeedback;
    }
  }

  retainedHeaterLevel(model, config) {
    const feedback = this.heaterLevelFeedback.get(model.entity);
    if (!feedback || feedback.binding !== heaterLevelBinding(config)) return;
    const now = performance.now();
    if (model.levelChanging) feedback.readbackDeadline = undefined;
    else feedback.readbackDeadline ??= now + heaterLevelReadbackGraceMs;
    if (model.kind !== 'heater' || !model.available || model.state !== 'on' ||
        !this.entityVisible(model.entity) || model.level === feedback.value ||
        now >= (feedback.readbackDeadline ?? Infinity) || now >= feedback.deadline) {
      this.heaterLevelFeedback.delete(model.entity);
      return;
    }
    return feedback;
  }

  staleUsageReset(config, model, id, revision) {
    if (id !== 'reset_daily_usage' ||
        (model.actions[id]?.usageRevision === revision && this.canResetTimerUsage(config.timed?.simple_timer_entity))) return false;
    this.announce(this.commandMessage(model, id, undefined, 'timer_changed'));
    return true;
  }

  staleScriptAction(model, id, revision) {
    if (!scriptOperations.has(id) || (model.actions[id] && revision === model.actions[id].scriptRevision)) return false;
    this.announce(this.commandMessage(model, id, undefined, 'script_changed'));
    return true;
  }

  commandMessage(model, id, value, status, { name = model.name, reason, roomBoilerQuickPower } = {}) {
    const t = key => this.t(key);
    return commandNotice(t, { name: name || model.entity, id, value, model, status, reason, roomBoilerQuickPower,
      temperatureUnit: this._hass?.config?.unit_system?.temperature,
      optionLabel: (action, option, options) => climateOptionLabel(action, option, options, t) });
  }

  claimCommandNotice() {
    const ticket = {};
    const { modal } = this.nodes;
    const origin = modal.open ? this.panel : null;
    this.commandNoticeTicket = ticket;
    return message => {
      if ((modal.open ? this.panel : null) === origin && !modal.hasAttribute('data-closing')) this.announce(message, ticket);
    };
  }

  clearCommandNotice() {
    if (!this.commandNoticeTicket) return;
    this.commandNoticeTicket = undefined;
    clearTimeout(this.noticeTimer);
    setText(this.nodes.pageNotice, '');
    setText(this.nodes.modalNotice, '');
  }

  announce(message, ticket) {
    if (!this.isConnected || (ticket && this.commandNoticeTicket !== ticket)) return;
    this.commandNoticeTicket = ticket;
    clearTimeout(this.noticeTimer);
    const n = this.nodes;
    setText(n.pageNotice, '');
    setText(n.modalNotice, '');
    const target = n.modal.open ? n.modalNotice : n.pageNotice;
    setText(target, message);
    this.noticeTimer = setTimeout(() => setText(target, ''), 5200);
  }
}

if (!customElements.get('bayit-dashboard')) {
  customElements.define('bayit-dashboard', BayitDashboard);
  window.customCards ||= [];
  window.customCards.push({
    type: 'bayit-dashboard',
    name: 'Bayit 9',
    description: 'A room-based Home Assistant dashboard.',
    preview: false,
  });
}
