// Portable Home Assistant device models and commands used by the dashboard UI.
import { addSpecialDeviceActions, mediaServiceRegistered, specialDeviceRequest } from './media-device-support.mjs';
import { matchesLightColor, parseLightColor, supportsLightColor } from './light-color.mjs';

const ENTITY_ID = /^[a-z][a-z0-9_]*\.[a-z0-9_]+$/;
const VARIABLE = /^[A-Za-z_][A-Za-z0-9_]*$/;
export const HEATING_DOMAINS = Object.freeze(["switch", "climate", "fan", "water_heater"]);
const HVAC_MODES = ["off", "heat", "cool", "heat_cool", "auto", "dry", "fan_only"];
const ROOM_SHUTDOWN_DOMAINS = new Set(["light", "switch", "fan", "climate", "water_heater", "media_player"]);

const LIGHT_EFFECT = 4;
const SCRIPT_MANAGEMENT_SERVICES = new Set(["turn_on", "turn_off", "toggle", "reload"]);
const COVER = { open: 1, close: 2, position: 4, stop: 8 };
const FAN = { speed: 1, preset: 8, off: 16, on: 32 };
const CLIMATE = { temperature: 1, range: 2, fan: 8, preset: 16, swing: 32, off: 128, on: 256, horizontalSwing: 512 };
const WATER_HEATER = { temperature: 1, operation: 2, power: 8 };

const SERVICES = {
  open: "open_cover",
  close: "close_cover",
  stop: "stop_cover",
  set_position: "set_cover_position",
  set_brightness: "turn_on",
  set_color_temp_kelvin: "turn_on",
  set_effect: "turn_on",
  set_temperature_range: "set_temperature",
  run_script: "turn_on",
  start_script: "turn_on",
  stop_script: "turn_off",
};

const PARAMETER = {
  set_position: "position",
  set_brightness: "brightness_pct",
  set_color_temp_kelvin: "color_temp_kelvin",
  set_effect: "effect",
  set_percentage: "percentage",
  set_hvac_mode: "hvac_mode",
  set_fan_mode: "fan_mode",
  set_swing_mode: "swing_mode",
  set_swing_horizontal_mode: "swing_horizontal_mode",
  set_preset_mode: "preset_mode",
  set_operation_mode: "operation_mode",
  set_temperature: "temperature",
};

const READ_ONLY_ROLES = new Set(["status", "forecast", "sun", "graph", "person"]);

export function isReadOnlyRole(role) {
  return READ_ONLY_ROLES.has(role);
}
const REQUEST_TIMED_OUT = Symbol("request-timed-out");
const EFFECT_CATEGORY_READY_MS = 5000;

export class DeviceControlError extends Error {
  constructor(code, message, options) {
    super(message, options);
    this.name = "DeviceControlError";
    this.code = code;
  }
}

function isEntity(value, domain) {
  return typeof value === "string" && ENTITY_ID.test(value) && (!domain || value.startsWith(domain + "."));
}

function isAvailable(record) {
  return typeof record?.state === "string" && record.state !== "" &&
    !["unavailable", "unknown"].includes(record.state);
}

export function isPairedLightCompanion(light, companion, domain, registry) {
  if (!isEntity(light, "light") || !isEntity(companion, domain)) return false;
  const source = registry?.[light];
  const target = registry?.[companion];
  if ([source, target].some(item => item?.hidden || item?.hidden_by || item?.disabled_by)) return false;
  const device = source?.device_id ?? source?.di;
  return Boolean(device && device === (target?.device_id ?? target?.di));
}

export function isPairedLightStatusRefresh(light, button, registry) {
  return isPairedLightCompanion(light, button, "button", registry);
}

export function pairedLightEffectOptions(hass, config) {
  const binding = config.light_mode_source;
  const record = hass?.states?.[binding?.entity];
  if (binding?.apply_effects !== true || !isAvailable(record) || !Array.isArray(record.attributes?.options) ||
      !isPairedLightCompanion(config.entity, binding.entity, "select", hass.entities) ||
      !Object.hasOwn(hass.services?.select ?? {}, "select_option")) return;
  return record.attributes.options.filter(option => option !== binding.fixed_color_option);
}

export function routesFixedLightColor(config, actionId) {
  return config.light_mode_source?.apply_effects === true && Boolean(config.light_mode_source.fixed_color_script) &&
    ["set_light_color", "set_color_temp_kelvin"].includes(actionId);
}

export function fixedLightColorScriptActive(hass, config) {
  const binding = config.light_mode_source;
  const script = binding?.fixed_color_script;
  return binding?.apply_effects === true && isEntity(script, "script") && hass?.states?.[script]?.state === "on";
}

export function availableLightFixedColorScript(hass, config, registryEntry) {
  const binding = config.light_mode_source;
  const script = binding?.fixed_color_script;
  if (!isEntity(script, "script") || !pairedLightEffectOptions(hass, config) ||
      !isAvailable(hass.states?.[config.entity]) ||
      !hass.states[binding.entity].attributes.options.includes(binding.fixed_color_option)) return;
  if (registryEntry?.entity_id !== script || registryEntry.platform !== "script" || registryEntry.hidden_by ||
      registryEntry.disabled_by || typeof registryEntry.unique_id !== "string" ||
      !/^[a-z0-9_]+$/.test(registryEntry.unique_id)) return;
  const service = registryEntry.unique_id;
  const info = hass.entities?.[script];
  if (SCRIPT_MANAGEMENT_SERVICES.has(service) || info?.hidden || info?.hidden_by || info?.disabled_by ||
      !["on", "off"].includes(hass.states[script]?.state) ||
      !Object.hasOwn(hass.services?.script ?? {}, service)) return;
  return service;
}

function scriptRevision(record) {
  if (typeof record?.last_changed !== "string" || !record.last_changed) return null;
  return JSON.stringify([record.last_changed, record.attributes?.last_triggered ?? null]);
}

function timedProfile(profile, domain, kind) {
  if (profile === undefined) return null;
  if (!profile || typeof profile !== "object" || Array.isArray(profile) || !HEATING_DOMAINS.includes(domain)) {
    throw new DeviceControlError("invalid_config", "A timed profile requires a heating-capable entity.");
  }
  const { start_script, stop_script, timer_entity, simple_timer_entity, simple_timer_target, duration_field = "duration",
    min_minutes = 1, max_minutes = 60, step_minutes = 1, presets, daily_usage_entity,
    allow_daily_usage_reset, idle_zero_duration, running_slider_stop } = profile;
  if (
    (start_script !== undefined && !isEntity(start_script, "script")) ||
    (stop_script !== undefined && !isEntity(stop_script, "script")) ||
    (timer_entity !== undefined && !isEntity(timer_entity, "timer")) ||
    (simple_timer_entity !== undefined && (!isEntity(simple_timer_entity, "sensor") || start_script || stop_script || timer_entity)) ||
    (simple_timer_target !== undefined && (!simple_timer_entity || !(
      domain === "climate" && isEntity(simple_timer_target, "input_boolean") ||
      domain === "fan" && kind === "heater" && isEntity(simple_timer_target, "switch")
    ))) ||
    (daily_usage_entity !== undefined && !isEntity(daily_usage_entity, "sensor")) ||
    typeof duration_field !== "string" || !VARIABLE.test(duration_field) ||
    ![min_minutes, max_minutes, step_minutes].every(Number.isSafeInteger) ||
    min_minutes < 1 || max_minutes < min_minutes || step_minutes < 1
  ) {
    throw new DeviceControlError("invalid_config", "The timed profile includes an invalid entity or duration setting.");
  }
  return { start_script, stop_script, timer_entity, simple_timer_entity, simple_timer_target, duration_field,
    min_minutes, max_minutes, step_minutes, presets, daily_usage_entity,
    idle_zero_duration: idle_zero_duration === true && !!simple_timer_entity && min_minutes === step_minutes,
    running_slider_stop: running_slider_stop === true && !!simple_timer_entity && (kind === "heater" || kind === "climate"),
    allow_daily_usage_reset: allow_daily_usage_reset === true && !!simple_timer_entity &&
      (!daily_usage_entity || daily_usage_entity === simple_timer_entity) };
}

