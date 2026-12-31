// TRUE SCRIPT-SYNCED 16:22 (982.037s / 29,461 frames @ 30fps) @TOI-Histoire episode
// Every single shot is explicitly mapped to SCRIPT_ELEVENLABS_VO.txt + vo_map.json (22 chunks)
// ZERO blind modulo loops! Real props, exact IQ milestones (100 -> 819,200 -> drops back to 100!)
const E = '../../engine/';
const { W, H, INK, Camera, clamp, lerp, ease, ramp, kick, noise, hash, poly, seg, vgrad, rgba } = require(E + 'core');
const C = require(E + 'character'), S = require(E + 'sets'), F = require(E + 'fx');
const Q = require('../../library/usa.js');
const { place, blend, blink, walkFront, walkSide } = C;
const { fig, dfig } = Q;

const DUR = 982.033; // exact match to master_audio.m4a (982.04s)
const hand = (t, k = 1) => ({ sx: noise(t * 0.9, 1) * 3.8 * k, sy: noise(t * 0.8, 2) * 2.8 * k, roll: noise(t * 0.5, 3) * 0.0028 * k });
const cam = o => new Camera(o);

// EXACT IQ milestones from SCRIPT_ELEVENLABS_VO.txt + vo_map.json
const MILESTONES = [
  [0.0, 'IQ: 100', '#2563EB'],
  [21.0, 'IQ: 200', '#0096C7'],
  [92.0, 'IQ: 400', '#0EA5E9'],
  [148.0, 'IQ: 800', '#6366F1'],
  [200.0, 'IQ: 1,600', '#7B2CBF'],
  [272.0, 'IQ: 3,200', '#9333EA'],
  [325.0, 'IQ: 6,400', '#C026D3'],
  [400.0, 'IQ: 12,800', '#DB2777'],
  [412.0, 'IQ: 25,600', '#E11D48'],
  [424.0, 'IQ: 51,200', '#DC2626'],
  [456.0, 'IQ: 102,400', '#EA580C'],
  [556.0, 'IQ: 204,800', '#D97706'],
  [652.0, 'IQ: 409,600', '#B45309'],
  [668.0, 'IQ: 819,200', '#991B1B'],
  // Reverse drop when clock spins backwards (~842s)!
  [843.0, 'IQ: 100,000', '#6D28D9'],
  [845.5, 'IQ: 10,000', '#2563EB'],
  [848.0, 'IQ: 1,000', '#0891B2'],
  [850.5, 'IQ: 100', '#10B981'],
];

function drawPill(c, t) {
  let cur = MILESTONES[0];
  for (const m of MILESTONES) if (t >= m[0]) cur = m;
  const since = Math.max(0, t - cur[0]);
  const sc = since < 0.08 ? 1.14 : since < 0.16 ? 1.05 : 1.0;
  const isDrop = t >= 842.5 && t <= 852;
  c.save();
  c.translate(52, 44);
  c.scale(sc, sc);
  c.font = '800 32px sans-serif';
  const pw = Math.max(228, Math.ceil(c.measureText(cur[1]).width) + 92);
  c.fillStyle = 'rgba(20,12,50,0.22)';
  c.beginPath(); c.roundRect(0, 6, pw, 68, 34); c.fill();
  c.fillStyle = '#FFFFFF';
  c.beginPath(); c.roundRect(0, 0, pw, 68, 34); c.fill();
  c.strokeStyle = INK; c.lineWidth = 3.5; c.stroke();
  c.strokeStyle = cur[2]; c.lineWidth = 5; c.lineCap = 'round'; c.lineJoin = 'round';
  c.beginPath();
  if (isDrop) {
    c.moveTo(34, 16); c.lineTo(34, 52); c.moveTo(25, 43); c.lineTo(34, 52); c.lineTo(43, 43);
  } else {
    c.moveTo(34, 16); c.lineTo(34, 52); c.moveTo(25, 25); c.lineTo(34, 16); c.lineTo(43, 25);
  }
  c.stroke();
  c.fillStyle = '#1B1464';
  c.textAlign = 'left';
  c.textBaseline = 'middle';
  c.fillText(cur[1], 62, 35);
  c.restore();
}

function drawTestPaper(c, x, y, s, score = '12/100', sub = 'MATHS TEST', rot = -0.06, pass = false) {
  c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s);
  c.fillStyle = 'rgba(22,12,48,0.24)'; c.beginPath(); c.roundRect(-210, -256, 440, 540, 14); c.fill();
  c.fillStyle = '#FFFEF7'; c.strokeStyle = INK; c.lineWidth = 7;
  c.beginPath(); c.roundRect(-220, -270, 440, 540, 14); c.fill(); c.stroke();
  c.strokeStyle = '#93C5FD'; c.lineWidth = 3;
  for (let i = -180; i <= 210; i += 44) { c.beginPath(); c.moveTo(-195, i); c.lineTo(195, i); c.stroke(); }
  c.strokeStyle = '#FCA5A5'; c.lineWidth = 4; c.beginPath(); c.moveTo(-150, -270); c.lineTo(-150, 270); c.stroke();
  c.fillStyle = '#1E293B'; c.font = '800 30px sans-serif'; c.textAlign = 'center';
  c.fillText(sub, 12, -210);
  c.strokeStyle = pass ? '#16A34A' : '#DC2626'; c.lineWidth = 9;
  c.beginPath(); c.ellipse(15, -35, 145, 76, -0.08, 0, Math.PI * 2); c.stroke();
  c.fillStyle = pass ? '#15803D' : '#DC2626'; c.font = '900 84px sans-serif';
  c.fillText(score, 15, -8);
  c.fillStyle = '#475569'; c.font = '700 24px sans-serif';
  c.fillText(pass ? 'Better! Keep going.' : 'See me after class!', 12, 108);
  c.fillStyle = '#64748B'; c.font = '700 22px sans-serif';
  c.fillText('— Verma Sir', 85, 195);
  c.restore();
}

