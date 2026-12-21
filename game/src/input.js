// Kuil Nusantara — mouse, touch and keyboard input.
// Hotspot rectangles live in config.js; this file maps them to the
// puzzle actions in state.js and plays the returned sound cue.

import { BUTTONS, HOTSPOTS } from './config.js';
import {
  askStatue, closeOverlay, collectKey, giveHint, openPot, openRelief,
  pullLever, restart, rotateDial, touchAltar, touchTorch, useKeyhole,
} from './state.js';

function inside(rect, x, y) {
  return x >= rect.x && x <= rect.x + rect.w && y >= rect.y && y <= rect.y + rect.h;
}

// Tooltip text adapts to progress so it never promises what is already done.
function labelFor(state, spot) {
  if (spot.id === 'altarKey' && state.inventory.key) return 'Offering altar';
  if (spot.id === 'potRight' && state.inventory.coin) return 'Empty clay pot';
  if ((spot.id === 'torchLeft' || spot.id === 'torchRight') && state.inventory.gem) {
    return 'Cheerful torch flame';
  }
  if ((spot.id === 'torchLeft' || spot.id === 'torchRight') && state.gemRevealed) {
    return 'Take the Jade Gem';
  }
  if (spot.id === 'lever' && state.leverPulled) return 'Lever — bolt is open';
  if (spot.id.startsWith('dial') && state.dialSolved) return 'Glyph dial — sealed in gold';
  return spot.label;
}

export function attachInput(canvas, state, playCue) {
  const hover = {
    spotId: null, button: null, label: null,
    mouseX: 0, mouseY: 0, overlayOpen: false,
  };

  function toStage(event) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / rect.width) * canvas.width,
      y: ((event.clientY - rect.top) / rect.height) * canvas.height,
    };
  }

  function markStarted() {
    if (!state.frozen && state.startedAt === null) {
      state.startedAt = performance.now();
    }
  }

  function act(cue) {
    markStarted();
    if (cue) playCue(cue);
  }

  function runHotspot(id) {
    const now = state.frozen ? state.frozenNow : performance.now();
    if (id === 'altarKey') return state.inventory.key ? touchAltar(state) : collectKey(state, now);
    if (id === 'altar') return touchAltar(state);
    if (id === 'relief') return openRelief(state);
    if (id === 'dial0') return rotateDial(state, 0, now);
    if (id === 'dial1') return rotateDial(state, 1, now);
    if (id === 'dial2') return rotateDial(state, 2, now);
    if (id === 'lever') return pullLever(state, now);
    if (id === 'keyhole') return useKeyhole(state, now);
    if (id === 'potRight') return openPot(state, now);
    if (id === 'torchLeft' || id === 'torchRight') return touchTorch(state, now);
    if (id === 'statueLeft' || id === 'statueRight') return askStatue(state);
    return null;
  }

  function refreshHover(x, y) {
    hover.mouseX = x;
    hover.mouseY = y;
    hover.overlayOpen = state.overlay !== null;
    hover.button = null;
    hover.spotId = null;
    hover.label = null;
    if (state.overlay === 'won' || state.won) {
      if (inside(BUTTONS.playAgain, x, y)) hover.button = 'playAgain';
    } else if (state.overlay === null) {
      if (inside(BUTTONS.hint, x, y)) hover.button = 'hint';
      else if (inside(BUTTONS.restart, x, y)) hover.button = 'restart';
      else {
        const spot = HOTSPOTS.find((h) => inside(h, x, y));
        if (spot) {
          hover.spotId = spot.id;
          hover.label = labelFor(state, spot);
        }
      }
    }
    canvas.style.cursor = hover.button || hover.spotId || state.overlay === 'relief'
      ? 'pointer' : 'default';
  }

  canvas.addEventListener('pointermove', (event) => {
    const { x, y } = toStage(event);
    refreshHover(x, y);
  });
  canvas.addEventListener('pointerleave', () => {
    hover.spotId = null;
    hover.button = null;
    hover.label = null;
  });

  canvas.addEventListener('pointerdown', (event) => {
    const { x, y } = toStage(event);
    if (state.overlay === 'relief') {
      act(closeOverlay(state));
    } else if (state.won || state.overlay === 'won') {
      if (inside(BUTTONS.playAgain, x, y)) {
        playCue(restart(state));
      }
    } else if (inside(BUTTONS.hint, x, y)) {
      act(giveHint(state));
    } else if (inside(BUTTONS.restart, x, y)) {
      playCue(restart(state));
    } else {
      const spot = HOTSPOTS.find((h) => inside(h, x, y));
      if (spot) act(runHotspot(spot.id));
    }
    refreshHover(x, y);
  });

  window.addEventListener('keydown', (event) => {
    if (event.repeat) return;
    const key = event.key.toLowerCase();
    if (state.overlay === 'relief') {
      if (key === 'escape' || key === 'enter' || key === ' ') act(closeOverlay(state));
      return;
    }
    if (state.won) {
      if (key === 'r' || key === 'enter') playCue(restart(state));
      return;
    }
    if (key === '1') act(runHotspot('dial0'));
    else if (key === '2') act(runHotspot('dial1'));
    else if (key === '3') act(runHotspot('dial2'));
    else if (key === 'l') act(runHotspot('lever'));
    else if (key === 'k') act(runHotspot('keyhole'));
    else if (key === 'h') act(giveHint(state));
    else if (key === 'r') playCue(restart(state));
    else if (key === 'escape') act(closeOverlay(state));
  });

  return hover;
}
