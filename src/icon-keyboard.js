import { bundledHomeIcon } from './home-icon-paths.js';
import { ICON_CATEGORIES } from './icon-keyboard-catalog.js';

const iconPattern = /^mdi:[a-z0-9-]+$/;
const labels = {
  en: {
    automatic: 'Automatic', current: 'Current icon', suggested: 'Suggested',
    categories: 'Icon categories', choose: 'Choose an icon', close: 'Close icon choices',
  },
  he: {
    automatic: 'אוטומטי', current: 'הסמל הנוכחי', suggested: 'מומלצים',
    categories: 'קטגוריות סמלים', choose: 'בחירת סמל', close: 'סגירת בחירת סמלים',
  },
};

const catalog = new Map(ICON_CATEGORIES.flatMap(category =>
  category.icons.map(entry => [entry.icon, entry.label])));
let nextKeyboardId = 0;

export function createIconKeyboard({ document, locale, label, value, fallback, resetLabel, suggestions = [], onChange, renderIcon }) {
  const language = /^he(?:[-_]|$)/i.test(locale) ? 'he' : 'en';
  const words = labels[language];
  const valid = icon => iconPattern.test(icon) ? icon : undefined;
  let defaultIcon = valid(fallback);
  let current = valid(value);
  let groupId;
  let choices = [];

  const node = (tag, className, text) => {
    const element = document.createElement(tag);
    if (className) element.className = className;
    if (text != null) element.textContent = text;
    return element;
  };
  const button = (className, text) => {
    const element = node('button', className, text);
    element.type = 'button';
    return element;
  };
  const glyph = name => {
    const element = renderIcon ? renderIcon(name) : node('ha-icon');
    if (!renderIcon) {
      element.setAttribute('icon', name);
      if (document.defaultView) element.icon = bundledHomeIcon(name, document.defaultView);
    }
    element.setAttribute('aria-hidden', 'true');
    return element;
  };

  const element = node('div', 'bayit-icon-keyboard');
  element.dir = language === 'he' ? 'rtl' : 'ltr';
  const trigger = button('bayit-icon-trigger');
  trigger.setAttribute('aria-label', label ?? words.choose);
  trigger.setAttribute('aria-expanded', 'false');
  const panel = node('div', 'bayit-icon-panel');
  panel.id = 'bayit-icon-panel-' + (++nextKeyboardId);
  panel.hidden = true;
  trigger.setAttribute('aria-controls', panel.id);

  const iconPreview = node('span', 'bayit-icon-preview');
  const summary = node('span', 'bayit-icon-summary');
  const description = node('span', 'bayit-icon-description');
  description.id = panel.id + '-current';
  summary.append(node('span', '', label ?? words.choose), description);
  trigger.setAttribute('aria-describedby', description.id);
  trigger.append(iconPreview, summary, glyph('mdi:chevron-down'));

  const categoryBar = node('div', 'bayit-icon-categories');
  categoryBar.setAttribute('role', 'group');
  categoryBar.setAttribute('aria-label', words.categories);
  const grid = node('div', 'bayit-icon-grid');
  grid.setAttribute('role', 'group');
  grid.setAttribute('aria-label', words.choose);
  panel.append(categoryBar, grid);

  const footer = node('div', 'bayit-icon-footer');
  let reset;
  if (resetLabel) {
    reset = button('bayit-icon-reset', resetLabel);
    reset.addEventListener('click', () => select(undefined));
    footer.append(reset);
  }
  const close = button('bayit-icon-close');
  close.setAttribute('aria-label', words.close);
  close.append(glyph('mdi:close'));
  close.addEventListener('click', () => closePanel(true));
  footer.append(close);
  panel.append(footer);
  element.append(trigger, panel);

  const contextualNames = new Map();
  for (const item of suggestions) {
    const name = typeof item === 'string' ? item : item?.icon;
    if (valid(name)) contextualNames.set(name, typeof item === 'string' ? undefined : item.name);
  }
  const nameOf = icon => contextualNames.get(icon) ?? catalog.get(icon)?.[language] ??
    (icon === current ? words.current : icon.slice(4).replaceAll('-', ' '));
  const categories = ICON_CATEGORIES.map(category => ({
    id: category.id, label: category.label[language], icons: category.icons.map(item => item.icon),
  }));
  const groups = () => {
    const preferred = [...new Set([current, defaultIcon, ...contextualNames.keys()].filter(Boolean))];
    return preferred.length ? [{ id: 'suggested', label: words.suggested, icons: preferred }, ...categories] : categories;
  };

  function paintTrigger() {
    iconPreview.replaceChildren(glyph(current ?? defaultIcon ?? 'mdi:shape-outline'));
    description.textContent = current ? nameOf(current) : resetLabel ?? words.automatic;
    reset?.setAttribute('aria-pressed', String(!current));
  }

  function drawGrid(group) {
    groupId = group.id;
    for (const tab of categoryBar.children) {
      tab.setAttribute('aria-pressed', String(tab.dataset.iconCategory === groupId));
    }
    const focusIcon = group.icons.includes(current) ? current : group.icons[0];
    choices = group.icons.map(icon => {
      const choice = button('bayit-icon-option');
      choice.dataset.iconChoice = icon;
      const name = nameOf(icon);
      choice.setAttribute('aria-label', name);
      choice.setAttribute('aria-pressed', String(icon === current));
      choice.title = name;
      choice.tabIndex = icon === focusIcon ? 0 : -1;
      choice.append(glyph(icon));
      choice.addEventListener('click', () => select(icon));
      return choice;
    });
    grid.replaceChildren(...choices);
    grid.scrollTop = 0;
  }

  function drawCategories() {
    const available = groups();
    const active = available.find(group => group.id === groupId) ?? available[0];
    categoryBar.replaceChildren(...available.map(group => {
      const tab = button('bayit-icon-category', group.label);
      tab.dataset.iconCategory = group.id;
      tab.addEventListener('click', () => {
        drawGrid(group);
        panel.scrollIntoView({ block: 'nearest', inline: 'nearest' });
      });
      return tab;
    }));
    drawGrid(active);
  }

  function closePanel(restoreFocus) {
    panel.hidden = true;
    trigger.setAttribute('aria-expanded', 'false');
    if (restoreFocus) trigger.focus({ preventScroll: true });
  }

  function select(icon) {
    const changed = icon !== current;
    current = icon;
    paintTrigger();
    closePanel(true);
    if (changed) onChange?.(current);
  }

  trigger.addEventListener('click', () => {
    if (!panel.hidden) {
      closePanel(false);
      return;
    }
    trigger.focus({ preventScroll: true });
    groupId = undefined;
    drawCategories();
    panel.hidden = false;
    trigger.setAttribute('aria-expanded', 'true');
    panel.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  });

  element.addEventListener('keydown', event => {
    if (event.key !== 'Escape' || panel.hidden) return;
    event.preventDefault();
    event.stopPropagation();
    closePanel(true);
  });

  grid.addEventListener('focusin', event => {
    if (choices.includes(event.target)) {
      for (const choice of choices) choice.tabIndex = choice === event.target ? 0 : -1;
    }
  });
  grid.addEventListener('keydown', event => {
    const from = choices.indexOf(event.target);
    if (from < 0) return;
    const columns = document.defaultView.getComputedStyle(grid).gridTemplateColumns.split(' ').length;
    const forward = language === 'he' ? -1 : 1;
    const target = {
      ArrowLeft: from - forward, ArrowRight: from + forward,
      ArrowUp: from - columns, ArrowDown: from + columns,
      Home: 0, End: choices.length - 1,
    }[event.key];
    if (target === undefined) return;
    event.preventDefault();
    choices[Math.max(0, Math.min(choices.length - 1, target))]?.focus();
  });

  paintTrigger();
  return {
    element,
    trigger,
    setValue(icon) {
      current = valid(icon);
      paintTrigger();
      if (!panel.hidden) drawCategories();
    },
    setFallback(icon) {
      defaultIcon = valid(icon);
      paintTrigger();
      if (!panel.hidden) drawCategories();
    },
  };
}

