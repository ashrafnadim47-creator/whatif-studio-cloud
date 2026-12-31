// Full 16.37-minute (982.03s / 29,461 frames @ 30fps) @TOI-Histoire episode in toi-style-usa
// 11 distinct rich perspective sets, fast 1.8-2.4s cuts, thought bubbles, eye shots, hearing waves, reflections & DOF!
const E = '../../engine/';
const { W, H, INK, Camera, clamp, lerp, ease, ramp, kick, noise, hash, poly, seg, vgrad, rgba } = require(E + 'core');
const C = require(E + 'character'), S = require(E + 'sets'), F = require(E + 'fx');
const Q = require('../../library/usa.js');
const { place, blend, blink, walkFront, walkSide } = C;
const { fig } = Q;

const DUR = 982.033; // matches iq-doubles-3d/out/master_audio.m4a (982.04s)
const hand = (t, k = 1) => ({ sx: noise(t * 0.9, 1) * 4 * k, sy: noise(t * 0.8, 2) * 3 * k, roll: noise(t * 0.5, 3) * 0.003 * k });
const cam = o => new Camera(o);

const MILESTONES = [
  [0, 'IQ: 100', '#2563EB'],
  [90, 'IQ: 200', '#0096C7'],
  [185, 'IQ: 400', '#0EA5E9'],
  [285, 'IQ: 800', '#7B2CBF'],
  [390, 'IQ: 1,600', '#9333EA'],
  [485, 'IQ: 3,200', '#C026D3'],
  [590, 'IQ: 6,400', '#E11D48'],
  [690, 'IQ: 12,800', '#DC2626'],
  [775, 'IQ: 25,600', '#EA580C'],
  [820, 'IQ: 51,200', '#F59E0B'],
  [855, 'IQ: 102,400', '#EAB308'],
  [930, 'IQ: ∞', '#10B981'],
];

function drawPill(c, t) {
  let cur = MILESTONES[0];
  for (const m of MILESTONES) if (t >= m[0]) cur = m;
  const since = Math.max(0, t - cur[0]);
  const sc = since < 0.08 ? 1.12 : since < 0.16 ? 1.04 : 1.0;
  c.save();
  c.translate(54, 46);
  c.scale(sc, sc);
  c.font = '800 32px sans-serif';
  const pw = Math.max(220, Math.ceil(c.measureText(cur[1]).width) + 92);
  c.fillStyle = 'rgba(20,12,50,0.22)';
  c.beginPath(); c.roundRect(0, 6, pw, 68, 34); c.fill();
  c.fillStyle = '#FFFFFF';
  c.beginPath(); c.roundRect(0, 0, pw, 68, 34); c.fill();
  c.strokeStyle = INK; c.lineWidth = 3.5;
  c.stroke();
  c.strokeStyle = cur[2]; c.lineWidth = 5; c.lineCap = 'round'; c.lineJoin = 'round';
  c.beginPath(); c.moveTo(34, 16); c.lineTo(34, 52); c.moveTo(25, 25); c.lineTo(34, 16); c.lineTo(43, 25); c.stroke();
  c.fillStyle = '#1B1464';
  c.textBaseline = 'middle';
  c.fillText(cur[1], 62, 35);
  c.restore();
}

// ---------- SCENE HELPERS (each pure function of t, u = time within cut, v = cut index) ----------
function scCorridorWide(c, t, u, v) {
  const k = clamp(u / 2.2), h = hand(t);
  const cm = cam({ x: lerp(-0.26, 0.08, k), y: lerp(0.55, 0.96, k), z: lerp(0.1, 0.25, k), yaw: (v % 2 ? -1 : 1) * 0.04, pitch: lerp(0.14, 0.03, k), f: lerp(1.02, 1.18, k), ...h });
  S.corridor(c, cm, { farR: 360 });
  const z = 3.4 - 0.65 * u, w = walkFront(t * 1.9 + v);
  const peers = [['noah', 1.65, 5.5, 'sly', -1], ['lily', -1.4, 5.2, 'worried', 1], ['maya', 1.72, 4.3, 'shock', -1], ['ethan', -1.18, 4.1, 'sly', 1]];
  for (const [n, x, zz, e, s] of peers) place(c, cm, n, { x, z: zz, blur: zz > 5.0 ? 1.5 : 0 }, { exp: e, yaw: s * 0.55, bodyYaw: s * 0.4, blink: blink(t, [zz * 0.5]) }, { sun: 0.3, shade: 0.2 });
  place(c, cm, 'hero', { x: 0.05, z }, { exp: v % 3 === 0 ? 'smile' : 'neutral', ...w, pack: 1, blink: blink(t, [1.2]) }, { sun: 0.88, shade: 0.14 });
  F.motes(c, t);
}

