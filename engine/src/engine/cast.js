// ORIGINAL cast. Same drawing language as the reference genre (round head, heavy ink, half-lidded eyes, tube limbs)
// but different silhouettes, hair, colours and outfits. Copy a block, change values, and you have a new character.
const kid = {headR: 178, torsoH: 268, legH: 262, shoulderW: 118, hemW: 124, depth: 100, armL: 122, armW: 88, legW: 100, legGap: 53, hem: 14, lw: 8.6, handS: 1.3, height: 1.36};
const adult = {headR: 178, torsoH: 350, legH: 392, shoulderW: 140, hemW: 146, depth: 112, armL: 162, armW: 90, legW: 104, legGap: 58, hem: 36, lw: 8.6, handS: 1.42, height: 1.76, shoeS: 1.15};
const face = {skin: '#ffffff', skinShade: '#f3dcee', blush: '#ff9fb4', handShade: '#e3d6f0', eyeCol: '#7a48d6', ears: false, collar: null};
// same person at another age: CAST.kobi4 = aged(CAST.kobi, 4)
export function aged(c, y) { const k = Math.min(1, Math.max(0, (y - 1) / 10)), L = (a, b) => a + (b - a) * k; return {...c, legH: c.legH * L(.42, 1), torsoH: c.torsoH * L(.66, 1), armL: c.armL * L(.72, 1), armW: c.armW * L(1.08, 1), shoulderW: c.shoulderW * L(.92, 1), hemW: c.hemW * L(1.04, 1), handS: c.handS * L(.86, 1), shoeS: L(.86, 1), eyeW: L(1.12, 1), height: c.height * L(.56, 1)}; }
export const CAST = {
  // HERO
  kobi: {...kid, ...face, name: 'Kobi', // bald, perfectly round, clean face: brows, eyes, small mouth
    outfit: 'bomber', top: '#f0341f', sleeve: '#f0341f', trim: '#fff0cf', sleeveBand: '#fff0cf', collar: '#fff0cf', cuff: '#fff0cf', pants: '#23505a', pantCuff: '#5f9a94', shoe: '#ffc531', sole: '#ffffff', shoeStripe: '#ffffff'},
  // the same hero in two other outfits
  kobiB: {...kid, ...face, name: 'Kobi B', outfit: 'overall', top: '#fff0cf', trim: '#f58a1f', sleeve: '#fff0cf', cuff: '#ffd79a', collar: '#ffd79a', pants: '#f58a1f', pantCuff: '#ffc27a', shoe: '#1fa08f', sole: '#ffffff', shoeStripe: '#ffffff'},
  kobiC: {...kid, ...face, name: 'Kobi C', outfit: 'stripes', top: '#18a27c', trim: '#ffe9b0', sleeve: '#18a27c', sleeveBand: '#ffe9b0', cuff: '#0f7a5e', collar: '#0f7a5e', pants: '#8a4fd0', pantCuff: '#b98cf0', shoe: '#ffc531', sole: '#ffffff', shoeStripe: '#ffffff'},
  // GRANDPA: the calm mentor
  baba: {...adult, ...face, name: 'Baba Rahim', height: 1.72, hair: 'bald', hairCol: '#cfc6cf', beard: 'long', beardCol: '#e6dfe8', moustache: true, eyeGlow: true, hat: 'flat', hatCol: '#8a6f33', wrinkles: true,
    outfit: 'vest', top: '#2f7d4f', shirt: '#fbe6bb', sleeve: '#f6dca6', cuff: '#e0b877', collar: '#fbe6bb', pants: '#7b4f38', shoe: '#5a2c1c', sole: '#33160f'},
  // BEST FRIEND
  zuri: {...kid, ...face, name: 'Zuri', skinShade: '#ffd9dc', blush: '#ff7f93', blushA: .5, hair: 'buns', hairCol: '#5b2fa0', lash: true,
    outfit: 'overall', top: '#ffce3a', trim: '#14a39a', sleeve: '#ffce3a', cuff: '#fff0b8', collar: '#fff0b8', pants: '#14a39a', pantCuff: '#7fd8cf', shoe: '#ff6f94', sole: '#ffffff', shoeStripe: '#ffffff'},
  // RIVAL: twice as wide
  brakk: {...adult, ...face, name: 'Brakk', build: 'strong', headR: 158, height: 1.98, torsoH: 390, legH: 390, shoulderW: 226, hemW: 138, depth: 150, armL: 182, armW: 128, legW: 124, legGap: 68, hair: 'mohawk', hairCol: '#12b5a4', beard: 'short', beardCol: '#7a3b22', browW: .115, handS: 1.65,
    outfit: 'tank', top: '#7a3fe0', trim: '#4a1fa0', sleeve: '#ffffff', wrist: '#2f2446', pants: '#34304a', shoe: '#f1ecfa', sole: '#7a3fe0', shoeS: 1.4},
  // MUM
  noor: {...adult, ...face, name: 'Noor', height: 1.66, blushA: .42, hair: 'bob', hairCol: '#a3293f', lash: true, shoulderW: 118, hemW: 130, armW: 80, legW: 90, legGap: 50, handS: 1.28,
    outfit: 'plain', top: '#ff9d3c', sleeve: '#ff9d3c', cuff: '#ffd79a', collar: '#ffd79a', pants: '#3f5cae', shoe: '#fff3df', sole: '#d8b48a'},
  // GUARD / official
  milo: {...adult, ...face, name: 'Milo', height: 1.8, hair: 'crop', hairCol: '#2b1d3a', glasses: 'square', glassCol: '#c23a2a', moustache: true, beardCol: '#3a2132',
    outfit: 'suit', top: '#2f6fae', sleeve: '#2f6fae', cuff: '#245488', shirt: '#ffffff', trim: '#ffb52e', pants: '#26364f', shoe: '#2a2330', sole: '#151018'},
};
CAST.kobi2 = aged(CAST.kobi, 2); CAST.kobi6 = aged(CAST.kobi, 6);

