'use strict';

const $ = id => document.getElementById(id);
const svgNamespace = 'http://www.w3.org/2000/svg';
const clamp = (value, min = 0, max = 1) => Math.min(max, Math.max(min, value));
const lerp = (a, b, t) => a + (b - a) * t;
const ease = t => t * t * (3 - 2 * t);
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const asset = name => 'assets/' + name + '.webp';
const progressParam = new URLSearchParams(location.search).get('stufe');
const progressMode = progressParam !== null;
const initialLevel = progressMode ? (/^(?:[0-9]|10)$/.test(progressParam) ? Number(progressParam) : 0) : 10;

function svg(tag, attributes = {}, parent) {
  const node = document.createElementNS(svgNamespace, tag);
  for (const [name, value] of Object.entries(attributes)) node.setAttribute(name, value);
  parent?.append(node);
  return node;
}

const definitions = [
  ['Startknopf', 256, 411, .36, 284, 270, [270, 425, 76, 73]],
  ['Zahnräder', 405, 361, .48, 376, 372, [419, 374, 151, 148]],
  ['Hüpffeder', 500, 177, .52, 268, 367, [521, 181, 104, 176]],
  ['Trichter', 653, 117, .44, 350, 362, [661, 122, 134, 116]],
  ['Kugelbahn', 675, 260, .55, 405, 325, [684, 270, 205, 156]],
  ['Wippe', 739, 413, .59, 467, 270, [761, 434, 227, 120]],
  ['Blasebalg', 704, 531, .48, 645, 311, [714, 548, 203, 121]],
  ['Rohre', 935, 485, .39, 592, 349, [943, 489, 217, 122]],
  ['Kurbel und Glocke', 964, 300, .43, 482, 344, [969, 305, 184, 132]],
  ['Sternenklappe', 990, 86, .44, 429, 369, [1004, 94, 158, 142]],
];

const inletPath = 'M925 606 Q951 614 956.45 575.48';
const outletPath = 'M1145.21 538.82 Q1172 527 1169 484 Q1167 449 1129 441 H1085';
const connections = [
  [2, 'M351 466 C373 469 399 459 423 443'],
  [3, 'M530 416 Q549 392 565 350'],
  [4, 'M576 353 C623 368 648 327 658 288 L675 262'],
  [5, 'M695 266 Q711 266 719 278'],
  [5, 'M725 424 V476 Q725 495 707 495 H516'],
  [6, 'M875 552 V606 H835'],
  [7, 'M769 523 Q763 554 748 624'],
  [8, inletPath],
  [9, outletPath],
  [10, 'M1129 320 Q1172 319 1171 277 V230 Q1171 213 1148 213'],
];

for (const [step, path] of connections) {
  const group = svg('g', { 'data-step': step, class: 'leitung' }, $('leitungen'));
  svg('path', { d: path, fill: 'none', stroke: '#bd8b63', 'stroke-width': 12, 'stroke-linecap': 'round' }, group);
  svg('path', { d: path, fill: 'none', stroke: '#eeca91', 'stroke-width': 8 }, group);
  svg('path', { d: path, fill: 'none', stroke: '#fff0c8', 'stroke-width': 2, opacity: '.8' }, group);
}

const layerFiles = [];
function layer(part, file) {
  layerFiles.push(asset(file));
  return svg('image', { href: asset(file), width: part.width, height: part.height }, part.art);
}

const parts = definitions.map(([name, x, y, scale, width, height, hit], index) => {
  const art = svg('g', { transform: 'translate(' + x + ' ' + y + ') scale(' + scale + ')' }, $('bauteile'));
  const overlay = document.createElement('button');
  overlay.type = 'button';
  overlay.setAttribute('aria-label', 'Ab ' + name + ' starten');
  overlay.tabIndex = progressMode ? 0 : -1;
  overlay.title = 'Ab ' + name + ' starten';
  const [left, top, hitWidth, hitHeight] = hit;
  Object.assign(overlay.style, {
    left: left / 12 + '%', top: top / 6.75 + '%',
    width: hitWidth / 12 + '%', height: hitHeight / 6.75 + '%',
  });
  const control = document.createElement('button');
  control.type = 'button';
  control.textContent = name;
  for (const button of [overlay, control]) {
    button.dataset.teil = String(index + 1);
    button.addEventListener('click', () => startChain(index));
  }
  $('treffer').append(overlay);
  $('einzelteile').append(control);
  return { name, x, y, scale, width, height, art, overlay, control };
});

const [startButton, gears, spring, funnel, track, seesaw, bellows, tubes, crank, hatch] = parts;
layer(startButton, 'knopfgehaeuse');
const cap = layer(startButton, 'knopf');
const capLight = svg('circle', { cx: 145, cy: 136, r: 83, fill: 'url(#schein)', opacity: 0 }, startButton.art);
const pink = layer(gears, 'zahnrad-rosa');
const gold = layer(gears, 'zahnrad-gold');
const mint = layer(gears, 'zahnrad-mint');
const coil = layer(spring, 'spirale');
layer(spring, 'federsockel');
const plate = layer(spring, 'federteller');
const funnelImage = layer(funnel, 'trichter');
layer(track, 'kugelbahn');
const beam = layer(seesaw, 'wippbalken');
layer(seesaw, 'wippstaender');
const folds = layer(bellows, 'balg-falten');
const nozzle = layer(bellows, 'balg-duese');
layer(bellows, 'balg-hinten');
const tubeImage = layer(tubes, 'rohre');
layer(crank, 'kurbelgestell');
const wheel = layer(crank, 'kurbelrad');
const handle = layer(crank, 'kurbelgriff');
const bell = layer(crank, 'gloeckchen');