function normalizedConfig(config) {
  if (!config || !isEntity(config.entity)) {
    throw new DeviceControlError("invalid_config", "Configure a Home Assistant entity ID.");
  }
  const domain = config.entity.split(".")[0];
  const kind = config.kind ?? domain;
  if (kind !== domain && (!["heater", "boiler"].includes(kind) || !HEATING_DOMAINS.includes(domain))) {
    throw new DeviceControlError("invalid_config", "The entity does not support the requested device profile.");
  }
  if (config.level_entity !== undefined &&
      (!["heater", "boiler"].includes(kind) || !isEntity(config.level_entity, "number"))) {
    throw new DeviceControlError("invalid_config", "Heating level requires a number entity in a heating profile.");
  }
  if (config.level_steps !== undefined && (kind !== "heater" || domain !== "fan" || config.level_entity ||
      !Number.isSafeInteger(config.level_steps) || config.level_steps < 2 || config.level_steps > 12)) {
    throw new DeviceControlError("invalid_config", "Fan heating levels require an integer step count from 2 to 12.");
  }
  if (config.level_read_entity !== undefined && (!config.level_steps || !isEntity(config.level_read_entity, "input_number"))) {
    throw new DeviceControlError("invalid_config", "Fan heating level feedback requires a numeric helper.");
  }
  if (config.boiler_detail_preference !== undefined &&
      (domain !== "input_boolean" || config.role !== "action" || config.boiler_detail_preference !== true)) {
    throw new DeviceControlError("invalid_config", "A shared boiler view requires an input boolean helper.");
  }
  if (config.light_status_refresh_for !== undefined &&
      (domain !== "button" || config.role !== "action" || !isEntity(config.light_status_refresh_for, "light"))) {
    throw new DeviceControlError("invalid_config", "A light status refresh requires a button assigned to its light.");
  }
  if (config.media_remote_role !== undefined &&
      (domain !== "media_player" || !["transport", "volume", "power"].includes(config.media_remote_role))) {
    throw new DeviceControlError("invalid_config", "A media remote target requires a media player and a valid role.");
  }
  const timed = timedProfile(config.timed, domain, kind);
  if (config.level_select_script !== undefined && (!isEntity(config.level_select_script, "script") ||
      !config.level_steps || !config.level_read_entity || !timed?.simple_timer_entity)) {
    throw new DeviceControlError("invalid_config", "Heater level selection requires a script, step feedback and Simple Timer.");
  }
  if (config.level_activity_script !== undefined && (!isEntity(config.level_activity_script, "script") ||
      !config.level_steps || !config.level_read_entity || !timed?.simple_timer_entity)) {
    throw new DeviceControlError("invalid_config", "Heater level activity requires a script, step feedback and Simple Timer.");
  }
  if (config.level_preselect_entity !== undefined && (!isEntity(config.level_preselect_entity, "input_number") ||
      !config.level_steps || !timed?.simple_timer_target)) {
    throw new DeviceControlError("invalid_config", "Next-start level requires a numeric helper and a heater with a linked Simple Timer switch.");
  }
  if (config.confirmation_ms !== undefined &&
      (!Number.isSafeInteger(config.confirmation_ms) || config.confirmation_ms < 0)) {
    throw new DeviceControlError("invalid_config", "The confirmation time must be a nonnegative number of milliseconds.");
  }
  return { ...config, kind, domain, timed };
}

function durationMs(value) {
  if (typeof value !== "string") return null;
  const parts = /^(?:(\d+) days?, )?(\d+):([0-5]\d):([0-5]\d)(?:\.(\d{1,6}))?$/.exec(value);
  if (!parts) return null;
  const [, days, hours, minutes, seconds, fraction] = parts;
  const result = ((Number(days ?? 0) * 24 + Number(hours)) * 3600 + Number(minutes) * 60 +
    Number(seconds) + (fraction ? Number("0." + fraction) : 0)) * 1000;
  return Number.isFinite(result) ? result : null;
}

function timerDeadline(value) {
  return typeof value === "string" && /^\d{4}-\d\d-\d\dT.*(?:Z|[+-]\d\d:\d\d)$/.test(value)
    ? Date.parse(value) : NaN;
}

function readTimer(entity, states, nowMs) {
  if (!entity) return null;
  const record = states?.[entity];
  const state = ["active", "paused", "idle"].includes(record?.state) ? record.state : "unavailable";
  const rawDeadline = state === "active" ? timerDeadline(record.attributes?.finishes_at) : NaN;
  const deadlineMs = Number.isFinite(rawDeadline) ? rawDeadline : null;
  let remainingMs = null;
  if (deadlineMs !== null) remainingMs = Math.max(0, deadlineMs - nowMs);
  if (state === "paused") remainingMs = durationMs(record.attributes?.remaining);
  if (state === "idle") remainingMs = 0;
  return { entity, state, deadlineMs, remainingMs };
}

function readSimpleTimer(entity, device, states, nowMs) {
  if (!entity) return null;
  const record = states?.[entity];
  const attrs = record?.attributes;
  if (!isAvailable(record) || attrs?.switch_entity_id !== device || !["active", "idle"].includes(attrs.timer_state)) {
    return { entity, state: "unavailable", deadlineMs: null, remainingMs: null };
  }
  const deadline = attrs.timer_state === "active" ? timerDeadline(attrs.timer_finishes_at) : NaN;
  const deadlineMs = Number.isFinite(deadline) ? deadline : null;
  const seconds = record.state.trim() ? Number(record.state) : NaN;
  const watchdogMessage = typeof attrs.watchdog_message === "string" ? attrs.watchdog_message.trim().slice(0, 512) : "";
  const presetDuration = attrs.timer_state === "active" && attrs.timer_start_method === "button" &&
    Number.isFinite(attrs.timer_duration) && attrs.timer_duration > 0 ? attrs.timer_duration : undefined;
  return {
    entity, state: attrs.timer_state, deadlineMs,
    remainingMs: attrs.timer_state === "idle" ? 0 : deadlineMs === null ? null : Math.max(0, deadlineMs - nowMs),
    usedSeconds: Number.isFinite(seconds) && seconds >= 0 ? seconds : null,
    ...(watchdogMessage && { watchdogMessage }),
    ...(presetDuration !== undefined && { presetDuration }),
    ...(typeof attrs.show_seconds === "boolean" && { showSeconds: attrs.show_seconds }),
    reverse: attrs.reverse_mode === true && attrs.timer_state === "active",
  };
}