/* ---- "New job every day" cast ---- */
const J = {
  mina: {...aged({...kid, ...face}, 6.2), name: 'Mina', hair: 'pigtails', hairCol: '#e8772e', bow: '#2fb6a8', lash: true, blushA: .45, outfit: 'plain', top: '#ffd34d', sleeve: '#ffd34d', cuff: '#fff0b8', collar: '#fff0b8', pants: '#e85f86', pantCuff: '#ff9db6', shoe: '#2fb6a8', sole: '#ffffff'},
  rosa: {...adult, ...face, name: 'Rosa', height: 1.64, hair: 'curls', hairCol: '#3a2140', lash: true, blushA: .5, shoulderW: 150, hemW: 172, depth: 130, armW: 98, outfit: 'overall', top: '#f27aa0', trim: '#fff7ea', sleeve: '#f27aa0', cuff: '#ffd0de', collar: '#ffd0de', pants: '#5a6fb8', shoe: '#7a3b52', sole: '#3a1a28'},
  omar: {...adult, ...face, name: 'Omar', height: 1.78, hair: 'crop', hairCol: '#3a2a20', hat: 'straw', hatCol: '#f1c75c', beard: 'short', beardCol: '#3a2a20', moustache: true, outfit: 'overall', top: '#d9553a', trim: '#3c6fb5', sleeve: '#d9553a', cuff: '#a83a26', collar: '#a83a26', pants: '#3c6fb5', shoe: '#6a4a22', sole: '#33220f'},
  tom: {...adult, ...face, name: 'Tom', height: 1.86, headR: 168, torsoH: 385, legH: 430, shoulderW: 126, hemW: 128, hair: 'crop', hairCol: '#c9541f', beard: 'short', beardCol: '#dc6a2a', hat: 'beanie', hatCol: '#2f6fc0', outfit: 'stripes', top: '#2f6fc0', trim: '#ffffff', sleeve: '#2f6fc0', cuff: '#234f8c', collar: '#234f8c', pants: '#4a4f66', shoe: '#e0b13a', sole: '#8a6418'},
  tim: {...adult, ...face, name: 'Tim', height: 1.56, torsoH: 330, legH: 300, shoulderW: 172, hemW: 184, depth: 140, armW: 100, legW: 120, legGap: 66, hair: 'crop', hairCol: '#c9541f', beard: 'short', beardCol: '#dc6a2a', hat: 'beanie', hatCol: '#e0483a', outfit: 'plain', top: '#ffc62e', sleeve: '#ffc62e', cuff: '#e09a12', collar: '#e09a12', pants: '#3f7f6a', shoe: '#3d4a5c', sole: '#1f2630'},
  grandma: {...adult, ...face, name: 'Grandma', height: 1.5, legH: 330, torsoH: 330, shoulderW: 136, hemW: 164, eyeGlow: true, wrinkles: true, blushA: .4, hat: 'scarf', hatCol: '#2f9f8f', outfit: 'plain', top: '#8f5fc4', sleeve: '#8f5fc4', cuff: '#c9a6ee', collar: '#c9a6ee', pants: '#5c4a78', shoe: '#e07a4a', sole: '#7a3418'},
  teacher: {...adult, ...face, name: 'Teacher', height: 1.7, hair: 'bob', hairCol: '#2c2a4a', lash: true, glasses: 'round', glassCol: '#e8a12a', shoulderW: 116, hemW: 128, armW: 78, legW: 86, legGap: 48, outfit: 'suit', top: '#1f9a86', shirt: '#fff6e6', trim: '#ff8a5c', sleeve: '#1f9a86', cuff: '#157463', pants: '#37425e', shoe: '#6a2f3f', sole: '#3a1420'},
  pizzaman: {...adult, ...face, name: 'Gino', height: 1.72, hair: 'crop', hairCol: '#2a1c24', moustache: true, beardCol: '#2a1c24', shoulderW: 156, hemW: 176, depth: 132, outfit: 'overall', top: '#ffffff', trim: '#d8402f', sleeve: '#ffffff', cuff: '#e6d9ee', collar: '#3f9a55', pants: '#4a4f66', shoe: '#2a2330', sole: '#151018'},
};
Object.assign(CAST, J);
export const HATS = {baker: {hat: 'chef'}, farmer: {hat: 'straw', hatCol: '#f1c75c'}, judge: {hat: 'wig'}, radio: {hat: 'phones'}, dentist: {hat: 'mirror'}, opera: {hat: 'horns'}};
export const GRANDPA_AS_KOBI = {outfit: 'bomber', top: '#f0341f', sleeve: '#f0341f', trim: '#fff0cf', sleeveBand: '#fff0cf', cuff: '#fff0cf', collar: '#fff0cf', bag: true};