const halo = svg('ellipse', { cx: 218, cy: 212, rx: 285, ry: 260, fill: 'url(#schein)', opacity: 0 }, hatch.art);
const litDoor = svg('path', {
  d: 'M69 310 C67 193 112 112 219 110 C309 109 357 179 359 253 V309 Q217 321 69 310Z',
  fill: 'url(#licht)', opacity: 0,
}, hatch.art);
layer(hatch, 'klappenrahmen');
const door = layer(hatch, 'klappentuer');
const sparks = [0, 1, 2, 3, 4].map(() => svg('path', {
  d: 'M0 -9 Q1 -1 8 0 Q1 1 0 9 Q-1 1 -8 0 Q-1 -1 0 -9Z',
  fill: '#fffaf0', stroke: '#e4b168', opacity: 0,
}, hatch.art));

const effects = $('effekte');
const artworkDefs = $('maschine').querySelector('defs');
const funnelClip = svg('clipPath', { id: 'trichterkante' }, artworkDefs);
svg('rect', { x: 703, y: 120, width: 48, height: 34 }, funnelClip);
const marbleLayer = svg('g', {}, effects);
const marble = svg('image', { href: asset('kugel'), width: 30, height: 28.2, opacity: 0 }, marbleLayer);
layerFiles.push(asset('kugel'));
const air = Array.from({ length: 3 }, (_, i) => svg('circle', {
  fill: 'url(#luft)', stroke: '#fff7ff', 'stroke-width': .9, r: 4 + i % 3, opacity: 0,
}, effects));
const route = d => svg('path', { d, fill: 'none', stroke: 'none' }, effects);
const marbleRoute = route('M719 278 C740 293 801 297 848 309 C921 331 822 339 766 343 C661 350 700 376 741 380 L821 379');
const inletRoute = route(inletPath);
const tubeRoute = route(
  'M55 232 C72 247 105 250 150 250 C192 250 194 260 213 286 ' +
  'C237 319 294 310 294 266 L293 170 C293 132 320 111 365 111 ' +
  'C411 112 411 70 443 49 C482 25 521 49 533 85 Q540 111 539 138'
);
const outletRoute = route(outletPath);
const inletLength = inletRoute.getTotalLength();
const tubeLength = tubeRoute.getTotalLength() * tubes.scale;
const outletLength = outletRoute.getTotalLength();
const tubeGlow = svg('circle', { r: 15, fill: 'url(#schein)', opacity: 0 }, effects);
const tubeBall = svg('image', { href: asset('kugel'), width: 18, height: 17, opacity: 0 }, effects);

const bulgeRadius = 66;
const bulgeScale = 92;
const bulge = svg('filter', {
  id: 'rohrwoelbung', x: -40, y: -40, width: tubes.width + 80, height: tubes.height + 80,
  filterUnits: 'userSpaceOnUse', primitiveUnits: 'userSpaceOnUse',
  'color-interpolation-filters': 'sRGB',
}, artworkDefs);
svg('feFlood', { 'flood-color': '#808080', result: 'neutral' }, bulge);
const bulgeMap = svg('feImage', {
  href: makeBulgeMap(), width: 2 * bulgeRadius, height: 2 * bulgeRadius, result: 'verformung',
}, bulge);
svg('feComposite', { in: 'verformung', in2: 'neutral', operator: 'over', result: 'feld' }, bulge);
const tubeDisplacement = svg('feDisplacementMap', {
  in: 'SourceGraphic', in2: 'feld', scale: 0, xChannelSelector: 'R', yChannelSelector: 'G',
}, bulge);

function makeBulgeMap() {
  const map = document.createElement('canvas');
  map.width = map.height = bulgeRadius * 2;
  const canvas = map.getContext('2d');
  const pixels = canvas.createImageData(map.width, map.height);
  for (let y = 0; y < map.height; y++) {
    for (let x = 0; x < map.width; x++) {
      const dx = x + .5 - bulgeRadius;
      const dy = y + .5 - bulgeRadius;
      const relativeRadius = (dx * dx + dy * dy) / (bulgeRadius * bulgeRadius);
      const strength = .95 * clamp(1 - relativeRadius) ** 2;
      const i = (y * map.width + x) * 4;
      pixels.data[i] = Math.round(128 - 255 * dx * strength / bulgeScale);
      pixels.data[i + 1] = Math.round(128 - 255 * dy * strength / bulgeScale);
      pixels.data[i + 2] = 128;
      pixels.data[i + 3] = 255;
    }
  }
  canvas.putImageData(pixels, 0, 0);
  return map.toDataURL();
}
const steam = [0, 1, 2].map(() => svg('circle', { fill: '#fff9ee', opacity: 0 }, effects));

