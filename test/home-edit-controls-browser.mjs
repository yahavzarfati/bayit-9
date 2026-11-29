import assert from 'node:assert/strict';
import { once } from 'node:events';
import http from 'node:http';
import { fileURLToPath } from 'node:url';
import { build } from 'esbuild';
import { chromium, webkit } from 'playwright-core';

const { outputFiles: [{ contents: source }] } = await build({
  entryPoints: [fileURLToPath(new URL('../src/home-edit-controls.js', import.meta.url))],
  bundle: true, format: 'esm', write: false,
});
const fixture = `<!doctype html>
<html lang="he" dir="rtl" style="color-scheme:dark"><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<style>
  * { box-sizing: border-box; }
  body { margin: 0; font: 14px system-ui; background: #293f3a; color: white; }
  #room-popup { --ink:#fff; --secondary:#dce6e3; --soft-line:#738881; --surface:#282828; margin: 8px; }
  [hidden] { display: none !important; }
  .control-button { display:inline-flex; align-items:center; justify-content:center; gap:7px; padding:4px 9px; color:inherit; font:inherit; background:transparent; border:1px solid var(--soft-line); border-radius:12px; }
  ha-icon { display: inline-block; width:20px; height:20px; }
</style>
<main id="room-popup"></main>
<script type="module">
  import { createRoomDevicePicker, createRoomInspector, homeEditControlsStyles } from '/controls.js';
  const style = document.createElement('style');
  style.textContent = homeEditControlsStyles;
  document.head.append(style);
  window.edits = [];
  window.coalescing = [];
  window.mount = (which, locale = 'he', fail = false) => {
    const destination = document.querySelector('#room-popup');
    const commit = (value, options) => {
      edits.push(value);
      coalescing.push(options?.coalesce);
      return !fail;
    };
    const editor = which === 'picker'
      ? createRoomDevicePicker({ locale, kind:'light', sectionName:'תאורה', onAdd:commit,
          onCancel:() => destination.replaceChildren(), candidates:[
            { entity:'cover.kitchen', name:'תריס מטבח', kind:'cover' },
            { entity:'light.lamp', name:'מנורת גינה', roomName:'גינה', kind:'light' },
            { entity:'light.kitchen', name:'תאורת ארון', roomName:'מטבח', kind:'light', suggested:true },
            { entity:'light.offline', name:'תאורה מנותקת', kind:'light', available:false },
            ...Array.from({length:14}, (_, index) => ({ entity:'light.lamp_' + index, name:'Lamp ' + index, kind:'light' })),
          ] })
      : createRoomInspector({ locale, onChange:commit, onClose:() => destination.replaceChildren(),
          current:{ name:'מטבח', icon:'mdi:food', temperatureEntity:'sensor.missing', temperatureValue:'24°' },
          icons:[{ icon:'mdi:food', name:'אוכל' }, { icon:'mdi:sofa', name:'ספה' }],
          temperatureCandidates:[{ entity:'sensor.kitchen', name:'חיישן מטבח', valueText:'22°' },
            { entity:'sensor.offline', name:'מנותק', available:false }] });
    destination.replaceChildren(editor.element);
    editor.focus();
  };
  mount('picker');
</script>
`;

const server = http.createServer((request, response) => {
  if (request.url === '/controls.js') response.writeHead(200, { 'content-type': 'text/javascript; charset=utf-8' }).end(source);
  else response.writeHead(200, { 'content-type': 'text/html; charset=utf-8' }).end(fixture);
});
server.listen(0, '127.0.0.1');
await once(server, 'listening');

