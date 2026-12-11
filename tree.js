'use strict';

const get = (id) => document.getElementById(id);
const canvas = get('scene');
const ctx = canvas.getContext('2d');
const scene = document.querySelector('.experience');
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const mobile = matchMedia('(max-width: 720px)');
const TAU = Math.PI * 2;
const random = (min, max) => min + Math.random() * (max - min);
const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
const colors = ['#ffdb85', '#ffec9e', '#fff3be', '#fff7d4', '#dcad5f', '#eac584'];
const bulbColors = ['#fff1b4', '#ffc969', '#fc827a', '#fff6c8', '#a4ddff'];
const opening = get('opening');
const frame = document.querySelector('.frame');
const openingDuration = 4.25;
const mobileNeedleCount = 7600;
const photoLimit = 18;
const orbitFrameCount = 8;
const minPitch = -.13;
const maxPitch = Math.PI / 2 - .018;

let width, height, centerX, topY, treeHeight, pixelRatio, stageTop, stageHeight;
let rotation = .35;
let pitch = .17;
let cameraTurn = 0;
let zoom = 1;
let lightPulse = 0;
let musicRhythm = 0;
let previousTime = 0;
let elapsed = 0;
let openingTime = 0;
let openingFinished = reducedMotion.matches;
let stageMix = openingFinished ? 1 : 0;
let scatter = 0;
let scatterClock = 0;
let scatterUntil = 0;
let scatterAngle = 0;
let scatterTravel = 0;
let handScatter = false;
let drag = null;
let previewImages = [];
let visiblePhotos = [];
let currentPhoto = 0;
let focusedSlot = null;
const photoFrameMotion = new Map();
const foregroundFrames = [];

function radiusAt(t, angle) {
  const tier = (t * 8.5) % 1;
  const branch = .84 + .16 * tier + .05 * Math.cos(angle * 9 + t * 35);
  return .365 * Math.pow(t, .90) * branch;
}

function point(t, angle, radius) {
  return { x: Math.cos(angle) * radius, y: t, z: Math.sin(angle) * radius };
}

function scatterPosition() {
  return point(random(-.16, 1.12), random(0, TAU), .13 + Math.sqrt(Math.random()) * 1.02);
}

function explosionDirection() {
  const y = random(-1, 1);
  const direction = point(y, random(0, TAU), Math.sqrt(1 - y * y));
  const radius = random(.60, .72);
  return { x: direction.x * radius, y: direction.y * radius, z: direction.z * radius };
}

const needles = Array.from({ length: 12000 }, (_, index) => {
  const t = .02 + .98 * Math.pow(Math.random(), .77);
  const angle = random(0, TAU);
  const radius = radiusAt(t, angle) * random(.48, 1.09);
  return {
    p: {},
    gather: 1,
    needle: {
      ...point(t + random(-.007, .007), angle, radius),
      colorIndex: Math.floor(random(0, colors.length)),
      size: random(.85, 2.45),
      phase: random(0, TAU),
      glow: index % 6 === 0,
      loose: scatterPosition(),
      burst: explosionDirection()
    }
  };
});

const ribbon = Array.from({ length: 485 }, (_, index) => {
  const t = .05 + .95 * index / 485;
  const angle = t * TAU * 5.4;
  return point(t, angle, .365 * Math.pow(t, .90));
});

const baubles = Array.from({ length: 320 }, (_, index) => {
  const t = random(.17, .98);
  const angle = index * 2.39996;
  return {
    ...point(t, angle, radiusAt(t, angle) * random(.89, 1.11)),
    size: random(.007, .018) * (.64 + t * .48),
    color: index % 3,
    box: index % 2 === 0,
    rotation: random(0, TAU),
    tilt: random(0, TAU),
    burst: explosionDirection()
  };
});

const snow = Array.from({ length: 740 }, () => ({
  x: Math.random(), y: Math.random(), phase: random(0, TAU),
  speed: random(.009, .043), size: random(.5, 2.6), light: random(.18, .89)
}));

const floorDust = Array.from({ length: 275 }, () => ({
  ...point(1.009, random(0, TAU), Math.sqrt(Math.random()) * .67),
  size: random(.45, 1.45), phase: random(0, TAU)
}));

function gradientSprite(size, stops) {
  const sprite = document.createElement('canvas');
  sprite.width = sprite.height = size;
  const brush = sprite.getContext('2d');
  const middle = size / 2;
  const gradient = brush.createRadialGradient(middle, middle, 0, middle, middle, middle);
  for (const [offset, color] of stops) gradient.addColorStop(offset, color);
  brush.fillStyle = gradient;
  brush.fillRect(0, 0, size, size);
  return sprite;
}

const amberGlow = gradientSprite(64, [
  [0, '#fff7d0'], [.13, '#ffd394'], [.35, '#e6a65150'], [1, '#e29e4500']
]);
const particleLights = colors.map((color) => gradientSprite(32, [
  [0, '#fffbdc'], [.28, color], [.38, color + 'db'], [.56, color + '58'], [1, color + '00']
]));
const snowGlow = gradientSprite(48, [
  [0, '#ffffff'], [.19, '#e8f3e6d9'], [.44, '#d6e5db50'], [1, '#c1d6d100']
]);
const ornaments = [
  ['#fff7cc', '#a46c20', '#140c0a'],
  ['#fff0c4', '#bd7d25', '#26140a'],
  ['#fff2d0', '#96651e', '#201108']
].map(([highlight, main, shade]) => {
  const sprite = document.createElement('canvas');
  sprite.width = sprite.height = 48;
  const brush = sprite.getContext('2d');
  const gradient = brush.createRadialGradient(17, 16, 1, 25, 26, 20);
  gradient.addColorStop(0, highlight);
  gradient.addColorStop(.22, main);
  gradient.addColorStop(.56, shade);
  gradient.addColorStop(.82, main);
  gradient.addColorStop(1, shade);
  brush.fillStyle = gradient;
  brush.fillRect(20, 2, 8, 8);
  brush.beginPath();
  brush.arc(24, 25, 19, 0, TAU);
  brush.fill();
  brush.strokeStyle = '#ffdfa14f';
  brush.stroke();
  return sprite;
});

function resize() {
  const bounds = canvas.getBoundingClientRect();
  width = bounds.width;
  height = bounds.height;
  pixelRatio = Math.min(devicePixelRatio || 1, 1.75);
  canvas.width = Math.round(width * pixelRatio);
  canvas.height = Math.round(height * pixelRatio);
  ctx.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);

  const immersive = document.fullscreenElement === scene || scene.classList.contains('immersive');
  centerX = width * .5;
  if (mobile.matches && !immersive) {
    const start = document.querySelector('.greeting').getBoundingClientRect().bottom - bounds.top + 29;
    const end = document.querySelector('.bottom-bar').getBoundingClientRect().top - bounds.top - 30;
    stageHeight = Math.min(Math.max(150, end - start), width * 1.19);
    stageTop = (start + end - stageHeight) / 2;
  } else {
    stageHeight = Math.min(height * .835, width * .83);
    stageTop = height * .50 - stageHeight * .49;
  }
  setSceneSize();
}

