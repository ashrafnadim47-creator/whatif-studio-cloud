// MULTI-SCENE STORY-MATCHED FILM FOR ep05 ("Har 1 Kadam Par ₹10, Rukte Hi ₹0!")
// 8 completely distinct 3D locations (ZERO schoolyard looping!) + real ₹ milestones + dynamic camera angles.
import { act, live, push, say, still } from "../anim";
import { crowd } from "../acting";
import { head, shot, to, type Actor, type Cam, type Cut, type Film, type V3 } from "../direct";
import { WOW } from "../gestures";
import { dust } from "../inserts";
import { pose, stance } from "../puppet";
import type { WorldId } from "../stage";
import { CLASSMATE, FRIEND, GROWN_UP, HERO, PAPA, SISTER } from "./cast";

const TOTAL_FRAMES = 28378; // 1182.42s @ 24fps

type Chapter = {
  from: number;
  world: WorldId;
  label: string;
  val: number;
  color: string;
  sat: number;
  exp: number;
  hemi: number;
  cams: Cam[];
  heroAt: V3;
  rohanAt?: V3;
  extra?: boolean;
};

// Exact 9-chapter arc matching ep05 transcript (0:00 -> 19:42)
const CHAPTERS: Chapter[] = [
  {
    from: 0,
    world: "bedroom",
    label: "₹ Balance",
    val: 10,
    color: "#E84A27",
    sat: 1.15,
    exp: 1.14,
    hemi: 1.15,
    heroAt: [0.3, 0, 0.4],
    cams: [
      { pos: [1.9, 1.55, 5.2], look: [0.4, 1.45, -1.6], fov: 44 },
      { pos: [-1.4, 1.42, 3.8], look: [0.6, 1.35, -1.2], fov: 38 },
      { pos: [0.8, 1.35, 3.2], look: [1.9, 1.95, -2.0], fov: 42 },
    ],
  },
  {
    from: 2400, // ~1:40
    world: "kitchen",
    label: "₹ Balance",
    val: 160,
    color: "#FF2A54",
    sat: 1.18,
    exp: 1.14,
    hemi: 1.15,
    heroAt: [-0.4, 0, 0.3],
    rohanAt: [1.85, 0, 0.2],
    cams: [
      { pos: [0.6, 1.55, 5.6], look: [0.4, 1.45, -2.0], fov: 44 },
      { pos: [-2.1, 1.48, 3.9], look: [0.5, 1.4, -2.2], fov: 40 },
      { pos: [2.2, 1.45, 3.7], look: [-0.3, 1.35, -0.5], fov: 36 },
    ],
  },
  {
    from: 6400, // ~4:26
    world: "office",
    label: "₹ Balance",
    val: 34000,
    color: "#0096C7",
    sat: 1.12,
    exp: 1.15,
    hemi: 1.2,
    heroAt: [0.4, 0, 0.5],
    rohanAt: [-1.9, 0, -0.3],
    cams: [
      { pos: [2.6, 1.65, 6.2], look: [0.4, 1.55, -2.4], fov: 44 },
      { pos: [-1.2, 1.42, 4.1], look: [0.9, 1.55, -2.5], fov: 38 },
      { pos: [1.4, 1.5, 3.9], look: [2.2, 2.0, -4.4], fov: 42 },
    ],
  },
  {
    from: 9800, // ~6:48
    world: "street",
    label: "₹ Balance",
    val: 120000,
    color: "#7B2CBF",
    sat: 1.2,
    exp: 1.14,
    hemi: 1.1,
    heroAt: [-0.5, 0, 0.8],
    rohanAt: [1.7, 0, 0.2],
    extra: true,
    cams: [
      { pos: [-3.8, 1.65, 7.6], look: [0.2, 1.4, -2.0], fov: 45 },
      { pos: [3.2, 1.45, 5.4], look: [-0.4, 1.35, -1.0], fov: 39 },
      { pos: [0.2, 1.9, 8.8], look: [0, 1.6, -4.0], fov: 46 },
    ],
  },
  {
    from: 12800, // ~8:53
    world: "highway",
    label: "₹ Balance",
    val: 480000,
    color: "#FF6B35",
    sat: 1.24,
    exp: 1.16,
    hemi: 1.15,
    heroAt: [-0.4, 0, 1.2],
    cams: [
      { pos: [3.4, 1.85, 9.6], look: [0, 2.2, -10.0], fov: 48 },
      { pos: [-2.8, 1.25, 6.2], look: [0, 2.0, -8.0], fov: 42 },
      { pos: [0.5, 2.4, 11.4], look: [0, 2.4, -12.0], fov: 50 },
    ],
  },
  {
    from: 18400, // ~12:46
    world: "duplex",
    label: "₹ Balance",
    val: 10000000,
    color: "#D4AF37",
    sat: 1.18,
    exp: 1.16,
    hemi: 1.25,
    heroAt: [0.4, 0, 1.1],
    cams: [
      { pos: [-3.1, 1.9, 7.4], look: [0.6, 1.7, -2.6], fov: 45 },
      { pos: [2.8, 1.55, 5.6], look: [0.3, 1.5, -2.4], fov: 40 },
      { pos: [-0.8, 1.48, 4.9], look: [2.8, 1.95, -4.0], fov: 42 },
    ],
  },
  {
    from: 22400, // ~15:33
    world: "reset",
    label: "₹ Balance",
    val: 0,
    color: "#FF1E56",
    sat: 1.25,
    exp: 1.04,
    hemi: 0.72,
    heroAt: [0, 0, 0.2],
    cams: [
      { pos: [0.2, 1.65, 5.9], look: [0, 1.65, -2.6], fov: 44 },
      { pos: [-2.0, 1.35, 4.2], look: [0, 1.55, -2.0], fov: 38 },
      { pos: [1.8, 2.1, 4.9], look: [0, 1.35, -1.6], fov: 40 },
    ],
  },
  {
    from: 25600, // ~17:46
    world: "living",
    label: "Chai Bonus",
    val: 500,
    color: "#2EC4B6",
    sat: 1.18,
    exp: 1.16,
    hemi: 1.22,
    heroAt: [-0.85, 0, -1.5],
    rohanAt: [0.95, 0, -1.5],
    cams: [
      { pos: [0.35, 1.55, 4.9], look: [0.15, 1.32, -2.0], fov: 46 },
      { pos: [-2.2, 1.48, 4.0], look: [0.4, 1.25, -1.6], fov: 40 },
      { pos: [2.6, 1.42, 3.8], look: [1.1, 0.85, -0.2], fov: 38 },
    ],
  },
];

