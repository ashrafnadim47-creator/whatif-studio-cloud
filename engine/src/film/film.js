// EP01: Kya Ho Agar Tumhara Phone 10 Minute Baad Ki Call Lagaye?
// Engine: roundhead-soft3d-stories (Remotion + Three.js, 9:16 Shorts)
// Audio: vo.wav (63.07 s, hi-IN Charon) | SFX: sfx.wav (from tools/my_sfx.py)
import {
  F, act, ramp, ease, HD, ITEM, bigHand, sin, PI,
  fc, say, fist, open, who, me, walk, sits, gab,
  cam, bang, day, TINT, director, makeFilm
} from '../engine/kit.js';

export const FORMAT = '9:16';
const { L, S } = director();
const OUT = PI;

// 1. HOOK (0.00 - 4.80): Phone glows in bedroom — impossible premise inside second 1
S(0.0, 'Kya ho agar tumhara phone hamesha das minute baad ki call lagaye?', {
  set: 'bedroom',
  setOpts: { night: false, hour: 7, min: 50 },
  label: day('Monday'),
  cam: cam([0.4, 1.45, 3.6], [0, 1.05, -0.8], 38, [0.1, 1.38, 2.7], [0, 1.08, -0.9]),
  C: (t, T) => [
    me([0.0, 0, -0.6], act(T, [[0, 0], [1.8, -0.25]]), fc(F.deadpan, t, 1), {
      hands: HD('kobi', T, [
        [0, [{}, {}]],
        [1.2, [{}, fist(160, -520, ITEM.phone(), { rot: -0.25, over: true })]]
      ])
    })
  ]
});

// 2. Bedroom sleep setup (4.80 - 7.70)
S(4.8, 'Somwaar ki subah tum aaram se bistar par so rahe the.', {
  set: 'bedroom',
  setOpts: { night: false, hour: 8, min: 0 },
  cam: cam([-0.9, 1.55, 3.2], [-1.0, 0.72, -1.4], 36, [-0.5, 1.45, 2.6], [-1.05, 0.76, -1.4]),
  C: (t) => [
    me([-1.2, 0.22, -1.5], 0.35, fc(F.sleepy, t, 2))
  ]
});

// 3. Phone rings suddenly! (7.70 - 9.60)
S(7.7, 'Tabhi achanak tumhare phone ki ghanti baji.', {
  set: 'bedroom',
  setOpts: { night: false, hour: 8, min: 0 },
  dof: 26,
  focus: 0.72,
  shake: (t) => (t < 0.3 ? 0.35 * (1 - t / 0.3) : 0),
  cam: cam([0.1, 1.35, 2.9], [-0.4, 1.0, -0.6], 32),
  C: (t) => [
    {
      insert: (x, W, H) => bigHand(x, W, H, {
        who: 'kobi',
        shape: 'fist',
        px: 0.5,
        py: 0.78 + 0.018 * sin(t * 24),
        size: 0.52
      })
    }
  ]
});

// 4. Close-up shock reaction (9.60 - 12.00)
S(9.6, 'Screen par koi anjaan number nahi tha.', {
  set: 'bedroom',
  setOpts: { night: false, hour: 8, min: 0 },
  dof: 12,
  cam: cam([0.25, 1.38, 2.35], [0, 1.16, -0.6], 29, [0.1, 1.36, 2.05], [0, 1.16, -0.6]),
  C: (t, T) => [
    me([0, 0, -0.6], 0.1, fc(F.raise, t, 3), {
      hands: HD('kobi', T, [[0, [{}, fist(150, -520, ITEM.phone(), { rot: -0.2, over: true })]]])
    })
  ]
});

// 5. Reveal: own name on caller ID (12.00 - 14.50)
S(12.0, 'Balki tumhara hi naam likha tha.', {
  set: 'bedroom',
  setOpts: { night: false, hour: 8, min: 0 },
  dof: 14,
  cam: cam([-0.3, 1.32, 2.0], [0, 1.15, -0.6], 28),
  C: (t, T) => [
    me([0, 0, -0.6], -0.1, fc(F.wide, t, 4), {
      sweat: 1,
      hands: HD('kobi', T, [[0, [{}, fist(140, -530, ITEM.phone(), { rot: -0.15, over: true })]]])
    })
  ]
});

