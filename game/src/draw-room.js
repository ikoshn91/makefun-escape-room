// Kuil Nusantara — drawing the bright, sunlit temple chamber.
// One frontal iconic room: giant double stone door, golden sun medallion,
// three glyph dials, twin guardian statues, altar, lever, torches and
// tropical plants. Rich flat 2D detail so a single screenshot tells the
// whole story, even as a small thumbnail.

import { COLORS, FONT_UI, HOTSPOTS, ROOM } from './config.js';

// Deterministic pseudo-random for stone texture: same speckles every frame.
function seededRand(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export function roundRect(ctx, x, y, w, h, r) {
  const rad = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.lineTo(x + w - rad, y);
  ctx.arcTo(x + w, y, x + w, y + rad, rad);
  ctx.lineTo(x + w, y + h - rad);
  ctx.arcTo(x + w, y + h, x + w - rad, y + h, rad);
  ctx.lineTo(x + rad, y + h);
  ctx.arcTo(x, y + h, x, y + h - rad, rad);
  ctx.lineTo(x, y + rad);
  ctx.arcTo(x, y, x + rad, y, rad);
  ctx.closePath();
}

function circle(ctx, x, y, r, fill) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fillStyle = fill;
  ctx.fill();
}

function ring(ctx, x, y, r, width, stroke) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.lineWidth = width;
  ctx.strokeStyle = stroke;
  ctx.stroke();
}

function poly(ctx, points, fill) {
  ctx.beginPath();
  ctx.moveTo(points[0][0], points[0][1]);
  for (let i = 1; i < points.length; i++) ctx.lineTo(points[i][0], points[i][1]);
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
}

function line(ctx, x1, y1, x2, y2, width, stroke) {
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.lineWidth = width;
  ctx.lineCap = 'round';
  ctx.strokeStyle = stroke;
  ctx.stroke();
}

// --- glyph symbols (shared with the HUD overlay) ---------------------------

export function drawSymbol(ctx, symbol, x, y, r, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = color;
  ctx.strokeStyle = color;
  if (symbol === 'sun') {
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      line(ctx, Math.cos(a) * r * 0.62, Math.sin(a) * r * 0.62,
        Math.cos(a) * r * 1.05, Math.sin(a) * r * 1.05, r * 0.22, color);
    }
    circle(ctx, 0, 0, r * 0.58, color);
    circle(ctx, -r * 0.18, -r * 0.1, r * 0.1, COLORS.cream);
    circle(ctx, r * 0.18, -r * 0.1, r * 0.1, COLORS.cream);
  } else if (symbol === 'moon') {
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.85, Math.PI * 0.35, Math.PI * 1.65);
    ctx.arc(r * 0.45, 0, r * 0.68, Math.PI * 1.5, Math.PI * 0.5, true);
    ctx.closePath();
    ctx.fill();
    drawSymbolStar(ctx, r * 0.55, -r * 0.55, r * 0.3, color);
  } else if (symbol === 'star') {
    drawSymbolStar(ctx, 0, 0, r, color);
  } else if (symbol === 'leaf') {
    ctx.beginPath();
    ctx.moveTo(0, -r);
    ctx.quadraticCurveTo(r * 0.95, -r * 0.25, 0, r);
    ctx.quadraticCurveTo(-r * 0.95, -r * 0.25, 0, -r);
    ctx.fill();
    line(ctx, 0, -r * 0.8, 0, r * 0.95, r * 0.14, COLORS.cream);
  } else if (symbol === 'wave') {
    ctx.lineWidth = r * 0.26;
    ctx.lineCap = 'round';
    for (const dy of [-r * 0.45, r * 0.15]) {
      ctx.beginPath();
      ctx.moveTo(-r, dy);
      ctx.quadraticCurveTo(-r * 0.5, dy - r * 0.55, 0, dy);
      ctx.quadraticCurveTo(r * 0.5, dy + r * 0.55, r, dy);
      ctx.stroke();
    }
  }
  ctx.restore();
}

function drawSymbolStar(ctx, x, y, r, color) {
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const rad = i % 2 === 0 ? r : r * 0.45;
    const a = -Math.PI / 2 + (i / 10) * Math.PI * 2;
    const px = x + Math.cos(a) * rad;
    const py = y + Math.sin(a) * rad;
    if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();
}

export const SYMBOL_COLORS = {
  sun: '#f59e00', moon: '#2b6cb0', star: '#d63a2a', leaf: '#1e9e4a', wave: '#0e7c86',
};

// --- inventory item icons (shared with the HUD) ----------------------------

export function drawKeyIcon(ctx, x, y, scale, angle = -0.5) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.scale(scale, scale);
  ring(ctx, -26, 0, 15, 9, COLORS.goldDeep);
  ring(ctx, -26, 0, 15, 4, COLORS.goldLight);
  line(ctx, -12, 0, 38, 0, 10, COLORS.goldDeep);
  line(ctx, -12, -2, 38, -2, 4, COLORS.goldLight);
  line(ctx, 26, 2, 26, 16, 8, COLORS.goldDeep);
  line(ctx, 38, 2, 38, 20, 8, COLORS.goldDeep);
  circle(ctx, -26, 0, 4, COLORS.red);
  ctx.restore();
}

export function drawCoinIcon(ctx, x, y, r) {
  circle(ctx, x, y, r, COLORS.goldDeep);
  circle(ctx, x, y, r * 0.84, COLORS.gold);
  ring(ctx, x, y, r * 0.66, 2.5, COLORS.goldDeep);
  drawSymbol(ctx, 'sun', x, y, r * 0.42, COLORS.goldDeep);
}

export function drawGemIcon(ctx, x, y, r) {
  poly(ctx, [[x, y - r], [x + r * 0.8, y - r * 0.25], [x, y + r], [x - r * 0.8, y - r * 0.25]], COLORS.jade);
  poly(ctx, [[x, y - r], [x + r * 0.8, y - r * 0.25], [x, y - r * 0.25]], '#5fe8bb');
  poly(ctx, [[x, y - r], [x, y + r], [x - r * 0.8, y - r * 0.25]], '#0da06e');
  line(ctx, x - r * 0.8, y - r * 0.25, x + r * 0.8, y - r * 0.25, 2.5, '#eafff5');
}

// --- scenery pieces --------------------------------------------------------

