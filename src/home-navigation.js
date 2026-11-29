import { finderTitle } from './device-finder.js';
import { bundledHomeIcon } from './home-icon-paths.js';

const strings = {
  en: {
    screens: 'Screens', moreScreens: 'More screens', favorites: 'Favorites', allFavorites: 'All favorites', favorite: 'Favorite',
    pin: 'Add to favorites', unpin: 'Remove from favorites', unavailable: 'Unavailable',
  },
  he: {
    screens: 'מסכים', moreScreens: 'מסכים נוספים', favorites: 'מועדפים', allFavorites: 'כל המועדפים', favorite: 'מועדף',
    pin: 'הוספה למועדפים', unpin: 'הסרה מהמועדפים', unavailable: 'לא זמין',
  },
};
const forLocale = locale => strings[/^he(?:-|$)/i.test(locale) ? 'he' : 'en'];
const switcherFavoriteLimit = 6;
export const homeNavigationTitle = locale => forLocale(locale).screens;

export const navigationStyles = `
  :is(.home-navigation,.room-favorites) { display: grid; gap: 10px; min-inline-size: 0; }
  .room-favorites { gap: 6px; margin-block-end: 4px; }
  :is(.home-navigation,.room-favorites) h3 {
    margin: 0 0 5px; padding-inline: 3px; font-size: 12px; font-weight: 720; color: var(--secondary, currentColor);
  }
  .navigation-tiles {
    display: grid; grid-template-columns: repeat(2,minmax(0,1fr)); gap: 6px;
    list-style: none; margin: 0; padding: 0;
  }
  .navigation-tiles > li { display: grid; min-inline-size: 0; }
  .navigation-tiles > li:only-child { grid-column: 1 / -1; }
  button.navigation-tile {
    display: flex; align-items: center; gap: 8px; min-inline-size: 0; min-block-size: 44px;
    padding: 5px 9px; border: 1px solid var(--soft-line, currentColor); border-radius: 13px;
    background: transparent; text-align: start;
  }
  .home-navigation > .navigation-search { min-block-size: 48px; }
  .navigation-copy { display: grid; gap: 1px; min-inline-size: 0; }
  .navigation-copy > span { min-inline-size: 0; overflow-wrap: anywhere; }
  .navigation-secondary { font-size: .83em; color: var(--secondary, currentColor); }
  .navigation-tile .navigation-chevron { margin-inline-start: auto; }
  .home-navigation[dir=rtl] .navigation-chevron { transform: scaleX(-1); }
  .home-navigation .navigation-more { justify-self: start; margin-block-start: 6px; border-color: transparent; }
  button.navigation-favorite-pin {
    display: grid; place-items: center; border: 1px solid var(--soft-line, currentColor); border-radius: 50%;
    inline-size: 44px; block-size: 44px; padding: 0; background: transparent;
  }
  .navigation-favorite-pin[aria-pressed=true] { color: var(--warm, currentColor); }
  :is(.navigation-tile,.navigation-favorite-pin):focus-visible { outline-offset: -2px; }
  @media (hover:hover) {
    :is(button.navigation-tile,button.navigation-favorite-pin):hover { background: var(--control, transparent); }
  }
  @media (forced-colors:active) {
    .navigation-favorite-pin[aria-pressed=true] { color: Highlight; outline: 1px solid Highlight; outline-offset: -2px; }
  }
`;

function icon(document, glyph) {
  const element = document.createElement('ha-icon');
  element.setAttribute('icon', glyph);
  element.setAttribute('aria-hidden', 'true');
  return element;
}

function navigationTile(document, { name, icon: glyph, detail, action, dialog = true, renderIcon }) {
  const control = document.createElement('button');
  control.type = 'button';
  control.className = 'navigation-tile';
  if (dialog) control.setAttribute('aria-haspopup', 'dialog');
  const copy = document.createElement('span');
  copy.className = 'navigation-copy';
  const label = document.createElement('span');
  label.dir = 'auto';
  label.textContent = name;
  copy.append(label);
  if (detail) {
    const secondary = document.createElement('span');
    secondary.className = 'navigation-secondary';
    secondary.dir = 'auto';
    secondary.textContent = detail;
    copy.append(secondary);
  }
  control.append(renderIcon(glyph || 'mdi:apps'), copy);
  control.addEventListener('click', event => action(control, event));
  return control;
}

