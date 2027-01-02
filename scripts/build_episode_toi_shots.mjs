/**
 * Converts ANY Gemini Web shots.json (250-350 exact 2.5-5.0s shots)
 * into a TRUE ZERO-LOOP, GROUNDED, 1920x1080 30fps engine_toi_usa story.js!
 *
 * Usage:
 *   node scripts/build_episode_toi_shots.mjs --shots <shots.json> --out <story.js> --dur <seconds> [--custom-sets <custom_sets.js>]
 */
import fs from "node:fs";
import path from "node:path";

const arg = (flag, fallback) => {
  const i = process.argv.indexOf(flag);
  return i >= 0 && process.argv[i + 1] ? process.argv[i + 1] : fallback;
};

const shotsPath = path.resolve(arg("--shots", ""));
const outPath = path.resolve(arg("--out", ""));
const customSetsArg = arg("--custom-sets", "");
const autoCustomSets = path.join(path.dirname(shotsPath), "custom_sets.js");
const customSetsSrc = customSetsArg ? path.resolve(customSetsArg) : (fs.existsSync(autoCustomSets) ? autoCustomSets : "");
const hasCustomSets = Boolean(customSetsSrc && fs.existsSync(customSetsSrc));
const customSetsRel = hasCustomSets ? "./custom_sets.js" : "";
if (hasCustomSets) {
  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  let csSrc = fs.readFileSync(customSetsSrc, "utf8").replace(/^\uFEFF/, "");
  // Support both ESM (`export const CUSTOM_SETS`) and CommonJS (`module.exports`)
  if (/\bexport\s+const\s+CUSTOM_/.test(csSrc)) {
    csSrc = csSrc.replace(/\bexport\s+const\s+/g, "const ");
    csSrc += `\nmodule.exports = { CUSTOM_SETS: typeof CUSTOM_SETS !== 'undefined' ? CUSTOM_SETS : {}, CUSTOM_PROPS: typeof CUSTOM_PROPS !== 'undefined' ? CUSTOM_PROPS : {} };\n`;
  }
  fs.writeFileSync(path.join(path.dirname(outPath), "custom_sets.js"), csSrc, "utf8");
}
const raw = JSON.parse(fs.readFileSync(shotsPath, "utf8").replace(/^\uFEFF/, ""));
if (!Array.isArray(raw) || raw.length === 0) throw new Error("shots.json must be a non-empty JSON array");

const shots = raw
  .filter((s) => Number.isFinite(Number(s.start)) && Number.isFinite(Number(s.end)) && Number(s.end) > Number(s.start))
  .sort((a, b) => Number(a.start) - Number(b.start))
  .map((s) => ({
    start: Number(s.start),
    end: Number(s.end),
    set: String(s.set || "corridor"),
    shot: String(s.shot || "wide"),
    cam_move: String(s.cam_move || "dolly_in").toLowerCase(),
    light_dir: String(s.light_dir || "left").toLowerCase(),
    sfx: String(s.sfx || "").slice(0, 40),
    chars: Array.isArray(s.chars)
      ? s.chars.slice(0, 6).map((c) => ({
          name: String(c.name || "hero").toLowerCase(),
          x: Number.isFinite(Number(c.x)) ? Math.max(0.14, Math.min(0.86, Number(c.x))) : 0.5,
          exp: String(c.exp || "neutral").toLowerCase(),
          action: String(c.action || "idle").toLowerCase(),
        }))
      : [{ name: "hero", x: 0.5, exp: "neutral", action: "idle" }],
    table: Boolean(s.table),
    prop: String(s.prop || ""),
    prop_text: String(s.prop_text || "").slice(0, 40),
    hud_value: String(s.hud_value || "").slice(0, 28),
    timer: String(s.timer || "").slice(0, 10),
    mood: String(s.mood || "day").toLowerCase(),
  }));

const dur = Number(arg("--dur", String(shots[shots.length - 1].end)));