function drawSkyAndRoof(ctx) {
  const grad = ctx.createLinearGradient(0, ROOM.top, 0, 196);
  grad.addColorStop(0, COLORS.skyTop);
  grad.addColorStop(1, COLORS.skyLow);
  ctx.fillStyle = grad;
  ctx.fillRect(0, ROOM.top, 1280, 92);
  // sun + clouds peeking over the roofline
  circle(ctx, 1128, 128, 30, COLORS.goldLight);
  circle(ctx, 1128, 128, 22, '#fff3b0');
  ctx.fillStyle = 'rgba(255,255,255,0.92)';
  for (const [cx, cy, s] of [[180, 128, 1], [330, 118, 0.7], [950, 120, 0.8]]) {
    ctx.beginPath();
    ctx.ellipse(cx, cy, 52 * s, 15 * s, 0, 0, Math.PI * 2);
    ctx.ellipse(cx + 34 * s, cy + 4 * s, 36 * s, 12 * s, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  // terracotta roof slopes left and right of the open sky gap
  for (const side of [0, 1]) {
    const x0 = side === 0 ? 0 : 880;
    ctx.fillStyle = '#b5542c';
    ctx.fillRect(x0, 140, 400, 56);
    ctx.save();
    ctx.beginPath();
    ctx.rect(x0, 138, 400, 60);
    ctx.clip();
    ctx.strokeStyle = 'rgba(122,52,24,0.55)';
    ctx.lineWidth = 3;
    for (let row = 0; row < 4; row++) {
      ctx.beginPath();
      ctx.moveTo(x0, 150 + row * 14);
      ctx.lineTo(x0 + 400, 150 + row * 14);
      ctx.stroke();
      for (let col = 0; col < 14; col++) {
        const tx = x0 + col * 30 + (row % 2) * 15;
        ctx.beginPath();
        ctx.arc(tx, 150 + row * 14, 15, 0, Math.PI);
        ctx.stroke();
      }
    }
    ctx.restore();
  }
  // wooden beams under the roof
  ctx.fillStyle = '#7a4a22';
  ctx.fillRect(0, 188, 470, 12);
  ctx.fillRect(810, 188, 470, 12);
  ctx.fillStyle = '#96602e';
  ctx.fillRect(0, 188, 470, 4);
  ctx.fillRect(810, 188, 470, 4);
}

function drawWall(ctx) {
  const grad = ctx.createLinearGradient(0, 196, 0, ROOM.floorTop);
  grad.addColorStop(0, COLORS.wallLight);
  grad.addColorStop(1, COLORS.wall);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 196, 1280, ROOM.floorTop - 196);
  // sandstone brick courses
  ctx.strokeStyle = 'rgba(160,108,48,0.35)';
  ctx.lineWidth = 2;
  for (let row = 0; row < 10; row++) {
    const y = 214 + row * 38;
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(1280, y); ctx.stroke();
    for (let col = 0; col < 13; col++) {
      const x = col * 104 + (row % 2) * 52;
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y + 38); ctx.stroke();
    }
  }
  // stone speckle texture
  const rand = seededRand(20261221);
  for (let i = 0; i < 420; i++) {
    const x = rand() * 1280;
    const y = 200 + rand() * 362;
    ctx.fillStyle = rand() > 0.5 ? 'rgba(255,240,200,0.35)' : 'rgba(150,98,40,0.22)';
    ctx.fillRect(x, y, 3 + rand() * 5, 2 + rand() * 3);
  }
  // side pillars with carved bands
  for (const px of [0, 1212]) {
    ctx.fillStyle = COLORS.stone;
    ctx.fillRect(px, 196, 68, ROOM.floorTop - 196);
    ctx.fillStyle = COLORS.stoneDark;
    ctx.fillRect(px + (px === 0 ? 60 : 0), 196, 8, ROOM.floorTop - 196);
    for (let i = 0; i < 6; i++) {
      const y = 226 + i * 58;
      ctx.fillStyle = i % 2 ? COLORS.teal : COLORS.red;
      ctx.fillRect(px + 8, y, 52, 14);
      drawSymbolStar(ctx, px + 34, y + 30, 11, COLORS.goldDeep);
    }
  }
  // carved diamond frieze along the wall base
  for (let x = 92; x < 1200; x += 46) {
    poly(ctx, [[x, 540], [x + 13, 552], [x, 564], [x - 13, 552]], 'rgba(168,116,47,0.5)');
  }
}

function drawFloor(ctx, state) {
  const grad = ctx.createLinearGradient(0, ROOM.floorTop, 0, ROOM.bottom);
  grad.addColorStop(0, '#e9bd76');
  grad.addColorStop(1, '#f6d894');
  ctx.fillStyle = grad;
  ctx.fillRect(0, ROOM.floorTop, 1280, ROOM.bottom - ROOM.floorTop);
  // perspective tile grid
  ctx.strokeStyle = 'rgba(150,98,40,0.45)';
  ctx.lineWidth = 2.5;
  for (const y of [584, 608, 638, 684]) {
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(1280, y); ctx.stroke();
  }
  for (let i = -8; i <= 8; i++) {
    ctx.beginPath();
    ctx.moveTo(640 + i * 62, ROOM.floorTop);
    ctx.lineTo(640 + i * 118, ROOM.bottom);
    ctx.stroke();
  }
  // warm checker tint on alternating tiles
  ctx.fillStyle = 'rgba(214,120,52,0.16)';
  for (let i = -7; i < 8; i += 2) {
    poly(ctx, [
      [640 + i * 62, ROOM.floorTop], [640 + (i + 1) * 62, ROOM.floorTop],
      [640 + (i + 1) * 118, ROOM.bottom], [640 + i * 118, ROOM.bottom],
    ], 'rgba(214,120,52,0.13)');
  }
  // red ceremonial runner leading to the door
  poly(ctx, [[556, 572], [724, 572], [792, 684], [488, 684]], COLORS.redDeep);
  poly(ctx, [[570, 572], [710, 572], [772, 684], [508, 684]], COLORS.red);
  ctx.strokeStyle = COLORS.gold;
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(586, 574); ctx.lineTo(532, 682); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(694, 574); ctx.lineTo(748, 682); ctx.stroke();
  for (const [x, y, r] of [[640, 596, 10], [640, 628, 13], [640, 664, 16]]) {
    drawSymbolStar(ctx, x, y, r, COLORS.goldLight);
  }
  // light spilling from the open door
  if (state.doorProgress > 0) {
    ctx.fillStyle = `rgba(255,232,150,${0.35 * state.doorProgress})`;
    poly(ctx, [[520, 568], [760, 568], [880, 684], [400, 684]], ctx.fillStyle);
  }
  // scattered gold coins and flower petals
  const rand = seededRand(777);
  for (let i = 0; i < 16; i++) {
    const x = 130 + rand() * 1020;
    const y = 596 + rand() * 76;
    if (x > 480 && x < 800) continue;
    ctx.beginPath();
    ctx.ellipse(x, y, 11, 4.5, 0, 0, Math.PI * 2);
    ctx.fillStyle = COLORS.gold;
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(x, y - 1.5, 8, 3, 0, 0, Math.PI * 2);
    ctx.fillStyle = COLORS.goldLight;
    ctx.fill();
  }
  for (let i = 0; i < 26; i++) {
    const x = 60 + rand() * 1160;
    const y = 580 + rand() * 96;
    ctx.beginPath();
    ctx.ellipse(x, y, 6, 3, rand() * 3, 0, Math.PI * 2);
    ctx.fillStyle = i % 2 ? 'rgba(255,122,26,0.75)' : 'rgba(255,196,31,0.8)';
    ctx.fill();
  }
  // stone steps up to the door
  ctx.fillStyle = COLORS.stoneDark;
  ctx.fillRect(486, 556, 308, 14);
  ctx.fillStyle = COLORS.stone;
  ctx.fillRect(500, 542, 280, 16);
  ctx.fillStyle = COLORS.stoneLight;
  ctx.fillRect(500, 542, 280, 5);
}

