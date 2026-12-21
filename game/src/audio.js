// Kuil Nusantara — tiny WebAudio sound effects, synthesized live.
// No audio files, no network. The context is created on the first user
// gesture (browser autoplay rules) and reused afterwards.

let context = null;

function ensureContext() {
  if (context) {
    if (context.state === 'suspended') context.resume();
    return context;
  }
  const AudioCtor = window.AudioContext || window.webkitAudioContext;
  if (!AudioCtor) return null;
  context = new AudioCtor();
  return context;
}

// One soft tone with a quick attack and a natural decay.
function tone(ctx, { freq, at = 0, length = 0.18, type = 'sine', gain = 0.16, slideTo = null }) {
  const start = ctx.currentTime + at;
  const osc = ctx.createOscillator();
  const amp = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, start);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, start + length);
  amp.gain.setValueAtTime(0.0001, start);
  amp.gain.exponentialRampToValueAtTime(gain, start + 0.015);
  amp.gain.exponentialRampToValueAtTime(0.0001, start + length);
  osc.connect(amp).connect(ctx.destination);
  osc.start(start);
  osc.stop(start + length + 0.05);
}

// Low stone rumble for the bolt and the great door (filtered noise).
function rumble(ctx, { at = 0, length = 0.5, gain = 0.2 }) {
  const start = ctx.currentTime + at;
  const buffer = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * length), ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / data.length);
  const source = ctx.createBufferSource();
  source.buffer = buffer;
  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.setValueAtTime(220, start);
  filter.frequency.exponentialRampToValueAtTime(70, start + length);
  const amp = ctx.createGain();
  amp.gain.setValueAtTime(gain, start);
  amp.gain.exponentialRampToValueAtTime(0.0001, start + length);
  source.connect(filter).connect(amp).connect(ctx.destination);
  source.start(start);
}

const CUES = {
  click(ctx) {
    tone(ctx, { freq: 660, length: 0.07, type: 'triangle', gain: 0.1 });
  },
  sparkle(ctx) {
    [880, 1174, 1568].forEach((freq, i) =>
      tone(ctx, { freq, at: i * 0.07, length: 0.22, type: 'sine', gain: 0.12 }));
  },
  chime(ctx) {
    [523, 659, 784, 1046].forEach((freq, i) =>
      tone(ctx, { freq, at: i * 0.11, length: 0.5, type: 'sine', gain: 0.14 }));
  },
  clunk(ctx) {
    tone(ctx, { freq: 140, length: 0.3, type: 'square', gain: 0.08, slideTo: 70 });
    rumble(ctx, { length: 0.55, gain: 0.22 });
    tone(ctx, { freq: 392, at: 0.35, length: 0.3, type: 'triangle', gain: 0.1 });
  },
  fail(ctx) {
    tone(ctx, { freq: 220, length: 0.16, type: 'triangle', gain: 0.1, slideTo: 185 });
    tone(ctx, { freq: 185, at: 0.14, length: 0.2, type: 'triangle', gain: 0.1, slideTo: 155 });
  },
  door(ctx) {
    rumble(ctx, { length: 1.1, gain: 0.26 });
    [523, 659, 784, 1046, 1318].forEach((freq, i) =>
      tone(ctx, { freq, at: 0.35 + i * 0.13, length: 0.7, type: 'sine', gain: 0.13 }));
  },
};

export function playCue(name) {
  if (!name || !CUES[name]) return;
  try {
    const ctx = ensureContext();
    if (ctx) CUES[name](ctx);
  } catch {
    // Sound is decoration; never let it break the game.
  }
}