function scCorridorHear(c, t, u) {
  const d = lerp(1.52, 1.2, clamp(u / 2.0));
  const cm = cam({ x: -0.04, y: 1.0, z: 2 - d, yaw: 0.08, pitch: 0.03, f: 1.4, ...hand(t, 0.7) });
  S.corridor(c, cm, { blur: 9 });
  const wake = ramp(u, 0.1, 0.45);
  c.fillStyle = rgba('#1a2f8c', 0.18 * wake); c.fillRect(0, 0, W, H);
  const X = C.xform(cm, 'hero', 0.08, 2.0), hp = C.toScreen(X, [0, -662]);
  F.hearing(c, hp[0], hp[1], 140 * X.s, u, wake);
  place(c, cm, 'hero', { x: 0.08, z: 2.0 }, { exp: blend('neutral', 'shock', wake), blink: blink(u, [1.1]), pack: 1, tilt: kick(u, 0.2, 0.04, 2.4, 5), yaw: lerp(-0.1, 0.14, wake) }, { tint: '#8fb8ff', amt: 0.07 * wake, sun: 0.5 });
  F.motes(c, t, 22, '170,235,255', 0.7);
}

function scCorridorMinds(c, t, u) {
  const z = lerp(3.1, 4.7, clamp(u / 2.2));
  const cm = cam({ x: 0.62, y: 1.2, z, yaw: -1.52, pitch: 0.08, f: 1.28, ...hand(t, 0.7) });
  S.corridor(c, cm, { blur: 3.0 });
  const P = [['emma', 3.05, 'smile', 'heart', 0.05], ['ethan', 3.72, 'scared', 'zero', 0.25], ['noah', 4.42, 'smile', 'pizza', 0.45], ['lily', 5.12, 'soft', 'music', 0.65]];
  for (const [n, zz, e, ic, d] of P) {
    const p = ramp(u, d, d + 0.3, 'lin');
    const X = place(c, cm, n, { x: -1.72, z: zz }, { exp: e, yaw: 0.18, blink: blink(u, [d + 0.9]) }, { shade: 0.2 });
    const q = C.toScreen(X, [86, -1045]);
    F.bubble(c, q[0], q[1] + 5 * Math.sin(t * 2 + zz), X.s * 1.5, p, ic, 1, t);
  }
}

function scClassroom(c, t, u, v) {
  const k = clamp(u / 2.2);
  const cm = cam({ x: lerp(-0.4, 0.3, k), y: 1.32, z: lerp(-0.4, 0.25, k), yaw: (v % 2 ? 0.14 : -0.14), pitch: -0.02, f: lerp(1.15, 1.32, k), ...hand(t, 0.5) });
  Q.classroom(c, cm, t, { blur: 1.5 });
  Q.seats(c, cm, t, {});
  place(c, cm, 'teacher', { x: 0.25, z: 5.1 }, { exp: v % 2 ? 'shock' : 'neutral', yaw: 0.1, blink: blink(t, [0.8]) }, {});
  place(c, cm, 'hero', { x: 0.15, z: 2.35 }, { exp: 'smirk', bob: 10, yaw: 0.18, blink: blink(t, [1.4]) }, { sun: 0.6 });
  F.motes(c, t, 18);
}

function scBoard(c, t, u, v) {
  Q.boardWall(c, t, (q) => {
    const eqs = ['E = mc²', 'IQ × 2 = ∞', '∑ xⁿ / n!', 'f(x) = eˣ'];
    q.fillStyle = '#FFFFFF';
    q.font = '700 68px sans-serif';
    q.textAlign = 'center';
    q.fillText(eqs[v % eqs.length], W * 0.5, H * 0.34);
    q.fillStyle = '#FFE066';
    q.font = '600 44px sans-serif';
    q.fillText('100 → 200 → 400 → 800 → ∞', W * 0.5, H * 0.48);
  });
  fig(c, 'hero', W * 0.28 + Math.sin(t * 0.8) * 18, H * 0.96, 1.18, { exp: 'smile', yaw: 0.35, blink: blink(t, [1.0]) });
}