function drawDoorwayGlow(ctx, progress) {
  // the bright garden beyond the door, revealed as the leaves slide apart
  const d = ROOM.door;
  const grad = ctx.createLinearGradient(0, d.y, 0, d.y + d.h);
  grad.addColorStop(0, '#8fe0ff');
  grad.addColorStop(0.55, '#fff3b0');
  grad.addColorStop(1, '#b7ec8f');
  ctx.fillStyle = grad;
  ctx.fillRect(d.x, d.y, d.w, d.h);
  circle(ctx, 640, 300, 46, '#fff8d6');
  circle(ctx, 640, 300, 34, COLORS.goldLight);
  poly(ctx, [[d.x, 500], [580, 430], [700, 500], [d.x + d.w, 450], [d.x + d.w, d.y + d.h], [d.x, d.y + d.h]], '#58c96b');
  poly(ctx, [[d.x, 540], [640, 470], [d.x + d.w, 540], [d.x + d.w, d.y + d.h], [d.x, d.y + d.h]], '#2fae4e');
  // palm silhouettes framing the view
  for (const [px, flip] of [[540, 1], [744, -1]]) {
    ctx.strokeStyle = '#17703a';
    ctx.lineWidth = 9;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(px, 560);
    ctx.quadraticCurveTo(px + 16 * flip, 440, px + 34 * flip, 356);
    ctx.stroke();
    for (let i = 0; i < 6; i++) {
      const a = Math.PI * (0.08 + i * 0.17);
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(px + 34 * flip, 356);
      ctx.quadraticCurveTo(
        px + 34 * flip + Math.cos(a) * 62 * flip, 356 - Math.sin(a) * 40,
        px + 34 * flip + Math.cos(a) * 96 * flip, 356 - Math.sin(a) * 22 + 26);
      ctx.stroke();
    }
  }
  if (progress < 1) {
    ctx.fillStyle = `rgba(255,246,210,${0.25 * progress})`;
    ctx.fillRect(d.x, d.y, d.w, d.h);
  }
}

function drawDoorLeaf(ctx, side, slide) {
  const d = ROOM.door;
  const w = d.w / 2;
  const x = side === 0 ? d.x - slide : d.x + w + slide;
  const grad = ctx.createLinearGradient(x, d.y, x + w, d.y);
  grad.addColorStop(0, side === 0 ? '#d69c4e' : '#c98f45');
  grad.addColorStop(1, side === 0 ? '#c98f45' : '#b57a33');
  ctx.fillStyle = grad;
  ctx.fillRect(x, d.y, w, d.h);
  // carved panels
  for (let row = 0; row < 3; row++) {
    const py = d.y + 26 + row * 118;
    ctx.fillStyle = COLORS.doorPanel;
    roundRect(ctx, x + 18, py, w - 36, 96, 10);
    ctx.fill();
    ctx.strokeStyle = COLORS.stoneDeep;
    ctx.lineWidth = 3;
    roundRect(ctx, x + 18, py, w - 36, 96, 10);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(255,226,122,0.65)';
    ctx.lineWidth = 2;
    roundRect(ctx, x + 28, py + 10, w - 56, 76, 8);
    ctx.stroke();
    const cx = x + w / 2;
    const cy = py + 48;
    if (row === 0) drawSymbol(ctx, 'sun', cx, cy, 24, '#8a5a1e');
    else if (row === 1) drawSymbol(ctx, 'wave', cx, cy, 30, '#8a5a1e');
    else drawSymbolStar(ctx, cx, cy, 26, '#8a5a1e');
  }
  // vertical gold studs along the meeting edge
  const edgeX = side === 0 ? x + w - 10 : x + 10;
  for (let i = 0; i < 7; i++) circle(ctx, edgeX, d.y + 34 + i * 52, 5, COLORS.gold);
  ctx.strokeStyle = COLORS.stoneDeep;
  ctx.lineWidth = 4;
  ctx.strokeRect(x, d.y, w, d.h);
}