export function simpleTimerStatusEntity(hass, runtime) {
  const status = hass?.states?.[runtime]?.attributes?.status_entity_id;
  if (!isEntity(runtime, "sensor") || !isEntity(status, "sensor") || status === runtime) return;
  const sourceInfo = hass?.entities?.[runtime];
  const statusInfo = hass?.entities?.[status];
  if ((sourceInfo?.platform ?? sourceInfo?.pl) !== "simple_timer" ||
      (statusInfo?.platform ?? statusInfo?.pl) !== "simple_timer") return;
  const device = sourceInfo.device_id ?? sourceInfo.di;
  const statusDevice = statusInfo.device_id ?? statusInfo.di;
  const entry = sourceInfo.config_entry_id;
  const statusEntry = statusInfo.config_entry_id;
  if (device && statusDevice && device !== statusDevice || entry && statusEntry && entry !== statusEntry) return;
  return status;
}

export function simpleTimerUsageResetAvailable(hass, sensor) {
  const entity = hass?.entities?.[sensor];
  return (entity?.platform ?? entity?.pl) === "simple_timer" &&
    Object.hasOwn(hass?.services?.simple_timer ?? {}, "reset_daily_usage") &&
    !entity?.hidden && !entity?.hidden_by && !entity?.disabled_by;
}

function verifiedLevel(record, steps) {
  if (!isAvailable(record) || !record.state.trim()) return null;
  const value = Number(record.state);
  const { min, max, step } = record.attributes ?? {};
  return Number.isSafeInteger(value) && [0, 1].includes(min) && Number.isSafeInteger(max) &&
    max >= steps && step === 1 && value >= min && value <= steps ? value : null;
}

function sharedHeaterLevelSelector(config) {
  if (config.level_preselect_entity && config.level_preselect_entity === config.level_read_entity) {
    return config.level_select_script;
  }
}

export function supportsHomeHeaterPower(config) {
  const timed = config?.timed;
  return config?.kind === 'heater' && isEntity(config.entity, 'fan') &&
    isEntity(config.home_heater_cutoff_automation, 'automation') &&
    isEntity(timed?.simple_timer_entity, 'sensor') && isEntity(timed?.simple_timer_target, 'switch') &&
    !timed.start_script && !timed.stop_script && !timed.timer_entity;
}

