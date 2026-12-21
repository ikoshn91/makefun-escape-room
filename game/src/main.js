// Kuil Nusantara — entry point: canvas setup, animation loop, timer,
// and the deterministic screenshot presets (?shot=cover|clue|dial|open).

import { playCue } from './audio.js';
import { drawHud } from './draw-hud.js';
import { drawRoom } from './draw-room.js';
import { attachInput } from './input.js';
import { applyShotPreset, createState } from './state.js';

const canvas = document.getElementById('stage');
const ctx = canvas.getContext('2d');

const state = createState();
const shot = new URLSearchParams(window.location.search).get('shot');
if (shot) applyShotPreset(state, shot);

const hover = attachInput(canvas, state, playCue);

// Ease a progress value toward its target at a fixed rate.
function approach(value, target, step) {
  if (value < target) return Math.min(target, value + step);
  if (value > target) return Math.max(target, value - step);
  return value;
}

let lastFrame = performance.now();
let winShownAt = null;

function frame(now) {
  const dt = Math.min(100, now - lastFrame);
  lastFrame = now;

  if (!state.frozen) {
    if (state.startedAt !== null && !state.won) {
      state.elapsedSeconds = (now - state.startedAt) / 1000;
    }
    // the bolt slides, then the great door leaves part into the sunlight
    state.boltProgress = approach(state.boltProgress, state.leverPulled ? 1 : 0, dt / 750);
    state.doorProgress = approach(state.doorProgress, state.won ? 1 : 0, dt / 1500);
    if (state.won && state.doorProgress > 0.85 && winShownAt === null) {
      winShownAt = now;
      state.overlay = 'won';
    }
    if (!state.won) winShownAt = null;
  }

  const drawNow = state.frozen ? state.frozenNow : now;
  drawRoom(ctx, state, drawNow, state.overlay ? null : hover.spotId);
  drawHud(ctx, state, hover);
  requestAnimationFrame(frame);
}

requestAnimationFrame(frame);

// Exposed for automated smoke tests of the puzzle chain.
window.__kuilState = state;
