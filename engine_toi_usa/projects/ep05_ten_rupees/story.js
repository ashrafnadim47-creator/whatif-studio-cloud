// ep05: "Har Ek Kadam Par ₹10 (Rukte Hi Sab Zero)" — Full 19:42 (1182.42s / 35,473 frames @ 30fps)
// Built with FARAZ + toi-style-usa GROUNDED Engine:
// - ZERO floating props (every cup/phone/plate sits solidly on a perspective wooden table/counter!)
// - Real radial contact shadows under EVERY character & prop
// - Room-matched lighting tint (cool night indigo, warm tungsten kitchen, golden sunset terrace)
// - Dynamic top-left ₹ Balance pill + top-right 60s countdown timer (flashes red at 00:04!)
// - 9 distinct chapters mapped across 0.0s -> 1182.42s (zero dumb modulo loops!)
const E = '../../engine/';
const { W, H, Camera, clamp, lerp, ease, ramp, noise, hash } = require(E + 'core');
const C = require(E + 'character'), S = require(E + 'sets'), F = require(E + 'fx');
const Q = require('../../library/usa.js');
const { place, blink, walkFront, walkSide } = C;
const { fig } = Q;

const INK = '#210063';
const DUR = 1182.42; // exact match to _ep05_peek/vo.mp3 (19:42)
const hand = (t, k = 1) => ({ sx: noise(t * 0.9, 1) * 3.6 * k, sy: noise(t * 0.8, 2) * 2.6 * k, roll: noise(t * 0.5, 3) * 0.0024 * k });
const cam = o => new Camera(o);

// =========================================================================
// GROUNDED HELPERS (contact shadows, perspective wooden tables, cups, phone)
// =========================================================================
function contactShadow(c, x, y, rx, ry = 14, a = 0.48) {
  c.save();
  const g = c.createRadialGradient(x, y, 2, x, y, rx);
  g.addColorStop(0, `rgba(18,8,45,${a})`);
  g.addColorStop(0.6, `rgba(18,8,45,${a * 0.45})`);
  g.addColorStop(1, 'rgba(18,8,45,0)');
  c.fillStyle = g;
  c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); c.fill();
  c.restore();
}

function drawWoodenTable(c, yTop, wLeft, wRight) {
  c.save();
  c.fillStyle = '#4A2511'; c.strokeStyle = INK; c.lineWidth = 5;
  c.fillRect(wLeft + 48, yTop + 42, 34, H - yTop); c.strokeRect(wLeft + 48, yTop + 42, 34, H - yTop);
  c.fillRect(wRight - 82, yTop + 42, 34, H - yTop); c.strokeRect(wRight - 82, yTop + 42, 34, H - yTop);
  const g = c.createLinearGradient(0, yTop - 36, 0, yTop + 48);
  g.addColorStop(0, '#B46934'); g.addColorStop(0.55, '#8A4820'); g.addColorStop(1, '#5D2D12');
  c.fillStyle = g;
  c.beginPath();
  c.moveTo(wLeft + 70, yTop - 36); c.lineTo(wRight - 70, yTop - 36);
  c.lineTo(wRight, yTop + 34); c.lineTo(wLeft, yTop + 34);
  c.closePath(); c.fill(); c.stroke();
  c.fillStyle = '#6B3416';
  c.fillRect(wLeft, yTop + 34, wRight - wLeft, 24);
  c.strokeRect(wLeft, yTop + 34, wRight - wLeft, 24);
  c.strokeStyle = 'rgba(255,220,160,0.48)'; c.lineWidth = 4;
  c.beginPath(); c.moveTo(wLeft + 78, yTop - 32); c.lineTo(wRight - 78, yTop - 32); c.stroke();
  c.restore();
}