/* ---- "House somewhere new" cast ---- */
Object.assign(CAST, {
  postman: {...adult, ...face, name: 'Postman', height: 1.72, hair: 'crop', hairCol: '#4a3326', hat: 'cap', hatCol: '#2f62c9', moustache: true, beardCol: '#4a3326', shoulderW: 126, hemW: 134, outfit: 'suit', top: '#2f62c9', shirt: '#fff6e6', trim: '#e8503a', sleeve: '#2f62c9', cuff: '#1f469a', collar: '#1f469a', pants: '#2b3a66', shoe: '#5a3a2a', sole: '#2e1c14'},
  captain: {...adult, ...face, name: 'Captain', height: 1.8, hair: 'crop', hairCol: '#e9e3ee', hat: 'captain', beard: 'long', beardCol: '#f1ecf4', moustache: true, shoulderW: 164, hemW: 180, depth: 142, armW: 104, legW: 116, legGap: 66, outfit: 'suit', top: '#26356e', shirt: '#ffffff', trim: '#ffc94a', sleeve: '#26356e', cuff: '#ffc94a', collar: '#1a2350', pants: '#f1ecf4', shoe: '#2a2330', sole: '#151018'},
  explorer: {...adult, ...face, name: 'Explorer', height: 1.74, headR: 172, torsoH: 340, legH: 420, shoulderW: 112, hemW: 120, armW: 80, legW: 84, legGap: 48, hair: 'crop', hairCol: '#8a4a1c', hat: 'straw', hatCol: '#e3cf9c', moustache: true, beardCol: '#c26a24', glasses: 'round', glassCol: '#6b3c1a', outfit: 'vest', top: '#b9954f', shirt: '#f6ecd0', sleeve: '#f6ecd0', cuff: '#d8c79a', collar: '#e8503a', pants: '#8f7440', shoe: '#6a4326', sole: '#38220f'},
  astronaut: {...adult, ...face, name: 'Astronaut', height: 1.78, hat: 'astro', shoulderW: 160, hemW: 172, depth: 144, armW: 116, legW: 128, legGap: 70, outfit: 'stripes', top: '#f3f0fa', trim: '#ff8a3c', sleeve: '#f3f0fa', sleeveBand: '#ff8a3c', cuff: '#c9c3dc', collar: '#c9c3dc', pants: '#f3f0fa', pantCuff: '#c9c3dc', shoe: '#8f88ac', sole: '#5a5478'},
  kid2: {...aged({...kid, ...face}, 2), name: 'Kid 2', outfit: 'overall', top: '#fff0cf', trim: '#5aa7e8', sleeve: '#fff0cf', cuff: '#ffd79a', collar: '#ffd79a', pants: '#5aa7e8', shoe: '#e8503a', sole: '#ffffff'},
  kid6: {...aged({...kid, ...face}, 6), name: 'Kid 6', outfit: 'stripes', top: '#ffc531', trim: '#ffffff', sleeve: '#ffc531', cuff: '#e09a12', collar: '#e09a12', pants: '#3d5a9a', shoe: '#e8503a', sole: '#ffffff'},
  baby: {...aged({...kid, ...face}, 1), name: 'Baby', outfit: 'plain', top: '#bfe3f5', sleeve: '#bfe3f5', cuff: '#ffffff', collar: '#ffffff', pants: '#bfe3f5', shoe: '#ffffff', sole: '#ffffff', eyeW: 1.2, blushA: .5},
  goatling: {...kid, ...face, kind: 'goat', name: 'Little goat', headR: 112, legH: 118, torsoH: 176, neck: 0, height: .74, hat: 'goat', horn: .34, wool: '#fff8ee', blushA: .45, lw: 9.5, shoulderW: 90},
  goat: {...kid, ...face, kind: 'goat', name: 'Mother goat', headR: 112, legH: 158, torsoH: 176, neck: 0, height: 1.16, hat: 'goat', horn: .74, wool: '#f3e6d6', lash: true, lw: 7.5, shoulderW: 90},
});