function setSceneSize() {
  const smaller = Math.min(height * .49, width * .97);
  treeHeight = smaller + (stageHeight - smaller) * stageMix;
  const openingTop = height * .67 - smaller;
  topY = openingTop + (stageTop - openingTop) * stageMix;
}

function cameraView() {
  const angle = rotation + cameraTurn + scatterAngle;
  const overhead = smoothStep((pitch - .51) / .95);
  const cosPitch = Math.cos(pitch);
  const pullback = 1 - overhead * (mobile.matches ? .18 : .33);
  const scale = Math.min(treeHeight * zoom * pullback, width * 1.09 / Math.max(overhead, .01));
  return {
    cos: Math.cos(angle), sin: Math.sin(angle),
    cosPitch, sinPitch: Math.sin(pitch),
    overhead, scale, midY: topY + treeHeight * (.5 - overhead * cosPitch * .43)
  };
}

function project(p, view, mix = 0, spread = 1, screen = {}, burst = 0) {
  const x0 = p.x + (mix ? (p.loose.x * spread - p.x) * mix : 0) + (burst ? p.burst.x * burst : 0);
  const y0 = p.y + (mix ? (p.loose.y - p.y) * mix : 0) + (burst ? p.burst.y * burst : 0) - .5;
  const z0 = p.z + (mix ? (p.loose.z * spread - p.z) * mix : 0) + (burst ? p.burst.z * burst : 0);
  const turnedZ = x0 * view.sin + z0 * view.cos;
  const z = turnedZ * view.cosPitch - y0 * view.sinPitch;
  const depth = 1 / (1 - z * .24);
  screen.x = centerX + (x0 * view.cos - z0 * view.sin) * view.scale * depth;
  screen.y = view.midY + (y0 * view.cosPitch + turnedZ * view.sinPitch) * view.scale * depth;
  screen.depth = depth;
  screen.z = z;
  return screen;
}

function spriteAt(sprite, x, y, size) {
  ctx.drawImage(sprite, x - size / 2, y - size / 2, size, size);
}

function shape(fill, points) {
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.moveTo(...points[0]);
  for (let index = 1; index < points.length; index++) ctx.lineTo(...points[index]);
  ctx.closePath();
  ctx.fill();
}

function drawStar(view) {
  const center = { x: 0, y: -.028, z: 0 };
  const { x, y, depth } = project(center, view);
  const radius = clamp(view.scale * .044 * depth, 12, 32) * (1 + musicRhythm * .12);
  ctx.globalAlpha = .79 + lightPulse * .1 + musicRhythm * .11;
  spriteAt(amberGlow, x, y, radius * 8.6);
  ctx.globalAlpha = .7 + .15 * Math.sin(elapsed * 2);
  shape('#ffe1a2', [[x - radius * 2.35, y], [x, y - 1], [x + radius * 2.35, y], [x, y + 1]]);
  shape('#ffe1a2', [[x, y - radius * 1.8], [x + 1.4, y], [x, y + radius * 1.76], [x - 1.4, y]]);
  ctx.globalAlpha = 1;

  const starAngle = elapsed * .92 + .36;
  const cos = Math.cos(starAngle);
  const sin = Math.sin(starAngle);
  const lean = .33 - view.overhead * .19;
  const leanCos = Math.cos(lean);
  const leanSin = Math.sin(lean);
  const worldRadius = radius / (view.scale * depth);
  const vertices = [-1, 1].map((side) => {
    const offset = side * worldRadius * .13;
    return Array.from({ length: 11 }, (_, index) => {
      const angle = index * Math.PI / 5 - Math.PI / 2;
      const r = index === 10 ? 0 : worldRadius * (index % 2 ? .43 : 1);
      const across = Math.cos(angle) * r;
      const vertical = Math.sin(angle) * r;
      const outward = offset * leanCos - vertical * leanSin;
      return project({
        x: across * cos - outward * sin,
        y: center.y + vertical * leanCos + offset * leanSin,
        z: across * sin + outward * cos
      }, view);
    });
  });

  const facets = ['#fff5cb', '#ffcf76', '#f7d38e', '#fff0bf'];
  const faces = [];
  for (let i = 0; i < 10; i++) {
    const next = (i + 1) % 10;
    faces.push(
      { color: '#efb74f', vertices: [vertices[0][i], vertices[0][next], vertices[1][next], vertices[1][i]] },
      { color: facets[i % facets.length], vertices: [vertices[0][10], vertices[0][i], vertices[0][next]] },
      { color: facets[(i + 2) % facets.length], vertices: [vertices[1][10], vertices[1][i], vertices[1][next]] }
    );
  }
  for (const face of faces) {
    face.depth = face.vertices.reduce((sum, vertex) => sum + vertex.z, 0) / face.vertices.length;
  }
  faces.sort((a, b) => a.depth - b.depth);
  for (const face of faces) {
    shape(face.color, face.vertices.map((vertex) => [vertex.x, vertex.y]));
  }
  if (view.overhead > .02) {
    ctx.globalAlpha = view.overhead * .84;
    spriteAt(amberGlow, x, y, radius * 2.2);
    ctx.globalAlpha = 1;
  }
}

function drawSnow() {
  const count = mobile.matches ? 440 : snow.length;
  for (let index = 0; index < count; index++) {
    const flake = snow[index];
    const x = (flake.x * 1.12 - .06) * width + Math.sin(elapsed * .42 + flake.phase) * (5 + flake.size * 8);
    const y = ((flake.y + elapsed * flake.speed) % 1) * height;
    ctx.globalAlpha = flake.light;
    if (flake.size > 1.7) spriteAt(snowGlow, x, y, flake.size * 5.4);
    else {
      ctx.fillStyle = '#dfede2';
      ctx.fillRect(x, y, flake.size, flake.size);
    }
  }
}

const floorGlow = gradientSprite(96, [
  [0, '#ffe8b3'], [.34, '#d3b5a8c9'], [.62, '#71778e9c'], [1, '#59648700']
]);
const snowPlatform = gradientSprite(256, [
  [0, '#e7d5b9'], [.55, '#c9bca9'], [.987, '#a9a6ab'], [1, '#a9a6ab00']
]);
const darkPlatform = gradientSprite(256, [
  [0, '#433935'], [.40, '#3b3433'], [.99, '#363334'], [1, '#36333400']
]);
const overheadGround = gradientSprite(256, [
  [0, '#2b2b33'], [.42, '#272832'], [.75, '#1a1b23'], [.97, '#0c0d120c'], [1, '#08091000']
]);
const stageShadow = gradientSprite(96, [
  [0, '#283451b7'], [.44, '#3d4b765c'], [.73, '#495d7f2d'], [1, '#32476c00']
]);
const ornamentShadow = gradientSprite(32, [
  [0, '#18293a9a'], [.48, '#263d5d70'], [.72, '#334a681f'], [1, '#334a6800']
]);
const groundCenter = { x: 0, y: 1.025, z: 0 };