try {
  for (const engine of [chromium, webkit]) {
    const browser = await engine.launch();
    try {
      const page = await browser.newPage({ viewport:{ width:320,height:635 }, isMobile:true, hasTouch:true });
      await page.goto('http://127.0.0.1:' + server.address().port);
      const editor = page.locator('.home-edit-control');
      const query = editor.getByRole('searchbox', { name:'חיפוש מכשירים' });
      const submit = editor.getByRole('button', { name:'הוספת מכשיר', exact:true });
      await query.waitFor();
      const pickerHeading = editor.getByRole('heading', { name:'הוספת מכשיר · תאורה', exact:true });
      assert.equal(await pickerHeading.evaluate(el => document.activeElement === el), true,
        'opening the picker on touch does not focus the search box');
      assert.ok(await submit.isDisabled());
      const rows = editor.locator('.home-edit-result');
      assert.equal(await rows.count(), 5);
      assert.match(await rows.first().innerText(), /תאורת ארון/);
      await editor.getByRole('button', { name:'הצגת מכשירים נוספים' }).tap();
      assert.equal(await rows.count(), 10);
      assert.match(await rows.nth(5).evaluate(el => el === document.activeElement ? el.innerText : ''), /Lamp/);
      await query.tap();
      assert.equal(await query.evaluate(el => document.activeElement === el), true,
        'tapping Search opens the editable field');
      await query.fill('תריס');
      assert.equal(await rows.count(), 0);
      await query.fill('מנותקת');
      assert.equal(await rows.count(), 1, 'A registered offline device can be added to a room draft');
      assert.match(await rows.first().innerText(), /לא זמין/);
      await rows.first().tap();
      assert.match(await editor.locator('.home-edit-preview').innerText(), /לא זמין/);
      assert.equal(await submit.isEnabled(), true);
      await query.fill('ארון מטבח');
      await rows.first().tap();
      assert.equal(await rows.first().getAttribute('aria-pressed'), 'true');
      assert.match(await editor.locator('.home-edit-preview').innerText(), /תאורת ארון/);
      assert.deepEqual(await page.evaluate(() => edits), []);
      await query.press('Enter');
      assert.equal(await rows.first().evaluate(el => document.activeElement === el), true);
      assert.deepEqual(await page.evaluate(() => edits), []);
      await query.fill('others');
      assert.equal(await submit.isVisible(), false);
      assert.equal(await editor.locator('.home-edit-preview').isVisible(), false);
      await query.press('Enter');
      assert.equal(await query.evaluate(el => document.activeElement === el), false);
      await query.fill('light.kitchen');
      await rows.first().tap();
      await submit.tap();
      assert.deepEqual(await page.evaluate(() => edits), ['light.kitchen']);
      await editor.getByRole('button', { name:'ביטול' }).tap();
      assert.equal(await editor.count(), 0);

      await page.evaluate(() => mount('inspector'));
      const name = editor.getByRole('textbox', { name:'שם החדר' });
      const inspectorHeading = editor.getByRole('heading', { name:'עריכת החדר', exact:true });
      assert.equal(await inspectorHeading.evaluate(el => document.activeElement === el), true,
        'opening room properties does not focus the editable name');
      const temperature = editor.getByRole('combobox', { name:'טמפרטורה בכרטיס הבית' });
      assert.equal(await editor.locator('button[type=submit]').count(), 0);
      assert.equal(await temperature.inputValue(), 'sensor.missing');
      assert.equal(await temperature.locator('option[value="sensor.offline"]').count(), 0);
      await name.fill('מטבח ראש');
      assert.deepEqual(await page.evaluate(() => edits.at(-1)), { name:'מטבח ראש' });
      await name.fill('מטבח ראשי');
      assert.deepEqual(await page.evaluate(() => edits.at(-1)), { name:'מטבח ראשי' });
      assert.ok(await page.evaluate(() => coalescing.at(-1) && coalescing.at(-1) === coalescing.at(-2)));
      assert.equal(await name.evaluate(input => input === document.activeElement), true);
      await name.fill('  ');
      await name.press('Enter');
      assert.equal(await name.inputValue(), 'מטבח ראשי');
      assert.equal(await page.evaluate(() => edits.length), 3);
      await editor.getByRole('button', { name:'סמל החדר', exact:true }).tap();
      await editor.getByRole('button', { name:'ספה', exact:true }).tap();
      assert.deepEqual(await page.evaluate(() => edits.at(-1)), { icon:'mdi:sofa' });
      await temperature.selectOption('sensor.kitchen');
      assert.deepEqual(await page.evaluate(() => edits.at(-1)), { temperatureEntity:'sensor.kitchen' });
      const preview = editor.locator('.home-edit-preview');
      assert.match(await preview.innerText(), /מטבח ראשי/);
      assert.match(await preview.innerText(), /22°/);
      assert.equal(await preview.locator('ha-icon').getAttribute('icon'), 'mdi:sofa');
      await editor.getByRole('button', { name:'סגירה', exact:true }).tap();
      assert.equal(await editor.count(), 0);
      assert.equal(await page.evaluate(() => edits.length), 5);
      await page.evaluate(() => mount('inspector', 'en', true));
      await editor.getByRole('combobox').selectOption('');
      assert.deepEqual(await page.evaluate(() => edits.at(-1)), { temperatureEntity:null });
      assert.match(await editor.getByRole('status').innerText(), /Could not apply/);
      const geometry = await editor.evaluate(element => ({
        direction:getComputedStyle(element).direction, overflow:element.scrollWidth > element.clientWidth,
        fieldFontSizes:[...element.querySelectorAll('input,select')].map(field => parseFloat(getComputedStyle(field).fontSize)),
        sizes:[...element.querySelectorAll('button,input,select')].filter(control => control.getClientRects().length)
          .map(control => control.getBoundingClientRect().height),
      }));
      assert.equal(geometry.direction, 'ltr');
      assert.equal(geometry.overflow, false);
      assert.ok(geometry.sizes.every(height => height >= 44));
      assert.ok(geometry.fieldFontSizes.every(size => size >= 16), 'iOS form controls can be used without focus zoom');
      const desktop = await browser.newPage({ viewport:{ width:1024,height:700 } });
      await desktop.goto('http://127.0.0.1:' + server.address().port);
      const desktopHeading = desktop.getByRole('heading', { name:'הוספת מכשיר · תאורה', exact:true });
      await desktopHeading.waitFor();
      assert.equal(await desktopHeading.evaluate(el => document.activeElement === el), true,
        'opening the picker with a fine pointer also keeps Search unfocused');
      const desktopQuery = desktop.getByRole('searchbox', { name:'חיפוש מכשירים' });
      await desktopQuery.click();
      assert.equal(await desktopQuery.evaluate(el => document.activeElement === el), true);
      console.log('PASS ' + engine.name() + ' contextual room controls');
    } finally {
      await browser.close();
    }
  }
} finally {
  server.closeAllConnections();
  server.close();
}