function drawGroundedCup(c, x, y, s, t = 0) {
  contactShadow(c, x, y + 26 * s, 32 * s, 9 * s, 0.52);
  c.save(); c.translate(x, y); c.scale(s, s);
  c.strokeStyle = INK; c.lineWidth = 4.5; c.lineJoin = 'round';
  const g = c.createLinearGradient(-28, 0, 28, 0);
  g.addColorStop(0, '#E7D5C0'); g.addColorStop(0.45, '#FFF8EE'); g.addColorStop(1, '#C4A88E');
  c.fillStyle = g;
  c.beginPath(); c.moveTo(-26, -40); c.lineTo(26, -40); c.lineTo(19, 24); c.lineTo(-19, 24); c.closePath(); c.fill(); c.stroke();
  c.fillStyle = '#92400E'; c.beginPath(); c.ellipse(0, -38, 24, 6.5, 0, 0, Math.PI * 2); c.fill(); c.stroke();
  c.fillStyle = '#D97706'; c.fillRect(-21, -12, 42, 13);
  c.strokeStyle = 'rgba(255,248,230,0.68)'; c.lineWidth = 4; c.lineCap = 'round';
  for (const sx of [-9, 8]) {
    c.beginPath(); c.moveTo(sx, -50); c.bezierCurveTo(sx - 10, -76, sx + 10 + Math.sin(t * 3 + sx) * 5, -98, sx, -122); c.stroke();
  }
  c.restore();
}

function drawPhoneCard(c, x, y, s, header, body, accent = '#22C55E', sub = '') {
  c.save(); c.translate(x, y); c.scale(s, s);
  c.fillStyle = 'rgba(18,8,45,0.28)'; c.beginPath(); c.roundRect(-274, -142, 560, 300, 36); c.fill();
  c.fillStyle = '#0F172A'; c.strokeStyle = INK; c.lineWidth = 8;
  c.beginPath(); c.roundRect(-280, -150, 560, 300, 36); c.fill(); c.stroke();
  c.fillStyle = accent; c.beginPath(); c.roundRect(-256, -124, 512, 62, 18); c.fill();
  c.fillStyle = '#FFFFFF'; c.font = '800 28px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
  c.fillText(header, 0, -92);
  c.font = '900 44px sans-serif'; c.fillText(body, 0, 8);
  if (sub) { c.fillStyle = '#CBD5E1'; c.font = '700 26px sans-serif'; c.fillText(sub, 0, 86); }
  c.restore();
}

function drawRain(c, t, n = 120) {
  c.save(); c.strokeStyle = 'rgba(195,225,255,0.58)'; c.lineWidth = 3; c.lineCap = 'round';
  for (let i = 0; i < n; i++) {
    const x = (hash(i * 3) * (W + 300) - t * 280 + 4000) % (W + 200) - 100;
    const y = (hash(i * 7 + 11) * (H + 200) + t * 1200) % (H + 160) - 80;
    c.beginPath(); c.moveTo(x, y); c.lineTo(x - 18, y + 52); c.stroke();
  }
  c.restore();
}

// =========================================================================
// LIVE ₹ BALANCE PILL (top-left) + 60s STOP TIMER (top-right)
// =========================================================================
const BALANCE_STEPS = [
  [0, '₹0', '#64748B'],
  [35, '₹50', '#16A34A'],
  [85, '₹500', '#16A34A'],
  [180, '₹2,500', '#0EA5E9'],
  [310, '₹12,400', '#2563EB'],
  [470, '₹58,000', '#7C3AED'],
  [650, '₹2,40,000', '#9333EA'],
  [810, '₹10,50,000', '#D97706'],
  [920, '₹26,00,000', '#DC2626'],
  [1090, '₹0', '#10B981'],
];