function platformSpan(view, ground) {
  const full = Math.min(view.scale * 1.65 * ground.depth, width * 1.45);
  const safe = Math.min(width * .88, height * (mobile.matches ? .74 : .58),
    2 * Math.max(0, Math.min(ground.y, height - ground.y) - 22) / Math.max(.08, view.sinPitch)) * zoom;
  const fit = smoothStep((view.sinPitch - .39) / .45);
  return full + (Math.min(full, safe) - full) * fit;
}

function drawWinterFloor(view, ground) {
  if (stageMix < .01) return;
  const overhead = Math.max(0, view.sinPitch);
  const span = platformSpan(view, ground);
  ctx.save();
  ctx.globalAlpha = stageMix * view.overhead;
  spriteAt(overheadGround, centerX, view.midY, Math.hypot(width, height) * 1.16);
  ctx.restore();
  ctx.save();
  ctx.translate(ground.x, ground.y + height * .13 * view.cosPitch);
  ctx.scale(1, .32);
  ctx.globalAlpha = .79 * stageMix * view.cosPitch;
  spriteAt(floorGlow, 0, 0, Math.max(width * 1.42, treeHeight * 2.95));
  ctx.restore();
  ctx.save();
  ctx.translate(ground.x, ground.y);
  ctx.scale(1, Math.max(.08, overhead));
  ctx.globalAlpha = stageMix * view.overhead;
  spriteAt(darkPlatform, 0, 0, span);
  ctx.globalAlpha = stageMix * (.21 + .79 * overhead) * (1 - view.overhead);
  spriteAt(snowPlatform, 0, 0, span);
  ctx.globalAlpha = view.overhead * .62 * stageMix;
  spriteAt(stageShadow, span * .028, span * .04, span * .27);
  ctx.restore();
}

const gifts = [
  { x: -.36, y: .01, size: .078, color: ['#b85340', '#70282a', '#da7c59'] },
  { x: -.24, y: .042, size: .055, color: ['#9f763f', '#65502b', '#d4ab64'] },
  { x: -.44, y: .061, size: .045, color: ['#626f56', '#344238', '#859377'] },
  { x: .33, y: .026, size: .068, color: ['#626f56', '#344238', '#859377'] },
  { x: .42, y: .058, size: .046, color: ['#ad533c', '#70282a', '#d68159'] }
];
const boxPalettes = [
  ['#982d32', '#541f22', '#c04a40'],
  ['#2d4835', '#192d23', '#466b4b'],
  ['#203943', '#142831', '#466471']
];
const cubeCorners = [
  [-1, -1, -1], [1, -1, -1], [1, 1, -1], [-1, 1, -1],
  [-1, -1, 1], [1, -1, 1], [1, 1, 1], [-1, 1, 1]
];
const cubeFaces = [
  [1, [0, 1, 2, 3]], [0, [4, 5, 6, 7]], [2, [0, 1, 5, 4]],
  [1, [3, 2, 6, 7]], [1, [0, 3, 7, 4]], [0, [1, 2, 6, 5]]
];

function drawOrnamentBox(view, ornament, center, burst) {
  const yaw = ornament.rotation + elapsed * .24;
  const tilt = ornament.tilt + elapsed * .19;
  const cosYaw = Math.cos(yaw);
  const sinYaw = Math.sin(yaw);
  const cosTilt = Math.cos(tilt);
  const sinTilt = Math.sin(tilt);
  const size = ornament.size * .89;
  const x0 = ornament.x + ornament.burst.x * burst;
  const y0 = ornament.y + ornament.burst.y * burst;
  const z0 = ornament.z + ornament.burst.z * burst;
  const vertices = cubeCorners.map(([x, y, z]) => {
    const vertical = y * cosTilt - z * sinTilt;
    const depth = y * sinTilt + z * cosTilt;
    return project({
      x: x0 + (x * cosYaw - depth * sinYaw) * size,
      y: y0 + vertical * size,
      z: z0 + (x * sinYaw + depth * cosYaw) * size
    }, view);
  });
  for (const [shade, face] of cubeFaces) {
    const corners = face.map((index) => vertices[index]);
    if (corners.reduce((sum, p) => sum + p.z, 0) / 4 < center.z) continue;
    shape(boxPalettes[ornament.color][shade], corners.map((point) => [point.x, point.y]));
  }
}

function drawGift(gift, view, ground) {
  const z = .12 + gift.y * 4;
  const maxRadius = platformSpan(view, ground) * .43 / (view.scale * ground.depth);
  const inset = 1 - view.overhead * (1 - Math.min(1, maxRadius / Math.hypot(gift.x, z)));
  const p = project({ x: gift.x * inset, y: 1, z: z * inset }, view);
  drawBox(p.x, p.y, view.scale * p.depth * gift.size, gift.color, true, view);
}

function drawBox(x, y, size, [front, side, lid], wrapped, view) {
  const left = x - size * .5;
  const right = x + size * .5;
  const lean = size * view.sin * .29;
  const rise = size * (.23 + Math.max(0, view.sinPitch) * .66);
  const top = y - size * .68 * view.cosPitch;
  shape(front, [[left, top], [right, top], [right, y], [left, y]]);
  const edge = lean < 0 ? left : right;
  shape(side, [[edge, top], [edge + lean, top - rise], [edge + lean, y - rise], [edge, y]]);
  shape(lid, [[left, top], [left + lean, top - rise], [right + lean, top - rise], [right, top]]);
  if (wrapped) {
    const band = size * .055;
    shape('#d9b678', [[x - band, top], [x + band, top], [x + band, y], [x - band, y]]);
    shape('#eed7a1', [[x - band, top], [x + band, top], [x + lean + band, top - rise], [x + lean - band, top - rise]]);
    ctx.strokeStyle = '#efcf95';
    ctx.lineWidth = Math.max(1, size * .033);
    ctx.beginPath();
    ctx.ellipse(x + lean * .5 - size * .09, top - rise * .64, size * .15, size * .065, .4, 0, TAU);
    ctx.ellipse(x + lean * .5 + size * .09, top - rise * .64, size * .15, size * .065, -.45, 0, TAU);
    ctx.stroke();
  }
}