const rotate = (node, angle, x, y) => node.setAttribute('transform', 'rotate(' + angle + ' ' + x + ' ' + y + ')');
const translate = (node, x, y) => node.setAttribute('transform', 'translate(' + x + ' ' + y + ')');
const opacity = (node, value) => node.setAttribute('opacity', value);
const point = (path, position) => path.getPointAtLength(clamp(position) * path.getTotalLength());

function showTubeBall(x, y, visibility) {
  translate(tubeBall, x - 9, y - 8.5);
  translate(tubeGlow, x, y);
  opacity(tubeBall, visibility);
  opacity(tubeGlow, visibility * .72);
}

function flattenTube() {
  tubeImage.removeAttribute('filter');
  tubeDisplacement.setAttribute('scale', 0);
}

function animateTube(t) {
  const reachesBell = level >= 9;
  const progress = clamp((t - .025) / .935);
  const from = parkedBall === 'rohrende' ? inletLength + tubeLength : 0;
  const to = inletLength + tubeLength + (reachesBell ? outletLength : 0);
  const travel = lerp(from, to, progress);
  const appear = from ? 1 : ease(clamp(t / .075));
  const visibility = appear * (reachesBell ? ease(clamp((1 - t) / .065)) : 1);
  if (travel < inletLength) {
    const start = inletRoute.getPointAtLength(travel);
    showTubeBall(start.x, start.y, visibility);
  } else if (travel < inletLength + tubeLength || !reachesBell) {
    const progress = clamp((travel - inletLength) / tubeLength);
    const center = tubeRoute.getPointAtLength(progress * tubeLength / tubes.scale);
    const strength = ease(clamp(progress * 15)) * ease(clamp((1 - progress) * 15));
    bulgeMap.setAttribute('x', center.x - bulgeRadius);
    bulgeMap.setAttribute('y', center.y - bulgeRadius);
    tubeDisplacement.setAttribute('scale', bulgeScale * strength);
    tubeImage.setAttribute('filter', 'url(#rohrwoelbung)');
    showTubeBall(tubes.x + center.x * tubes.scale, tubes.y + center.y * tubes.scale, visibility);
  } else {
    flattenTube();
    const exit = outletRoute.getPointAtLength(travel - inletLength - tubeLength);
    showTubeBall(exit.x, exit.y, visibility);
  }
}

const ballStops = {
  feder: { step: 3, x: 571, y: 187, onwardAt: 4, next: 2, message: 'Die Kugel liegt auf dem Federteller.' },
  trichter: { step: 4, x: 727, y: 150, onwardAt: 5, next: 3, message: 'Die Kugel wartet im Trichter auf die Kugelbahn.' },
  einlauf: { step: 5, x: 719, y: 278, message: 'Die Kugel liegt am Anfang der Bahn.' },
  bahnende: { step: 5, x: 821, y: 379, onwardAt: 6, next: 5, message: 'Die Kugel wartet am Ende der Bahn auf die Wippe.' },
  wippe: { step: 6, x: 760, y: 516, onwardAt: 7, next: 6, message: 'Die Kugel bleibt am Ende der Wippe liegen.' },
  balg: { step: 7, onwardAt: 8, next: 7, message: 'Die Kugel wartet im Blasebalg auf die Wirbelrohre.' },
  rohrende: { step: 8, onwardAt: 9, next: 7, message: 'Die Kugel wartet am Rohrende auf die Glocke.' },
};

const ballAtStart = ['feder', 'feder', 'feder', 'trichter', 'einlauf', 'bahnende', 'balg', 'balg', null, null];

function showMarble(x, y, alpha = 1, insideFunnel = false) {
  if (insideFunnel) marbleLayer.setAttribute('clip-path', 'url(#trichterkante)');
  else marbleLayer.removeAttribute('clip-path');
  translate(marble, x - 15, y - 14);
  opacity(marble, alpha);
}

function lightHatch(amount) {
  opacity(litDoor, amount);
  opacity(halo, amount * .88);
  const sx = Math.cos(amount * 1.37);
  door.setAttribute('transform', 'translate(359 0) scale(' + sx + ' 1) translate(-359 0)');
}

function resetArt() {
  for (const node of [cap, pink, gold, mint, coil, plate, funnelImage, folds, nozzle, wheel, handle, bell, door]) {
    node.removeAttribute('transform');
  }
  flattenTube();
  rotate(beam, parkedBall === 'wippe' ? -9 : 25, 242, 123);
  for (const node of [capLight, marble, halo, litDoor, ...air, ...steam, ...sparks, tubeBall, tubeGlow]) opacity(node, 0);
  const stop = ballStops[parkedBall];
  if (!stop || level < stop.step) return;
  if (parkedBall === 'rohrende') {
    const end = outletRoute.getPointAtLength(0);
    showTubeBall(end.x, end.y, 1);
  } else if (stop.x !== undefined) {
    showMarble(stop.x, stop.y, 1, parkedBall === 'trichter');
  }
}

let level = initialLevel;
let selectedLevel = level;
let lastStart = 0;
let parkedBall = level >= 3 ? 'feder' : null;
let ready = false;
let run = null;
let phase = 'bereit';
const soundVolume = .66;
let sound = true;
let context;
let master;
let noise;
const sources = new Set();

