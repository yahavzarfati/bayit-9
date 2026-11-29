const noticeStatuses = new Map([
  ['sending', 'command_notice_sending'],
  ['confirmed', 'command_notice_confirmed'],
  ['sent', 'command_notice_accepted'],
  ['unconfirmed', 'command_notice_unconfirmed'],
  ['failed', 'command_notice_failed'],
  ['unavailable', 'command_notice_unavailable'],
  ['changing', 'command_notice_changing'],
  ['script_waiting', 'command_notice_script_waiting'],
  ['script_expired', 'command_notice_script_expired'],
  ['script_changed', 'command_notice_script_changed'],
  ['timer_changed', 'command_notice_timer_changed'],
]);

const unconfirmedReasons = new Map([
  ['request_timeout', 'command_notice_request_timeout'],
  ['state_timeout', 'command_notice_state_timeout'],
  ['category_changed', 'command_notice_category_changed'],
  ['category_timeout', 'command_notice_category_timeout'],
]);

const percentageActions = new Set(['set_position', 'set_brightness', 'set_percentage', 'volume_set']);
const levelActions = new Set(['set_heating_level', 'preselect_heating_level']);
const climateOptions = new Set(['set_hvac_mode', 'set_operation_mode', 'set_fan_mode', 'set_swing_mode',
  'set_swing_horizontal_mode', 'set_preset_mode']);
const namedOptions = new Set(['set_effect', 'select_source', 'select_option', 'set_fan_speed']);

function isolate(value, direction = '\u2068') { return direction + value + '\u2069'; }
function numeric(value) { return isolate(value, '\u2066'); }

export function noticeText(t, { name, action, status, reason }) {
  const statusKey = (status === 'unconfirmed' && unconfirmedReasons.get(reason)) ||
    noticeStatuses.get(status) || 'command_notice_unconfirmed';
  return [name || t('command_notice_device'), action || t('command_notice_action'), t(statusKey)].join(' · ');
}

function actionKey(id, model, roomBoilerQuickPower) {
  if (id === 'close') return 'command_notice_close';
  if (id === 'refresh_light') return 'light_refresh_status';
  if (roomBoilerQuickPower && model?.kind === 'boiler') {
    if (id === 'turn_on') return 'command_notice_manual_on';
    if (id === 'turn_off') return 'command_notice_manual_off';
    if (id === 'stop_timed') return 'boiler_room_stop';
  }
  if (id === 'turn_on' && (['heater', 'boiler'].includes(model?.kind) ||
      ['climate', 'fan', 'automation', 'media_player', 'water_heater'].includes(model?.domain))) {
    return 'command_notice_power_on';
  }
  return id;
}

function valueText(t, { id, value, model, optionLabel, temperatureUnit }) {
  const reportedUnit = temperatureUnit ?? model?.attributes?.temperature_unit;
  const unit = /^(?:°[CF]|K)$/.test(reportedUnit) ? reportedUnit : '°';
  if (id === 'set_temperature_range' && Number.isFinite(value?.low) && Number.isFinite(value?.high)) {
    return numeric(value.low + unit + '–' + value.high + unit);
  }
  if (Number.isFinite(value)) {
    if (percentageActions.has(id)) return numeric(value + '%');
    if (levelActions.has(id)) return numeric(String(value));
    if (id === 'set_color_temp_kelvin') return numeric(value + ' K');
    if (id === 'set_temperature') return numeric(value + unit);
    if (id === 'start_timed' || id === 'extend_timed') {
      return numeric((id === 'extend_timed' ? '+' : '') + value) + ' ' + t('duration_short');
    }
  }
  if (typeof value !== 'string' || !value.trim()) return '';
  if (id === 'set_light_color' && /^#[0-9a-f]{6}$/i.test(value)) return numeric(value);
  if (climateOptions.has(id)) {
    return isolate(optionLabel?.(id, value, model?.actions?.[id]?.options ?? []) ?? value);
  }
  if (namedOptions.has(id)) return isolate(value);
  return '';
}

export function commandNotice(t, { name, id, value, model, status, reason, optionLabel, temperatureUnit, roomBoilerQuickPower }) {
  const key = actionKey(id, model, roomBoilerQuickPower);
  const label = key && t(key);
  const detail = valueText(t, { id, value, model, optionLabel, temperatureUnit });
  const action = (label && label !== key ? label : t('command_notice_action')) + (detail ? ' ' + detail : '');
  return noticeText(t, { name, action, status: id === 'refresh_light' && status === 'confirmed' ? 'sent' : status, reason });
}