for (const k of ['kid2', 'kid6', 'baby']) { CAST[k].armL = Math.round(CAST[k].torsoH * .34); CAST[k].handS *= .85; }

/* ---- the creator studio team ---- */
const young = {...adult, ...face, headR: 182, torsoH: 292, legH: 330, shoulderW: 112, hemW: 116, depth: 98, armL: 140, armW: 78, legW: 82, legGap: 46, hem: 22, handS: 1.24, shoeS: 1.05};
Object.assign(CAST, {
  lily: {...young, name: 'Lily', height: 1.75, hair: 'long', hairCol: '#8f4526', hairLen: 2.5, band: '#4fb4ff', iris: '#2f9bff', eyeW: 1.08, browW: .07, blushA: .42, earring: '#ffce3a', skinShade: '#f3dcee', fine: true, arm3: true, slim: true, sneaker: true, neck: 50, armL: 142, shoulderW: 96, hemW: 88, depth: 80, armW: 58, wristW: .7, legH: 462, legW: 58, legGap: 34, handS: 1.17, nail: '#ff9fb8', outfit: 'vest', top: '#4fb4ff', shirt: '#ffffff', sleeve: '#4fb4ff', cuff: '#ffffff', collar: null, skirt: '#2c3f92', skirtLen: .38, pants: '#ffffff', sock: '#4fb4ff', shoe: '#ff6f91', sole: '#ffffff', shoeS: 1.2},
  theo: {...young, arm3: true, sneaker: true, handS: 1.3, name: 'Theo', height: 1.78, torsoH: 316, legH: 372, headR: 174, shoulderW: 108, hemW: 112, hair: 'tousled', hairCol: '#e07a2c', freckles: true, glasses: 'round', glassCol: '#5a3a86', outfit: 'vest', top: '#7a55c7', shirt: '#fff3d6', sleeve: '#fff3d6', cuff: '#e8d5a6', collar: '#ffc531', pants: '#5b4a3c', shoe: '#7a4526', sole: '#3a2012'},
  pia: {...young, arm3: true, sneaker: true, handS: 1.3, name: 'Pia', height: 1.5, hair: 'bob', hairCol: '#e0559a', lash: true, blushA: .55, torsoH: 280, legH: 296, shoulderW: 116, hemW: 124, outfit: 'overall', top: '#fff0c4', trim: '#22b39a', sleeve: '#fff0c4', cuff: '#ffffff', collar: '#ffffff', pants: '#22b39a', pantCuff: '#8fe3d2', shoe: '#ffc531', sole: '#ffffff'},
  max: {...young, arm3: true, sneaker: true, handS: 1.3, name: 'Max', height: 1.62, hair: 'crop', hairCol: '#1f1a33', hat: 'phones', hatCol: '#ff5a3c', shoulderW: 126, hemW: 136, armW: 88, legW: 92, outfit: 'stripes', top: '#3fae5a', trim: '#fff6dc', sleeve: '#3fae5a', cuff: '#2c8244', collar: '#2c8244', pants: '#37425e', shoe: '#ffffff', sole: '#ff5a3c'},
});

