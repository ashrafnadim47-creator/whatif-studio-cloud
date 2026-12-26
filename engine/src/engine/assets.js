// pictures used inside the film (public/assets/*.jpg). film.assets lists their names.
export const IMG = {};
export const loadAssets = m => Promise.all(Object.entries(m).map(([n, u]) => new Promise((ok, no) => { const i = new Image(); i.onload = () => { IMG[n] = i; ok(1); }; i.onerror = () => no(new Error('picture missing: ' + n)); i.src = u; }))).then(() => 1);
