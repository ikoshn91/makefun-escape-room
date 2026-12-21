// Kuil Nusantara — game state and the five-step escape chain.
// Pure logic (no canvas, no DOM): every action returns a sound cue name so
// input.js can play it, and writes player feedback into state.message,
// which the objective bar always shows.
//
// The chain: 1 take the Golden Key, 2 read the relief clue (SUN-MOON-STAR),
// 3 set the three glyph dials, 4 pull the lever to slide the bolt,
// 5 turn the key in the keyhole and walk out into the sunlight.

import { DIAL_SOLUTION, STATUE_WISDOM, SYMBOLS } from './config.js';

export function createState() {
  return {
    startedAt: null, // ms timestamp of first interaction; timer runs from there
    elapsedSeconds: 0,
    moves: 0,
    message: 'You wake in a sunlit temple. Find a way out — start by exploring!',
    inventory: { key: false, coin: false, gem: false },
    reliefSeen: false,
    overlay: null, // null | 'relief' | 'won'
    dials: ['wave', 'leaf', 'leaf'],
    dialSolved: false,
    leverPulled: false,
    leverShakeUntil: 0,
    boltProgress: 0, // 0 shut .. 1 fully slid open (animated in main.js)
    doorProgress: 0, // 0 shut .. 1 fully open
    keyTurned: false,
    won: false,
    potOpened: false,
    torchStirred: false,
    gemRevealed: false,
    statueIndex: 0,
    hintsUsed: 0,
    sparkles: [], // {x, y, born, hue} short-lived celebration particles
    frozen: false, // screenshot presets freeze time and animation
    frozenNow: 0,
  };
}

function say(state, message) {
  state.message = message;
}

function burst(state, x, y, now, count = 14) {
  for (let i = 0; i < count; i++) {
    const angle = (i / count) * Math.PI * 2;
    state.sparkles.push({
      x, y,
      vx: Math.cos(angle) * (28 + (i % 5) * 14),
      vy: Math.sin(angle) * (28 + (i % 3) * 16) - 26,
      born: now,
      size: 3 + (i % 4),
    });
  }
  if (state.sparkles.length > 220) state.sparkles.splice(0, state.sparkles.length - 220);
}

// Step 1 — take the Golden Key from the red altar cloth.
export function collectKey(state, now) {
  if (state.inventory.key) {
    say(state, 'The altar cloth is empty now — the Golden Key is in your bag.');
    return 'click';
  }
  state.inventory.key = true;
  state.moves += 1;
  burst(state, 190, 452, now, 18);
  say(state, 'You take the Golden Key! Now study the carved relief on the left wall.');
  return 'sparkle';
}

// Step 2 — open the relief close-up that hides the dial order in plain sight.
export function openRelief(state) {
  state.overlay = 'relief';
  if (!state.reliefSeen) {
    state.reliefSeen = true;
    state.moves += 1;
  }
  say(state, 'The relief shows three sky glyphs in order. Click anywhere to step back.');
  return 'click';
}

export function closeOverlay(state) {
  if (state.overlay === 'relief') {
    state.overlay = null;
    say(state, state.dialSolved
      ? 'The glyphs already glow. The bronze lever on the right is ready.'
      : 'SUN — MOON — STAR. Turn the three dials above the sun medallion.');
    return 'click';
  }
  return null;
}

// Step 3 — rotate one glyph dial; the right order lights all three gold.
export function rotateDial(state, index, now) {
  if (state.dialSolved) {
    say(state, 'The dials are sealed in gold light. Lock 1 is open — pull the lever!');
    return 'click';
  }
  const next = SYMBOLS[(SYMBOLS.indexOf(state.dials[index]) + 1) % SYMBOLS.length];
  state.dials[index] = next;
  state.moves += 1;
  const correctSoFar = state.dials.filter((s, i) => s === DIAL_SOLUTION[i]).length;
  if (state.dials.every((s, i) => s === DIAL_SOLUTION[i])) {
    state.dialSolved = true;
    burst(state, 640, 158, now, 30);
    say(state, 'SUN — MOON — STAR! The dials blaze gold. Lock 1 open — now pull the lever!');
    return 'chime';
  }
  say(state, correctSoFar === 2
    ? 'Two glyphs hum with light… one more dial to set right.'
    : `Dial ${index + 1} clicks to ${next.toUpperCase()}. The relief knows the order.`);
  return 'click';
}

// Step 4 — the lever only moves once the dials are right; it slides the bolt.
export function pullLever(state, now) {
  if (state.leverPulled) {
    say(state, 'The lever is down and the great bolt has slid aside. Lock 2 is open.');
    return 'click';
  }
  if (!state.dialSolved) {
    state.leverShakeUntil = now + 450;
    say(state, 'The lever will not budge. Something above the door must glow first…');
    return 'fail';
  }
  state.leverPulled = true;
  state.moves += 1;
  burst(state, 1062, 470, now, 16);
  say(state, state.inventory.key
    ? 'CLANG! The bolt slides aside — Lock 2 open. Turn the Golden Key in the keyhole!'
    : 'CLANG! The bolt slides aside — Lock 2 open. You still need a key…');
  return 'clunk';
}