function supportedActions(config, states, record, timer, nowMs, roomBoilerQuickPower) {
  const actions = {};
  const confirmationText = typeof config.confirmation === "string" ? config.confirmation.trim().slice(0, 200) : "";
  const add = (id, fields) => {
    const guarded = id !== "more_info" && (config.confirmation === true || !!confirmationText);
    actions[id] = { id, ...fields, requiresConfirmation: guarded || !!fields?.requiresConfirmation };
    if (guarded && confirmationText) actions[id].confirmationText = confirmationText;
  };
  const power = () => { add("turn_on"); add("turn_off"); };
  const options = (id, values, allowed) => {
    if (!Array.isArray(values)) return;
    const clean = [...new Set(values.filter(value =>
      typeof value === "string" && value.length > 0 && (!allowed || allowed.includes(value))))];
    if (clean.length) add(id, { options: clean });
  };
  const timing = config.timed;
  if (record) add("more_info");
  const readyButton = ["button","input_button"].includes(config.domain) && record?.state === "unknown";
  if ((!isAvailable(record) && !readyButton) || isReadOnlyRole(config.role)) return actions;
  const attributes = record.attributes ?? {};
  const flags = Number.isSafeInteger(attributes.supported_features) && attributes.supported_features >= 0
    ? attributes.supported_features : 0;
  const supports = flag => (flags & flag) === flag;
  const temperature = id => {
    const { min_temp: min, max_temp: max, target_temp_step } = attributes;
    if (!Number.isFinite(min) || !Number.isFinite(max) || min > max) return;
    const step = Number.isFinite(target_temp_step) && target_temp_step > 0 ? target_temp_step : null;
    add(id, { min, max, step });
  };

  switch (config.domain) {
    case "switch":
    case "automation":
      power();
      break;
    case "input_boolean":
      if (config.boiler_detail_preference === true) {
        if (record.state === "off") add("turn_on");
        if (record.state === "on") add("turn_off");
      }
      break;
    case "script": {
      const curated = config.role === "action";
      if (curated && config.command === "toggle_script") {
        const revision = scriptRevision(record);
        const operation = record.state === "on" ? "stop_script" : record.state === "off" ? "start_script" : null;
        if (operation && revision) add(operation, { scriptRevision: revision, requiresConfirmation: config.confirmation !== false });
      } else {
        const explicitlyUnconfirmed = curated && config.command === "run_script" && config.confirmation === false;
        add("run_script", { requiresConfirmation: !explicitlyUnconfirmed });
      }
      break;
    }
    case "light": {
      power();
      const modes = Array.isArray(attributes.supported_color_modes) ? attributes.supported_color_modes : [];
      if (modes.some(mode => ["brightness", "color_temp", "hs", "xy", "rgb", "rgbw", "rgbww", "white"].includes(mode))
          || Number.isFinite(attributes.brightness)) {
        add("set_brightness", { min: 0, max: 100, step: 1 });
      }
      const { min_color_temp_kelvin: min, max_color_temp_kelvin: max, effect_list: effects } = attributes;
      if (modes.includes("color_temp") && Number.isSafeInteger(min) && Number.isSafeInteger(max) && min > 0 && min < max) {
        add("set_color_temp_kelvin", { min, max, step: 1 });
      }
      if (supportsLightColor(modes)) add("set_light_color", { color: true });
      if (supports(LIGHT_EFFECT) && Array.isArray(effects)) {
        options("set_effect", effects.filter(name => typeof name === "string" && name.trim()));
      }
      break;
    }
    case "cover":
      if (supports(COVER.open)) add("open");
      if (supports(COVER.close)) add("close");
      if (supports(COVER.stop)) add("stop");
      if (supports(COVER.position)) add("set_position", { min: 0, max: 100, step: 1 });
      break;
    case "fan":
      if (supports(FAN.on)) add("turn_on");
      if (supports(FAN.off)) add("turn_off");
      if (supports(FAN.speed)) {
        const step = attributes.percentage_step;
        const count = Number.isFinite(step) && step > 1 && step <= 100 ? Math.round(100 / step) : 100;
        const percentages = count < 100
          ? Array.from({ length: count + 1 }, (_, index) => Math.floor(index * 100 / count)) : null;
        add("set_percentage", { min: 0, max: 100, step: 1, ...(percentages && { percentages }) });
      }
      if (supports(FAN.preset)) options("set_preset_mode", attributes.preset_modes);
      break;
    case "climate":
      if (supports(CLIMATE.on)) add("turn_on");
      if (supports(CLIMATE.off)) add("turn_off");
      options("set_hvac_mode", attributes.hvac_modes, HVAC_MODES);
      if (supports(CLIMATE.temperature)) temperature("set_temperature");
      if (supports(CLIMATE.range)) temperature("set_temperature_range");
      if (supports(CLIMATE.fan)) options("set_fan_mode", attributes.fan_modes);
      if (supports(CLIMATE.swing)) options("set_swing_mode", attributes.swing_modes);
      if (supports(CLIMATE.horizontalSwing) && Array.isArray(attributes.swing_horizontal_modes)) {
        options("set_swing_horizontal_mode", attributes.swing_horizontal_modes.filter(value => typeof value === "string" && value.trim()));
      }
      if (supports(CLIMATE.preset)) options("set_preset_mode", attributes.preset_modes);
      break;
    case "water_heater":
      if (supports(WATER_HEATER.power)) power();
      if (supports(WATER_HEATER.temperature)) temperature("set_temperature");
      if (supports(WATER_HEATER.operation)) options("set_operation_mode", attributes.operation_list);
      break;
    case "lock": {
      const requiresCode = typeof attributes.code_format === "string" && attributes.code_format.length > 0;
      add("lock", { requiresCode });
      add("unlock", { requiresCode, requiresConfirmation: true });
      break;
    }
    default:
      addSpecialDeviceActions(config, record, supports, add, options);
      break;
  }

  const timedStart = timing?.start_script || timing?.simple_timer_entity;
  const timedHeat = timedStart && (config.kind === "heater" || config.kind === "boiler");
  const homeFanPower = config.home_heater_shortcut === true && supportsHomeHeaterPower(config);
  if (timedHeat || timing?.start_script) {
    // Mapped heat starts go through a server-side timer that owns automatic cutoff.
    if (!actions.turn_off) {
      if (actions.set_hvac_mode?.options.includes("off")) {
        add("turn_off", { service: "set_hvac_mode", fixedData: { hvac_mode: "off" } });
      } else if (actions.set_operation_mode?.options.includes("off")) {
        add("turn_off", { service: "set_operation_mode", fixedData: { operation_mode: "off" } });
      } else if (actions.set_percentage) {
        add("turn_off", { service: "set_percentage", fixedData: { percentage: 0 } });
      }
    }
    const quickStart = roomBoilerQuickPower && config.room_boiler_quick_power === true &&
      config.domain === "switch" && config.kind === "boiler" && timing.simple_timer_entity &&
      !timing.start_script && !timing.stop_script && (timing.simple_timer_target ?? config.entity) === config.entity &&
      timer?.state === "idle" && record.state === "off";
    if (!quickStart && !homeFanPower) delete actions.turn_on;
    for (const action of ["set_hvac_mode", "set_operation_mode", "set_percentage", "set_temperature",
      "set_temperature_range", "set_fan_mode", "set_swing_mode", "set_swing_horizontal_mode", "set_preset_mode"]) {
      delete actions[action];
    }
  }
  const duration = () => ({ min: timing.min_minutes, max: timing.max_minutes, step: timing.step_minutes,
    ...(timing.presets !== undefined && { presets: timing.presets }) });
  if (timing?.start_script && isAvailable(states?.[timing.start_script])) add("start_timed", duration());
  if (timing?.simple_timer_entity && timer?.state === "idle") {
    add("start_timed", { ...duration(), ...(timing.idle_zero_duration && { idleZero: true }) });
  }
  if (timing?.simple_timer_entity && timer?.state === "active") {
    if (timer.deadlineMs > nowMs) add("extend_timed", duration());
    add("stop_timed");
    if (timedHeat && !homeFanPower) delete actions.turn_off;
  }
  if (timing?.allow_daily_usage_reset && ['active', 'idle'].includes(timer?.state) && Number.isFinite(timer.usedSeconds) && timer.usedSeconds > 0) {
    const { entry_id: entry, switch_entity_id: linked } = states[timer.entity].attributes;
    if (typeof entry === "string" && entry.trim() && entry.length <= 128) {
      add("reset_daily_usage", { requiresConfirmation: true, usageRevision: JSON.stringify([timer.entity, linked, entry]) });
    }
  }
  const canSetLevel = !timedStart || (timer?.state === "active" && timer.deadlineMs > nowMs);
  if (config.level_entity && canSetLevel) {
    const level = states?.[config.level_entity];
    const { min, max, step } = level?.attributes ?? {};
    if (isAvailable(level) && level.state.trim() && Number.isFinite(Number(level.state)) &&
        [min, max, step].every(Number.isFinite) && max >= min && step > 0) {
      add("set_heating_level", { min, max, step });
    }
  }
  if (config.level_select_script) {
    const switchEntity = timing.simple_timer_target;
    const powerMatches = (record.state === "on" || (record.state === "off" && !config.level_preselect_entity)) &&
      (!switchEntity || states?.[switchEntity]?.state === record.state);
    const timerReady = timer?.state === "idle" ||
      (timer?.state === "active" && timer.deadlineMs > nowMs && record.state === "on" && !timer.reverse);
    if (powerMatches && timerReady && states?.[config.level_select_script]?.state === "off" &&
        verifiedLevel(states?.[config.level_read_entity], config.level_steps) !== null) {
      add("set_heating_level", { min: 1, max: config.level_steps, step: 1 });
    }
  } else if (config.level_steps && canSetLevel && supports(FAN.speed) && record.state === "on") {
    add("set_heating_level", { min: 1, max: config.level_steps, step: 1 });
    delete actions.set_percentage;
  }
  const sharedSelector = sharedHeaterLevelSelector(config);
  if (config.level_preselect_entity && record.state === "off" && timer?.state === "idle" &&
      (!sharedSelector || states?.[sharedSelector]?.state === "off") &&
      states?.[timing.simple_timer_target]?.state === "off" &&
      verifiedLevel(states?.[config.level_preselect_entity], config.level_steps) !== null) {
    add("preselect_heating_level", { min: 1, max: config.level_steps, step: 1 });
  }
  if (timing?.stop_script && isAvailable(states?.[timing.stop_script])) {
    add("stop_timed");
    delete actions.turn_off;
  }
  return actions;
}

