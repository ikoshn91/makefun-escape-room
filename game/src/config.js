// Kuil Nusantara — palette, layout and hotspot geometry for the 1280x800 stage.
// Everything is drawn in bright daylight: warm sandstone, glowing gold,
// fresh tropical green, sky blue and red-orange flower / cloth accents.

export const STAGE = { width: 1280, height: 800 };

export const COLORS = {
  skyTop: '#5ec8f2',
  skyLow: '#cdeffd',
  sunbeam: 'rgba(255, 226, 130, 0.20)',
  wallLight: '#f3d9a4',
  wall: '#e8c284',
  wallShade: '#d9a95f',
  wallLine: '#b98344',
  stoneLight: '#f7e3b0',
  stone: '#e2b96f',
  stoneDark: '#a8742f',
  stoneDeep: '#7c5220',
  doorStone: '#c98f45',
  doorPanel: '#b57a33',
  gold: '#ffc21f',
  goldLight: '#ffe27a',
  goldDeep: '#d98a00',
  bronze: '#9a5a24',
  red: '#d63a2a',
  redDeep: '#a81f16',
  orange: '#ff7a1a',
  leaf: '#2fae4e',
  leafLight: '#63d96b',
  leafDark: '#17703a',
  teal: '#0e7c86',
  tealDeep: '#0a4f5c',
  cream: '#fff6dd',
  parchment: '#ffedb8',
  ink: '#3a2410',
  inkSoft: '#6b4a22',
  jade: '#17c98b',
  flame: '#ff9a1f',
  flameCore: '#ffe98a',
};

export const FONT_TITLE = "Georgia, 'Times New Roman', serif";
export const FONT_UI = "Verdana, Geneva, 'DejaVu Sans', sans-serif";

// Room geometry. The play room sits between the objective bar and the
// inventory panel; one frontal, iconic chamber fills the whole frame.
export const ROOM = {
  top: 104,
  floorTop: 566,
  bottom: 684,
  door: { x: 492, y: 196, w: 296, h: 372 },
  medallion: { x: 640, y: 292, r: 60 },
  dials: [
    { x: 538, y: 158, r: 36 },
    { x: 640, y: 158, r: 36 },
    { x: 742, y: 158, r: 36 },
  ],
  boltY: 392,
  keyhole: { x: 640, y: 466, r: 30 },
  relief: { x: 104, y: 206, w: 168, h: 158 },
  altar: { x: 84, y: 486, w: 212, h: 96 },
  keyOnAltar: { x: 190, y: 462 },
  statueLeft: { x: 356, baseY: 584 },
  statueRight: { x: 924, baseY: 584 },
  torchLeft: { x: 448, y: 318 },
  torchRight: { x: 832, y: 318 },
  lever: { x: 1062, y: 500 },
  potRight: { x: 1158, y: 556 },
};

// HUD buttons (top bar) and the win panel button.
export const BUTTONS = {
  hint: { x: 1024, y: 12, w: 112, h: 40, label: 'HINT' },
  restart: { x: 1148, y: 12, w: 120, h: 40, label: 'RESTART' },
  playAgain: { x: 540, y: 558, w: 200, h: 52, label: 'PLAY AGAIN' },
};

// Clickable hotspots, checked in order (small, precise targets first).
// `id` values are handled in input.js; labels feed the hover tooltip.
export const HOTSPOTS = [
  { id: 'dial0', label: 'Glyph dial 1 — click to turn', x: 502, y: 122, w: 72, h: 72 },
  { id: 'dial1', label: 'Glyph dial 2 — click to turn', x: 604, y: 122, w: 72, h: 72 },
  { id: 'dial2', label: 'Glyph dial 3 — click to turn', x: 706, y: 122, w: 72, h: 72 },
  { id: 'keyhole', label: 'Golden keyhole', x: 600, y: 426, w: 80, h: 84 },
  { id: 'altarKey', label: 'Golden Key on the altar', x: 118, y: 424, w: 150, h: 76 },
  { id: 'relief', label: 'Carved relief — read the clue', x: 104, y: 206, w: 168, h: 158 },
  { id: 'lever', label: 'Bronze lever', x: 985, y: 404, w: 168, h: 180 },
  { id: 'potRight', label: 'Clay pot — peek inside', x: 1104, y: 500, w: 108, h: 92 },
  { id: 'torchLeft', label: 'Torch — stir the flame', x: 416, y: 252, w: 64, h: 120 },
  { id: 'torchRight', label: 'Torch — stir the flame', x: 800, y: 252, w: 64, h: 120 },
  { id: 'statueLeft', label: 'Guardian statue — ask for wisdom', x: 296, y: 268, w: 120, h: 316 },
  { id: 'statueRight', label: 'Guardian statue — ask for wisdom', x: 864, y: 268, w: 120, h: 316 },
  { id: 'altar', label: 'Offering altar', x: 84, y: 486, w: 212, h: 96 },
];

export const SYMBOLS = ['sun', 'moon', 'star', 'leaf', 'wave'];
export const DIAL_SOLUTION = ['sun', 'moon', 'star'];

export const STATUE_WISDOM = [
  'The left guardian whispers: "Read the relief before you turn the dials."',
  'The right guardian rumbles: "Gold opens gold — but only after the bolt slides."',
  'A guardian smiles: "Firelight hides green treasure. Stir a torch."',
  'A guardian nods: "A humble clay pot may hold a shining coin."',
];

export const INVENTORY_SLOTS = [
  { id: 'key', label: 'Golden Key' },
  { id: 'coin', label: 'Sun Coin' },
  { id: 'gem', label: 'Jade Gem' },
];

export const LOCK_LABELS = ['1  Glyph Dial', '2  Lever Bolt', '3  Golden Key'];