function drawGround(view, ground, ornamentCount, burst) {
  const scale = view.scale * ground.depth;
  const tilt = Math.max(.06, Math.abs(view.sinPitch));
  ctx.save();
  ctx.translate(ground.x, ground.y);
  ctx.scale(1, tilt);
  ctx.globalAlpha = .68 - view.overhead * .57;
  spriteAt(amberGlow, 0, 0, scale * (1.52 - view.overhead * 1.07));
  ctx.restore();

  const screen = {};
  for (const dust of floorDust) {
    project(dust, view, 0, 1, screen);
    ctx.globalAlpha = (.24 + .18 * Math.sin(elapsed * 1.45 + dust.phase)) * (1 - Math.abs(dust.x));
    ctx.fillStyle = '#efd09e';
    ctx.fillRect(screen.x, screen.y, dust.size, dust.size);
  }
  ctx.globalAlpha = .52 * (1 - view.overhead);
  ctx.strokeStyle = '#cba673';
  ctx.lineWidth = .7;
  ctx.beginPath();
  ctx.ellipse(ground.x, ground.y, scale * .5, scale * .5 * tilt, 0, 0, TAU);
  ctx.stroke();
  if (view.overhead > .03 && stageMix > .03) {
    const radius = platformSpan(view, ground) * .465;
    ctx.globalAlpha = stageMix * view.overhead * .65;
    for (let index = 0; index < ornamentCount; index++) {
      const ornament = baubles[index];
      const x = ornament.x + ornament.burst.x * burst;
      const z = ornament.z + ornament.burst.z * burst;
      project({ x, y: groundCenter.y, z }, view, 0, 1, screen);
      if (Math.hypot(screen.x - ground.x, screen.y - ground.y) < radius) {
        const spread = 1.07 - ornament.y * .57;
        spriteAt(ornamentShadow, screen.x + scale * spread * .032, screen.y + scale * spread * .043,
          scale * (ornament.size * 2.9 + spread * .027));
      }
    }
  }
  ctx.globalAlpha = 1;
}

const depthLayers = Array.from({ length: 12 }, () => []);
const frameHeights = [.34, .68, .43, .23, .58, .77, .48, .62];
const frameColors = ['#21364c', '#472932', '#1f413a'];

function smoothStep(value) {
  const t = clamp(value, 0, 1);
  return t * t * (3 - 2 * t);
}

function openingGather(t) {
  return openingFinished ? 1 : smoothStep((openingTime - .3 - (1 - t) * 2.1) / .87);
}

function queuePhotoFrames(view, ground, delta) {
  if (stageMix < .02) return;
  const entries = new Map(previewImages.map((photo, index) => [photo.slot, { photo, index }]));
  const slots = new Set([...frameHeights.keys(), ...entries.keys()]);
  const ringRadius = platformSpan(view, ground) * .43 / view.scale;
  const focusedHeight = Math.min(height * .365, width * .41 * 1.19);
  for (const slot of slots) {
    const angle = .34 + slot * TAU / orbitFrameCount + (slot >= orbitFrameCount ? .29 : 0) + elapsed * .05;
    const t = slot < orbitFrameCount ? frameHeights[slot] : .26 + (slot - orbitFrameCount) * .057;
    const radius = Math.min(
      (slot < orbitFrameCount ? .56 : .46) * (1 - view.overhead) + (ringRadius - (slot < orbitFrameCount ? 0 : .07)) * view.overhead,
      width * .41 / view.scale
    );
    const world = point(t, angle, radius);
    const p = project(world, view);
    const halfWidth = clamp(view.scale * .047, 14, 48) / view.scale;
    const halfHeight = halfWidth * 1.19;
    const side = project({ x: world.x - Math.sin(angle) * halfWidth, y: t, z: world.z + Math.cos(angle) * halfWidth }, view);
    const cardLean = .38 * (1 - view.overhead * .95);
    const bottom = project({
      x: world.x - Math.cos(angle) * halfHeight * cardLean,
      y: t + halfHeight, z: world.z - Math.sin(angle) * halfHeight * cardLean
    }, view);
    let a = side.x - p.x;
    let b = side.y - p.y;
    let c = bottom.x - p.x;
    let d = bottom.y - p.y;
    const determinant = a * d - b * c;
    if (determinant < 0) { a = -a; b = -b; }
    if (view.overhead > .5 && Math.abs(determinant) < Math.hypot(a, b) * 2.3) {
      const thickness = 2.3 / Math.max(1, Math.hypot(a, b));
      c = -b * thickness;
      d = a * thickness;
    }
    const target = Number(slot === focusedSlot);
    const previous = photoFrameMotion.get(slot) || 0;
    const progress = reducedMotion.matches ? target : previous + (target - previous) * (1 - Math.exp(-8 * delta));
    if (target || progress > .004) photoFrameMotion.set(slot, progress);
    else photoFrameMotion.delete(slot);
    const focus = smoothStep(progress);
    let x = p.x;
    let y = p.y;
    if (focus > .002) {
      x += (centerX - x) * focus;
      y += (view.midY - y) * focus;
      a += (focusedHeight / 1.19 - a) * focus;
      b *= 1 - focus;
      c *= 1 - focus;
      d += (focusedHeight - d) * focus;
    }
    if (Math.abs(a * d - b * c) < 15) continue;
    const card = { x, y, a, b, c, d, slot, focus, ...entries.get(slot) };
    if (focus > .002) foregroundFrames.push(card);
    else depthLayers[clamp(Math.floor((p.z + .51) * 12), 0, 11)].push({ p, card });
  }
}

