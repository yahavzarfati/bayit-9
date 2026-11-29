import assert from 'node:assert/strict';
import test from 'node:test';
import { commandNotice, noticeText } from '../src/command-notices.js';
import { languages } from '../src/bayit-dashboard-i18n.js';

const translate = locale => key => languages[locale][key] ?? key;
const en = translate('en');
const he = translate('he');

test('names the operation and distinguishes confirmation, receipt, and timeout', () => {
  const details = { name: 'Window shade', id: 'open' };
  assert.equal(commandNotice(en, { ...details, status:'confirmed' }), 'Window shade · Open · Confirmed');
  assert.equal(commandNotice(he, { ...details, status:'confirmed' }), 'Window shade · פתיחה · בוצע');
  assert.equal(commandNotice(en, { ...details, status:'sent' }), 'Window shade · Open · Request accepted');
  assert.equal(commandNotice(he, { ...details, status:'unconfirmed', reason:'request_timeout' }),
    'Window shade · פתיחה · לא התקבל אישור מ־Home Assistant');
  assert.equal(commandNotice(he, { ...details, status:'unconfirmed', reason:'state_timeout' }),
    'Window shade · פתיחה · המכשיר עדיין לא דיווח על השינוי');
  assert.equal(commandNotice(en, { ...details, id:'close', status:'failed' }), 'Window shade · Close · Request failed');
});

test('describes timer durations, target values and localized climate options', () => {
  const details = { name:'דוד', status:'sending' };
  assert.equal(commandNotice(he, { ...details, id:'start_timed', value:30 }),
    'דוד · הפעלת טיימר \u206630\u2069 דק׳ · שולח בקשה…');
  assert.equal(commandNotice(en, { ...details, id:'extend_timed', value:15 }),
    'דוד · Extend timer \u2066+15\u2069 min · Sending request…');
  assert.equal(commandNotice(en, { ...details, id:'set_position', value:35 }),
    'דוד · Position \u206635%\u2069 · Sending request…');
  assert.equal(commandNotice(en, { ...details, id:'set_color_temp_kelvin', value:2700 }),
    'דוד · White temperature \u20662700 K\u2069 · Sending request…');
  assert.equal(commandNotice(en, { ...details, id:'set_temperature_range', value:{ low:66, high:72 }, temperatureUnit:'°F' }),
    'דוד · Temperature range \u206666°F–72°F\u2069 · Sending request…');
  assert.equal(commandNotice(he, {
    ...details, id:'set_fan_mode', value:'quiet', model:{ actions:{ set_fan_mode:{ options:['quiet', 'auto'] } } },
    optionLabel: (id, value, options) => {
      assert.equal(id, 'set_fan_mode');
      assert.equal(value, 'quiet');
      assert.deepEqual(options, ['quiet', 'auto']);
      return 'שקט';
    },
  }), 'דוד · מהירות מאוורר \u2068שקט\u2069 · שולח בקשה…');
  assert.equal(commandNotice(en, { ...details, id:'set_effect', value:'Ocean' }),
    'דוד · Light effect \u2068Ocean\u2069 · Sending request…');
  assert.equal(commandNotice(en, { ...details, id:'set_light_color', value:'#abcdef' }),
    'דוד · Light color \u2066#abcdef\u2069 · Sending request…');
});

test('keeps revisions private and labels specialized phases and manual boiler power', () => {
  assert.equal(commandNotice(he, { name:'דוד', id:'turn_on', model:{ kind:'boiler' },
    roomBoilerQuickPower:true, status:'confirmed' }), 'דוד · הפעלה ידנית · בוצע');
  assert.equal(commandNotice(en, { name:'Lamp', id:'refresh_light', status:'confirmed' }),
    'Lamp · Refresh light status · Request accepted');
  assert.equal(commandNotice(en, { name:'Script', id:'stop_script', value:'private revision', status:'script_waiting' }),
    'Script · Stop script · Waiting for the start request to be acknowledged');
  assert.equal(commandNotice(he, { name:'דוד', id:'reset_daily_usage', value:'internal revision', status:'timer_changed' }),
    'דוד · איפוס שימוש יומי · מצב הטיימר השתנה');
  assert.equal(commandNotice(en, { name:'Lamp', id:'set_effect', value:'Ocean', status:'unconfirmed', reason:'category_changed' }),
    'Lamp · Light effect \u2068Ocean\u2069 · The effect category changed');
  assert.equal(noticeText(he, { name:'מטבח', action:'כיבוי אורות החדר', status:'accepted-stale' }),
    'מטבח · כיבוי אורות החדר · טרם התקבל אישור');
});