// Kuil Nusantara — HUD: title bar, objective line, inventory, lock
// indicators, plus the relief clue overlay and the win panel.
// Everything is large, bold and high-contrast so it stays readable
// in a screenshot thumbnail.

import { BUTTONS, COLORS, FONT_TITLE, FONT_UI, INVENTORY_SLOTS, LOCK_LABELS } from './config.js';
import { drawCoinIcon, drawGemIcon, drawKeyIcon, drawSymbol, roundRect, SYMBOL_COLORS } from './draw-room.js';
import { formatTime, lockStatus, treasureCount } from './state.js';

function text(ctx, value, x, y, font, color, align = 'center') {
  ctx.font = font;
  ctx.fillStyle = color;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillText(value, x, y);
}

function drawButton(ctx, rect, hovered, fill, ink) {
  ctx.fillStyle = 'rgba(0,0,0,0.25)';
  roundRect(ctx, rect.x, rect.y + 3, rect.w, rect.h, 10);
  ctx.fill();
  ctx.fillStyle = hovered ? COLORS.goldLight : fill;
  roundRect(ctx, rect.x, rect.y, rect.w, rect.h, 10);
  ctx.fill();
  ctx.strokeStyle = COLORS.goldDeep;
  ctx.lineWidth = 2.5;
  roundRect(ctx, rect.x, rect.y, rect.w, rect.h, 10);
  ctx.stroke();
  text(ctx, rect.label, rect.x + rect.w / 2, rect.y + rect.h / 2 + 1,
    `bold 17px ${FONT_UI}`, ink);
}

function drawTopBar(ctx, state, hover) {
  const grad = ctx.createLinearGradient(0, 0, 1280, 0);
  grad.addColorStop(0, COLORS.tealDeep);
  grad.addColorStop(0.55, COLORS.teal);
  grad.addColorStop(1, COLORS.tealDeep);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 1280, 64);
  ctx.fillStyle = COLORS.gold;
  ctx.fillRect(0, 64, 1280, 4);
  drawSymbol(ctx, 'sun', 42, 32, 20, COLORS.gold);
  text(ctx, 'KUIL NUSANTARA', 74, 27, `bold 34px ${FONT_TITLE}`, COLORS.cream, 'left');
  text(ctx, 'ESCAPE THE SUN TEMPLE', 76, 52, `bold 12px ${FONT_UI}`, COLORS.goldLight, 'left');
  // timer and move counter pills
  const pills = [
    { x: 618, label: 'TIME', value: formatTime(state.elapsedSeconds) },
    { x: 800, label: 'MOVES', value: String(state.moves) },
  ];
  for (const pill of pills) {
    ctx.fillStyle = 'rgba(255,246,221,0.16)';
    roundRect(ctx, pill.x, 12, 164, 40, 10);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,226,122,0.7)';
    ctx.lineWidth = 2;
    roundRect(ctx, pill.x, 12, 164, 40, 10);
    ctx.stroke();
    text(ctx, pill.label, pill.x + 16, 33, `bold 14px ${FONT_UI}`, COLORS.goldLight, 'left');
    text(ctx, pill.value, pill.x + 148, 33, `bold 24px ${FONT_UI}`, COLORS.cream, 'right');
  }
  drawButton(ctx, BUTTONS.hint, hover.button === 'hint', COLORS.gold, COLORS.ink);
  drawButton(ctx, BUTTONS.restart, hover.button === 'restart', COLORS.cream, COLORS.redDeep);
}

function drawObjectiveBar(ctx, state) {
  const grad = ctx.createLinearGradient(0, 68, 0, 104);
  grad.addColorStop(0, '#fff3c4');
  grad.addColorStop(1, COLORS.parchment);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 68, 1280, 36);
  ctx.fillStyle = COLORS.goldDeep;
  ctx.fillRect(0, 102, 1280, 2);
  drawSymbol(ctx, 'star', 34, 86, 13, COLORS.red);
  // shrink long feedback lines just enough to always fit one row
  let size = 20;
  ctx.font = `bold ${size}px ${FONT_UI}`;
  while (ctx.measureText(state.message).width > 1180 && size > 15) {
    size -= 1;
    ctx.font = `bold ${size}px ${FONT_UI}`;
  }
  text(ctx, state.message, 58, 87, `bold ${size}px ${FONT_UI}`, COLORS.ink, 'left');
}

function drawInventorySlot(ctx, slot, owned, x) {
  const y = 706;
  const w = 198;
  const h = 58;
  ctx.fillStyle = owned ? 'rgba(255,246,221,0.97)' : 'rgba(255,246,221,0.35)';
  roundRect(ctx, x, y, w, h, 12);
  ctx.fill();
  ctx.strokeStyle = owned ? COLORS.gold : 'rgba(255,226,122,0.55)';
  ctx.lineWidth = owned ? 3.5 : 2;
  if (!owned) ctx.setLineDash([7, 6]);
  roundRect(ctx, x, y, w, h, 12);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.save();
  if (!owned) ctx.globalAlpha = 0.3;
  if (slot.id === 'key') drawKeyIcon(ctx, x + 40, y + 31, 0.72, -0.45);
  else if (slot.id === 'coin') drawCoinIcon(ctx, x + 40, y + 31, 21);
  else drawGemIcon(ctx, x + 40, y + 31, 21);
  ctx.restore();
  text(ctx, slot.label, x + 76, y + 22, `bold 17px ${FONT_UI}`,
    owned ? COLORS.ink : 'rgba(255,246,221,0.85)', 'left');
  text(ctx, owned ? '✓ in your bag' : 'not found yet', x + 76, y + 44,
    `bold 13px ${FONT_UI}`, owned ? '#17703a' : 'rgba(255,246,221,0.65)', 'left');
}

