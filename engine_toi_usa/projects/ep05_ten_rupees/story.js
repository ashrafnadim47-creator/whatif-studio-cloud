// ep05: "Har Ek Kadam Par ₹10 (Rukte Hi Sab Zero)" — 100% REAL TIMINGS.TXT SYNCED (1182.42s / 35,473 frames @ 30fps)
// Every single chapter & scene timestamp comes directly from Google Drive ep05/timings.txt!
// FARAZ + toi-style-usa GROUNDED Engine: ZERO floating props, contact shadows, wooden tables, room lighting tints!
const E = '../../engine/';
const { W, H, Camera, clamp, lerp, ease, noise, hash } = require(E + 'core');
const C = require(E + 'character'), S = require(E + 'sets'), F = require(E + 'fx');
const Q = require('../../library/usa.js');
const { place, blink, walkFront, walkSide } = C;
const { fig } = Q;

const INK = '#210063';
const DUR = 1182.42;
const hand = (t, k = 1) => ({ sx: noise(t * 0.9, 1) * 3.6 * k, sy: noise(t * 0.8, 2) * 2.6 * k, roll: noise(t * 0.5, 3) * 0.0024 * k });
const cam = o => new Camera(o);

// GROUNDED HELPERS
function contactShadow(c, x, y, rx, ry = 14, a = 0.48) {
  c.save();
  const g = c.createRadialGradient(x, y, 2, x, y, rx);
  g.addColorStop(0, `rgba(18,8,45,${a})`); g.addColorStop(0.6, `rgba(18,8,45,${a * 0.45})`); g.addColorStop(1, 'rgba(18,8,45,0)');
  c.fillStyle = g; c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); c.fill();
  c.restore();
}

function drawWoodenTable(c, yTop, wLeft, wRight) {
  c.save();
  c.fillStyle = '#4A2511'; c.strokeStyle = INK; c.lineWidth = 5;
  c.fillRect(wLeft + 48, yTop + 42, 34, H - yTop); c.strokeRect(wLeft + 48, yTop + 42, 34, H - yTop);
  c.fillRect(wRight - 82, yTop + 42, 34, H - yTop); c.strokeRect(wRight - 82, yTop + 42, 34, H - yTop);
  const g = c.createLinearGradient(0, yTop - 36, 0, yTop + 48);
  g.addColorStop(0, '#B46934'); g.addColorStop(0.55, '#8A4820'); g.addColorStop(1, '#5D2D12');
  c.fillStyle = g; c.beginPath();
  c.moveTo(wLeft + 70, yTop - 36); c.lineTo(wRight - 70, yTop - 36);
  c.lineTo(wRight, yTop + 34); c.lineTo(wLeft, yTop + 34); c.closePath(); c.fill(); c.stroke();
  c.fillStyle = '#6B3416'; c.fillRect(wLeft, yTop + 34, wRight - wLeft, 24); c.strokeRect(wLeft, yTop + 34, wRight - wLeft, 24);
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
  c.fillStyle = g; c.beginPath(); c.moveTo(-26, -40); c.lineTo(26, -40); c.lineTo(19, 24); c.lineTo(-19, 24); c.closePath(); c.fill(); c.stroke();
  c.fillStyle = '#92400E'; c.beginPath(); c.ellipse(0, -38, 24, 6.5, 0, 0, Math.PI * 2); c.fill(); c.stroke();
  c.fillStyle = '#D97706'; c.fillRect(-21, -12, 42, 13);
  c.strokeStyle = 'rgba(255,248,230,0.68)'; c.lineWidth = 4; c.lineCap = 'round';
  for (const sx of [-9, 8]) {
    c.beginPath(); c.moveTo(sx, -50); c.bezierCurveTo(sx - 10, -76, sx + 10 + Math.sin(t * 3 + sx) * 5, -98, sx, -122); c.stroke();
  }
  c.restore();
}