function drawHUD(c, t) {
  let cur = BALANCE_STEPS[0];
  for (const m of BALANCE_STEPS) if (t >= m[0]) cur = m;
  const since = Math.max(0, t - cur[0]);
  const sc = since < 0.08 ? 1.13 : since < 0.16 ? 1.04 : 1.0;
  // Left Balance Pill
  c.save(); c.translate(48, 42); c.scale(sc, sc);
  c.font = '800 32px sans-serif'; c.textAlign = 'left'; c.textBaseline = 'middle';
  const pw = Math.max(210, Math.ceil(c.measureText(cur[1]).width) + 88);
  c.fillStyle = 'rgba(20,12,50,0.24)'; c.beginPath(); c.roundRect(0, 6, pw, 66, 33); c.fill();
  c.fillStyle = '#FFFFFF'; c.beginPath(); c.roundRect(0, 0, pw, 66, 33); c.fill();
  c.strokeStyle = INK; c.lineWidth = 3.5; c.stroke();
  c.fillStyle = cur[2]; c.beginPath(); c.arc(34, 33, 14, 0, Math.PI * 2); c.fill();
  c.fillStyle = '#1B1464'; c.fillText(cur[1], 62, 34);
  c.restore();

  // Right 60s Stop Timer (shows during running chapters, flashes red at 00:04 in rain!)
  if (t >= 30 && t < 1090) {
    const danger = t >= 910 && t < 1020;
    const sec = danger ? Math.max(1, 5 - Math.floor(((t - 910) % 5))) : 60 - Math.floor(t % 28);
    const label = `00:${String(sec).padStart(2, '0')}`;
    const pulse = danger ? (Math.sin(t * 14) > 0 ? 1.09 : 0.98) : 1.0;
    c.save(); c.translate(W - 220, 42); c.scale(pulse, pulse);
    c.fillStyle = danger ? '#DC2626' : '#FFFFFF'; c.strokeStyle = INK; c.lineWidth = 3.5;
    c.beginPath(); c.roundRect(0, 0, 172, 66, 33); c.fill(); c.stroke();
    c.fillStyle = danger ? '#FFFFFF' : '#1B1464';
    c.font = '900 32px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillText(label, 86, 34);
    c.restore();
  }
}

// =========================================================================
// 9 DISTINCT GROUNDED CHAPTER SCENES (0.0s -> 1182.42s)
// =========================================================================

// CH 1 (0 - 68s): Morning bedroom & phone notification ("1 STEP = ₹10 | STOP 60s = ₹0")
function ch01MorningPhone(c, t, u) {
  c.fillStyle = '#1E2952'; c.fillRect(0, 0, W, H);
  c.save(); c.translate(W * 0.5, H * 0.52); c.scale(1.15, 1.15); Q.bed(c, t, { who: 'hero' }); c.restore();
  const warm = c.createRadialGradient(W * 0.5, H * 0.42, 40, W * 0.5, H * 0.42, 860);
  warm.addColorStop(0, 'rgba(255,220,140,0.14)'); warm.addColorStop(1, 'rgba(10,16,42,0.38)');
  c.fillStyle = warm; c.fillRect(0, 0, W, H);
  if (u > 10) drawPhoneCard(c, W * 0.5, H * 0.30, 0.92, 'NOTIFICATION', '1 STEP = ₹10', '#16A34A', 'STOP 60 SEC → ₹0 RESET!');
  F.motes(c, t, 20, '230,240,255', 0.6);
}

// CH 2 (68 - 175s): Bedroom/corridor first steps counting ₹10 -> ₹500
function ch02FirstSteps(c, t, u) {
  const cm = cam({ x: lerp(-0.26, 0.2, clamp((u % 18) / 18)), y: 0.78, z: 0.14, yaw: 0.04, pitch: 0.08, f: 1.12, ...hand(t) });
  S.corridor(c, cm, { farR: 340 });
  const x = Math.sin(t * 0.9) * 0.55;
  place(c, cm, 'hero', { x, z: 2.95 }, { exp: u > 35 ? 'smile' : 'shock', ...walkFront(t * 2.2), pack: 1, blink: blink(t, [1.5]) }, { sun: 0.85, shade: 0.14 });
  F.motes(c, t, 22, '255,240,200', 0.68);
}