function tileSection(document, className, title, controls) {
  const section = document.createElement('section');
  section.className = className;
  if (title) {
    const heading = document.createElement('h3');
    heading.textContent = title;
    section.append(heading);
  }
  const list = document.createElement('ul');
  list.className = 'navigation-tiles';
  list.setAttribute('role', 'list');
  for (const control of controls) {
    const item = document.createElement('li');
    item.append(control);
    list.append(item);
  }
  section.append(list);
  return section;
}

function favoriteTile(document, words, entry, onFavorite, showRoom, renderIcon) {
  const detail = [showRoom && entry.roomName, entry.available === false && words.unavailable].filter(Boolean).join(' · ');
  const glyph = entry.icon || (entry.type === 'room' ? 'mdi:door-open' : 'mdi:information-outline');
  const control = navigationTile(document, { name: entry.name, icon:glyph, detail, renderIcon,
    action: (source, event) => onFavorite(entry, source, event) });
  control.dataset.favoriteRoute = entry.key;
  return control;
}

export function createHomeNavigation({ ownerDocument, locale, screens, favorites, onScreen, onFavorite, onFinder,
  renderIcon = glyph => icon(ownerDocument, glyph) }) {
  const words = forLocale(locale);
  const root = ownerDocument.createElement('nav');
  root.className = 'home-navigation';
  root.setAttribute('aria-label', words.screens);
  root.dir = words === strings.he ? 'rtl' : 'ltr';
  const search = navigationTile(ownerDocument, { name:finderTitle(locale), icon:'mdi:magnify', renderIcon,
    action: (source, event) => onFinder(source, event, 'all') });
  search.classList.add('navigation-search');
  const chevron = renderIcon('mdi:chevron-right');
  chevron.classList.add('navigation-chevron');
  search.append(chevron);
  root.append(search);

  if (favorites.length) {
    const controls = favorites.slice(0, switcherFavoriteLimit)
      .map(entry => favoriteTile(ownerDocument, words, entry, onFavorite, true, renderIcon));
    const section = tileSection(ownerDocument, 'navigation-favorites', words.favorites, controls);
    if (favorites.length > switcherFavoriteLimit) {
      const more = navigationTile(ownerDocument, { name:words.allFavorites, icon:'mdi:star-outline', renderIcon,
        action: (source, event) => onFinder(source, event, 'favorites') });
      more.classList.add('navigation-more');
      section.append(more);
    }
    root.append(section);
  }
  if (screens.length) {
    const controls = screens.map(item => navigationTile(ownerDocument, { name:item.name ?? item.label, renderIcon,
      icon:item.icon, dialog:item.kind !== 'link', action: (source, event) => onScreen(item, source, event) }));
    root.append(tileSection(ownerDocument, 'navigation-screens', favorites.length ? words.moreScreens : '', controls));
  }
  return root;
}

export function createRoomFavorites({ ownerDocument, locale, favorites, onFavorite,
  renderIcon = glyph => icon(ownerDocument, glyph) }) {
  if (!favorites.length) return null;
  const words = forLocale(locale);
  return tileSection(ownerDocument, 'room-favorites', words.favorites,
    favorites.map(entry => favoriteTile(ownerDocument, words, entry, onFavorite, false, renderIcon)));
}

export function createFavoriteButton({ ownerDocument, locale, name, pressed, onToggle }) {
  const words = forLocale(locale);
  const control = ownerDocument.createElement('button');
  control.type = 'button';
  control.className = 'navigation-favorite-pin';
  control.setAttribute('aria-label', words.favorite + ' · ' + name);
  const glyph = icon(ownerDocument, 'mdi:star-outline');
  control.append(glyph);
  const paint = selected => {
    control.setAttribute('aria-pressed', String(selected));
    control.title = selected ? words.unpin : words.pin;
    const symbol = selected ? 'mdi:star' : 'mdi:star-outline';
    glyph.setAttribute('icon', symbol);
    glyph.icon = bundledHomeIcon(symbol, ownerDocument.defaultView);
  };
  paint(pressed === true);
  control.addEventListener('click', event => {
    event.stopPropagation();
    const selected = onToggle(control, event);
    if (typeof selected === 'boolean') paint(selected);
  });
  return control;
}