function enableSound() {
  if (!sound) return;
  const Audio = window.AudioContext || window.webkitAudioContext;
  if (!Audio) return;
  if (!context) {
    context = new Audio();
    master = context.createGain();
    master.gain.value = soundVolume;
    const compressor = context.createDynamicsCompressor();
    compressor.threshold.value = -18;
    compressor.ratio.value = 3;
    master.connect(compressor).connect(context.destination);
    noise = context.createBuffer(1, context.sampleRate * 2, context.sampleRate);
    const data = noise.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  }
  if (context.state !== 'running') context.resume().catch(() => {});
}

const tone = (frequency, volume, duration, options = {}) => ({ frequency, volume, duration, ...options });
const texture = (frequency, volume, duration, options = {}) => tone(frequency, volume, duration, { noise: true, ...options });

const sounds = {
  switch: [tone(208, .23, .10, { end: 96, wave: 'triangle' }), texture(2300, .34, .042, { q: 1.4 })],
  steam: [texture(1750, .24, .38, { end: 680, attack: .06 }), texture(4050, .12, .29, { delay: .04, attack: .06 })],
  gearLow: [tone(294, .105, .072, { end: 167, wave: 'triangle' }), texture(1360, .21, .046, { q: 2 })],
  gearHigh: [tone(454, .095, .079, { end: 250, wave: 'triangle' }), texture(2080, .18, .045, { q: 2 })],
  springPress: [texture(930, .17, .24, { end: 420, attack: .064 }), tone(155, .09, .26, { end: 100, wave: 'triangle', attack: .05 })],
  springRelease: [
    tone(223, .34, .39, { end: 93, wave: 'triangle', wobble: 32 }),
    tone(530, .10, .22, { end: 230, wobble: 34 }),
    texture(2670, .17, .063, { q: 1.4 }),
  ],
  funnel: [
    tone(498, .22, .28),
    tone(1370, .095, .17),
    tone(1990, .047, .10),
    texture(2460, .11, .069),
  ],
  chute: [texture(1400, .25, .25, { end: 410, q: 2.4, attack: .032 }), tone(275, .08, .22, { end: 135, wave: 'triangle' })],
  rail: [
    texture(620, .25, 1.16, { end: 1020, q: 1.9, attack: .11 }),
    texture(1610, .12, .93, { end: 770, q: 2.1, attack: .16 }),
  ],
  railJoint: [tone(380, .17, .12, { end: 240, wave: 'triangle' }), texture(1820, .16, .055)],
  seesawHit: [tone(147, .26, .15, { end: 69, wave: 'triangle' }), texture(720, .30, .078, { q: 2.6 })],
  seesawClack: [tone(109, .27, .14, { end: 70, wave: 'triangle' }), texture(1320, .31, .088, { end: 430, q: 1.1 })],
  bellows: [
    texture(990, .40, .49, { end: 370, q: .8, attack: .046 }),
    texture(2400, .18, .28, { end: 1030, attack: .03 }),
    tone(160, .095, .21, { end: 102, wave: 'triangle', attack: .033 }),
  ],
  bubbleLow: [tone(204, .15, .20, { end: 470, attack: .012 }), texture(950, .15, .12, { end: 1460, q: 3 })],
  bubbleHigh: [tone(322, .16, .19, { end: 680, attack: .012 }), texture(1550, .15, .13, { end: 2150, q: 3.2 })],
  crank: [texture(990, .14, .16, { end: 650, q: 1.8 }), tone(142, .14, .15, { end: 110, wave: 'triangle' })],
  bell: [tone(786, .24, .68), tone(1572, .084, .49), tone(2137, .055, .38), tone(3372, .024, .17)],
  latch: [texture(2840, .21, .12, { q: 3.5 }), tone(202, .18, .145, { end: 105, wave: 'triangle' })],
  spark: [tone(1047, .125, .45, { attack: .027 }), tone(1568, .082, .51, { delay: .11, attack: .026 })],
  takeoff: [
    texture(1670, .13, .52, { end: 660, attack: .08 }),
    tone(784, .125, .47, { attack: .028 }),
    tone(1047, .105, .51, { delay: .13, attack: .026 }),
    tone(1319, .082, .61, { delay: .24, attack: .024 }),
  ],
};

function playSound(name) {
  if (!sound || !context || context.state === 'closed') return;
  const now = context.currentTime;
  for (const layer of sounds[name]) playLayer(layer, now);
}