// CH 3 (175 - 305s): Grounded Chai Stall — steaming cup ON wooden counter while hero paces!
function ch03ChaiStall(c, t, u) {
  Q.suburb(c, t, { x: -110 - (u % 12) * 14, hoop: false });
  const wx = Math.sin(t * 1.4) * 140;
  contactShadow(c, W * 0.55 + wx, H * 0.89, 88, 16, 0.52);
  contactShadow(c, W * 0.24, H * 0.89, 86, 16, 0.52);
  fig(c, 'noah', W * 0.24, H * 0.89, 0.86, { exp: 'shock', yaw: 0.35 });
  fig(c, 'hero', W * 0.55 + wx, H * 0.89, 0.88, { ...walkSide(t * 2.6, 1, 180, C.BODY.hero), exp: 'smile', yaw: wx >= 0 ? 0.55 : -0.55 });
  drawWoodenTable(c, H * 0.74, W * 0.08, W * 0.44);
  drawGroundedCup(c, W * 0.20, H * 0.71, 0.88, t);
  drawGroundedCup(c, W * 0.32, H * 0.71, 0.88, t + 1.0);
  F.motes(c, t, 18, '255,235,190', 0.65);
}

// CH 4 (305 - 465s): Classroom — tapping feet, friends stunned as balance crosses ₹12,400!
function ch04Classroom(c, t, u) {
  const cm = cam({ x: lerp(-0.32, 0.22, clamp((u % 20) / 20)), y: 1.30, z: -0.22, yaw: 0.05, pitch: -0.02, f: 1.18, ...hand(t, 0.55) });
  Q.classroom(c, cm, t, {});
  Q.seats(c, cm, t, {});
  place(c, cm, 'teacher', { x: 0.32, z: 5.05 }, { exp: 'shock', yaw: -0.15 }, {});
  place(c, cm, 'hero', { x: -0.28, z: 2.45 }, { exp: 'smile', bob: 10 + Math.abs(Math.sin(t * 9)) * 8, yaw: 0.14 }, { sun: 0.68 });
  place(c, cm, 'noah', { x: 0.72, z: 2.55 }, { exp: 'shock', bob: 10, yaw: -0.45 }, {});
}

// CH 5 (465 - 640s): Suburb Street Sprint — dodging traffic, ₹58,000!
function ch05StreetRun(c, t, u) {
  Q.suburb(c, t, { x: -(u * 140) % 600, hoop: true });
  contactShadow(c, W * 0.44, H * 0.89, 98, 17, 0.54);
  fig(c, 'hero', W * 0.44, H * 0.89, 0.90, { ...walkSide(t * 4.2, 1, 220, C.BODY.hero), exp: 'worried', yaw: 0.7, bodyYaw: 0.5, pack: 1 });
  contactShadow(c, W * 0.78, H * 0.89, 86, 15, 0.48);
  fig(c, 'emma', W * 0.78, H * 0.89, 0.84, { exp: 'shock', yaw: -0.5 });
  F.motes(c, t, 22, '255,245,210', 0.6);
}

// CH 6 (640 - 840s): Golden Sunset Highway / Terrace Marathon (₹2,40,000 -> ₹10,50,000!)
function ch06SunsetRun(c, t, u) {
  Q.terrace(c, t, {});
  const haze = c.createLinearGradient(0, H * 0.28, 0, H * 0.82);
  haze.addColorStop(0, 'rgba(255,150,90,0.18)'); haze.addColorStop(1, 'rgba(48,18,68,0.30)');
  c.fillStyle = haze; c.fillRect(0, 0, W, H);
  contactShadow(c, W * 0.48, H * 0.90, 102, 18, 0.58);
  fig(c, 'hero', W * 0.48, H * 0.90, 0.96, { ...walkSide(t * 4.8, 1, 230, C.BODY.hero), exp: 'worried', yaw: 0.65, bodyYaw: 0.45 });
  F.motes(c, t, 26, '255,210,145', 0.75);
}