function drawPhotoFrame(card, depth) {
  const { x, y, a, b, c, d, slot, photo, focus } = card;
  ctx.save();
  ctx.globalAlpha = stageMix * clamp(.86 + depth * .24 + focus * .14, .6, 1);
  ctx.transform(a, b, c, d, x, y);
  ctx.strokeStyle = '#674723';
  ctx.lineWidth = .11;
  ctx.strokeRect(-.91, -.92, 1.96, 1.96);
  if (focus > .002) {
    const gold = ctx.createLinearGradient(-1, -1, .48, 1);
    gold.addColorStop(0, '#fff4b1');
    gold.addColorStop(.38, '#e7b649');
    gold.addColorStop(.63, '#8b511c');
    gold.addColorStop(.87, '#5c351e');
    gold.addColorStop(1, '#e7b96b');
    ctx.strokeStyle = gold;
  } else ctx.strokeStyle = '#d3aa6b';
  ctx.lineWidth = .15;
  ctx.strokeRect(-.925, -.925, 1.85, 1.85);
  ctx.strokeStyle = '#3d2a1e';
  ctx.lineWidth = .055;
  ctx.strokeRect(-.838, -.838, 1.676, 1.676);
  if (photo) {
    const image = photo.image;
    const orbitWidth = Math.min(image.naturalWidth, image.naturalHeight / 1.19);
    const cropWidth = orbitWidth + (image.naturalWidth - orbitWidth) * focus;
    const cropHeight = orbitWidth * 1.19 + (image.naturalHeight - orbitWidth * 1.19) * focus;
    const ratio = cropWidth * 1.19 / cropHeight;
    const contentWidth = 1.68 * Math.min(1, ratio);
    const contentHeight = 1.68 * Math.min(1, 1 / ratio);
    ctx.fillStyle = '#151622';
    ctx.fillRect(-.84, -.84, 1.68, 1.68);
    ctx.drawImage(image, (image.naturalWidth - cropWidth) / 2, (image.naturalHeight - cropHeight) / 2,
      cropWidth, cropHeight, -contentWidth / 2, -contentHeight / 2, contentWidth, contentHeight);
  } else {
    ctx.fillStyle = frameColors[slot % frameColors.length];
    const frameAlpha = ctx.globalAlpha;
    ctx.globalAlpha = frameAlpha * (.19 + focus * .16);
    ctx.fillRect(-.84, -.84, 1.68, 1.68);
    ctx.globalAlpha = frameAlpha;
    ctx.strokeStyle = '#eac88f';
    ctx.lineWidth = .035;
    ctx.beginPath();
    ctx.arc(0, 0, .34, 0, TAU);
    ctx.moveTo(0, -.19);
    ctx.lineTo(.13, 0);
    ctx.lineTo(0, .19);
    ctx.lineTo(-.13, 0);
    ctx.closePath();
    ctx.stroke();
  }
  ctx.restore();
  visiblePhotos.push(card);
}

function drawTree(view, ground, delta) {
  const scale = view.scale;
  const dotScale = (scale / 530) ** .65;
  const dots = mobile.matches ? mobileNeedleCount : needles.length;
  const ornamentCount = mobile.matches ? 160 : baubles.length;
  const burst = scatter * (1 + musicRhythm * .22);
  const idleOverhead = view.overhead * (1 - scatter);
  drawGround(view, ground, ornamentCount, burst);
  ctx.globalAlpha = stageMix * .84;
  const trunkTop = project({ x: 0, y: .87, z: 0 }, view);
  shape('#3a261e', [
    [ground.x - scale * .035, ground.y],
    [trunkTop.x - scale * .018, trunkTop.y],
    [trunkTop.x + scale * .018, trunkTop.y],
    [ground.x + scale * .035, ground.y]
  ]);

  for (const layer of depthLayers) layer.length = 0;
  for (let index = 0; index < dots; index++) {
    const entry = needles[index];
    const { p, needle } = entry;
    entry.gather = openingFinished ? 1 : openingGather(needle.y + .035 * Math.sin(needle.phase));
    const spread = openingFinished ? 1 : .53 + .16 * Math.sin(needle.phase + elapsed * .8);
    if (scatterTravel > .007 && needle.glow) {
      entry.lastX = p.x;
      entry.lastY = p.y;
    }
    project(needle, view, 1 - entry.gather, spread, p, burst);
    if (p.x < -25 || p.x > width + 25 || p.y < -25 || p.y > height + 25) continue;
    depthLayers[clamp(Math.floor((p.z + .51) * 12), 0, 11)].push(entry);
  }

  for (let index = 0; index < ribbon.length; index++) {
    const p = project(ribbon[index], view);
    const gather = openingGather(ribbon[index].y);
    depthLayers[clamp(Math.floor((p.z + .51) * 12), 0, 11)].push({ p, ribbonIndex: index, gather });
  }
  for (let index = 0; index < ornamentCount; index++) {
    const ornament = baubles[index];
    const p = project(ornament, view, 0, 1, undefined, burst);
    depthLayers[clamp(Math.floor((p.z + .51) * 12), 0, 11)].push({ p, ornament });
  }

  visiblePhotos = [];
  foregroundFrames.length = 0;
  queuePhotoFrames(view, ground, delta);
  if (scatterTravel > .007 && !reducedMotion.matches) {
    ctx.globalAlpha = clamp(scatterTravel * 4, .04, .28);
    ctx.strokeStyle = '#ffdc9b';
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (const layer of depthLayers) {
      for (const entry of layer) {
        if (!entry.needle?.glow || entry.lastX === undefined) continue;
        const dx = entry.p.x - entry.lastX;
        const dy = entry.p.y - entry.lastY;
        const tail = Math.min(1.5, 11 / Math.max(1, Math.hypot(dx, dy)));
        ctx.moveTo(entry.p.x - dx * tail, entry.p.y - dy * tail);
        ctx.lineTo(entry.p.x, entry.p.y);
      }
    }
    ctx.stroke();
  }

  for (const layer of depthLayers) {
    for (const { p, needle, ribbonIndex, ornament, card, gather } of layer) {
      if (needle) {
        const twinkle = .78 + .22 * Math.sin(needle.phase + elapsed * (1.65 + scatter));
        const size = needle.size * dotScale * p.depth;
        ctx.globalAlpha = clamp((.88 + p.z * .25) * twinkle * (.29 + .71 * gather) * (1 - idleOverhead * .27), 0, 1);
        spriteAt(particleLights[needle.colorIndex], p.x, p.y, size * (2.25 + view.overhead * .34));
        if (needle.glow) {
          ctx.globalAlpha = (.58 + lightPulse * .24 + musicRhythm * .18) * twinkle * (.43 + .57 * gather) * (1 - idleOverhead * .56);
          spriteAt(amberGlow, p.x, p.y, 5 + size * 5.5);
        }
      } else if (ornament) {
        if (stageMix < .02) continue;
        const size = ornament.size * scale * 2 * p.depth;
        ctx.globalAlpha = stageMix * clamp(.91 + p.z * .24, 0, 1);
        if (ornament.box) drawOrnamentBox(view, ornament, p, burst);
        else spriteAt(ornaments[ornament.color], p.x, p.y, size);
      } else if (card) {
        drawPhotoFrame(card, p.z);
      } else {
        const glimmer = .83 + .17 * Math.sin(ribbonIndex * .31 - elapsed * 4.2);
        const bulb = ribbonIndex % 3 === 0;
        const size = (bulb ? 2 + 3 * stageMix + lightPulse * 1.2 + musicRhythm * .7 : 1.3) * p.depth * (scale / 570) ** .54;
        ctx.globalAlpha = (p.z >= 0 ? .97 : .55) * glimmer * gather;
        ctx.fillStyle = bulb && stageMix > .55 ? bulbColors[ribbonIndex % bulbColors.length] : '#ffe5a6';
        if (bulb) {
          ctx.beginPath();
          ctx.arc(p.x, p.y, size, 0, TAU);
          ctx.fill();
          spriteAt(amberGlow, p.x, p.y, 4 + size * 4);
        } else ctx.fillRect(p.x, p.y, size, size);
      }
    }
  }
  ctx.globalAlpha = 1;
  if (openingGather(.025) > .65) drawStar(view);
  ctx.globalAlpha = stageMix * (1 - view.overhead);
  if (ctx.globalAlpha > .02) for (const gift of gifts) drawGift(gift, view, ground);
  ctx.globalAlpha = 1;
}