function playLayer(layer, now) {
  const {
    frequency, volume, duration, noise: isNoise, end = frequency,
    wave = 'sine', delay = 0, attack = .006, q = 1, wobble = 0,
  } = layer;
  const start = now + delay;
  const source = isNoise ? context.createBufferSource() : context.createOscillator();
  const envelope = context.createGain();
  envelope.gain.setValueAtTime(.0001, start);
  envelope.gain.exponentialRampToValueAtTime(volume, start + attack);
  envelope.gain.exponentialRampToValueAtTime(.0001, start + duration);
  envelope.connect(master);

  const filter = isNoise ? context.createBiquadFilter() : null;
  if (filter) {
    source.buffer = noise;
    filter.type = 'bandpass';
    filter.Q.value = q;
    source.connect(filter).connect(envelope);
  } else {
    source.type = wave;
    source.connect(envelope);
  }
  const pitch = (filter ?? source).frequency;
  pitch.setValueAtTime(frequency, start);
  pitch.exponentialRampToValueAtTime(end, start + duration);
  const oscillator = wobble ? context.createOscillator() : null;
  if (oscillator) {
    const depth = context.createGain();
    oscillator.frequency.value = 17;
    depth.gain.setValueAtTime(wobble, start);
    depth.gain.exponentialRampToValueAtTime(.01, start + duration);
    oscillator.connect(depth).connect(pitch);
    oscillator.start(start);
    oscillator.stop(start + duration);
    oscillator.onended = () => { oscillator.disconnect(); depth.disconnect(); };
  }

  sources.add(source);
  source.onended = () => {
    sources.delete(source);
    source.disconnect();
    filter?.disconnect();
    envelope.disconnect();
  };
  if (isNoise) source.start(start, Math.random() * .55);
  else source.start(start);
  source.stop(start + duration);
}

function quiet() {
  if (!master) return;
  master.gain.setTargetAtTime(sound ? soundVolume : 0, context.currentTime, .01);
  for (const source of sources) source.stop();
}

function tween(signal, duration, draw) {
  return new Promise((resolve, reject) => {
    let frame;
    let first;
    const abort = () => {
      cancelAnimationFrame(frame);
      reject(signal.reason);
    };
    if (signal.aborted) { abort(); return; }
    signal.addEventListener('abort', abort, { once: true });
    const tick = time => {
      first ??= time;
      const t = clamp((time - first) / (reducedMotion.matches ? duration * .63 : duration));
      draw(t);
      if (t < 1) frame = requestAnimationFrame(tick);
      else {
        signal.removeEventListener('abort', abort);
        resolve();
      }
    };
    frame = requestAnimationFrame(tick);
  });
}

function cues(entries) {
  let index = 0;
  return progress => {
    while (index < entries.length && progress >= entries[index][0]) {
      playSound(entries[index][1]);
      index++;
    }
  };
}

function showBallDrop(progress) {
  showMarble(760 - 12 * progress, 516 + 36 * progress ** 2, 1 - clamp((progress - .65) / .35));
}

function animateSpring(t) {
  const { x, y } = ballStops.feder;
  const target = ballStops.trichter;
  const launch = .45;
  const arrival = .91;
  const progress = clamp((t - launch) / (arrival - launch));
  const compression = 49;
  const lift = -22;
  const plateOffset = t < .12 ? 0
    : t < .34 ? compression * ease((t - .12) / .22)
      : t < launch ? lerp(compression, lift, ease((t - .34) / (launch - .34)))
        : lift * (1 - ease(clamp((t - launch) / .25)));
  translate(plate, 0, plateOffset);
  coil.setAttribute('transform', 'translate(0 303) scale(1 ' + (1 - plateOffset / 215) + ') translate(0 -303)');

  if (t <= launch) {
    showMarble(x, y + plateOffset * spring.scale);
    return;
  }

  const reachesFunnel = level >= target.step;
  const endY = reachesFunnel ? target.y : y;
  const startY = y + lift * spring.scale;
  const ballY = lerp(startY, endY, progress) - (reachesFunnel ? 77 : 56) * 4 * progress * (1 - progress);
  const ballX = reachesFunnel ? lerp(x, target.x, progress) : x;
  showMarble(ballX, ballY, 1, reachesFunnel && progress >= .86);
  if (reachesFunnel && t >= arrival) {
    const settle = (t - arrival) / (1 - arrival);
    rotate(funnelImage, 3 * Math.sin(settle * Math.PI) * (1 - settle), 100, 324);
  }
}