function drawLockPill(ctx, label, open, x) {
  const y = 706;
  const w = 198;
  const h = 58;
  ctx.fillStyle = open ? '#dff7c8' : 'rgba(255,246,221,0.35)';
  roundRect(ctx, x, y, w, h, 12);
  ctx.fill();
  ctx.strokeStyle = open ? '#2fae4e' : 'rgba(255,226,122,0.55)';
  ctx.lineWidth = open ? 3.5 : 2;
  roundRect(ctx, x, y, w, h, 12);
  ctx.stroke();
  // padlock / check badge
  const cx = x + 34;
  const cy = y + 31;
  ctx.beginPath();
  ctx.arc(cx, cy, 21, 0, Math.PI * 2);
  ctx.fillStyle = open ? '#2fae4e' : '#8d7c5c';
  ctx.fill();
  if (open) {
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(cx - 10, cy + 1);
    ctx.lineTo(cx - 3, cy + 8);
    ctx.lineTo(cx + 11, cy - 8);
    ctx.stroke();
  } else {
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(cx, cy - 3, 8, Math.PI, 0);
    ctx.stroke();
    ctx.fillStyle = '#ffffff';
    roundRect(ctx, cx - 10, cy - 3, 20, 15, 3);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(cx, cy + 4, 3.2, 0, Math.PI * 2);
    ctx.fillStyle = '#8d7c5c';
    ctx.fill();
  }
  text(ctx, label, x + 64, y + 22, `bold 16px ${FONT_UI}`,
    open ? COLORS.ink : 'rgba(255,246,221,0.9)', 'left');
  text(ctx, open ? 'OPEN' : 'LOCKED', x + 64, y + 44, `bold 14px ${FONT_UI}`,
    open ? '#17703a' : COLORS.goldLight, 'left');
}

function drawBottomPanel(ctx, state) {
  const grad = ctx.createLinearGradient(0, 684, 0, 800);
  grad.addColorStop(0, COLORS.teal);
  grad.addColorStop(1, COLORS.tealDeep);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 684, 1280, 116);
  ctx.fillStyle = COLORS.gold;
  ctx.fillRect(0, 684, 1280, 4);
  text(ctx, 'INVENTORY', 24, 696, `bold 12px ${FONT_UI}`, COLORS.goldLight, 'left');
  text(ctx, 'TEMPLE LOCKS', 652, 696, `bold 12px ${FONT_UI}`, COLORS.goldLight, 'left');
  INVENTORY_SLOTS.forEach((slot, i) => {
    drawInventorySlot(ctx, slot, state.inventory[slot.id], 24 + i * 206);
  });
  const locks = lockStatus(state);
  LOCK_LABELS.forEach((label, i) => {
    drawLockPill(ctx, label, locks[i], 652 + i * 206);
  });
  text(ctx,
    'Click to explore   •   Keys:  1 2 3 turn dials   •   L lever   •   K keyhole   •   H hint   •   R restart   •   Esc close',
    640, 782, `bold 15px ${FONT_UI}`, 'rgba(255,246,221,0.92)');
}