// 6. Pick up phone: "Arre bhai! Chai mat peena." (14.50 - 18.50)
S(14.5, 'Tumne phone uthaya to awaaz aayi, arre bhai! Chai mat peena.', {
  set: 'bedroom',
  setOpts: { night: false, hour: 8, min: 1 },
  dof: 10,
  cam: cam([0.55, 1.36, 2.6], [0, 1.12, -0.6], 32, [0.25, 1.34, 2.25], [0, 1.14, -0.6]),
  C: (t, T) => {
    const m = say(T, [16.5, 17.8]);
    return [
      me([0, 0, -0.6], 0.25, fc(F.suspicious, t, 5, m * 0.25), {
        hands: HD('kobi', T, [
          [0, [{}, fist(140, -540, ITEM.phone(), { rot: -0.25, over: true })]],
          [14.8, [{}, fist(110, -610, ITEM.phone(), { rot: -0.45, over: true })]]
        ])
      })
    ];
  }
});

// 7. Laughs skeptically: "Kyun? Kya ho gaya?" (18.50 - 20.85)
S(18.5, 'Tum hanse aur bole, kyun? Kya ho gaya?', {
  set: 'bedroom',
  setOpts: { night: false, hour: 8, min: 1 },
  cam: cam([-0.55, 1.35, 2.7], [0, 1.12, -0.6], 32),
  C: (t, T) => {
    const m = say(T, [18.9, 20.2]);
    return [
      me([0, 0, -0.6], -0.2, fc(F.smug, t, 6, m), {
        hands: HD('kobi', T, [[0, [open(-165, -490, { rot: 2.8 }), fist(110, -610, ITEM.phone(), { rot: -0.4, over: true })]]]).map((h, i) => gab(h, T, i ? 0 : m, i))
      })
    ];
  }
});

// 8. Future voice warning (20.85 - 24.90)
S(20.85, 'Phone se jawab aaya, das minute baad tum uspar poora katora gira doge.', {
  set: 'bedroom',
  setOpts: { night: false, hour: 8, min: 2 },
  dof: 12,
  cam: cam([0.1, 1.38, 2.25], [0, 1.16, -0.6], 28, [0.05, 1.36, 1.95], [0, 1.16, -0.6]),
  C: (t, T) => [
    me([0, 0, -0.6], 0.05, act(T, [[0, fc(F.deadpan, t, 7)], [22.9, fc(F.raise, t, 7)]]), {
      hands: HD('kobi', T, [[0, [{}, fist(110, -610, ITEM.phone(), { rot: -0.4, over: true })]]])
    })
  ]
});

// 9. Kitchen morning — grabs tea mug (24.90 - 29.15)
S(24.9, 'Tum kitchen mein gaye, chai uthayi, aur socha, ye koi mazaak hai.', {
  set: 'kitchen',
  label: day('8:10 AM'),
  cam: cam([-0.2, 1.5, 4.1], [0, 1.1, -0.6], 38, [0.35, 1.42, 3.2], [0, 1.12, -0.7]),
  C: (t, T) => [
    walk('kobi', T, [[24.9, [-1.0, 0, 0.4]], [26.8, [0.0, 0, -0.35]]], { end: 0.25, carry: 1 }, fc(F.smug, t, 8), {
      hands: HD('kobi', T, [
        [0, [{}, {}]],
        [26.2, [{}, fist(160, -520, ITEM.mug(), { rot: -0.15, over: true })]]
      ])
    })
  ]
});

// 10. Door slam! Tea & bowl spill! (29.15 - 33.00)
S(29.15, 'Tabhi billi darwaze se takraayi, aur sach mein sab kuch gir gaya.', {
  set: 'kitchen',
  shake: (t) => (t > 1.0 && t < 1.38 ? 0.85 * (1 - (t - 1.0) / 0.38) : 0),
  cam: cam([1.4, 1.45, 3.6], [0, 1.05, -0.4], 38, [0.9, 1.38, 3.0], [0, 1.0, -0.4]),
  U: ({ s }, T) => {
    s.leaf && s.leaf(ramp(T, 29.8, 30.25));
  },
  C: (t, T) => [
    me([0.0, 0, -0.35], act(T, [[0, 0.2], [30.1, -0.5]], 0.2), act(T, [[0, fc(F.smug, t, 9)], [30.2, fc(F.wide, t, 9)]]), {
      squash: T > 30.2 && T < 30.45 ? 0.86 : 1,
      hands: HD('kobi', T, [
        [0, [{}, fist(160, -520, ITEM.mug(), { rot: -0.1, over: true })]],
        [30.3, [open(-210, -640, { rot: -0.5 }), open(210, -640, { rot: 0.5 })]]
      ])
    })
  ]
});