const actions = [
  [540, 'Klick! Der Kessel bekommt Dampf.', t => {
    const press = Math.sin(Math.PI * t);
    const scale = 1 - .075 * press;
    cap.setAttribute('transform', 'translate(145 136) scale(' + scale + ') translate(-145 -136)');
    opacity(capLight, press * .8);
    steam.forEach((puff, i) => {
      const travel = clamp((t - i * .12) / .77);
      puff.setAttribute('cx', 124 + travel * (20 + i * 12));
      puff.setAttribute('cy', 176 - travel * (48 + i * 6));
      puff.setAttribute('r', 9 + travel * 14);
      opacity(puff, Math.sin(Math.PI * travel) * .67);
    });
  }, [[.08, 'switch'], [.37, 'steam']]],
  [980, 'Ratter, ratter. Die Zahnräder greifen ein.', t => {
    rotate(mint, -360 * ease(t), 125, 174);
    rotate(pink, 360 * ease(t), 270, 105);
    rotate(gold, 360 * ease(t), 265, 273);
  }, [[.08, 'gearLow'], [.23, 'gearHigh'], [.34, 'gearLow'], [.43, 'gearHigh'], [.53, 'gearLow'], [.64, 'gearHigh'], [.80, 'gearLow']]],
  [1680, 'Boing! Die Feder schießt die Kugel hoch.', animateSpring, [[.13, 'springPress'], [.45, 'springRelease'], [.91, 'funnel']]],
  [790, 'Pling! Die Kugel rutscht durch den Trichter.', t => {
    const wobble = Math.sin(t * Math.PI * 6) * (1 - t) * 3;
    rotate(funnelImage, wobble, 100, 324);
    const alreadyAbove = parkedBall === 'trichter' ? 150 : 127;
    if (t < .45) {
      const halfway = (t / .45) ** 2;
      showMarble(727, lerp(alreadyAbove, 150, halfway), 1, alreadyAbove === 150 || halfway > .3);
    } else if (level < 5) showMarble(727, 150, 1, true);
    else if (t < .68) showMarble(727, lerp(150, 166, (t - .45) / .23), 1, true);
    else showMarble(lerp(695, 719, (t - .68) / .32), lerp(257, 278, (t - .68) / .32));
  }, [[.24, 'funnel'], [.51, 'chute']]],
  [1370, 'Hui! Die Kugel nimmt die Kurven.', t => {
    const p = point(marbleRoute, .32 * t + .68 * ease(t));
    showMarble(p.x, p.y);
  }, [[.02, 'rail'], [.22, 'railJoint'], [.47, 'railJoint'], [.72, 'railJoint'], [.93, 'railJoint']]],
  [980, 'Klack! Die Wippe trifft den Blasebalg.', t => {
    const p = clamp((t - .36) / .39);
    const bounce = level >= 7 ? 6 * Math.sin(t * 19) * clamp((t - .73) * 3) : 0;
    rotate(beam, lerp(25, -9, ease(p)) + bounce, 242, 123);
    if (t < .36) showMarble(lerp(821, 805, t / .36), lerp(379, 453, (t / .36) ** 2));
    else if (t < .76 || level < 7) showMarble(lerp(805, 760, ease(p)), lerp(453, 516, ease(p)));
    else showBallDrop((t - .76) / .24);
  }, [[.36, 'seesawHit'], [.71, 'seesawClack']]],
  [790, 'Pffft! Der Blasebalg drückt Luft in die Rohre.', t => {
    if (parkedBall === 'wippe') {
      if (t < .26) showBallDrop(t / .26);
      else opacity(marble, 0);
    }
    const progress = parkedBall === 'wippe' ? clamp((t - .22) / .78) : t;
    const push = -67 * Math.sin(Math.PI * progress) ** 2;
    folds.setAttribute('transform', 'translate(220 0) scale(' + (1 + push / 136) + ' 1) translate(-220 0)');
    translate(nozzle, push, 0);
    air.forEach((bubble, i) => {
      const p = clamp((progress - .27 - i * .11) / .48);
      const first = point(inletRoute, p * .76);
      translate(bubble, first.x + push * (1 - p), first.y);
      opacity(bubble, Math.sin(Math.PI * p));
    });
  }, [[.30, 'bellows']]],
  [2890, 'Blubb! Die Kugel saust durch die Wirbelrohre.', animateTube, [
    [.09, 'bubbleLow'], [.23, 'bubbleHigh'], [.42, 'bubbleLow'], [.62, 'bubbleHigh'], [.81, 'bubbleLow'], [.95, 'funnel'],
  ]],
  [1180, 'Bimmel! Die Kurbel zieht am Verschluss.', t => {
    const turn = 360 * ease(clamp(t / .81));
    rotate(wheel, turn, 188, 149);
    rotate(handle, turn, 188, 149);
    rotate(bell, 23 * Math.sin(t * 26) * Math.sin(Math.PI * t), 383, 69);
  }, [[.10, 'crank'], [.20, 'crank'], [.30, 'bell'], [.58, 'bell']]],
  [1130, 'Die Klappe geht auf. Wer steckt dahinter?', t => {
    lightHatch(ease(clamp(t / .67)));
    sparks.forEach((star, i) => {
      const p = clamp((t - .2 - .09 * i) / .54);
      translate(star, lerp(207, 42 + i * 69, p), lerp(205, 50 + (i % 2) * 74, p));
      opacity(star, Math.sin(Math.PI * p));
    });
  }, [[.06, 'latch'], [.25, 'spark']]],
];

const video = $('film');
const noFinale = () => $('finale').hidden;

const flight = $('blasenflug').getContext('2d');
const bubbleFrame = document.createElement('canvas');
bubbleFrame.width = bubbleFrame.height = 384;
const bubble = bubbleFrame.getContext('2d');
const rim = bubble.createRadialGradient(192, 192, 171, 192, 192, 192);
rim.addColorStop(0, '#fff');
rim.addColorStop(1, '#fff0');
let filmTick;
let takeoffPlayed = false;

// Bubble centres sampled at quarter-second intervals in the original 360 × 202 proxy.
const filmCentres = [
  [89, 122], [92, 122], [96, 120], [102, 117], [109, 113],
  [121, 111], [132, 106], [148, 101], [166, 94], [188, 87],
  [209, 81], [232, 76], [253, 74], [275, 72], [299, 71],
];
const flightDuration = 3.48;