function drawDoor(ctx, state, now) {
  const d = ROOM.door;
  // stepped temple frame (three receding tiers)
  const tiers = [
    { pad: 46, color: '#a8742f' },
    { pad: 30, color: '#c08a3e' },
    { pad: 15, color: '#d9a95f' },
  ];
  for (const tier of tiers) {
    ctx.fillStyle = tier.color;
    ctx.fillRect(d.x - tier.pad, d.y - tier.pad - 6, d.w + tier.pad * 2, d.h + tier.pad + 6);
  }
  // carved dots on the outer frame
  for (let x = d.x - 34; x <= d.x + d.w + 34; x += 34) {
    circle(ctx, x, d.y - 38, 6, COLORS.goldLight);
  }
  for (let y = d.y + 10; y < d.y + d.h; y += 42) {
    circle(ctx, d.x - 38, y, 6, COLORS.goldLight);
    circle(ctx, d.x + d.w + 38, y, 6, COLORS.goldLight);
  }
  drawDoorwayGlow(ctx, state.doorProgress);
  const slide = state.doorProgress * 138;
  ctx.save();
  ctx.beginPath();
  ctx.rect(d.x - 44, d.y - 4, d.w + 88, d.h + 4);
  ctx.clip();
  drawDoorLeaf(ctx, 0, slide);
  drawDoorLeaf(ctx, 1, slide);
  ctx.restore();

  // great bronze bolt across the leaves (slides right when the lever pulls)
  if (state.doorProgress < 0.4) {
    const boltShift = state.boltProgress * 196;
    const by = ROOM.boltY;
    ctx.fillStyle = 'rgba(90,52,14,0.35)';
    roundRect(ctx, d.x - 26 + boltShift, by + 6, d.w + 52, 30, 12);
    ctx.fill();
    const grad = ctx.createLinearGradient(0, by - 15, 0, by + 15);
    grad.addColorStop(0, '#d98a3a');
    grad.addColorStop(0.5, '#a8621f');
    grad.addColorStop(1, '#7c4512');
    ctx.fillStyle = grad;
    roundRect(ctx, d.x - 26 + boltShift, by - 15, d.w + 52, 30, 12);
    ctx.fill();
    ctx.strokeStyle = '#5e3408';
    ctx.lineWidth = 3;
    roundRect(ctx, d.x - 26 + boltShift, by - 15, d.w + 52, 30, 12);
    ctx.stroke();
    for (let i = 0; i < 6; i++) {
      circle(ctx, d.x + 14 + i * 56 + boltShift, by, 6, COLORS.goldLight);
    }
    // fixed bolt brackets on the frame
    for (const bx of [d.x - 40, d.x + d.w + 16]) {
      ctx.fillStyle = '#6e3f10';
      roundRect(ctx, bx, by - 26, 24, 52, 6);
      ctx.fill();
      circle(ctx, bx + 12, by, 6, COLORS.gold);
    }
  }

  // sun medallion crowning the door (rides with the opening light)
  const m = ROOM.medallion;
  const glow = state.dialSolved ? 0.55 + Math.sin(now / 300) * 0.15 : 0.3;
  const halo = ctx.createRadialGradient(m.x, m.y, 10, m.x, m.y, 118);
  halo.addColorStop(0, `rgba(255,214,64,${glow})`);
  halo.addColorStop(1, 'rgba(255,214,64,0)');
  ctx.fillStyle = halo;
  ctx.fillRect(m.x - 118, m.y - 118, 236, 236);
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2;
    const long = i % 2 === 0;
    const r1 = m.r * 0.92;
    const r2 = m.r * (long ? 1.42 : 1.18);
    const spread = 0.1;
    poly(ctx, [
      [m.x + Math.cos(a - spread) * r1, m.y + Math.sin(a - spread) * r1],
      [m.x + Math.cos(a) * r2, m.y + Math.sin(a) * r2],
      [m.x + Math.cos(a + spread) * r1, m.y + Math.sin(a + spread) * r1],
    ], long ? COLORS.gold : COLORS.orange);
  }
  circle(ctx, m.x, m.y, m.r, COLORS.goldDeep);
  circle(ctx, m.x, m.y, m.r * 0.88, COLORS.gold);
  ring(ctx, m.x, m.y, m.r * 0.72, 3, COLORS.goldDeep);
  // serene sun face
  ctx.strokeStyle = '#8a5200';
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  for (const ex of [-20, 20]) {
    ctx.beginPath();
    ctx.arc(m.x + ex, m.y - 10, 9, Math.PI * 0.15, Math.PI * 0.85);
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.arc(m.x, m.y + 8, 20, Math.PI * 0.15, Math.PI * 0.85);
  ctx.stroke();
  circle(ctx, m.x - 34, m.y + 12, 8, 'rgba(255,122,26,0.65)');
  circle(ctx, m.x + 34, m.y + 12, 8, 'rgba(255,122,26,0.65)');

  // golden keyhole plate (pulses when everything is ready)
  if (state.doorProgress < 0.4) {
    const k = ROOM.keyhole;
    const ready = state.inventory.key && state.leverPulled;
    if (ready) {
      const pulse = 0.45 + Math.sin(now / 220) * 0.25;
      const kg = ctx.createRadialGradient(k.x, k.y, 4, k.x, k.y, 64);
      kg.addColorStop(0, `rgba(255,220,90,${pulse})`);
      kg.addColorStop(1, 'rgba(255,220,90,0)');
      ctx.fillStyle = kg;
      ctx.fillRect(k.x - 64, k.y - 64, 128, 128);
    }
    circle(ctx, k.x, k.y, k.r + 8, COLORS.goldDeep);
    circle(ctx, k.x, k.y, k.r, COLORS.gold);
    ring(ctx, k.x, k.y, k.r - 7, 3, COLORS.goldDeep);
    circle(ctx, k.x, k.y - 8, 10, '#4a2c08');
    poly(ctx, [[k.x - 7, k.y - 2], [k.x + 7, k.y - 2], [k.x + 11, k.y + 20], [k.x - 11, k.y + 20]], '#4a2c08');
    if (state.keyTurned) drawKeyIcon(ctx, k.x + 34, k.y, 0.9, 0.9);
  }
}

function drawDials(ctx, state, now) {
  // carved lintel panel above the medallion holding the three glyph dials
  ctx.fillStyle = '#8a5a1e';
  roundRect(ctx, 462, 110, 356, 96, 16);
  ctx.fill();
  ctx.fillStyle = '#f7e3b0';
  roundRect(ctx, 470, 118, 340, 80, 12);
  ctx.fill();
  ctx.strokeStyle = COLORS.goldDeep;
  ctx.lineWidth = 3;
  roundRect(ctx, 470, 118, 340, 80, 12);
  ctx.stroke();
  for (let x = 486; x <= 794; x += 28) {
    poly(ctx, [[x, 112], [x + 7, 119], [x, 126], [x - 7, 119]], COLORS.goldLight);
  }
  const solution = ['sun', 'moon', 'star'];
  ROOM.dials.forEach((dial, i) => {
    const symbol = state.dials[i];
    const correct = symbol === solution[i];
    if (correct) {
      const pulse = state.dialSolved ? 0.6 + Math.sin(now / 260 + i) * 0.2 : 0.42;
      const g = ctx.createRadialGradient(dial.x, dial.y, 6, dial.x, dial.y, 62);
      g.addColorStop(0, `rgba(255,210,60,${pulse})`);
      g.addColorStop(1, 'rgba(255,210,60,0)');
      ctx.fillStyle = g;
      ctx.fillRect(dial.x - 62, dial.y - 62, 124, 124);
    }
    circle(ctx, dial.x, dial.y, dial.r + 5, correct ? COLORS.goldDeep : '#8a5a1e');
    circle(ctx, dial.x, dial.y, dial.r, correct ? '#fff3c4' : COLORS.cream);
    ring(ctx, dial.x, dial.y, dial.r - 4, 3, correct ? COLORS.gold : '#c9a35c');
    // tick marks around the dial
    for (let t = 0; t < 10; t++) {
      const a = (t / 10) * Math.PI * 2;
      line(ctx,
        dial.x + Math.cos(a) * (dial.r - 9), dial.y + Math.sin(a) * (dial.r - 9),
        dial.x + Math.cos(a) * (dial.r - 4), dial.y + Math.sin(a) * (dial.r - 4),
        2.5, '#b98344');
    }
    drawSymbol(ctx, symbol, dial.x, dial.y, 21, SYMBOL_COLORS[symbol]);
    if (i < 2) {
      ctx.fillStyle = COLORS.stoneDeep;
      ctx.font = `bold 22px ${FONT_UI}`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('›', dial.x + 51, dial.y);
    }
  });
}