function deviceModel(config, states, nowMs, roomBoilerQuickPower) {
  const record = states?.[config.entity];
  const attributes = record?.attributes ?? {};
  const timer = config.timed?.simple_timer_entity
    ? readSimpleTimer(config.timed.simple_timer_entity, config.timed.simple_timer_target ?? config.entity, states, nowMs)
    : readTimer(config.timed?.timer_entity, states, nowMs);
  const usageEntity = config.timed?.daily_usage_entity;
  const usage = states?.[usageEntity];
  let usageSource = Number.isFinite(timer?.usedSeconds) ? timer.entity : undefined;
  if (timer && isAvailable(usage) && usage.state.trim()) {
    const multiplier = { s: 1, min: 60, h: 3600 }[usage.attributes?.unit_of_measurement];
    const seconds = Number(usage.state) * multiplier;
    if (Number.isFinite(seconds) && seconds >= 0) {
      timer.usedSeconds = seconds;
      usageSource = usageEntity;
    }
  }
  const level = states?.[config.level_entity ?? config.level_read_entity];
  const preselect = config.level_preselect_entity && record?.state === "off";
  const available = isAvailable(record);
  const selectingLevel = available && states?.[config.level_select_script]?.state === "on";
  const applyingLevel = available && states?.[config.level_activity_script]?.state === "on";
  const explicitLevel = isAvailable(level) && level.state.trim() ? Number(level.state) : NaN;
  const percentageLevel = config.level_steps && Number.isFinite(attributes.percentage)
    ? Math.round(attributes.percentage * config.level_steps / 100) : null;
  const actions = supportedActions(config, states, record, timer, nowMs, roomBoilerQuickPower);
  const timing = config.timed;
  const runningTimerSelection = actions.stop_timed && timer?.state === "active" && timing?.running_slider_stop && {
    min: timing.min_minutes, max: timing.max_minutes, step: timing.step_minutes, idleZero: timing.idle_zero_duration,
  };
  return {
    entity: config.entity,
    domain: config.domain,
    kind: config.kind,
    name: config.name || attributes.friendly_name || config.entity,
    icon: config.icon || attributes.icon || null,
    state: record?.state ?? "missing",
    available,
    attributes,
    actions,
    level: preselect ? verifiedLevel(states?.[config.level_preselect_entity], config.level_steps)
      : config.level_select_script ? verifiedLevel(level, config.level_steps)
      : Number.isFinite(explicitLevel) ? explicitLevel : percentageLevel,
    ...(config.level_steps && !isReadOnlyRole(config.role) && {
      levelRange: { min: 1, max: config.level_steps, step: 1 },
      levelAction: preselect ? "preselect_heating_level" : "set_heating_level",
      levelActivity: selectingLevel || applyingLevel,
      levelChanging: applyingLevel || (selectingLevel && (!preselect || !!sharedHeaterLevelSelector(config))),
    }),
    timer,
    ...(runningTimerSelection && { runningTimerSelection }),
    ...(usageSource && { usageSource }),
  };
}

export function getDeviceModel(config, states, nowMs = Date.now(), { roomBoilerQuickPower = false } = {}) {
  return deviceModel(normalizedConfig(config), states, nowMs, roomBoilerQuickPower);
}

function validCoverPosition(position) {
  return Number.isFinite(position) && position >= 0 && position <= 100;
}

export function allowsCoverRailAction(model, action) {
  if (!model.available) return false;
  if ((action !== "open" && action !== "close") || model.attributes.assumed_state === true) return true;

  const opening = action === "open";
  if (model.state === (opening ? "opening" : "closing")) return false;
  const position = model.attributes.current_position;
  if (validCoverPosition(position)) return position !== (opening ? 100 : 0);
  return model.state !== (opening ? "open" : "closed");
}

export function supportsRoomShutdown(entity) {
  return isEntity(entity) && ROOM_SHUTDOWN_DOMAINS.has(entity.split(".")[0]);
}

export function roomShutdownTargets(devices, states) {
  return devices.filter(device => {
    if (!supportsRoomShutdown(device.entity)) return false;
    const action = getDeviceModel(device, states).actions.turn_off;
    return action && !action.requiresConfirmation && !action.requiresCode &&
      (action.service === undefined || action.service === "turn_off");
  }).map(device => device.entity);
}

function validNumber(value, { min, max, step }) {
  if (!Number.isFinite(value) || value < min || value > max) return false;
  if (!step) return true;
  const increments = (value - min) / step;
  return value === max || Math.abs(increments - Math.round(increments)) < 1e-7;
}

export function compactRoomLockCommand(model) {
  if (model.domain !== 'lock' || !model.available || model.attributes.assumed_state === true) return;
  const action = model.state === 'locked' ? 'unlock' : model.state === 'unlocked' ? 'lock' : undefined;
  if (action && Object.hasOwn(model.actions, action)) return action;
}

export function roomClimatePowerState(model) {
  if (model.domain === 'climate' && model.available && HVAC_MODES.includes(model.state)) return model.state !== 'off';
}

export function roomClimatePowerAction(model) {
  const powered = roomClimatePowerState(model);
  if (powered === undefined) return;
  const action = powered ? 'turn_off' : 'turn_on';
  if (model.actions[action]) return action;
}

export function climatePowerServiceRegistered(hass, action) {
  const services = hass?.services?.climate;
  return !!action && !!services && Object.hasOwn(services, action);
}

export function roomBoilerQuickPowerAction(hass, model) {
  if (model.domain !== 'switch' || model.kind !== 'boiler' || !model.available ||
      !['on', 'off'].includes(model.state) || model.attributes.assumed_state === true) return;
  const timer = model.timer;
  const attributes = hass?.states?.[timer?.entity]?.attributes;
  if (!timer || !attributes || attributes.switch_entity_id !== model.entity || attributes.timer_state !== timer.state) return;
  const relay = hass?.entities?.[model.entity];
  const runtime = hass?.entities?.[timer.entity];
  const platform = runtime?.platform ?? runtime?.pl;
  if ((platform && platform !== 'simple_timer') ||
      [relay, runtime].some(entry => entry?.hidden || entry?.hidden_by || entry?.disabled_by)) return;
  const powered = model.state === 'on';
  if (typeof attributes.device_active === 'boolean' && attributes.device_active !== powered) return;
  if (timer.state === 'active') {
    // Reverse timers only cancel the schedule, even with turn_off_entity enabled.
    if (powered && attributes.reverse_mode === false && model.actions.stop_timed &&
        Object.hasOwn(hass?.services?.simple_timer ?? {}, 'cancel_timer')) return 'stop_timed';
    return;
  }
  if (timer.state === 'idle') {
    const action = powered ? 'turn_off' : 'turn_on';
    if (model.actions[action] && Object.hasOwn(hass?.services?.switch ?? {}, action)) return action;
  }
}

export function homeHeaterPowerAction(hass, config) {
  if (config.home_heater_shortcut !== true || !supportsHomeHeaterPower(config)) return;
  const states = hass?.states;
  const registry = hass?.entities ?? {};
  const platform = id => registry[id]?.platform ?? registry[id]?.pl;
  const hidden = id => registry[id]?.hidden || registry[id]?.hidden_by || registry[id]?.disabled_by;
  const { simple_timer_entity: sensor, simple_timer_target: relay } = config.timed;
  const model = getDeviceModel(config, states);
  if (!model.available || !['on', 'off'].includes(model.state) || model.attributes.assumed_state === true ||
      states?.[relay]?.state !== model.state || platform(config.entity) !== 'template' ||
      [config.entity, relay].some(hidden)) return;

  const action = model.state === 'on' ? 'turn_off' : 'turn_on';
  if (!model.actions[action] || model.actions[action].service || !Object.hasOwn(hass?.services?.fan ?? {}, action)) return;
  if (action === 'turn_off') return action;

  const cutoff = config.home_heater_cutoff_automation;
  const runtime = states?.[sensor]?.attributes;
  if (states?.[cutoff]?.state === 'on' && !hidden(cutoff) && !hidden(sensor) &&
      platform(sensor) === 'simple_timer' && model.timer?.state === 'idle' &&
      Object.hasOwn(hass?.services?.simple_timer ?? {}, 'start_timer') &&
      runtime?.switch_entity_id === relay && runtime.device_active === false &&
      states?.[config.level_select_script]?.state !== 'on') return action;
}