function drawReliefOverlay(ctx) {
  ctx.fillStyle = 'rgba(58,36,16,0.45)';
  ctx.fillRect(0, 104, 1280, 580);
  const x = 270;
  const y = 138;
  const w = 740;
  const h = 452;
  ctx.fillStyle = 'rgba(0,0,0,0.3)';
  roundRect(ctx, x + 8, y + 10, w, h, 22);
  ctx.fill();
  ctx.fillStyle = '#a8742f';
  roundRect(ctx, x, y, w, h, 22);
  ctx.fill();
  const grad = ctx.createLinearGradient(0, y, 0, y + h);
  grad.addColorStop(0, '#fff6dd');
  grad.addColorStop(1, '#f3d9a4');
  ctx.fillStyle = grad;
  roundRect(ctx, x + 14, y + 14, w - 28, h - 28, 16);
  ctx.fill();
  ctx.strokeStyle = COLORS.goldDeep;
  ctx.lineWidth = 3;
  roundRect(ctx, x + 14, y + 14, w - 28, h - 28, 16);
  ctx.stroke();
  // carved diamond border
  for (let dx = x + 44; dx < x + w - 30; dx += 40) {
    for (const dy of [y + 34, y + h - 34]) {
      ctx.beginPath();
      ctx.moveTo(dx, dy - 8);
      ctx.lineTo(dx + 8, dy);
      ctx.lineTo(dx, dy + 8);
      ctx.lineTo(dx - 8, dy);
      ctx.closePath();
      ctx.fillStyle = COLORS.stoneDark;
      ctx.fill();
    }
  }
  text(ctx, 'THE SKY ORDER', 640, y + 72, `bold 40px ${FONT_TITLE}`, COLORS.ink);
  text(ctx, 'An ancient carving, hidden in plain sight:', 640, y + 108,
    `bold 19px ${FONT_UI}`, COLORS.inkSoft);
  const symbols = ['sun', 'moon', 'star'];
  symbols.forEach((symbol, i) => {
    const cx = 430 + i * 210;
    const cy = y + 226;
    const halo = ctx.createRadialGradient(cx, cy, 8, cx, cy, 104);
    halo.addColorStop(0, 'rgba(255,210,60,0.5)');
    halo.addColorStop(1, 'rgba(255,210,60,0)');
    ctx.fillStyle = halo;
    ctx.fillRect(cx - 104, cy - 104, 208, 208);
    ctx.beginPath();
    ctx.arc(cx, cy, 80, 0, Math.PI * 2);
    ctx.fillStyle = COLORS.goldDeep;
    ctx.fill();
    ctx.beginPath();
    ctx.arc(cx, cy, 72, 0, Math.PI * 2);
    ctx.fillStyle = COLORS.cream;
    ctx.fill();
    ctx.beginPath();
    ctx.arc(cx, cy, 62, 0, Math.PI * 2);
    ctx.lineWidth = 3;
    ctx.strokeStyle = COLORS.gold;
    ctx.stroke();
    drawSymbol(ctx, symbol, cx, cy, 44, SYMBOL_COLORS[symbol]);
    text(ctx, `${i + 1} · ${symbol.toUpperCase()}`, cx, cy + 112,
      `bold 28px ${FONT_UI}`, COLORS.ink);
    if (i < 2) text(ctx, '›', cx + 105, cy, `bold 52px ${FONT_UI}`, COLORS.stoneDeep);
  });
  text(ctx, 'Turn the three dials above the sun medallion in this order.',
    640, y + h - 82, `bold 20px ${FONT_UI}`, COLORS.ink);
  text(ctx, 'Click anywhere to step back', 640, y + h - 54,
    `bold 15px ${FONT_UI}`, COLORS.inkSoft);
}

function drawWinPanel(ctx, state, hover) {
  const x = 330;
  const y = 446;
  const w = 620;
  const h = 184;
  ctx.fillStyle = 'rgba(0,0,0,0.28)';
  roundRect(ctx, x + 7, y + 9, w, h, 20);
  ctx.fill();
  const grad = ctx.createLinearGradient(0, y, 0, y + h);
  grad.addColorStop(0, '#fff6dd');
  grad.addColorStop(1, '#ffe9a8');
  ctx.fillStyle = grad;
  roundRect(ctx, x, y, w, h, 20);
  ctx.fill();
  ctx.strokeStyle = COLORS.goldDeep;
  ctx.lineWidth = 4;
  roundRect(ctx, x, y, w, h, 20);
  ctx.stroke();
  drawSymbol(ctx, 'sun', x + 58, y + 52, 30, COLORS.goldDeep);
  drawSymbol(ctx, 'sun', x + w - 58, y + 52, 30, COLORS.goldDeep);
  text(ctx, 'YOU ESCAPED!', 640, y + 50, `bold 48px ${FONT_TITLE}`, COLORS.redDeep);
  const treasures = treasureCount(state);
  text(ctx,
    `Time ${formatTime(state.elapsedSeconds)}  •  ${state.moves} moves  •  Treasures ${treasures}/2${treasures === 2 ? ' ★' : ''}`,
    640, y + 92, `bold 20px ${FONT_UI}`, COLORS.ink);
  drawButton(ctx, BUTTONS.playAgain, hover.button === 'playAgain', COLORS.gold, COLORS.ink);
}

function drawTooltip(ctx, hover) {
  if (!hover.label || hover.overlayOpen) return;
  ctx.font = `bold 15px ${FONT_UI}`;
  const w = ctx.measureText(hover.label).width + 26;
  const x = Math.min(Math.max(hover.mouseX - w / 2, 8), 1280 - w - 8);
  const y = Math.max(hover.mouseY - 48, 112);
  ctx.fillStyle = 'rgba(42,26,10,0.92)';
  roundRect(ctx, x, y, w, 32, 9);
  ctx.fill();
  ctx.strokeStyle = COLORS.gold;
  ctx.lineWidth = 2;
  roundRect(ctx, x, y, w, 32, 9);
  ctx.stroke();
  text(ctx, hover.label, x + w / 2, y + 17, `bold 15px ${FONT_UI}`, COLORS.cream);
}

export function drawHud(ctx, state, hover) {
  drawTopBar(ctx, state, hover);
  drawObjectiveBar(ctx, state);
  drawBottomPanel(ctx, state);
  if (state.overlay === 'relief') drawReliefOverlay(ctx);
  if (state.overlay === 'won' || (state.won && state.doorProgress > 0.85)) {
    drawWinPanel(ctx, state, hover);
  }
  drawTooltip(ctx, hover);
}