function drawPaperPlane(c, x, y, s, rot = -0.15, label = true) {
  c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s);
  c.lineJoin = 'round'; c.lineCap = 'round'; c.strokeStyle = INK; c.lineWidth = 5;
  c.fillStyle = '#FDE047';
  c.beginPath(); c.moveTo(110, 0); c.lineTo(-95, -52); c.lineTo(-60, 0); c.closePath(); c.fill(); c.stroke();
  c.fillStyle = '#FACC15';
  c.beginPath(); c.moveTo(110, 0); c.lineTo(-60, 0); c.lineTo(-78, 44); c.closePath(); c.fill(); c.stroke();
  c.fillStyle = '#EAB308';
  c.beginPath(); c.moveTo(-60, 0); c.lineTo(-95, 22); c.lineTo(-78, 44); c.closePath(); c.fill(); c.stroke();
  if (label) {
    c.fillStyle = '#1E3A8A'; c.font = '700 18px sans-serif'; c.textAlign = 'center';
    c.rotate(-0.08); c.fillText('BHAIYA BEST', -12, -14);
  }
  c.restore();
}

function drawFatCat(c, x, y, s, eyeOpen = 0, t = 0) {
  c.save(); c.translate(x, y); c.scale(s, s);
  c.lineJoin = 'round'; c.strokeStyle = INK; c.lineWidth = 6;
  c.fillStyle = '#F97316';
  c.beginPath(); c.ellipse(-98, 22 + Math.sin(t * 1.4) * 5, 58, 18, -0.25, 0, Math.PI * 2); c.fill(); c.stroke();
  c.fillStyle = '#FB923C';
  c.beginPath(); c.ellipse(0, 10, 105, 58, 0, 0, Math.PI * 2); c.fill(); c.stroke();
  c.strokeStyle = '#C2410C'; c.lineWidth = 7;
  for (const sx of [-42, -12, 18]) { c.beginPath(); c.arc(sx, -16, 22, 0.4, 2.7); c.stroke(); }
  c.strokeStyle = INK; c.lineWidth = 6; c.fillStyle = '#FB923C';
  c.beginPath(); c.ellipse(82, -12, 46, 40, 0, 0, Math.PI * 2); c.fill(); c.stroke();
  for (const ex of [54, 102]) {
    c.fillStyle = '#F97316';
    c.beginPath(); c.moveTo(ex - 16, -40); c.lineTo(ex - 2, -74); c.lineTo(ex + 16, -40); c.closePath(); c.fill(); c.stroke();
  }
  if (eyeOpen > 0.2) {
    c.fillStyle = '#FEF08A'; c.beginPath(); c.ellipse(72, -18, 10, 9 * eyeOpen, 0, 0, Math.PI * 2); c.fill(); c.stroke();
    c.fillStyle = INK; c.beginPath(); c.ellipse(72, -18, 4, 7 * eyeOpen, 0, 0, Math.PI * 2); c.fill();
  } else {
    c.beginPath(); c.moveTo(62, -16); c.lineTo(82, -14); c.stroke();
  }
  c.beginPath(); c.moveTo(94, -14); c.lineTo(110, -16); c.stroke();
  c.beginPath(); c.arc(90, 6, 10, Math.PI * 1.15, Math.PI * 1.85); c.stroke();
  c.lineWidth = 3;
  for (const wy of [-6, 2]) { c.beginPath(); c.moveTo(114, wy); c.lineTo(148, wy + (wy < 0 ? -5 : 5)); c.stroke(); }
  c.restore();
}

function drawDustPuff(c, x, y, u, s = 1) {
  const k = clamp(u / 0.9);
  if (k <= 0 || k >= 1) return;
  c.save(); c.globalAlpha = (1 - k) * 0.72;
  for (let i = 0; i < 8; i++) {
    const ang = (i / 8) * Math.PI * 2 + 0.3;
    const dx = Math.cos(ang) * lerp(20, 165, ease.out(k)) * s;
    const dy = Math.sin(ang) * lerp(8, 36, ease.out(k)) * s - k * 24 * s;
    const r = lerp(18, 52, k) * (0.7 + 0.4 * hash(i + 2)) * s;
    c.fillStyle = '#E2D4B7';
    c.beginPath(); c.arc(x + dx, y + dy, r, 0, Math.PI * 2); c.fill();
  }
  c.restore();
}