function expectedState(config, action, value, states) {
  const attribute = (name, target, tolerance) => ({
    entity: config.entity, attributes: { [name]: target }, tolerance,
  });
  const state = target => ({ entity: config.entity, state: target });
  switch (action) {
    case "turn_on":
      if (config.domain === "climate") {
        return { entity: config.entity, anyState: HVAC_MODES.slice(1) };
      }
      if (config.domain === "water_heater") return { entity: config.entity, excludedState: "off" };
      return ["light", "switch", "fan", "automation", "input_boolean"].includes(config.domain) ? state("on") : null;
    case "turn_off":
    case "stop_script":
      return state("off");
    case "start_script":
      return { entity: config.entity, formerScriptRun: states[config.entity].attributes?.last_triggered ?? null };
    case "open":
    case "close": {
      const opening = action === "open";
      const terminal = opening ? "open" : "closed";
      const reported = states?.[config.entity]?.attributes;
      return {
        ...state(terminal),
        coverEndpoint: {
          position: opening ? 100 : 0,
          sawPosition: reported?.assumed_state !== true && validCoverPosition(reported?.current_position),
        },
      };
    }
    case "stop":
      return ["opening", "closing"].includes(states?.[config.entity]?.state)
        ? { entity: config.entity, anyState: ["open", "closed"] } : null;
    case "set_position":
      return { ...attribute("current_position", value), state: value === 0 ? "closed" : "open" };
    case "set_brightness":
      return value === 0 ? state("off") : {
        ...attribute("brightness", Math.round(value * 255 / 100), 2), state: "on",
      };
    case "set_color_temp_kelvin":
    case "set_effect":
      return { ...attribute(PARAMETER[action], value), state: "on" };
    case "set_percentage":
      return value === 0 ? state("off") : { ...attribute("percentage", value), state: "on" };
    case "lock":
      return state("locked");
    case "unlock":
      return state("unlocked");
    case "set_hvac_mode":
    case "set_operation_mode":
      return state(value);
    case "set_fan_mode":
    case "set_swing_mode":
    case "set_swing_horizontal_mode":
    case "set_preset_mode":
    case "set_temperature":
      return attribute(PARAMETER[action], value, 1e-6);
    case "set_temperature_range":
      return { entity: config.entity, attributes: { target_temp_low: value.low, target_temp_high: value.high },
        tolerance: 1e-6 };
    case "start_timed": {
      const timer = config.timed.timer_entity;
      const knownPowerState = ["switch", "fan"].includes(config.domain) ? state("on") : null;
      if (!timer) return knownPowerState;
      const formerDeadline = timerDeadline(states?.[timer]?.attributes?.finishes_at);
      return { all: [
        { entity: timer, state: "active", requireNewDeadline: true, formerDeadline },
        ...(knownPowerState ? [knownPowerState] : []),
      ] };
    }
    case "stop_timed":
      return config.timed.timer_entity
        ? { all: [{ entity: config.timed.timer_entity, state: "idle" }, state("off")] }
        : state("off");
    default:
      return null;
  }
}

export function planDeviceAction(config, states, actionId, value,
  { confirmed = false, code, roomBoilerQuickPower = false, preserveLightBrightness = false, timerStartViaSlider = false } = {}) {
  config = normalizedConfig(config);
  const model = deviceModel(config, states, Date.now(), roomBoilerQuickPower);
  const action = typeof actionId === "string" && Object.hasOwn(model.actions, actionId) && model.actions[actionId];
  if (!action) throw new DeviceControlError("action_unavailable", "This entity does not currently support that action.");
  const climatePower = config.domain === 'climate' && config.room_climate_power === true &&
    (actionId === 'turn_on' || actionId === 'turn_off');
  if (climatePower && roomClimatePowerAction(model) !== actionId) {
    throw new DeviceControlError("action_unavailable", "The climate power state changed before the command was sent.");
  }
  if (action.scriptRevision && value !== action.scriptRevision) {
    throw new DeviceControlError("stale_script_state", "The observed script run changed before the command was sent.");
  }
  if (action.usageRevision && value !== action.usageRevision) {
    throw new DeviceControlError("stale_usage_reset", "The observed timer changed before the reset was sent.");
  }
  if (action.requiresConfirmation && confirmed !== true) {
    throw new DeviceControlError("confirmation_required", "This action requires explicit confirmation.");
  }
  if (action.requiresCode && (typeof code !== "string" || !code.trim() || code.length > 64)) {
    throw new DeviceControlError("pin_required", "Enter the lock code in Home Assistant.");
  }
  if (actionId === "more_info") return { kind: "more_info", entity: config.entity };
  if (actionId === "set_temperature_range") {
    if (!value || !validNumber(value.low, action) || !validNumber(value.high, action) || value.low > value.high) {
      throw new DeviceControlError("invalid_value", "The selected temperature range is invalid.");
    }
  } else if (action.options ? !action.options.includes(value) : action.percentages ? !action.percentages.includes(value) :
    action.min !== undefined && !validNumber(value, action)) {
    throw new DeviceControlError("invalid_value", "The selected value is outside the published device options.");
  }

  if (actionId === "set_light_color") {
    const color = parseLightColor(value);
    if (!color) throw new DeviceControlError("invalid_value", "Select a valid light color.");
    return {
      kind: "service", domain: "light", service: "turn_on", target: { entity_id: config.entity },
      data: { rgb_color: color }, expected: { entity: config.entity, state: "on", lightColor: color },
    };
  }
  if (actionId === "preselect_heating_level") {
    return {
      kind: "service", domain: "input_number", service: "set_value",
      target: { entity_id: config.level_preselect_entity }, data: { value },
      expected: { entity: config.level_preselect_entity, numericState: value },
    };
  }
  if (actionId === "set_heating_level") {
    if (config.level_select_script) {
      const power = config.timed.simple_timer_target;
      return {
        kind: "service", domain: "script", service: config.level_select_script.slice("script.".length),
        target: null, data: { target_step: value },
        expected: { all: [
          { entity: config.level_read_entity, numericState: value },
          { entity: config.entity, state: model.state },
          ...(power ? [{ entity: power, state: model.state }] : []),
          { entity: config.timed.simple_timer_entity, attributes: { switch_entity_id: power ?? config.entity } },
          { entity: config.level_select_script, state: "off" },
        ] },
      };
    }
    if (config.level_steps) {
      const percentage = Math.round(value * 100 / config.level_steps);
      const expected = config.level_read_entity
        ? { entity: config.level_read_entity, numericState: value }
        : { entity: config.entity, attributes: { percentage }, tolerance: 1 };
      return { kind: "service", domain: "fan", service: "set_percentage",
        target: { entity_id: config.entity }, data: { percentage }, expected };
    }
    return {
      kind: "service", domain: "number", service: "set_value",
      target: { entity_id: config.level_entity }, data: { value },
      expected: { entity: config.level_entity, numericState: value },
    };
  }
  if (actionId === "reset_daily_usage") {
    const entity = config.timed.simple_timer_entity;
    const attributes = states[entity].attributes;
    return {
      kind: "service", domain: "simple_timer", service: "reset_daily_usage", target: null,
      data: { entry_id: attributes.entry_id },
      expected: { entity, numericState: 0,
        attributes: { entry_id: attributes.entry_id, switch_entity_id: attributes.switch_entity_id } },
    };
  }
  if (config.timed?.simple_timer_entity && ["start_timed", "extend_timed", "stop_timed"].includes(actionId)) {
    const entity = config.timed.simple_timer_entity;
    const cancel = actionId === "stop_timed";
    const start = actionId === "start_timed";
    const supportsOrigin = Object.hasOwn(states?.[entity]?.attributes ?? {}, "timer_start_method");
    const linkedEntity = config.timed.simple_timer_target ?? config.entity;
    const timerState = { entity, attributes: { switch_entity_id: linkedEntity, timer_state: cancel ? "idle" : "active" } };
    let expected = timerState;
    if (cancel) {
      if (config.domain === "water_heater") timerState.attributes.device_active = false;
      else expected = { all: [timerState, { entity: config.entity, state: "off" }] };
    } else {
      timerState.deadlineAttribute = "timer_finishes_at";
      timerState.requireNewDeadline = true;
      timerState.formerDeadline = timerDeadline(states?.[entity]?.attributes?.timer_finishes_at);
      if (start) {
        timerState.attributes.device_active = true;
        const powerCondition = config.domain === "climate" ? {
          entity: config.entity, anyState: HVAC_MODES.filter(mode => mode !== "off"),
        } : config.domain === "fan" || config.domain === "switch" ? { entity: config.entity, state: "on" } : null;
        if (powerCondition) expected = { all: [timerState, powerCondition] };
      }
    }
    return {
      kind: "service", domain: "simple_timer",
      service: cancel ? "cancel_timer" : actionId === "extend_timed" ? "add_timer" : "start_timer",
      target: null,
      data: cancel ? { entity_id: entity, turn_off_entity: true }
        : { entity_id: entity, duration: value, unit: "min", ...(start && { reverse_mode: false }),
          ...(start && supportsOrigin && timerStartViaSlider === true && { start_method: "slider" }) },
      expected,
    };
  }
  const special = specialDeviceRequest(config, action, value);
  const expected = special?.expected ?? expectedState(config, actionId, value, states);
  if (actionId === "start_timed" || actionId === "stop_timed") {
    const start = actionId === "start_timed";
    const script = start ? config.timed.start_script : config.timed.stop_script;
    return {
      kind: "service",
      domain: "script",
      service: script.split(".")[1],
      target: null,
      data: start ? { [config.timed.duration_field]: value } : {},
      expected,
    };
  }
  const data = special?.data ?? (actionId === "set_temperature_range" ? {
    target_temp_low: value.low, target_temp_high: value.high,
  } : PARAMETER[actionId] ? { [PARAMETER[actionId]]: value } : { ...action.fixedData });
  const brightness = model.attributes.brightness;
  if (actionId === "set_color_temp_kelvin" && preserveLightBrightness === true &&
      Number.isInteger(brightness) && brightness > 0 && brightness <= 255) data.brightness = brightness;
  if (action.requiresCode) data.code = code;
  return {
    kind: "service",
    domain: model.domain,
    service: action.service ?? SERVICES[actionId] ?? actionId,
    ...(action.requiresMediaService && { requiresMediaService: true }),
    ...(climatePower && { requiresClimatePowerService: true }),
    target: { entity_id: config.entity },
    data,
    expected,
  };
}