function pulseScatter() {
  lightPulse = 1;
  scatterUntil = scatterClock + .57;
}

function updateOpening(delta) {
  if (!openingFinished) {
    openingTime += delta;
    openingFinished = openingTime >= openingDuration;
  }
  stageMix = openingFinished ? 1 : smoothStep((openingTime - 3.37) / .88);
  opening.hidden = openingFinished;
  opening.style.opacity = String(1 - stageMix);
  frame.style.opacity = String(stageMix);
  frame.style.visibility = stageMix > .02 ? 'visible' : 'hidden';
  setSceneSize();
}

function updateScatter(delta) {
  scatterClock += delta;
  const active = Boolean(drag) || handScatter || focusedSlot !== null || scatterClock < scatterUntil;
  const target = active ? (reducedMotion.matches ? .28 : 1) : 0;
  const previous = scatter;
  scatter += (target - scatter) * (1 - Math.exp(-(active ? 4.3 : 3.4) * delta));
  if (scatter < .002 && !active) scatter = 0;
  scatterTravel = Math.abs(scatter - previous);
  if (!reducedMotion.matches) scatterAngle += delta * scatter * .13;
}

function animate(time) {
  const delta = clamp((time - (previousTime || time)) / 1000, 0, .035);
  previousTime = time;
  if (!reducedMotion.matches) {
    elapsed += delta;
    if (!drag) rotation = (rotation + delta * .18) % TAU;
  }
  if (!openingFinished) updateOpening(delta);
  updateScatter(delta);
  updateMusicRhythm(delta);
  lightPulse *= Math.exp(-7 * delta);
  ctx.clearRect(0, 0, width, height);
  const view = cameraView();
  const ground = project(groundCenter, view);
  drawWinterFloor(view, ground);
  drawSnow();
  drawTree(view, ground, delta);
  for (const card of foregroundFrames) drawPhotoFrame(card, .6);
  requestAnimationFrame(animate);
}

function scenePoint(event) {
  const bounds = canvas.getBoundingClientRect();
  return { x: event.clientX - bounds.left, y: event.clientY - bounds.top };
}

function photoAt(x, y) {
  for (let index = visiblePhotos.length - 1; index >= 0; index--) {
    const card = visiblePhotos[index];
    const dx = x - card.x;
    const dy = y - card.y;
    const area = card.a * card.d - card.b * card.c;
    const u = (dx * card.d - dy * card.c) / area;
    const v = (dy * card.a - dx * card.b) / area;
    const verticalMargin = 1.12 + 2 / Math.max(2, Math.hypot(card.c, card.d));
    if (Math.abs(u) <= 1.12 && Math.abs(v) <= verticalMargin) return card;
  }
}

canvas.addEventListener('pointerdown', (event) => {
  if (drag || event.button !== 0) return;
  const { x, y } = scenePoint(event);
  const card = photoAt(x, y);
  drag = {
    id: event.pointerId, x, y, card, previousFocus: focusedSlot,
    started: scatterClock, rotation, pitch, moved: false
  };
  lightPulse = 1;
  if (card) focusedSlot = card.slot;
  canvas.setPointerCapture(event.pointerId);
});
canvas.addEventListener('pointermove', (event) => {
  const { x, y } = scenePoint(event);
  if (!drag) {
    canvas.style.cursor = photoAt(x, y) ? 'pointer' : '';
    return;
  }
  if (event.pointerId !== drag?.id) return;
  const offset = x - drag.x;
  const lift = y - drag.y;
  if (!drag.moved && Math.hypot(offset, lift) > 6) {
    drag.moved = true;
    focusedSlot = drag.previousFocus;
  }
  if (drag.moved) {
    rotation = drag.rotation + offset * .011;
    pitch = clamp(drag.pitch - lift * .011, minPitch, maxPitch);
    canvas.style.cursor = 'grabbing';
  }
});
canvas.addEventListener('pointerup', (event) => {
  if (event.pointerId !== drag?.id) return;
  if (!drag.moved && drag.card) {
    if (scatterClock - drag.started > .24 || drag.previousFocus === drag.card.slot) focusedSlot = null;
  } else if (!drag.moved && scatterClock - drag.started <= .15) {
    if (focusedSlot !== null) focusedSlot = null;
    else pulseScatter();
  }
  drag = null;
  canvas.style.cursor = '';
});
function cancelDrag() {
  if (drag?.card) focusedSlot = drag.previousFocus;
  drag = null;
  canvas.style.cursor = '';
}
canvas.addEventListener('pointercancel', cancelDrag);
canvas.addEventListener('lostpointercapture', cancelDrag);
canvas.addEventListener('wheel', (event) => {
  event.preventDefault();
  zoom = clamp(zoom - event.deltaY * .001, .75, 1.29);
}, { passive: false });
let statusTimer;
function notify(message) {
  get('status').textContent = message;
  clearTimeout(statusTimer);
  statusTimer = setTimeout(() => { get('status').textContent = ''; }, 4900);
}

const fullscreenButton = get('fullscreen');
function syncFullscreen() {
  const active = document.fullscreenElement === scene || scene.classList.contains('immersive');
  const label = active ? '退出全屏' : '全屏欣赏';
  fullscreenButton.setAttribute('aria-pressed', String(active));
  fullscreenButton.setAttribute('aria-label', label);
  fullscreenButton.title = label;
  resize();
}
document.addEventListener('fullscreenchange', syncFullscreen);
fullscreenButton.addEventListener('click', async () => {
  if (document.fullscreenElement === scene) await document.exitFullscreen();
  else if (scene.classList.contains('immersive')) scene.classList.remove('immersive');
  else {
    try { await scene.requestFullscreen(); }
    catch { scene.classList.add('immersive'); }
  }
  syncFullscreen();
});

const photoInput = get('photo-input');
const albumDialog = get('album-dialog');
const photoDialog = get('photo-dialog');

function updateAlbum() {
  const grid = get('photos');
  grid.replaceChildren();
  get('add-photos').disabled = previewImages.length >= photoLimit;

  previewImages.forEach((photo, index) => {
    const container = document.createElement('div');
    const thumbnail = document.createElement('button');
    const image = new Image();
    const remove = document.createElement('button');

    thumbnail.type = remove.type = 'button';
    thumbnail.className = 'thumbnail';
    thumbnail.setAttribute('aria-label', '查看照片 ' + (index + 1));
    image.src = photo.url;
    image.alt = '';
    thumbnail.append(image);
    thumbnail.addEventListener('click', () => viewPhoto(index));

    remove.className = 'close remove-photo';
    remove.textContent = '×';
    remove.setAttribute('aria-label', '移除照片 ' + (index + 1));
    remove.addEventListener('click', () => {
      previewImages.splice(index, 1);
      visiblePhotos = [];
      if (focusedSlot === photo.slot) focusedSlot = null;
      photoFrameMotion.delete(photo.slot);
      URL.revokeObjectURL(photo.url);
      get('album-status').textContent = '已从树上移除照片。';
      updateAlbum();
      (grid.children[Math.min(index, grid.children.length - 1)]?.firstElementChild || get('add-photos')).focus();
    });

    container.append(thumbnail, remove);
    grid.append(container);
  });
}

