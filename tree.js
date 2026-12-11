'use strict';

const get = (id) => document.getElementById(id);
const canvas = get('scene');
const ctx = canvas.getContext('2d');
const lightLayer = document.createElement('canvas');
const lightContext = lightLayer.getContext('2d');
const scene = document.querySelector('.experience');
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const mobile = matchMedia('(max-width: 720px)');
const TAU = Math.PI * 2;
const random = (min, max) => min + Math.random() * (max - min);
const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
const colors = ['#ffd98a', '#ffc66d', '#fff1b2', '#fff7e6', '#ff8c86', '#9fd8ff'];
const bulbColors = ['#ffe291', '#ff696d', '#9fd8ff'];
const bulbPattern = [0, 0, 0, 1, 0, 0, 2, 0, 1, 0];
const opening = get('opening');
const frame = document.querySelector('.frame');
const openingFormed = 4.4;
const openingFadeStart = 6.1;
const openingDuration = 7.4;
const mobileNeedleCount = 7600;
const photoLimit = 18;
const orbitFrameCount = 8;
const frameGlassEdge = 5 / 6;
const minPitch = -.13;
const maxPitch = Math.PI / 2 - .018;

let width, height, centerX, topY, treeHeight, pixelRatio;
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
let openingAimX = 0;
let openingAimY = 0;
let openingOffsetX = 0;
let openingOffsetY = 0;
let scatter = 0;
let scatterClock = 0;
let scatterUntil = 0;
let scatterAngle = 0;
let scatterTravel = 0;
let handScatter = false;
let floatingMode = false;
let floatingMix = 0;
let particleCount, boxCount, ballCount;
let pointerMarker;
let drag = null;
let previewImages = [];
let visiblePhotos = [];
let currentPhoto = 0;
let focusedSlot = null;
const photoFrameMotion = new Map();
const foregroundFrames = [];

const coneRadius = (heightAlongTree) => .40 * heightAlongTree;

function point(t, angle, radius) {
  return { x: Math.cos(angle) * radius, y: t, z: Math.sin(angle) * radius };
}

function explosionDirection() {
  const y = random(-1, 1);
  const direction = point(y, random(0, TAU), Math.sqrt(1 - y * y));
  const radius = random(.60, .72);
  return { x: direction.x * radius, y: direction.y * radius, z: direction.z * radius };
}

function floatingPosition() {
  return { x: random(-.83, .83), y: random(-.16, 1.16), z: random(-.67, .67) };
}

const needles = Array.from({ length: 12000 }, (_, index) => {
  const t = random(.015, 1);
  const angle = random(0, TAU);
  const radius = coneRadius(t) * Math.sqrt(Math.random());
  const tint = Math.random();
  const colorIndex = tint < .49 ? 0 : tint < .64 ? 1 : tint < .83 ? 2 : tint < .94 ? 3 : tint < .98 ? 4 : 5;
  return {
    p: {},
    needle: {
      ...point(t + random(-.007, .007), angle, radius),
      colorIndex,
      size: .8 + Math.random() ** 1.45 * 2.85,
      phase: random(0, TAU),
      glow: index % 6 === 0,
      floating: floatingPosition(),
      burst: explosionDirection()
    }
  };
});

const ribbon = Array.from({ length: 240 }, (_, index) => {
  const progress = index / 239;
  const t = .04 + .94 * progress;
  return point(t, progress * TAU * 5, coneRadius(t) * 1.04 + .01);
});

const baubles = Array.from({ length: 440 }, (_, index) => {
  const t = random(.17, .98);
  const angle = index * 2.39996;
  return {
    ...point(t, angle, coneRadius(t) * random(.61, 1.15)),
    size: random(.007, .018) * (.64 + t * .48),
    color: index % 3,
    box: index % 2 === 0,
    rotation: random(0, TAU),
    tilt: random(0, TAU),
    floating: floatingPosition(),
    burst: explosionDirection()
  };
});

const openingSnow = Array.from({ length: 268 }, (_, index) => ({
  x: Math.random(), y: Math.random(), phase: random(0, TAU), glyph: index < 19,
  speed: .022 + Math.random() ** 1.6 * .065, sway: random(.009, .036),
  size: .61 + Math.random() ** 2.7 * 2.35, light: random(.30, .72)
}));
const snow = Array.from({ length: 1400 }, () => ({
  ...point(random(-.56, 1.07), random(0, TAU), 1.73 * Math.sqrt(Math.random())),
  speed: random(.04, .12), drift: random(.01, .043), phase: random(0, TAU),
  size: .43 + Math.random() ** 2.7 * 1.26, light: random(.27, .85)
}));

const floorDust = Array.from({ length: 275 }, () => ({
  ...point(1.009, random(0, TAU), Math.sqrt(Math.random()) * .67),
  size: random(.45, 1.45), phase: random(0, TAU)
}));

const openingColors = ['#e7ae59', '#ffc784', '#ffe0a7', '#fff0cb', '#fff8e8'];
const openingDots = Array.from({ length: 13200 }, () => {
  const level = .01 + .99 * Math.random() ** .67;
  const angle = random(0, TAU);
  const tier = (level * 11) % 1;
  const radius = .41 * level ** 1.11 * (.75 + .25 * tier) * random(.42, 1.1);
  return {
    ...point(level + random(-.012, .012), angle, radius),
    color: openingColors[Math.floor(random(0, openingColors.length))],
    delay: (1 - level) * 1.06 + random(0, .89),
    startAngle: random(0, TAU),
    startRadius: random(.48, 1.27),
    startHeight: random(-.16, 1.18),
    phase: random(0, TAU),
    size: .55 + Math.random() ** 2 * 1.48,
    strength: random(.20, .73)
  };
});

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
const openingHaze = gradientSprite(128, [
  [0, '#886335a8'], [.38, '#5d442478'], [.76, '#37291428'], [1, '#261b0d00']
]);
function particleLight(color) {
  return gradientSprite(32, [
    [0, '#ffedb2'], [.27, '#ffe6a0'], [.37, color], [.47, color + '98'], [.64, color + '2b'], [1, color + '00']
  ]);
}
const particleLights = colors.map(particleLight);
const snowGlow = gradientSprite(48, [
  [0, '#ffffff'], [.16, '#f4f8ffd1'], [.42, '#cedff750'], [1, '#c6d8ef00']
]);
function bellSprite([highlight, main, shade]) {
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
}
const ornaments = [
  ['#fff7cc', '#a46c20', '#140c0a'],
  ['#fff0c4', '#bd7d25', '#26140a'],
  ['#fff2d0', '#96651e', '#201108']
].map(bellSprite);