const code = `// AUTO-GENERATED from shots.json (${shots.length} exact shots, 0 loops!)
// Engine: FARAZ + toi-style-usa GROUNDED 1920x1080 30fps
const E = '../../engine/';
const { W, H, Camera, clamp, lerp, ease, noise, hash } = require(E + 'core');
const C = require(E + 'character'), S = require(E + 'sets'), F = require(E + 'fx');
const Q = require('../../library/usa.js');
const { place, blink, walkFront, walkSide } = C;
const { fig } = Q;

const INK = '#210063';
const DUR = ${dur.toFixed(3)};
const hand = (t, k = 1) => ({ sx: noise(t * 0.9, 1) * 3.4 * k, sy: noise(t * 0.8, 2) * 2.4 * k, roll: noise(t * 0.5, 3) * 0.0022 * k });
const cam = o => new Camera(o);

const RAW_SHOTS = ${JSON.stringify(shots)};

// Optional episode-specific custom_sets.js loader (safe try/catch fallback)
let CUSTOM_SETS = {};
let CUSTOM_PROPS = {};
${hasCustomSets ? `try {
  const _cs = require('${customSetsRel}');
  if (_cs && _cs.CUSTOM_SETS) CUSTOM_SETS = _cs.CUSTOM_SETS;
  if (_cs && _cs.CUSTOM_PROPS) CUSTOM_PROPS = _cs.CUSTOM_PROPS;
} catch (err) {
  console.warn('[custom_sets.js] skipped due to load error:', err && err.message);
}` : ""}

function easeInOutCubic(x) {
  const k = clamp(x, 0, 1);
  return k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
}

function applyCameraMove(c, s, t, u) {
  const p = easeInOutCubic(u / Math.max(0.5, s.end - s.start));
  let sc = 1.0, dx = 0, dy = 0, rot = 0;
  switch (s.cam_move) {
    case 'dolly_in': sc = lerp(1.0, 1.12, p); break;
    case 'dolly_out': sc = lerp(1.12, 1.0, p); break;
    case 'pan_left': sc = 1.08; dx = lerp(42, -42, p); break;
    case 'pan_right': sc = 1.08; dx = lerp(-42, 42, p); break;
    case 'track_char': sc = 1.06; dx = lerp(-32, 32, p); dy = Math.sin(t * 5.2) * 3; break;
    case 'ots_left': sc = 1.14; dx = -38; dy = lerp(8, -6, p); break;
    case 'ots_right': sc = 1.14; dx = 38; dy = lerp(8, -6, p); break;
    case 'tilt_up': sc = 1.08; dy = lerp(34, -34, p); break;
    case 'tilt_down': sc = 1.08; dy = lerp(-34, 34, p); break;
    case 'crane_down': sc = lerp(1.12, 1.02, p); dy = lerp(-44, 10, p); break;
    case 'dutch_shock': sc = lerp(1.06, 1.16, p); rot = lerp(-0.045, 0.035, p); break;
    case 'handheld_shake': sc = 1.07; dx = noise(t * 14, 1) * 9; dy = noise(t * 13, 2) * 7; rot = noise(t * 9, 3) * 0.008; break;
    case 'whip_pan': sc = 1.09; dx = u < 0.25 ? lerp(120, 0, u / 0.25) : 0; break;
    case 'rack_focus': sc = lerp(1.04, 1.1, p); break;
    default: sc = lerp(1.0, 1.06, p); break;
  }
  c.translate(W * 0.5 + dx, H * 0.5 + dy);
  if (rot) c.rotate(rot);
  c.scale(sc, sc);
  c.translate(-W * 0.5, -H * 0.5);
}

function actionAnim(action, t, ci) {
  switch (action) {
    case 'walk': return walkFront(t * 2.1 + ci);
    case 'run': return walkFront(t * 4.0 + ci);
    case 'sit': case 'sit_down': return { bob: 14 + Math.sin(t * 1.4 + ci) * 2 };
    case 'stand_up': return { bob: Math.max(0, 18 - (t % 2) * 18) };
    case 'sleep': return { bob: 28 + Math.sin(t * 1.1) * 2, blink: 1 };
    case 'wake_up': return { bob: 10, blink: blink(t, [0.4, 1.8]) };
    case 'flinch': return { bob: Math.sin(t * 18) * 6, yaw: Math.sin(t * 15) * 0.12 };
    case 'talk': case 'hand_gesture': return { bob: Math.sin(t * 4.5 + ci) * 4, yaw: Math.sin(t * 2.2 + ci) * 0.08 };
    case 'lean_in': return { bob: -4 + Math.sin(t * 2) * 2 };
    case 'turn_head': return { yaw: Math.sin(t * 1.6 + ci) * 0.45 };
    case 'pickup_prop': case 'put_prop': return { bob: 12 + Math.sin(t * 3) * 8 };
    default: return { bob: Math.sin(t * 1.8 + ci) * 2 };
  }
}

function castName(n) {
  switch (n) {
    case 'noah': case 'kunal': case 'friend': return 'noah';
    case 'ethan': case 'bystander': return 'ethan';
    case 'chase': case 'rohan': case 'classmate': return 'chase';
    case 'teacher': case 'sir': case 'grown_up': return 'teacher';
    case 'dad': case 'papa': return 'dad';
    case 'mom': case 'maa': return 'mom';
    case 'emma': return 'emma';
    case 'lily': case 'sister': return 'lily';
    default: return 'hero';
  }
}

function expMap(e) {
  switch (e) {
    case 'shock': case 'wow': return 'shock';
    case 'smile': case 'happy': return 'smile';
    case 'smirk': return 'smirk';
    case 'sly': return 'sly';
    case 'worried': case 'sad': case 'scared': return 'worried';
    case 'soft': return 'soft';
    default: return 'neutral';
  }
}

function contactShadow(c, x, y, rx, ry = 14, a = 0.48) {
  c.save();
  const g = c.createRadialGradient(x, y, 2, x, y, rx);
  g.addColorStop(0, \`rgba(18,8,45,\${a})\`); g.addColorStop(0.6, \`rgba(18,8,45,\${a * 0.45})\`); g.addColorStop(1, 'rgba(18,8,45,0)');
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

function drawCup(c, x, y, s, t) {
  contactShadow(c, x, y + 26 * s, 32 * s, 9 * s, 0.52);
  c.save(); c.translate(x, y); c.scale(s, s);
  c.strokeStyle = INK; c.lineWidth = 4.5; c.lineJoin = 'round';
  const g = c.createLinearGradient(-28, 0, 28, 0);
  g.addColorStop(0, '#E7D5C0'); g.addColorStop(0.45, '#FFF8EE'); g.addColorStop(1, '#C4A88E');
  c.fillStyle = g; c.beginPath(); c.moveTo(-26, -40); c.lineTo(26, -40); c.lineTo(19, 24); c.lineTo(-19, 24); c.closePath(); c.fill(); c.stroke();
  c.fillStyle = '#92400E'; c.beginPath(); c.ellipse(0, -38, 24, 6.5, 0, 0, Math.PI * 2); c.fill(); c.stroke();
  c.fillStyle = '#D97706'; c.fillRect(-21, -12, 42, 13);
  c.strokeStyle = 'rgba(255,248,230,0.68)'; c.lineWidth = 4; c.lineCap = 'round';
  for (const sx of [-9, 8]) { c.beginPath(); c.moveTo(sx, -50); c.bezierCurveTo(sx - 10, -76, sx + 10 + Math.sin(t * 3 + sx) * 5, -98, sx, -122); c.stroke(); }
  c.restore();
}

function drawThali(c, x, y, s) {
  contactShadow(c, x, y + 8 * s, 68 * s, 14 * s, 0.5);
  c.save(); c.translate(x, y); c.scale(s, s);
  c.fillStyle = '#CBD5E1'; c.strokeStyle = INK; c.lineWidth = 4.5;
  c.beginPath(); c.ellipse(0, 0, 62, 18, 0, 0, Math.PI * 2); c.fill(); c.stroke();
  c.fillStyle = '#F59E0B'; c.beginPath(); c.ellipse(-20, -4, 18, 9, 0, 0, Math.PI * 2); c.fill(); c.stroke();
  c.fillStyle = '#D97706'; c.beginPath(); c.ellipse(22, -2, 22, 10, 0.1, 0, Math.PI * 2); c.fill(); c.stroke();
  c.restore();
}

function drawTestPaper(c, x, y, s, txt) {
  c.save(); c.translate(x, y); c.rotate(-0.04); c.scale(s, s);
  c.fillStyle = 'rgba(18,8,45,0.22)'; c.beginPath(); c.roundRect(-165, -205, 340, 420, 12); c.fill();
  c.fillStyle = '#FFFEF7'; c.strokeStyle = INK; c.lineWidth = 6;
  c.beginPath(); c.roundRect(-170, -210, 340, 420, 12); c.fill(); c.stroke();
  c.strokeStyle = '#93C5FD'; c.lineWidth = 3;
  for (let i = -140; i <= 160; i += 40) { c.beginPath(); c.moveTo(-150, i); c.lineTo(150, i); c.stroke(); }
  const fs = Math.min(42, Math.max(22, Math.floor(380 / Math.max(6, (txt || 'EXAM').length))));
  c.fillStyle = '#DC2626'; c.font = \`900 \${fs}px sans-serif\`; c.textAlign = 'center'; c.textBaseline = 'middle';
  c.fillText(txt || 'EXAM', 0, -20);
  c.restore();
}

function drawPhoneCard(c, x, y, s, title, sub, col = '#2563EB') {
  c.save(); c.translate(x, y); c.scale(s, s);
  c.fillStyle = 'rgba(18,8,45,0.26)'; c.beginPath(); c.roundRect(-244, -104, 500, 220, 28); c.fill();
  c.fillStyle = '#0F172A'; c.strokeStyle = INK; c.lineWidth = 7;
  c.beginPath(); c.roundRect(-250, -110, 500, 220, 28); c.fill(); c.stroke();
  c.fillStyle = col; c.beginPath(); c.roundRect(-228, -88, 456, 52, 16); c.fill();
  c.fillStyle = '#FFFFFF'; c.font = '800 24px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
  c.fillText(title || 'UPDATE', 0, -62);
  c.font = '900 34px sans-serif'; c.fillText(sub || '', 0, 28);
  c.restore();
}

function drawClock(c, x, y, r, t) {
  c.save(); c.translate(x, y);
  c.fillStyle = '#FFFDF5'; c.strokeStyle = INK; c.lineWidth = 8;
  c.beginPath(); c.arc(0, 0, r, 0, Math.PI * 2); c.fill(); c.stroke();
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2 - Math.PI / 2;
    c.strokeStyle = INK; c.lineWidth = i % 3 === 0 ? 6 : 3;
    c.beginPath(); c.moveTo(Math.cos(a) * r * 0.78, Math.sin(a) * r * 0.78); c.lineTo(Math.cos(a) * r * 0.9, Math.sin(a) * r * 0.9); c.stroke();
  }
  const ma = t * 1.1 - Math.PI / 2, ha = t * 0.15 - Math.PI / 2 + 1.2;
  c.strokeStyle = INK; c.lineWidth = 8; c.lineCap = 'round';
  c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.cos(ha) * r * 0.48, Math.sin(ha) * r * 0.48); c.stroke();
  c.strokeStyle = '#DC2626'; c.lineWidth = 5;
  c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.cos(ma) * r * 0.72, Math.sin(ma) * r * 0.72); c.stroke();
  c.restore();
}

function drawRain(c, t, n = 120) {
  c.save(); c.strokeStyle = 'rgba(195,225,255,0.55)'; c.lineWidth = 3; c.lineCap = 'round';
  for (let i = 0; i < n; i++) {
    const x = (hash(i * 3) * (W + 300) - t * 280 + 4000) % (W + 200) - 100;
    const y = (hash(i * 7 + 11) * (H + 200) + t * 1200) % (H + 160) - 80;
    c.beginPath(); c.moveTo(x, y); c.lineTo(x - 18, y + 52); c.stroke();
  }
  c.restore();
}

function drawHUD(c, s, t) {
  if (s.hud_value) {
    const since = Math.max(0, t - s.start);
    const sc = since < 0.08 ? 1.12 : since < 0.16 ? 1.04 : 1.0;
    c.save(); c.translate(48, 42); c.scale(sc, sc);
    c.font = '800 32px sans-serif'; c.textAlign = 'left'; c.textBaseline = 'middle';
    const pw = Math.max(210, Math.ceil(c.measureText(s.hud_value).width) + 88);
    c.fillStyle = 'rgba(20,12,50,0.24)'; c.beginPath(); c.roundRect(0, 6, pw, 66, 33); c.fill();
    c.fillStyle = '#FFFFFF'; c.beginPath(); c.roundRect(0, 0, pw, 66, 33); c.fill();
    c.strokeStyle = INK; c.lineWidth = 3.5; c.stroke();
    c.fillStyle = s.mood === 'tension' ? '#DC2626' : s.mood === 'night' || s.mood === 'rain' ? '#7C3AED' : '#2563EB';
    c.beginPath(); c.arc(34, 33, 13, 0, Math.PI * 2); c.fill();
    c.fillStyle = '#1B1464'; c.fillText(s.hud_value, 62, 34);
    c.restore();
  }
  if (s.timer) {
    const pulse = Math.sin(t * 12) > 0 ? 1.08 : 0.98;
    c.save(); c.translate(W - 220, 42); c.scale(pulse, pulse);
    c.fillStyle = '#DC2626'; c.strokeStyle = INK; c.lineWidth = 3.5;
    c.beginPath(); c.roundRect(0, 0, 172, 66, 33); c.fill(); c.stroke();
    c.fillStyle = '#FFFFFF'; c.font = '900 32px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillText(s.timer, 86, 34);
    c.restore();
  }
}

function renderCustomSetObj(c, spec, s, t, u) {
  const isClose = s.shot === 'closeup_face' || s.shot === 'reaction';
  const horizonY = isClose ? H * 0.62 : H * 0.68;
  const wallTop = spec.wallTop || '#1F2937';
  const wallBot = spec.wallBottom || '#374151';
  const floorCol = spec.floor || '#4B3621';
  const accent = spec.accent || '#3B82F6';
  const pLight = spec.practicalLight || '#FFE599';
  const amb = spec.ambientTint || 'rgba(200,220,255,0.12)';
  const elems = Array.isArray(spec.elements) ? spec.elements : [];
  const secMot = Array.isArray(spec.secondaryMotion) ? spec.secondaryMotion : [];

  // 1) Wall gradient + ceiling molding
  const wg = c.createLinearGradient(0, 0, 0, horizonY);
  wg.addColorStop(0, wallTop); wg.addColorStop(1, wallBot);
  c.fillStyle = wg; c.fillRect(0, 0, W, horizonY);
  c.fillStyle = 'rgba(0,0,0,0.22)'; c.fillRect(0, 0, W, 38);
  c.fillStyle = 'rgba(0,0,0,0.18)'; c.fillRect(0, horizonY - 22, W, 22);

  // 2) Floor gradient + perspective lines
  const fg = c.createLinearGradient(0, horizonY, 0, H);
  fg.addColorStop(0, floorCol); fg.addColorStop(1, '#1A1412');
  c.fillStyle = fg; c.fillRect(0, horizonY, W, H - horizonY);
  c.strokeStyle = 'rgba(0,0,0,0.24)'; c.lineWidth = 3;
  for (let i = -4; i <= 4; i++) {
    c.beginPath(); c.moveTo(W * 0.5 + i * 160, horizonY); c.lineTo(W * 0.5 + i * 440, H); c.stroke();
  }

  // 3) Side perspective walls / framing pillars
  c.fillStyle = 'rgba(0,0,0,0.16)';
  c.beginPath(); c.moveTo(0, 0); c.lineTo(W * 0.12, 60); c.lineTo(W * 0.12, horizonY - 12); c.lineTo(0, horizonY + 80); c.closePath(); c.fill();
  c.beginPath(); c.moveTo(W, 0); c.lineTo(W * 0.88, 60); c.lineTo(W * 0.88, horizonY - 12); c.lineTo(W, horizonY + 80); c.closePath(); c.fill();

  // 4) Procedural architectural elements driven by Gemini's elements array
  elems.slice(0, 5).forEach((el, ei) => {
    const key = String(el || '').toLowerCase();
    const xSlot = W * (0.20 + (ei % 4) * 0.19);
    c.save(); c.strokeStyle = INK; c.lineWidth = 4.5;
    if (key.includes('window') || key.includes('door')) {
      c.fillStyle = s.mood === 'night' || s.mood === 'rain' ? '#1E293B' : '#BFDBFE';
      c.beginPath(); c.roundRect(xSlot - 85, 150, 170, key.includes('door') ? horizonY - 170 : 280, 10); c.fill(); c.stroke();
      c.strokeStyle = 'rgba(255,255,255,0.45)'; c.lineWidth = 3;
      c.beginPath(); c.moveTo(xSlot, 150); c.lineTo(xSlot, key.includes('door') ? horizonY - 20 : 430); c.stroke();
    } else if (key.includes('shelf') || key.includes('bookshel') || key.includes('cabinet') || key.includes('rack')) {
      c.fillStyle = '#3E2723'; c.beginPath(); c.roundRect(xSlot - 95, 180, 190, 340, 8); c.fill(); c.stroke();
      for (let r = 0; r < 4; r++) {
        const ry = 235 + r * 72;
        c.fillStyle = accent; c.fillRect(xSlot - 82, ry - 26, 26, 26);
        c.fillStyle = '#E5E7EB'; c.fillRect(xSlot - 48, ry - 34, 22, 34);
        c.fillStyle = pLight; c.fillRect(xSlot - 16, ry - 22, 42, 22);
        c.fillStyle = '#5D4037'; c.fillRect(xSlot - 92, ry, 184, 12); c.strokeRect(xSlot - 92, ry, 184, 12);
      }
    } else if (key.includes('board') || key.includes('menu') || key.includes('map') || key.includes('screen') || key.includes('framed')) {
      c.fillStyle = key.includes('chalk') || key.includes('menu') ? '#1F2D27' : '#0F172A';
      c.beginPath(); c.roundRect(xSlot - 125, 165, 250, 165, 10); c.fill(); c.stroke();
      c.strokeStyle = accent; c.lineWidth = 4; c.strokeRect(xSlot - 110, 180, 220, 135);
      c.fillStyle = pLight; c.font = '800 22px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
      c.fillText(String(spec.label || s.set).toUpperCase().slice(0, 18), xSlot, 248);
    } else if (key.includes('lamp') || key.includes('bulb') || key.includes('light')) {
      c.strokeStyle = INK; c.lineWidth = 4; c.beginPath(); c.moveTo(xSlot, 0); c.lineTo(xSlot, 120); c.stroke();
      c.fillStyle = pLight; c.beginPath(); c.arc(xSlot, 132, 22, 0, Math.PI * 2); c.fill(); c.stroke();
    } else if (key.includes('clock')) {
      drawClock(c, xSlot, 200, 48, t);
    }
    c.restore();
  });

  // 5) Subtle room nameplate (diegetic wall sign, top-center)
  if (spec.label && !isClose) {
    c.save();
    c.fillStyle = accent; c.strokeStyle = INK; c.lineWidth = 4;
    c.beginPath(); c.roundRect(W * 0.5 - 170, 56, 340, 46, 12); c.fill(); c.stroke();
    c.fillStyle = '#FFFFFF'; c.font = '800 22px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillText(String(spec.label).toUpperCase().slice(0, 24), W * 0.5, 79);
    c.restore();
  }

  // 6) Volumetric practical light cone + ambient wash
  const cone = c.createRadialGradient(W * 0.5, 110, 30, W * 0.5, horizonY * 0.9, 680);
  cone.addColorStop(0, pLight + (pLight.startsWith('#') && pLight.length === 7 ? '55' : ''));
  cone.addColorStop(1, 'rgba(0,0,0,0)');
  c.fillStyle = cone; c.fillRect(0, 0, W, H);
  c.fillStyle = amb; c.globalAlpha = 0.09; c.fillRect(0, 0, W, H); c.globalAlpha = 1;

  // 7) Live secondary motion (dust motes, ceiling fan, steam, passing lights)
  if (secMot.some(m => String(m).includes('dust') || String(m).includes('light'))) {
    c.save(); c.fillStyle = 'rgba(255,248,220,0.45)';
    for (let i = 0; i < 22; i++) {
      const mx = (hash(i * 13) * W + t * (12 + (i % 5) * 3)) % W;
      const my = (hash(i * 19) * horizonY + Math.sin(t * 1.4 + i) * 18 + horizonY) % horizonY;
      c.beginPath(); c.arc(mx, my, 2.5 + (i % 3), 0, Math.PI * 2); c.fill();
    }
    c.restore();
  }
  if (secMot.some(m => String(m).includes('fan'))) {
    c.save(); c.translate(W * 0.5, 34); c.scale(1, 0.25); c.rotate(t * 6.5);
    c.fillStyle = '#334155'; c.strokeStyle = INK; c.lineWidth = 4;
    for (let b = 0; b < 3; b++) { c.rotate((Math.PI * 2) / 3); c.fillRect(0, -14, 155, 28); }
    c.restore();
  }
  if (secMot.some(m => String(m).includes('steam'))) {
    c.save(); c.strokeStyle = 'rgba(255,250,240,0.34)'; c.lineWidth = 5; c.lineCap = 'round';
    for (let sIdx = 0; sIdx < 3; sIdx++) {
      const sx = W * (0.3 + sIdx * 0.2);
      c.beginPath(); c.moveTo(sx, horizonY - 40);
      c.bezierCurveTo(sx - 18, horizonY - 110, sx + 18 + Math.sin(t * 2 + sIdx) * 12, horizonY - 180, sx, horizonY - 240);
      c.stroke();
    }
    c.restore();
  }

  // 8) Characters with directional contact shadows + extended living actions
  const shadowOff = s.light_dir === 'right' ? -18 : s.light_dir === 'left' ? 18 : 0;
  s.chars.slice(0, isClose ? 1 : 4).forEach((ch, ci) => {
    const px = isClose ? W * 0.5 : W * ch.x;
    const py = isClose ? H * 0.94 : H * 0.90;
    contactShadow(c, px + shadowOff, py, isClose ? 118 : 92, 16, 0.54);
    const anim = actionAnim(ch.action, t, ci);
    fig(c, castName(ch.name), px, py, isClose ? 1.24 : 0.92, { ...anim, exp: expMap(ch.exp), yaw: (0.5 - ch.x) * 0.55 });
  });
}

function drawSet(c, s, t, u, idx) {
  const isClose = s.shot === 'closeup_face' || s.shot === 'reaction';
  const blur = isClose ? 6.5 : 0;
  const k = clamp(u / Math.max(0.5, s.end - s.start));
  const dir = idx % 2 === 0 ? 1 : -1;

  // Render episode-specific custom_sets.js location (function OR declarative object!)
  const csEntry = CUSTOM_SETS && CUSTOM_SETS[s.set];
  if (csEntry) {
    try {
      if (typeof csEntry === 'function') {
        csEntry(c, s, t, u, { W, H, INK, contactShadow, drawWoodenTable, fig, castName, expMap, actionAnim });
        return;
      } else if (typeof csEntry === 'object') {
        renderCustomSetObj(c, csEntry, s, t, u);
        return;
      }
    } catch (err) {
      console.warn('[CUSTOM_SETS] error on', s.set, err && err.message);
    }
  }

  if (s.shot === 'diagram' || s.set === 'void_diagram') {
    Q.voidBg(c, t, '#1E3A8A', '#1E1B4B', '#09071A');
    Q.ring(c, W * 0.5, H * 0.48, 170 + Math.sin(t * 2) * 18, '#38BDF8', 4);
    Q.ring(c, W * 0.5, H * 0.48, 285 + Math.cos(t * 1.6) * 24, '#A78BFA', 3);
    if (s.shot !== 'prop_insert') {
      c.fillStyle = '#FFFFFF'; c.font = '900 54px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
      c.fillText(s.prop_text || s.hud_value || 'ANALYSIS', W * 0.5, H * 0.48);
    }
    return;
  }

  switch (s.set) {
    case 'corridor': {
      const cm = cam({ x: lerp(-0.18 * dir, 0.14 * dir, k), y: isClose ? 1.08 : 0.78, z: isClose ? 0.42 : 0.14, yaw: 0.04 * dir, pitch: isClose ? 0.02 : 0.08, f: isClose ? 1.38 : 1.12, ...hand(t) });
      S.corridor(c, cm, { blur, farR: 340 });
      s.chars.slice(0, isClose ? 1 : 4).forEach((ch, ci) => {
        const nm = castName(ch.name);
        const wx = isClose ? 0 : (ch.x - 0.5) * 2.8;
        place(c, cm, nm, { x: wx, z: isClose ? 2.75 : 3.0 + (ci % 2) * 0.35 }, { exp: expMap(ch.exp), ...(ch.action === 'walk' || ch.action === 'run' ? walkFront(t * 2.1 + ci) : {}), blink: blink(t, [1.2 + ci]) }, { sun: 0.85, shade: 0.14 });
      });
      return;
    }
    case 'classroom': {
      const cm = cam({ x: lerp(-0.22 * dir, 0.18 * dir, k), y: 1.3, z: isClose ? 0.15 : -0.22, yaw: 0.05 * dir, pitch: -0.02, f: isClose ? 1.4 : 1.18, ...hand(t, 0.5) });
      Q.classroom(c, cm, t, { blur });
      Q.seats(c, cm, t, {});
      s.chars.slice(0, isClose ? 1 : 4).forEach((ch, ci) => {
        const nm = castName(ch.name);
        place(c, cm, nm, { x: isClose ? 0 : (ch.x - 0.5) * 2.4, z: isClose ? 2.55 : nm === 'teacher' ? 5.0 : 2.5 + ci * 0.25 }, { exp: expMap(ch.exp), bob: ch.action === 'sit' ? 10 : 0, yaw: (0.5 - ch.x) * 0.6 }, { sun: 0.68 });
      });
      return;
    }
    case 'board': {
      Q.boardWall(c, t, (q) => {
        q.fillStyle = '#FFFFFF'; q.font = '800 56px sans-serif'; q.textAlign = 'center'; q.textBaseline = 'middle';
        q.fillText(s.prop_text || s.hud_value || 'IQ × 2', W * 0.5, H * 0.40);
      });
      if (!isClose) s.chars.slice(0, 2).forEach((ch) => fig(c, castName(ch.name), W * ch.x, H * 0.96, 0.98, { exp: expMap(ch.exp), yaw: (0.5 - ch.x) * 0.6 }));
      return;
    }
    case 'bedroom': {
      c.fillStyle = s.mood === 'day' ? '#2A3A6A' : '#161F42'; c.fillRect(0, 0, W, H);
      c.save(); c.translate(W * 0.5, H * 0.52); c.scale(isClose ? 1.32 : 1.14, isClose ? 1.32 : 1.14); Q.bed(c, t, { who: 'hero' }); c.restore();
      return;
    }
    case 'kitchen':
    case 'night_kitchen': {
      const night = s.set === 'night_kitchen' || s.mood === 'night';
      const cm = cam({ x: lerp(-0.16 * dir, 0.14 * dir, k), y: 1.24, z: isClose ? 0.12 : -0.16, yaw: 0.03 * dir, pitch: 0.01, f: isClose ? 1.38 : 1.18, ...hand(t, 0.4) });
      if (night) Q.nightKitchen(c, cm, t); else Q.kitchen(c, cm, t, {});
      s.chars.slice(0, isClose ? 1 : 3).forEach((ch, ci) => {
        place(c, cm, castName(ch.name), { x: isClose ? 0 : (ch.x - 0.5) * 2.2, z: isClose ? 2.75 : 2.95 + ci * 0.12 }, { exp: expMap(ch.exp), yaw: (0.5 - ch.x) * 0.55 }, night ? { tint: '#4e6db8', amt: 0.24 } : { sun: 0.72 });
      });
      return;
    }
    case 'bus': {
      const cm = cam({ x: lerp(-0.12 * dir, 0.12 * dir, k), y: 1.18, z: isClose ? 0.15 : -0.1, yaw: 0.03 * dir, pitch: 0.02, f: isClose ? 1.38 : 1.15, ...hand(t, 0.8) });
      Q.bus(c, cm, t, {});
      s.chars.slice(0, isClose ? 1 : 3).forEach((ch, ci) => {
        place(c, cm, castName(ch.name), { x: isClose ? 0 : (ch.x - 0.5) * 2.0, z: isClose ? 2.75 : 3.0 + ci * 0.1 }, { exp: expMap(ch.exp), bob: 75 + Math.sin(t * 8 + ci) * 3 }, {});
      });
      return;
    }
    case 'terrace': {
      Q.terrace(c, t, {});
      const haze = c.createLinearGradient(0, H * 0.28, 0, H * 0.82);
      haze.addColorStop(0, 'rgba(255,150,90,0.16)'); haze.addColorStop(1, 'rgba(48,18,68,0.30)');
      c.fillStyle = haze; c.fillRect(0, 0, W, H);
      s.chars.slice(0, isClose ? 1 : 3).forEach((ch) => {
        const px = isClose ? W * 0.5 : W * ch.x;
        contactShadow(c, px, H * 0.90, 96, 17, 0.55);
        fig(c, castName(ch.name), px, H * 0.90, isClose ? 1.24 : 0.94, { exp: expMap(ch.exp), yaw: (0.5 - ch.x) * 0.5 });
      });
      return;
    }
    case 'stadium': {
      Q.stadium(c, t, { crowd: true, score: [21, 20], clock: s.timer || '0:12', post: true });
      s.chars.slice(0, isClose ? 1 : 3).forEach((ch) => {
        const px = isClose ? W * 0.5 : W * ch.x;
        contactShadow(c, px, H * 0.90, 94, 16, 0.52);
        fig(c, castName(ch.name), px, H * 0.90, isClose ? 1.24 : 0.92, { exp: expMap(ch.exp), yaw: (0.5 - ch.x) * 0.5 });
      });
      return;
    }
    default: {
      // street, highway, chai_stall, rain_street
      const night = s.mood === 'night' || s.mood === 'rain' || s.set === 'rain_street';
      Q.suburb(c, t, { night, lit: night, x: -((idx * 85 + u * (s.set === 'highway' ? 120 : 35)) % 560), hoop: s.set === 'street' });
      s.chars.slice(0, isClose ? 1 : 3).forEach((ch, ci) => {
        const px = isClose ? W * 0.5 : W * ch.x;
        contactShadow(c, px, H * 0.89, 92, 16, 0.54);
        fig(c, castName(ch.name), px, H * 0.89, isClose ? 1.22 : 0.88, { ...(ch.action === 'run' || ch.action === 'walk' ? walkSide(t * (ch.action === 'run' ? 4.2 : 2.3) + ci, 1, 205, C.BODY[castName(ch.name)] || C.BODY.hero) : {}), exp: expMap(ch.exp), yaw: (0.5 - ch.x) * 0.6 });
      });
    }
  }
}

function drawProps(c, s, t) {
  if (CUSTOM_PROPS && typeof CUSTOM_PROPS[s.prop] === 'function') {
    try {
      CUSTOM_PROPS[s.prop](c, s, t, { W, H, INK, contactShadow, drawWoodenTable });
      return;
    } catch (err) {
      console.warn('[CUSTOM_PROPS] error on', s.prop, err && err.message);
    }
  }
  if (s.table && s.shot !== 'diagram' && s.set !== 'void_diagram' && s.shot !== 'closeup_face') {
    drawWoodenTable(c, H * 0.75, W * 0.19, W * 0.81);
    if (s.prop === 'chai_cups') { drawCup(c, W * 0.42, H * 0.72, 0.88, t); drawCup(c, W * 0.58, H * 0.72, 0.88, t + 1.1); }
    if (s.prop === 'dal_roti_thali') { drawThali(c, W * 0.40, H * 0.73, 0.92); drawThali(c, W * 0.60, H * 0.73, 0.92); }
  }
  if (s.shot === 'prop_insert') {
    const cy = s.table ? H * 0.25 : H * 0.48;
    const sc = s.table ? 0.72 : 1.0;
    if (s.prop === 'test_paper') drawTestPaper(c, W * 0.5, s.table ? H * 0.34 : H * 0.52, s.table ? 0.78 : 1.05, s.prop_text);
    else if (s.prop === 'clock') drawClock(c, W * 0.5, cy, s.table ? 120 : 210, t);
    else if (s.prop === 'phone_card' || s.prop === 'rule_card') drawPhoneCard(c, W * 0.5, cy, sc, s.prop === 'rule_card' ? 'RULE ALERT' : 'NOTIFICATION', s.prop_text || s.hud_value, s.mood === 'tension' ? '#DC2626' : '#2563EB');
    else if (s.prop_text) drawPhoneCard(c, W * 0.5, cy, sc * 0.95, s.set.toUpperCase(), s.prop_text, '#2563EB');
  } else if (s.prop === 'phone_card' && s.prop_text) {
    drawPhoneCard(c, W * 0.73, H * 0.30, 0.62, 'ALERT', s.prop_text, s.mood === 'tension' ? '#DC2626' : '#16A34A');
  }
}

function draw(cv, c, f) {
  const t = f / 30;
  let i = 0;
  for (let k = 0; k < RAW_SHOTS.length; k++) if (t >= RAW_SHOTS[k].start - 1e-6) i = k; else break;
  const s = RAW_SHOTS[i], u = Math.max(0, t - s.start);
  c.setTransform(1, 0, 0, 1, 0, 0);
  c.globalAlpha = 1;
  c.filter = 'none';
  c.clearRect(0, 0, W, H);
  c.save();
  applyCameraMove(c, s, t, u);
  drawSet(c, s, t, u, i);
  if (s.mood === 'rain' || s.set === 'rain_street') {
    c.fillStyle = 'rgba(12,20,48,0.38)'; c.fillRect(0, 0, W, H);
    drawRain(c, t, 140);
  } else if (s.mood === 'tension') {
    const g = c.createRadialGradient(W * 0.5, H * 0.5, 180, W * 0.5, H * 0.5, 920);
    g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(220,38,38,0.22)');
    c.fillStyle = g; c.fillRect(0, 0, W, H);
  }
  drawProps(c, s, t);
  c.restore();
  F.grade(cv, c, f, { bloom: s.mood === 'sunset' ? 0.1 : s.mood === 'tension' ? 0.08 : 0.05 });
  drawHUD(c, s, t);
}

module.exports = { DUR, SHOTS: RAW_SHOTS.map(s => [s.start, null, {}]), draw };
`;

fs.mkdirSync(path.dirname(outPath), { recursive: true });
fs.writeFileSync(outPath, code, "utf8");
console.log(`BUILT ${outPath} (${shots.length} exact shots, dur=${dur.toFixed(2)}s)`);
