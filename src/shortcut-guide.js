export function createShortcutGuide({ document, translate, rooms, icon }) {
  const element = document.createElement('details');
  element.className = 'shortcut-guide';
  const summary = document.createElement('summary');
  summary.append(icon('mdi:gesture-tap'), document.createTextNode(translate('shortcut_guide')));
  const body = document.createElement('div');
  body.className = 'shortcut-guide-body';
  const instructions = document.createElement('p');
  instructions.textContent = translate('shortcut_guide_key');

  const picker = document.createElement('label');
  picker.className = 'shortcut-guide-room';
  const select = document.createElement('select');
  picker.append(document.createTextNode(translate('shortcut_guide_room')), select);
  picker.hidden = rooms.length < 2;
  for (const { name } of rooms) {
    const option = document.createElement('option');
    option.textContent = name;
    select.append(option);
  }

  const list = document.createElement('ul');
  list.className = 'shortcut-guide-list';
  list.setAttribute('role', 'list');
  let rows = [];
  const setText = (node, value) => { if (node.textContent !== value) node.textContent = value; };
  function refresh() {
    if (!element.open) return;
    for (const { control, title, tap, hold } of rows) {
      const details = control.gestures;
      if (!details) continue;
      setText(title, details.name);
      setText(tap, details.tap);
      setText(hold, details.hold);
    }
  }
  function render() {
    rows = (rooms[select.selectedIndex]?.controls ?? []).map(control => {
      const row = document.createElement('li');
      const heading = document.createElement('div');
      heading.className = 'shortcut-guide-name';
      const title = document.createElement('strong');
      title.dir = 'auto';
      const glyph = control.el.firstElementChild?.getAttribute('icon') || 'mdi:gesture-tap';
      heading.append(icon(glyph), title);
      const actions = document.createElement('dl');
      const tapLabel = document.createElement('dt');
      tapLabel.textContent = translate('shortcut_guide_tap');
      const holdLabel = document.createElement('dt');
      holdLabel.textContent = translate('shortcut_guide_hold');
      const tap = document.createElement('dd');
      const hold = document.createElement('dd');
      tap.dir = hold.dir = 'auto';
      actions.append(tapLabel, tap, holdLabel, hold);
      row.append(heading, actions);
      return { row, control, title, tap, hold };
    });
    list.replaceChildren(...rows.map(entry => entry.row));
    refresh();
  }

  select.addEventListener('change', render);
  element.addEventListener('toggle', () => { if (element.open && !rows.length) render(); else refresh(); });
  body.append(instructions, picker, list);
  element.append(summary, body);
  return { element, refresh };
}

export const shortcutGuideStyles = `
  .shortcut-guide {
    min-inline-size: 0;
    border: 1px solid var(--soft-line);
    border-radius: 13px;
  }
  .shortcut-guide > summary {
    display: flex; align-items: center; gap: 8px;
    min-block-size: 44px; padding: 5px 9px;
    cursor: pointer; list-style: none; font-size: 13px; font-weight: 650;
  }
  .shortcut-guide > summary::-webkit-details-marker { display: none; }
  .shortcut-guide > summary::after {
    content: ''; margin-inline-start: auto;
    inline-size: 7px; block-size: 7px; flex: none;
    border: 0 solid currentColor; border-width: 0 1.5px 1.5px 0;
    transform: rotate(45deg); opacity: .72;
  }
  .shortcut-guide[open] > summary::after { transform: rotate(225deg); }
  .shortcut-guide-body { display: grid; gap: 8px; padding: 0 9px 9px; }
  .shortcut-guide-body > p { margin: 0; color: var(--secondary); font-size: 12px; }
  .shortcut-guide-room { display: grid; gap: 4px; font-size: 12px; }
  .shortcut-guide-room select {
    inline-size: 100%; min-block-size: 44px; min-inline-size: 0;
    padding-inline: 8px; border: 1px solid var(--line); border-radius: 10px;
    background: var(--surface); color: var(--ink); font-size: max(16px,1em);
  }
  .shortcut-guide-list { list-style: none; display: grid; gap: 6px; margin: 0; padding: 0; }
  .shortcut-guide-list li { padding: 7px; border: 1px solid var(--soft-line); border-radius: 10px; }
  .shortcut-guide-name { display: flex; align-items: center; gap: 6px; overflow-wrap: anywhere; }
  .shortcut-guide-list dl {
    display: grid; grid-template-columns: max-content minmax(0,1fr); gap: 3px 8px;
    margin: 5px 0 0; font-size: 12px;
  }
  .shortcut-guide-list dt { color: var(--secondary); }
  .shortcut-guide-list dd { margin: 0; overflow-wrap: anywhere; }
`;