/* ---- "What if you could pause time" cast. Kobi at every age, in the same jacket that no longer fits ---- */
{ const L = (a, b, k) => a + (b - a) * k, KB = CAST.kobi, big = {torsoH: 330, legH: 372, armL: 158, armW: 88, legW: 100, legGap: 56, shoulderW: 134, hemW: 140, depth: 108, height: 1.7, hem: 14};
  const at = y => { const k = Math.min(1, Math.max(0, (y - 12) / 7)), o = {...KB, arm3: true, name: 'Kobi ' + y}; for (const q in big) o[q] = L(KB[q], big[q], k); o.handS = L(1.3, 1.42, k); if (k > .3) { o.sleeveEnd = L(1, .74, k); o.pantEnd = L(1, .42, k); } return o; };
  for (const y of [12, 13, 14, 16, 19]) CAST['k' + y] = at(y);
  CAST.k72 = {...at(19), name: 'Kobi 72', height: 1.56, torsoH: 318, legH: 326, wrinkles: true, curl: true, beard: 'short', beardCol: '#eee9f4', moustache: true, browCol: '#8d84a6'};
  const kd = (n, o) => ({...KB, arm3: true, name: n, sleeveBand: undefined, ...o});
  Object.assign(CAST, {
    nia: kd('Nia', {hair: 'bob', hairCol: '#2c2a4a', lash: true, outfit: 'plain', top: '#ff8fae', sleeve: '#ff8fae', cuff: '#ffd0de', collar: '#ffd0de', pants: '#5a6fb8', pantCuff: '#93a5e0', shoe: '#ffffff', sole: '#e0559a'}),
    sam: kd('Sam', {hair: 'crop', hairCol: '#c9541f', glasses: 'round', glassCol: '#2f6fae', freckles: true, outfit: 'vest', top: '#2f9f8f', shirt: '#fff6e6', sleeve: '#fff6e6', cuff: '#e8d5a6', collar: '#ffb52e', pants: '#7b4f38', pantCuff: '#a87a5c', shoe: '#2f6fae', sole: '#ffffff'}),
    zee: kd('Zee', {hair: 'buns', hairCol: '#5b2fa0', lash: true, outfit: 'overall', top: '#ffce3a', trim: '#14a39a', sleeve: '#ffce3a', cuff: '#fff0b8', collar: '#fff0b8', pants: '#14a39a', pantCuff: '#7fd8cf', shoe: '#ff6f94', sole: '#ffffff'}),
    rex: kd('Rex', {build: undefined, height: 1.56, shoulderW: 168, hemW: 176, depth: 140, torsoH: 300, legH: 270, armL: 146, armW: 108, legW: 118, legGap: 66, handS: 1.65, hair: 'mohawk', hairCol: '#12b5a4', browW: .125, outfit: 'stripes', top: '#7a3fe0', trim: '#c9b6f2', sleeve: '#7a3fe0', cuff: '#4a1fa0', collar: '#4a1fa0', pants: '#34304a', pantCuff: '#5a5478', shoe: '#f1ecfa', sole: '#7a3fe0', shoeS: 1.25}),
    gus: kd('Gus', {height: 1.44, hair: 'crop', hairCol: '#3a2a20', hat: 'cap', hatCol: '#22a35a', glove: '#ffd34d', handShade: '#e0a51e', handS: 1.6, outfit: 'stripes', top: '#22a35a', trim: '#eaffd8', sleeve: '#22a35a', cuff: '#157a40', collar: '#157a40', pants: '#1f2b4a', pantCuff: '#4a5c8c', shoe: '#ff6a2c', sole: '#ffffff'}),
    sis: {...CAST.mina, arm3: true, handS: 1.2, name: 'Little sister'}, mum: {...CAST.noor, arm3: true, handS: 1.3, name: 'Mum'}, miss: {...CAST.teacher, arm3: true, handS: 1.3, name: 'Teacher'}, gino: {...CAST.pizzaman, arm3: true, handS: 1.35, name: 'Gino'}, opa: {...CAST.baba, arm3: true, handS: 1.35, name: 'Grandpa'}, rosie: {...CAST.rosa, arm3: true, handS: 1.35, name: 'Rosa'},
  }); CAST.sis8 = {...CAST.sis, height: CAST.sis.height * 1.16, legH: CAST.sis.legH * 1.28, torsoH: CAST.sis.torsoH * 1.12, armL: CAST.sis.armL * 1.18, name: 'Sister, a little taller'}; }