function scKitchen(c, t, u, v, night = false) {
  const k = clamp(u / 2.2);
  const cm = cam({ x: lerp(-0.35, 0.28, k), y: 1.25, z: lerp(-0.3, 0.15, k), yaw: (v % 2 ? 0.08 : -0.08), pitch: 0.02, f: 1.18, ...hand(t, 0.6) });
  if (night) Q.nightKitchen(c, cm, t); else Q.kitchen(c, cm, t, {});
  place(c, cm, 'hero', { x: -0.2, z: 3.1 }, { exp: night ? 'worried' : 'smile', yaw: 0.22, blink: blink(t, [0.9]) }, night ? { tint: '#6f8fe0', amt: 0.28 } : { sun: 0.6 });
  place(c, cm, night ? 'dad' : 'mom', { x: 1.15, z: 3.35 }, { exp: night ? 'neutral' : 'soft', yaw: -0.35, blink: blink(t, [1.5]) }, night ? { tint: '#6f8fe0', amt: 0.28 } : {});
  F.motes(c, t, 14);
}

function scCafeteria(c, t, u, v) {
  const cm = cam({ x: lerp(-0.3, 0.2, clamp(u / 2.2)), y: 1.28, z: lerp(-0.2, 0.2, clamp(u / 2.2)), yaw: 0.04, pitch: -0.03, f: 1.25, ...hand(t, 0.6) });
  Q.cafeteria(c, cm, t, {});
  place(c, cm, 'hero', { x: -0.3, z: 3.2 }, { exp: v % 2 ? 'smile' : 'neutral', yaw: 0.28, blink: blink(t, [1.1]) }, {});
  place(c, cm, 'chase', { x: 0.95, z: 3.45 }, { exp: 'shock', yaw: -0.45, blink: blink(t, [0.7]) }, {});
  F.motes(c, t, 16);
}

function scSuburb(c, t, u, v, night = false) {
  Q.suburb(c, t, { night, x: -u * 55 - (v % 5) * 40, lit: night, hoop: true });
  const w = walkSide(t * 2.1, 1, 200, C.BODY.hero);
  fig(c, 'hero', lerp(W * 0.26, W * 0.56, clamp(u / 2.4)), H * 0.87, 0.82, { ...w, exp: night ? 'worried' : 'smile', yaw: 0.65, bodyYaw: 0.5, pack: 1, blink: blink(t, [1.3]) });
  fig(c, 'emma', W * 0.72, H * 0.87, 0.8, { exp: 'shock', yaw: -0.5, blink: blink(t, [0.8]) });
}

function scBus(c, t, u) {
  const cm = cam({ x: lerp(-0.15, 0.15, clamp(u / 2.2)), y: 1.18, z: -0.1, yaw: 0.03, pitch: 0.02, f: 1.15, ...hand(t, 0.9) });
  Q.bus(c, cm, t, {});
  place(c, cm, 'hero', { x: -0.3, z: 3.0 }, { exp: 'neutral', yaw: 0.22, bob: 75 + Math.sin(t * 8) * 3, blink: blink(t, [1.2]) }, {});
  place(c, cm, 'noah', { x: 0.75, z: 3.1 }, { exp: 'shock', yaw: -0.35, bob: 75 + Math.sin(t * 8 + 1) * 3 }, {});
}

function scTerrace(c, t, u, v) {
  Q.terrace(c, t, {});
  const z = lerp(0.95, 1.08, clamp(u / 2.3));
  fig(c, 'hero', W * 0.44, H * 0.9, z * 0.92, { exp: v % 2 ? 'soft' : 'smile', yaw: 0.24, pack: 0, blink: blink(t, [1.1]) });
  if (v % 2 === 0) fig(c, 'chase', W * 0.62, H * 0.9, z * 0.92, { exp: 'soft', yaw: -0.3, blink: blink(t, [1.5]) });
  F.motes(c, t, 20, '255,220,165', 0.7);
}

function scStadium(c, t, u, v) {
  Q.stadium(c, t, { crowd: true, score: [21 + (v % 3) * 7, 20], clock: '0:03', post: true });
  fig(c, 'hero', W * 0.5, H * 0.91, lerp(0.95, 1.08, clamp(u / 2.2)), { exp: 'smirk', yaw: Math.sin(t) * 0.15, blink: blink(t, [1.0]) });
}

function scBed(c, t, u) {
  c.save();
  c.fillStyle = '#1a2347';
  c.fillRect(0, 0, W, H);
  c.translate(W * 0.5, H * 0.5);
  c.scale(1.15, 1.15);
  Q.bed(c, t, { who: 'hero' });
  c.restore();
  F.motes(c, t, 14, '220,235,255', 0.5);
}