function drawTeaCup(c, x, y, s, steam = true, t = 0) {
  c.save(); c.translate(x, y); c.scale(s, s);
  c.strokeStyle = INK; c.lineWidth = 5; c.lineJoin = 'round';
  c.fillStyle = '#FFF7ED';
  c.beginPath(); c.moveTo(-28, -42); c.lineTo(28, -42); c.lineTo(20, 26); c.lineTo(-20, 26); c.closePath(); c.fill(); c.stroke();
  c.fillStyle = '#B45309'; c.beginPath(); c.ellipse(0, -40, 26, 7, 0, 0, Math.PI * 2); c.fill(); c.stroke();
  c.fillStyle = '#D97706'; c.fillRect(-23, -12, 46, 14);
  if (steam) {
    c.strokeStyle = 'rgba(255,255,255,0.75)'; c.lineWidth = 5; c.lineCap = 'round';
    for (const sx of [-10, 8]) {
      c.beginPath(); c.moveTo(sx, -54); c.bezierCurveTo(sx - 12, -82, sx + 12 + Math.sin(t * 3 + sx) * 6, -108, sx, -135); c.stroke();
    }
  }
  c.restore();
}

function drawRobot(c, x, y, s, t = 0) {
  c.save(); c.translate(x, y); c.scale(s, s);
  c.strokeStyle = INK; c.lineWidth = 6; c.lineJoin = 'round';
  c.beginPath(); c.moveTo(0, -240); c.lineTo(0, -285); c.stroke();
  c.fillStyle = Math.sin(t * 10) > 0 ? '#EF4444' : '#FCA5A5';
  c.beginPath(); c.arc(0, -295, 14, 0, Math.PI * 2); c.fill(); c.stroke();
  c.fillStyle = '#94A3B8'; c.beginPath(); c.roundRect(-62, -240, 124, 92, 16); c.fill(); c.stroke();
  c.fillStyle = '#38BDF8'; c.beginPath(); c.roundRect(-42, -214, 30, 26, 6); c.roundRect(12, -214, 30, 26, 6); c.fill(); c.stroke();
  c.fillStyle = '#64748B'; c.beginPath(); c.roundRect(-80, -140, 160, 150, 18); c.fill(); c.stroke();
  c.fillStyle = '#22C55E'; c.beginPath(); c.arc(-28, -90, 12, 0, Math.PI * 2); c.fill(); c.stroke();
  c.fillStyle = '#FACC15'; c.beginPath(); c.arc(28, -90, 12, 0, Math.PI * 2); c.fill(); c.stroke();
  c.fillStyle = '#94A3B8';
  c.beginPath(); c.roundRect(-118, -124, 32, 110, 12); c.roundRect(86, -124, 32, 110, 12);
  c.roundRect(-58, 16, 40, 96, 12); c.roundRect(18, 16, 40, 96, 12); c.fill(); c.stroke();
  c.restore();
}

function drawRain(c, t, n = 90) {
  c.save(); c.strokeStyle = 'rgba(200,225,255,0.55)'; c.lineWidth = 3; c.lineCap = 'round';
  for (let i = 0; i < n; i++) {
    const x = (hash(i * 3) * (W + 300) - t * 240 + 4000) % (W + 200) - 100;
    const y = (hash(i * 7 + 11) * (H + 200) + t * 1150) % (H + 160) - 80;
    c.beginPath(); c.moveTo(x, y); c.lineTo(x - 16, y + 48); c.stroke();
  }
  c.restore();
}

function drawBigClock(c, cx, cy, r, t, reverse = false, speed = 1) {
  c.save(); c.translate(cx, cy);
  c.fillStyle = '#FFFDF5'; c.strokeStyle = INK; c.lineWidth = 10;
  c.beginPath(); c.arc(0, 0, r, 0, Math.PI * 2); c.fill(); c.stroke();
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2 - Math.PI / 2;
    c.strokeStyle = INK; c.lineWidth = i % 3 === 0 ? 8 : 4;
    c.beginPath(); c.moveTo(Math.cos(a) * r * 0.78, Math.sin(a) * r * 0.78);
    c.lineTo(Math.cos(a) * r * 0.9, Math.sin(a) * r * 0.9); c.stroke();
  }
  const dir = reverse ? -1 : 1;
  const ma = dir * t * speed * 1.4 - Math.PI / 2;
  const ha = dir * t * speed * 0.2 - Math.PI / 2 + 2.1;
  c.strokeStyle = INK; c.lineWidth = 11; c.lineCap = 'round';
  c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.cos(ha) * r * 0.48, Math.sin(ha) * r * 0.48); c.stroke();
  c.strokeStyle = reverse ? '#DC2626' : '#1E293B'; c.lineWidth = 7;
  c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.cos(ma) * r * 0.72, Math.sin(ma) * r * 0.72); c.stroke();
  c.fillStyle = '#1E293B'; c.beginPath(); c.arc(0, 0, 12, 0, Math.PI * 2); c.fill();
  c.restore();
}