function clearFlight() {
  cancelAnimationFrame(filmTick);
  flight.clearRect(0, 0, 1200, 675);
}

function flightPosition(time) {
  const p = clamp(time / flightDuration) ** 1.27;
  return {
    x: lerp(hatch.x + 212 * hatch.scale, -130, p),
    y: lerp(hatch.y + 214 * hatch.scale, 68, p) + 171 * Math.sin(Math.PI * p),
    r: lerp(14, 111, ease(clamp(time / .89))),
  };
}

function drawFlight() {
  if (noFinale()) return;
  flight.clearRect(0, 0, 1200, 675);
  const time = video.currentTime;
  lightHatch(1 - ease(clamp((time - .8) / 1.25)));
  if (video.readyState >= 2 && time < flightDuration) {
    const sample = time * 4;
    const i = Math.floor(sample);
    const [xa, ya] = filmCentres[i];
    const [xb, yb] = filmCentres[i + 1];
    const rx = 57 * video.videoWidth / 360;
    const ry = 57 * video.videoHeight / 202;
    const x = lerp(xa, xb, sample - i) * video.videoWidth / 360;
    const y = lerp(ya, yb, sample - i) * video.videoHeight / 202;
    bubble.clearRect(0, 0, 384, 384);
    bubble.save();
    bubble.translate(384, 0);
    bubble.scale(-1, 1);
    bubble.drawImage(video, x - rx, y - ry, rx * 2, ry * 2, 0, 0, 384, 384);
    bubble.restore();
    bubble.globalCompositeOperation = 'destination-in';
    bubble.fillStyle = rim;
    bubble.fillRect(0, 0, 384, 384);
    bubble.globalCompositeOperation = 'source-over';

    for (let i = 1; i <= 7; i++) {
      const earlier = time - i * .092 - .14;
      if (earlier < .28) break;
      const trail = flightPosition(earlier);
      const size = 8 - i * .7;
      flight.beginPath();
      flight.arc(trail.x + 29, trail.y + 38 + 17 * Math.sin(i * 2), size, 0, Math.PI * 2);
      flight.fillStyle = 'rgba(177, 208, 227, .48)';
      flight.strokeStyle = '#fffcf8';
      flight.lineWidth = 1.6;
      flight.fill();
      flight.stroke();
    }
    const position = flightPosition(time);
    flight.drawImage(bubbleFrame, position.x - position.r, position.y - position.r, position.r * 2, position.r * 2);
  }
  if (!video.paused && !video.ended) filmTick = requestAnimationFrame(drawFlight);
}

function render() {
  const busy = phase !== 'bereit';
  for (const [i, part] of parts.entries()) {
    const visible = i < level;
    part.art.style.display = visible ? '' : 'none';
    part.overlay.hidden = !visible;
    part.control.hidden = !visible;
    part.overlay.disabled = !ready || busy;
    part.control.disabled = !ready || busy;
  }
  for (const line of $('leitungen').children) line.style.display = Number(line.dataset.step) <= level ? '' : 'none';
  $('start').disabled = !ready || busy || level === 0;
  $('stopp').hidden = !run;
  $('stufe').disabled = !ready || busy;
  $('weniger').disabled = !ready || busy || level === 0;
  $('mehr').disabled = !ready || busy || level === 10;
  $('stufenstand').textContent = level + ' von 10';
  $('buehne').setAttribute('aria-busy', String(!ready));
}

function resetMessage() {
  const firstPart = progressMode ? 'Nach deiner ersten fertigen Runde kommt das erste Bauteil dazu.'
    : 'Füge das erste Bauteil hinzu.';
  $('meldung').textContent = level === 0 ? 'Hier steht der Kessel. ' + firstPart
    : 'Tippe auf ein Bauteil. Ab dort läuft die Maschine bis zum letzten vorhandenen Teil.';
}

function setLevel(value) {
  const previous = level;
  level = clamp(Number(value), 0, 10);
  if (level < 3) parkedBall = null;
  else if (previous < 3 || (level === 3 && previous !== 3) || (parkedBall && level < ballStops[parkedBall].step)) {
    parkedBall = 'feder';
  }
  $('stufe').value = level;
  resetArt();
  resetMessage();
  render();
}

function confirmLevel() {
  const upgraded = level > selectedLevel;
  selectedLevel = level;
  const stop = ballStops[parkedBall];
  if (upgraded && stop && level >= stop.onwardAt) playFrom(stop.next);
}

function setActive(index) {
  parts.forEach((part, i) => part.control.classList.toggle('aktiv', i === index));
}

async function act(index, signal) {
  const [duration, message, draw, soundsAt] = actions[index];
  const cue = cues(soundsAt);
  setActive(index);
  const captions = {
    2: level >= 4 ? 'Boing! Die Feder wirft die Kugel in den Trichter.' : message,
    3: level === 4 ? 'Pling! Die Kugel wartet im Trichter.' : message,
    5: level === 6 ? 'Klack! Die Kugel kippt die Wippe.' : message,
    6: level >= 8 ? 'Pffft! Der Blasebalg pustet die Kugel los.' : 'Pffft! Der Blasebalg pustet.',
  };
  $('meldung').textContent = captions[index] ?? message;
  await tween(signal, duration, t => {
    cue(t);
    draw(t);
  });
  if (index === 2) parkedBall = level >= 4 ? 'trichter' : 'feder';
  if (index === 3) parkedBall = level >= 5 ? 'einlauf' : 'trichter';
  if (index === 4) parkedBall = 'bahnende';
  if (index === 5) parkedBall = level >= 7 ? 'balg' : 'wippe';
  if (index === 6) parkedBall = 'balg';
  if (index === 7) parkedBall = level >= 9 ? null : 'rohrende';
}