/* ---- "What if every person had a skip button" cast ---- */
Object.assign(CAST, {
  dad: {...CAST.milo, arm3: true, handS: 1.35, name: 'Dad', glasses: null, outfit: 'vest', top: '#3f8f6a', shirt: '#fff6e6', sleeve: '#fff6e6', cuff: '#e8d5a6', collar: '#fff6e6', pants: '#6a4a34', hairCol: '#5a3322', beardCol: '#5a3322'},
  doc: {...CAST.milo, arm3: true, handS: 1.35, name: 'Dentist', hat: 'mirror', outfit: 'suit', top: '#ffffff', shirt: '#8fd6d2', sleeve: '#ffffff', cuff: '#d5e6e8', collar: '#d5e6e8', trim: '#3fb3b6', pants: '#3fb3b6'},
  opaY: {...CAST.baba, arm3: true, handS: 1.35, name: 'Grandpa, young', height: 1.8, wrinkles: false, eyeGlow: false, beard: 'short', beardCol: '#8a4a22', moustache: true, hat: 'beanie', hatCol: '#2f6fc0', outfit: 'stripes', top: '#2c4f9e', trim: '#ffffff', sleeve: '#2c4f9e', cuff: '#1f3a78', collar: '#1f3a78', pants: '#3b3f56', shoe: '#e0b13a', sole: '#8a6418'},
  bab: {...CAST.baby, arm3: true, name: 'Kobi, new born'},
});
Object.assign(CAST, {k12n: {...CAST.k12}, mumn: {...CAST.mum}, dadn: {...CAST.dad}, sisn: {...CAST.sis}, opaN: {...CAST.opaY}}); // the same people for "after they took it off"
CAST.mum2 = {...CAST.mum, name: 'Woman in the street', hairCol: '#c98a2f', browCol: '#7a4a1a', top: '#e0559a', sleeve: '#e0559a', cuff: '#ffe0ee', collar: '#ffe0ee', pants: '#3f5fa0'};
// Only for a story that needs it: everybody with 3D arms wears a button on the wrist. except = names without one, mark = names with only an old mark.
export const wristButtons = (except = [], mark = [], col = '#ff4d5e') => { for (const [n, c] of Object.entries(CAST)) if (c.arm3) { c.btn = except.includes(n) || mark.includes(n) ? null : col; c.mark = mark.includes(n); } };