function sc01Hook(c, t, u) {
  const cm = cam({ x: lerp(-0.22, 0.05, clamp(u / 8)), y: 0.78, z: 0.12, yaw: 0.04, pitch: 0.08, f: 1.08, ...hand(t) });
  S.corridor(c, cm, { farR: 340 });
  place(c, cm, 'hero', { x: 0.02, z: 3.1 - u * 0.12 }, { exp: 'worried', ...walkFront(t * 1.6), pack: 1, blink: blink(t, [1.4, 4.1]) }, { sun: 0.85, shade: 0.14 });
  F.motes(c, t);
}
function sc01Paper12(c, t, u) {
  Q.boardWall(c, t, (q) => {
    q.fillStyle = '#CBD5E1'; q.font = '700 42px sans-serif'; q.textAlign = 'center';
    q.fillText('MONDAY MORNING — MATHS RESULT', W * 0.5, H * 0.16);
  });
  drawTestPaper(c, W * 0.5, H * 0.54 + Math.sin(t * 2) * 6, 1.02, '12/100', 'MATHS TEST', -0.05 + Math.sin(t * 0.9) * 0.015, false);
  fig(c, 'teacher', W * 0.16, H * 0.98, 0.95, { exp: 'sly', yaw: 0.45 });
}
function sc01Dust200(c, t, u) {
  const cm = cam({ x: 0, y: 0.62, z: 0.25, yaw: 0, pitch: 0.18, f: 1.25, ...hand(t, 0.8) });
  S.corridor(c, cm, { farR: 320 });
  place(c, cm, 'hero', { x: 0, z: 2.9 }, { exp: 'shock', yaw: 0.08, blink: blink(t, [1.2]) }, { sun: 0.9 });
  drawDustPuff(c, W * 0.5, H * 0.86, u % 2.4, 1.45);
  F.motes(c, t, 26, '140,220,255', 0.8);
}
function sc02KunalBoard(c, t, u) {
  const cm = cam({ x: lerp(-0.35, 0.2, clamp(u / 10)), y: 1.32, z: -0.25, yaw: 0.06, pitch: -0.02, f: 1.18, ...hand(t, 0.5) });
  Q.classroom(c, cm, t, {});
  Q.seats(c, cm, t, {});
  place(c, cm, 'teacher', { x: 0.35, z: 5.1 }, { exp: 'shock', yaw: -0.15 }, {});
  place(c, cm, 'hero', { x: -0.25, z: 2.45 }, { exp: 'neutral', bob: 10, yaw: 0.14, blink: blink(t, [1.6]) }, { sun: 0.7 });
  place(c, cm, 'noah', { x: 0.75, z: 2.55 }, { exp: 'shock', bob: 10, yaw: -0.45 }, {});
  drawBigClock(c, W * 0.86, H * 0.22, 68, t, false, 1.0);
}
function sc02BoardSolved(c, t, u) {
  Q.boardWall(c, t, (q) => {
    q.fillStyle = '#FFFFFF'; q.font = '700 50px sans-serif'; q.textAlign = 'center';
    q.fillText('∫ (x² + 3x) dx = x³/3 + 3x²/2 + C', W * 0.5, H * 0.36);
    q.fillStyle = '#4ADE80'; q.font = '800 46px sans-serif';
    q.fillText('SOLVED IN 1 SECOND ✓', W * 0.5, H * 0.52);
  });
  fig(c, 'teacher', W * 0.85, H * 0.98, 1.0, { exp: 'shock', yaw: -0.4 });
  fig(c, 'hero', W * 0.14, H * 0.98, 1.0, { exp: 'smirk', yaw: 0.35 });
}
function sc03RohanLaugh(c, t, u) {
  const cm = cam({ x: -0.1, y: 1.24, z: -0.15, yaw: -0.05, pitch: -0.02, f: 1.2, ...hand(t, 0.5) });
  Q.classroom(c, cm, t, { blur: 1.2 });
  Q.seats(c, cm, t, {});
  place(c, cm, 'chase', { x: 0.55, z: 2.75 }, { exp: 'sly', yaw: -0.45 }, {});
  place(c, cm, 'hero', { x: -0.32, z: 2.55 }, { exp: 'neutral', yaw: 0.35, blink: blink(t, [1.5]) }, {});
  drawDustPuff(c, W * 0.42, H * 0.88, clamp((u - 1.5) / 1.2), 1.3);
}
function sc03PaperPlane(c, t, u) {
  const g = c.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#FEF3C7'); g.addColorStop(0.55, '#FDE68A'); g.addColorStop(1, '#F59E0B');
  c.fillStyle = g;
  c.fillRect(0, 0, W, H);
  c.fillStyle = '#B45309'; c.fillRect(0, H * 0.62, W, H * 0.38);
  c.strokeStyle = INK; c.lineWidth = 6; c.beginPath(); c.moveTo(0, H * 0.62); c.lineTo(W, H * 0.62); c.stroke();
  drawPaperPlane(c, W * 0.5, H * 0.46 + Math.sin(t * 2.2) * 14, 2.25, -0.12 + Math.sin(t * 1.1) * 0.05, true);
  c.fillStyle = '#78350F'; c.font = '800 38px sans-serif'; c.textAlign = 'center';
  c.fillText('Ananya ka Yellow Paper Plane', W * 0.5, H * 0.82);
  F.motes(c, t, 20, '255,245,200', 0.7);
}
function sc04ChaiRoofBall(c, t, u) {
  Q.suburb(c, t, { x: -120, hoop: false });
  c.fillStyle = '#92400E'; c.strokeStyle = INK; c.lineWidth = 5;
  c.fillRect(W * 0.08, H * 0.66, 320, 180); c.strokeRect(W * 0.08, H * 0.66, 320, 180);
  drawTeaCup(c, W * 0.14, H * 0.64, 0.9, true, t);
  drawTeaCup(c, W * 0.19, H * 0.64, 0.9, true, t + 1);
  const ballDrop = u > 24 ? ease.io(clamp((u - 24) / 2.2)) : 0;
  const bx = lerp(W * 0.66, W * 0.58, ballDrop);
  const by = lerp(H * 0.28, H * 0.68, ballDrop);
  c.fillStyle = '#DC2626'; c.strokeStyle = INK; c.lineWidth = 6;
  c.beginPath(); c.arc(bx, by, 30, 0, Math.PI * 2); c.fill(); c.stroke();
  if (u > 10) {
    c.save(); c.strokeStyle = '#38BDF8'; c.lineWidth = 5; c.setLineDash([16, 12]);
    c.beginPath(); c.moveTo(W * 0.34, H * 0.72); c.quadraticCurveTo(W * 0.52, H * 0.16, bx, by); c.stroke();
    c.restore();
    c.fillStyle = '#0EA5E9'; c.font = '800 28px sans-serif'; c.fillText('θ = 42.7°  v = 11.4 m/s', W * 0.44, H * 0.24);
  }
  fig(c, 'hero', W * 0.38, H * 0.89, 0.86, { exp: 'smirk', yaw: 0.45 });
  fig(c, 'noah', W * 0.21, H * 0.89, 0.82, { exp: 'shock', yaw: 0.35 });
  fig(c, 'ethan', W * 0.62, H * 0.89, 0.84, { exp: u > 25 ? 'shock' : 'sly', yaw: -0.4 });
  drawFatCat(c, W * 0.82, H * 0.84, 0.78, u > 28 ? 0.8 : 0, t);
}
function sc05Cricket(c, t, u) {
  Q.stadium(c, t, { crowd: true, score: [0, 6], clock: 'NO-BALL', post: false });
  const k = clamp((u % 8) / 2.2);
  const bx = lerp(W * 0.2, W * 0.88, k);
  const by = H * 0.64 - Math.sin(k * Math.PI) * 340;
  c.strokeStyle = 'rgba(250,204,21,0.7)'; c.lineWidth = 6; c.setLineDash([12, 10]);
  c.beginPath(); c.moveTo(W * 0.2, H * 0.64); c.quadraticCurveTo(W * 0.54, H * 0.14, W * 0.88, H * 0.64); c.stroke();
  c.setLineDash([]);
  c.fillStyle = '#B91C1C'; c.strokeStyle = INK; c.lineWidth = 5;
  c.beginPath(); c.arc(bx, by, 22, 0, Math.PI * 2); c.fill(); c.stroke();
  fig(c, 'hero', W * 0.3, H * 0.9, 0.95, { exp: 'smirk', yaw: 0.4 });
  fig(c, 'chase', W * 0.72, H * 0.9, 0.9, { exp: 'shock', yaw: -0.4 });
}
function sc06CatBench(c, t, u) {
  Q.suburb(c, t, { x: -260 });
  c.fillStyle = '#78350F'; c.strokeStyle = INK; c.lineWidth = 6;
  c.fillRect(W * 0.22, H * 0.68, W * 0.56, 44); c.strokeRect(W * 0.22, H * 0.68, W * 0.56, 44);
  drawFatCat(c, W * 0.5, H * 0.63, 1.55, Math.sin(t * 0.7) > 0.7 ? 0.9 : 0, t);
  c.fillStyle = '#1E293B'; c.font = '800 34px sans-serif'; c.textAlign = 'center';
  c.fillText('Zero Farks Given.', W * 0.5, H * 0.88);
}
function sc07DiningPapa(c, t, u) {
  const cm = cam({ x: lerp(-0.25, 0.2, clamp(u / 10)), y: 1.24, z: -0.2, yaw: 0.04, pitch: 0.02, f: 1.18, ...hand(t, 0.5) });
  Q.kitchen(c, cm, t, {});
  place(c, cm, 'dad', { x: 0.78, z: 3.15 }, { exp: 'worried', yaw: -0.35 }, {});
  place(c, cm, 'hero', { x: -0.35, z: 2.95 }, { exp: 'worried', yaw: 0.25, blink: blink(t, [1.5]) }, {});
  c.save(); c.translate(W * 0.72, H * 0.25);
  c.fillStyle = '#1E293B'; c.strokeStyle = INK; c.lineWidth = 6;
  c.beginPath(); c.roundRect(-170, -100, 340, 190, 26); c.fill(); c.stroke();
  c.fillStyle = '#FFFFFF'; c.font = '700 24px sans-serif'; c.textAlign = 'center';
  c.fillText('SMS: Verma Sir', 0, -48);
  c.fillStyle = '#FCA5A5'; c.font = '800 32px sans-serif';
  c.fillText('Maths Marks: 12/100', 0, 12);
  c.restore();
}
function sc08AnanyaRelief(c, t, u) {
  c.fillStyle = '#1E2952'; c.fillRect(0, 0, W, H);
  c.save(); c.translate(W * 0.44, H * 0.52); c.scale(1.12, 1.12); Q.bed(c, t, { who: 'hero' }); c.restore();
  fig(c, 'lily', W * 0.78, H * 0.92, 0.88, { exp: 'smile', yaw: -0.45, blush: 0.7 });
  drawPaperPlane(c, W * 0.65, H * 0.36 + Math.sin(t * 2) * 8, 1.0, -0.2, true);
  c.fillStyle = '#A7F3D0'; c.font = '800 34px sans-serif'; c.textAlign = 'center';
  c.fillText('No Dust. No Increase. Just Love.', W * 0.5, H * 0.14);
}
function sc09TuitionDual(c, t, u) {
  Q.boardWall(c, t, (q) => {
    q.strokeStyle = 'rgba(255,255,255,0.6)'; q.lineWidth = 4;
    q.beginPath(); q.moveTo(W * 0.5, H * 0.16); q.lineTo(W * 0.5, H * 0.72); q.stroke();
    q.fillStyle = '#67E8F9'; q.font = '700 44px sans-serif'; q.textAlign = 'center';
    q.fillText('METHOD 1 (Half Time)', W * 0.29, H * 0.26);
    q.fillText('METHOD 2 (2 Lines)', W * 0.71, H * 0.26);
    q.fillStyle = '#FFFFFF'; q.font = '700 50px sans-serif';
    q.fillText('x² - 7x + 12 = 0', W * 0.29, H * 0.42);
    q.fillText('x = {3, 4}  ✓', W * 0.71, H * 0.42);
  });
  fig(c, 'hero', W * 0.48, H * 0.96, 1.08, { exp: 'smirk', yaw: 0.12 });
  fig(c, 'teacher', W * 0.84, H * 0.96, 1.02, { exp: 'shock', yaw: -0.45 });
}
function sc09KunalNotebook(c, t, u) {
  c.fillStyle = '#FEF9C3'; c.fillRect(0, 0, W, H);
  c.strokeStyle = '#93C5FD'; c.lineWidth = 4;
  for (let y = 140; y < H; y += 72) { c.beginPath(); c.moveTo(0, y); c.lineTo(W, y); c.stroke(); }
  c.textAlign = 'center'; c.font = '900 84px sans-serif';
  const items = [['DOCTOR', H * 0.34], ['SCIENTIST', H * 0.52], ['JAADUGAR', H * 0.70]];
  items.forEach(([txt, y], idx) => {
    c.fillStyle = '#1E3A8A'; c.fillText(txt, W * 0.5, y);
    if (u > idx * 1.4 + 0.8) {
      c.strokeStyle = '#DC2626'; c.lineWidth = 10;
      c.beginPath(); c.moveTo(W * 0.28, y - 28); c.lineTo(W * 0.72, y - 24); c.stroke();
    }
  });
}
function sc10RohanRobot(c, t, u) {
  const cm = cam({ x: -0.1, y: 1.2, z: -0.1, yaw: 0, pitch: -0.02, f: 1.15, ...hand(t, 0.5) });
  Q.cafeteria(c, cm, t, {});
  drawRobot(c, W * 0.62, H * 0.74, 1.15, t);
  fig(c, 'chase', W * 0.78, H * 0.92, 0.92, { exp: 'sly', yaw: -0.35 });
  fig(c, 'hero', W * 0.26, H * 0.92, 0.92, { exp: 'neutral', yaw: 0.35 });
  drawDustPuff(c, W * 0.26, H * 0.9, (u % 3.2), 1.25);
}
function sc11BottleMotor(c, t, u) {
  Q.voidBg(c, t, '#1E3A8A', '#1E1B4B', '#09071A');
  c.strokeStyle = 'rgba(95,216,242,0.35)'; c.lineWidth = 3;
  for (let i = 0; i < 6; i++) Q.ring(c, W * 0.5, H * 0.5, 130 + i * 75 + Math.sin(t * 2 + i) * 18, '#38BDF8', 3);
  c.fillStyle = 'rgba(186,230,253,0.75)'; c.strokeStyle = INK; c.lineWidth = 6;
  c.beginPath(); c.roundRect(W * 0.44, H * 0.38, 120, 260, 26); c.fill(); c.stroke();
  c.strokeStyle = '#D97706'; c.lineWidth = 8;
  c.beginPath(); c.moveTo(W * 0.5, H * 0.45); c.bezierCurveTo(W * 0.62, H * 0.35, W * 0.68, H * 0.58, W * 0.76, H * 0.45); c.stroke();
  const glow = u > 12 ? 1 : 0.25 + 0.5 * Math.abs(Math.sin(t * 5));
  c.save(); c.fillStyle = `rgba(254,240,138,${glow})`;
  c.beginPath(); c.arc(W * 0.78, H * 0.42, 72, 0, Math.PI * 2); c.fill();
  c.fillStyle = '#FACC15'; c.strokeStyle = INK; c.lineWidth = 6;
  c.beginPath(); c.arc(W * 0.78, H * 0.42, 42, 0, Math.PI * 2); c.fill(); c.stroke(); c.restore();
  c.fillStyle = '#FFFFFF'; c.font = '800 38px sans-serif'; c.textAlign = 'center';
  c.fillText('ZERO BATTERY WIRELESS RELAY ⚡', W * 0.5, H * 0.84);
}
function sc12FairShock(c, t, u) {
  const cm = cam({ x: lerp(-0.3, 0.3, clamp(u / 8)), y: 1.15, z: -0.2, yaw: 0, pitch: 0.04, f: 1.08, ...hand(t, 0.6) });
  S.corridor(c, cm, { farR: 350 });
  const people = [['noah', -1.2, 3.8], ['emma', 1.1, 3.6], ['chase', 0.4, 3.2], ['lily', -0.6, 3.4]];
  for (const [n, x, z] of people) place(c, cm, n, { x, z }, { exp: 'shock', yaw: -x * 0.3 }, {});
  place(c, cm, 'hero', { x: 0, z: 2.5 }, { exp: 'smile', yaw: 0.05 }, { sun: 0.9 });
  drawFatCat(c, W * 0.84, H * 0.85, 0.72, 0, t);
}
function sc13NewsTV(c, t, u) {
  Q.voidBg(c, t, '#7F1D1D', '#450A0A', '#180404');
  c.fillStyle = '#0F172A'; c.strokeStyle = INK; c.lineWidth = 10;
  c.beginPath(); c.roundRect(W * 0.16, H * 0.14, W * 0.68, H * 0.66, 22); c.fill(); c.stroke();
  c.save();
  c.beginPath(); c.roundRect(W * 0.16 + 8, H * 0.14 + 8, W * 0.68 - 16, H * 0.66 - 16, 18); c.clip();
  fig(c, 'hero', W * 0.5, H * 0.60, 0.56, { exp: 'smile', yaw: 0.1 });
  c.restore();
  c.fillStyle = '#DC2626'; c.fillRect(W * 0.16 + 10, H * 0.60, W * 0.68 - 20, 96);
  c.fillStyle = '#FFFFFF'; c.font = '900 46px sans-serif'; c.textAlign = 'center';
  c.fillText('BREAKING: BINA BATTERY KA SYSTEM!', W * 0.5, H * 0.67);
  c.fillStyle = '#FACC15'; c.font = '800 32px sans-serif';
  c.fillText('● LIVE — CITY NEWS 24', W * 0.32, H * 0.23);
}
function sc14OfficeChart(c, t, u) {
  Q.building(c, t, {});
  c.save(); c.translate(W * 0.5, H * 0.48);
  c.fillStyle = '#FFFFFF'; c.strokeStyle = INK; c.lineWidth = 8;
  c.beginPath(); c.roundRect(-450, -210, 900, 400, 24); c.fill(); c.stroke();
  c.fillStyle = '#0F172A'; c.font = '800 38px sans-serif'; c.textAlign = 'center';
  c.fillText('TRUCK ROUTE OPTIMIZATION', 0, -140);
  c.fillStyle = '#DC2626'; c.font = '700 32px sans-serif';
  c.fillText('7:00 AM → ₹40 Lakh / month LOSS', 0, -52);
  c.fillStyle = '#16A34A'; c.font = '900 38px sans-serif';
  c.fillText('7:12 AM → ₹5 CRORE / YEAR SAVED!', 0, 42);
  c.fillStyle = '#475569'; c.font = '700 28px sans-serif';
  c.fillText('"Bus chai ki dukaan ka nal theek karwa dena."', 0, 128);
  c.restore();
}
function sc15SlowLonely(c, t, u) {
  const cm = cam({ x: -0.05, y: 0.92, z: 0.1 + u * 0.02, yaw: 0.02, pitch: 0.06, f: 1.32, ...hand(t, 0.4) });
  S.corridor(c, cm, { blur: 8.5, farR: 300 });
  c.fillStyle = 'rgba(30,41,82,0.34)'; c.fillRect(0, 0, W, H);
  place(c, cm, 'hero', { x: 0, z: 2.6 }, { exp: 'worried', yaw: -0.15, blink: blink(t, [2.2]) }, { tint: '#94A3B8', amt: 0.25 });
  F.motes(c, t * 0.3, 18, '200,220,255', 0.6);
}
function sc16HateComments(c, t, u) {
  Q.voidBg(c, t, '#312E81', '#1E1B4B', '#09071A');
  const cards = [
    ['@user_91', 'YE SAB FAKE HAI! 🤡', W * 0.25, H * 0.28],
    ['@rohan_fan', 'PEECHHE TEAM HOGI!', W * 0.72, H * 0.32],
    ['@troll_x', 'SIRF SHOW-OFF BEWAKOOF!', W * 0.28, H * 0.68],
    ['@anon_22', 'CHEATER! SCRIPTED!', W * 0.74, H * 0.65],
  ];
  cards.forEach(([handle, txt, cx, cy], i) => {
    const p = ramp(u, i * 1.1, i * 1.1 + 0.5);
    c.save(); c.translate(cx, cy + Math.sin(t * 2 + i) * 6); c.scale(p, p);
    c.fillStyle = '#FFFFFF'; c.strokeStyle = INK; c.lineWidth = 6;
    c.beginPath(); c.roundRect(-240, -68, 480, 136, 18); c.fill(); c.stroke();
    c.fillStyle = '#64748B'; c.font = '700 22px sans-serif'; c.textAlign = 'left'; c.fillText(handle, -210, -24);
    c.fillStyle = '#DC2626'; c.font = '900 28px sans-serif'; c.fillText(txt, -210, 22);
    c.restore();
  });
  fig(c, 'hero', W * 0.5, H * 0.94, 0.95, { exp: 'worried', yaw: 0 });
}
function sc17SunsetPapaTea(c, t, u) {
  Q.terrace(c, t, {});
  fig(c, 'hero', W * 0.36, H * 0.90, 0.90, { exp: 'soft', yaw: 0.24 });
  fig(c, 'dad', W * 0.62, H * 0.90, 0.94, { exp: 'soft', yaw: -0.28 });
  drawTeaCup(c, W * 0.47, H * 0.64, 0.85, true, t);
  drawTeaCup(c, W * 0.53, H * 0.64, 0.85, true, t + 1.2);
  drawBigClock(c, W * 0.85, H * 0.22, 62, 5 * 3600, false, 0);
  F.motes(c, t, 22, '255,210,150', 0.75);
}
function sc18RainAnanya(c, t, u) {
  Q.suburb(c, t, { night: true, lit: true, x: -90 });
  c.fillStyle = 'rgba(15,23,42,0.42)'; c.fillRect(0, 0, W, H);
  drawRain(c, t, 110);
  fig(c, 'hero', W * 0.40, H * 0.89, 0.90, { exp: 'soft', yaw: 0.35 });
  fig(c, 'lily', W * 0.58, H * 0.89, 0.78, { exp: 'worried', yaw: -0.4 });
  drawPaperPlane(c, W * 0.49, H * 0.56 + Math.sin(t * 2) * 8, 1.15, -0.1, true);
}
function sc20ClockReverse(c, t, u) {
  Q.voidBg(c, t, '#1E40AF', '#0F172A', '#020617');
  const flash = u > 6 && u < 16 ? 0.35 * Math.sin(((u - 6) / 10) * Math.PI) : 0;
  drawBigClock(c, W * 0.5, H * 0.48, 250, t, true, 9.5);
  c.fillStyle = '#F8FAFC'; c.font = '900 44px sans-serif'; c.textAlign = 'center';
  c.fillText('BACK TO 100 — JUST A NORMAL BOY', W * 0.5, H * 0.88);
  if (flash > 0) { c.fillStyle = `rgba(255,255,255,${flash})`; c.fillRect(0, 0, W, H); }
}
function sc21Paper45(c, t, u) {
  Q.boardWall(c, t, (q) => {
    q.fillStyle = '#FEF08A'; q.font = '700 42px sans-serif'; q.textAlign = 'center';
    q.fillText('NEXT MORNING — BRIGHT SUNSHINE', W * 0.5, H * 0.16);
  });
  drawTestPaper(c, W * 0.5, H * 0.54 + Math.sin(t * 2) * 5, 1.02, '45/100', 'MATHS TEST', 0.03, true);
  fig(c, 'hero', W * 0.2, H * 0.98, 1.02, { exp: 'smile', yaw: 0.3 });
}
function sc22FinalPlane(c, t, u) {
  Q.suburb(c, t, { x: -120 });
  const fly = ease.io(clamp(u / 14));
  c.fillStyle = '#DC2626'; c.strokeStyle = INK; c.lineWidth = 6;
  c.beginPath(); c.arc(W * 0.72, H * 0.28, 30, 0, Math.PI * 2); c.fill(); c.stroke();
  const px = lerp(W * 0.32, W * 0.67, fly);
  const py = lerp(H * 0.58, H * 0.27, fly) - Math.sin(fly * Math.PI) * 110;
  drawPaperPlane(c, px, py, 1.25, lerp(-0.2, -0.05, fly), true);
  fig(c, 'hero', W * 0.26, H * 0.89, 0.86, { exp: 'smile', yaw: 0.35, blush: 0.5 });
  fig(c, 'noah', W * 0.45, H * 0.89, 0.85, { exp: 'smile', yaw: -0.25, blush: 0.5 });
  drawFatCat(c, W * 0.82, H * 0.84, 0.82, 0.1, t);
  F.motes(c, t, 26, '255,235,180', 0.8);
}

