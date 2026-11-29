const SCROLL_TOP_TOLERANCE = 2;
const DIRECTION_SLOP = 8;
const CLOSE_DISTANCE = 90;
const FLICK_DISTANCE = 45;
const FLICK_SPEED = .32;
const BLOCKED_ORIGIN = 'input, select, textarea, [contenteditable], [role=slider], iframe, video, [data-weather-swipe], .home-reorder';

function findTouch(touches, id) {
  return Array.from(touches).find(touch => touch.identifier === id);
}

function atScrollTop(nodes) {
  // WebKit can report a negative offset while rubber-banding past the top.
  return nodes.every(node => (node.scrollTop ?? 0) <= SCROLL_TOP_TOLERANCE);
}

function ownsVerticalScroll(node, view) {
  if (!(node instanceof view.Element) || node.scrollHeight - node.clientHeight <= SCROLL_TOP_TOLERANCE) return false;
  const { overflowY } = view.getComputedStyle(node);
  return overflowY === 'auto' || overflowY === 'scroll';
}

export function createPopupSwipe({ dialog, body, header, enabled, onDismiss }) {
  const view = dialog.ownerDocument.defaultView;
  const reducedMotion = view.matchMedia('(prefers-reduced-motion: reduce)');
  let drag;
  let pull = 0;
  let settle;

  function clearPull() {
    dialog.style.removeProperty('--bayit-popup-pull');
    pull = 0;
  }

  function reset() {
    drag = undefined;
    settle?.cancel();
    settle = undefined;
    clearPull();
  }

  function springBack() {
    drag = undefined;
    if (pull && dialog.open && !reducedMotion.matches && typeof dialog.animate === 'function') {
      settle = dialog.animate([{ translate: '0 ' + pull + 'px' }, { translate: '0 0' }],
        { duration: 150, easing: 'ease-out' });
    }
    clearPull();
  }

  dialog.addEventListener('touchstart', event => {
    if (event.touches.length !== 1) return springBack();
    reset();
    if (!enabled()) return;
    const path = event.composedPath();
    const boundary = path.indexOf(body);
    if (boundary < 0 && !path.includes(header)) return;
    const ancestry = path.slice(0, path.indexOf(dialog));
    if (ancestry.some(node => node.matches?.(BLOCKED_ORIGIN))) return;
    const scrollArea = boundary < 0 ? [] : path.slice(0, boundary + 1);
    // A nested scrollable list owns its own gestures, even when its scroll offset is zero.
    if (!atScrollTop(scrollArea) || scrollArea.slice(0, -1).some(node => ownsVerticalScroll(node, view))) return;
    const { identifier, clientX, clientY } = event.touches[0];
    drag = { identifier, clientX, clientY, started: event.timeStamp, scrollArea, claimed: false };
  }, { passive: true });

  dialog.addEventListener('touchmove', event => {
    if (!drag) return;
    const touch = findTouch(event.touches, drag.identifier);
    if (!touch || event.touches.length !== 1 || !enabled()) return springBack();
    const dx = Math.abs(touch.clientX - drag.clientX);
    const dy = touch.clientY - drag.clientY;

    if (!drag.claimed) {
      if (Math.max(dx, Math.abs(dy)) < DIRECTION_SLOP) return;
      if (dy <= 0 || dy < dx * 1.25 || !atScrollTop(drag.scrollArea)) {
        drag = undefined;
        return;
      }
      drag.claimed = true;
    }

    if (event.cancelable) event.preventDefault();
    if (!reducedMotion.matches) {
      pull = Math.min(140, Math.max(0, dy - DIRECTION_SLOP) * .72);
      dialog.style.setProperty('--bayit-popup-pull', '0 ' + pull + 'px');
    }
  }, { passive: false });

  dialog.addEventListener('touchend', event => {
    if (!drag) return;
    const touch = findTouch(event.changedTouches, drag.identifier);
    if (!touch) return;
    const { claimed, clientX, clientY, started } = drag;
    if (!claimed || !enabled()) return springBack();
    // A drag begun on a button must not activate it when the finger lifts.
    if (event.cancelable) event.preventDefault();
    const dx = Math.abs(touch.clientX - clientX);
    const dy = touch.clientY - clientY;
    const speed = dy / Math.max(1, event.timeStamp - started);
    if (dy < dx * 1.25 || (dy < CLOSE_DISTANCE && (dy < FLICK_DISTANCE || speed < FLICK_SPEED))) return springBack();
    drag = undefined;
    onDismiss(pull);
  }, { passive: false });

  dialog.addEventListener('touchcancel', springBack, { passive: true });
  dialog.addEventListener('close', () => { if (!dialog.open) reset(); });
  return { reset };
}