function observed(expected, states) {
  if (expected.all) return expected.all.every(condition => observed(condition, states));
  const record = states?.[expected.entity];
  if (!isAvailable(record)) return false;
  const endpoint = expected.coverEndpoint;
  if (endpoint) {
    const attrs = record.attributes;
    const position = attrs?.current_position;
    const trustworthy = attrs?.assumed_state !== true && validCoverPosition(position);
    // A cover can begin reporting a measured position after the command arrives.
    // Keep an endpoint requirement once a measured position has been observed.
    if (trustworthy) endpoint.sawPosition = true;
    if (endpoint.sawPosition && (!trustworthy || position !== endpoint.position)) return false;
  }
  if (expected.state !== undefined && expected.state !== record.state) return false;
  if (expected.excludedState === record.state) return false;
  if (expected.anyState && !expected.anyState.includes(record.state)) return false;
  if (expected.formerScriptRun !== undefined && record.state !== "on") {
    const started = record.attributes?.last_triggered;
    if (typeof started !== "string" || !started || started === expected.formerScriptRun) return false;
  }
  if (expected.lightColor && !matchesLightColor(record.attributes, expected.lightColor)) return false;
  if (expected.numericState !== undefined &&
      (!record.state.trim() || !(Math.abs(Number(record.state) - expected.numericState) <= 1e-7))) return false;
  if (expected.requireNewDeadline) {
    const deadline = timerDeadline(record.attributes?.[expected.deadlineAttribute ?? "finishes_at"]);
    if (!Number.isFinite(deadline) || deadline === expected.formerDeadline) return false;
  }
  return Object.entries(expected.attributes ?? {}).every(([key, target]) => {
    const value = record.attributes?.[key];
    return typeof target === "number"
      ? Number.isFinite(value) && Math.abs(value - target) <= (expected.tolerance ?? 0)
      : value === target;
  });
}

const delay = millis => new Promise(resolve => setTimeout(resolve, millis));
const monotonic = () => globalThis.performance.now();

function boundRequest(request, timeout) {
  let timer;
  const deadline = new Promise(resolve => { timer = setTimeout(() => resolve(REQUEST_TIMED_OUT), timeout); });
  return Promise.race([request, deadline]).finally(() => clearTimeout(timer));
}

export function canSendDeviceCommands(hass) {
  // The WebSocket client may queue requests during the first reconnect after a suspension.
  return hass?.connected !== false && hass?.connection?.connected !== false && typeof hass?.callWS === "function";
}