function resize() {
  const bounds = canvas.getBoundingClientRect();
  width = bounds.width;
  height = bounds.height;
  pixelRatio = Math.min(devicePixelRatio || 1, 1.75);
  canvas.width = Math.round(width * pixelRatio);
  canvas.height = Math.round(height * pixelRatio);
  ctx.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
  const lightScale = Math.min(.34, 475 / Math.max(1, width));
  lightLayer.width = Math.max(1, Math.round(width * lightScale));
  lightLayer.height = Math.max(1, Math.round(height * lightScale));
  lightContext.setTransform(lightScale, 0, 0, lightScale, 0, 0);
  lightContext.globalCompositeOperation = 'lighter';

  const immersive = document.fullscreenElement === scene || scene.classList.contains('immersive');
  centerX = width * .5;
  if (mobile.matches && !immersive) {
    const start = document.querySelector('.greeting').getBoundingClientRect().bottom - bounds.top + 29;
    const end = document.querySelector('.bottom-bar').getBoundingClientRect().top - bounds.top - 30;
    treeHeight = Math.min(Math.max(150, end - start), width * 1.19);
    topY = (start + end - treeHeight) / 2;
  } else {
    treeHeight = Math.min(height * .835, width * .83);
    topY = height * .50 - treeHeight * .49;
  }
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
    overhead, scale, centerX, midY: topY + treeHeight * (.5 - overhead * cosPitch * .43)
  };
}

function project(p, view, screen = {}, burst = 0, floating = 0) {
  const x0 = p.x + (floating ? (p.floating.x - p.x) * floating : 0) + (burst ? p.burst.x * burst : 0);
  const y0 = p.y + (floating ? (p.floating.y - p.y) * floating : 0) + (burst ? p.burst.y * burst : 0) - .5;
  const z0 = p.z + (floating ? (p.floating.z - p.z) * floating : 0) + (burst ? p.burst.z * burst : 0);
  const turnedZ = x0 * view.sin + z0 * view.cos;
  const z = turnedZ * view.cosPitch - y0 * view.sinPitch;
  const depth = 1 / (1 - z * .24);
  screen.x = view.centerX + (x0 * view.cos - z0 * view.sin) * view.scale * depth;
  screen.y = view.midY + (y0 * view.cosPitch + turnedZ * view.sinPitch) * view.scale * depth;
  screen.depth = depth;
  screen.z = z;
  return screen;
}

function spriteAt(sprite, x, y, size) {
  ctx.drawImage(sprite, x - size / 2, y - size / 2, size, size);
}

function addSceneLight(sprite, x, y, size, opacity) {
  lightContext.globalAlpha = opacity;
  lightContext.drawImage(sprite, x - size / 2, y - size / 2, size, size);
}