function drawThali(c, x, y, s) {
  contactShadow(c, x, y + 8 * s, 68 * s, 14 * s, 0.50);
  c.save(); c.translate(x, y); c.scale(s, s);
  c.fillStyle = '#CBD5E1'; c.strokeStyle = INK; c.lineWidth = 4.5;
  c.beginPath(); c.ellipse(0, 0, 62, 18, 0, 0, Math.PI * 2); c.fill(); c.stroke();
  // Dal bowl
  c.fillStyle = '#F59E0B'; c.beginPath(); c.ellipse(-20, -4, 18, 9, 0, 0, Math.PI * 2); c.fill(); c.stroke();
  // Garam roti
  c.fillStyle = '#D97706'; c.beginPath(); c.ellipse(22, -2, 22, 10, 0.1, 0, Math.PI * 2); c.fill(); c.stroke();
  c.restore();
}

function drawTreadmill(c, x, y, s, t) {
  contactShadow(c, x, y + 18 * s, 210 * s, 22 * s, 0.55);
  c.save(); c.translate(x, y); c.scale(s, s);
  c.strokeStyle = INK; c.lineWidth = 6; c.lineJoin = 'round';
  // Running belt base
  c.fillStyle = '#334155'; c.beginPath(); c.roundRect(-190, -18, 380, 42, 14); c.fill(); c.stroke();
  // Moving belt stripes
  c.strokeStyle = '#64748B'; c.lineWidth = 4;
  for (let i = 0; i < 6; i++) {
    const bx = -165 + ((i * 65 - t * 180) % 390 + 390) % 390;
    c.beginPath(); c.moveTo(bx, -14); c.lineTo(bx + 18, -14); c.stroke();
  }
  // Upright console bar
  c.strokeStyle = INK; c.lineWidth = 10;
  c.beginPath(); c.moveTo(145, -18); c.lineTo(175, -240); c.stroke();
  // Console screen
  c.fillStyle = '#0F172A'; c.lineWidth = 5;
  c.beginPath(); c.roundRect(120, -295, 110, 68, 12); c.fill(); c.stroke();
  c.fillStyle = '#4ADE80'; c.font = '800 20px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
  c.fillText('10.2', 175, -261);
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
  c.font = '900 42px sans-serif'; c.fillText(body, 0, 8);
  if (sub) { c.fillStyle = '#CBD5E1'; c.font = '700 24px sans-serif'; c.fillText(sub, 0, 86); }
  c.restore();
}

function drawRain(c, t, n = 135) {
  c.save(); c.strokeStyle = 'rgba(195,225,255,0.58)'; c.lineWidth = 3; c.lineCap = 'round';
  for (let i = 0; i < n; i++) {
    const x = (hash(i * 3) * (W + 300) - t * 280 + 4000) % (W + 200) - 100;
    const y = (hash(i * 7 + 11) * (H + 200) + t * 1200) % (H + 160) - 80;
    c.beginPath(); c.moveTo(x, y); c.lineTo(x - 18, y + 52); c.stroke();
  }
  c.restore();
}

// EXACT BALANCE MILESTONES FROM ep05/timings.txt!
const BALANCE_STEPS = [
  [0.0, '₹0', '#64748B'],
  [74.2, '₹40', '#16A34A'],
  [106.7, '₹160', '#16A34A'],
  [166.5, '₹1,000', '#16A34A'],
  [176.8, '₹1,200', '#0EA5E9'],
  [195.0, '₹3,500', '#0EA5E9'],
  [305.0, '₹18,000', '#2563EB'],
  [485.0, '₹4,80,000', '#7C3AED'],
  [650.6, '₹12,50,000', '#9333EA'],
  [812.7, '₹1,00,00,000', '#D97706'],
  [911.5, '₹1,08,50,000', '#DC2626'],
  [1033.26, '₹0', '#10B981'],
];