function drawRelief(ctx) {
  const r = ROOM.relief;
  ctx.fillStyle = 'rgba(90,52,14,0.3)';
  roundRect(ctx, r.x + 6, r.y + 8, r.w, r.h, 12);
  ctx.fill();
  ctx.fillStyle = '#a8742f';
  roundRect(ctx, r.x, r.y, r.w, r.h, 12);
  ctx.fill();
  ctx.fillStyle = '#f3d9a4';
  roundRect(ctx, r.x + 10, r.y + 10, r.w - 20, r.h - 20, 8);
  ctx.fill();
  ctx.strokeStyle = COLORS.stoneDeep;
  ctx.lineWidth = 3;
  roundRect(ctx, r.x + 10, r.y + 10, r.w - 20, r.h - 20, 8);
  ctx.stroke();
  // carved border dots
  for (let x = r.x + 22; x < r.x + r.w - 14; x += 22) {
    circle(ctx, x, r.y + 22, 3.5, COLORS.stoneDark);
    circle(ctx, x, r.y + r.h - 22, 3.5, COLORS.stoneDark);
  }
  ctx.fillStyle = COLORS.stoneDeep;
  ctx.font = `bold 15px ${FONT_UI}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('THE SKY ORDER', r.x + r.w / 2, r.y + 42);
  const symbols = ['sun', 'moon', 'star'];
  symbols.forEach((symbol, i) => {
    const cx = r.x + 36 + i * 48;
    const cy = r.y + 92;
    circle(ctx, cx, cy, 21, COLORS.cream);
    ring(ctx, cx, cy, 21, 3, COLORS.goldDeep);
    drawSymbol(ctx, symbol, cx, cy, 13, SYMBOL_COLORS[symbol]);
    if (i < 2) {
      ctx.fillStyle = COLORS.stoneDeep;
      ctx.font = `bold 18px ${FONT_UI}`;
      ctx.fillText('›', cx + 24, cy);
    }
  });
  ctx.fillStyle = COLORS.inkSoft;
  ctx.font = `bold 12px ${FONT_UI}`;
  ctx.fillText('click to read', r.x + r.w / 2, r.y + r.h - 38);
}

function drawRightPanel(ctx) {
  // matching carved panel on the right wall: a flowering sun tree
  const x = 1008;
  const y = 206;
  const w = 168;
  const h = 158;
  ctx.fillStyle = 'rgba(90,52,14,0.3)';
  roundRect(ctx, x + 6, y + 8, w, h, 12);
  ctx.fill();
  ctx.fillStyle = '#a8742f';
  roundRect(ctx, x, y, w, h, 12);
  ctx.fill();
  ctx.fillStyle = '#f3d9a4';
  roundRect(ctx, x + 10, y + 10, w - 20, h - 20, 8);
  ctx.fill();
  ctx.strokeStyle = COLORS.stoneDeep;
  ctx.lineWidth = 3;
  roundRect(ctx, x + 10, y + 10, w - 20, h - 20, 8);
  ctx.stroke();
  const cx = x + w / 2;
  line(ctx, cx, y + h - 30, cx, y + 74, 9, '#8a5a1e');
  for (const [dx, dy] of [[-34, -16], [34, -16], [-20, -38], [20, -38], [0, -52]]) {
    line(ctx, cx, y + 84, cx + dx, y + 84 + dy, 6, '#8a5a1e');
    circle(ctx, cx + dx, y + 80 + dy, 17, COLORS.leaf);
    circle(ctx, cx + dx - 5, y + 74 + dy, 11, COLORS.leafLight);
  }
  for (const [dx, dy] of [[-40, -34], [8, -64], [42, -30], [-8, -20]]) {
    circle(ctx, cx + dx, y + 84 + dy, 6, COLORS.red);
    circle(ctx, cx + dx, y + 84 + dy, 2.5, COLORS.goldLight);
  }
  drawSymbol(ctx, 'sun', cx, y + 34, 15, COLORS.goldDeep);
}

function drawStatue(ctx, cx, baseY, flip) {
  const stone = '#b3a284';
  const stoneDark = '#8d7c5c';
  const stoneLight = '#cfc0a0';
  // stepped pedestal
  ctx.fillStyle = stoneDark;
  ctx.fillRect(cx - 56, baseY - 16, 112, 16);
  ctx.fillStyle = stone;
  ctx.fillRect(cx - 46, baseY - 36, 92, 22);
  ctx.fillStyle = COLORS.red;
  ctx.fillRect(cx - 46, baseY - 36, 92, 7);
  for (let i = -2; i <= 2; i++) drawSymbolStar(ctx, cx + i * 18, baseY - 25, 5, COLORS.goldLight);
  // skirt with patterned hem
  poly(ctx, [[cx - 34, baseY - 36], [cx + 34, baseY - 36], [cx + 26, baseY - 118], [cx - 26, baseY - 118]], stone);
  ctx.strokeStyle = 'rgba(110,92,64,0.55)';
  ctx.lineWidth = 3;
  for (const fx of [-18, -6, 6, 18]) {
    ctx.beginPath(); ctx.moveTo(cx + fx * 0.7, baseY - 116); ctx.lineTo(cx + fx, baseY - 60); ctx.stroke();
  }
  ctx.fillStyle = COLORS.goldDeep;
  ctx.fillRect(cx - 27, baseY - 124, 54, 9);
  poly(ctx, [[cx - 34, baseY - 36], [cx + 34, baseY - 36], [cx + 32, baseY - 58], [cx - 32, baseY - 58]], COLORS.teal);
  for (let i = -2; i <= 2; i++) {
    poly(ctx, [[cx + i * 14, baseY - 54], [cx + i * 14 + 6, baseY - 46], [cx + i * 14, baseY - 38], [cx + i * 14 - 6, baseY - 46]], COLORS.goldLight);
  }
  // torso with red-gold sash
  poly(ctx, [[cx - 27, baseY - 118], [cx + 27, baseY - 118], [cx + 22, baseY - 196], [cx - 22, baseY - 196]], stoneLight);
  poly(ctx, [[cx - 24, baseY - 196], [cx + 6, baseY - 196], [cx + 27, baseY - 118], [cx + 2, baseY - 118]], COLORS.red);
  ctx.strokeStyle = COLORS.gold;
  ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(cx - 10, baseY - 196); ctx.lineTo(cx + 16, baseY - 118); ctx.stroke();
  circle(ctx, cx + 2, baseY - 158, 9, COLORS.gold);
  drawGemIcon(ctx, cx + 2, baseY - 158, 7);
  // arms: outer arm holds a tall spear, inner arm raised in greeting
  const outerX = cx + 40 * flip;
  line(ctx, cx + 22 * flip, baseY - 188, outerX, baseY - 128, 17, stone);
  line(ctx, cx - 22 * flip, baseY - 188, cx - 44 * flip, baseY - 226, 17, stone);
  circle(ctx, cx - 46 * flip, baseY - 232, 11, stoneLight);
  for (let i = -1; i <= 1; i++) {
    line(ctx, cx - 46 * flip + i * 6, baseY - 240, cx - 46 * flip + i * 8, baseY - 254, 4.5, stoneLight);
  }
  // spear
  line(ctx, outerX, baseY - 36, outerX, baseY - 268, 7, '#7a4a22');
  poly(ctx, [[outerX, baseY - 306], [outerX + 11, baseY - 262], [outerX - 11, baseY - 262]], COLORS.gold);
  poly(ctx, [[outerX, baseY - 306], [outerX + 11, baseY - 262], [outerX, baseY - 262]], COLORS.goldLight);
  circle(ctx, outerX, baseY - 128, 10, stoneLight);
  ring(ctx, outerX, baseY - 146, 8, 4, COLORS.gold);
  ring(ctx, cx - 40 * flip, baseY - 214, 8, 4, COLORS.gold);
  // head with serene face and tiered headdress
  circle(ctx, cx, baseY - 228, 27, stoneLight);
  ctx.fillStyle = stone;
  ctx.beginPath();
  ctx.ellipse(cx - 28, baseY - 222, 7, 14, 0, 0, Math.PI * 2);
  ctx.ellipse(cx + 28, baseY - 222, 7, 14, 0, 0, Math.PI * 2);
  ctx.fill();
  circle(ctx, cx - 28, baseY - 204, 5, COLORS.gold);
  circle(ctx, cx + 28, baseY - 204, 5, COLORS.gold);
  ctx.strokeStyle = '#5e4c30';
  ctx.lineWidth = 3.5;
  ctx.lineCap = 'round';
  for (const ex of [-11, 11]) {
    ctx.beginPath();
    ctx.arc(cx + ex, baseY - 234, 6, Math.PI * 0.15, Math.PI * 0.85);
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.arc(cx, baseY - 220, 10, Math.PI * 0.2, Math.PI * 0.8);
  ctx.stroke();
  circle(ctx, cx - 17, baseY - 218, 5, 'rgba(255,140,80,0.55)');
  circle(ctx, cx + 17, baseY - 218, 5, 'rgba(255,140,80,0.55)');
  // headdress tiers
  const tiers = [[46, 16], [36, 15], [25, 14]];
  tiers.forEach(([w, h], i) => {
    const ty = baseY - 252 - i * 15;
    ctx.fillStyle = i % 2 ? COLORS.teal : COLORS.goldDeep;
    roundRect(ctx, cx - w / 2, ty - h, w, h, 5);
    ctx.fill();
  });
  drawSymbolStar(ctx, cx, baseY - 306, 10, COLORS.gold);
  ctx.strokeStyle = COLORS.gold;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(cx, baseY - 202, 14, Math.PI * 0.15, Math.PI * 0.85);
  ctx.stroke();
  circle(ctx, cx, baseY - 186, 5, COLORS.red);
}

function drawTorch(ctx, x, y, now, stirred) {
  const flicker = Math.sin(now / 90 + x) * 0.08 + Math.sin(now / 47 + x * 2) * 0.05;
  const scale = (stirred ? 1.3 : 1) + flicker;
  const glow = ctx.createRadialGradient(x, y - 34, 4, x, y - 34, 86 * scale);
  glow.addColorStop(0, 'rgba(255,180,60,0.5)');
  glow.addColorStop(1, 'rgba(255,180,60,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(x - 92, y - 126, 184, 184);
  // wall bracket and cup
  line(ctx, x, y + 52, x, y, 9, '#6e3f10');
  poly(ctx, [[x - 20, y - 16], [x + 20, y - 16], [x + 11, y + 8], [x - 11, y + 8]], COLORS.bronze);
  ctx.fillStyle = COLORS.goldDeep;
  ctx.fillRect(x - 21, y - 21, 42, 8);
  // layered flame
  const flame = (w, h, color, sway) => {
    ctx.beginPath();
    ctx.moveTo(x - w, y - 16);
    ctx.quadraticCurveTo(x - w * 0.9, y - 16 - h * 0.55, x + sway, y - 16 - h);
    ctx.quadraticCurveTo(x + w * 0.9, y - 16 - h * 0.55, x + w, y - 16);
    ctx.quadraticCurveTo(x, y - 4, x - w, y - 16);
    ctx.fillStyle = color;
    ctx.fill();
  };
  flame(17 * scale, 58 * scale, COLORS.orange, Math.sin(now / 130 + x) * 5);
  flame(12 * scale, 44 * scale, COLORS.flame, Math.sin(now / 110 + x) * 4);
  flame(6.5 * scale, 28 * scale, COLORS.flameCore, Math.sin(now / 90 + x) * 3);
}

function drawPot(ctx, x, y, opened) {
  // terracotta clay pot with painted bands
  ctx.beginPath();
  ctx.ellipse(x, y + 34, 40, 8, 0, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(90,52,14,0.3)';
  ctx.fill();
  const grad = ctx.createLinearGradient(x - 38, y, x + 38, y);
  grad.addColorStop(0, '#c96a3a');
  grad.addColorStop(0.5, '#e08a52');
  grad.addColorStop(1, '#b5542c');
  ctx.beginPath();
  ctx.moveTo(x - 20, y - 34);
  ctx.quadraticCurveTo(x - 42, y - 6, x - 34, y + 22);
  ctx.quadraticCurveTo(x - 26, y + 38, x, y + 38);
  ctx.quadraticCurveTo(x + 26, y + 38, x + 34, y + 22);
  ctx.quadraticCurveTo(x + 42, y - 6, x + 20, y - 34);
  ctx.closePath();
  ctx.fillStyle = grad;
  ctx.fill();
  ctx.strokeStyle = '#8a3f1c';
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.strokeStyle = COLORS.cream;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(x - 36, y + 2);
  ctx.quadraticCurveTo(x, y + 14, x + 36, y + 2);
  ctx.stroke();
  for (let i = -2; i <= 2; i++) {
    poly(ctx, [[x + i * 15, y + 16], [x + i * 15 + 6, y + 23], [x + i * 15, y + 30], [x + i * 15 - 6, y + 23]], COLORS.teal);
  }
  ctx.fillStyle = '#8a3f1c';
  ctx.beginPath();
  ctx.ellipse(x, y - 34, 22, 7, 0, 0, Math.PI * 2);
  ctx.fill();
  if (opened) {
    ctx.save();
    ctx.translate(x + 30, y - 22);
    ctx.rotate(0.9);
    ctx.beginPath();
    ctx.ellipse(0, 0, 24, 9, 0, 0, Math.PI * 2);
    ctx.fillStyle = '#b5542c';
    ctx.fill();
    circle(ctx, 0, -6, 6, COLORS.goldDeep);
    ctx.restore();
  } else {
    ctx.beginPath();
    ctx.ellipse(x, y - 40, 25, 10, 0, 0, Math.PI * 2);
    ctx.fillStyle = '#d97742';
    ctx.fill();
    ctx.strokeStyle = '#8a3f1c';
    ctx.lineWidth = 2.5;
    ctx.stroke();
    circle(ctx, x, y - 48, 7, COLORS.goldDeep);
    circle(ctx, x - 2, y - 50, 3, COLORS.goldLight);
  }
}

function drawAltar(ctx, state, now) {
  const a = ROOM.altar;
  ctx.beginPath();
  ctx.ellipse(a.x + a.w / 2, a.y + a.h + 4, a.w / 2, 10, 0, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(90,52,14,0.3)';
  ctx.fill();
  // stone table
  ctx.fillStyle = COLORS.stoneDark;
  ctx.fillRect(a.x + 14, a.y + 34, 26, a.h - 34);
  ctx.fillRect(a.x + a.w - 40, a.y + 34, 26, a.h - 34);
  ctx.fillStyle = COLORS.stone;
  roundRect(ctx, a.x, a.y + 14, a.w, 30, 6);
  ctx.fill();
  ctx.fillStyle = COLORS.stoneLight;
  ctx.fillRect(a.x, a.y + 14, a.w, 8);
  // red cloth draped over the front with gold fringe and diamonds
  poly(ctx, [[a.x + 16, a.y + 20], [a.x + a.w - 16, a.y + 20], [a.x + a.w - 26, a.y + 72], [a.x + 26, a.y + 72]], COLORS.red);
  poly(ctx, [[a.x + 16, a.y + 20], [a.x + a.w - 16, a.y + 20], [a.x + a.w - 19, a.y + 38], [a.x + 19, a.y + 38]], COLORS.redDeep);
  for (let i = 0; i < 5; i++) {
    const cx = a.x + 48 + i * 30;
    poly(ctx, [[cx, a.y + 44], [cx + 9, a.y + 55], [cx, a.y + 66], [cx - 9, a.y + 55]], COLORS.goldLight);
  }
  ctx.strokeStyle = COLORS.gold;
  ctx.lineWidth = 3;
  for (let x = a.x + 30; x < a.x + a.w - 24; x += 12) {
    ctx.beginPath(); ctx.moveTo(x, a.y + 72); ctx.lineTo(x, a.y + 81); ctx.stroke();
  }
  // marigold offerings and incense bowl on top
  const rand = seededRand(4242);
  for (let i = 0; i < 22; i++) {
    const x = a.x + 18 + rand() * (a.w - 36);
    const y = a.y + 8 + rand() * 12;
    circle(ctx, x, y, 6, i % 2 ? COLORS.orange : COLORS.gold);
    circle(ctx, x, y, 2.5, COLORS.red);
  }
  ctx.beginPath();
  ctx.ellipse(a.x + 34, a.y + 8, 17, 8, 0, 0, Math.PI);
  ctx.fillStyle = COLORS.bronze;
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.75)';
  ctx.lineWidth = 3;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(a.x + 34, a.y - 2);
  ctx.quadraticCurveTo(a.x + 24 + Math.sin(now / 500) * 4, a.y - 22, a.x + 38, a.y - 40);
  ctx.stroke();
  // the Golden Key, glowing until taken
  if (!state.inventory.key) {
    const k = ROOM.keyOnAltar;
    const pulse = 0.5 + Math.sin(now / 280) * 0.22;
    const g = ctx.createRadialGradient(k.x, k.y, 4, k.x, k.y, 74);
    g.addColorStop(0, `rgba(255,220,90,${pulse})`);
    g.addColorStop(1, 'rgba(255,220,90,0)');
    ctx.fillStyle = g;
    ctx.fillRect(k.x - 74, k.y - 74, 148, 148);
    drawKeyIcon(ctx, k.x, k.y, 1.35, -0.42);
    drawSymbolStar(ctx, k.x + 44, k.y - 30, 9, COLORS.goldLight);
    drawSymbolStar(ctx, k.x - 52, k.y - 18, 7, COLORS.goldLight);
  }
}

function drawLever(ctx, state, now) {
  const { x, y } = ROOM.lever;
  const shaking = now < state.leverShakeUntil;
  const shake = shaking ? Math.sin(now / 28) * 5 : 0;
  ctx.beginPath();
  ctx.ellipse(x, y + 88, 62, 10, 0, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(90,52,14,0.3)';
  ctx.fill();
  // stepped stone pedestal
  ctx.fillStyle = COLORS.stoneDark;
  ctx.fillRect(x - 52, y + 66, 104, 20);
  ctx.fillStyle = COLORS.stone;
  ctx.fillRect(x - 42, y + 40, 84, 28);
  ctx.fillStyle = COLORS.stoneLight;
  poly(ctx, [[x - 34, y + 42], [x + 34, y + 42], [x + 20, y - 6], [x - 20, y - 6]], COLORS.stoneLight);
  ctx.fillStyle = COLORS.teal;
  ctx.fillRect(x - 42, y + 40, 84, 8);
  drawSymbol(ctx, 'wave', x, y + 58, 13, COLORS.tealDeep);
  // bronze arm: up when shut, swung down as the bolt slides
  const angle = -0.72 + state.boltProgress * 2.62;
  const tipX = x + Math.sin(angle) * 84 + shake;
  const tipY = y - 6 - Math.cos(angle) * 84;
  if (state.dialSolved && !state.leverPulled) {
    const pulse = 0.45 + Math.sin(now / 240) * 0.22;
    const g = ctx.createRadialGradient(tipX, tipY, 4, tipX, tipY, 58);
    g.addColorStop(0, `rgba(255,220,90,${pulse})`);
    g.addColorStop(1, 'rgba(255,220,90,0)');
    ctx.fillStyle = g;
    ctx.fillRect(tipX - 58, tipY - 58, 116, 116);
  }
  line(ctx, x, y - 6, tipX, tipY, 13, COLORS.bronze);
  line(ctx, x, y - 8, tipX, tipY - 2, 5, '#d98a3a');
  circle(ctx, tipX, tipY, 17, COLORS.redDeep);
  circle(ctx, tipX, tipY, 14, COLORS.red);
  circle(ctx, tipX - 5, tipY - 5, 5, '#ff9a7a');
  circle(ctx, x, y - 6, 17, COLORS.goldDeep);
  circle(ctx, x, y - 6, 11, COLORS.gold);
  circle(ctx, x, y - 6, 4.5, COLORS.bronze);
}

function drawLeafShape(ctx, x, y, length, angle, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(length * 0.45, -length * 0.34, length, 0);
  ctx.quadraticCurveTo(length * 0.45, length * 0.3, 0, 0);
  ctx.fillStyle = color;
  ctx.fill();
  line(ctx, 4, 0, length * 0.92, 0, 2.5, 'rgba(10,80,40,0.5)');
  ctx.restore();
}

function drawFlower(ctx, x, y, r, petal) {
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2 - Math.PI / 2;
    ctx.beginPath();
    ctx.ellipse(x + Math.cos(a) * r * 0.62, y + Math.sin(a) * r * 0.62, r * 0.55, r * 0.38, a, 0, Math.PI * 2);
    ctx.fillStyle = petal;
    ctx.fill();
  }
  circle(ctx, x, y, r * 0.34, COLORS.goldLight);
  circle(ctx, x, y, r * 0.16, COLORS.orange);
}

function drawPlants(ctx, now) {
  // hanging vines from the roof corners
  const rand = seededRand(99);
  for (const side of [0, 1]) {
    const baseX = side === 0 ? 30 : 1250;
    for (let v = 0; v < 5; v++) {
      const x = baseX + (side === 0 ? 1 : -1) * v * 18;
      const len = 64 + rand() * 84;
      const sway = Math.sin(now / 900 + v * 1.7 + side * 3) * 5;
      ctx.strokeStyle = COLORS.leafDark;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(x, 196);
      ctx.quadraticCurveTo(x + sway, 196 + len * 0.55, x + sway * 1.6, 196 + len);
      ctx.stroke();
      for (let i = 1; i <= 5; i++) {
        const ly = 196 + (len / 5) * i;
        const lx = x + sway * (i / 5) * 1.4;
        drawLeafShape(ctx, lx, ly, 24, (side === 0 ? 0.5 : Math.PI - 0.5) + (i % 2) * 0.7, i % 2 ? COLORS.leaf : COLORS.leafLight);
      }
      if (v % 2 === 0) drawFlower(ctx, x + sway * 1.6, 200 + len, 13, v === 2 ? '#ff5a7a' : COLORS.red);
    }
  }
  // lush foreground leaves in the bottom corners
  for (const side of [0, 1]) {
    const bx = side === 0 ? 8 : 1272;
    const dir = side === 0 ? 1 : -1;
    const leaves = [
      [120, -0.5, COLORS.leafDark], [150, -0.95, COLORS.leaf], [105, -0.15, COLORS.leafLight],
      [165, -1.35, COLORS.leaf], [88, -1.7, COLORS.leafDark],
    ];
    for (const [len, ang, color] of leaves) {
      const a = side === 0 ? ang : Math.PI - ang;
      drawLeafShape(ctx, bx, 690, len, a, color);
    }
    drawFlower(ctx, bx + dir * 66, 626, 17, '#ff5a7a');
    drawFlower(ctx, bx + dir * 118, 656, 13, COLORS.red);
    drawFlower(ctx, bx + dir * 34, 664, 12, COLORS.orange);
  }
  // small potted plants flanking the steps
  for (const px of [452, 828]) {
    drawPot(ctx, px, 612, false);
    for (let i = 0; i < 6; i++) {
      drawLeafShape(ctx, px, 580, 52, -Math.PI / 2 + (i - 2.5) * 0.42, i % 2 ? COLORS.leaf : COLORS.leafLight);
    }
    drawFlower(ctx, px, 540, 11, '#ff5a7a');
  }
}

function drawSunbeams(ctx) {
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  poly(ctx, [[430, 104], [560, 104], [760, 684], [560, 684]], 'rgba(255,226,130,0.10)');
  poly(ctx, [[700, 104], [790, 104], [1010, 684], [880, 684]], 'rgba(255,226,130,0.08)');
  poly(ctx, [[250, 104], [320, 104], [430, 684], [330, 684]], 'rgba(255,226,130,0.07)');
  ctx.restore();
}

function drawSparkles(ctx, state, now) {
  for (const s of state.sparkles) {
    const age = (now - s.born) / 1000;
    if (age < 0 || age > 0.9) continue;
    const x = s.x + s.vx * age;
    const y = s.y + s.vy * age + 60 * age * age;
    const alpha = 1 - age / 0.9;
    ctx.save();
    ctx.globalAlpha = alpha;
    drawSymbolStar(ctx, x, y, s.size * (1.6 - age), COLORS.goldLight);
    ctx.restore();
  }
  if (!state.frozen) {
    state.sparkles = state.sparkles.filter((s) => now - s.born < 950);
  }
}

function drawHoverHighlight(ctx, hoverId) {
  if (!hoverId) return;
  const spot = HOTSPOTS.find((h) => h.id === hoverId);
  if (!spot) return;
  ctx.save();
  ctx.strokeStyle = 'rgba(255,194,31,0.95)';
  ctx.lineWidth = 3.5;
  ctx.setLineDash([10, 7]);
  roundRect(ctx, spot.x - 4, spot.y - 4, spot.w + 8, spot.h + 8, 14);
  ctx.stroke();
  ctx.fillStyle = 'rgba(255,220,90,0.13)';
  roundRect(ctx, spot.x - 4, spot.y - 4, spot.w + 8, spot.h + 8, 14);
  ctx.fill();
  ctx.restore();
}

export function drawRoom(ctx, state, now, hoverId) {
  drawSkyAndRoof(ctx);
  drawWall(ctx);
  drawFloor(ctx, state);
  drawRelief(ctx);
  drawRightPanel(ctx);
  drawDoor(ctx, state, now);
  drawDials(ctx, state, now);
  drawStatue(ctx, ROOM.statueLeft.x, ROOM.statueLeft.baseY, -1);
  drawStatue(ctx, ROOM.statueRight.x, ROOM.statueRight.baseY, 1);
  drawTorch(ctx, ROOM.torchLeft.x, ROOM.torchLeft.y, now, state.torchStirred);
  drawTorch(ctx, ROOM.torchRight.x, ROOM.torchRight.y, now, state.torchStirred);
  // Jade Gem glinting in the niche under the left torch once revealed
  if (state.gemRevealed && !state.inventory.gem) {
    const gx = ROOM.torchLeft.x;
    const gy = ROOM.torchLeft.y + 66;
    const g = ctx.createRadialGradient(gx, gy, 2, gx, gy, 44);
    g.addColorStop(0, 'rgba(80,255,190,0.55)');
    g.addColorStop(1, 'rgba(80,255,190,0)');
    ctx.fillStyle = g;
    ctx.fillRect(gx - 44, gy - 44, 88, 88);
    drawGemIcon(ctx, gx, gy, 19);
  }
  drawAltar(ctx, state, now);
  drawLever(ctx, state, now);
  drawPot(ctx, ROOM.potRight.x, ROOM.potRight.y, state.potOpened);
  drawPlants(ctx, now);
  drawSunbeams(ctx);
  drawSparkles(ctx, state, now);
  drawHoverHighlight(ctx, hoverId);
}