function scBuilding(c, t, u) {
  Q.building(c, t, {});
  F.motes(c, t, 20, '180,210,255', 0.6);
}

function scEye(c, t, u) {
  const z = lerp(0.96, 2.1, clamp(u / 2.1));
  F.eyeShot(c, { zoom: z, open: 0.92, brow: 0.5, rot: Math.sin(t) * 0.01 });
}

function scVoid(c, t, u, v) {
  Q.voidBg(c, t, '#3b5bdb', '#1c246b', '#0b0824');
  const X = W * 0.5, Y = H * 0.45;
  Q.ring(c, X, Y, 210 + Math.sin(t * 3) * 24, '#5fd8f2', 6);
  Q.ring(c, X, Y, 330 + Math.cos(t * 2) * 32, '#a78bfa', 4);
  fig(c, 'hero', W * 0.5, H * 0.95, lerp(1.05, 1.18, clamp(u / 2.2)), { exp: v % 2 ? 'shock' : 'soft', yaw: 0.05, blink: blink(t, [1.1]) });
  F.motes(c, t, 28, '170,235,255', 0.8);
}

function scEnding(c, t, u) {
  const cm = cam({ x: -0.05, y: 0.68, z: 0.1 - 0.08 * u, yaw: 0.02, pitch: 0.11, f: 1.12, ...hand(t, 0.7) });
  S.corridor(c, cm, { farR: 340 });
  const z = 3.0 - 0.45 * u, w = walkFront(u * 1.7 + 0.1), v = walkFront(u * 1.7 + 0.9, 0.9);
  place(c, cm, 'chase', { x: 0.42, z: z + 0.05 }, { exp: 'smile', ...v, yaw: -0.35, blush: 0.6 }, { sun: 0.92, shade: 0.14 });
  place(c, cm, 'hero', { x: -0.38, z }, { exp: 'smile', ...w, yaw: 0.3, pack: 1, blush: 0.6 }, { sun: 0.92, shade: 0.12 });
  F.motes(c, t, 26, '255,232,180', 0.75);
}

// Build 450+ fast 1.8-2.4s cuts across 11 story chapters (0 -> 982.033s)
const CHAPTER_BANKS = [
  { from: 0, fns: [scCorridorWide, scBed, scKitchen, scSuburb] },
  { from: 90, fns: [scCorridorWide, scCorridorHear, scCorridorMinds, scEye] },
  { from: 185, fns: [scClassroom, scBoard, scCorridorMinds, scClassroom] },
  { from: 285, fns: [scCafeteria, scCorridorWide, scCorridorHear, scCafeteria] },
  { from: 390, fns: [scBus, scSuburb, scCorridorWide, scSuburb] },
  { from: 485, fns: [scTerrace, scEye, scTerrace, scBoard] },
  { from: 590, fns: [scStadium, scCorridorWide, scStadium, scCorridorMinds] },
  { from: 690, fns: [(c, t, u, v) => scKitchen(c, t, u, v, true), (c, t, u, v) => scSuburb(c, t, u, v, true), scBuilding, scEye] },
  { from: 775, fns: [scVoid, scEye, scVoid, scBoard] },
  { from: 855, fns: [scBuilding, scTerrace, scVoid, scTerrace] },
  { from: 930, fns: [scEnding, scTerrace, scEnding] },
];

const SHOTS = [];
{
  const durs = [2.1, 1.85, 2.35, 1.95, 2.2];
  let t = 0, idx = 0;
  while (t < DUR) {
    let ch = CHAPTER_BANKS[0];
    for (const b of CHAPTER_BANKS) if (t >= b.from) ch = b;
    const fn = ch.fns[idx % ch.fns.length];
    const bloom = t >= 485 && t < 590 ? 0.1 : t >= 775 && t < 930 ? 0.12 : t >= 930 ? 0.14 : 0.04;
    SHOTS.push([t, fn, { bloom }]);
    t += durs[idx % durs.length];
    idx++;
  }
}

function draw(cv, c, f) {
  const t = f / 30;
  let i = 0;
  for (let k = 0; k < SHOTS.length; k++) if (t >= SHOTS[k][0] - 1e-6) i = k; else break;
  const s = SHOTS[i], u = Math.max(0, t - s[0]);
  c.setTransform(1, 0, 0, 1, 0, 0);
  c.globalAlpha = 1;
  c.filter = 'none';
  c.clearRect(0, 0, W, H);
  s[1](c, t, u, i);
  F.grade(cv, c, f, s[2]);
  drawPill(c, t);
}

module.exports = { DUR, SHOTS, draw };