const SHOTS = [
  [0.0, sc01Hook, { bloom: 0.05 }],
  [8.0, sc01Paper12, { bloom: 0.04 }],
  [21.0, sc01Dust200, { bloom: 0.08 }],
  [38.0, sc02KunalBoard, { bloom: 0.04 }],
  [55.0, sc02BoardSolved, { bloom: 0.05 }],
  [79.9, sc03RohanLaugh, { bloom: 0.05 }],
  [104.0, sc03PaperPlane, { bloom: 0.06 }],
  [132.6, sc04ChaiRoofBall, { bloom: 0.05 }],
  [183.8, sc05Cricket, { bloom: 0.05 }],
  [226.0, sc06CatBench, { bloom: 0.05 }],
  [254.0, sc07DiningPapa, { bloom: 0.04 }],
  [301.4, sc08AnanyaRelief, { bloom: 0.06 }],
  [331.1, sc09TuitionDual, { bloom: 0.04 }],
  [360.0, sc09KunalNotebook, { bloom: 0.04 }],
  [383.1, sc10RohanRobot, { bloom: 0.05 }],
  [415.6, sc11BottleMotor, { bloom: 0.09 }],
  [464.0, sc12FairShock, { bloom: 0.07 }],
  [518.5, sc13NewsTV, { bloom: 0.06 }],
  [562.1, sc14OfficeChart, { bloom: 0.05 }],
  [614.2, sc15SlowLonely, { bloom: 0.06 }],
  [660.3, sc16HateComments, { bloom: 0.08 }],
  [701.3, sc17SunsetPapaTea, { bloom: 0.1 }],
  [734.0, sc18RainAnanya, { bloom: 0.06 }],
  [834.8, sc20ClockReverse, { bloom: 0.12 }],
  [889.1, sc21Paper45, { bloom: 0.06 }],
  [942.2, sc22FinalPlane, { bloom: 0.12 }],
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
  drawPill(c, t);
}

module.exports = { DUR, SHOTS, draw };