// 11. Stunned reaction close-up (33.00 - 34.30)
S(33.0, 'Tum chaunk gaye.', {
  set: 'kitchen',
  dof: 12,
  cam: cam([0, 1.38, 2.0], [0, 1.16, -0.35], 28),
  C: (t) => [
    me([0, 0, -0.35], 0, fc(F.wide, t, 10), { sweat: 1 })
  ]
});

// 12. Next day — phone rings again! (34.30 - 36.75)
S(34.3, 'Phir agle din tumhara phone phir baja.', {
  set: 'cottage',
  setOpts: { place: 'desert' },
  label: day('Tuesday'),
  cam: cam([0.4, 1.5, 4.1], [0, 1.1, -0.5], 38, [-0.1, 1.45, 3.3], [0, 1.12, -0.5]),
  C: (t, T) => [
    sits('grandma', [-2.2, 0, -0.2], 0.9, fc(F.deadpan, t, 11), { seat: 0.45 }),
    me([0.2, 0, 0.2], -0.2, fc(F.raise, t, 12), {
      hands: HD('kobi', T, [[0, [{}, fist(150, -540, ITEM.phone(), { rot: -0.25, over: true })]]])
    })
  ]
});

// 13. Bakery mission: smallest loaf! (36.75 - 40.85)
S(36.75, 'Is baar awaaz aayi, bakery se sabse chhota wala bread kharidna.', {
  set: 'bakery',
  cam: cam([0.6, 1.45, 3.8], [0, 1.12, -0.6], 38, [0.1, 1.4, 3.0], [0, 1.15, -0.7]),
  C: (t, T) => [
    walk('kobi', T, [[36.8, [-1.2, 0, 0.8]], [39.5, [0.1, 0, -0.2]]], { end: 0, carry: 1 }, fc(F.suspicious, t, 13), {
      hands: HD('kobi', T, [
        [0, [{}, {}]],
        [39.2, [{}, fist(165, -520, ITEM.loaf(), { rot: -0.2, over: true })]]
      ])
    })
  ]
});

// 14. Leaving house with Grandma watching (40.85 - 43.55)
S(40.85, 'Tumne dadi ki baat maani aur ghar se baahar nikle.', {
  set: 'outside',
  setOpts: { place: 'desert' },
  open: (t) => ramp(t, 0.0, 0.4),
  cam: cam([4.1, 1.45, 2.5], [0, 1.1, 0.7], 34, [3.7, 1.4, 2.2], [0, 1.1, 0.75]),
  C: (t, T) => [
    who('grandma', [0, 0.06, 0.36], 0, fc(F.happy, t, 14)),
    walk('kobi', T, [[40.9, [0, 0, 1.25]], [43.5, [1.2, 0, 2.2]]], { end: 0.6, carry: 1 }, fc(F.deadpan, t, 15), {
      hands: HD('kobi', T, [[0, [{}, fist(160, -510, ITEM.loaf(), { rot: -0.2, over: true })]]])
    })
  ]
});

// 15. Wide road shot: people stare weirdly (43.55 - 46.50)
S(43.55, 'Sadak par sabko laga tum koi ajeeb bacche ho.', {
  set: 'road',
  cam: cam([0.5, 1.65, 5.2], [0, 1.15, 0], 40, [-0.4, 1.55, 4.4], [0, 1.15, 0]),
  C: (t, T) => [
    who('mina', [-1.25, 0, -0.3], 0.9, fc(F.raise, t, 16)),
    who('noor', [1.25, 0, -0.3], -0.9, fc(F.suspicious, t, 17)),
    walk('kobi', T, [[43.6, [-0.2, 0, 0.8]], [46.4, [0.2, 0, -0.2]]], { end: 0, carry: 1 }, fc(F.deadpan, t, 18), {
      hands: HD('kobi', T, [[0, [{}, fist(155, -510, ITEM.loaf(), { rot: -0.2, over: true })]]])
    })
  ]
});