function viewPhoto(index) {
  const photo = previewImages[index];
  if (!photo) return;
  currentPhoto = index;
  const image = get('large-photo');
  image.width = photo.image.naturalWidth;
  image.height = photo.image.naturalHeight;
  image.src = photo.url;
  image.alt = '回忆照片 ' + (index + 1);
  get('photo-position').textContent = (index + 1) + ' / ' + previewImages.length;
  document.querySelector('.photo-navigation').hidden = previewImages.length === 1;
  if (!photoDialog.open) photoDialog.showModal();
}

function stepPhoto(step) {
  if (currentPhoto < 0 || previewImages.length < 2) return;
  viewPhoto((currentPhoto + step + previewImages.length) % previewImages.length);
}

function loadPhoto(file) {
  const url = URL.createObjectURL(file);
  const image = new Image();
  image.src = url;
  return image.decode().then(() => ({ url, image }), () => {
    URL.revokeObjectURL(url);
    return null;
  });
}

get('album').addEventListener('click', () => albumDialog.showModal());
get('add-photos').addEventListener('click', () => photoInput.click());
photoInput.addEventListener('change', async () => {
  const files = Array.from(photoInput.files);
  photoInput.value = '';
  if (!files.length) return;
  const addButton = get('add-photos');
  addButton.disabled = true;
  const selected = files.slice(0, photoLimit - previewImages.length);
  const loaded = (await Promise.all(selected.map(loadPhoto))).filter(Boolean);
  const usedSlots = new Set(previewImages.map((photo) => photo.slot));
  let slot = 0;
  for (const photo of loaded) {
    while (usedSlots.has(slot)) slot++;
    previewImages.push({ ...photo, slot });
    slot++;
  }
  const messages = [];
  if (loaded.length) messages.push('已挂上 ' + loaded.length + ' 张照片。');
  if (selected.length !== files.length) messages.push('最多可挂 ' + photoLimit + ' 张照片。');
  if (loaded.length < selected.length) messages.push('有照片无法读取，请选择浏览器支持的图片。');
  get('album-status').textContent = messages.join('');
  updateAlbum();
});

get('previous-photo').addEventListener('click', () => stepPhoto(-1));
get('next-photo').addEventListener('click', () => stepPhoto(1));
for (const button of document.querySelectorAll('[data-close]')) {
  button.addEventListener('click', () => get(button.dataset.close).close());
}
for (const dialog of [albumDialog, photoDialog]) {
  dialog.addEventListener('click', (event) => {
    const bounds = dialog.getBoundingClientRect();
    const outside = event.clientX < bounds.left || event.clientX > bounds.right ||
      event.clientY < bounds.top || event.clientY > bounds.bottom;
    if (event.target === dialog && outside) dialog.close();
  });
}
photoDialog.addEventListener('close', () => {
  get('large-photo').removeAttribute('src');
});

const musicButton = get('music');
const music = get('background-music');
let musicChoiceMade = false;
let analysisContext;
let musicAnalyser;
let musicFrequencies;

function startMusicAnalysis() {
  const Audio = window.AudioContext || window.webkitAudioContext;
  if (!Audio || !/^https?:$/.test(window.location?.protocol || '')) return;
  if (analysisContext) {
    if (analysisContext.state === 'suspended') analysisContext.resume().catch(() => {});
    return;
  }
  try {
    const context = new Audio();
    analysisContext = context;
    context.resume().then(() => {
      const analyser = context.createAnalyser();
      analyser.fftSize = 256;
      analyser.smoothingTimeConstant = .63;
      const source = context.createMediaElementSource(music);
      source.connect(analyser);
      analyser.connect(context.destination);
      musicFrequencies = new Uint8Array(analyser.frequencyBinCount);
      musicAnalyser = analyser;
    }).catch(() => {
      analysisContext = undefined;
      context.close().catch(() => {});
    });
  } catch {
    analysisContext = undefined;
  }
}

function updateMusicRhythm(delta) {
  let target = 0;
  if (musicAnalyser && !music.paused) {
    musicAnalyser.getByteFrequencyData(musicFrequencies);
    let bass = 0;
    for (let i = 1; i <= 8; i++) bass += musicFrequencies[i];
    target = clamp((bass / 8 - 70) / 130, 0, 1);
  }
  musicRhythm += (target - musicRhythm) * (1 - Math.exp(-11 * delta));
}

function syncMusicButton() {
  const playing = !music.paused;
  const label = playing ? '暂停音乐' : '播放音乐';
  musicButton.title = label;
  musicButton.setAttribute('aria-label', label);
  musicButton.setAttribute('aria-pressed', String(playing));
}

async function playMusic(quiet = false) {
  try {
    await music.play();
  } catch (error) {
    if (!quiet && error.name !== 'AbortError') notify('背景音乐暂时无法播放。');
  } finally {
    syncMusicButton();
  }
}

function startMusicOnInteraction(event) {
  if (event && musicButton.contains(event.target)) return;
  if (music.error || (music.paused && musicChoiceMade)) return;
  startMusicAnalysis();
  if (music.paused) playMusic(true);
}

music.addEventListener('play', syncMusicButton);
music.addEventListener('playing', () => {
  musicChoiceMade = true;
  syncMusicButton();
});
music.addEventListener('pause', syncMusicButton);
document.addEventListener('click', startMusicOnInteraction, true);
musicButton.addEventListener('click', () => {
  musicChoiceMade = true;
  if (music.paused) {
    startMusicAnalysis();
    playMusic();
  } else music.pause();
});
playMusic(true);

const cameraButton = get('camera');
const cameraVideo = get('camera-video');
const cameraPreview = get('camera-preview');
const mediaPipe = 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.21';
let detectorPromise;
let stream, cameraLoop;
let cameraRequest = 0;
let gestureFrame = 0;
let lastVideoTime = -1;
let fistFrames = 0;
let pinchFrames = 0;
let gestureFrameSlot = null;
let frameBeforePinch = null;