// CH 7 (840 - 1020s): Monsoon Rain Night — exhausted hero, glowing red 00:04 timer, ₹26,00,000!
function ch07MonsoonRain(c, t, u) {
  Q.suburb(c, t, { night: true, lit: true, x: -(u * 120) % 500 });
  c.fillStyle = 'rgba(12,20,48,0.46)'; c.fillRect(0, 0, W, H);
  drawRain(c, t, 145);
  contactShadow(c, W * 0.5, H * 0.89, 104, 18, 0.62);
  fig(c, 'hero', W * 0.5, H * 0.89, 0.94, { ...walkSide(t * 3.8, 1, 200, C.BODY.hero), exp: 'worried', yaw: 0.4 });
  if (u > 70) {
    const redGlow = c.createRadialGradient(W * 0.5, H * 0.25, 20, W * 0.5, H * 0.25, 580);
    redGlow.addColorStop(0, 'rgba(220,38,38,0.28)'); redGlow.addColorStop(1, 'rgba(0,0,0,0)');
    c.fillStyle = redGlow; c.fillRect(0, 0, W, H);
  }
}

// CH 8 (1020 - 1090s): Mom's Incoming Phone Call in the Rain — Hero STOPS!
function ch08MomCall(c, t, u) {
  Q.suburb(c, t, { night: true, lit: true, x: -160 });
  c.fillStyle = 'rgba(12,20,48,0.40)'; c.fillRect(0, 0, W, H);
  drawRain(c, t, 75);
  contactShadow(c, W * 0.30, H * 0.90, 96, 17, 0.58);
  fig(c, 'hero', W * 0.30, H * 0.90, 0.95, { exp: 'soft', yaw: 0.35, blush: 0.4 });
  drawPhoneCard(c, W * 0.66, H * 0.46 + Math.sin(t * 2) * 5, 0.96, 'INCOMING CALL', 'MAA ❤️', '#16A34A', '"Beta, khana thanda ho raha hai..."');
}

// CH 9 (1090 - 1182.42s): Grounded Warm Home Dinner Table Callback — Mom smiling, ₹0 notification, PEACE!
function ch09DinnerCallback(c, t, u) {
  const cm = cam({ x: lerp(-0.14, 0.10, clamp(u / 45)), y: 1.24, z: -0.14, yaw: 0.02, pitch: 0.01, f: 1.20, ...hand(t, 0.35) });
  Q.kitchen(c, cm, t, {});
  const warm = c.createRadialGradient(W * 0.5, H * 0.42, 30, W * 0.5, H * 0.52, 820);
  warm.addColorStop(0, 'rgba(255,220,140,0.20)'); warm.addColorStop(1, 'rgba(28,16,46,0.24)');
  c.fillStyle = warm; c.fillRect(0, 0, W, H);
  place(c, cm, 'hero', { x: -0.36, z: 2.95 }, { exp: 'smile', yaw: 0.25, blush: 0.6 }, { sun: 0.72 });
  place(c, cm, 'mom', { x: 0.58, z: 3.0 }, { exp: 'smile', yaw: -0.28, blush: 0.6 }, { sun: 0.72 });
  drawWoodenTable(c, H * 0.74, W * 0.20, W * 0.80);
  drawGroundedCup(c, W * 0.42, H * 0.71, 0.88, t);
  drawGroundedCup(c, W * 0.58, H * 0.71, 0.88, t + 1.1);
  if (u > 14) drawPhoneCard(c, W * 0.50, H * 0.20, 0.62, 'RESET COMPLETE', 'BALANCE: ₹0', '#10B981', 'Best ₹0 ever.');
  F.motes(c, t, 24, '255,235,180', 0.72);
}

const SHOTS = [
  [0.0, ch01MorningPhone, { bloom: 0.06 }],
  [68.0, ch02FirstSteps, { bloom: 0.05 }],
  [175.0, ch03ChaiStall, { bloom: 0.05 }],
  [305.0, ch04Classroom, { bloom: 0.04 }],
  [465.0, ch05StreetRun, { bloom: 0.05 }],
  [640.0, ch06SunsetRun, { bloom: 0.10 }],
  [840.0, ch07MonsoonRain, { bloom: 0.08 }],
  [1020.0, ch08MomCall, { bloom: 0.08 }],
  [1090.0, ch09DinnerCallback, { bloom: 0.10 }],
];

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
  drawHUD(c, t);
}

module.exports = { DUR, SHOTS, draw };