export function createDeviceController({
  getHass,
  getScriptRegistryEntry,
  confirmationTimeoutMs,
  requestTimeoutMs = 10000,
  pollIntervalMs = 100,
  sleep = delay,
  now = monotonic,
} = {}) {
  if (typeof getHass !== "function" || typeof sleep !== "function" || typeof now !== "function" ||
      !Number.isSafeInteger(requestTimeoutMs) || requestTimeoutMs < 1 || requestTimeoutMs > 2147483647 ||
      !Number.isSafeInteger(pollIntervalMs) || pollIntervalMs < 1 ||
      (confirmationTimeoutMs !== undefined && (!Number.isSafeInteger(confirmationTimeoutMs) || confirmationTimeoutMs < 0))) {
    throw new DeviceControlError("invalid_config", "The dashboard connection or timeout setting is invalid.");
  }
  const latest = new Map();

  return {
    async turnOffRoom(entities) {
      const hass = getHass();
      if (!entities.length || entities.some(entity => !supportsRoomShutdown(entity))) {
        throw new DeviceControlError("invalid_target", "Choose the room devices to turn off.");
      }
      if (!canSendDeviceCommands(hass)) {
        throw new DeviceControlError("service_unavailable", "The Home Assistant connection is unavailable.");
      }
      const request = { type: "call_service", domain: "homeassistant", service: "turn_off", service_data: {},
        target: { entity_id: entities } };
      const reply = await boundRequest(Promise.resolve(hass.callWS(request)), requestTimeoutMs);
      return reply === REQUEST_TIMED_OUT ? "unconfirmed" : "sent";
    },
    async applyEffectAcrossCategories(config, value, { category, current, ...options }) {
      const { entity, selected, option } = category;
      const bound = config.effect_category_source?.entity === entity && isEntity(entity, "input_select");
      const snapshot = () => {
        const hass = getHass();
        const state = hass?.states?.[entity];
        const effectOptions = pairedLightEffectOptions(hass, config);
        if (!bound || !current?.() || !canSendDeviceCommands(hass) || !effectOptions ||
            fixedLightColorScriptActive(hass, config) ||
            !isAvailable(state) || !Array.isArray(state.attributes?.options) || !state.attributes.options.includes(option) ||
            !Object.hasOwn(hass.services?.input_select ?? {}, "select_option") ||
            !getDeviceModel(config, hass.states).actions.set_effect?.options.includes(value)) return;
        return { category:state.state, offersEffect:effectOptions.includes(value) };
      };
      const result = reason => ({ status:"unconfirmed", entity:config.entity, action:"set_effect", reason });
      const initial = snapshot();
      if (!initial || initial.category !== selected || selected === option) return result("category_changed");
      if (initial.offersEffect) return this.execute(config, "set_effect", value, options);

      const switched = await this.execute({ entity, role:"action", confirmation_ms:0 }, "select_option", option);
      if (switched.status !== "sent") return result(switched.reason);
      const deadline = now() + EFFECT_CATEGORY_READY_MS;
      let reachedCategory = false;
      for (;;) {
        const state = snapshot();
        if (!state || state.category !== option && (reachedCategory || state.category !== selected)) {
          return result("category_changed");
        }
        const remaining = deadline - now();
        if (remaining <= 0) return result("category_timeout");
        if (state.category === option) {
          reachedCategory = true;
          if (state.offersEffect) return this.execute(config, "set_effect", value, options);
        }
        await sleep(Math.min(pollIntervalMs, remaining));
      }
    },
    async execute(config, actionId, value, options) {
      const hass = getHass();
      if (config.boiler_detail_preference) {
        const info = hass?.entities?.[config.entity];
        if (!["turn_on", "turn_off"].includes(actionId) || !Object.hasOwn(hass?.services?.input_boolean ?? {}, actionId) ||
            info?.hidden || info?.hidden_by || info?.disabled_by) {
          throw new DeviceControlError("action_unavailable", "The shared boiler view helper is unavailable.");
        }
      }
      if (config.light_status_refresh_for && (
        !isPairedLightStatusRefresh(config.light_status_refresh_for, config.entity, hass?.entities) ||
        !hass?.states?.[config.light_status_refresh_for] || !Object.hasOwn(hass?.services?.button ?? {}, "press")
      )) throw new DeviceControlError("action_unavailable", "The light status refresh is unavailable.");
      if (options?.roomBoilerQuickPower) {
        const model = getDeviceModel(config, hass?.states, Date.now(), options);
        if (config.room_boiler_quick_power !== true || roomBoilerQuickPowerAction(hass, model) !== actionId) {
          throw new DeviceControlError("action_unavailable", "The boiler or its timer changed before the command was sent.");
        }
      }
      if (config.home_heater_shortcut === true && homeHeaterPowerAction(hass, config) !== actionId) {
        throw new DeviceControlError("action_unavailable", "The heater or its cutoff changed before the command was sent.");
      }
      let plan = planDeviceAction(config, hass?.states, actionId, value, options);
      if (routesFixedLightColor(config, actionId)) {
        const service = availableLightFixedColorScript(hass, config, getScriptRegistryEntry?.(config.light_mode_source.fixed_color_script));
        if (!service) throw new DeviceControlError("action_unavailable", "The fixed-color script or paired selector is unavailable.");
        plan = { ...plan, domain: "script", service, target: null };
      }
      if (actionId === "set_effect" && config.light_mode_source?.apply_effects) {
        if (fixedLightColorScriptActive(hass, config)) {
          throw new DeviceControlError("action_unavailable", "A fixed-color change is already in progress.");
        }
        if (!pairedLightEffectOptions(hass, config)?.includes(value)) {
          throw new DeviceControlError("action_unavailable", "The paired light does not currently offer that effect.");
        }
        const target = { entity: config.light_mode_source.entity, role: "action" };
        plan = { ...planDeviceAction(target, hass.states, "select_option", value), expected: plan.expected };
      }
      if (plan.kind === "more_info") return { status: "more_info", entity: plan.entity };
      if (actionId === "reset_daily_usage" && !simpleTimerUsageResetAvailable(hass, plan.expected.entity)) {
        throw new DeviceControlError("service_unavailable", "The daily usage reset service or sensor is unavailable.");
      }
      if (plan.requiresClimatePowerService && !climatePowerServiceRegistered(hass, plan.service)) {
        throw new DeviceControlError("service_unavailable", "Home Assistant does not publish that climate service.");
      }
      if (plan.requiresMediaService && !mediaServiceRegistered(hass, plan.service)) {
        throw new DeviceControlError("service_unavailable", "Home Assistant does not publish that media service.");
      }
      if (!canSendDeviceCommands(hass)) {
        throw new DeviceControlError("service_unavailable", "The Home Assistant connection is unavailable.");
      }

      const entity = config.entity;
      const token = Symbol(entity);
      latest.set(entity, token);
      const result = (status, reason) => ({ status, entity, action: actionId, ...(reason ? { reason } : {}) });
      try {
        const request = { type: "call_service", domain: plan.domain, service: plan.service, service_data: plan.data };
        if (plan.target) request.target = plan.target;
        let reply;
        try {
          reply = await boundRequest(Promise.resolve(hass.callWS(request)), requestTimeoutMs);
        } catch (cause) {
          if (latest.get(entity) !== token) return result("unconfirmed", "superseded");
          throw new DeviceControlError("service_failed", "Home Assistant rejected or could not deliver the command.", { cause });
        }
        if (latest.get(entity) !== token) return result("unconfirmed", "superseded");
        if (reply === REQUEST_TIMED_OUT) return result("unconfirmed", "request_timeout");
        options?.onAcknowledged?.();
        const windowMs = config.confirmation_ms ?? confirmationTimeoutMs ?? (plan.domain === "cover" ? 45000 : 8000);
        if (!plan.expected || !windowMs) return result("sent");

        const deadline = now() + windowMs;
        for (;;) {
          if (latest.get(entity) !== token) return result("unconfirmed", "superseded");
          if (observed(plan.expected, getHass()?.states)) return result("confirmed");
          const remaining = deadline - now();
          if (remaining <= 0) return result("unconfirmed", "state_timeout");
          await sleep(Math.min(pollIntervalMs, remaining));
        }
      } finally {
        if (latest.get(entity) === token) latest.delete(entity);
      }
    },
  };
}