export const iconKeyboardStyles = `
  .bayit-icon-keyboard { display: grid; gap: 8px; min-inline-size: 0; inline-size: 100%; }
  .bayit-icon-keyboard button {
    box-sizing: border-box; font: inherit; color: inherit;
    border: 1px solid color-mix(in srgb, currentColor 20%, transparent);
    background: transparent; border-radius: 10px; cursor: pointer; min-block-size: 44px; touch-action: manipulation;
  }
  .bayit-icon-keyboard button[aria-pressed=true] {
    border-color: currentColor;
    background: color-mix(in srgb, currentColor 13%, transparent);
  }
  .bayit-icon-keyboard button:focus-visible { outline: 2px solid currentColor; outline-offset: -3px; }
  .bayit-icon-keyboard ha-icon { --mdc-icon-size: 21px; inline-size: 21px; block-size: 21px; flex: none; }
  .bayit-icon-trigger {
    display: grid; inline-size: 100%; grid-template-columns: 28px minmax(0,1fr) 22px;
    gap: 8px; align-items: center; padding: 5px 8px; text-align: start;
  }
  .bayit-icon-trigger[aria-expanded=true] > ha-icon:last-child { transform: rotate(180deg); }
  .bayit-icon-preview, .bayit-icon-option, .bayit-icon-close { display: grid; place-items: center; }
  .bayit-icon-summary { display: grid; min-inline-size: 0; overflow-wrap: anywhere; }
  .bayit-icon-description { font-size: .84em; opacity: .78; }
  .bayit-icon-panel { display: grid; gap: 8px; padding: 8px; min-inline-size: 0; }
  .bayit-icon-panel[hidden] { display: none !important; }
  .bayit-icon-categories { display: flex; flex-wrap: wrap; gap: 5px; align-items: center; }
  .bayit-icon-keyboard .bayit-icon-category { padding: 3px 8px; font-size: .84em; min-block-size: 32px; }
  .bayit-icon-grid {
    display: grid; grid-template-columns: repeat(auto-fill, minmax(44px, 1fr)); gap: 5px;
    overflow-y: auto; overscroll-behavior: contain; scrollbar-width: thin;
    max-block-size: min(32dvh, 220px);
  }
  .bayit-icon-keyboard .bayit-icon-option { padding: 0; min-inline-size: 0; }
  .bayit-icon-footer { display: flex; gap: 6px; justify-content: end; }
  .bayit-icon-keyboard .bayit-icon-reset { margin-inline-end: auto; padding-inline: 8px; }
  .bayit-icon-keyboard .bayit-icon-close { flex: 0 0 44px; padding: 0; }
  @media (max-width: 440px) {
    .bayit-icon-keyboard, .bayit-icon-panel { gap: 5px; }
    .bayit-icon-panel { padding: 3px 0; }
    .bayit-icon-categories {
      flex-wrap: nowrap; gap: 4px; overflow-x: auto; overscroll-behavior-inline: contain;
      scrollbar-width: thin; scroll-snap-type: inline proximity;
    }
    .bayit-icon-keyboard .bayit-icon-category {
      flex: 0 0 auto; min-inline-size: 44px; min-block-size: 44px; scroll-snap-align: start;
    }
    .bayit-icon-grid { gap: 4px; max-block-size: min(30dvh, 220px); }
  }
`;