function drawSceneLighting() {
  ctx.save();
  ctx.globalCompositeOperation = 'screen';
  ctx.globalAlpha = .28 * stageMix;
  ctx.drawImage(lightLayer, 0, 0, width, height);
  ctx.restore();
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
  addSceneLight(amberGlow, x, y, radius * 9.1, .8 + lightPulse * .08 + musicRhythm * .12);
  ctx.globalAlpha = .56;
  spriteAt(amberGlow, x, y, radius * 3.4);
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

function drawOpeningSnow(opacity) {
  const count = mobile.matches ? 160 : openingSnow.length;
  for (let index = 0; index < count; index++) {
    const flake = openingSnow[index];
    const fall = (flake.y + openingTime * flake.speed) % 1;
    const x = (flake.x + Math.sin(openingTime * .82 + flake.phase) * flake.sway) * width + openingOffsetX * .36;
    const y = fall * (height + 30) - 15;
    ctx.globalAlpha = flake.light * opacity * smoothStep(fall / .09) * smoothStep((1 - fall) / .1);
    if (flake.glyph) {
      ctx.strokeStyle = '#fff0d9';
      ctx.lineWidth = .6;
      const radius = 2.2 + flake.size;
      ctx.beginPath();
      for (let arm = 0; arm < 6; arm++) {
        const angle = arm * Math.PI / 3 + flake.phase + openingTime * .24;
        ctx.moveTo(x, y);
        ctx.lineTo(x + Math.cos(angle) * radius, y + Math.sin(angle) * radius);
      }
      ctx.stroke();
    } else {
      ctx.fillStyle = '#fff0d8';
      ctx.fillRect(x, y, flake.size, flake.size);
    }
  }
  ctx.globalAlpha = 1;
}

function drawSnow(view) {
  const count = mobile.matches ? 650 : snow.length;
  const world = {};
  const p = {};
  const heightRange = 1.63;
  const sizeScale = Math.max(.85, view.scale / 450);
  for (let index = 0; index < count; index++) {
    const flake = snow[index];
    const travelled = flake.y + .56 + elapsed * flake.speed;
    const cycle = Math.floor(travelled / heightRange);
    const angle = cycle ? cycle * 2.39996 + flake.phase : 0;
    world.x = flake.x * Math.cos(angle) - flake.z * Math.sin(angle)
      - flake.drift * Math.cos(elapsed * .8 + flake.phase) / .8;
    world.z = flake.x * Math.sin(angle) + flake.z * Math.cos(angle)
      + flake.drift * Math.sin(elapsed * .6 + flake.phase) / .6;
    world.y = -.56 + travelled % heightRange;
    project(world, view, p);
    if (p.x < -8 || p.x > width + 8 || p.y < -8 || p.y > height + 8) continue;
    const size = clamp(flake.size * p.depth * sizeScale, .32, 4.1);
    ctx.globalAlpha = flake.light * clamp(p.depth, .6, 1);
    if (size > 1.3) spriteAt(snowGlow, p.x, p.y, size * 5.1);
    ctx.fillStyle = '#f7faff';
    ctx.fillRect(p.x - size / 2, p.y - size / 2, size, size);
  }
  for (const flake of openingSnow) {
    ctx.globalAlpha = flake.light * .52;
    ctx.fillStyle = '#dae6f5';
    const size = .4 + flake.size * .34;
    ctx.fillRect(flake.x * width, flake.y * height, size, size);
  }
  ctx.globalAlpha = 1;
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

function ornamentPosition(ornament, burst) {
  return {
    x: ornament.x + (ornament.floating.x - ornament.x) * floatingMix + ornament.burst.x * burst,
    y: ornament.y + (ornament.floating.y - ornament.y) * floatingMix + ornament.burst.y * burst,
    z: ornament.z + (ornament.floating.z - ornament.z) * floatingMix + ornament.burst.z * burst
  };
}

function drawOrnamentBox(view, ornament, center, world) {
  const yaw = ornament.rotation + elapsed * .24;
  const tilt = ornament.tilt + elapsed * .19;
  const cosYaw = Math.cos(yaw);
  const sinYaw = Math.sin(yaw);
  const cosTilt = Math.cos(tilt);
  const sinTilt = Math.sin(tilt);
  const size = ornament.size * .89;
  const vertices = cubeCorners.map(([x, y, z]) => {
    const vertical = y * cosTilt - z * sinTilt;
    const depth = y * sinTilt + z * cosTilt;
    return project({
      x: world.x + (x * cosYaw - depth * sinYaw) * size,
      y: world.y + vertical * size,
      z: world.z + (x * sinYaw + depth * cosYaw) * size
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

function drawGround(view, ground, scenery) {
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
    project(dust, view, screen);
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
    for (const { ornament, world } of scenery) {
      const { x, z } = world;
      project({ x, y: groundCenter.y, z }, view, screen);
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
const framePalettes = [
  { glass: '#141a30', accent: '#ffd98a' },
  { glass: '#2a1218', accent: '#ff5964' },
  { glass: '#141a30', accent: '#9fd8ff' },
  { glass: '#12251c', accent: '#7ee0a3' }
];

function smoothStep(value) {
  const t = clamp(value, 0, 1);
  return t * t * (3 - 2 * t);
}

function queuePhotoFrames(view, ground, delta) {
  if (stageMix < .02) return;
  const entries = new Map(previewImages.map((photo, index) => [photo.slot, { photo, index }]));
  const slots = new Set([...frameHeights.keys(), ...entries.keys()]);
  const ringRadius = platformSpan(view, ground) * .43 / view.scale;
  const focusedSize = Math.min(height * .365, width * .43);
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
    const side = project({ x: world.x - Math.sin(angle) * halfWidth, y: t, z: world.z + Math.cos(angle) * halfWidth }, view);
    // Keep the frame vertical in world space as it turns around the tree.
    const bottom = project({ x: world.x, y: t + halfWidth, z: world.z }, view);
    const rim = project({
      x: world.x + Math.cos(angle) * halfWidth * .09,
      y: t, z: world.z + Math.sin(angle) * halfWidth * .09
    }, view);
    let a = side.x - p.x;
    let b = side.y - p.y;
    let c = bottom.x - p.x;
    let d = bottom.y - p.y;
    const determinant = a * d - b * c;
    if (determinant < 0) { a = -a; b = -b; }
    const horizontal = Math.hypot(a, b);
    const vertical = Math.hypot(c, d);
    if (Math.abs(determinant) < Math.max(horizontal, vertical) * 1.2) {
      if (horizontal < vertical) {
        a = d * 1.2 / Math.max(1, vertical);
        b = -c * 1.2 / Math.max(1, vertical);
      } else {
        c = -b * 1.2 / Math.max(1, horizontal);
        d = a * 1.2 / Math.max(1, horizontal);
      }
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
      a += (focusedSize - a) * focus;
      b *= 1 - focus;
      c *= 1 - focus;
      d += (focusedSize - d) * focus;
    }
    if (Math.abs(a * d - b * c) < 15) continue;
    const facing = Math.cos(angle + .6) * view.cos - Math.sin(angle + .6) * view.sin;
    const gleam = (.5 + .5 * facing) ** 6;
    const back = (rim.z > p.z ? -1 : 1) * (1 - focus);
    const card = { x, y, a, b, c, d, backX: (rim.x - p.x) * back, backY: (rim.y - p.y) * back,
      slot, focus, gleam, ...entries.get(slot) };
    if (focus > .002) foregroundFrames.push(card);
    else depthLayers[clamp(Math.floor((p.z + .51) * 12), 0, 11)].push({ p, card });
  }
}

function drawFrameDepth(card, highlight) {
  const { x, y, a, b, c, d, backX, backY } = card;
  if (Math.hypot(backX, backY) < .4) return;
  const corners = [
    [x - a - c, y - b - d], [x + a - c, y + b - d],
    [x + a + c, y + b + d], [x - a + c, y - b + d]
  ];
  for (let index = 0; index < corners.length; index++) {
    const start = corners[index];
    const end = corners[(index + 1) % corners.length];
    const cross = (end[0] - start[0]) * backY - (end[1] - start[1]) * backX;
    if (cross >= 0) continue;
    const shade = ctx.createLinearGradient(start[0], start[1], start[0] + backX, start[1] + backY);
    shade.addColorStop(0, highlight > .5 ? '#bd8b35' : '#705126');
    shade.addColorStop(.38, '#523713');
    shade.addColorStop(1, '#21170e');
    shape(shade, [start, end, [end[0] + backX, end[1] + backY], [start[0] + backX, start[1] + backY]]);
  }
}

function drawPhotoFrame(card, depth) {
  const { x, y, a, b, c, d, slot, photo, focus, gleam } = card;
  const palette = framePalettes[slot % framePalettes.length];
  ctx.save();
  ctx.globalAlpha = stageMix * clamp(.86 + depth * .24 + focus * .14, .6, 1);
  const highlight = Math.min(1, gleam + focus * .73);
  drawFrameDepth(card, highlight);
  ctx.transform(a, b, c, d, x, y);
  const peak = .14 + .39 * gleam;
  const gold = ctx.createLinearGradient(-.8, -1, .54, 1);
  gold.addColorStop(0, '#785321');
  gold.addColorStop(peak, highlight > .55 ? '#ffe75f' : '#ad8a4e');
  gold.addColorStop(peak + .17, '#7b541c');
  gold.addColorStop(.85, '#382613');
  gold.addColorStop(1, '#735020');
  ctx.fillStyle = gold;
  ctx.shadowColor = '#ffbe53a8';
  ctx.shadowBlur = 1 + highlight * (6 + focus * 18);
  ctx.beginPath();
  ctx.rect(-1, -1, 2, 2);
  ctx.rect(-frameGlassEdge, -frameGlassEdge, frameGlassEdge * 2, frameGlassEdge * 2);
  ctx.fill('evenodd');
  ctx.shadowBlur = 0;
  ctx.strokeStyle = '#ffe1a25e';
  ctx.lineWidth = .018;
  ctx.strokeRect(-.989, -.989, 1.978, 1.978);
  ctx.strokeStyle = '#241a12';
  ctx.lineWidth = .031;
  ctx.strokeRect(-.852, -.852, 1.704, 1.704);
  if (photo) {
    const image = photo.image;
    const orbitWidth = Math.min(image.naturalWidth, image.naturalHeight);
    const cropWidth = orbitWidth + (image.naturalWidth - orbitWidth) * focus;
    const cropHeight = orbitWidth + (image.naturalHeight - orbitWidth) * focus;
    const ratio = cropWidth / cropHeight;
    const contentWidth = 2 * frameGlassEdge * Math.min(1, ratio);
    const contentHeight = 2 * frameGlassEdge * Math.min(1, 1 / ratio);
    ctx.fillStyle = palette.glass;
    ctx.fillRect(-frameGlassEdge, -frameGlassEdge, frameGlassEdge * 2, frameGlassEdge * 2);
    ctx.drawImage(image, (image.naturalWidth - cropWidth) / 2, (image.naturalHeight - cropHeight) / 2,
      cropWidth, cropHeight, -contentWidth / 2, -contentHeight / 2, contentWidth, contentHeight);
  } else {
    ctx.fillStyle = palette.glass;
    const frameAlpha = ctx.globalAlpha;
    ctx.globalAlpha = frameAlpha * (.49 + focus * .12);
    ctx.fillRect(-frameGlassEdge, -frameGlassEdge, frameGlassEdge * 2, frameGlassEdge * 2);
    ctx.globalAlpha = frameAlpha;
    ctx.strokeStyle = palette.accent;
    ctx.lineWidth = .035;
    ctx.setLineDash([.055, .043]);
    ctx.lineDashOffset = -elapsed * .18;
    ctx.beginPath();
    ctx.arc(0, 0, .34, 0, TAU);
    ctx.stroke();
    ctx.setLineDash([]);
    const number = String(slot + 1).padStart(2, '0');
    ctx.save();
    ctx.scale(.01, .01);
    ctx.fillStyle = palette.accent;
    ctx.font = 'bold 15px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('CHRISTMAS ' + number, 0, 0);
    ctx.restore();
  }
  ctx.globalAlpha *= .75;
  ctx.strokeStyle = palette.accent;
  ctx.shadowColor = palette.accent;
  ctx.shadowBlur = highlight * (2 + focus * 5);
  ctx.lineWidth = .022;
  ctx.strokeRect(-frameGlassEdge, -frameGlassEdge, frameGlassEdge * 2, frameGlassEdge * 2);
  ctx.restore();
  visiblePhotos.push(card);
}

function drawTree(view, ground, delta) {
  const scale = view.scale;
  const dotScale = (scale / 530) ** .65;
  const dots = particleCount ?? (mobile.matches ? mobileNeedleCount : needles.length);
  const boxes = boxCount ?? (mobile.matches ? 80 : 160);
  const balls = ballCount ?? (mobile.matches ? 80 : 160);
  const burst = scatter * (1 + musicRhythm * .22);
  const idleOverhead = view.overhead * (1 - scatter);
  const scenery = [];
  for (let index = 0; index < 2 * Math.max(boxes, balls); index++) {
    const ornament = baubles[index];
    if (Math.floor(index / 2) >= (ornament.box ? boxes : balls)) continue;
    const world = ornamentPosition(ornament, burst);
    scenery.push({ ornament, world });
  }
  drawGround(view, ground, scenery);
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
    if (scatterTravel > .007 && needle.glow) {
      entry.lastX = p.x;
      entry.lastY = p.y;
    }
    project(needle, view, p, burst, floatingMix);
    if (p.x < -25 || p.x > width + 25 || p.y < -25 || p.y > height + 25) continue;
    depthLayers[clamp(Math.floor((p.z + .51) * 12), 0, 11)].push(entry);
  }

  for (let index = 0; index < ribbon.length; index++) {
    const p = project(ribbon[index], view);
    depthLayers[clamp(Math.floor((p.z + .51) * 12), 0, 11)].push({ p, ribbonIndex: index });
  }
  for (const { ornament, world } of scenery) {
    const p = project(world, view);
    depthLayers[clamp(Math.floor((p.z + .51) * 12), 0, 11)].push({ p, ornament, world });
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
    for (const { p, needle, ribbonIndex, ornament, card, world } of layer) {
      if (needle) {
        const twinkle = .78 + .22 * Math.sin(needle.phase + elapsed * (1.65 + scatter));
        const size = needle.size * dotScale * p.depth;
        ctx.globalAlpha = clamp((.79 + p.z * .25) * twinkle * (1 - idleOverhead * .32), 0, 1);
        spriteAt(particleLights[needle.colorIndex], p.x, p.y, size * (2.05 + view.overhead * .34));
        if (needle.glow) {
          const intensity = (.29 + lightPulse * .12 + musicRhythm * .12) * twinkle * (1 - idleOverhead * .56);
          addSceneLight(amberGlow, p.x, p.y, 4 + size * 4, intensity);
        }
      } else if (ornament) {
        if (stageMix < .02) continue;
        const size = ornament.size * scale * 2 * p.depth;
        ctx.globalAlpha = stageMix * clamp(.91 + p.z * .24, 0, 1);
        if (ornament.box) drawOrnamentBox(view, ornament, p, world);
        else spriteAt(ornaments[ornament.color], p.x, p.y, size);
      } else if (card) {
        drawPhotoFrame(card, p.z);
      } else {
        const glimmer = .83 + .17 * Math.sin(ribbonIndex * .31 - elapsed * 4.2);
        const size = (3.05 + 1.7 * stageMix + lightPulse * .74 + musicRhythm * .7) * p.depth * (scale / 570) ** .54;
        ctx.globalAlpha = (p.z >= 0 ? .97 : .55) * glimmer;
        ctx.fillStyle = bulbColors[bulbPattern[ribbonIndex % bulbPattern.length]];
        ctx.beginPath();
        ctx.arc(p.x, p.y, size, 0, TAU);
        ctx.fill();
        addSceneLight(amberGlow, p.x, p.y, 5 + size * 4, glimmer * .58);
      }
    }
  }
  ctx.globalAlpha = 1;
  drawStar(view);
  ctx.globalAlpha = stageMix * (1 - view.overhead);
  if (ctx.globalAlpha > .02) for (const gift of gifts) drawGift(gift, view, ground);
  ctx.globalAlpha = 1;
}

function pulseScatter() {
  lightPulse = 1;
  scatterUntil = scatterClock + .57;
}

function drawOpening() {
  const opacity = 1 - stageMix;
  const scale = Math.min(height * .585, width * 1.09, 820);
  const center = centerX + openingOffsetX;
  const baseline = height * .676 + openingOffsetY;
  const angle = openingTime * .175;
  const view = {
    cos: Math.cos(angle), sin: Math.sin(angle), cosPitch: .992, sinPitch: .125,
    centerX: center, scale, midY: baseline - scale * .5
  };
  ctx.save();
  ctx.globalAlpha = opacity;
  ctx.fillStyle = '#0a1020';
  ctx.fillRect(0, 0, width, height);
  ctx.globalAlpha = opacity * .86;
  spriteAt(openingHaze, center, baseline - scale * .55, scale * 2.02);
  ctx.save();
  ctx.translate(center, baseline);
  ctx.scale(1, .18);
  spriteAt(amberGlow, 0, 0, scale * 2.35);
  ctx.restore();
  drawOpeningSnow(opacity * .73);

  const entrance = smoothStep(openingTime / .69);
  const p = {};
  const particle = {};
  const count = mobile.matches ? 6900 : openingDots.length;
  ctx.globalCompositeOperation = 'lighter';
  for (let index = 0; index < count; index++) {
    const dot = openingDots[index];
    const gather = smoothStep((openingTime - dot.delay) / 2.23);
    const spin = dot.startAngle + openingTime * (1.13 + dot.delay * .29);
    const drift = (1 - gather) * dot.startRadius;
    particle.x = dot.x * gather + Math.cos(spin) * drift;
    particle.y = dot.startHeight + (dot.y - dot.startHeight) * gather;
    particle.z = dot.z * gather + Math.sin(spin) * drift * .61;
    project(particle, view, p);
    if (p.x < -6 || p.x > width + 6 || p.y < -6 || p.y > height + 6) continue;
    const twinkle = .76 + .24 * Math.sin(openingTime * 2.65 + dot.phase);
    ctx.globalAlpha = opacity * entrance * dot.strength * (.25 + gather * .75) * twinkle;
    ctx.fillStyle = dot.color;
    const size = dot.size * p.depth * clamp(scale / 412, .67, 1.52);
    ctx.fillRect(p.x - size / 2, p.y - size / 2, size, size);
  }

  const trail = smoothStep((openingTime - 1.24) / 2.61);
  if (trail > 0) {
    const segments = Math.ceil(trail * 420);
    ctx.lineCap = 'round';
    ctx.beginPath();
    for (let step = 0; step <= segments; step++) {
      const heightAlongTree = 1 - Math.min(trail, step / 420);
      const turn = step / 420 * TAU * 4.25 + .44;
      project(point(heightAlongTree, turn, .413 * heightAlongTree ** 1.11), view, p);
      if (step === 0) ctx.moveTo(p.x, p.y);
      else ctx.lineTo(p.x, p.y);
    }
    ctx.strokeStyle = '#ffd58d';
    ctx.globalAlpha = opacity * .13;
    ctx.lineWidth = 6.2;
    ctx.stroke();
    ctx.globalAlpha = opacity * .7;
    ctx.lineWidth = 1.05;
    ctx.stroke();
    if (trail < 1) spriteAt(amberGlow, p.x, p.y, 45 * clamp(scale / 420, .55, 1.55));
  }
  const starLight = smoothStep((openingTime - 2.9) / 1.45);
  if (starLight > 0) {
    const tip = project({ x: 0, y: -.041, z: 0 }, view);
    const radius = 14 * clamp(scale / 420, .62, 1.67);
    ctx.globalAlpha = opacity * starLight * .76;
    spriteAt(amberGlow, tip.x, tip.y, radius * 9);
    ctx.globalAlpha = opacity * starLight;
    shape('#fff1d4', [
      [tip.x, tip.y - radius], [tip.x + radius * .18, tip.y - radius * .18],
      [tip.x + radius * .72, tip.y], [tip.x + radius * .18, tip.y + radius * .15],
      [tip.x, tip.y + radius], [tip.x - radius * .18, tip.y + radius * .15],
      [tip.x - radius * .72, tip.y], [tip.x - radius * .18, tip.y - radius * .18]
    ]);
  }
  ctx.restore();
}

function updateOpening(delta) {
  if (!openingFinished) {
    openingTime += delta;
    openingFinished = openingTime >= openingDuration;
  }
  stageMix = openingFinished ? 1 : smoothStep((openingTime - openingFadeStart) / (openingDuration - openingFadeStart));
  opening.hidden = openingFinished;
  opening.style.opacity = String(1 - stageMix);
  frame.style.opacity = String(stageMix);
  frame.style.visibility = stageMix > .02 ? 'visible' : 'hidden';
  const move = 1 - Math.exp(-delta * 4);
  openingOffsetX += (openingAimX - openingOffsetX) * move;
  openingOffsetY += (openingAimY - openingOffsetY) * move;
}

function updateScatter(delta) {
  scatterClock += delta;
  const active = openingFinished && (Boolean(drag) || handScatter || focusedSlot !== null || scatterClock < scatterUntil);
  const target = active ? (reducedMotion.matches ? .28 : 1) : 0;
  const previous = scatter;
  scatter += (target - scatter) * (1 - Math.exp(-(active ? 4.3 : 3.4) * delta));
  if (scatter < .002 && !active) scatter = 0;
  scatterTravel = Math.abs(scatter - previous);
  if (!reducedMotion.matches) scatterAngle += delta * scatter * .13;
}

function drawPointerMarker() {
  if (!pointerMarker) return;
  const { x, y } = pointerMarker;
  const hoveringFrame = photoAt(x, y);
  const radius = drag ? 22 : hoveringFrame ? 10 : 14;
  ctx.save();
  ctx.globalAlpha = .83;
  ctx.strokeStyle = drag ? '#f77c83' : '#f0c879';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, TAU);
  ctx.stroke();
  ctx.globalAlpha = .96;
  ctx.fillStyle = '#fff9ea';
  ctx.beginPath();
  ctx.arc(x, y, 1.4, 0, TAU);
  ctx.fill();
  ctx.restore();
}

function animate(time) {
  const delta = clamp((time - (previousTime || time)) / 1000, 0, .035);
  previousTime = time;
  if (!reducedMotion.matches) {
    elapsed += delta;
    if (!drag && !floatingMode) rotation = (rotation + delta * .18) % TAU;
  }
  const floatTarget = Number(floatingMode);
  floatingMix = reducedMotion.matches ? floatTarget : floatingMix + (floatTarget - floatingMix) * (1 - Math.exp(-3.4 * delta));
  if (Math.abs(floatingMix - floatTarget) < .001) floatingMix = floatTarget;
  if (!openingFinished) updateOpening(delta);
  updateScatter(delta);
  updateMusicRhythm(delta);
  lightPulse *= Math.exp(-7 * delta);
  ctx.clearRect(0, 0, width, height);
  if (stageMix > 0) {
    const view = cameraView();
    const ground = project(groundCenter, view);
    lightContext.clearRect(0, 0, width, height);
    drawWinterFloor(view, ground);
    drawSnow(view);
    drawTree(view, ground, delta);
    drawSceneLighting();
    for (const card of foregroundFrames) drawPhotoFrame(card, .6);
    if (openingFinished) drawPointerMarker();
  }
  if (!openingFinished) drawOpening();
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
    id: event.pointerId, x, y, card, previousFocus: focusedSlot, inOpening: !openingFinished,
    started: scatterClock, rotation, pitch, moved: false
  };
  lightPulse = 1;
  if (card) focusedSlot = card.slot;
  canvas.setPointerCapture(event.pointerId);
});
canvas.addEventListener('pointermove', (event) => {
  const { x, y } = scenePoint(event);
  if (openingFinished && event.pointerType === 'mouse') {
    pointerMarker = { x, y };
    canvas.style.cursor = 'none';
  }
  if (!openingFinished && event.pointerType !== 'touch') {
    openingAimX = (x / width - .5) * 20;
    openingAimY = (y / height - .5) * 11;
  }
  if (!drag) {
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
    if (drag.inOpening) return;
    rotation = drag.rotation + offset * .011;
    pitch = clamp(drag.pitch - lift * .011, minPitch, maxPitch);
    if (!pointerMarker) canvas.style.cursor = 'grabbing';
  }
});
canvas.addEventListener('pointerup', (event) => {
  if (event.pointerId !== drag?.id) return;
  if (drag.inOpening) {
    if (!drag.moved && !openingFinished) {
      openingTime = openingTime < openingFormed ? openingFormed : Math.max(openingTime, openingFadeStart);
      updateOpening(0);
    }
    cancelDrag();
    return;
  }
  if (!drag.moved && drag.card) {
    if (scatterClock - drag.started > .24 || drag.previousFocus === drag.card.slot) focusedSlot = null;
  } else if (!drag.moved && scatterClock - drag.started <= .15) {
    if (focusedSlot !== null) focusedSlot = null;
    else pulseScatter();
  }
  drag = null;
  canvas.style.cursor = pointerMarker ? 'none' : '';
});
function cancelDrag() {
  if (drag?.card) focusedSlot = drag.previousFocus;
  drag = null;
  canvas.style.cursor = pointerMarker ? 'none' : '';
}
canvas.addEventListener('pointercancel', cancelDrag);
canvas.addEventListener('lostpointercapture', cancelDrag);
canvas.addEventListener('pointerleave', () => {
  openingAimX = openingAimY = 0;
  pointerMarker = undefined;
  canvas.style.cursor = '';
});
get('skip-opening').addEventListener('click', () => {
  if (openingFinished) return;
  openingTime = Math.max(openingTime, openingFadeStart);
  updateOpening(0);
});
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
const settingsDialog = get('settings-dialog');

function colorShade(color, gain) {
  const hex = Number.parseInt(color.slice(1), 16);
  return '#' + [16, 8, 0].map((shift) => Math.round(clamp(((hex >> shift) & 255) * gain, 0, 255))
    .toString(16).padStart(2, '0')).join('');
}

function bindSceneRange(inputId, outputId, update) {
  const input = get(inputId);
  const output = get(outputId);
  input.addEventListener('input', () => {
    const value = Number(input.value);
    output.textContent = value;
    update(value);
  });
  return (value) => {
    input.value = value;
    output.textContent = value;
  };
}

const showParticleCount = bindSceneRange('particle-count', 'particle-total', (value) => { particleCount = value; });
const showBoxCount = bindSceneRange('box-count', 'box-total', (value) => { boxCount = value; });
const showBallCount = bindSceneRange('ball-count', 'ball-total', (value) => { ballCount = value; });
get('settings').addEventListener('click', () => {
  showParticleCount(particleCount ?? (mobile.matches ? mobileNeedleCount : needles.length));
  showBoxCount(boxCount ?? (mobile.matches ? 80 : 160));
  showBallCount(ballCount ?? (mobile.matches ? 80 : 160));
  settingsDialog.showModal();
});
get('scene-mode').addEventListener('change', (event) => { floatingMode = event.target.value === 'float'; });

function bindParticleColor(inputId, indexes) {
  get(inputId).addEventListener('input', (event) => {
    for (const index of indexes) particleLights[index] = particleLight(colorShade(event.target.value, 1 + index * .055));
  });
}
bindParticleColor('particle-color', [0, 1, 2, 3]);
bindParticleColor('accent-color', [4, 5]);
['box-color-a', 'box-color-b'].forEach((id, index) => {
  get(id).addEventListener('input', (event) => {
    const color = event.target.value;
    boxPalettes[index] = [color, colorShade(color, .56), colorShade(color, 1.33)];
  });
});
get('ball-color').addEventListener('input', (event) => {
  const color = event.target.value;
  for (let index = 0; index < ornaments.length; index++) {
    ornaments[index] = bellSprite([colorShade(color, 2.1), color, colorShade(color, .23)]);
  }
});

const countdown = get('countdown');
const countdownParts = ['天', '时', '分', '秒'].map((unit) => {
  const value = document.createElement('span');
  countdown.append(value);
  return { unit, value };
});

function updateCountdown(now = new Date()) {
  const christmas = new Date(now.getFullYear(), 11, 25);
  if (now >= new Date(now.getFullYear(), 11, 26)) christmas.setFullYear(now.getFullYear() + 1);
  const seconds = Math.max(0, Math.ceil((christmas - now) / 1000));
  const parts = [Math.floor(seconds / 86400), Math.floor(seconds / 3600) % 24, Math.floor(seconds / 60) % 60, seconds % 60];
  countdownParts.forEach(({ unit, value }, index) => {
    value.textContent = String(parts[index]).padStart(index ? 2 : 1, '0') + ' ' + unit;
  });
}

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
      changePhotoStore('readwrite', (store) => store.delete(photo.slot)).then((result) => {
        if (result === null && hasPhotoStorage) get('album-status').textContent = '已从树上移除，浏览器中的照片记录暂时无法更新。';
      });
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

let hasPhotoStorage = false;
const photoDatabase = new Promise((resolve) => {
  if (!window.indexedDB) return resolve(null);
  const request = window.indexedDB.open('christmas-gallery', 1);
  request.onupgradeneeded = () => request.result.createObjectStore('frames', { keyPath: 'slot' });
  request.onsuccess = () => resolve(request.result);
  request.onerror = request.onblocked = () => resolve(null);
}).catch(() => null);

async function changePhotoStore(mode, action) {
  const database = await photoDatabase;
  if (!database) return null;
  return new Promise((resolve) => {
    const transaction = database.transaction('frames', mode);
    const request = action(transaction.objectStore('frames'));
    transaction.oncomplete = () => resolve(request?.result ?? true);
    transaction.onabort = transaction.onerror = () => resolve(null);
  }).catch(() => null);
}

const albumReady = changePhotoStore('readonly', (store) => store.getAll()).then(async (records) => {
  hasPhotoStorage = Array.isArray(records);
  if (!hasPhotoStorage) {
    get('album-help').textContent = '选择照片，把它们放进树旁的相框。照片在当前页面有效。';
    return;
  }
  const restored = await Promise.all(records.map(async (entry) => {
    const photo = await loadPhoto(entry.file);
    return photo && { ...photo, slot: entry.slot };
  }));
  previewImages.push(...restored.filter(Boolean));
  updateAlbum();
});

get('album').addEventListener('click', () => albumDialog.showModal());
get('add-photos').addEventListener('click', () => photoInput.click());
photoInput.addEventListener('change', async () => {
  const files = Array.from(photoInput.files);
  photoInput.value = '';
  if (!files.length) return;
  const addButton = get('add-photos');
  addButton.disabled = true;
  await albumReady;
  const selected = files.slice(0, photoLimit - previewImages.length);
  const loaded = (await Promise.all(selected.map(async (file) => {
    const photo = await loadPhoto(file);
    return photo && { photo, file };
  }))).filter(Boolean);
  const usedSlots = new Set(previewImages.map((photo) => photo.slot));
  const saved = [];
  let slot = 0;
  for (const { photo, file } of loaded) {
    while (usedSlots.has(slot)) slot++;
    previewImages.push({ ...photo, slot });
    saved.push({ slot, file });
    slot++;
  }
  const messages = [];
  if (loaded.length) messages.push('已挂上 ' + loaded.length + ' 张照片。');
  if (selected.length !== files.length) messages.push('最多可挂 ' + photoLimit + ' 张照片。');
  if (loaded.length < selected.length) messages.push('有照片无法读取，请选择浏览器支持的图片。');
  if (saved.length && hasPhotoStorage) {
    const stored = await changePhotoStore('readwrite', (store) => {
      for (const entry of saved) store.put(entry);
    });
    if (stored === null) messages.push('照片已显示，浏览器存储暂时不可用。');
  }
  get('album-status').textContent = messages.join('');
  updateAlbum();
});

get('previous-photo').addEventListener('click', () => stepPhoto(-1));
get('next-photo').addEventListener('click', () => stepPhoto(1));
for (const button of document.querySelectorAll('[data-close]')) {
  button.addEventListener('click', () => get(button.dataset.close).close());
}
for (const dialog of [albumDialog, photoDialog, settingsDialog]) {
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
const trackInput = get('track-input');
let customTrack;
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
get('choose-track').addEventListener('click', () => trackInput.click());
trackInput.addEventListener('change', () => {
  const [file] = trackInput.files;
  trackInput.value = '';
  if (!file) return;
  if (customTrack) URL.revokeObjectURL(customTrack);
  customTrack = URL.createObjectURL(file);
  const wasPlaying = !music.paused;
  music.src = customTrack;
  get('track-name').textContent = file.name;
  get('track-status').textContent = '';
  if (wasPlaying) playMusic(true);
});
music.addEventListener('error', () => {
  if (customTrack) get('track-status').textContent = '这首音乐无法播放，请选择 MP3 或其他浏览器支持的音频。';
});
playMusic(true);

const cameraButton = get('camera');
const cameraVideo = get('camera-video');
const cameraPreview = get('camera-preview');
const handAssets = './vendor/mediapipe-hands/';
let handsScript;
let stream, cameraLoop;
let cameraDetector, cameraInference;
let cameraRequest = 0;
let gestureFrame = 0;
let lastVideoTime = -1;
let fistFrames = 0;
let pinchFrames = 0;
let gestureFrameSlot = null;
let frameBeforePinch = null;

function loadHandsScript() {
  if (!handsScript) {
    handsScript = new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.async = true;
      script.src = handAssets + 'hands.js';
      script.onload = () => typeof window.Hands === 'function' ? resolve(window.Hands) : reject(new Error('Hands unavailable'));
      script.onerror = () => reject(new Error('Hands script failed to load'));
      document.head.append(script);
    }).catch((error) => {
      handsScript = undefined;
      throw error;
    });
  }
  return handsScript;
}

async function createDetector() {
  const Hands = await loadHandsScript();
  const detector = new Hands({ locateFile: (file) => handAssets + file });
  detector.setOptions({ modelComplexity: 1, maxNumHands: 1, minDetectionConfidence: .5, minTrackingConfidence: .5 });
  try {
    await detector.initialize();
    return detector;
  } catch (error) {
    releaseDetector(detector);
    throw error;
  }
}

function releaseDetector(detector, pending) {
  if (detector) Promise.resolve(pending).catch(() => {}).then(() => detector.close()).catch(() => {});
}

function setCameraButton(text, active) {
  cameraButton.querySelector('span').textContent = text;
  cameraButton.setAttribute('aria-pressed', String(active));
}

function stopCamera() {
  cameraRequest++;
  cancelAnimationFrame(cameraLoop);
  releaseDetector(cameraDetector, cameraInference);
  cameraDetector = cameraInference = undefined;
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

async function trackCamera(detector, request, time) {
  if (request !== cameraRequest) return;
  if (cameraVideo.readyState >= 2 && cameraVideo.currentTime !== lastVideoTime && time - gestureFrame >= 75) {
    gestureFrame = time;
    lastVideoTime = cameraVideo.currentTime;
    try {
      cameraInference = detector.send({ image: cameraVideo });
      await cameraInference;
    } catch {
      if (request === cameraRequest) {
        stopCamera();
        notify('手势识别中断，已关闭摄像头。');
      }
      return;
    }
    if (request !== cameraRequest) return;
    cameraInference = undefined;
  }
  cameraLoop = requestAnimationFrame((nextTime) => trackCamera(detector, request, nextTime));
}

cameraButton.addEventListener('click', async () => {
  if (cameraButton.getAttribute('aria-pressed') === 'true') {
    stopCamera();
    return;
  }
  if (!navigator.mediaDevices?.getUserMedia || window.location?.protocol === 'file:') {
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
    if (request !== cameraRequest) {
      releaseDetector(detector);
      return;
    }
    cameraDetector = detector;
    detector.onResults((result) => {
      if (request === cameraRequest) handleHand(result.multiHandLandmarks?.[0]);
    });
    setCameraButton('关闭手势', true);
    notify('手势已开启。');
    cameraLoop = requestAnimationFrame((time) => trackCamera(detector, request, time));
  } catch (error) {
    if (request !== cameraRequest) return;
    stopCamera();
    const errors = {
      NotAllowedError: '摄像头权限未开启，请在浏览器的网站权限中允许。',
      NotFoundError: '没有找到可用的摄像头。',
      NotReadableError: '摄像头无法启动，请检查是否被其他应用占用。'
    };
    notify(loadingModel ? '手势引擎加载失败，请确认网站已发布手势资源。' : errors[error.name] || '摄像头暂时无法启动。');
  }
});

document.addEventListener('keydown', (event) => {
  if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey) return;
  if (photoDialog.open) {
    if (event.key === 'ArrowLeft') stepPhoto(-1);
    if (event.key === 'ArrowRight') stepPhoto(1);
    return;
  }
  if (albumDialog.open || settingsDialog.open) return;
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
updateCountdown();
setInterval(updateCountdown, 1000);
resize();
updateOpening(0);
requestAnimationFrame(animate);
