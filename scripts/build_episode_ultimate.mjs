/**
 * Auto-converts any WhatIf_Studio/queue/ episode folder (vo.mp3 + meta.json + shots.json)
 * into a complete what-if-ultimate-studio Remotion + Three.js film.ts.
 *
 * When shots.json is present (250-350 exact 2.5-5.0s shots from Gemini Web):
 *   -> Generates ZERO-LOOP, 100% shot-synced 3D film.ts (camera angle, cast, expressions,
 *      diegetic prop inserts, live HUD value, timer, rain & mood lighting).
 *
 * When shots.json is missing (legacy episodes):
 *   -> Falls back cleanly to meta.json pill_steps so workflows never break.
 *
 * Usage:
 *   node scripts/build_episode_ultimate.mjs --episode-dir <dir> --engine-dir engine_ultimate
 */
import { execSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const arg = (flag, fallback) => {
  const i = process.argv.indexOf(flag);
  return i >= 0 && process.argv[i + 1] ? process.argv[i + 1] : fallback;
};

const epDir = path.resolve(arg("--episode-dir", "."));
const engDir = path.resolve(arg("--engine-dir", "engine_ultimate"));

const findFirst = (names) => {
  const dirs = [epDir, path.join(epDir, "public"), path.join(epDir, "work")];
  for (const d of dirs) {
    for (const n of names) {
      const p = path.join(d, n);
      if (fs.existsSync(p)) return p;
    }
  }
  return "";
};

const voPath = findFirst(["vo.mp3", "vo.wav"]);
const metaPath = findFirst(["meta.json"]);
const shotsPath = findFirst(["shots.json"]);
const customSetsPath = findFirst(["custom_sets.js"]);

const BUILTIN_SETS = new Set([
  "bedroom",
  "corridor",
  "classroom",
  "board",
  "chai_stall",
  "kitchen",
  "night_kitchen",
  "street",
  "highway",
  "bus",
  "terrace",
  "stadium",
  "rain_street",
  "void_diagram",
]);
const BUILTIN_PROPS = new Set([
  "phone_card",
  "test_paper",
  "chai_cups",
  "dal_roti_thali",
  "treadmill",
  "clock",
  "rule_card",
  "paper_plane",
  "cat",
]);

let hasCustomSets = false;
let customSetKeys = new Set();
let customPropKeys = new Set();
if (customSetsPath) {
  try {
    const csDest = path.join(engDir, "src", "film", "custom_sets.js");
    fs.mkdirSync(path.dirname(csDest), { recursive: true });
    fs.copyFileSync(customSetsPath, csDest);
    hasCustomSets = true;

    // Best-effort dynamic import to discover exported CUSTOM_SETS / CUSTOM_PROPS keys
    const mod = await import(`file://${customSetsPath.replace(/\\/g, "/")}?t=${Date.now()}`);
    if (mod && mod.CUSTOM_SETS && typeof mod.CUSTOM_SETS === "object") {
      customSetKeys = new Set(Object.keys(mod.CUSTOM_SETS));
    }
    if (mod && mod.CUSTOM_PROPS && typeof mod.CUSTOM_PROPS === "object") {
      customPropKeys = new Set(Object.keys(mod.CUSTOM_PROPS));
    }
    console.log(
      `Loaded custom_sets.js: ${customSetKeys.size} custom sets (${[...customSetKeys].join(", ") || "none"}), ${customPropKeys.size} custom props (${[...customPropKeys].join(", ") || "none"})`,
    );
  } catch (err) {
    console.warn(`[CUSTOM_SETS WARNING] Failed to inspect custom_sets.js (${err.message}); keeping file copied for runtime import.`);
  }
} else {
  console.warn("[CUSTOM_SETS WARNING] No custom_sets.js found in episode folder; only built-in sets/props are available.");
}

const meta = metaPath
  ? JSON.parse(fs.readFileSync(metaPath, "utf8").replace(/^\uFEFF/, ""))
  : {};

const durSec = voPath
  ? parseFloat(
      execSync(
        `ffprobe -v error -show_entries format=duration -of default=noprint_wrappers=1:nokey=1 "${voPath}"`,
        { encoding: "utf8" },
      ).trim(),
    )
  : Number(meta.duration_sec || 60);

const fps = Number(meta.fps) > 0 ? Math.round(Number(meta.fps)) : 24;
const totalFrames = Math.max(fps, Math.round(durSec * fps));
const pillLabel = String(meta.pill_label || meta.counter_label || "₹").split("/")[0].trim() || "₹";

let shotsData = null;
if (shotsPath) {
  try {
    const raw = JSON.parse(fs.readFileSync(shotsPath, "utf8").replace(/^\uFEFF/, ""));
    if (Array.isArray(raw) && raw.length > 0) {
      shotsData = raw
        .filter((s) => Number.isFinite(Number(s.start)) && Number.isFinite(Number(s.end)) && Number(s.end) > Number(s.start))
        .sort((a, b) => Number(a.start) - Number(b.start));
      console.log(`Loaded shots.json: ${shotsData.length} valid shots (0.00s -> ${durSec.toFixed(2)}s)`);
    }
  } catch (err) {
    console.warn(`Warning: failed to parse shots.json (${err.message}); falling back to legacy mode.`);
  }
}

let outFilm;

if (shotsData && shotsData.length > 0) {
  // Build exact shot-by-shot 3D film.ts (ZERO blind modulo loops!)
  const compactShots = shotsData.map((s) => ({
    f0: Math.max(0, Math.min(totalFrames - 1, Math.round(Number(s.start) * fps))),
    f1: Math.max(1, Math.min(totalFrames, Math.round(Number(s.end) * fps))),
    set: String(s.set || "corridor"),
    shot: String(s.shot || "wide"),
    chars: Array.isArray(s.chars)
      ? s.chars.slice(0, 6).map((c) => ({
          name: String(c.name || "hero").toLowerCase(),
          x: Number.isFinite(Number(c.x)) ? Math.max(0.12, Math.min(0.88, Number(c.x))) : 0.5,
          exp: String(c.exp || "neutral").toLowerCase(),
          action: String(c.action || "idle").toLowerCase(),
        }))
      : [{ name: "hero", x: 0.5, exp: "neutral", action: "idle" }],
    table: Boolean(s.table),
    prop: String(s.prop || ""),
    propText: String(s.prop_text || "").slice(0, 42),
    hud: String(s.hud_value || "").slice(0, 28),
    timer: String(s.timer || "").slice(0, 10),
    mood: String(s.mood || "day").toLowerCase(),
  }));

  // Audit shots.json against built-in + custom_sets.js registry so silent repeats never happen!
  const missingSets = new Map();
  const missingProps = new Map();
  for (const s of compactShots) {
    if (!BUILTIN_SETS.has(s.set) && !customSetKeys.has(s.set)) {
      missingSets.set(s.set, (missingSets.get(s.set) || 0) + 1);
    }
    if (s.prop && !BUILTIN_PROPS.has(s.prop) && !customPropKeys.has(s.prop)) {
      missingProps.set(s.prop, (missingProps.get(s.prop) || 0) + 1);
    }
  }
  if (missingSets.size > 0) {
    console.warn(
      `[REGISTRY WARNING] Unknown set(s) in shots.json (not in BUILTIN_SETS or custom_sets.js): ${[...missingSets.entries()].map(([k, n]) => `${k} (${n} shots)`).join(", ")}`,
    );
  }
  if (missingProps.size > 0) {
    console.warn(
      `[REGISTRY WARNING] Unknown prop(s) in shots.json (not in BUILTIN_PROPS or custom_sets.js): ${[...missingProps.entries()].map(([k, n]) => `${k} (${n} shots)`).join(", ")}`,
    );
  }

  // Map distinct 3D world offsets per set so cuts physically move around the 3D world!
  outFilm = `// AUTO-GENERATED from shots.json by scripts/build_episode_ultimate.mjs (ZERO modulo loops!)
// Shots: ${compactShots.length} | Duration: ${durSec.toFixed(2)}s (${totalFrames} frames @ ${fps}fps)
import { act, live, push, say, still } from "../anim";
import { head, shot, to, type Actor, type Cam, type Cut, type Film, type V3 } from "../direct";
import { WOW, hop } from "../gestures";
import { clockFace, dust, rainCloud, signInsert } from "../inserts";
import { pose, stance } from "../puppet";
import { close, insert, medium, over, wide } from "../shots";
import { CLASSMATE, FRIEND, GROWN_UP, HERO, PAPA, SISTER } from "./cast";
${hasCustomSets ? `// @ts-ignore — episode-supplied custom_sets.js module
import * as CustomMod from "./custom_sets";` : `const CustomMod: { CUSTOM_SETS?: Record<string, any>; CUSTOM_PROPS?: Record<string, any> } = {};`}

const CUSTOM_SETS: Record<string, any> = (CustomMod && (CustomMod as any).CUSTOM_SETS) || {};
const CUSTOM_PROPS: Record<string, any> = (CustomMod && (CustomMod as any).CUSTOM_PROPS) || {};
const WARNED_MISSING = new Set<string>();
const warnMissing = (kind: "set" | "prop", name: string) => {
  const key = \`\${kind}:\${name}\`;
  if (!name || WARNED_MISSING.has(key)) return;
  WARNED_MISSING.add(key);
  console.warn(\`[FILM REGISTRY WARNING] Missing \${kind} "\${name}" — not found in built-in registry or custom_sets.js!\`);
};

type SpecShot = {
  f0: number;
  f1: number;
  set: string;
  shot: string;
  chars: { name: string; x: number; exp: string; action: string }[];
  table: boolean;
  prop: string;
  propText: string;
  hud: string;
  timer: string;
  mood: string;
};

const SHOTS: SpecShot[] = ${JSON.stringify(compactShots, null, 2)};
const PILL_LABEL = ${JSON.stringify(pillLabel)};

const shotAt = (f: number): SpecShot => {
  for (let i = SHOTS.length - 1; i >= 0; i--) if (f >= SHOTS[i].f0) return SHOTS[i];
  return SHOTS[0];
};

const pill = (f: number) => {
  const s = shotAt(f);
  const text = s.hud
    ? (s.timer ? \`\${s.hud}  •  \${s.timer}\` : s.hud)
    : \`\${PILL_LABEL}\`;
  const color = s.timer ? "#D90429" : s.mood === "tension" ? "#D90429" : s.mood === "night" || s.mood === "rain" ? "#7B2CBF" : s.mood === "sunset" ? "#EA580C" : "#0096C7";
  return { text, since: Math.max(0, f - s.f0), color };
};

const CAST_MAP = (name: string) => {
  switch (name) {
    case "noah": case "kunal": case "friend": return { spec: FRIEND, h: 1.36 };
    case "ethan": case "chase": case "rohan": case "classmate": return { spec: CLASSMATE, h: 1.48 };
    case "teacher": case "sir": case "grown_up": return { spec: GROWN_UP, h: 1.78 };
    case "dad": case "papa": return { spec: PAPA, h: 1.74 };
    case "mom": case "emma": case "lily": case "sister": return { spec: SISTER, h: 1.56 };
    default: return { spec: HERO, h: 1.4 };
  }
};

// Map logical set names from Gemini shots.json to distinct 3D world anchor coordinates
const SET_ANCHOR: Record<string, V3> = {
  bedroom: [-5.8, 0, 12.2],
  corridor: [-3.6, 0, 14.4],
  classroom: [-1.8, 0, 11.4],
  board: [-0.8, 0, 10.6],
  chai_stall: [-6.4, 0, 14.8],
  kitchen: [-2.8, 0, 12.6],
  night_kitchen: [-2.8, 0, 12.6],
  street: [-4.6, 0, 15.6],
  highway: [-1.4, 0, 16.4],
  bus: [-6.0, 0, 15.8],
  terrace: [-3.0, 0, 10.2],
  stadium: [-2.2, 0, 14.2],
  rain_street: [-4.8, 0, 15.4],
  void_diagram: [-3.6, 0, 13.0],
};

const faceFor = (exp: string, f: number) => {
  switch (exp) {
    case "shock": return { ...WOW, gaze: [0, 0.05] as [number, number] };
    case "smile": case "soft": return { lid: 0.14, smile: 0.85, gaze: [Math.sin(f * 0.03) * 0.15, 0] as [number, number] };
    case "smirk": case "sly": return { lid: 0.34, browL: { h: -0.02, r: -8 }, browR: { h: 0.04, r: 8 } };
    case "worried": return { lid: 0.22, browL: { h: 0.04, r: 10 }, browR: { h: 0.04, r: -10 } };
    default: return { lid: 0.35, gaze: [Math.sin(f * 0.025) * 0.2, 0] as [number, number] };
  }
};

const buildCuts = (): Cut[] => SHOTS.map((s, idx) => {
  const customSetEntry = CUSTOM_SETS[s.set];
  const isKnownSet = Object.prototype.hasOwnProperty.call(SET_ANCHOR, s.set) || Boolean(customSetEntry);
  if (!isKnownSet) warnMissing("set", s.set);

  const customPropEntry = s.prop ? CUSTOM_PROPS[s.prop] : undefined;
  if (s.prop && !customPropEntry && !["clock", "phone_card", "test_paper", "chai_cups", "dal_roti_thali", "treadmill", "rule_card", "paper_plane", "cat"].includes(s.prop)) {
    warnMissing("prop", s.prop);
  }

  const anchor: V3 =
    (customSetEntry && Array.isArray(customSetEntry.anchor) ? customSetEntry.anchor : undefined) ||
    SET_ANCHOR[s.set] ||
    SET_ANCHOR.corridor;
  const side: 1 | -1 = idx % 2 === 0 ? 1 : -1;
  const isRain = s.mood === "rain" || s.set === "rain_street";
  const isNight = s.mood === "night" || s.set === "night_kitchen";
  const isSunset = s.mood === "sunset" || s.set === "terrace";
  const sat = isRain ? 0.96 : isNight ? 1.02 : isSunset ? 1.24 : 1.18;

  const resolveCustomActors = (fnOrVal: any, ctx: any): Actor[] => {
    try {
      if (typeof fnOrVal === "function") {
        const res = fnOrVal(ctx);
        if (Array.isArray(res)) return res;
        if (res && typeof res === "object") {
          if (Array.isArray(res.actors)) return res.actors;
          if ("spec" in res || "kind" in res) return [res as Actor];
        }
      } else if (Array.isArray(fnOrVal)) {
        return fnOrVal;
      }
    } catch (err) {
      console.warn(\`[CUSTOM_SETS ERROR] \${s.set}/\${s.prop}:\`, err);
    }
    return [];
  };

  // Prop insert / clock / diagram cut
  if (s.shot === "prop_insert" || s.shot === "diagram") {
    if (customPropEntry) {
      const pCam: Cam = { pos: [anchor[0] + 0.25 * side, 1.38, anchor[2] + 2.15], look: [anchor[0], 1.18, anchor[2] - 0.3], fov: 32 };
      return shot(\`sh_\${idx}_cprop\`, s.f0, { size: "insert", quiet: true }, (ff) => still(pCam, ff), (ff, t, c) => ({
        sat, blur: 11, focus: 2.3,
        actors: resolveCustomActors(customPropEntry, { s, anchor, f: ff, t, cam: c, side, idx }),
      }));
    }
    if (s.prop === "clock") {
      const fr = insert([-0.12, 6.94, 2.3], 0.9, { from: 14 * side });
      return shot(\`sh_\${idx}_clk\`, s.f0, { size: "insert", quiet: true }, (ff) => still(fr.cam, ff), (_ff, t) => ({
        sat, blur: fr.blur, focus: fr.focus, actors: [clockFace([-0.12, 6.94, 2.3], (idx % 12) + t * 0.4)],
      }));
    }
    const signAt: V3 = [anchor[0], 1.18, anchor[2] - 0.3];
    const sCam: Cam = { pos: [anchor[0] + 0.25 * side, 1.38, anchor[2] + 2.15], look: signAt, fov: 32 };
    const line1 = s.propText || s.prop || s.set.toUpperCase();
    const line2 = s.hud || s.timer || "";
    return shot(\`sh_\${idx}_prop\`, s.f0, { size: "insert", quiet: true }, (ff) => still(sCam, ff), (_ff, t) => ({
      sat, blur: 13, focus: 2.3,
      actors: [signInsert(signAt, 0.42, 4 + t * 0.08, -2 * side, GROWN_UP, line2 ? [line1, line2] : [line1])],
    }));
  }

  // Camera framing based on explicit shot type
  const primaryAt: V3 = [anchor[0], 0, anchor[2]];
  const fr =
    s.shot === "closeup_face" || s.shot === "reaction"
      ? close({ at: primaryAt, h: 1.42 }, { side, from: 20 * side })
      : s.shot === "medium"
        ? medium({ at: primaryAt, h: 1.45 }, { side, from: -22 * side })
        : wide({ at: primaryAt, h: 1.45 }, { side, from: -18 * side, room: 1.98 });

  const camSize = s.shot === "closeup_face" || s.shot === "reaction" ? "close" : s.shot === "medium" ? "full" : "wide";
  const pushAmt = s.shot === "wide" ? 2.6 : s.shot === "closeup_face" ? 2.2 : 1.4;

  return shot(
    \`sh_\${idx}_\${s.set}_\${s.shot}\`,
    s.f0,
    { push: pushAmt, size: camSize },
    (_f, t) => push(fr.cam, pushAmt, t),
    (ff, _t, c) => {
      const actors: Actor[] = [];
      const list = s.shot === "closeup_face" || s.shot === "reaction" ? s.chars.slice(0, 1) : s.chars;
      list.forEach((ch, ci) => {
        const cast = CAST_MAP(ch.name);
        const dx = (ch.x - 0.5) * 4.2;
        const pos: V3 = [anchor[0] + dx, ch.action === "run" ? hop(ff % 18, 2) * 0.25 : 0, anchor[2] - (ci % 2) * 0.45];
        const yaw = ch.name === "hero" ? head(pos, c, 34) : to(pos, c, primaryAt);
        const p = ch.name === "hero"
          ? live(act(stance(HERO)({ yaw, face: faceFor(ch.exp, ff) }), [], ff), ff, ci, [24, 180, 390])
          : say(live(pose({ yaw, face: faceFor(ch.exp, ff) }), ff, ci, []), ff, ch.exp === "shock" ? [[s.f0 + 2, "shock"]] : []);
        actors.push({ spec: cast.spec, at: pos, pose: p });
        if (ch.name === "hero" && s.mood === "tension") actors.push(...dust(pos, cast.h, ff % 16));
      });
      if (customSetEntry) {
        actors.push(...resolveCustomActors(customSetEntry.render || customSetEntry, { s, anchor, f: ff, t: _t, cam: c, side, idx }));
      }
      if (customPropEntry) {
        actors.push(...resolveCustomActors(customPropEntry, { s, anchor, f: ff, t: _t, cam: c, side, idx }));
      }
      if (isRain) actors.push(rainCloud([anchor[0], 3.55, anchor[2] - 0.4], 1.25, ff, ff % 96 < 4 ? 1 : 0));
      return { sat, roofCat: s.shot === "wide" && !isNight, actors };
    },
  );
});

export const FILM: Film = { dur: ${totalFrames}, fps: ${fps}, pill, cuts: buildCuts() };
`;
} else {
  // Legacy fallback (meta.json only — keeps older episodes working without crashing)
  const rawSteps = meta.pill_steps;
  const parsedSteps = Array.isArray(rawSteps)
    ? rawSteps
    : typeof rawSteps === "string"
      ? rawSteps.split(",").map((s) => Number(s.trim())).filter((n) => Number.isFinite(n))
      : [];
  const pillSteps = parsedSteps.length > 0
    ? parsedSteps
    : [100, 200, 400, 800, 1600, 3200, 6400, 12800, 25600, 51200, 102400];
  const stepGap = Math.max(1, Math.floor((totalFrames * 0.85) / pillSteps.length));
  const iqEvents = pillSteps.map((val, i) => ({
    f: i === 0 ? 0 : Math.min(totalFrames - 30, i * stepGap),
    val: Number(val) || i + 1,
  }));

  outFilm = `// LEGACY FALLBACK (no shots.json found) — add shots.json in Drive for exact 250-350 cuts!
import { act, live, push, still } from "../anim";
import { head, shot, type Actor, type Cam, type Cut, type Film, type V3 } from "../direct";
import { dust, rainCloud } from "../inserts";
import { stance } from "../puppet";
import { close, medium, wide } from "../shots";
import { FRIEND, HERO } from "./cast";

const PILL_LABEL = ${JSON.stringify(pillLabel)};
const EVENTS: { f: number; val: number }[] = ${JSON.stringify(iqEvents)};
const pill = (f: number) => {
  let cur = EVENTS[0];
  for (const e of EVENTS) if (f >= e.f) cur = e;
  return { text: \`\${PILL_LABEL}: \${cur.val.toLocaleString("en-US")}\`, since: f - cur.f, color: "#0096C7" };
};
const P_HERO: V3 = [-3.6, 0, 14.4];
const buildCuts = (): Cut[] => {
  const cuts: Cut[] = [];
  const frW = wide({ at: P_HERO, h: 1.4 }, { side: 1, from: -20, room: 1.95 });
  const frC = close({ at: P_HERO, h: 1.4 }, { side: -1, from: 22 });
  const frM = medium({ at: [-5.2, 0, 13.8], h: 1.36 }, { side: 1, from: -22 });
  let f = 0, n = 0;
  while (f < ${totalFrames}) {
    const fr = n % 3 === 0 ? frW : n % 3 === 1 ? frC : frM;
    cuts.push(shot(\`leg_\${n}\`, f, { push: 2, size: n % 3 === 0 ? "wide" : n % 3 === 1 ? "close" : "full" }, (_f, t) => push(fr.cam, 2, t), (ff, _t, c) => {
      const actors: Actor[] = [
        { spec: HERO, at: P_HERO, pose: live(act(stance(HERO)({ yaw: head(P_HERO, c, 34), face: { lid: 0.35 } }), [], ff), ff, 0, []) },
        { spec: FRIEND, at: [-5.2, 0, 13.8], pose: live(stance(FRIEND)({ yaw: 0.4, face: { lid: 0.25 } }), ff, 1, []) },
        ...dust(P_HERO, 1.4, ff % 18),
      ];
      if (f > ${Math.round(totalFrames * 0.72)}) actors.push(rainCloud([-3.6, 3.6, 13.8], 1.2, ff, 0));
      return { sat: 1.18, roofCat: true, actors };
    }));
    f += 60; n++;
  }
  return cuts;
};
export const FILM: Film = { dur: ${totalFrames}, fps: ${fps}, pill, cuts: buildCuts() };
`;
}

const filmPath = path.join(engDir, "src", "film", "film.ts");
fs.mkdirSync(path.dirname(filmPath), { recursive: true });
fs.writeFileSync(filmPath, outFilm, "utf8");
console.log(`GENERATED ${filmPath} (${durSec.toFixed(2)}s / ${totalFrames} frames @ ${fps}fps | mode=${shotsData ? "shots.json(" + shotsData.length + ")" : "legacy"})`);