const chapterAt = (f: number) => {
  let cur = CHAPTERS[0];
  for (const ch of CHAPTERS) if (f >= ch.from) cur = ch;
  return cur;
};

const pill = (f: number) => {
  const ch = chapterAt(f);
  const text =
    ch.label === "Chai Bonus"
      ? `₹${ch.val.toLocaleString("en-IN")} / min`
      : `${ch.label}: ₹${ch.val.toLocaleString("en-IN")}`;
  return { text, since: Math.max(0, f - ch.from), color: ch.color };
};

const makeActors = (ch: Chapter, f: number, c: Cam): Actor[] => {
  const isReset = ch.world === "reset";
  const heroFace = isReset
    ? { ...WOW, gaze: [0, -0.15] as [number, number] }
    : { lid: 0.28, gaze: [Math.sin(f * 0.03) * 0.22, 0] as [number, number] };
  const actors: Actor[] = [
    {
      spec: HERO,
      at: ch.heroAt,
      pose: live(
        act(stance(HERO)({ yaw: head(ch.heroAt, c, 12), face: heroFace }), [], f),
        f,
        0,
        [24, 180, 390].map((b) => b + Math.floor(f / 600) * 600),
      ),
    },
    ...dust(ch.heroAt, 1.4, f - ch.from >= 0 && f - ch.from <= 16 ? f - ch.from : -1),
  ];
  if (ch.rohanAt) {
    actors.push({
      spec: FRIEND,
      at: ch.rohanAt,
      pose: say(
        live(
          pose({
            yaw: to(ch.rohanAt, c, ch.heroAt),
            face: ch.world === "kitchen" ? { ...WOW, gaze: [-0.2, 0.05] } : { lid: 0.22, gaze: [-0.15, 0] },
          }),
          f,
          1,
          [],
        ),
        f,
        ch.world === "kitchen" ? [[ch.from + 4, "shock"]] : [],
      ),
    });
  }
  if (ch.extra) {
    actors.push(
      { spec: CLASSMATE, at: [-2.8, 0, -4.4], pose: live(pose({ yaw: to([-2.8, 0, -4.4], c, ch.heroAt), face: { lid: 0.26 } }), f, 2, []) },
      { spec: GROWN_UP, at: [3.2, 0, -4.8], pose: live(pose({ yaw: to([3.2, 0, -4.8], c, ch.heroAt), face: { lid: 0.28 } }), f, 3, []) },
      ...crowd(f, c, 6, { at: [0, 0, -6.2], look: ch.heroAt, react: ch.from, specs: [FRIEND, CLASSMATE, PAPA, SISTER] }),
    );
  }
  return actors;
};

const buildCuts = (): Cut[] => {
  const cuts: Cut[] = [];
  CHAPTERS.forEach((ch, ci) => {
    const chEnd = ci + 1 < CHAPTERS.length ? CHAPTERS[ci + 1].from : TOTAL_FRAMES;
    let f = ch.from;
    let n = 0;
    const durs = [64, 52, 70, 58, 60];
    while (f < chEnd) {
      const camBase = ch.cams[n % ch.cams.length];
      const pushPct = n % 2 === 0 ? 2.2 : 0;
      cuts.push(
        shot(
          `${ch.world}_${n}`,
          f,
          { push: pushPct, size: n % 3 === 1 ? "close" : "wide" },
          pushPct > 0 ? (_f, t) => push(camBase, pushPct, t) : (ff) => still(camBase, ff),
          (ff, _t, c) => ({
            world: ch.world,
            sat: ch.sat,
            exp: ch.exp,
            hemi: ch.hemi,
            focus: ch.world === "highway" ? 12 : 5.8,
            blur: ch.world === "reset" ? 5.5 : 4.2,
            vignette: ch.world === "reset" ? 0.35 : 0.22,
            actors: makeActors(ch, ff, c),
          }),
        ),
      );
      f += durs[n % durs.length];
      n++;
    }
  });
  return cuts;
};

export const FILM: Film = { dur: TOTAL_FRAMES, fps: 24, pill, cuts: buildCuts() };