function drawHUD(c, t) {
  let cur = BALANCE_STEPS[0];
  for (const m of BALANCE_STEPS) if (t >= m[0]) cur = m;
  const since = Math.max(0, t - cur[0]);
  const sc = since < 0.08 ? 1.13 : since < 0.16 ? 1.04 : 1.0;
  c.save(); c.translate(48, 42); c.scale(sc, sc);
  c.font = '800 32px sans-serif'; c.textAlign = 'left'; c.textBaseline = 'middle';
  const pw = Math.max(210, Math.ceil(c.measureText(cur[1]).width) + 88);
  c.fillStyle = 'rgba(20,12,50,0.24)'; c.beginPath(); c.roundRect(0, 6, pw, 66, 33); c.fill();
  c.fillStyle = '#FFFFFF'; c.beginPath(); c.roundRect(0, 0, pw, 66, 33); c.fill();
  c.strokeStyle = INK; c.lineWidth = 3.5; c.stroke();
  c.fillStyle = cur[2]; c.beginPath(); c.arc(34, 33, 14, 0, Math.PI * 2); c.fill();
  c.fillStyle = '#1B1464'; c.fillText(cur[1], 62, 34);
  c.restore();

  // Exact scripted red countdown timers from timings.txt!
  let label = null, danger = false;
  if (t >= 114.9 && t < 118.2) { label = `00:${59 - Math.floor(t - 114.9)}`; danger = true; }
  else if (t >= 144.6 && t < 152.0) { label = '00:30'; danger = true; }
  else if (t >= 717.0 && t < 772.0) { label = '00:05'; danger = true; }
  else if (t >= 1013.5 && t < 1033.3) {
    const s = Math.max(0, Math.ceil(lerp(50, 0, (t - 1013.5) / 19.8)));
    label = `00:${String(s).padStart(2, '0')}`; danger = s <= 10;
  } else if (t >= 111.5 && t < 1013.5) {
    label = `00:${String(60 - Math.floor(t % 28)).padStart(2, '0')}`;
  }
  if (label) {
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
// 9 CHAPTERS + SUB-SCENES (100% LOCKED TO REAL timings.txt SECONDS!)
// =========================================================================
// CH 1 (0.00 -> 173.92): Pehla Notification (7:05 AM, ₹40 bathroom, ₹160 timer, Rohan call, ₹1,000!)
function s1BedIntro(c, t, u) {
  c.fillStyle = '#1E2952'; c.fillRect(0, 0, W, H);
  c.save(); c.translate(W * 0.5, H * 0.52); c.scale(1.15, 1.15); Q.bed(c, t, { who: 'hero' }); c.restore();
  if (t >= 40.6) drawPhoneCard(c, W * 0.5, H * 0.28, 0.90, 'ACCOUNT ACTIVATED', 'HAR KADAM = ₹10', '#16A34A', 'STOP LIMIT: 60 SECONDS → ₹0');
  else if (t >= 18.2) drawPhoneCard(c, W * 0.5, H * 0.26, 0.72, 'MONDAY MORNING', '07:05 AM', '#2563EB', 'Alarm off. Eyes open.');
}
function s1BathTing(c, t, u) {
  const cm = cam({ x: 0, y: 0.76, z: 0.14, yaw: 0.03, pitch: 0.08, f: 1.14, ...hand(t) });
  S.corridor(c, cm, { farR: 340 });
  place(c, cm, 'hero', { x: 0, z: 2.95 }, { exp: 'shock', ...walkFront(t * 1.9), pack: 0 }, { sun: 0.85 });
  drawPhoneCard(c, W * 0.74, H * 0.30, 0.62, 'BANK ALERT ×4', '+₹10  +₹10  +₹10  +₹10', '#16A34A', 'Balance: ₹40');
}
function s1RohanCall(c, t, u) {
  const cm = cam({ x: -0.1, y: 0.88, z: 0.14, yaw: 0.02, pitch: 0.06, f: 1.14, ...hand(t) });
  S.corridor(c, cm, { farR: 320 });
  place(c, cm, 'hero', { x: -0.35, z: 2.95 }, { exp: 'worried', ...walkFront(t * 2.4), pack: 0 }, { sun: 0.82 });
  drawPhoneCard(c, W * 0.68, H * 0.42, 0.80, 'CALLING...', 'ROHAN (Dost)', '#2563EB', '"Chalte-chalte paise aa rahe hain!"');
}
function s1Pace1000(c, t, u) {
  const cm = cam({ x: lerp(-0.22, 0.22, (Math.sin(t * 0.9) + 1) / 2), y: 0.78, z: 0.14, yaw: 0.03, pitch: 0.08, f: 1.12, ...hand(t) });
  S.corridor(c, cm, { farR: 340 });
  place(c, cm, 'hero', { x: Math.sin(t * 1.8) * 0.6, z: 2.95 }, { exp: 'smile', ...walkFront(t * 3.0), pack: 0 }, { sun: 0.88 });
}

// CH 2 (173.92 -> 301.68): Chai Ki Dukaan Aur Pehla Test (Sharma Uncle grounded cutting chai!)
function s2ChaiStall(c, t, u) {
  Q.suburb(c, t, { x: -110, hoop: false });
  const wx = Math.sin(t * 1.6) * 120;
  contactShadow(c, W * 0.58 + wx, H * 0.89, 88, 16, 0.52);
  contactShadow(c, W * 0.24, H * 0.89, 86, 16, 0.52);
  fig(c, 'dad', W * 0.24, H * 0.89, 0.86, { exp: 'shock', yaw: 0.35 });
  fig(c, 'hero', W * 0.58 + wx, H * 0.89, 0.88, { ...walkSide(t * 2.8, 1, 185, C.BODY.hero), exp: 'smile', yaw: wx >= 0 ? 0.55 : -0.55, pack: 1 });
  drawWoodenTable(c, H * 0.74, W * 0.08, W * 0.42);
  drawGroundedCup(c, W * 0.18, H * 0.71, 0.88, t);
  drawGroundedCup(c, W * 0.30, H * 0.71, 0.88, t + 1.0);
}

// CH 3 (301.68 -> 435.72): Office Ki Naukri Aur Secret Walk (Meeting room + Boss cabin!)
function s3OfficeWalk(c, t, u) {
  const cm = cam({ x: lerp(-0.3, 0.2, (Math.sin(t * 0.4) + 1) / 2), y: 1.30, z: -0.22, yaw: 0.05, pitch: -0.02, f: 1.18, ...hand(t, 0.5) });
  Q.classroom(c, cm, t, {}); Q.seats(c, cm, t, {});
  place(c, cm, 'teacher', { x: 0.32, z: 5.05 }, { exp: t > 352 ? 'shock' : 'neutral', yaw: -0.15 }, {});
  place(c, cm, 'hero', { x: Math.sin(t * 1.1) * 0.42, z: 2.45 }, { exp: 'smile', bob: 10 + Math.abs(Math.sin(t * 8)) * 8, yaw: 0.14 }, { sun: 0.68 });
  place(c, cm, 'noah', { x: 0.72, z: 2.55 }, { exp: 'smile', bob: 10, yaw: -0.45 }, {});
}

// CH 4 (435.72 -> 543.87): Treadmill Ka Jugaad (Rohan Hydration Manager) & Rule Number Two!
function s4Treadmill(c, t, u) {
  const cm = cam({ x: 0, y: 1.24, z: -0.12, yaw: 0.02, pitch: 0.01, f: 1.18, ...hand(t, 0.4) });
  Q.kitchen(c, cm, t, {});
  drawTreadmill(c, W * 0.48, H * 0.84, 1.05, t);
  contactShadow(c, W * 0.46, H * 0.81, 80, 14, 0.45);
  fig(c, 'hero', W * 0.46, H * 0.81, 0.88, { ...walkSide(t * 4.5, 1, 210, C.BODY.hero), exp: 'smile', yaw: 0.7 });
  contactShadow(c, W * 0.80, H * 0.89, 82, 15, 0.50);
  fig(c, 'noah', W * 0.80, H * 0.89, 0.86, { exp: 'smile', yaw: -0.45 });
  if (t >= 503.0) drawPhoneCard(c, W * 0.62, H * 0.24, 0.68, 'WARNING!', 'RULE #2 UNLOCKED', '#DC2626', 'NO TREADMILL! Real GPS distance only!');
}

// CH 5 (543.87 -> 661.57): Shehar Se Highway Tak (₹12,50,000 milestone!)
function s5Highway(c, t, u) {
  Q.suburb(c, t, { x: -(u * 150) % 600, hoop: false });
  contactShadow(c, W * 0.48, H * 0.89, 98, 17, 0.54);
  fig(c, 'hero', W * 0.48, H * 0.89, 0.90, { ...walkSide(t * 4.4, 1, 225, C.BODY.hero), exp: 'smile', yaw: 0.7, bodyYaw: 0.5, pack: 1 });
  contactShadow(c, W * 0.26, H * 0.89, 90, 16, 0.48);
  fig(c, 'noah', W * 0.26, H * 0.89, 0.85, { ...walkSide(t * 3.8, 1, 200, C.BODY.noah), exp: 'shock', yaw: 0.65 });
}

// CH 6 (661.57 -> 790.23): Baarish, Baadh Aur 59th Second!
function s6RainFlood(c, t, u) {
  Q.suburb(c, t, { night: true, lit: true, x: -(u * 130) % 520 });
  c.fillStyle = 'rgba(12,20,48,0.48)'; c.fillRect(0, 0, W, H);
  // Flood water shimmer on road
  c.fillStyle = 'rgba(56,189,248,0.22)'; c.fillRect(0, H * 0.80, W, H * 0.20);
  drawRain(c, t, 155);
  contactShadow(c, W * 0.50, H * 0.89, 102, 18, 0.62);
  fig(c, 'hero', W * 0.50, H * 0.89, 0.94, { ...walkSide(t * 4.0, 1, 205, C.BODY.hero), exp: 'worried', yaw: 0.45 });
  if (t >= 717 && t < 772) {
    const r = c.createRadialGradient(W * 0.5, H * 0.3, 20, W * 0.5, H * 0.3, 620);
    r.addColorStop(0, 'rgba(220,38,38,0.28)'); r.addColorStop(1, 'rgba(0,0,0,0)');
    c.fillStyle = r; c.fillRect(0, 0, W, H);
  }
}

// CH 7 (790.23 -> 900.98): Crorepati Par Akela (₹1,00,00,000, sunset rooftop alone!)
function s7CrorepatiAlone(c, t, u) {
  Q.terrace(c, t, {});
  const haze = c.createLinearGradient(0, H * 0.28, 0, H * 0.82);
  haze.addColorStop(0, 'rgba(255,150,90,0.18)'); haze.addColorStop(1, 'rgba(48,18,68,0.34)');
  c.fillStyle = haze; c.fillRect(0, 0, W, H);
  contactShadow(c, W * 0.50, H * 0.90, 98, 17, 0.56);
  fig(c, 'hero', W * 0.50, H * 0.90, 0.94, { ...walkSide(t * 2.2, 1, 160, C.BODY.hero), exp: 'worried', yaw: 0.1 });
  F.motes(c, t, 26, '255,210,150', 0.72);
}

// CH 8 (900.98 -> 1058.31): Maa Ka Call -> Ghar Aa Kar Dal & Garam Roti -> Timer 50..10..3..2..1..0!
function s8MomCall(c, t, u) {
  Q.suburb(c, t, { night: true, lit: true, x: -160 });
  c.fillStyle = 'rgba(12,20,48,0.40)'; c.fillRect(0, 0, W, H);
  contactShadow(c, W * 0.30, H * 0.90, 96, 17, 0.58);
  fig(c, 'hero', W * 0.30, H * 0.90, 0.95, { exp: 'soft', yaw: 0.35, blush: 0.4 });
  drawPhoneCard(c, W * 0.66, H * 0.46 + Math.sin(t * 2) * 5, 0.96, 'INCOMING CALL', 'MAA ❤️', '#16A34A', '"Aaj dal aur garam roti banayi hai..."');
}
function s8MomDinnerZero(c, t, u) {
  const cm = cam({ x: lerp(-0.10, 0.08, clamp(u / 45)), y: 1.24, z: -0.14, yaw: 0.02, pitch: 0.01, f: 1.20, ...hand(t, 0.35) });
  Q.kitchen(c, cm, t, {});
  const warm = c.createRadialGradient(W * 0.5, H * 0.42, 30, W * 0.5, H * 0.52, 820);
  warm.addColorStop(0, 'rgba(255,220,140,0.20)'); warm.addColorStop(1, 'rgba(28,16,46,0.22)');
  c.fillStyle = warm; c.fillRect(0, 0, W, H);
  place(c, cm, 'hero', { x: -0.36, z: 2.95 }, { exp: 'smile', yaw: 0.25, blush: 0.6 }, { sun: 0.72 });
  place(c, cm, 'mom', { x: 0.58, z: 3.0 }, { exp: 'smile', yaw: -0.28, blush: 0.6 }, { sun: 0.72 });
  drawWoodenTable(c, H * 0.74, W * 0.18, W * 0.82);
  drawThali(c, W * 0.40, H * 0.72, 0.92);
  drawThali(c, W * 0.60, H * 0.72, 0.92);
  if (t >= 1033.26) drawPhoneCard(c, W * 0.50, H * 0.20, 0.66, 'TIMER: 00:00', 'BALANCE: ₹0', '#10B981', 'Screen chamki aur chup ho gayi.');
  F.motes(c, t, 24, '255,235,180', 0.72);
}

// CH 9 (1058.31 -> 1182.42): Agli Subah — Aakhri Hasi (Grounded chai table callback!)
function s9MorningLaugh(c, t, u) {
  const cm = cam({ x: lerp(-0.12, 0.12, clamp(u / 80)), y: 1.24, z: -0.14, yaw: 0.02, pitch: 0.01, f: 1.18, ...hand(t, 0.35) });
  Q.kitchen(c, cm, t, {});
  place(c, cm, 'hero', { x: -0.36, z: 2.95 }, { exp: 'smile', yaw: 0.24, blush: 0.7 }, { sun: 0.82 });
  place(c, cm, 'mom', { x: 0.58, z: 3.0 }, { exp: 'smile', yaw: -0.26, blush: 0.7 }, { sun: 0.82 });
  drawWoodenTable(c, H * 0.74, W * 0.20, W * 0.80);
  drawGroundedCup(c, W * 0.42, H * 0.71, 0.90, t);
  drawGroundedCup(c, W * 0.58, H * 0.71, 0.90, t + 1.1);
  F.motes(c, t, 26, '255,240,195', 0.75);
}

// EXACT REAL TIMINGS.TXT SCHEDULE (0.00 -> 1182.42s)
const SHOTS = [
  [0.00, s1BedIntro, { bloom: 0.05 }],
  [65.89, s1BathTing, { bloom: 0.06 }],
  [118.14, s1RohanCall, { bloom: 0.05 }],
  [148.44, s1Pace1000, { bloom: 0.06 }],
  [173.92, s2ChaiStall, { bloom: 0.05 }],
  [301.68, s3OfficeWalk, { bloom: 0.04 }],
  [435.72, s4Treadmill, { bloom: 0.06 }],
  [543.87, s5Highway, { bloom: 0.05 }],
  [661.57, s6RainFlood, { bloom: 0.08 }],
  [790.23, s7CrorepatiAlone, { bloom: 0.10 }],
  [900.98, s8MomCall, { bloom: 0.08 }],
  [996.46, s8MomDinnerZero, { bloom: 0.10 }],
  [1058.31, s9MorningLaugh, { bloom: 0.10 }],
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