function createDetector() {
  if (!detectorPromise) {
    detectorPromise = import(mediaPipe + '/vision_bundle.mjs').then(async ({ FilesetResolver, HandLandmarker }) => {
      const files = await FilesetResolver.forVisionTasks(mediaPipe + '/wasm');
      return HandLandmarker.createFromOptions(files, {
        baseOptions: {
          modelAssetPath: 'https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task',
          delegate: 'CPU'
        },
        runningMode: 'VIDEO',
        numHands: 1
      });
    }).catch((error) => {
      detectorPromise = undefined;
      throw error;
    });
  }
  return detectorPromise;
}

function setCameraButton(text, active) {
  cameraButton.querySelector('span').textContent = text;
  cameraButton.setAttribute('aria-pressed', String(active));
}

function stopCamera() {
  cameraRequest++;
  cancelAnimationFrame(cameraLoop);
  stream?.getTracks().forEach((track) => track.stop());
  stream = undefined;
  cameraVideo.srcObject = null;
  cameraPreview.hidden = true;
  fistFrames = pinchFrames = 0;
  handScatter = false;
  releaseGestureFrame();
  cameraTurn = 0;
  lastVideoTime = -1;
  setCameraButton('开启手势', false);
}

function distance(a, b) {
  return Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z);
}

function releaseGestureFrame() {
  if (gestureFrameSlot !== null && focusedSlot === gestureFrameSlot) focusedSlot = frameBeforePinch;
  gestureFrameSlot = null;
  frameBeforePinch = null;
}

function focusGestureFrame(hand) {
  const x = width * (1 - (hand[4].x + hand[8].x) / 2);
  const y = height * (hand[4].y + hand[8].y) / 2;
  const pointed = photoAt(x, y);
  const closestPhoto = visiblePhotos.reduce((closest, card) => {
    if (!card.photo) return closest;
    return !closest || Math.hypot(card.x - x, card.y - y) < Math.hypot(closest.x - x, closest.y - y)
      ? card : closest;
  }, undefined);
  const card = pointed || closestPhoto;
  if (!card) return;
  frameBeforePinch = focusedSlot;
  gestureFrameSlot = card.slot;
  focusedSlot = card.slot;
}

function handleHand(hand) {
  if (!hand) {
    fistFrames = pinchFrames = 0;
    handScatter = false;
    releaseGestureFrame();
    return;
  }
  const scale = Math.max(.005, distance(hand[0], hand[9]));
  const closed = [8, 12, 16, 20].every((tip) =>
    distance(hand[tip], hand[0]) < distance(hand[tip - 2], hand[0]) * 1.13);
  const pinched = !closed && distance(hand[4], hand[8]) / scale < .36;
  handScatter = !closed && (pinched || [8, 12, 16, 20].every((tip) =>
    distance(hand[tip], hand[0]) > distance(hand[tip - 2], hand[0]) * 1.18));
  fistFrames = closed ? fistFrames + 1 : 0;
  pinchFrames = pinched ? pinchFrames + 1 : 0;
  if (!closed && !pinched) cameraTurn += ((.5 - hand[9].x) * 5.3 - cameraTurn) * .26;
  if (fistFrames === 3) pulseScatter();
  if (!pinched) releaseGestureFrame();
  else if (pinchFrames === 3 && !albumDialog.open && !photoDialog.open) focusGestureFrame(hand);
}

function trackCamera(detector, time) {
  if (cameraVideo.readyState >= 2 && cameraVideo.currentTime !== lastVideoTime && time - gestureFrame >= 75) {
    gestureFrame = time;
    lastVideoTime = cameraVideo.currentTime;
    try {
      const result = detector.detectForVideo(cameraVideo, time);
      handleHand(result.landmarks[0]);
    } catch {
      stopCamera();
      notify('手势识别中断，已关闭摄像头。');
      return;
    }
  }
  cameraLoop = requestAnimationFrame((nextTime) => trackCamera(detector, nextTime));
}

cameraButton.addEventListener('click', async () => {
  if (cameraButton.getAttribute('aria-pressed') === 'true') {
    stopCamera();
    return;
  }
  if (!navigator.mediaDevices?.getUserMedia) {
    notify('摄像头手势需要通过 HTTPS 或本地服务器打开。');
    return;
  }
  const request = ++cameraRequest;
  let loadingModel = false;
  setCameraButton('取消手势', true);
  try {
    const source = await navigator.mediaDevices.getUserMedia({
      audio: false, video: { facingMode: 'user', width: { ideal: 480 }, height: { ideal: 360 } }
    });
    if (request !== cameraRequest) {
      source.getTracks().forEach((track) => track.stop());
      return;
    }
    stream = source;
    stream.getVideoTracks()[0]?.addEventListener('ended', () => {
      if (request === cameraRequest) stopCamera();
    });
    cameraVideo.srcObject = stream;
    await cameraVideo.play();
    if (request !== cameraRequest) return;
    cameraPreview.hidden = false;
    loadingModel = true;
    notify('正在加载手势识别。');
    const detector = await createDetector();
    if (request !== cameraRequest) return;
    setCameraButton('关闭手势', true);
    notify('手势已开启。');
    cameraLoop = requestAnimationFrame((time) => trackCamera(detector, time));
  } catch (error) {
    if (request !== cameraRequest) return;
    stopCamera();
    const errors = {
      NotAllowedError: '摄像头权限未开启，请在浏览器的网站权限中允许。',
      NotFoundError: '没有找到可用的摄像头。',
      NotReadableError: '摄像头无法启动，请检查是否被其他应用占用。'
    };
    notify(loadingModel ? '手势模型加载失败，请检查网络后重试。' : errors[error.name] || '摄像头暂时无法启动。');
  }
});

document.addEventListener('keydown', (event) => {
  if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey) return;
  if (photoDialog.open) {
    if (event.key === 'ArrowLeft') stepPhoto(-1);
    if (event.key === 'ArrowRight') stepPhoto(1);
    return;
  }
  if (albumDialog.open) return;
  switch (event.key) {
    case 'ArrowLeft': rotation += .19; break;
    case 'ArrowRight': rotation -= .19; break;
    case 'ArrowUp': pitch = clamp(pitch + .15, minPitch, maxPitch); break;
    case 'ArrowDown': pitch = clamp(pitch - .15, minPitch, maxPitch); break;
    case '+':
    case '=': zoom = clamp(zoom + .08, .75, 1.29); break;
    case '-': zoom = clamp(zoom - .08, .75, 1.29); break;
    case 'f':
    case 'F':
      startMusicOnInteraction();
      pulseScatter();
      break;
    case 'Escape':
      if (focusedSlot !== null) {
        focusedSlot = null;
        break;
      }
      if (!scene.classList.contains('immersive')) return;
      scene.classList.remove('immersive');
      syncFullscreen();
      break;
    default: return;
  }
  event.preventDefault();
});

window.addEventListener('pagehide', stopCamera);
window.addEventListener('resize', resize);
resize();
updateOpening(0);
requestAnimationFrame(animate);