function hideVideo() {
  video.pause();
  clearFlight();
  $('finale').hidden = true;
  $('film-start').hidden = true;
  $('film-fehler').hidden = true;
  $('wieder').hidden = true;
}

function stop(focusId = 'start') {
  run?.abort();
  run = null;
  phase = 'bereit';
  quiet();
  hideVideo();
  parkedBall = level >= 3 ? 'feder' : null;
  resetArt();
  setActive(-1);
  resetMessage();
  render();
  if ($(focusId).disabled) (level ? parts[level - 1].control : $('mehr')).focus({ preventScroll: true });
  else $(focusId).focus({ preventScroll: true });
}

async function playVideo() {
  $('film-start').hidden = true;
  try {
    await video.play();
  } catch (error) {
    if (phase !== 'film' || video.error) return;
    if (error.name === 'NotAllowedError' && !video.muted) {
      video.muted = true;
      try {
        await video.play();
        return;
      } catch {
        if (phase !== 'film' || video.error) return;
      }
    }
    $('film-start').hidden = false;
  }
}

function showFinale() {
  phase = 'film';
  takeoffPlayed = false;
  $('finale').hidden = false;
  if (video.readyState > 0) video.currentTime = 0;
  clearFlight();
  $('film-fehler').hidden = !video.error;
  $('wieder').hidden = !video.error;
  video.muted = !sound;
  $('meldung').textContent = 'Das Würstchen hebt ab!';
  playVideo();
  $('zurueck').focus({ preventScroll: true });
}

video.addEventListener('playing', () => {
  if (!takeoffPlayed) {
    takeoffPlayed = true;
    playSound('takeoff');
  }
  cancelAnimationFrame(filmTick);
  drawFlight();
});
video.addEventListener('ended', () => {
  if (noFinale()) return;
  clearFlight();
  lightHatch(0);
  $('wieder').hidden = false;
  $('meldung').textContent = 'Gute Reise, Würstchen!';
});
video.addEventListener('error', () => {
  if (noFinale()) return;
  $('film-start').hidden = true;
  $('film-fehler').hidden = false;
  $('wieder').hidden = false;
});

async function playFrom(index) {
  if (!ready || phase !== 'bereit' || index >= level) return;
  const end = level;
  lastStart = index;
  const current = new AbortController();
  run = current;
  phase = 'animation';
  enableSound();
  resetArt();
  render();
  try {
    for (let part = index; part < end; part++) await act(part, current.signal);
    if (end === actions.length) showFinale();
    else {
      resetArt();
      $('meldung').textContent = ballStops[parkedBall]?.message ?? 'Die Maschine ist am letzten vorhandenen Teil angekommen.';
    }
  } catch (error) {
    if (!current.signal.aborted) {
      resetArt();
      $('meldung').textContent = 'Die Bewegung wurde unterbrochen. Versuche es noch einmal.';
      console.error(error);
    }
  } finally {
    if (run === current) {
      run = null;
      if (phase === 'animation') phase = 'bereit';
      setActive(-1);
      render();
    }
  }
}

function startChain(index = 0) {
  if (!ready || phase !== 'bereit' || index >= level) return;
  parkedBall = level >= 3 ? ballAtStart[index] : null;
  return playFrom(index);
}

$('start').addEventListener('click', () => startChain());
$('stopp').addEventListener('click', () => stop());
$('film-start').addEventListener('click', playVideo);
$('zurueck').addEventListener('click', () => stop());
$('wieder').addEventListener('click', () => { stop(); startChain(lastStart); });
$('stufe').addEventListener('input', event => setLevel(event.currentTarget.value));
$('stufe').addEventListener('change', confirmLevel);
$('weniger').addEventListener('click', () => { setLevel(level - 1); confirmLevel(); });
$('mehr').addEventListener('click', () => { setLevel(level + 1); confirmLevel(); });
$('ton').addEventListener('click', () => {
  sound = !sound;
  video.muted = !sound;
  $('ton').textContent = sound ? 'Ton aus' : 'Ton an';
  $('ton').setAttribute('aria-pressed', String(sound));
  if (sound) enableSound();
  quiet();
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && phase !== 'bereit') stop();
});

$('teststeuerung').hidden = progressMode;
resetArt();
render();
Promise.all([asset('kessel'), ...layerFiles].map(src => {
  const image = new Image();
  image.src = src;
  return image.decode();
})).then(() => {
  ready = true;
  setLevel(initialLevel);
}).catch(error => {
  $('buehne').setAttribute('aria-busy', 'false');
  $('meldung').textContent = 'Die Zeichnungen konnten nicht geladen werden.';
  console.error(error);
});