// Step 5 — key + open bolt = escape. Anything less gets a clear reason.
export function useKeyhole(state, now) {
  if (state.won) return null;
  if (!state.inventory.key) {
    say(state, 'A golden keyhole, but your hands are empty. Look around the altar.');
    return 'fail';
  }
  if (!state.leverPulled) {
    say(state, 'The key turns a little, then stops — a heavy bolt still bars the door.');
    return 'fail';
  }
  state.keyTurned = true;
  state.won = true;
  state.moves += 1;
  burst(state, 640, 420, now, 42);
  say(state, 'The Golden Key turns… sunlight pours in. YOU ESCAPED!');
  return 'door';
}

// Bonus — the right clay pot hides a Sun Coin.
export function openPot(state, now) {
  if (state.inventory.coin) {
    say(state, 'The clay pot is empty now — the Sun Coin shines in your bag.');
    return 'click';
  }
  state.potOpened = true;
  state.inventory.coin = true;
  state.moves += 1;
  burst(state, 1158, 520, now, 16);
  say(state, 'Inside the clay pot: a shining Sun Coin! A lucky treasure.');
  return 'sparkle';
}

// Bonus — stirring a torch flares the flame and reveals a Jade Gem.
export function touchTorch(state, now) {
  if (state.inventory.gem) {
    say(state, 'The torch crackles cheerfully. The Jade Gem is already yours.');
    return 'click';
  }
  if (!state.gemRevealed) {
    state.torchStirred = true;
    state.gemRevealed = true;
    state.moves += 1;
    burst(state, 448, 300, now, 14);
    say(state, 'The flame flares — a Jade Gem glints in the niche! Click the torch again.');
    return 'sparkle';
  }
  state.inventory.gem = true;
  state.moves += 1;
  burst(state, 448, 356, now, 18);
  say(state, 'You pocket the cool Jade Gem. The guardians approve.');
  return 'sparkle';
}

// Bonus — guardians give rotating wisdom.
export function askStatue(state) {
  say(state, STATUE_WISDOM[state.statueIndex % STATUE_WISDOM.length]);
  state.statueIndex += 1;
  return 'click';
}

export function touchAltar(state) {
  say(state, state.inventory.key
    ? 'Marigolds and incense on red cloth — a kind offering place.'
    : 'On the red cloth lies something golden and key-shaped…');
  return 'click';
}

// Staged hint: always points at the next unfinished step of the chain.
export function giveHint(state) {
  state.hintsUsed += 1;
  if (state.won) say(state, 'You are already free. Play again to beat your time!');
  else if (!state.inventory.key) say(state, 'Hint: something golden glints on the altar, lower left.');
  else if (!state.reliefSeen) say(state, 'Hint: read the carved relief on the left wall — it lists three glyphs.');
  else if (!state.dialSolved) say(state, 'Hint: set the dials to SUN — MOON — STAR (keys 1, 2, 3 also turn them).');
  else if (!state.leverPulled) say(state, 'Hint: the glyphs glow, so the bronze lever on the right will move now.');
  else say(state, 'Hint: click the golden keyhole in the door (or press K).');
  return 'click';
}

export function restart(state) {
  const fresh = createState();
  Object.assign(state, fresh);
  say(state, 'A new morning in the temple. Find a way out — start by exploring!');
  return 'click';
}

export function lockStatus(state) {
  return [state.dialSolved, state.leverPulled, state.keyTurned];
}

export function treasureCount(state) {
  return (state.inventory.coin ? 1 : 0) + (state.inventory.gem ? 1 : 0);
}

export function formatTime(totalSeconds) {
  const s = Math.max(0, Math.floor(totalSeconds));
  return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
}

// Deterministic screenshot presets (?shot=cover|clue|dial|open).
// Time and animation are frozen so every render is identical.
export function applyShotPreset(state, shot) {
  state.frozen = true;
  state.frozenNow = 4200;
  state.elapsedSeconds = 84; // 01:24 on the timer
  state.startedAt = 0;
  if (shot === 'cover') {
    state.inventory.key = true;
    state.inventory.coin = true;
    state.potOpened = true;
    state.reliefSeen = true;
    state.dials = ['sun', 'moon', 'leaf'];
    state.moves = 7;
    say(state, 'Two glyphs glow gold… set the third dial to open Lock 1!');
  } else if (shot === 'clue') {
    state.inventory.key = true;
    state.reliefSeen = true;
    state.overlay = 'relief';
    state.dials = ['wave', 'leaf', 'leaf'];
    state.moves = 3;
    say(state, 'The relief shows three sky glyphs in order. Click anywhere to step back.');
  } else if (shot === 'dial') {
    state.inventory.key = true;
    state.inventory.coin = true;
    state.inventory.gem = true;
    state.potOpened = true;
    state.torchStirred = true;
    state.gemRevealed = true;
    state.reliefSeen = true;
    state.dials = [...DIAL_SOLUTION];
    state.dialSolved = true;
    state.moves = 11;
    say(state, 'SUN — MOON — STAR! Lock 1 open — now pull the bronze lever!');
  } else if (shot === 'open') {
    state.inventory.key = true;
    state.inventory.coin = true;
    state.inventory.gem = true;
    state.potOpened = true;
    state.torchStirred = true;
    state.gemRevealed = true;
    state.reliefSeen = true;
    state.dials = [...DIAL_SOLUTION];
    state.dialSolved = true;
    state.leverPulled = true;
    state.boltProgress = 1;
    state.keyTurned = true;
    state.won = true;
    state.doorProgress = 1;
    state.overlay = 'won';
    state.moves = 14;
    say(state, 'The Golden Key turns… sunlight pours in. YOU ESCAPED!');
  }
  return state;
}