// 16. Key reveal insert inside loaf (46.50 - 50.85)
S(46.5, 'Par us chhote se bread ke andar ek purani chaabi chhupi thi.', {
  set: 'road',
  dof: 26,
  focus: 0.72,
  cam: cam([0.1, 1.4, 2.4], [0, 1.1, 0], 30),
  C: (t) => [
    {
      insert: (x, W, H) => bigHand(x, W, H, {
        who: 'kobi',
        shape: 'open',
        px: 0.5,
        py: 0.82 + 0.015 * sin(t * 3),
        size: 0.54
      })
    }
  ]
});

// 17. Evening rings again — tense indoor night light (50.85 - 53.20)
S(50.85, 'Shaam ko ek baar phir phone ki ghanti baji.', {
  set: 'bedroom',
  setOpts: { night: true, hour: 8, min: 30 },
  tint: TINT.indoorNight,
  expo: 0.92,
  cam: cam([-0.3, 1.45, 3.3], [0, 1.1, -0.6], 36, [0.1, 1.38, 2.6], [0, 1.12, -0.6]),
  C: (t, T) => [
    me([0, 0, -0.6], 0.15, fc(F.deadpan, t, 19), {
      hands: HD('kobi', T, [[0, [{}, fist(150, -540, ITEM.phone(), { rot: -0.2, over: true })]]])
    })
  ]
});

// 18. Hero asks: "Ab kya hone wala hai?" (53.20 - 55.60)
S(53.2, 'Tumne poocha, ab kya hone wala hai?', {
  set: 'bedroom',
  setOpts: { night: true, hour: 8, min: 30 },
  tint: TINT.indoorNight,
  dof: 12,
  cam: cam([0.2, 1.38, 2.3], [0, 1.16, -0.6], 29),
  C: (t, T) => {
    const m = say(T, [53.6, 55.0]);
    return [
      me([0, 0, -0.6], 0.05, fc(F.worried, t, 20, m), {
        hands: HD('kobi', T, [[0, [{}, fist(110, -610, ITEM.phone(), { rot: -0.45, over: true })]]])
      })
    ];
  }
});

// 19. Dead silence beat before twist (55.60 - 58.20)
S(55.6, 'Doosri taraf se khaamoshi aayi.', {
  set: 'bedroom',
  setOpts: { night: true, hour: 8, min: 31 },
  tint: TINT.dark,
  expo: 0.72,
  dof: 14,
  cam: cam([-0.15, 1.38, 2.15], [0, 1.16, -0.6], 28, [0, 1.36, 1.9], [0, 1.16, -0.6]),
  C: (t, T) => [
    me([0, 0, -0.6], 0, fc(F.deadpan, t, 21), {
      hands: HD('kobi', T, [[0, [{}, fist(110, -610, ITEM.phone(), { rot: -0.45, over: true })]]])
    })
  ]
});

// 20. Twist line: "Peeche mudo." (58.20 - 61.00)
S(58.2, 'Phir awaaz aayi, peeche mudo.', {
  set: 'cottage',
  setOpts: { place: 'snownight', night: true },
  tint: TINT.indoorNight,
  cam: cam([0.1, 1.5, 3.0], [1.3, 1.15, -1.8], 38, [0.4, 1.45, 2.2], [1.5, 1.15, -2.0]),
  U: ({ s }, T) => {
    s.clock(8, 32);
    s.leaf && s.leaf(0.04 * bang(T, 59.8, 60.15));
  },
  C: (t, T) => [
    me([0.55, 0, -1.0], act(T, [[0, 0.3], [59.8, OUT - 0.5]], 0.2), fc(F.wide, t, 22))
  ]
});

// 21. Cliffhanger ending: "Main ghar ke darwaze par khada hoon." (61.00 - 64.10)
S(61.0, 'Main ghar ke darwaze par khada hoon.', {
  set: 'outside',
  setOpts: { place: 'snownight' },
  tint: TINT.night,
  open: () => 0,
  cam: cam([1.4, 1.55, 4.6], [0, 1.25, 0.4], 38, [0.8, 1.45, 3.2], [0, 1.25, 0.6]),
  camEase: ease.out,
  C: (t) => [
    me([0, 0, 1.25], 0, fc(F.deadpan, t, 23), {
      hands: HD('kobi', 0, [[0, [{}, fist(155, -520, ITEM.phone(), { rot: -0.25, over: true })]]])
    })
  ]
});

export const film = makeFilm(L, {
  format: FORMAT,
  end: 64.1,
  audio: 'vo.wav',
  sfx: 'sfx.wav',
  title: 'Ten Minute Future Phone'
});
