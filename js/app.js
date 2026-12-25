'use strict';
/* =========================================================
   Aprende con Poli (antes «Mundo de Formas y Números») — app para la educación básica
   Capítulo 1: polígonos · Capítulo 2: figuras 2D y 3D · Capítulo 3: números (js/numeros.js)
   Sin dependencias: HTML + CSS + JS puro (SVG, Canvas 3D, WebAudio, SpeechSynthesis)
   ========================================================= */

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const NUM = ['cero', 'uno', 'dos', 'tres', 'cuatro', 'cinco', 'seis', 'siete', 'ocho', 'nueve', 'diez'];
const sleep = ms => new Promise(r => setTimeout(r, ms));
const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0;[a[i], a[j]] = [a[j], a[i]]; } return a; };
const pick = (a, n) => shuffle(a).slice(0, n);
const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
const ps = pts => pts.map(p => p.join(',')).join(' ');

/* ---------- guardado ---------- */
/* la app final usa siempre 'poligonos-magicos-v1' (no se cambia nunca). Solo el ambiente de pruebas, que vive en la misma
   dirección base (wolftechco.github.io), define POLI_KEY antes de cargar esta app para no mezclar su progreso con el de la final */
const KEY = self.POLI_KEY || 'poligonos-magicos-v1';
const SAVEVER = 2;
/* badges: medallas que Poli ya anunció · acc: ropa que lleva Poli · today: respuestas de hoy { d, n, ok } (línea de la familia) */
const NEWSAVE = () => ({ ver: SAVEVER, name: '', g: '', fx: true, voice: true, prog: {}, challenge: 0, challenge3d: 0, challengeNum: 0, ch: 1, stats: {}, repasoOff: [], badges: [], acc: '', today: null });
/* el nombre se muestra dentro de la página: solo letras, números y espacios */
const cleanName = s => String(s || '').replace(/[^\p{L}\p{N} .-]/gu, '').trim().slice(0, 14);
/* traspaso del progreso entre versiones del guardado: si algún día se renombra, une o elimina
   una isla, se agrega aquí un paso { de: n, paso: s => {...} } que convierte el progreso antiguo */
const MIGRATIONS = [
  { de: 0, paso: s => s }, // 0 → 1: guardados anteriores al número de versión, sin cambios
  // 1 → 2 (entrega 2): no se renombra nada; se agregan las medallas ya anunciadas (vacías: Poli celebra una vez en el mapa
  // las que ya tenía ganadas) y la ropa de Poli. Las medallas en sí no se guardan: se calculan con lo que ya hay
  { de: 1, paso: s => { if (!Array.isArray(s.badges)) s.badges = []; if (typeof s.acc !== 'string') s.acc = ''; } },
];
function migrate(s) { s.ver ||= 0; for (const m of MIGRATIONS) if (s.ver === m.de) { m.paso(s); s.ver = m.de + 1; } return s; }
/* perfiles: cada niño o niña tiene su propio progreso.
   Se guarda { profiles: {id: progreso}, order: [ids], cur: id }; save es el progreso del perfil que está jugando */
const MAXPROFILES = 6;
let root = { profiles: {}, order: [], cur: null };
const newPid = () => 'p' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
try {
  const raw = JSON.parse(localStorage.getItem(KEY) || '{}');
  if (raw && raw.profiles && Array.isArray(raw.order)) root = { profiles: raw.profiles, order: raw.order.filter(id => raw.profiles[id]), cur: raw.cur };
  else if (raw && (raw.name || raw.prog)) { const id = newPid(); root = { profiles: { [id]: raw }, order: [id], cur: id }; } // progreso de antes de los perfiles
} catch (e) { }
function loadProfile(id) {
  const raw = root.profiles[id] || {}, s = Object.assign(NEWSAVE(), raw);
  if (!('ver' in raw)) s.ver = 0;
  s.name = cleanName(s.name);
  return migrate(s);
}
if (!root.profiles[root.cur]) root.cur = root.order[0] || null;
let save = root.cur ? loadProfile(root.cur) : NEWSAVE();
/* g: 'a' niña · 'o' niño (vacío: aún no se pregunta). gx('campeona', 'campeón') elige la palabra según el perfil */
const gx = (a, o) => save.g === 'o' ? o : a;
let demoMode = false; // recorrido con mapa de muestra: no se guarda nada
const persist = () => { if (demoMode) return; if (root.cur) root.profiles[root.cur] = save; try { localStorage.setItem(KEY, JSON.stringify({ ver: 2, ...root })); } catch (e) { } };
persist();
function switchProfile(id) { persist(); root.cur = id; save = loadProfile(id); persist(); }
function addProfile(name, g) { const id = newPid(); root.profiles[id] = { ...NEWSAVE(), name, g }; root.order.push(id); switchProfile(id); }
function deleteProfile(id) {
  delete root.profiles[id]; root.order = root.order.filter(x => x !== id);
  if (root.cur === id) { root.cur = root.order[0] || null; save = root.cur ? loadProfile(root.cur) : NEWSAVE(); }
  persist();
}
const profileStars = id => { const keep = save; save = id === root.cur ? save : loadProfile(id); const n = totalStars(); save = keep; return n; };
const prog = id => (save.prog[id] ||= {});

/* objetos ya mostrados en esta sesión, para no repetirlos entre lección y caza */
const seen = {};
function pickFresh(pool, n, key) {
  const s = (seen[key] ||= new Set());
  let out = shuffle(pool.filter(o => !s.has(o.id))).slice(0, n);
  if (out.length < n) { s.clear(); out = [...out, ...shuffle(pool.filter(o => !out.includes(o))).slice(0, n - out.length)]; }
  out.forEach(o => s.add(o.id));
  return out;
}

/* ---------- figuras 2D (capítulo 1) ---------- */
const reg = (n, start, r = 80, cx = 100, cy = 100) => Array.from({ length: n }, (_, i) => {
  const a = (start + 360 / n * i) * Math.PI / 180;
  return [+(cx + r * Math.cos(a)).toFixed(2), +(cy + r * Math.sin(a)).toFixed(2)];
});
const starPts = (cx, cy, R, r = R * .45) => ps(Array.from({ length: 10 }, (_, i) => { const a = (-90 + i * 36) * Math.PI / 180, q = i % 2 ? r : R; return [+(cx + q * Math.cos(a)).toFixed(1), +(cy + q * Math.sin(a)).toFixed(1)]; }));
const SHAPES = [
  { id: 'tri', art: 'el', name: 'triángulo', n: 3, c: '#ff6b6b', d: '#d94646', l: '#ffd6d6', pts: [[100, 22], [172, 150], [28, 150]],
    fact: 'Tri quiere decir tres. ¡Es el polígono con menos lados que existe!' },
  { id: 'sq', art: 'el', name: 'cuadrado', n: 4, c: '#ffb703', d: '#d98f00', l: '#ffeab0', pts: reg(4, 45, 80),
    fact: 'Sus cuatro lados miden exactamente lo mismo. ¡Son todos iguales!' },
  { id: 'rect', art: 'el', name: 'rectángulo', n: 4, c: '#2ec4b6', d: '#1f9e92', l: '#c3f1ec', pts: [[26, 58], [174, 58], [174, 142], [26, 142]],
    fact: 'Tiene cuatro lados: dos largos y dos cortos. ¡Los que se miran de frente son iguales!' },
  { id: 'pent', art: 'el', name: 'pentágono', n: 5, c: '#4ea8ff', d: '#2a7fd6', l: '#cfe6ff', pts: reg(5, -90, 82),
    fact: 'Penta quiere decir cinco. ¡Cinco lados y cinco vértices!' },
  { id: 'hex', art: 'el', name: 'hexágono', n: 6, c: '#9b6bff', d: '#7447e0', l: '#e0d3ff', pts: reg(6, 0, 84),
    fact: 'Hexa quiere decir seis. ¡Las abejas hacen sus panales con hexágonos!' },
  { id: 'oct', art: 'el', name: 'octágono', n: 8, c: '#ff7eb6', d: '#e0529a', l: '#ffd3e8', pts: reg(8, 22.5, 82),
    fact: 'Octo quiere decir ocho, como los ocho brazos de un pulpo.' },
].map(s => ({ ...s, kind: '2d' }));
const SH = Object.fromEntries(SHAPES.map(s => [s.id, s]));
const POLYNAMES = { 3: 'triángulo', 4: 'cuadrilátero', 5: 'pentágono', 6: 'hexágono', 7: 'heptágono', 8: 'octágono', 9: 'eneágono', 10: 'decágono' };
const NAME2D = { tri: 'triángulo', sq: 'cuadrado', rect: 'rectángulo', circ: 'círculo' };

/* ---------- cuerpos 3D (capítulo 2) ---------- */
const SOLIDS = [
  { id: 'cubo', art: 'el', name: 'cubo', c: '#ffb703', d: '#d98f00', l: '#ffeab0', print: 'sq', base: 'una de sus caras', rolls: false,
    fact: 'Las 6 caras del cubo son cuadrados del mismo tamaño. ¡Por eso un dado puede caer de cualquier lado!' },
  { id: 'caja', art: 'el', name: 'prisma rectangular', pl: 'los prismas rectangulares', c: '#2ec4b6', d: '#1f9e92', l: '#c3f1ec', print: 'rect', base: 'su cara más grande', rolls: false,
    fact: 'También se llama paralelepípedo. Tiene 6 caras: 2 cuadrados, uno en cada punta, y 4 rectángulos iguales alrededor.' },
  { id: 'prisma3', art: 'el', name: 'prisma triangular', pl: 'los prismas triangulares', c: '#ff6b6b', d: '#d94646', l: '#ffd6d6', print: 'rect', base: 'uno de sus lados largos', rolls: false,
    fact: 'Tiene 5 caras: 2 triángulos, uno en cada punta, unidos por 3 rectángulos. ¡Como una carpa!' },
  { id: 'piramide', art: 'la', name: 'pirámide de base cuadrada', pl: 'las pirámides de base cuadrada', c: '#ff8a3d', d: '#e0651a', l: '#ffdcc4', print: 'sq', base: 'su base', rolls: false,
    fact: 'Tiene 5 caras: abajo, 1 cuadrado que es su base, y sobre él 4 triángulos que se juntan en una punta.' },
  { id: 'piramide3', art: 'la', name: 'pirámide de base triangular', pl: 'las pirámides de base triangular', c: '#34c3e0', d: '#1d9cb8', l: '#c9f1fa', print: 'tri', base: 'su base', rolls: false,
    fact: 'Tiene 4 caras y todas son triángulos, ¡hasta su base! Es la pirámide con menos caras que existe.' },
  { id: 'esfera', art: 'la', name: 'esfera', c: '#4ea8ff', d: '#2a7fd6', l: '#cfe6ff', print: null, rolls: true,
    fact: 'La esfera es toda curva, como una pelota: no tiene caras planas, ni aristas, ni vértices. ¡Por eso rueda hacia todos lados!' },
  { id: 'cilindro', art: 'el', name: 'cilindro', c: '#9b6bff', d: '#7447e0', l: '#e0d3ff', print: 'circ', base: 'su base', rolls: true,
    fact: 'Tiene 2 caras planas con forma de círculo, arriba y abajo, unidas por una parte curva. Acostado, ¡puede rodar!' },
  { id: 'cono', art: 'el', name: 'cono', c: '#ff7eb6', d: '#e0529a', l: '#ffd3e8', print: 'circ', base: 'su base', rolls: true,
    fact: 'Tiene 1 cara plana con forma de círculo y una parte curva que termina en una punta: su vértice.' },
].map(s => ({ ...s, kind: '3d' }));
const SB = Object.fromEntries(SOLIDS.map(s => [s.id, s]));
const FIG = { ...SH, ...SB };
const ACTS = { '2d': ['lesson', 'build', 'hunt'], '3d': ['lesson', 'paint', 'hunt'] };
const figStars = id => ACTS[FIG[id].kind].filter(k => prog(id)[k]).length;
const del = F => F.art === 'el' ? `del ${F.name}` : `de la ${F.name}`;
const plural = F => F.pl || `${F.art === 'la' ? 'las' : 'los'} ${F.name}s`;

/* capítulos: el 3 (números) se agrega desde js/numeros.js */
const CH = {
  1: { nodes: ['intro', 'tri', 'sq', 'rect', 'pent', 'hex', 'oct', 'challenge', 'taller'], intro: 'intro', chal: 'challenge', figs: SHAPES, label: '<span class="cn">1 · </span>Polígonos', nm: 'Polígonos',
    ico: '<svg viewBox="0 0 24 24"><polygon points="12,3 22,20 2,20" fill="#ffc233" stroke="#e09a00" stroke-width="2" stroke-linejoin="round"/></svg>',
    introLabel: 'Inicio', sticker: () => [gx('Exploradora', 'Explorador'), 'Qué es un polígono'], chalTitle: 'Gran Desafío', champ: () => gx('una campeona', 'un campeón') + ' de las formas',
    hello: n => `¡Hola, ${n}! Toca la isla verde para empezar.`, types: ['sides', 'sides', 'vert', 'vert', 'name', 'name', 'notpoly', 'poly'] },
  2: { nodes: ['intro3d', ...SOLIDS.map(s => s.id), 'challenge3d'], intro: 'intro3d', chal: 'challenge3d', figs: SOLIDS, label: '<span class="cn">2 · </span><span class="lg">Figuras </span>2D y 3D', nm: 'Figuras 2D y 3D',
    ico: '<svg viewBox="0 0 24 24"><path d="M12 2l9 5v10l-9 5-9-5V7z" fill="#4ea8ff" stroke="#2a7fd6" stroke-width="1.6" stroke-linejoin="round"/><path d="M12 2l9 5-9 5-9-5z" fill="#9fd0ff"/><path d="M3 7l9 5 9-5M12 12v10" fill="none" stroke="#2a7fd6" stroke-width="1.6"/></svg>',
    introLabel: '¿2D o 3D?', sticker: () => ['Ojo 3D', '2D y 3D'], chalTitle: 'Gran Desafío 3D', champ: () => gx('una campeona', 'un campeón') + ' de las formas',
    hello: n => `¡${gx('Bienvenida', 'Bienvenido')} al capítulo de figuras 2D y 3D, ${n}! Toca la isla verde.`, types: ['is3d', 'name3d', 'print', 'rolls', 'count3d', 'count3d', 'count3d', 'name3d'] },
};
const chStars = ch => { const C = CH[ch]; return C.figs.reduce((a, F) => a + figStars(F.id), 0) + (prog(C.intro).lesson ? 1 : 0) + (save[C.chal] || 0); };
const totalStars = () => Object.keys(CH).reduce((a, ch) => a + chStars(ch), 0);
const maxStars = () => Object.values(CH).reduce((a, C) => a + C.figs.length * 3 + 1 + 3, 0);

/* Gel para cualquier color (25-12): degradado con la luz arriba a la izquierda y borde del mismo tono. El nombre es único por dibujo: si dos comparten y el
   primero queda oculto, el otro sale sin color */
let _gh = 0;
const mezcla = (c, d, t) => '#' + [1, 3, 5].map(i => Math.round(parseInt(c.slice(i, i + 2), 16) * (1 - t) + parseInt(d.slice(i, i + 2), 16) * t).toString(16).padStart(2, '0')).join('');
const gelHex = c => { const id = 'gh' + _gh++; return { def: `<radialGradient id="${id}" cx=".34" cy=".26" r=".95"><stop offset="0" stop-color="${mezcla(c, '#ffffff', .62)}"/><stop offset=".48" stop-color="${c}"/><stop offset="1" stop-color="${mezcla(c, '#1a1040', .16)}"/></radialGradient>`, fill: `url(#${id})`, borde: mezcla(c, '#1a1040', .42) }; };
/* pasa a Gel un dibujo plano de las opciones (relleno de un color y borde suave) */
const engel = s => s.replace(/fill="(#[0-9a-f]{6})" stroke="#2b2d6e" stroke-opacity="\.25"/g, (_, c) => { const g = gelHex(c); return `data-c="${c}" fill="${g.fill}" stroke="${g.borde}"`.replace(/^/, '') + `\u0001${g.def}\u0001`; }).replace(/(<[a-z]+ [^<]*?)\u0001([^\u0001]+)\u0001([^>]*>)/g, '$2$1$3');
const polySvg = (S, { cls = '', fill, stroke, sw = 6, extra = '' } = {}) =>
  { const G = fill ? null : gelHex(S.c); return `<svg viewBox="0 0 200 200" class="${cls}">${G ? G.def : ''}<polygon points="${ps(S.pts)}" pathLength="1" fill="${G ? G.fill : fill}" stroke="${stroke || (G ? G.borde : S.d)}" stroke-width="${sw}" stroke-linejoin="round"/>${extra}</svg>`; };

/* ---------- iconos svg ---------- */
const starSvg = (si, size) => { const g = si ? gelHex('#ffc21f') : null, on = g && g.fill; return `<svg viewBox="0 0 24 24" ${size ? `width="${size}" height="${size}"` : ''}>${g ? g.def : ''}<path d="M12 2.5l2.9 6.1 6.6.8-4.9 4.6 1.3 6.6L12 17.3l-5.9 3.3 1.3-6.6L2.5 9.4l6.6-.8z" fill="${on ? on : '#d7dcef'}" stroke="${on ? '#c98400' : '#bcc3df'}" stroke-width="1.5" stroke-linejoin="round"/>${on ? '<path d="M6.600 10.700L10.300 10.200L11.900 6.800" fill="none" stroke="#fff" stroke-width="1.200" stroke-linecap="round" stroke-linejoin="round" opacity=".75"/>' : ''}</svg>`; };
const lockSvg = `<svg class="lock" viewBox="0 0 24 24"><rect x="5" y="11" width="14" height="10" rx="2.5" fill="#6c7aa5"/><path d="M8 11V8a4 4 0 018 0v3" fill="none" stroke="#6c7aa5" stroke-width="2.6" stroke-linecap="round"/></svg>`;
const starsRow = (n, total = 3) => Array.from({ length: total }, (_, i) => starSvg(i < n)).join('');
const trophyPath = 'M7 3h10v5a5 5 0 01-10 0zM7 5H3v2a4 4 0 004 4M17 5h4v2a4 4 0 01-4 4M12 13v4M8 21h8M9 17h6v4H9z';

/* ---------- ayudas de dibujo 3D en SVG (objetos e íconos) ---------- */
const OL = 'stroke="#2b2d6e" stroke-opacity=".3" stroke-width="2" stroke-linejoin="round"';
const ob = (x, y, w, h, o, cf, ct, cs) => `<g ${OL}><polygon points="${x},${y} ${x + w},${y} ${x + w + o},${y - o} ${x + o},${y - o}" fill="${ct}"/><polygon points="${x + w},${y} ${x + w + o},${y - o} ${x + w + o},${y + h - o} ${x + w},${y + h}" fill="${cs}"/><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${cf}"/></g>`;
const cyl = (cx, t, b, rx, ry, c, ct) => `<g ${OL}><path d="M${cx - rx} ${t}V${b}A${rx} ${ry} 0 0 0 ${cx + rx} ${b}V${t}Z" fill="${c}"/><ellipse cx="${cx}" cy="${t}" rx="${rx}" ry="${ry}" fill="${ct}"/></g>`;
const con = (cx, ay, by, rx, ry, c) => `<path d="M${cx} ${ay}L${cx + rx} ${by}A${rx} ${ry} 0 0 1 ${cx - rx} ${by}Z" fill="${c}" ${OL}/>`;
let gid = 0;
const sph = (cx, cy, r, c, d) => { const id = 'sg' + (gid++); return `<defs><radialGradient id="${id}" cx=".36" cy=".32" r=".8"><stop offset="0" stop-color="#fff" stop-opacity=".95"/><stop offset=".25" stop-color="${c}"/><stop offset="1" stop-color="${d}"/></radialGradient></defs><circle cx="${cx}" cy="${cy}" r="${r}" fill="url(#${id})"/>`; };
const HID = 'fill="none" stroke="#2b2d6e" stroke-opacity=".35" stroke-width="2" stroke-dasharray="4 4"';
/* pirámide de base cuadrada (con aristas ocultas punteadas) */
const pyr = (c1, c2) => `<path d="M12 80L54 66L88 76M50 10L54 66" ${HID}/><g ${OL}><polygon points="50,10 12,80 52,92" fill="${c1}"/><polygon points="50,10 52,92 88,76" fill="${c2}"/></g>`;
/* pirámide de base triangular */
const tetra = (c1, c2) => `<path d="M12 82L88 70" ${HID}/><g ${OL}><polygon points="50,10 12,82 58,92" fill="${c1}"/><polygon points="50,10 58,92 88,70" fill="${c2}"/></g>`;
/* prisma triangular acostado */
const prism3 = (c, l, d) => `<g ${OL}><polygon points="10,84 30,50 68,30 48,64" fill="${l}"/><polygon points="30,50 50,84 88,64 68,30" fill="${d}"/><polygon points="10,84 50,84 30,50" fill="${c}"/></g>`;
function solidArt(id, c, l, d) {
  return {
    cubo: () => ob(20, 38, 44, 44, 18, c, l, d), caja: () => ob(8, 48, 62, 30, 20, c, l, d), prisma3: () => prism3(c, l, d),
    piramide: () => pyr(l, c), piramide3: () => tetra(l, c), esfera: () => sph(50, 52, 38, c, d),
    cilindro: () => cyl(50, 24, 80, 30, 10, c, l), cono: () => con(50, 10, 80, 32, 10, c) + `<path d="M18 80A32 10 0 0 1 82 80" fill="none" stroke="${l}" stroke-width="2" opacity=".7"/>`,
  }[id]();
}
const solidSvg = (F, white) => `<svg viewBox="0 0 100 100">${white ? solidArt(F.id, '#ffffffee', '#ffffff', '#ffffffb0') : solidArt(F.id, F.c, F.l, F.d)}</svg>`;
const figSvg = (F, white) => F.kind === 'num' ? (!white && typeof icoGel === 'function' && icoGel(F.id)) || numIcon(F.id, white) : F.kind === '3d' ? (!white && typeof icoGel === 'function' && icoGel(F.id)) || solidSvg(F, white) :polySvg(F, white ? { fill: '#fff', stroke: '#fff', sw: 4 } : { sw: 7 });

/* ---------- objetos de la vida real (2D) ---------- */
const rs = (n, s, r, cx = 50, cy = 50) => ps(reg(n, s, r, cx, cy));
const OBJ = [
  // triángulo
  { id: 'pizza', n: 'la pizza', shape: 'tri', svg: `<path d="M10 26Q50 6 90 26L50 94Z" fill="#ffd166" stroke="#e8a33d" stroke-width="4" stroke-linejoin="round"/><path d="M12 28Q50 10 88 28" fill="none" stroke="#c97b2a" stroke-width="7" stroke-linecap="round"/><circle cx="40" cy="42" r="6" fill="#e63946"/><circle cx="60" cy="46" r="6" fill="#e63946"/><circle cx="50" cy="66" r="5" fill="#e63946"/>` },
  { id: 'ceda', n: 'la señal ceda el paso', shape: 'tri', svg: `<path d="M50 90L8 18H92Z" fill="#fff" stroke="#e63946" stroke-width="10" stroke-linejoin="round"/>` },
  { id: 'banderin', n: 'el banderín', shape: 'tri', svg: `<line x1="14" y1="8" x2="14" y2="94" stroke="#8d5a2b" stroke-width="5" stroke-linecap="round"/><path d="M14 16L92 46L14 76Z" fill="#ff6b6b" stroke="#d94646" stroke-width="4" stroke-linejoin="round"/><circle cx="34" cy="46" r="5" fill="#fff"/>` },
  { id: 'escuadra', n: 'la escuadra', shape: 'tri', svg: `<path d="M14 88V12L88 88Z" fill="#8bd3ff" fill-opacity=".85" stroke="#2a7fd6" stroke-width="4" stroke-linejoin="round"/><path d="M28 76V46L58 76Z" fill="#e6f6ff" stroke="#2a7fd6" stroke-width="3" stroke-linejoin="round"/><path d="M14 30h7M14 48h7M14 66h7" stroke="#2a7fd6" stroke-width="3"/>` },
  { id: 'musical', n: 'el triángulo musical', shape: 'tri', svg: `<path d="M44 14L88 86H12L38 44" fill="none" stroke="#9aa5c7" stroke-width="7" stroke-linejoin="round" stroke-linecap="round"/><path d="M48 12q-4-8 4-8" fill="none" stroke="#ff6b6b" stroke-width="3"/><line x1="66" y1="30" x2="84" y2="58" stroke="#8d5a2b" stroke-width="4" stroke-linecap="round"/>` },
  { id: 'sandwich', n: 'el sándwich', shape: 'tri', svg: `<path d="M10 84L50 14L90 84Z" fill="#f3d9a4" stroke="#c98b4d" stroke-width="5" stroke-linejoin="round"/><path d="M24 76L50 30L76 76Z" fill="#fff6e0"/><path d="M32 70h36" stroke="#7bc96f" stroke-width="5" stroke-linecap="round"/><path d="M38 60h24" stroke="#ff6b6b" stroke-width="5" stroke-linecap="round"/>` },
  { id: 'carpa', n: 'la carpa', shape: 'tri', svg: `<path d="M50 12L90 86H10Z" fill="#2ec4b6" stroke="#1f9e92" stroke-width="4" stroke-linejoin="round"/><path d="M50 40L66 86H34Z" fill="#1f6f68"/><path d="M50 12V40" stroke="#1f9e92" stroke-width="3"/>` },
  // cuadrado
  { id: 'ventana', n: 'la ventana', shape: 'sq', svg: `<rect x="14" y="14" width="72" height="72" rx="4" fill="#8bd3ff" stroke="#a0693b" stroke-width="8"/><path d="M50 14V86M14 50H86" stroke="#a0693b" stroke-width="6"/><path d="M24 40L40 24" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".8"/>` },
  { id: 'cojin', n: 'el cojín', shape: 'sq', svg: `<rect x="14" y="14" width="72" height="72" rx="12" fill="#ff9ecb" stroke="#e0529a" stroke-width="4"/><circle cx="50" cy="50" r="5" fill="#e0529a"/><path d="M50 50L22 22M50 50L78 22M50 50L22 78M50 50L78 78" stroke="#e0529a" stroke-width="2.5" opacity=".55"/>` },
  { id: 'ajedrez', n: 'el tablero de ajedrez', shape: 'sq', svg: `<rect x="12" y="12" width="76" height="76" rx="3" fill="#fff" stroke="#6b4a2a" stroke-width="6"/>${[0, 1, 2, 3].flatMap(r => [0, 1, 2, 3].map(c => (r + c) % 2 ? `<rect x="${15 + c * 17.5}" y="${15 + r * 17.5}" width="17.5" height="17.5" fill="#2b2d6e"/>` : '')).join('')}` },
  { id: 'postit', n: 'la nota adhesiva', shape: 'sq', svg: `<rect x="14" y="14" width="72" height="72" fill="#fff27a" stroke="#e8c700" stroke-width="3"/><path d="M14 14h72v14H14z" fill="#ffe94d"/><path d="M26 46h48M26 58h40M26 70h30" stroke="#c9a800" stroke-width="3" stroke-linecap="round"/>` },
  { id: 'galletasq', n: 'la galleta salada', shape: 'sq', svg: `<rect x="14" y="14" width="72" height="72" rx="5" fill="#f1c27d" stroke="#c98b4d" stroke-width="4"/>${[32, 50, 68].flatMap(x => [32, 50, 68].map(y => `<circle cx="${x}" cy="${y}" r="3" fill="#c98b4d"/>`)).join('')}` },
  { id: 'azulejo', n: 'el azulejo', shape: 'sq', svg: `<rect x="12" y="12" width="76" height="76" fill="#fff" stroke="#4ea8ff" stroke-width="5"/><path d="M50 18L82 50L50 82L18 50Z" fill="#4ea8ff"/><circle cx="50" cy="50" r="10" fill="#ffd166"/>` },
  // rectángulo
  { id: 'puerta', n: 'la puerta', shape: 'rect', svg: `<rect x="26" y="8" width="48" height="86" rx="3" fill="#c98b4d" stroke="#8d5a2b" stroke-width="5"/><rect x="34" y="18" width="14" height="30" fill="#b3763a"/><rect x="52" y="18" width="14" height="30" fill="#b3763a"/><circle cx="64" cy="66" r="4.5" fill="#ffd166"/>` },
  { id: 'libro', n: 'el libro', shape: 'rect', svg: `<rect x="20" y="10" width="60" height="82" rx="4" fill="#4ea8ff" stroke="#2a7fd6" stroke-width="4"/><rect x="20" y="10" width="10" height="82" fill="#2a7fd6"/><rect x="40" y="24" width="30" height="12" rx="3" fill="#fff" opacity=".9"/><circle cx="55" cy="62" r="9" fill="#ffd166"/>` },
  { id: 'celular', n: 'el celular', shape: 'rect', svg: `<rect x="28" y="6" width="44" height="88" rx="8" fill="#3b3f6b"/><rect x="33" y="16" width="34" height="62" rx="2" fill="#8bd3ff"/><circle cx="50" cy="86" r="3.5" fill="#fff"/><circle cx="50" cy="45" r="9" fill="#ffd166"/>` },
  { id: 'bandera', n: 'la bandera de Chile', shape: 'rect', svg: `<rect x="8" y="22" width="84" height="56" fill="#fff" stroke="#c7c9f0" stroke-width="2"/><rect x="8" y="50" width="84" height="28" fill="#e63946"/><rect x="8" y="22" width="28" height="28" fill="#1d4fd8"/><polygon points="${starPts(22, 36.5, 9)}" fill="#fff"/>` },
  { id: 'billete', n: 'el billete', shape: 'rect', svg: `<rect x="6" y="26" width="88" height="48" rx="4" fill="#9be7b5" stroke="#22c58b" stroke-width="4"/><circle cx="50" cy="50" r="14" fill="#d9f7e4" stroke="#22c58b" stroke-width="3"/><text x="50" y="58" text-anchor="middle" font-family="Arial Black,Arial,sans-serif" font-weight="900" font-size="20" fill="#169a6a">$</text><path d="M14 34h10M76 66h10" stroke="#169a6a" stroke-width="3"/>` },
  { id: 'pizarra', n: 'la pizarra', shape: 'rect', svg: `<rect x="8" y="16" width="84" height="58" rx="3" fill="#2f6b4f" stroke="#a0693b" stroke-width="6"/><path d="M20 36q8-8 16 0t16 0M20 54h30" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M30 76L22 92M70 76L78 92" stroke="#a0693b" stroke-width="5" stroke-linecap="round"/>` },
  { id: 'chocolate', n: 'la barra de chocolate', shape: 'rect', svg: `<rect x="18" y="8" width="64" height="84" rx="4" fill="#7b4a2a" stroke="#5a3418" stroke-width="4"/>${[0, 1].flatMap(c => [0, 1, 2, 3].map(r => `<rect x="${24 + c * 28}" y="${14 + r * 19.5}" width="24" height="15" rx="2" fill="#94603a"/>`)).join('')}` },
  // pentágono
  { id: 'casita', n: 'la casita', shape: 'pent', svg: `<path d="M50 8L92 40V92H8V40Z" fill="#ffb4a2" stroke="#e5707e" stroke-width="4" stroke-linejoin="round"/><rect x="40" y="58" width="20" height="34" fill="#8d5a2b"/><rect x="16" y="48" width="16" height="16" fill="#8bd3ff" stroke="#fff" stroke-width="2"/><rect x="68" y="48" width="16" height="16" fill="#8bd3ff" stroke="#fff" stroke-width="2"/>` },
  { id: 'home', n: 'la base de béisbol', shape: 'pent', svg: `<path d="M14 22H86V58L50 90L14 58Z" fill="#fff" stroke="#9aa5c7" stroke-width="5" stroke-linejoin="round"/><path d="M24 30H76" stroke="#e8ebff" stroke-width="5" stroke-linecap="round"/>` },
  { id: 'balon', n: 'el parche del balón', shape: 'pent', svg: `<polygon points="${rs(5, -90, 40)}" fill="#2b2d6e" stroke="#fff" stroke-width="3" stroke-linejoin="round"/><polygon points="${rs(5, -90, 14)}" fill="#fff" opacity=".18"/>` },
  { id: 'pajarera', n: 'la pajarera', shape: 'pent', svg: `<path d="M50 10L88 38V90H12V38Z" fill="#7bc96f" stroke="#4f9a44" stroke-width="4" stroke-linejoin="round"/><circle cx="50" cy="52" r="11" fill="#2b2d6e"/><path d="M42 74h16" stroke="#8d5a2b" stroke-width="5" stroke-linecap="round"/>` },
  { id: 'gema', n: 'la gema', shape: 'pent', svg: `<polygon points="30,16 70,16 90,40 50,90 10,40" fill="#9be7ff" stroke="#2a7fd6" stroke-width="4" stroke-linejoin="round"/><path d="M10 40H90M30 16L40 40L50 90L60 40L70 16" stroke="#2a7fd6" stroke-width="2" fill="none" opacity=".6"/>` },
  { id: 'escudo', n: 'el escudo', shape: 'pent', svg: `<polygon points="14,14 86,14 86,52 50,90 14,52" fill="#ff6b6b" stroke="#d94646" stroke-width="5" stroke-linejoin="round"/><polygon points="${starPts(50, 44, 17)}" fill="#ffd166"/>` },
  // hexágono
  { id: 'panal', n: 'el panal de abejas', shape: 'hex', svg: `<polygon points="${rs(6, 0, 44)}" fill="#ffc233" stroke="#e29a00" stroke-width="5" stroke-linejoin="round"/><polygon points="${rs(6, 0, 28)}" fill="#ffe27a" stroke="#e29a00" stroke-width="3" stroke-linejoin="round"/><circle cx="50" cy="50" r="6" fill="#e29a00" opacity=".5"/>` },
  { id: 'tuerca', n: 'la tuerca', shape: 'hex', svg: `<polygon points="${rs(6, 0, 44)}" fill="#aab4cf" stroke="#6c7aa5" stroke-width="5" stroke-linejoin="round"/><circle cx="50" cy="50" r="17" fill="#e8ecf8" stroke="#6c7aa5" stroke-width="5"/>` },
  { id: 'lapiz', n: 'el lápiz de punta', shape: 'hex', svg: `<polygon points="${rs(6, 0, 44)}" fill="#ffc247" stroke="#d98f00" stroke-width="5" stroke-linejoin="round"/><polygon points="${rs(6, 0, 20)}" fill="#f1d3a1"/><circle cx="50" cy="50" r="7" fill="#3b3f6b"/>` },
  { id: 'baldosa', n: 'la baldosa', shape: 'hex', svg: `<polygon points="${rs(6, 30, 44)}" fill="#ffb4a2" stroke="#e5707e" stroke-width="5" stroke-linejoin="round"/><polygon points="${rs(6, 30, 30)}" fill="none" stroke="#fff" stroke-width="4"/><polygon points="${rs(6, 30, 13)}" fill="#e5707e"/>` },
  { id: 'posavasos', n: 'el posavasos', shape: 'hex', svg: `<polygon points="${rs(6, 0, 44)}" fill="#c98b4d" stroke="#8d5a2b" stroke-width="5" stroke-linejoin="round"/><circle cx="50" cy="50" r="24" fill="none" stroke="#e9b872" stroke-width="5"/><circle cx="50" cy="50" r="12" fill="none" stroke="#e9b872" stroke-width="3"/>` },
  { id: 'dulces', n: 'la caja de dulces', shape: 'hex', svg: `<polygon points="${rs(6, 30, 44)}" fill="#ff9ecb" stroke="#e0529a" stroke-width="5" stroke-linejoin="round"/><path d="M50 9.5V90.5M15 50H85" stroke="#ffd166" stroke-width="7"/><path d="M50 50Q36 32 31 42Q31 51 50 50ZM50 50Q64 32 69 42Q69 51 50 50Z" fill="#ffd166" stroke="#e0a800" stroke-width="2.4" stroke-linejoin="round"/><circle cx="50" cy="50" r="5.4" fill="#ffd166" stroke="#e0a800" stroke-width="2.4"/>` },
  // octágono
  { id: 'pare', n: 'la señal Pare', shape: 'oct', svg: `<polygon points="${rs(8, 22.5, 46)}" fill="#e63946" stroke="#fff" stroke-width="5" stroke-linejoin="round"/><text x="50" y="58" text-anchor="middle" font-family="Arial Black,Arial,sans-serif" font-weight="900" font-size="21" fill="#fff">PARE</text>` },
  { id: 'paraguas', n: 'el paraguas visto desde arriba', shape: 'oct', svg: `${reg(8, 22.5, 44, 50, 50).map((p, i, a) => `<polygon points="50,50 ${p.join(',')} ${a[(i + 1) % 8].join(',')}" fill="${i % 2 ? '#ffd166' : '#ff7eb6'}" stroke="#fff" stroke-width="2" stroke-linejoin="round"/>`).join('')}<circle cx="50" cy="50" r="4" fill="#2b2d6e"/>` },
  { id: 'plato', n: 'el plato octogonal', shape: 'oct', svg: `<polygon points="${rs(8, 22.5, 45)}" fill="#8bd3ff" stroke="#4ea8ff" stroke-width="5" stroke-linejoin="round"/><polygon points="${rs(8, 22.5, 28)}" fill="#e6f6ff" stroke="#4ea8ff" stroke-width="3" stroke-linejoin="round"/>` },
  { id: 'relojoct', n: 'el reloj de pared', shape: 'oct', svg: `<polygon points="${rs(8, 22.5, 45)}" fill="#ffd166" stroke="#e09a00" stroke-width="5" stroke-linejoin="round"/><circle cx="50" cy="50" r="28" fill="#fff"/><path d="M50 30V50L62 58" stroke="#2b2d6e" stroke-width="5" stroke-linecap="round" fill="none"/>` },
  { id: 'mesa', n: 'la mesa vista desde arriba', shape: 'oct', svg: `<polygon points="${rs(8, 22.5, 45)}" fill="#c98b4d" stroke="#8d5a2b" stroke-width="5" stroke-linejoin="round"/><polygon points="${rs(8, 22.5, 32)}" fill="none" stroke="#8d5a2b" stroke-width="3" opacity=".4"/><circle cx="50" cy="50" r="9" fill="#7bc96f"/>` },
  { id: 'ventanaoct', n: 'la ventana del barco', shape: 'oct', svg: `<polygon points="${rs(8, 22.5, 45)}" fill="#6c7aa5" stroke="#3b3f6b" stroke-width="4" stroke-linejoin="round"/><polygon points="${rs(8, 22.5, 33)}" fill="#8bd3ff"/><path d="M36 40L46 30" stroke="#fff" stroke-width="4" stroke-linecap="round"/>` },
  // no son polígonos (distractores)
  { id: 'reloj', n: 'el reloj', shape: 'circ', svg: `<circle cx="50" cy="50" r="42" fill="#fff" stroke="#2b2d6e" stroke-width="6"/><path d="M50 22V50L68 60" stroke="#2b2d6e" stroke-width="6" stroke-linecap="round" fill="none"/><circle cx="50" cy="50" r="4" fill="#ff6b6b"/>` },
  { id: 'pelota', n: 'la pelota', shape: 'circ', svg: `<circle cx="50" cy="50" r="42" fill="#ff6b6b" stroke="#d94646" stroke-width="4"/><path d="M12 38Q50 62 88 38M12 62Q50 38 88 62" stroke="#fff" stroke-width="5" fill="none" opacity=".85"/>` },
  { id: 'galleta', n: 'la galleta', shape: 'circ', svg: `<circle cx="50" cy="50" r="42" fill="#e9b872" stroke="#c98b4d" stroke-width="5"/><circle cx="36" cy="38" r="5" fill="#6b4a2a"/><circle cx="62" cy="44" r="5" fill="#6b4a2a"/><circle cx="46" cy="66" r="5" fill="#6b4a2a"/><circle cx="68" cy="68" r="4" fill="#6b4a2a"/>` },
  { id: 'moneda', n: 'la moneda', shape: 'circ', svg: `<circle cx="50" cy="50" r="42" fill="#ffd166" stroke="#e09a00" stroke-width="5"/><circle cx="50" cy="50" r="30" fill="none" stroke="#e09a00" stroke-width="3"/><text x="50" y="60" text-anchor="middle" font-family="Arial Black,Arial,sans-serif" font-weight="900" font-size="28" fill="#e09a00">$</text>` },
  { id: 'corazon', n: 'el corazón', shape: 'curva', svg: `<path d="M50 88C8 58 14 18 38 18C46 18 50 26 50 26C50 26 54 18 62 18C86 18 92 58 50 88Z" fill="#ff7eb6" stroke="#e0529a" stroke-width="5" stroke-linejoin="round"/>` },
  { id: 'luna', n: 'la luna', shape: 'curva', svg: `<path d="M62 8A42 42 0 1 0 62 92A62 62 0 0 1 62 8Z" fill="#ffe27a" stroke="#e09a00" stroke-width="5" stroke-linejoin="round"/>` },
];

/* ---------- objetos de la vida real (3D) ---------- */
const OBJ3 = [
  // cubo
  { id: 'dado', n: 'el dado', shape: 'cubo', svg: () => ob(18, 36, 48, 48, 16, '#fff', '#eef0ff', '#d5daf5') + [[30, 48], [54, 48], [42, 60], [30, 72], [54, 72]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="4.2" fill="#2b2d6e"/>`).join('') + `<ellipse cx="50" cy="28" rx="5" ry="3" fill="#e63946"/>` },
  { id: 'rubik', n: 'el cubo mágico', shape: 'cubo', svg: () => ob(18, 36, 48, 48, 16, '#ff6b6b', '#ffd166', '#2ec4b6') + `<path d="M34 36V84M50 36V84M18 52H66M18 68H66" stroke="#2b2d6e" stroke-width="2.5"/><path d="M23.3 30.7H71.3M28.7 25.3H76.7M66 52L82 36M66 68L82 52M34 36L50 20M50 36L66 20M71.3 30.7V78.7M76.7 25.3V73.3" stroke="#2b2d6e" stroke-width="2" opacity=".6"/>` },
  { id: 'regalo', n: 'la caja de regalo', shape: 'cubo', svg: () => ob(18, 38, 46, 46, 16, '#ff7eb6', '#ffb3d6', '#e0529a') + `<rect x="38" y="38" width="6" height="46" fill="#ffd166"/><path d="M38 38L54 22H60L44 38ZM23 33L28 28H74L69 33Z" fill="#ffd166"/><path d="M49 30Q35 10 29 19Q28 30 49 30ZM49 30Q63 10 69 19Q70 30 49 30Z" fill="#ffe08a" stroke="#e0a800" stroke-width="2.2" stroke-linejoin="round"/><circle cx="49" cy="29.5" r="4.6" fill="#ffd166" stroke="#e0a800" stroke-width="2"/>` },
  { id: 'hielo', n: 'el cubo de hielo', shape: 'cubo', svg: () => ob(18, 38, 46, 46, 16, '#bfe9ff', '#e6f8ff', '#9bd9f7') + `<path d="M26 48L34 44M26 58L40 50" stroke="#fff" stroke-width="4" stroke-linecap="round"/>` },
  { id: 'bloque', n: 'el bloque de juguete', shape: 'cubo', svg: () => ob(18, 38, 46, 46, 16, '#ffc247', '#ffe08a', '#e0a530') + `<text x="41" y="74" text-anchor="middle" font-family="Arial Black,Arial,sans-serif" font-weight="900" font-size="32" fill="#e63946">A</text>` },
  // paralelepípedo
  { id: 'zapatos', n: 'la caja de zapatos', shape: 'caja', svg: () => ob(8, 48, 64, 32, 20, '#c98b4d', '#e0a86b', '#a0693b') + `<path d="M8 56H72L92 36" stroke="#8d5a2b" stroke-width="2.5" fill="none"/>` },
  { id: 'ladrillo', n: 'el ladrillo', shape: 'caja', svg: () => ob(10, 52, 62, 26, 18, '#e5707e', '#f19aa4', '#c4505e') + `<path d="M14 58h10M40 70h12M58 60h8" stroke="#c4505e" stroke-width="3" stroke-linecap="round"/>` },
  { id: 'leche', n: 'la caja de leche', shape: 'caja', svg: () => ob(28, 30, 36, 60, 14, '#fff', '#e8ecf8', '#c7d0ea') + `<rect x="28" y="52" width="36" height="20" fill="#4ea8ff"/><text x="46" y="66" text-anchor="middle" font-family="Arial Black,Arial,sans-serif" font-weight="900" font-size="10" fill="#fff">LECHE</text>` },
  { id: 'goma', n: 'la goma de borrar', shape: 'caja', svg: () => ob(14, 52, 56, 24, 16, '#ff9ecb', '#ffc4e0', '#e0529a') + `<rect x="44" y="52" width="26" height="24" fill="#4ea8ff"/><polygon points="44,52 70,52 86,36 60,36" fill="#7cbcff"/>` },
  { id: 'cereal', n: 'la caja de cereal', shape: 'caja', svg: () => ob(26, 24, 40, 64, 14, '#ffb703', '#ffd166', '#d98f00') + `<circle cx="46" cy="62" r="11" fill="#fff"/><circle cx="42" cy="60" r="3" fill="#e9b872"/><circle cx="50" cy="63" r="3" fill="#e9b872"/><rect x="32" y="32" width="28" height="9" rx="3" fill="#e63946"/>` },
  // esfera
  { id: 'playa', n: 'la pelota de playa', shape: 'esfera', svg: () => sph(50, 50, 40, '#ff6b6b', '#c43c3c') + `<path d="M50 10Q4 50 50 90Q30 50 50 10Z" fill="#fff" opacity=".92"/><path d="M50 10Q70 50 50 90Q96 50 50 10Z" fill="#ffd166"/><ellipse cx="50" cy="12.6" rx="5.6" ry="2.6" fill="#fff"/>` },
  { id: 'naranja', n: 'la naranja', shape: 'esfera', svg: () => sph(50, 54, 38, '#ff9f1c', '#d9700a') + `<path d="M50 16q10-10 20-4q-10 6-20 4z" fill="#4f9a44"/><circle cx="50" cy="17" r="3" fill="#8d5a2b"/>` },
  { id: 'globo', n: 'el globo terráqueo', shape: 'esfera', svg: () => `<path d="M20 50A30 30 0 0 0 80 50" fill="none" stroke="#a0693b" stroke-width="5" transform="translate(0 6)"/><rect x="46" y="84" width="8" height="8" fill="#a0693b"/><rect x="32" y="90" width="36" height="6" rx="3" fill="#8d5a2b"/>` + sph(50, 48, 32, '#4ea8ff', '#1f6fc4') + `<path d="M34 36q8-6 14 2t-4 12q-10 2-10-14zM58 52q10-4 12 6t-10 10q-6-8-2-16z" fill="#7bc96f"/>` },
  { id: 'canica', n: 'la canica', shape: 'esfera', svg: () => sph(50, 52, 30, '#2ec4b6', '#167d74') + `<path d="M30 64Q38 38 70 42Q62 68 30 64Z" fill="#ffd166"/><path d="M34 61Q48 46 66 45" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".8"/>` },
  { id: 'boliche', n: 'la bola de boliche', shape: 'esfera', svg: () => sph(50, 52, 40, '#7c5cff', '#3b2a9a') + `<circle cx="42" cy="38" r="5" fill="#2b2d6e"/><circle cx="56" cy="36" r="5" fill="#2b2d6e"/><circle cx="50" cy="52" r="6" fill="#2b2d6e"/>` },
  // cilindro
  { id: 'lata', n: 'la lata', shape: 'cilindro', svg: () => cyl(50, 20, 84, 26, 9, '#e63946', '#d0d6e8') + `<rect x="24" y="42" width="52" height="18" fill="#fff" opacity=".9"/><ellipse cx="50" cy="20" rx="8" ry="3" fill="#9aa5c7"/>` },
  { id: 'vela', n: 'la vela', shape: 'cilindro', svg: () => cyl(50, 36, 90, 17, 6, '#fff3c4', '#ffe9a0') + `<path d="M50 34V26" stroke="#2b2d6e" stroke-width="2.5"/><path d="M50 8q8 10 0 18q-8-8 0-18z" fill="#ff9f1c"/><path d="M50 15q3 5 0 9q-3-4 0-9z" fill="#ffe066"/>` },
  { id: 'tambor', n: 'el tambor', shape: 'cilindro', svg: () => cyl(50, 34, 80, 36, 12, '#ff6b6b', '#fff7e6') + `<path d="M14 40L26 76L38 44L50 80L62 44L74 76L86 40" stroke="#ffd166" stroke-width="3" fill="none"/><path d="M30 6L46 30M72 8L56 30" stroke="#a0693b" stroke-width="5" stroke-linecap="round"/>` },
  { id: 'rollo', n: 'el rollo de papel', shape: 'cilindro', svg: () => cyl(50, 22, 84, 26, 9, '#fff', '#f1f3fb') + `<ellipse cx="50" cy="22" rx="9" ry="3.5" fill="#c7cbe0"/><path d="M24.5 58A26 9 0 0 0 75.5 58" fill="none" stroke="#aeb6d4" stroke-width="2" stroke-dasharray="4 3"/>` },
  { id: 'pila', n: 'la pila', shape: 'cilindro', svg: () => cyl(50, 14, 88, 17, 6, '#2b2d6e', '#c7cbe0') + `<path d="M33 14V36A17 6 0 0 0 67 36V14A17 6 0 0 1 33 14Z" fill="#ffc233"/><text x="50" y="66" text-anchor="middle" font-family="Arial Black,Arial,sans-serif" font-weight="900" font-size="20" fill="#fff">+</text><path d="M43 7V14A7 2.6 0 0 0 57 14V7Z" fill="#9aa5c7"/><ellipse cx="50" cy="7" rx="7" ry="2.6" fill="#dfe3f2"/>` },
  // cono
  { id: 'helado', n: 'el cono de helado', shape: 'cono', svg: () => `<path d="M28 42L50 94L72 42Z" fill="#e9b872" ${OL}/><path d="M34 48L62 72M44 44L66 60M38 60L60 46M44 74L66 50" stroke="#c98b4d" stroke-width="2"/><circle cx="50" cy="34" r="22" fill="#ff9ecb"/><circle cx="50" cy="12" r="5" fill="#e63946"/>` },
  { id: 'gorro', n: 'el gorro de cumpleaños', shape: 'cono', svg: () => con(50, 12, 82, 28, 8, '#9b6bff') + `<circle cx="44" cy="44" r="4" fill="#ffd166"/><circle cx="58" cy="60" r="4" fill="#ffd166"/><circle cx="40" cy="70" r="4" fill="#ff7eb6"/><circle cx="50" cy="10" r="7" fill="#ff7eb6"/>` },
  { id: 'transito', n: 'el cono de tránsito', shape: 'cono', svg: () => `<rect x="14" y="80" width="72" height="10" rx="3" fill="#e0651a"/>` + con(50, 8, 82, 26, 7, '#ff8a3d') + `<path d="M42.3 30Q50 33 57.7 30L60.5 38Q50 42 39.5 38ZM35.2 50Q50 55 64.8 50L68.3 60Q50 66 31.7 60Z" fill="#fff"/>` },
  { id: 'bruja', n: 'el sombrero de bruja', shape: 'cono', svg: () => `<ellipse cx="50" cy="76" rx="44" ry="11" fill="#3b2a9a"/>` + con(50, 6, 74, 24, 7, '#5a3fe0') + `<path d="M27 66A24 7 0 0 0 73 66" stroke="#ffd166" stroke-width="6" fill="none"/>` },
  // prisma triangular
  { id: 'chocobarra', n: 'la barra de chocolate triangular', shape: 'prisma3', svg: () => prism3('#c98b4d', '#e0a86b', '#a0693b') + `<path d="M35.7 47L55.7 81M41.4 44L61.4 78" stroke="#6e4220" stroke-width="2.4" opacity=".55"/><path d="M47.1 41L68 30L88 64L67.1 75Z" fill="#ff5c7a" stroke="#fff" stroke-width="2" stroke-linejoin="round"/><path d="M53.7 37.5L73.7 71.5M61.3 33.5L81.3 67.5" stroke="#ffd166" stroke-width="2.6"/>` },
  { id: 'carpa3', n: 'la carpa de camping', shape: 'prisma3', svg: () => prism3('#7bc96f', '#a6e09b', '#4f9a44') + `<polygon points="30,84 40,84 30,62" fill="#2f6b4f"/><path d="M30 50V44" stroke="#8d5a2b" stroke-width="3"/>` },
  { id: 'queso', n: 'el trozo de queso', shape: 'prisma3', svg: () => prism3('#ffd166', '#ffe49a', '#e8b23a') + `<circle cx="28" cy="72" r="4" fill="#e8b23a"/><circle cx="62" cy="58" r="5" fill="#d9a12e"/><circle cx="72" cy="46" r="3" fill="#d9a12e"/>` },
  { id: 'prismaluz', n: 'el prisma de cristal', shape: 'prisma3', svg: () => `<path d="M2 40L28 66" stroke="#fff" stroke-width="3"/><path d="M58 70L96 78M58 72L96 86M58 74L96 94" stroke-width="3" stroke="#ff6b6b"/><path d="M58 72L96 86" stroke="#ffd166" stroke-width="3"/><path d="M58 74L96 94" stroke="#4ea8ff" stroke-width="3"/>` + prism3('#c3f1ec', '#e6fbf8', '#8fdcd3') },
  // pirámide de base cuadrada
  { id: 'egipto', n: 'la pirámide de Egipto', shape: 'piramide', svg: () => `<rect x="4" y="86" width="92" height="8" rx="4" fill="#f3d9a4"/>` + pyr('#ffd166', '#e8b23a') + `<path d="M31 45L51 51M22 62L52 72M72 40L52 52M80 58L52 72" stroke="#c99a2e" stroke-width="2"/>` },
  { id: 'cristal', n: 'el pisapapeles de cristal', shape: 'piramide', svg: () => pyr('#c3f1ec', '#8fdcd3') + `<path d="M50 10L52 92" stroke="#fff" stroke-width="3"/><polygon points="${starPts(24, 26, 8)}" fill="#ffd166"/>` },
  { id: 'torre', n: 'el techo de la torre', shape: 'piramide', svg: () => `<rect x="24" y="58" width="40" height="38" fill="#e8ecf8" stroke="#9aa5c7" stroke-width="2"/><rect x="38" y="70" width="12" height="16" rx="6" fill="#8bd3ff"/><g transform="translate(14 0) scale(.72 .7)">${pyr('#ff7eb6', '#e0529a')}</g>` },
  // pirámide de base triangular
  { id: 'dado4', n: 'el dado de cuatro caras', shape: 'piramide3', svg: () => tetra('#ff9ecb', '#e0529a') + `<text x="38" y="70" text-anchor="middle" font-family="Arial Black,Arial" font-weight="900" font-size="18" fill="#fff">4</text>` },
  { id: 'te', n: 'la bolsita de té', shape: 'piramide3', svg: () => `<path d="M50 10Q60 2 70 6" fill="none" stroke="#9aa5c7" stroke-width="2"/><rect x="68" y="2" width="14" height="10" rx="2" fill="#7bc96f"/>` + tetra('#f3e3c3', '#dcc69c') + `<circle cx="36" cy="66" r="3" fill="#7bc96f"/><circle cx="46" cy="76" r="3" fill="#4f9a44"/>` },
  { id: 'chocopir', n: 'el bombón de pirámide', shape: 'piramide3', svg: () => tetra('#94603a', '#6b4224') + `<path d="M50 10L34 87" stroke="#b07a4d" stroke-width="3"/>` },
  { id: 'adorno', n: 'el adorno de cristal', shape: 'piramide3', svg: () => `<path d="M50 10V2" stroke="#ffd166" stroke-width="3"/>` + tetra('#c9f1fa', '#8fdcef') + `<polygon points="${starPts(76, 24, 7)}" fill="#ffd166"/>` },
].map(o => ({ ...o, svg: o.svg() }));
const OBJS = Object.fromEntries([...OBJ, ...OBJ3].map(o => [o.id, o]));
const objSvg = o => `<svg viewBox="0 0 100 100">${o.svg}</svg>`;

/* figuras que NO son polígonos */
const NONPOLY = {
  circle: { hint: 'Esa es redonda, tiene una línea curva. Los polígonos tienen lados rectos.', svg: c => `<circle cx="100" cy="100" r="74" fill="${c}" stroke="#2b2d6e" stroke-opacity=".25" stroke-width="6"/>` },
  ellipse: { hint: 'Esa es curva, como un huevo. Los polígonos tienen lados rectos.', svg: c => `<ellipse cx="100" cy="100" rx="84" ry="54" fill="${c}" stroke="#2b2d6e" stroke-opacity=".25" stroke-width="6"/>` },
  blob: { hint: 'Esa tiene curvas por todos lados. Los polígonos tienen lados rectos.', svg: c => `<path d="M40 110C20 60 80 30 120 50C170 60 180 120 140 150C100 180 50 160 40 110Z" fill="${c}" stroke="#2b2d6e" stroke-opacity=".25" stroke-width="6"/>` },
  heart: { hint: 'Esa tiene curvas. Los polígonos tienen lados rectos.', svg: c => `<path d="M100 165C20 110 30 40 78 40C95 40 100 55 100 55C100 55 105 40 122 40C170 40 180 110 100 165Z" fill="${c}" stroke="#2b2d6e" stroke-opacity=".25" stroke-width="6" stroke-linejoin="round"/>` },
  open: { hint: 'Esa figura está abierta, no se cierra. Los polígonos son figuras cerradas.', svg: c => `<path d="M40 160V50H160V125" fill="none" stroke="${c}" stroke-width="14" stroke-linecap="round" stroke-linejoin="round"/><path d="M40 160V50H160V125" fill="none" stroke="#2b2d6e" stroke-opacity=".2" stroke-width="3" stroke-linecap="round"/>` },
};
const NPKEYS = Object.keys(NONPOLY);
const COLORS = ['#ff6b6b', '#ffb703', '#2ec4b6', '#4ea8ff', '#9b6bff', '#ff7eb6'];

/* =========================================================
   Motor 3D: cuerpos que se pueden girar con el dedo
   ========================================================= */
const MESH = (() => {
  const m = {}, N = 36;
  const box = (w, h, d, sh) => {
    const v = [[-w, -h, -d], [w, -h, -d], [w, h, -d], [-w, h, -d], [-w, -h, d], [w, -h, d], [w, h, d], [-w, h, d]];
    const F = [[0, 1, 2, 3], [4, 5, 6, 7], [0, 3, 7, 4], [1, 2, 6, 5], [3, 2, 6, 7], [0, 1, 5, 4]];
    return { v, f: F.map((f, g) => ({ v: f, g })), groups: sh.map(s => ({ flat: true, shape: s })) };
  };
  const ring = (r, y) => Array.from({ length: N }, (_, i) => { const a = i / N * Math.PI * 2; return [r * Math.cos(a), y, r * Math.sin(a)]; });
  const idx = (k = 0) => Array.from({ length: N }, (_, i) => i + k);
  m.cubo = box(1, 1, 1, Array(6).fill('sq'));
  // prisma rectangular: 2 cuadrados en las puntas y 4 rectángulos iguales alrededor
  m.caja = box(1.45, .72, .72, ['rect', 'rect', 'sq', 'sq', 'rect', 'rect']);
  m.caja.compText = '2 cuadrados en las puntas y 4 rectángulos alrededor';
  m.cubo.compText = 'todas son cuadrados iguales';
  m.piramide = { v: [[-1, -.8, -1], [1, -.8, -1], [1, -.8, 1], [-1, -.8, 1], [0, 1.25, 0]],
    f: [{ v: [0, 1, 2, 3], g: 0 }, { v: [0, 1, 4], g: 1 }, { v: [1, 2, 4], g: 2 }, { v: [2, 3, 4], g: 3 }, { v: [3, 0, 4], g: 4 }],
    groups: [{ flat: true, shape: 'sq' }, ...[1, 2, 3, 4].map(() => ({ flat: true, shape: 'tri' }))] };
  {
    const b = [90, 210, 330].map(a => [1.2 * Math.cos(a * Math.PI / 180), -.75, 1.2 * Math.sin(a * Math.PI / 180)]);
    m.piramide3 = { v: [...b, [0, 1.25, 0]], f: [{ v: [0, 1, 2], g: 0 }, { v: [0, 1, 3], g: 1 }, { v: [1, 2, 3], g: 2 }, { v: [2, 0, 3], g: 3 }],
      groups: [0, 1, 2, 3].map(() => ({ flat: true, shape: 'tri' })) };
  }
  {
    const T = [[.95, 0], [-.7, 1], [-.7, -1]], v = [...T.map(([y, z]) => [-1.3, y, z]), ...T.map(([y, z]) => [1.3, y, z])];
    m.prisma3 = { v, f: [{ v: [0, 1, 2], g: 0 }, { v: [3, 4, 5], g: 1 }, { v: [0, 1, 4, 3], g: 2 }, { v: [1, 2, 5, 4], g: 3 }, { v: [2, 0, 3, 5], g: 4 }],
      groups: [{ flat: true, shape: 'tri' }, { flat: true, shape: 'tri' }, ...[2, 3, 4].map(() => ({ flat: true, shape: 'rect' }))] };
  }
  {
    const f = [{ v: idx(), g: 0 }, { v: idx(N), g: 1 }];
    for (let i = 0; i < N; i++) { const j = (i + 1) % N; f.push({ v: [i, j, j + N, i + N], g: 2 }); }
    m.cilindro = { v: [...ring(.95, 1), ...ring(.95, -1)], f, groups: [{ flat: true, shape: 'circ' }, { flat: true, shape: 'circ' }, { flat: false }] };
  }
  {
    const f = [{ v: idx(), g: 0 }];
    for (let i = 0; i < N; i++) f.push({ v: [i, (i + 1) % N, N], g: 1 });
    m.cono = { v: [...ring(1.05, -.9), [0, 1.3, 0]], f, groups: [{ flat: true, shape: 'circ' }, { flat: false }] };
  }
  {
    const v = [], f = [], LA = 14, LO = 26, r = 1.15;
    for (let a = 0; a <= LA; a++) { const th = a / LA * Math.PI; for (let o = 0; o < LO; o++) { const ph = o / LO * Math.PI * 2; v.push([r * Math.sin(th) * Math.cos(ph), r * Math.cos(th), r * Math.sin(th) * Math.sin(ph)]); } }
    for (let a = 0; a < LA; a++) for (let o = 0; o < LO; o++) {
      const o2 = (o + 1) % LO, i1 = a * LO + o, i2 = a * LO + o2, i3 = (a + 1) * LO + o2, i4 = (a + 1) * LO + o;
      f.push({ v: a === 0 ? [i1, i3, i4] : a === LA - 1 ? [i1, i2, i3] : [i1, i2, i3, i4], g: 0 });
    }
    m.esfera = { v, f, groups: [{ flat: false }] };
  }
  /* topología: aristas = donde se juntan dos caras distintas; vértices = donde se juntan 3 o más caras */
  for (const id in m) {
    const M = m[id], seg = new Map(), vg = M.v.map(() => new Set());
    M.vf = M.v.map(() => []);
    M.f.forEach((f, fi) => f.v.forEach((a, k) => {
      const b = f.v[(k + 1) % f.v.length], key = Math.min(a, b) + '-' + Math.max(a, b);
      if (!seg.has(key)) seg.set(key, { a, b, f: [] });
      seg.get(key).f.push(fi); vg[a].add(f.g); M.vf[a].push(fi);
    }));
    const ar = new Map();
    for (const s of seg.values()) {
      if (s.f.length !== 2) continue;
      const g1 = M.f[s.f[0]].g, g2 = M.f[s.f[1]].g; if (g1 === g2) continue;
      const k = Math.min(g1, g2) + '-' + Math.max(g1, g2);
      if (!ar.has(k)) ar.set(k, []); ar.get(k).push(s);
    }
    M.edges = [...ar.values()];
    M.verts = M.v.map((_, i) => i).filter(i => vg[i].size >= 3);
  }
  m.cono.verts = [m.cono.v.length - 1]; // la punta del cono también es un vértice
  return m;
})();
const SHAPE_PL = { tri: ['triángulo', 'triángulos'], sq: ['cuadrado', 'cuadrados'], rect: ['rectángulo', 'rectángulos'], circ: ['círculo', 'círculos'] };
const listY = a => a.length > 1 ? a.slice(0, -1).join(', ') + ' y ' + a[a.length - 1] : a[0] || '';
/* conteos de un cuerpo, para que isla, lección, pintar y desafío digan siempre lo mismo */
function stats(id) {
  const M = MESH[id], flat = M.groups.filter(g => g.flat), curved = M.groups.length - flat.length;
  const cnt = {}; flat.forEach(g => cnt[g.shape] = (cnt[g.shape] || 0) + 1);
  const parts = Object.keys(cnt).map(k => `${cnt[k]} ${SHAPE_PL[k][cnt[k] > 1 ? 1 : 0]}`);
  const all = Object.keys(cnt).length === 1 && flat.length > 1 ? `todas son ${SHAPE_PL[Object.keys(cnt)[0]][1]}` : listY(parts);
  return { caras: flat.length, curved, aristas: M.edges.length, vertices: M.verts.length, comp: M.compText || all, list: listY(parts), cnt, poly: !curved };
}
const caraTxt = n => `${n} ${n === 1 ? 'cara' : 'caras'}`;
function facesSentence(B) {
  const s = stats(B.id);
  if (s.poly) return `${caraTxt(s.caras)}: ${s.comp}`;
  if (!s.caras) return 'no tiene caras planas, es toda curva';
  return `${s.caras} ${s.caras === 1 ? 'cara plana' : 'caras planas'} (${s.list}) y 1 parte curva`;
}
function chipsFor(B) {
  const s = stats(B.id), v = n => `${n} ${n === 1 ? 'vértice' : 'vértices'}`, a = n => `${n} ${n === 1 ? 'arista' : 'aristas'}`;
  return s.poly ? [caraTxt(s.caras), a(s.aristas), v(s.vertices)]
    : [s.caras ? `${s.caras} ${s.caras === 1 ? 'cara plana' : 'caras planas'} + curva` : 'Toda curva', a(s.aristas), v(s.vertices)];
}
const hexRgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const LIGHT = (() => { const v = [-.45, .65, .75], m = Math.hypot(...v); return v.map(x => x / m); })();
/* color fijo para cada tipo de cara: así la niña asocia "rojo = triángulo" en todas las actividades */
const FACECOL = { tri: '#ff6b6b', sq: '#ffc233', rect: '#2ec4b6', circ: '#9b6bff', curva: '#4ea8ff' };
const faceKey = G => G.flat ? G.shape : 'curva';

/* hl: { faces: Map grupo→número, edges: Map arista→número, verts: Map vértice→número } */
function view3D(cv, id, { interactive = false, painted = null, blank = false, hl = null, onTap = null } = {}) {
  const M = MESH[id], base = hexRgb(blank ? '#eef0f8' : FIG[id].c), ctx = cv.getContext('2d');
  let yaw = .7 + Math.random() * .4, pitch = .42, drag = null, idle = 999, faces = [], vis = [], W = 0, H = 0, dpr = 1;
  const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  if (interactive) {
    cv.addEventListener('pointerdown', e => { drag = { x: e.clientX, y: e.clientY, yaw, pitch, moved: false }; cv.setPointerCapture(e.pointerId); });
    cv.addEventListener('pointermove', e => {
      if (!drag) return;
      const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
      if (Math.hypot(dx, dy) > 7) drag.moved = true;
      yaw = drag.yaw + dx * .012; pitch = Math.max(-1.2, Math.min(1.2, drag.pitch + dy * .012)); idle = 0;
    });
    cv.addEventListener('pointerup', e => {
      if (!drag) return;
      const d = drag; drag = null; idle = 0;
      if (!d.moved && onTap) { const r = cv.getBoundingClientRect(); onTap(hit((e.clientX - r.left) * dpr, (e.clientY - r.top) * dpr)); }
    });
    cv.addEventListener('pointercancel', () => { drag = null; });
  }
  function hit(x, y) {
    for (let i = faces.length - 1; i >= 0; i--) {
      const p = faces[i].p; let ins = false;
      for (let a = 0, b = p.length - 1; a < p.length; b = a++)
        if ((p[a][1] > y) !== (p[b][1] > y) && x < (p[b][0] - p[a][0]) * (y - p[a][1]) / (p[b][1] - p[a][1]) + p[a][0]) ins = !ins;
      if (ins) return faces[i].g;
    }
    return null;
  }
  const badge = (x, y, txt, col) => {
    const r = 11 * dpr;
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fillStyle = '#fff'; ctx.fill();
    ctx.lineWidth = 2.5 * dpr; ctx.strokeStyle = col; ctx.setLineDash([]); ctx.stroke();
    ctx.fillStyle = '#2b2d6e'; ctx.font = `800 ${13 * dpr}px "Baloo 2",Arial`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(txt, x, y + dpr);
  };
  function draw() {
    dpr = Math.min(2, devicePixelRatio || 1);
    const w = Math.round(cv.clientWidth * dpr), h = Math.round(cv.clientHeight * dpr);
    if (w !== W || h !== H) { W = cv.width = w; H = cv.height = h; }
    if (!W || !H) return;
    ctx.clearRect(0, 0, W, H);
    const cy = Math.cos(yaw), sy = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch), D = 8, sc = Math.min(W, H) * .25, ox = W / 2, oy = H / 2 - sc * .05;
    const R = M.v.map(([x, y, z]) => {
      const x1 = x * cy + z * sy, z1 = -x * sy + z * cy, y2 = y * cp - z1 * sp, z2 = y * sp + z1 * cp, s = D / (D - z2);
      return { q: [x1, y2, z2], s: [ox + x1 * s * sc, oy - y2 * s * sc] };
    });
    ctx.setLineDash([]);
    ctx.fillStyle = 'rgba(43,45,110,.13)'; ctx.beginPath(); ctx.ellipse(ox, oy + sc * 1.5, sc * 1.05, sc * .2, 0, 0, Math.PI * 2); ctx.fill();
    faces = []; vis = M.f.map(() => false);
    M.f.forEach((f, fi) => {
      const P = f.v.map(i => R[i]);
      const ctr = [0, 1, 2].map(k => P.reduce((a, p) => a + p.q[k], 0) / P.length);
      let n = cross(sub(P[1].q, P[0].q), sub(P[2].q, P[0].q));
      if (dot(n, ctr) < 0) n = n.map(v => -v);
      const m = Math.hypot(...n); if (m < 1e-9) return; n = n.map(v => v / m);
      if (dot(n, [-ctr[0], -ctr[1], D - ctr[2]]) <= 0) return;
      vis[fi] = true;
      const lum = .5 + .5 * Math.max(0, dot(n, LIGHT));
      const col = painted && painted.get(f.g);
      const rgb = (col ? hexRgb(col) : base).map(v => Math.round(v * lum + 255 * (1 - lum) * .12));
      faces.push({ p: P.map(p => p.s), z: ctr[2], g: f.g, rgb, flat: M.groups[f.g].flat });
    });
    faces.sort((a, b) => a.z - b.z);
    ctx.lineJoin = 'round';
    for (const F of faces) {
      ctx.beginPath(); F.p.forEach((q, i) => i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1])); ctx.closePath();
      const fs = `rgb(${F.rgb})`; ctx.fillStyle = fs; ctx.fill();
      if (F.flat) { ctx.strokeStyle = 'rgba(43,45,110,.5)'; ctx.lineWidth = 2.5 * dpr; } else { ctx.strokeStyle = fs; ctx.lineWidth = 1.2 * dpr; }
      ctx.stroke();
    }
    if (!hl) return;
    /* números sobre las caras */
    if (hl.faces) hl.faces.forEach((num, g) => {
      const fs = faces.filter(F => F.g === g); if (!fs.length) return;
      const pts = fs.flatMap(F => F.p);
      badge(pts.reduce((a, p) => a + p[0], 0) / pts.length, pts.reduce((a, p) => a + p[1], 0) / pts.length, num, '#2b2d6e');
    });
    /* aristas: las ocultas van punteadas */
    if (hl.edges) hl.edges.forEach((num, ei) => {
      const segs = M.edges[ei];
      segs.forEach(s => {
        const seen = s.f.some(fi => vis[fi]);
        ctx.setLineDash(seen ? [] : [6 * dpr, 6 * dpr]); ctx.globalAlpha = seen ? 1 : .55;
        ctx.strokeStyle = '#ff3d7f'; ctx.lineWidth = 6 * dpr; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(...R[s.a].s); ctx.lineTo(...R[s.b].s); ctx.stroke();
      });
      ctx.globalAlpha = 1; ctx.setLineDash([]);
      const s = segs[segs.length >> 1], mx = (R[s.a].s[0] + R[s.b].s[0]) / 2, my = (R[s.a].s[1] + R[s.b].s[1]) / 2;
      if (s.f.some(fi => vis[fi])) badge(mx, my, num, '#ff3d7f');
    });
    /* vértices */
    if (hl.verts) hl.verts.forEach((num, vi) => {
      const seen = M.vf[vi].some(fi => vis[fi]), [x, y] = R[vi].s;
      ctx.globalAlpha = seen ? 1 : .45;
      ctx.beginPath(); ctx.arc(x, y, 9 * dpr, 0, Math.PI * 2); ctx.fillStyle = '#ffd166'; ctx.fill();
      ctx.lineWidth = 3 * dpr; ctx.strokeStyle = '#2b2d6e'; ctx.stroke();
      ctx.globalAlpha = 1;
      if (seen) badge(x + 16 * dpr, y - 16 * dpr, num, '#e09a00');
    });
  }
  (function loop() {
    if (!cv.isConnected) return;
    if (!drag && ++idle > 90) yaw += .009;
    draw(); requestAnimationFrame(loop);
  })();
  return { visibleGroups: () => new Set(faces.map(F => F.g)) };
}
const mount3D = root => $$('canvas[data-mesh]', root).forEach(c => { if (!c.dataset.on) { c.dataset.on = 1; view3D(c, c.dataset.mesh, { interactive: c.classList.contains('grab') }); } });
const c3 = (id, cls = '') => `<canvas class="c3d ${cls}" data-mesh="${id}"></canvas>`;

/* =========================================================
   Audio y voz
   ========================================================= */
let AC;
function ac() {
  if (!AC) { try { AC = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { } }
  if (AC && AC.state === 'suspended') AC.resume();
  return AC;
}
function tone(f, t0, dur, type = 'triangle', vol = .16) {
  const c = ac(); if (!c || !save.fx) return;
  const o = c.createOscillator(), g = c.createGain(), t = c.currentTime + t0;
  o.type = type; o.frequency.value = f;
  g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + .02); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
  o.connect(g).connect(c.destination); o.start(t); o.stop(t + dur + .05);
}
const sfx = {
  pop() { tone(620, 0, .1) },
  tap(n = 0) { tone(420 + n * 55, 0, .16) },
  ok() { [523, 659, 784].forEach((f, i) => tone(f, i * .09, .25)) },
  bad() { tone(230, 0, .16, 'sawtooth', .06); tone(185, .12, .2, 'sawtooth', .06) },
  win() { [523, 659, 784, 1046, 784, 1046, 1318].forEach((f, i) => tone(f, i * .1, .32)) },
  star() { [880, 1175, 1568].forEach((f, i) => tone(f, i * .08, .3, 'sine', .14)) },
};

let voice = null;
function pickVoice() {
  if (!('speechSynthesis' in window)) return;
  /* la mejor voz en español de cada dispositivo: primero el acento (Chile y Latinoamérica),
     luego la calidad (voces "naturales", "neuronales" o "online" suenan mucho mejor que las básicas) */
  const accent = ['es-cl', 'es-419', 'es-us', 'es-mx', 'es-ar', 'es-co', 'es-es'];
  const score = v => {
    const lang = v.lang.replace('_', '-').toLowerCase(), i = accent.indexOf(lang), nm = v.name.toLowerCase();
    return (i < 0 ? 0 : 20 - i * 2) + (/natural|neural|premium|enhanced|online|google/.test(nm) ? 40 : 0) + (/compact|espeak/.test(nm) ? -30 : 0);
  };
  const es = speechSynthesis.getVoices().filter(v => v.lang.toLowerCase().startsWith('es'));
  voice = es.sort((a, b) => score(b) - score(a))[0] || null;
}
if ('speechSynthesis' in window) { speechSynthesis.onvoiceschanged = pickVoice; pickVoice(); }
/* lo que se escribe no siempre se lee bien: la voz del aparato adivina las abreviaturas («AM» sonaba «ames», la hora o
   un «m» suelto podían sonar como «mañana»). vozTxt traduce lo escrito a cómo se dice; el texto en pantalla no cambia.
   La revisa docs/pruebas-pantallas/voz.js (busca lo que la voz podría leer mal en todos los textos de la app). */
/* el 1 delante de lo que se cuenta: «1 cubo» se dice «un cubo» y «1 goma», «una goma»; lo mismo 21, 31… («veintiún cubos»,
   «veintiuna gomas»). Regla de la RAE (Diccionario panhispánico de dudas, «uno»). Si se cuenta algo nuevo, agregarlo a la
   lista: voz.js avisa cuando aparece «1 + palabra» que no está aquí. */
const UNO_EL = 'cubos?|cubitos?|clips?|pasos?|días?|mes|meses|años?|minutos?|pesos?|metros?|centímetros?|kilos?|cuadrados?|círculos?|triángulos?|rectángulos?|saltos?|grupos?|lados?|vértices?|dulces?|bloques?|palitos?|puntos?|stickers?|juegos?|capítulos?|niños?',
  UNO_LA = 'horas?|gomas?|centenas?|decenas?|unidad|unidades|vez|veces|partes?|caras?|bicicletas?|semanas?|aristas?|puntas?|ruedas?|pesas?|barras?|placas?|fichas?|figuras?|estrellas?|respuestas?|islas?|manos?|medallas?|preguntas?';
const DEC_UN = ['', '', 'veinti', 'treinta y ', 'cuarenta y ', 'cincuenta y ', 'sesenta y ', 'setenta y ', 'ochenta y ', 'noventa y '],
  CEN_UN = ['', 'ciento ', 'doscient_s ', 'trescient_s ', 'cuatrocient_s ', 'quinient_s ', 'seiscient_s ', 'setecient_s ', 'ochocient_s ', 'novecient_s '];
const unoTxt = (n, fem) => { const d = Math.floor(n / 10) % 10; return CEN_UN[Math.floor(n / 100)].replace('_', fem ? 'a' : 'o') + DEC_UN[d] + (fem ? 'una' : d === 2 ? 'ún' : 'un'); };
const conUno = t => [[UNO_EL, false], [UNO_LA, true]].reduce((s, [l, fem]) => s.replace(new RegExp(`(^|[^\\d:.,/])(\\d{0,2}1)(?= (?:${l})(?![a-záéíóúñ]))`, 'gi'), (m, a, n) => +n % 100 === 11 ? m : a + unoTxt(+n, fem)), t);
const vozTxt = t => conUno(String(t)
  .replace(/\$\s?(\d+)/g, (_, n) => `${n} ${n === '1' ? 'peso' : 'pesos'}`)                        // $45 → 45 pesos (no «dólares»)
  .replace(/\b(\d{1,2}):(\d{2})\b/g, (_, h, m) => `${+h === 1 ? 'una' : h} ${m === '00' ? 'en punto' : m === '30' ? 'y media' : 'y ' + +m}`) // 9:00 → 9 en punto · 1:30 → una y media
  .replace(/\b([Ll]a) 1\b/g, '$1 una')                                                            // desde la 1 → desde la una
  .replace(/\b1 de (?=enero|febrero|marzo|abril|mayo|junio|julio|agosto|septiembre|octubre|noviembre|diciembre)/g, 'primero de ') // 1 de mayo → primero de mayo
  .replace(/\b(\d+)\s?kg\b/g, (_, n) => `${n} ${n === '1' ? 'kilo' : 'kilos'}`)                    // 1 kg → un kilo
  .replace(/\bAM\b/g, 'a eme').replace(/\bPM\b/g, 'pe eme')                                       // AM se leía «ames»
  .replace(/\b(\d+)\s?cm\b/g, (_, n) => `${n} ${n === '1' ? 'centímetro' : 'centímetros'}`)       // 5 cm → 5 centímetros
  .replace(/\b(\d+)\s?m\b(?![a-záéíóúñ])/gi, (_, n) => `${n} ${n === '1' ? 'metro' : 'metros'}`)  // 3 m → 3 metros (no «mañana»)
  .replace(/\bcm\b/g, 'centímetros').replace(/(\d)\s?·\s?(\d)/g, '$1 por $2')                    // 2 · 3 → 2 por 3
  .replace(/\b(\d{1,2})\/(\d{1,2})\/(\d{2,4})\b/g, (_, d, m, y) => `${+d}, barra, ${+m}, barra, ${y}`)
  .replace(/(\d)\s*:\s+(?=¡?\d)/g, '$1. ')                                                       // «suma 5: 10, 15» se leía «5 y 10 de la mañana»
  .replace(/\bNO\b/g, 'no').replace(/…/g, '.'));                                               // ¿Cuál NO es…? (mayúsculas: podría deletrear)
/* algunos navegadores no dejan hablar a una página hasta que la tocan (al abrir la app o al recargarse por una
   actualización); otros sí (en el celular de la dueña Poli hablaba al abrir). Poli intenta hablar siempre al tiro; si
   la página aún no se ha tocado, lo dicho queda guardado y, si la voz no alcanzó a partir, lo dice con el primer toque
   (si ese toque no lo hizo decir otra cosa: la tarjeta del niño lleva al mapa y ahí Poli dice lo suyo) */
let hablaPend = '';
const puedeHablar = () => !navigator.userActivation || navigator.userActivation.hasBeenActive;
{ const alTocar = () => setTimeout(() => {
    if (!puedeHablar()) return;
    removeEventListener('pointerup', alTocar, true); removeEventListener('keyup', alTocar, true); removeEventListener('click', alTocar, true);
    const t = hablaPend; hablaPend = '';
    if (t && t === lastSay && !speechSynthesis.speaking) speak(t);
  }, 60);
  addEventListener('pointerup', alTocar, true); addEventListener('keyup', alTocar, true); addEventListener('click', alTocar, true); }
function speak(text) {
  if (!save.voice || !('speechSynthesis' in window)) return;
  hablaPend = puedeHablar() ? '' : text;
  try {
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(vozTxt(text));
    u.lang = voice ? voice.lang : 'es-ES'; if (voice) u.voice = voice;
    u.rate = 1.12; u.pitch = 1.15;
    const el = $('#poli'); el.classList.add('talk');
    u.onstart = () => { if (hablaPend === text) hablaPend = ''; }; // la voz partió: el primer toque no lo repite
    u.onend = u.onerror = () => el.classList.remove('talk');
    speechSynthesis.speak(u);
    setTimeout(() => el.classList.remove('talk'), Math.min(9000, 600 + text.length * 60));
  } catch (e) { }
}

/* =========================================================
   Poli, la mascota
   ========================================================= */
const POLI_SVG = `
<svg viewBox="0 0 120 140" aria-hidden="true">
 <defs>
  <linearGradient id="pg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#a98bff"/><stop offset="1" stop-color="#7c5cff"/></linearGradient>
 </defs>
 <ellipse cx="42" cy="132" rx="15" ry="7" fill="#5a3fe0"/><ellipse cx="78" cy="132" rx="15" ry="7" fill="#5a3fe0"/>
 <g class="armL"><ellipse cx="17" cy="100" rx="9" ry="15" fill="#8d6dff" transform="rotate(18 17 100)"/></g>
 <g class="armR"><ellipse cx="103" cy="100" rx="9" ry="15" fill="#8d6dff" transform="rotate(-18 103 100)"/></g>
 <g class="body">
  <polygon points="22,56 28,16 52,40" fill="#8d6dff" stroke="#6a49f0" stroke-width="3" stroke-linejoin="round"/>
  <polygon points="98,56 92,16 68,40" fill="#8d6dff" stroke="#6a49f0" stroke-width="3" stroke-linejoin="round"/>
  <polygon points="30,48 33,27 45,40" fill="#ffb3d9"/><polygon points="90,48 87,27 75,40" fill="#ffb3d9"/>
  <ellipse cx="60" cy="86" rx="44" ry="46" fill="url(#pg)" stroke="#6a49f0" stroke-width="3"/>
  <ellipse cx="60" cy="102" rx="27" ry="26" fill="#d8ccff"/>
  <g class="eyes">
   <ellipse cx="44" cy="72" rx="11" ry="12.5" fill="#fff"/><ellipse cx="76" cy="72" rx="11" ry="12.5" fill="#fff"/>
   <circle cx="46" cy="74" r="6.4" fill="#2b2d6e"/><circle cx="74" cy="74" r="6.4" fill="#2b2d6e"/>
   <circle cx="48.4" cy="71.4" r="2.4" fill="#fff"/><circle cx="76.4" cy="71.4" r="2.4" fill="#fff"/>
  </g>
  <circle cx="30" cy="88" r="6.5" fill="#ff8fc0" opacity=".75"/><circle cx="90" cy="88" r="6.5" fill="#ff8fc0" opacity=".75"/>
  <g class="mouth"><path d="M50 88Q60 102 70 88Q60 93 50 88Z" fill="#7a2a55" stroke="#2b2d6e" stroke-width="2.6" stroke-linejoin="round"/></g>
  <polygon points="60,38 40,28 40,48" fill="#ff6bb0" stroke="#e0529a" stroke-width="2.6" stroke-linejoin="round" transform="translate(-2 -6) rotate(-8 60 38)"/>
  <polygon points="60,38 80,28 80,48" fill="#ff6bb0" stroke="#e0529a" stroke-width="2.6" stroke-linejoin="round" transform="translate(2 -6) rotate(8 60 38)"/>
  <circle cx="60" cy="33" r="6" fill="#ffd166" stroke="#e09a00" stroke-width="2.4"/>
 </g>
</svg>`;
let lastSay = '';
/* tregua(ms): durante ese tiempo no pasa ningún toque (ni el clic que sigue al dedo que saltó la espera de Poli), salvo en la
   cabecera y la barra de Poli (volver, volumen). La usa afterSay */
let treguaHasta = 0, tragaClic = 0;
/* además, el clic de ESE mismo toque se ignora aunque el dedo quede apoyado más rato (hasta 2 s) */
const tregua = ms => { treguaHasta = Date.now() + ms; tragaClic = Date.now() + 2000; };
for (const ev of ['pointerdown', 'pointerup', 'click', 'touchend'])
  addEventListener(ev, e => {
    if (e.target.closest?.('#bar,#dock')) return;
    const clicDelToque = ev === 'click' && Date.now() < tragaClic;
    if (ev === 'click') tragaClic = 0;
    if (ev === 'pointerup' && tragaClic) tragaClic = Math.min(tragaClic, Date.now() + 350); // el clic llega justo después de levantar el dedo
    if (Date.now() < treguaHasta || clicDelToque) { e.stopPropagation(); if (ev === 'click') e.preventDefault(); }
  }, true);
/* pasa a lo siguiente recién cuando Poli terminó de hablar (o, con el sonido apagado, cuando hubo tiempo de leer),
   para no cortar explicaciones como "¡Sí! 12 + 2 = 14". Tocar la pantalla salta la espera.
   node: si deja de estar en pantalla (Volver), no hace nada */
function afterSay(fn, node) {
  const t0 = Date.now(), read = Math.min(5000, 900 + lastSay.length * 35);
  const voiceOn = () => save.voice && 'speechSynthesis' in window && speechSynthesis.getVoices().length > 0;
  const talking = () => speechSynthesis.speaking || speechSynthesis.pending;
  let quietSince = 0, gone = false;
  const go2 = () => { if (gone) return; gone = true; removeEventListener('pointerdown', skip, true); if (!node || node.isConnected) fn(); };
  /* el toque que salta la espera no debe caer en la pantalla nueva (pendiente 8): la pantalla siguiente se dibuja al apoyar
     el dedo y el clic que llega al levantarlo marcaba la respuesta que quedó debajo; con dos toques rápidos, el segundo
     elegía. Por eso, después de saltar, se ignoran los toques durante 0,4 s (lo que se ve no cambia) */
  const skip = e => { if (Date.now() - t0 > 350 && !e.target.closest('#bar,#dock')) { e.stopPropagation(); go2(); tregua(400); } };
  addEventListener('pointerdown', skip, true);
  const tick = () => {
    if (gone) return;
    if (node && !node.isConnected) { gone = true; removeEventListener('pointerdown', skip, true); return; }
    const t = Date.now() - t0;
    if (voiceOn() && talking()) quietSince = 0; else quietSince ||= Date.now();
    // con voz: espera a que termine + 0,3 s; sin voz: el tiempo de leer el mensaje
    const done = voiceOn() && t > 500 ? quietSince && Date.now() - quietSince > 300 && t > 900 : t > read;
    if (done || t > 15000) go2(); else setTimeout(tick, 120);
  };
  setTimeout(tick, 300);
}
const esc2 = t => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'), sinColor = t => String(t).replace(/\{\d\|([^}]+)\}/g, '$1');
const poli = {
  say(t, talk = true) {
    /* {1|día}: esa parte va con el color 1 en la burbuja (el mismo que en la pantalla: .nc1, .nc2, .nc3); la voz dice solo «día» */
    const bt = $('#bubbleText'), col = /\{\d\|/.test(t); if (col) bt.innerHTML = esc2(t).replace(/\{(\d)\|([^}]+)\}/g, '<b class="nc$1">$2</b>');
    t = sinColor(t); lastSay = t; if (!col) bt.textContent = t;
    const b = $('#bubble'); b.classList.remove('pop'); void b.offsetWidth; b.classList.add('pop');
    if (talk) speak(t);
  },
  anim(cls) { const p = $('#poli'); p.classList.remove('cheer', 'oops'); void p.offsetWidth; p.classList.add(cls); setTimeout(() => p.classList.remove(cls), 900); },
  cheer(t) { this.anim('cheer'); if (t) this.say(t); },
  oops(t) { this.anim('oops'); if (t) this.say(t); },
};

function confetti(count = 110) {
  const cv = $('#confetti'), cx = cv.getContext('2d');
  cv.width = innerWidth; cv.height = innerHeight;
  const parts = Array.from({ length: count }, () => ({
    x: innerWidth / 2 + (Math.random() - .5) * 240, y: innerHeight * .62, vx: (Math.random() - .5) * 15, vy: -Math.random() * 17 - 6,
    r: Math.random() * 6, vr: (Math.random() - .5) * .3, s: 8 + Math.random() * 12, n: 3 + (Math.random() * 6 | 0), c: COLORS[Math.random() * 6 | 0]
  }));
  let f = 0;
  (function tick() {
    cx.clearRect(0, 0, cv.width, cv.height);
    parts.forEach(p => {
      p.vy += .45; p.x += p.vx; p.y += p.vy; p.vx *= .99; p.r += p.vr;
      cx.save(); cx.translate(p.x, p.y); cx.rotate(p.r); cx.fillStyle = p.c; cx.beginPath();
      for (let i = 0; i < p.n; i++) { const a = i / p.n * Math.PI * 2; cx.lineTo(Math.cos(a) * p.s, Math.sin(a) * p.s); }
      cx.closePath(); cx.fill(); cx.restore();
    });
    if (++f < 140) requestAnimationFrame(tick); else cx.clearRect(0, 0, cv.width, cv.height);
  })();
}

/* =========================================================
   Navegación y marco
   ========================================================= */
let cur = { name: 'welcome' };
const scr = () => $('#screen');
const isIntro = id => Object.values(CH).some(C => C.intro === id);

/* capítulos que usan el «escenario» (entrega 3.1, ver css/style.css): la zona de juego crece con el espacio disponible.
   Se encienden de a uno, después de revisarlos en todos los tamaños */
const STAGE_CH = [1, 2, 3, 4, 5, 6];
const curChapter = () => cur.name === 'challenge' ? cur.ch : FIG[cur.id] ? FIG[cur.id].ch || Object.keys(CH).find(k => CH[k].figs.some(F => F.id === cur.id)) : Object.keys(CH).find(k => CH[k].intro === cur.id); // (las figuras de los capítulos 1 a 3 no traen su capítulo)
function go(name, params = {}) { sfx.pop(); cur = { name, ...params }; refreshPoli(); render(); }
/* a dónde lleva la flecha ‹ de cada pantalla. El mapa no tiene flecha: tiene la casita (askHome).
   Lo del niño vuelve al mapa; los detalles de premios (stickers, medallas, ropa) vuelven a Mis premios */
const backTarget = () => ({ island: ['map'], lesson: isIntro(cur.id) ? ['map'] : ['island', { id: cur.id }], build: ['island', { id: cur.id }], paint: ['island', { id: cur.id }], hunt: ['island', { id: cur.id }], game: ['island', { id: cur.id }], challenge: ['map'], workshop: ['map'], repaso: ['map'],
  premios: ['map'], album: ['premios'], medallas: ['premios'], ropa: ['premios'], avance: cur.elige ? ['avance', { ch: cur.ch }] : ['map'],
  adultos: adultBack(), news: cur.from === 'adultos' ? ['adultos', { ok: true, sec: 'news', from: cur.afrom }] : [cur.from || 'welcome'] }[cur.name]);
function setAction(label, fn, enabled = true, cls = '') {
  const b = $('#action');
  if (!label) { b.hidden = true; return; }
  b.hidden = false; b.className = 'btn ' + cls; b.textContent = label; b.disabled = !enabled;
  b.onclick = () => { sfx.pop(); fn(); };
}
const enableAction = () => { $('#action').disabled = false; };
/* el contador de estrellas es un botón: lleva a Mis premios (con «›» y un saltito de vez en cuando para invitar a tocarlo) */
/* no sale mientras se juega o se aprende (dueña, 24-12: «la cantidad de cosas que hay en la pantalla nos molesta»): queda en el mapa, en la isla y en Mis premios */
const NOSTARS = ['welcome', 'adultos', 'news', 'lesson', 'game', 'build', 'paint', 'hunt', 'challenge', 'workshop', 'repaso'];
function refreshStars(bump) {
  const p = $('#starsPill');
  p.hidden = NOSTARS.includes(cur.name);
  p.classList.toggle('tap', cur.name !== 'premios');
  p.setAttribute('aria-label', `${totalStars()} estrellas. Mis premios`);
  p.innerHTML = `${starSvg(true)}<span>${totalStars()}</span>`;
  if (bump) { p.classList.remove('bump'); void p.offsetWidth; p.classList.add('bump'); }
}
function award(kind, id) {
  const p = prog(id);
  if (p[kind]) return false;
  p[kind] = true; persist(); sfx.star(); refreshStars(true); return true;
}

function titleFor() {
  const F = FIG[cur.id];
  if (F && F.kind === 'num') return cur.name === 'lesson' ? `Aprende: ${F.short}` : cur.name === 'game' ? F.acts.find(a => a.k === cur.k).t : F.title;
  switch (cur.name) {
    case 'island': return `Isla ${del(F)}`;
    case 'lesson': return { intro: '¿Qué es un polígono?', intro3d: '¿2D o 3D?', intro123: '¿Cómo contamos?', intro4: '¿Qué es un patrón?', intro5: '¿Qué es multiplicar?', intro6: '¿Qué es medir?' }[cur.id] || `Aprende: ${F.name}`;
    case 'build': return `Construye ${F.art} ${F.name}`;
    case 'paint': return 'Pinta sus caras';
    case 'hunt': return 'Caza en la vida real';
    case 'challenge': return (CH[cur.ch] || CH[1]).chalTitle;
    case 'map': return innerWidth < 640 && innerHeight > innerWidth ? 'Mapa' : 'Mapa de aventuras'; // celular de pie: corto
    case 'premios': return 'Mis premios';
    case 'album': return 'Mis stickers';
    case 'medallas': return 'Mis medallas';
    case 'ropa': return 'Ropa de Poli';
    case 'workshop': return 'Taller libre';
    case 'repaso': return 'Repaso del día';
    case 'adultos': return 'Rincón de adultos';
    case 'avance': return 'Mi avance';
    case 'news': return 'Novedades';
    default: return 'Aprende con Poli';
  }
}
/* cartel de arriba en lecciones y juegos (dueña, 24-12, opción A «que parezca una sola sección»): la islita y el título son un solo botón que
   vuelve a la isla; en las lecciones, la flecha (un paso atrás) es la primera parte del mismo cartel */
function ponCartel() {
  const F = FIG[cur.id], juego = ['game', 'build', 'paint', 'hunt'].includes(cur.name), on = (juego && F) || cur.name === 'lesson';
  $('#bar').classList.toggle('con-cartel', !!on); $('#bar').classList.toggle('con-flecha', !!on && !juego);
  if (!on) return;
  if (juego) $('#btnBack').hidden = true;
  const t = titleFor(), c = document.createElement(F ? 'button' : 'div'); c.className = 'cartel' + (t.length > 17 ? ' largo' : '');
  c.innerHTML = `${F ? `<span class="ci">${isleSvg()}</span>` : ''}<b>${t}</b>`;
  if (F) { c.setAttribute('aria-label', `${t}. Volver a la isla`); c.onclick = () => go('island', { id: F.id }); }
  $('#barSlot').append(c);
}
function render() {
  if ('speechSynthesis' in window) speechSynthesis.cancel();
  stepBack = null;
  $('#btnBack').hidden = !backTarget();
  /* en los juegos de una isla no se retrocede: arriba va el cartel con la islita, que lleva a la isla (dueña, 30-11 y 24-12).
     La flecha queda para «un paso atrás» (lecciones) y para volver a la pantalla anterior (mapa, premios…) */
  $('#barSlot').innerHTML = ''; $('#barSlot2').innerHTML = '';
  $$('#app > .modal').forEach(m => m.remove());
  $('#app').classList.toggle('is-home', cur.name === 'welcome');
  $('#app').classList.toggle('is-adult', cur.name === 'adultos' || cur.name === 'news');
  $('#app').classList.toggle('stage', ['lesson', 'game', 'challenge'].includes(cur.name) && STAGE_CH.includes(+curChapter()));
  $('#app').dataset.ch = curChapter() || ''; // para ajustes de un solo capítulo en css (por ejemplo, Patrones: data-ch="4")
  $('#title').textContent = titleFor();
  ponCartel();
  setAction(null);
  refreshStars();
  scr().innerHTML = '';
  ({ welcome: viewWelcome, map: viewMap, island: viewIsland, lesson: viewLesson, build: viewBuild, paint: viewPaint, hunt: viewHunt, game: viewGame, challenge: viewChallenge, album: viewAlbum, workshop: viewWorkshop, repaso: viewRepaso, avance: viewAvance, news: viewNews,
    premios: viewPremios, medallas: viewMedallas, ropa: viewRopa, adultos: viewAdultos })[cur.name]();
}

/* =========================================================
   Pantallas
   ========================================================= */
function frame(html, cls = '') { scr().innerHTML = `<div class="screen ${cls}">${html}</div>`; const el = scr().firstElementChild; mount3D(el); return el; }

/* ---------- Bienvenida ---------- */
function viewWelcome() {
  /* Poli grande saludando, rodeado de lo que se aprende en la app */
  const orb = (cls, svg) => `<span class="orb ${cls}"><svg viewBox="0 0 100 100">${svg}</svg></span>`;
  const hero = `<div class="hero" aria-hidden="true"><div class="halo"></div><div class="ring"></div>
    ${orb('o1', `<polygon points="50,10 92,84 8,84" fill="#ff6b6b" stroke="#d94646" stroke-width="7" stroke-linejoin="round"/>`)}
    ${orb('o2', ob(14, 34, 50, 50, 20, '#ffb703', '#ffd166', '#d98f00'))}
    ${orb('o3', `<text x="50" y="68" text-anchor="middle" font-family="Baloo 2,Arial" font-weight="800" font-size="46" stroke="#fff" stroke-width="9" paint-order="stroke" stroke-linejoin="round"><tspan fill="${PV.c.c}">1</tspan><tspan fill="${PV.d.c}">2</tspan><tspan fill="${PV.u.c}">3</tspan></text>`)}
    ${orb('o4', `<polygon points="${rs(5, -90, 40)}" fill="#2ec4b6" stroke="#1f9e92" stroke-width="7" stroke-linejoin="round"/>`)}
    ${orb('o5', `<path d="M50 6l12 26 28 3-21 19 6 28-25-14-25 14 6-28-21-19 28-3z" fill="#ffc233" stroke="#e09a00" stroke-width="5" stroke-linejoin="round"/>`)}
    ${orb('o6', `<text x="50" y="74" text-anchor="middle" font-family="Baloo 2,Arial" font-weight="800" font-size="76" fill="#9b6bff" stroke="#fff" stroke-width="8" paint-order="stroke">+</text>`)}
    <div class="pbig">${POLI_SVG}</div><div class="pshadow"></div></div>`;
  frame(`<div class="home">${hero}<div class="txt">
    <h2>Aprende<br>con <span>Poli</span></h2>
    <span class="tagline">Matemáticas de 2° básico</span>
    ${root.order.length ? `<p class="who">¿Quién va a jugar?</p><div class="whowrap who"><button class="warr off" data-d="-1" aria-label="Anteriores">‹</button><div class="whorow">${root.order.map(id => { const nm = root.profiles[id].name || '?';
      return `<button class="kid" data-id="${id}" style="--k:${COLORS[[...nm].reduce((a, c) => a + c.codePointAt(0), 0) % COLORS.length]}"><span class="av">${nm[0].toUpperCase()}</span><b>${nm}</b><small>★ ${profileStars(id)}</small></button>`; }).join('')}
</div><button class="warr off" data-d="1" aria-label="Siguientes">›</button></div>` : '<p>¡Aprende jugando, a tu ritmo y con Poli!</p>'}
    <div class="field" ${root.order.length ? 'hidden' : ''}><input id="nm" maxlength="14" placeholder="¿Cómo te llamas?" autocomplete="off"><button class="btn" id="go">¡Empezar!</button></div></div></div>`, 'welcome');
  // Recorrido: botón con texto en la esquina de arriba (en la portada está libre)
  // Rincón de adultos: al lado (debajo de las tarjetas no cabe en celular acostado). Crear jugadores se hace allí
  $('#barSlot').innerHTML = '<button class="tourpill" id="bTour">🧭 Recorrido</button><button class="adultpill" id="bAdult">🔒 Adultos</button>' + (appInstalled() ? '' : '<button class="tourpill instpill" id="bInstall" aria-label="Instalar la app">📲<span class="tx"> Instalar</span></button>');
  if ($('#bInstall')) $('#bInstall').onclick = () => { sfx.pop(); askInstall(() => go('welcome')); }; // se va solo cuando la app queda instalada
  $('#bTour').onclick = () => { sfx.pop(); startMapTour(() => go('welcome')); };
  $('#bAdult').onclick = () => go('adultos', { from: 'welcome' });
  // Novedades: botón redondo arriba, al lado del volumen
  $('#barSlot2').innerHTML = '<button class="round" id="bNews" aria-label="Novedades" title="Novedades"><svg viewBox="0 0 24 24"><path d="M12 2.8a6 6 0 0 0-6 6v3.5l-1.6 2.7c-.4.7.1 1.5.9 1.5h13.4c.8 0 1.3-.8.9-1.5L18 12.3V8.8a6 6 0 0 0-6-6z" fill="#ffc233" stroke="#e09a00" stroke-width="1.5" stroke-linejoin="round"/><path d="M9.6 18.6a2.5 2.5 0 0 0 4.8 0z" fill="#e09a00"/><path d="M12 1.3v1.6" stroke="#e09a00" stroke-width="1.8" stroke-linecap="round"/></svg></button>';
  // si hay más niños de los que caben, flechas para moverse (también se desliza con el dedo)
  const row = $('.whorow');
  if (row) {
    const [l, r] = $$('.warr');
    const arrows = () => {
      if (!row.isConnected) return removeEventListener('resize', arrows);
      const more = row.scrollWidth > row.clientWidth + 2;
      l.classList.toggle("off", !more || row.scrollLeft < 10); r.classList.toggle("off", !more || row.scrollLeft + row.clientWidth > row.scrollWidth - 10);
    };
    [l, r].forEach(b => b.onclick = () => { sfx.pop(); row.scrollBy({ left: +b.dataset.d * (row.clientWidth * .8), behavior: 'smooth' }); });
    row.addEventListener('scroll', arrows); addEventListener('resize', arrows); arrows(); setTimeout(arrows, 300);
  }
  const start = () => {
    const nm = cleanName($('#nm').value);
    if (!nm) { sfx.bad(); poli.oops('Escribe tu nombre para empezar.'); $('#nm').focus(); return; }
    if (root.order.some(id => root.profiles[id].name.toLowerCase() === nm.toLowerCase())) { sfx.bad(); poli.oops(`Ya hay alguien que se llama ${nm}. Toca su tarjeta o escribe otro nombre.`); return; }
    ac(); askGender(nm, g => { addProfile(nm, g); go('map'); });
  };
  /* pregunta una sola vez: al crear el perfil o la primera vez que entra un perfil antiguo */
  const askGender = (nm, done) => {
    const f = $('.welcome .field'); f.hidden = false;
    f.innerHTML = `<p class="gq">¿${nm} es niña o niño?</p><div class="gbtns"><button class="btn" data-g="a">👧 Niña</button><button class="btn" data-g="o">👦 Niño</button></div>`;
    $$('.who', document).forEach(w => w.hidden = true);
    $$('[data-g]', f).forEach(b => b.onclick = () => { sfx.pop(); done(b.dataset.g); });
    poli.say(`¿${nm} es niña o niño?`, false);
  };
  $('#go').onclick = start;
  $('#nm').onkeydown = e => { if (e.key === 'Enter') start(); };
  $$('.kid[data-id]').forEach(b => b.onclick = () => {
    ac(); switchProfile(b.dataset.id);
    if (save.g) return go('map');
    askGender(save.name, g => { save.g = g; persist(); go('map'); });
  });
  $('#bNews').onclick = () => go('news', { from: 'welcome' });
  maybeShowNews();
  // recién actualizada (js/actualiza.js): el saludo se escribe y Poli dice su frase de «me puse al día», sin cortarse
  let actualizada = false; try { actualizada = !!sessionStorage.getItem('poli-actualizado'); } catch (e) { }
  poli.say(root.order.length ? '¡Hola! Soy Poli. ¿Quién va a jugar hoy? Toca tu nombre.' : '¡Hola! Soy Poli y vamos a aprender jugando. Escribe tu nombre y comencemos.', !actualizada);
}

/* ---------- Mapa ---------- */
/* celular (vertical u horizontal): el mapa pasa a ser un camino hacia abajo con scroll */
const isVertical = () => innerWidth < 640 || innerHeight < 500;
/* islas nuevas (marca «¡Nuevo!» dentro del mapa): save.isles = islas que el niño ya conocía. Se arma la primera vez que abre
   el mapa: un jugador nuevo conoce todas; uno que ya jugaba conoce todas menos las que llegaron en la 3.4.0 (ISLES_340).
   Desde ahí, toda isla que se agregue a un capítulo sale como nueva para quienes ya jugaban, hasta que hagan su lección.
   save.chalN guarda cuántas islas tenía el capítulo la última vez que jugó su Gran Desafío: si el capítulo creció, el
   desafío dice «¡Nuevo!» (trae preguntas nuevas). Un desafío ya jugado no se vuelve a cerrar y no pierde estrellas. */
const ISLES_340 = ['pcrea', 'pnum'];
function knowIsles() {
  if (demoMode || Array.isArray(save.isles)) return;
  const all = Object.values(CH).flatMap(C => C.figs.map(F => F.id)), started = Object.values(save.prog || {}).some(v => v && Object.keys(v).length); // ya ganó algo (mirar una isla deja su registro vacío)
  save.isles = started ? all.filter(id => !ISLES_340.includes(id) || prog(id).lesson) : all;
  save.chalN = {};
  for (const C of Object.values(CH)) if (save[C.chal]) save.chalN[C.chal] = C.figs.filter(F => save.isles.includes(F.id)).length;
  persist();
}
/* regla de avance (dueña, 30-11-2026, opción B): «Aprende» abre los juegos de la isla, y la isla siguiente se abre al ganar
   1 juego de la anterior (las lecciones de inicio no tienen juegos: basta con hacerlas). save.open guarda las islas que ya
   estuvieron abiertas: lo abierto nunca se vuelve a cerrar. Para quien ya jugaba se arma con la regla antigua (solo «Aprende»). */
const playedGame = id => Object.entries(prog(id)).some(([k, v]) => k !== 'lesson' && v);
const prevDone = (C, i, old) => { const pv = C.nodes[i - 1]; return !!prog(pv).lesson && (old || isIntro(pv) || playedGame(pv)); };
function knowOpen() {
  if (demoMode || Array.isArray(save.open)) return;
  save.open = [];
  for (const C of Object.values(CH)) C.nodes.forEach((id, i) => { if (i > 0 && id !== C.chal && (prevDone(C, i, true) || Object.keys(prog(id)).length)) save.open.push(id); });
  persist();
}
const isleNew = id => !demoMode && Array.isArray(save.isles) && !save.isles.includes(id) && !prog(id).lesson;
const chalNew = C => !demoMode && save[C.chal] > 0 && (save.chalN?.[C.chal] ?? C.figs.length) < C.figs.length;
function nodeState(ch, vert) {
  const C = CH[ch], len = C.nodes.length;
  let currentFound = false;
  return C.nodes.map((id, i) => {
    const x = vert ? (i % 2 ? 70 : 30) : 7 + i * 86 / (len - 1), y = vert ? (i + .5) / len * 100 : i % 2 ? 70 : 32;
    const isChal = id === C.chal;
    if (id === 'taller') return { id, x, y, locked: false, current: false, isChal: false, free: true }; // Taller: siempre abierto, sin estrellas
    const locked = i === 0 ? false : isChal ? !save[id] && !C.figs.every(F => prog(F.id).lesson) : !prevDone(C, i) && !Object.keys(prog(id)).length && !(save.open || []).includes(id); // una isla ya abierta o jugada no se vuelve a cerrar
    const complete = isIntro(id) ? !!prog(id).lesson : isChal ? save[id] > 0 : figStars(id) === 3;
    const current = !locked && !currentFound && !complete; if (current) currentFound = true;
    return { id, x, y, locked, current, isChal, isNew: isChal ? chalNew(C) : !isIntro(id) && isleNew(id) };
  });
}
/* íconos del menú «+» (también los usa el recorrido) */
const ICO = {
  home: '<svg viewBox="0 0 24 24"><path d="M3.5 11.2L12 4l8.5 7.2" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/><path d="M6 10v9.5h4.5v-5h3v5H18V10" fill="currentColor"/></svg>',
  lock: '<svg viewBox="0 0 24 24"><rect x="5" y="11" width="14" height="10" rx="2.5" fill="#6c7aa5"/><path d="M8 11V8a4 4 0 018 0v3" fill="none" stroke="#6c7aa5" stroke-width="2.6" stroke-linecap="round"/></svg>',
  repaso: '<svg viewBox="0 0 24 24"><path d="M12 3a9 9 0 109 9" fill="none" stroke="#5a3a00" stroke-width="2.6" stroke-linecap="round"/><path d="M21 4v5h-5" fill="none" stroke="#5a3a00" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/><path d="M12 7.5V12l3 2" fill="none" stroke="#5a3a00" stroke-width="2.4" stroke-linecap="round"/></svg>',
  premios: `<svg viewBox="0 0 24 24"><path d="${trophyPath}" fill="#ffc233" stroke="#e09a00" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round"/></svg>`,
  avance: '<svg viewBox="0 0 24 24"><rect x="3" y="13" width="4" height="8" rx="1.5" fill="#ff8a3d"/><rect x="10" y="8" width="4" height="13" rx="1.5" fill="#4ea8ff"/><rect x="17" y="3" width="4" height="18" rx="1.5" fill="#22c58b"/></svg>',
  plus: '<svg viewBox="0 0 24 24" class="plus"><defs><linearGradient id="gmas" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#fff0bd"/></linearGradient></defs><path d="M12 6.5v11M6.5 12h11" stroke="#8a4b00" stroke-width="6" stroke-linecap="round"/><path d="M12 6.5v11M6.5 12h11" stroke="url(#gmas)" stroke-width="3.6" stroke-linecap="round"/></svg>',
};
/* menú «+» del mapa, igual en todos los tamaños. Adultos va aparte, más chico y gris */
const MENU_ITEMS = `
  <button data-go="repaso"><span class="mi">${ICO.repaso}</span><span><b>Repaso</b><small>5 preguntas para practicar</small></span></button>
  <button data-go="premios"><span class="mi">${ICO.premios}</span><span><b>Mis premios</b><small>Stickers, medallas y ropa de Poli</small></span></button>
  <button data-go="avance"><span class="mi">${ICO.avance}</span><span><b>Mi avance</b><small>Cómo vas en cada tema</small></span></button>
  <button data-go="adultos" class="madult"><span class="mi">${ICO.lock}</span><span><b>Adultos</b><small>Jugadores, ajustes y respaldo</small></span></button>`;
const setMenu = open => { const m = $('#menu'); if (!m) return; m.hidden = !open; $('#bMenu').setAttribute('aria-expanded', open); };
addEventListener('click', e => { if (!e.target.closest('#menu,#bMenu')) setMenu(false); });
/* saludo según la hora, una sola vez por visita; si hace días que no practica, invita al Repaso */
let greeted = false;
function greeting() {
  if (greeted || demoMode || tourOn || tourPend()) return ''; // si el recorrido está por partir, el saludo espera a que termine
  greeted = true;
  const h = new Date().getHours(), last = Math.max(0, ...Object.values(save.stats || {}).map(x => x.last || 0));
  const away = last && Date.now() - last > 3 * 864e5 && typeof repasoTopics === 'function' && repasoTopics().length;
  return `¡${h < 12 ? 'Buenos días' : h < 20 ? 'Buenas tardes' : 'Buenas noches'}, ${save.name}! ` + (away ? 'Hace días que no practicas. ¿Repasamos 5 minutos? ' : '');
}
/* ---------- fila de capítulos (mapa, Mis stickers y Mi avance) ----------
   Cada capítulo tiene un ícono (CH[k].ico) y su nombre. Si no caben, los no elegidos muestran solo el ícono (.compact);
   si aun así no caben, la fila se desliza de lado y el siguiente se asoma en el borde (.slide). «¡Nuevo!» marca los
   capítulos de NEWCH hasta que el niño hace su lección de inicio. Al tocar uno, Poli dice su nombre (chapSay). */
const NEWCH = [6];
const chapName = k => `Capítulo ${k}: ${CH[k].nm}`;
const chapNew = k => NEWCH.includes(k) && !demoMode && !prog(CH[k].intro).lesson;
const chapInner = k => `<span class="cico">${CH[k].ico}</span><span class="cnm">${CH[k].label}</span>${chapNew(k) ? '<i class="cnew">¡Nuevo!</i>' : ''}`;
let chapPicked = 0;
const chapSay = k => { if (chapPicked !== k) return ''; chapPicked = 0; return `${chapName(k)}. `; };
let chapNudged = false;
function fitChapRow(row) {
  if (!row) return;
  let lastW = 0, ro = null;
  const edges = () => { row.classList.toggle('more', row.scrollLeft + row.clientWidth < row.scrollWidth - 4); row.classList.toggle('less', row.scrollLeft > 4); };
  const fit = () => {
    if (!row.isConnected) { if (ro) ro.disconnect(); return; }
    if (row.clientWidth === lastW) return;
    lastW = row.clientWidth;
    row.classList.remove('compact', 'slide', 'more', 'less');
    const over = () => row.scrollWidth > row.clientWidth + 2;
    if (over()) row.classList.add('compact');
    if (!over()) return;
    row.classList.add('slide');
    const on = row.querySelector(':scope > .on');
    if (on) row.scrollLeft = Math.max(0, on.offsetLeft - (row.clientWidth - on.offsetWidth) / 2);
    edges();
    if (!chapNudged && row.scrollLeft + row.clientWidth < row.scrollWidth - 4) { // una vez por visita: la fila se asoma para mostrar que se desliza
      chapNudged = true;
      const x = row.scrollLeft;
      setTimeout(() => { row.scrollTo({ left: x + 48, behavior: 'smooth' }); setTimeout(() => row.scrollTo({ left: x, behavior: 'smooth' }), 650); }, 700);
    }
  };
  row.addEventListener('scroll', edges, { passive: true });
  if ('ResizeObserver' in window) { ro = new ResizeObserver(fit); ro.observe(row); }
  fit();
}
function viewMap() {
  if (!root.cur) return go('welcome');
  const ch = CH[save.ch] ? +save.ch : 1, vert = isVertical();
  knowIsles(); knowOpen();
  const ns = nodeState(ch, vert);
  if (!demoMode && Array.isArray(save.open)) { const add = ns.filter(n => !n.locked && !n.isChal && !save.open.includes(n.id)).map(n => n.id); if (add.length) { save.open.push(...add); persist(); } }
  let d = `M ${ns[0].x} ${ns[0].y}`;
  for (let i = 1; i < ns.length; i++) { const a = ns[i - 1], b = ns[i], mx = (a.x + b.x) / 2; d += ` C ${mx} ${a.y}, ${mx} ${b.y}, ${b.x} ${b.y}`; }
  const nodeHtml = ns.map(n => {
    let c, dk, icon, label, stars;
    if (isIntro(n.id)) { c = '#34d399'; dk = '#1b9f72'; icon = `<svg viewBox="0 0 24 24"><path d="M12 2.5l2.9 6.1 6.6.8-4.9 4.6 1.3 6.6L12 17.3l-5.9 3.3 1.3-6.6L2.5 9.4l6.6-.8z" fill="#fff"/></svg>`; label = CH[ch].introLabel; stars = starsRow(prog(n.id).lesson ? 1 : 0, 1); }
    else if (n.free) { c = '#9b6bff'; dk = '#7447e0'; icon = `<svg viewBox="0 0 24 24"><path d="M4 20l4-1 11-11-3-3L5 16z" fill="#fff" stroke="#fff" stroke-width="1.5" stroke-linejoin="round"/></svg>`; label = 'Taller libre'; stars = '<small class="nfree">¡Dibuja!</small>'; }
    else if (n.isChal) { c = '#ffc233'; dk = '#e09a00'; icon = `<svg viewBox="0 0 24 24"><path d="${trophyPath}" fill="#fff" stroke="#fff" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round"/></svg>`; label = 'Gran Desafío'; stars = starsRow(save[n.id] || 0); }
    else { const F = FIG[n.id]; c = F.c; dk = F.d; icon = figSvg(F, true); label = F.short || cap(F.name); stars = starsRow(figStars(F.id)); }
    return `<button class="node ${n.locked ? 'locked' : ''} ${n.current ? 'current' : ''} ${n.isNew ? 'isnew' : ''}" data-id="${n.id}" style="left:${n.x}%;top:${n.y}%;--c:${c};--d:${dk}">
      <span class="bub">${icon}${n.locked ? lockSvg : ''}${n.isNew ? '<i class="nnew">¡Nuevo!</i>' : ''}</span><span class="ribbon">${label}</span><span class="nst">${stars}</span></button>`;
  }).join('');
  const el = frame(`<div class="mapwrap ${vert ? 'vert' : ''}">
      <div class="maptop">
        <div class="chapters">${Object.keys(CH).map(Number).map(k => `<button class="chap ${k === ch ? 'on' : ''} ${chapNew(k) ? 'isnew' : ''}" data-ch="${k}" aria-label="${chapName(k)}" style="--i:${k}">${chapInner(k)}</button>`).join('')}</div>
      </div>
      <div class="mapscroll"><div class="map ${!vert && ns.length > 8 ? 'dense' : ''}" ${vert ? `style="height:${ns.length * 132}px"` : ''}>
        <svg class="path" viewBox="0 0 100 100" preserveAspectRatio="none"><path d="${d}"/></svg>${nodeHtml}</div></div></div>`, 'fill');
  if (vert) $('.node.current', el)?.scrollIntoView({ block: 'center' });
  fitChapRow($('.chapters', el));
  $$('.chap', el).forEach(b => b.onclick = () => { save.ch = +b.dataset.ch; persist(); chapPicked = +b.dataset.ch; go('map'); });
  $$('.node', el).forEach(b => b.onclick = () => {
    const id = b.dataset.id, n = ns.find(x => x.id === id);
    if (n.locked) { sfx.bad(); poli.oops(n.isChal ? 'Para el Gran Desafío, primero aprende todas las figuras de este capítulo.' : 'Esa isla todavía está cerrada. En la anterior, haz «Aprende» y gana un juego.'); return; }
    if (n.free) return go('workshop');
    isIntro(id) ? go('lesson', { id }) : n.isChal ? go('challenge', { ch }) : go('island', { id });
  });
  /* arriba a la izquierda: la casita (cambiar de jugador, con aviso suave) y el «+» con Repaso, Mis premios, Mi avance y Adultos */
  $('#btnBack').hidden = true;
  $('#barSlot').innerHTML = `<div class="lbtns"><button class="round" id="bHome" aria-label="${root.order.length > 1 ? 'Cambiar de jugador' : 'Portada'}">${ICO.home}</button>
    <button class="round more" id="bMenu" aria-expanded="false" aria-label="Más opciones">${ICO.plus}</button></div>
    <div class="menu" id="menu" hidden>${MENU_ITEMS}</div>`;
  $$('#barSlot [data-go]').forEach(b => b.onclick = () => go(b.dataset.go, b.dataset.go === 'adultos' ? { from: 'map' } : {}));
  $('#bMenu').onclick = e => { e.stopPropagation(); sfx.pop(); setMenu(!!$('#menu').hidden); };
  $('#bHome').onclick = () => { sfx.pop(); askHome(); };
  const cu = ns.find(n => n.current);
  /* si Poli ya saludó con el nombre ("¡Buenos días, Ana!"), el resto va sin repetirlo */
  const g = chapSay(ch) + greeting() + medalNews(), bare = t => t.replace(`¡Hola, ${save.name}! `, '').replace(`, ${save.name}`, '');
  poli.say(g + (!cu ? (g ? '¡Increíble! Completaste todo este capítulo.' : `¡Increíble, ${save.name}! Completaste todo este capítulo.`)
    : isIntro(cu.id) ? (g ? bare(CH[ch].hello(save.name)) : CH[ch].hello(save.name))
      : ns.some(n => n.isNew && !n.isChal) ? `${g ? '' : `¡Mira, ${save.name}! `}Este capítulo tiene islas nuevas. ¡Vamos a la que está saltando!`
      : (g ? 'Sigamos con la isla que está saltando.' : `Muy bien, ${save.name}. Sigamos con la isla que está saltando.`)));
  if (!demoMode && !tourOn && tourSeen(TOURKEY) < TOURVER) setTimeout(() => cur.name === 'map' && !tourOn && startMapTour(() => go('map')), 500);
}

/* casita del mapa: ventana suave con Poli antes de volver a la portada (el avance ya está guardado) */
function askHome() {
  if (demoMode) return;
  const many = root.order.length > 1, q = many ? '¿Cambiamos de jugador?' : '¿Volvemos a la portada?', before = lastSay;
  const m = document.createElement('div'); m.className = 'modal';
  m.innerHTML = `<div class="mcard soft" role="dialog" aria-label="${q}"><div class="mpoli">${typeof poliSvg === 'function' ? poliSvg(save.acc) : POLI_SVG}</div>
    <h2>${q}</h2><p class="msub">Tu avance queda guardado.</p>
    <div class="gbtns"><button class="btn sm" id="hNo">Seguir jugando</button><button class="btn ghost sm" id="hYes">${many ? 'Sí, cambiar' : 'Sí, volver'}</button></div></div>`;
  $('#app').append(m);
  const close = () => { m.remove(); poli.say(before, false); };
  $('#hYes', m).onclick = () => go('welcome');
  $('#hNo', m).onclick = () => { sfx.pop(); close(); };
  m.onclick = e => { if (e.target === m) close(); };
  poli.say(`${q} Tu avance queda guardado.`);
}

/* ---------- Isla (hub) ---------- */
/* un juego de la isla se abre al hacer «Aprende»; si ya se jugó antes, queda abierto (lo ganado se queda) */
const gameLocked = (p, k) => k !== 'lesson' && !demoMode && !p.lesson && !p[k];
const lockedGame = () => { sfx.bad(); poli.oops('Primero toca «Aprende». Después se abren los juegos.'); };
function viewIsland() {
  const F = FIG[cur.id], p = prog(F.id), is3 = F.kind === '3d';
  if (F.kind === 'num') return islandNum(F);
  save.ch = is3 ? 2 : 1; persist();
  const card = (k, t, sub, icon) => `<button class="card ${p[k] ? 'done' : ''} ${gameLocked(p, k) ? 'locked' : ''}" data-k="${k}" style="--d:${F.d};--l:${F.l}">
     <span class="ico">${icon}</span><span><b>${t}</b><small>${sub}</small></span><span class="st">${gameLocked(p, k) ? lockSvg : starSvg(p[k])}</span></button>`;
  const icoLesson = `<svg viewBox="0 0 24 24"><path d="M3 6l9-3 9 3v11l-9 3-9-3z" fill="${F.c}"/><path d="M12 3v17" stroke="#fff" stroke-width="2"/></svg>`;
  const icoBuild = `<svg viewBox="0 0 24 24"><polyline points="5,18 12,5 19,18" fill="none" stroke="${F.d}" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round" stroke-dasharray="1 4"/><circle cx="5" cy="18" r="2.8" fill="${F.c}"/><circle cx="12" cy="5" r="2.8" fill="${F.c}"/><circle cx="19" cy="18" r="2.8" fill="${F.c}"/></svg>`;
  const icoPaint = `<svg viewBox="0 0 24 24"><path d="M5 19c0-3 2-4 4-4s3 2 2 3-6 3-6 1z" fill="${F.c}"/><path d="M10 14L19 5l1.5 1.5-9 9z" fill="${F.d}"/></svg>`;
  const icoHunt = `<svg viewBox="0 0 24 24"><circle cx="10" cy="10" r="6.5" fill="#fff" stroke="${F.d}" stroke-width="2.6"/><path d="M15 15l6 6" stroke="${F.d}" stroke-width="3.4" stroke-linecap="round"/></svg>`;
  const hero = is3 ? c3(F.id, 'grab big3d') : polySvg(F, { sw: 5 });
  const chips = is3 ? chipsFor(F) : [`${F.n} lados`, `${F.n} vértices`];
  const el = frame(`<div class="hub" style="--d:${F.d}">
    <div class="hero">${hero}<h2 class="${F.name.length > 12 ? 'long' : ''}">${cap(F.name)}</h2>
      <div class="chips">${chips.map(c => `<span class="chip">${c}</span>`).join('')}</div></div>
    <div class="cards">${card('lesson', 'Aprende', is3 ? 'Sus caras, aristas y vértices' : 'Conoce sus lados y vértices', icoLesson)}${is3 ? card('paint', 'Pinta', 'Pinta cada una de sus caras', icoPaint) : card('build', 'Construye', 'Une los puntos y créalo', icoBuild)}${card('hunt', 'Caza', 'Encuéntralo en la vida real', icoHunt)}</div></div>`);
  $$('.card', el).forEach(b => b.onclick = () => gameLocked(p, b.dataset.k) ? lockedGame() : go(b.dataset.k, { id: F.id }));
  poli.say(figStars(F.id) === 3 ? `¡Dominaste ${F.art} ${F.name}! Ganaste su sticker.` : `Esta es la isla ${del(F)}.${is3 ? ` ¡Puedes ${F.art === 'la' ? 'girarla' : 'girarlo'} con el dedo!` : ''} ¿Qué quieres hacer primero?`);
}

/* ---------- Motor de pasos para lecciones ---------- */
/* "Volver" dentro de una lección: va al paso anterior (desde el primero, sale a la isla) */
let stepBack = null;
/* islita para volver a la isla desde una lección (dueña, 30-11): va al inicio de los puntitos de avance, como si el camino
   partiera en la isla. La flecha de arriba sigue retrocediendo un paso. Palmera frondosa en Gel (piezas de MG.KIT). */
function isleSvg() {
  const { DEFS, P, C, gel, arc } = MG.KIT;
  const droop = (r, l, w, c, f) => `<g transform="rotate(${r})${f ? ' scale(1 -1)' : ''}">${gel(P(`M0 0Q${l * .4} -${w * 1.3} ${l} ${w * .5}Q${l * .45} ${w * .2} 0 0Z`), c, .8)}</g>`;
  const lean = 3.4, palm = `<g transform="translate(-2.4 4) scale(.56)">` + gel(P(`M-1.8 0Q${lean * .3} -9 ${lean} -17L${lean + 2.8} -16.4Q${lean * .4 + 1.8} -8.6 1.8 0Z`), 'cafe', .9)
    + `<g transform="translate(${lean + 1.4} -17)">` + [[-200, 12, 1], [-160, 13, 1], [-125, 11, 1], [-55, 11, 0], [-20, 13, 0], [20, 12, 0]].map(([r, l, f]) => droop(r, l, 4.2, 'verde', f)).join('')
    + [[-180, 13.5, 1], [-140, 13, 1], [-100, 10, 1], [-78, 10, 0], [-40, 13, 0], [0, 13.5, 0]].map(([r, l, f]) => droop(r, l, 3.8, 'hoja', f)).join('') + '</g>'
    + gel(C(lean - .2, -15.2, 1.6), 'cafe', .6) + gel(C(lean + 2.6, -15, 1.6), 'cafe', .6) + gel(C(lean + 1.2, -13.6, 1.6), 'cafe', .6) + '</g>';
  return `<svg viewBox="-14 -14 28 28" aria-hidden="true">${DEFS}${gel(C(0, 0, 13), 'agua', 1.2)}${arc('M-9 -6Q-6 -10.4 -1 -11', 1.4)}${gel(P('M-10 6.4Q-7 .4 0 0Q7 .4 10 6.4Q0 9.6 -10 6.4Z'), 'vainilla', 1)}${palm}`
    + '<path d="M-7 10q1.2 -.8 2.4 0t2.4 0M2 10q1.2 -.8 2.4 0t2.4 0" fill="none" stroke="#fff" stroke-width="1" stroke-linecap="round" opacity=".9"/></svg>';
}
let stepTk = 0;
const hayVoz = () => save.voice && 'speechSynthesis' in window && speechSynthesis.getVoices().length > 0;
function runSteps(steps, onFinish, accent) {
  const hecha = !!prog(cur.id).lesson; // al entrar
  let i = 0;
  const passed = new Set(); // pasos con pregunta ya respondida: al volver no hay que responderlos otra vez
  const show = () => {
    stepBack = i > 0 ? () => { i--; show(); } : null;
    const s = steps[i];
    const el = frame(`<div class="dots">${steps.map((_, k) => `<i class="${k < i ? 'past' : k === i ? 'on' : ''}"></i>`).join('')}</div><div class="stepbody"></div>`);
    if (accent) el.style.setProperty('--d', accent);
    const last = i === steps.length - 1;
    setAction(last ? '¡Listo!' : 'Siguiente ➜', next, !s.gate || passed.has(i));
    const body = $('.stepbody', el), at = i;
    s.render(body, { unlock() { passed.add(at); enableAction(); } });
    mount3D(body);
    const t = typeof s.say === 'function' ? s.say() : s.say; if (t) poli.say(t);
    /* con voz, «Siguiente» aparece recién cuando Poli termina (norma de la dueña, 23-12). Sin voz, en los pasos con acción, en el
       último y en una lección ya hecha queda como siempre. Guarda su lugar (visibility), así nada se mueve al aparecer */
    const act = $('#action'), tk = ++stepTk; act.classList.remove('espera', 'llega');
    if (t && !s.gate && !last && !hecha && !passed.has(at) && hayVoz()) { act.classList.add('espera');
      esperaPoli(() => { if (tk !== stepTk || !body.isConnected) return; passed.add(at); act.classList.remove('espera'); act.classList.add('llega'); }); }
  };
  const next = () => { if (i < steps.length - 1) { i++; show(); } else onFinish(); };
  show();
}

/* contar lados o vértices tocando */
function stepCount(body, ctx, S, kind) {
  const n = S.n, isSide = kind === 'side';
  const items = S.pts.map((p, i) => ({ a: p, b: S.pts[(i + 1) % n] }));
  const poly = `<polygon points="${ps(S.pts)}" fill="${S.l}" stroke="${S.c}" stroke-width="4" stroke-linejoin="round"/>`;
  const hits = items.map((it, i) => isSide
    ? `<g class="hit" data-i="${i}"><line class="vis" x1="${it.a[0]}" y1="${it.a[1]}" x2="${it.b[0]}" y2="${it.b[1]}" stroke="${S.c}" stroke-width="9" stroke-linecap="round" opacity=".001"/><line x1="${it.a[0]}" y1="${it.a[1]}" x2="${it.b[0]}" y2="${it.b[1]}" stroke="transparent" stroke-width="30" stroke-linecap="round"/></g>`
    : `<g class="hit" data-i="${i}"><circle class="vis" cx="${it.a[0]}" cy="${it.a[1]}" r="10" fill="#fff" stroke="${S.d}" stroke-width="4"/><circle cx="${it.a[0]}" cy="${it.a[1]}" r="24" fill="transparent"/></g>`).join('');
  body.innerHTML = `<div class="col"><svg viewBox="-20 -20 240 240" class="big" id="cs">${poly}${hits}<g id="badges"></g></svg>
    <div class="counter" id="cnt"><b id="cn">0</b> de ${n}</div></div>`;
  const got = new Set(); let order = 0;
  $$('.hit', body).forEach(g => g.onclick = () => {
    const i = +g.dataset.i; if (got.has(i)) return;
    got.add(i); order++; sfx.tap(order); speak(NUM[order]);
    const it = items[i], vis = $('.vis', g);
    let mx, my;
    if (isSide) { vis.setAttribute('opacity', 1); vis.setAttribute('stroke', S.d); mx = (it.a[0] + it.b[0]) / 2; my = (it.a[1] + it.b[1]) / 2; }
    else { vis.setAttribute('fill', S.c); vis.setAttribute('stroke', S.d); mx = it.a[0]; my = it.a[1]; }
    const dx = mx - 100, dy = my - 100, len = Math.hypot(dx, dy) || 1, off = isSide ? 20 : 24;
    const bx = mx + dx / len * off, by = my + dy / len * off;
    $('#badges').insertAdjacentHTML('beforeend', `<g class="badge" style="transform-box:fill-box;transform-origin:center"><circle cx="${bx}" cy="${by}" r="14" fill="#fff" stroke="${S.d}" stroke-width="3.5"/><text x="${bx}" y="${by + 6.5}" text-anchor="middle" font-family="Baloo 2,Arial" font-weight="800" font-size="19" fill="${S.d}">${order}</text></g>`);
    $('#cn').textContent = order;
    if (got.size === n) {
      $('#cnt').classList.add('full');
      setTimeout(() => { sfx.ok(); poli.cheer(`¡${cap(NUM[n])} ${isSide ? 'lados' : 'vértices'}! ${isSide ? 'Cada línea recta es un lado' : 'Cada esquina es un vértice'}.`); ctx.unlock(); }, 600);
    }
  });
}

/* elegir entre opciones */
/* tap (opcional): la respuesta se toca en el mismo dibujo (por ejemplo un día del calendario), sin botones.
     { sel, val(el), ans, say, hint(v), label } · opts se mantiene igual (preguntas.js y freshQ la usan)
   reveal(body): al acertar, muestra la respuesta en el dibujo (el número que faltaba aparece en el calendario)
   hintFx(body): al equivocarse, ilumina en el dibujo dónde mirar (la pista se ve, no solo se oye; dueña, 30-11) */
function choice(body, { prompt, shape = '', opts, onRight, cls = '', tap = null, reveal = null, hintFx = null }) {
  body.innerHTML = `<div class="qwrap${tap ? ' tapq' : ''}"><h2 class="q">${prompt}</h2>${shape}${tap ? `<p class="taphint">${tap.label || 'Toca la respuesta en el dibujo'}</p>`
    : `<div class="opts">${opts.map((o, i) => `<button class="opt ${cls}" data-i="${i}"${/[\p{L}\d]/u.test(String(o.html).replace(/<svg[\s\S]*?<\/svg>|<[^>]+>|&\w+;/g, '')) ? '' : ` aria-label="Respuesta ${i + 1}"`}>${o.html}</button>`).join('')}</div>`}</div>`;
  mount3D(body);
  let missed = false, solved = false;
  const win = say => { solved = true; sfx.ok(); if (reveal) reveal(body); poli.cheer(say || '¡Muy bien!'); onRight(!missed); };
  const miss = hint => { missed = true; sfx.bad(); if (hintFx) hintFx(body); poli.oops(hint || 'Casi. ¡Inténtalo otra vez!'); };
  if (tap?.monta) return tap.monta(body, win, miss); // interacción propia (por ejemplo, poner frutillas en los platos)
  if (tap) {
    /* tap.pasos: se toca en dos o más pasos (poner las agujas): cada paso tiene su respuesta y lo que cambia al acertar */
    if (tap.pasos) tap.fase = 0;
    const armar = () => $$(tap.sel, body).forEach(el => el.onclick = () => {
      if (solved) return;
      const v = tap.val(el), P = tap.pasos ? tap.pasos[tap.fase] : tap;
      if (tap.pasos) {
        if (v !== P.ans) return miss(P.hint(v));
        if (tap.fase < tap.pasos.length - 1) { tap.fase++; sfx.ok(); P.hecho(body); poli.cheer(P.say); return armar(); }
        return win(P.say);
      }
      if (v === tap.ans) { el.classList.add('right'); win(tap.say); }
      else { el.classList.remove('bad'); void el.getBoundingClientRect(); el.classList.add('bad'); miss(tap.hint ? tap.hint(v) : ''); }
    });
    armar();
    return;
  }
  $$('.opt', body).forEach(b => b.onclick = () => {
    if (solved || b.classList.contains('wrong')) return;
    const o = opts[+b.dataset.i];
    if (o.ok) { b.classList.add('right'); win(o.say); }
    else { b.classList.add('wrong'); miss(o.hint); }
  });
}
/* pasa a choice lo que trae una pregunta (enunciado, dibujo, opciones y, si tiene, tocar en el dibujo y pistas que se ven) */
const qArgs = q => ({ prompt: q.prompt, shape: q.shape || '', opts: q.opts, cls: q.cls || '', tap: q.tap || null, reveal: q.reveal || null, hintFx: q.hintFx || null });
const optSvg = inner => `<svg viewBox="0 0 200 200">${engel(inner)}</svg>`;
const polyOpt = (S, c) => optSvg(`<polygon points="${ps(S.pts)}" fill="${c || S.c}" stroke="#2b2d6e" stroke-opacity=".25" stroke-width="6" stroke-linejoin="round"/>`);
const flatOpt = (k, c) => k === 'circ' ? optSvg(NONPOLY.circle.svg(c)) : polyOpt(SH[k], c);
const objCards = (objs, cls = 'obj') => objs.map((o, i) => `<button class="${cls}" style="animation-delay:${i * .1}s" data-id="${o.id}">${objSvg(o)}<span>${cap(o.n)}</span></button>`).join('');
function bindObjNames(root) { $$('.obj', root).forEach(x => x.onclick = () => { sfx.tap(2); speak(cap(OBJS[x.dataset.id].n)); }); }

/* ---------- lo que dice Poli en una pregunta ----------
   Norma de la dueña (23-12): si Poli iba a repetir el título tal cual, lee la pregunta y agrega una pista corta de cómo mirar (nunca la
   respuesta). Si la pregunta ya trae su propia voz (con contexto), se usa esa. En el Gran Desafío no hay pistas. */
const PISTAS = [
  [/^¿Qué número forman/, 'Cuenta las centenas, después las decenas y al final las unidades.'],
  [/^¿Cuánto vale el/, 'Mira en qué lugar está.'],
  [/^¿En qué lugar/, 'Las unidades van al final, a la derecha.'],
  [/^¿Qué número tiene .*centena/, 'Mira el lugar de las centenas.'], [/^¿Qué número tiene .*decena/, 'Mira el lugar de las decenas.'], [/^¿Qué número tiene .*unidad/, 'Mira el lugar de las unidades.'],
  [/^¿Cuánto da la suma/, 'Junta primero lo que vale más.'],
  [/^¿Qué número falta en la tabla/, 'Hacia el lado se suma 10 y hacia abajo se suma 100.'],
  [/^¿Qué número falta/, 'Mira el resultado de abajo.'],
  [/^¿Qué número sigue|^¿Cuál es la regla/, 'Mira cuánto cambia de un número al otro.'],
  [/^¿Cuál es el \d/, 'Mira cuántas centenas, decenas y unidades tiene.'],
  [/^¿Qué (color|figura) sigue/, 'Mira lo que se repite.'],
  [/^¿Qué (color|figura) falta/, 'Mira lo que hay antes y después.'],
  [/^¿Qué parte se repite/, 'Busca dónde empieza de nuevo.'],
  [/^¿Cuántos cubos tendrá/, 'Mira cuánto crece cada torre.'], [/^¿Cuántos cubos tiene la torre/, 'Mira la torre de antes y la de después.'],
  [/^¿Cómo es la secuencia/, 'Mira si los números suben o bajan.'],
  [/^¿Qué suma muestra|es multiplicación/, 'Cuenta cuántos hay en cada grupo.'],
  [/^¿Qué multiplicación muestran las filas/, 'Cuenta las filas y después cuántos hay en cada una.'],
  [/^¿Cuántos dulces hay en cada uno/, 'Son las mismas filas, pero giradas.'],
  [/^¿Cuántas ruedas/, 'Cada bicicleta tiene 2.'], [/^¿Cuántas láminas/, 'Mira cuántas trae cada sobre.'],
  [/^¿Cuánt[oa]s .* hay\?/, 'Todos los grupos tienen lo mismo.'],
  [/^¿Qué pasa primero/, 'Piensa en tu día, desde que te levantas.'],
  [/^¿Qué mide (más|menos) de 1 metro/, 'Un metro es casi tan alto como tú.'],
  [/^¿Cuántos días tiene/, 'Pueden ser 28, 30 o 31.'],
  [/^¿Qué hora marca/, 'Antes de los dos puntos va la hora.'],
  [/^¿Qué reloj marca .*(mañana|tarde|noche)/, 'AM es de la mañana. PM es de la tarde o de la noche.'],
  [/^¿Qué reloj marca/, 'Mira primero la hora y después los minutos.'],
  [/^¿Cuántos minutos tiene una hora/, 'Es el doble de media hora.'], [/^¿Cuántos minutos son media hora/, 'Es la mitad de una hora.'], [/^¿Cuántas horas tiene un día/, 'Cuenta el día completo, con su noche.'],
  [/^¿Cuánt[oa]s (clips|gomas|cubos) mide/, 'Cuenta de una punta a la otra.'],
  [/^¿Cuánto mide/, 'Mira en qué número termina.'],
  [/^¿Con qué medirías/, 'Piensa si es algo chico o algo grande.'],
  [/^¿Cuántos centímetros tiene/, 'Un metro es mucho más largo que tu regla.'],
  [/^¿Cuál es el más (pesado|liviano)/, 'Imagina que los tomas con la mano.'],
];
const vozQ = q => { const p = String(q.prompt), igual = !q.voice || q.voice === q.prompt; if (!igual) return q.voice; const h = PISTAS.find(([re]) => re.test(p.replace(/<[^>]+>/g, ''))); return h ? `${p} ${h[1]}` : p; };

/* ---------- Lecciones ---------- */
function viewLesson() {
  if (cur.id === 'intro') return lessonIntro();
  if (cur.id === 'intro3d') return lessonIntro3D();
  if (cur.id === 'intro123') return lessonIntroNum();
  if (cur.id === 'intro4') return lessonIntroPat();
  if (cur.id === 'intro5') return lessonIntroMul();
  if (cur.id === 'intro6') return lessonIntroMed();
  const F = FIG[cur.id];
  return F.kind === 'num' ? NUMLESSON[F.id](F) : F.kind === '3d' ? lessonSolid(F) : lessonShape(F);
}
function doneStep(id, title, sub, say) {
  return { say, render: b => { b.innerHTML = `<div class="col trophy"><h2>${title}</h2><div class="star-big">${starSvg(true, 180)}</div><span class="sub">${sub}</span></div>`; if (award('lesson', id)) { confetti(); sfx.win(); } } };
}
function lessonShape(S) {
  const nm = `${S.art} ${S.name}`;
  const objs = pickFresh(OBJ.filter(o => o.shape === S.id), 3, S.id);
  runSteps([
    { say: `¡Hoy vamos a conocer ${nm}!`, render: b => b.innerHTML = `<div class="col">${polySvg(S, { cls: 'big draw', sw: 6 })}<h2>${cap(nm)}</h2><span class="sub">Un polígono de ${S.n} lados</span></div>` },
    { gate: true, say: `Toca cada lado ${del(S)} para contarlos. Los lados son las líneas rectas.`, render: (b, c) => stepCount(b, c, S, 'side') },
    { gate: true, say: 'Ahora toca cada vértice. Los vértices son las esquinas.', render: (b, c) => stepCount(b, c, S, 'vertex') },
    { say: S.fact, render: b => b.innerHTML = `<div class="fact-wrap">${polySvg(S, { sw: 5 })}<div class="fact"><span class="fx">Dato curioso</span>${S.fact}</div></div>` },
    { say: `Mira dónde encontramos ${nm}. Toca cada uno para escuchar su nombre.`, render: b => { b.innerHTML = `<div class="col"><h2>¿Dónde lo encontramos?</h2><div class="objs">${objCards(objs)}</div></div>`; bindObjNames(b); } },
    doneStep(S.id, '¡Lección completa!', `${cap(nm)} · ${S.n} lados · ${S.n} vértices`, `¡Lo lograste, ${save.name}! Ahora ya conoces ${nm}.`),
  ], () => go('island', { id: S.id }), S.d);
}
/* ícono pequeño de cada tipo de cara (con su color fijo) */
const trayIcon = k => `<svg viewBox="0 0 40 40" class="ti">${{
  tri: `<polygon points="20,5 36,34 4,34" fill="${FACECOL.tri}"/>`, sq: `<rect x="7" y="7" width="26" height="26" fill="${FACECOL.sq}"/>`,
  rect: `<rect x="3" y="11" width="34" height="18" fill="${FACECOL.rect}"/>`, circ: `<circle cx="20" cy="20" r="15" fill="${FACECOL.circ}"/>`,
  curva: `<path d="M3 26C10 8 18 8 20 20S30 32 37 14V34H3Z" fill="${FACECOL.curva}"/>`,
}[k]}</svg>`;

/* paso que cuenta caras, aristas o vértices marcándolos uno a uno sobre la figura 3D */
function countStep(B, kind) {
  const M = MESH[B.id], s = stats(B.id), nm = `${B.art} ${B.name}`;
  const n = { caras: s.caras, aristas: s.aristas, vertices: s.vertices }[kind];
  const word = { caras: n === 1 ? 'cara' : 'caras', aristas: n === 1 ? 'arista' : 'aristas', vertices: n === 1 ? 'vértice' : 'vértices' }[kind];
  const intro = {
    caras: 'Las caras son las partes planas. ¡Mira cómo las contamos!',
    aristas: 'Las aristas son las líneas donde se juntan dos caras. ¡Contemos!',
    vertices: 'Los vértices son las puntas, donde se juntan las aristas. ¡Contemos!',
  }[kind];
  const end = kind === 'caras' ? `¡${cap(nm)} tiene ${facesSentence(B)}!`
    : n ? `¡${cap(nm)} tiene ${n} ${word}!${kind === 'aristas' && !s.poly ? ' Sus aristas son curvas.' : ''}`
      : `¡${cap(nm)} no tiene ${word}${kind === 'vertices' ? ': no tiene ninguna punta' : ''}!`;
  return {
    gate: n > 0, say: n ? intro : end,
    render: (b, ctx) => {
      b.innerHTML = `<div class="count3d"><canvas class="c3d grab big3d"></canvas>
        <div class="side-panel"><div class="counter"><b class="cn">0</b> ${word}</div><div class="tray"></div>
        <p class="explain">${n ? intro : end}</p><button class="btn ghost sm again" hidden>Contar otra vez</button></div></div>`;
      const cv = $('canvas', b), hl = { faces: new Map(), edges: new Map(), verts: new Map() }, painted = new Map();
      cv.dataset.on = 1;
      view3D(cv, B.id, { interactive: true, blank: kind === 'caras', painted, hl });
      if (!n) { if (kind === 'caras' && s.curved) painted.set(M.groups.length - 1, FACECOL.curva); return; }
      const run = async () => {
        hl.faces.clear(); hl.edges.clear(); hl.verts.clear(); painted.clear();
        $('.tray', b).innerHTML = ''; $('.counter', b).classList.remove('full'); $('.again', b).hidden = true;
        await sleep(1600);
        const TYPE_ORDER = ['sq', 'tri', 'rect', 'circ', 'curva'];
        const items = kind === 'caras' ? M.groups.map((G, g) => g).sort((a, b) => TYPE_ORDER.indexOf(faceKey(M.groups[a])) - TYPE_ORDER.indexOf(faceKey(M.groups[b]))) : kind === 'aristas' ? M.edges.map((_, i) => i) : M.verts;
        let k = 0;
        for (const it of items) {
          if (!cv.isConnected) return;
          if (kind === 'caras') {
            const G = M.groups[it]; painted.set(it, FACECOL[faceKey(G)]);
            if (!G.flat) { $('.tray', b).insertAdjacentHTML('beforeend', `<span class="tplus">+</span>${trayIcon('curva')}`); continue; }
            hl.faces.set(it, ++k); $('.tray', b).insertAdjacentHTML('beforeend', trayIcon(G.shape));
          } else if (kind === 'aristas') hl.edges.set(it, ++k);
          else hl.verts.set(it, ++k);
          $('.cn', b).textContent = k; sfx.tap(k);
          await sleep(n > 8 ? 330 : 450);
        }
        if (!cv.isConnected) return;
        $('.counter', b).classList.add('full'); $('.explain', b).textContent = end; $('.again', b).hidden = false;
        sfx.ok(); poli.cheer(end); ctx.unlock();
      };
      $('.again', b).onclick = () => { sfx.pop(); run(); };
      run();
    },
  };
}

function lessonSolid(B) {
  const nm = `${B.art} ${B.name}`, s = stats(B.id);
  const objs = pickFresh(OBJ3.filter(o => o.shape === B.id), 3, B.id);
  const q = B.print
    ? (b, c) => {
      const ks = shuffle([B.print, ...pick(['sq', 'rect', 'tri', 'circ'].filter(k => k !== B.print), 2)]), cols = shuffle(COLORS);
      choice(b, {
        prompt: `Si apoyas ${nm} sobre ${B.base} en plastilina, ¿qué huella deja?`, shape: c3(B.id, 'qc3'),
        opts: ks.map((k, i) => ({ html: flatOpt(k, cols[i]), ok: k === B.print, say: `¡Sí! Deja la huella de un ${NAME2D[k]}.`, hint: 'Mira bien la cara de abajo. ¡Inténtalo otra vez!' })),
        onRight: () => c.unlock(),
      });
    }
    : (b, c) => choice(b, {
      prompt: `¿${cap(nm)} puede rodar?`, shape: c3(B.id, 'qc3'), cls: 'txt',
      opts: [{ html: 'Sí, rueda', ok: true, say: '¡Sí! Rueda hacia todos lados, porque es curva.' }, { html: 'No rueda', ok: false, hint: 'Piensa en una pelota… ¿qué pasa si la empujas?' }],
      onRight: () => c.unlock(),
    });
  const chips = chipsFor(B);
  runSteps([
    { say: `${B.art === 'la' ? 'Esta' : 'Este'} es ${nm}. ${B.fact}`,
      render: b => b.innerHTML = `<div class="col">${c3(B.id, 'grab big3d')}<h2>${cap(nm)}</h2><div class="chips">${chips.map(c => `<span class="chip">${c}</span>`).join('')}</div></div>` },
    ...(s.caras || s.aristas || s.vertices ? [countStep(B, 'caras'), countStep(B, 'aristas'), countStep(B, 'vertices')] : []),
    { gate: true, say: B.print ? `Si apoyas ${nm} sobre ${B.base} en plastilina, ¿qué huella deja?` : `¿${cap(nm)} puede rodar?`, render: q },
    { say: `Mira dónde encontramos ${nm}. Toca cada uno para escuchar su nombre.`, render: b => { b.innerHTML = `<div class="col"><h2>¿Dónde lo encontramos?</h2><div class="objs">${objCards(objs)}</div></div>`; bindObjNames(b); } },
    doneStep(B.id, '¡Lección completa!', `${cap(nm)} · ${chips.join(' · ')}`, `¡Lo lograste, ${save.name}! ${cap(nm)} ${stats(B.id).caras ? 'tiene ' : ''}${facesSentence(B)}.`),
  ], () => go('island', { id: B.id }), B.d);
}

function lessonIntro() {
  const mkQ = askPoly => (b, c) => {
    const polyS = pick(SHAPES, askPoly ? 1 : 2), np = pick(NPKEYS, askPoly ? 2 : 1), cols = shuffle(COLORS);
    const opts = shuffle([
      ...polyS.map((S, i) => ({ html: polyOpt(S, cols[i]), ok: askPoly, say: `¡Sí! ${cap(S.art)} ${S.name} es un polígono.`, hint: 'Ese sí es un polígono: es cerrado y tiene lados rectos. ¡Busca otro!' })),
      ...np.map((k, i) => ({ html: optSvg(NONPOLY[k].svg(cols[i + 3])), ok: !askPoly, say: '¡Correcto! Esa no es un polígono.', hint: NONPOLY[k].hint })),
    ]);
    choice(b, { prompt: askPoly ? '¿Cuál es un polígono?' : '¿Cuál NO es un polígono?', opts, onRight: () => c.unlock() });
  };
  runSteps([
    { say: `¡Hola, ${save.name}! Un polígono es una figura cerrada, con lados rectos. Las líneas se llaman lados y las esquinas se llaman vértices.`,
      render: b => {
        const S = SH.pent;
        b.innerHTML = `<div class="fact-wrap"><svg viewBox="-30 -20 260 240" class="big" style="--board:min(42vh,380px)">
          <polygon points="${ps(S.pts)}" fill="${S.l}" stroke="${S.c}" stroke-width="6" stroke-linejoin="round"/>
          ${S.pts.map(p => `<circle cx="${p[0]}" cy="${p[1]}" r="9" fill="${S.d}" stroke="#fff" stroke-width="3"/>`).join('')}
          <g font-family="Baloo 2,Arial" font-weight="800" font-size="16">
           <rect x="-28" y="86" width="56" height="26" rx="13" fill="#fff"/><text x="0" y="105" text-anchor="middle" fill="${S.d}">lado</text>
           <rect x="76" y="-18" width="78" height="26" rx="13" fill="#ffc233"/><text x="115" y="1" text-anchor="middle" fill="#5a3a00">vértice</text>
          </g></svg>
          <div class="fact"><span class="fx">Un polígono es…</span><ul class="rules">
            <li>🔒 una figura <b>cerrada</b></li><li>📏 con lados <b>rectos</b></li><li>📍 con <b>vértices</b> (esquinas)</li></ul></div></div>`;
      } },
    { gate: true, say: 'Ahora tú. Toca el polígono.', render: mkQ(true) },
    { gate: true, say: 'Otra más. ¿Cuál NO es un polígono?', render: mkQ(false) },
    { gate: true, say: 'Última. Toca el polígono.', render: mkQ(true) },
    doneStep('intro', '¡Muy bien!', 'Se abre la isla del triángulo', `¡Genial, ${save.name}! Ya sabes qué es un polígono. Ahora conoceremos a los más famosos.`),
  ], () => go('map'), '#1b9f72');
}

/* pregunta 2D vs 3D */
function q2d3d(want3d) {
  const cols = shuffle(COLORS);
  const flats = pick(['tri', 'sq', 'rect', 'pent', 'hex', 'circ'], want3d ? 2 : 1);
  const solids = pick(SOLIDS, want3d ? 1 : 2);
  return {
    prompt: want3d ? '¿Cuál es una figura 3D?' : '¿Cuál es una figura 2D?', shape: '',
    opts: shuffle([
      ...flats.map((k, i) => ({ html: flatOpt(k, cols[i]), ok: !want3d, say: `¡Sí! El ${NAME2D[k] || SH[k].name} es plano: es 2D.`, hint: 'Esa es plana, como un dibujo en un papel. Es 2D.' })),
      ...solids.map(B => ({ html: c3(B.id), ok: want3d, say: `¡Sí! ${cap(B.art)} ${B.name} tiene volumen: es 3D.`, hint: `Esa tiene volumen, la puedes tomar con la mano. Es 3D.` })),
    ]),
  };
}
function lessonIntro3D() {
  const mkQ = want3d => (b, c) => { const q = q2d3d(want3d); choice(b, { ...q, onRight: () => c.unlock() }); };
  runSteps([
    { say: `¡Hola, ${save.name}! Las figuras 2D son planas, como un dibujo en un papel. Las figuras 3D tienen volumen: las puedes tomar con tus manos.`,
      render: b => b.innerHTML = `<div class="duo">
        <div class="panel"><span class="tagx" style="background:#ff6b6b">2D</span>${polySvg(SH.sq, { sw: 6 })}<p>Es <b>plana</b>, como un dibujo en un papel.</p></div>
        <div class="panel"><span class="tagx" style="background:#7c5cff">3D</span>${c3('cubo', 'grab')}<p>Tiene <b>volumen</b>, ¡la puedes tomar!</p></div></div>` },
    { say: 'El cuadrado es plano, pero el cubo tiene caras con forma de cuadrado. ¡Las figuras 3D tienen figuras 2D en sus caras!',
      render: b => b.innerHTML = `<div class="duo">
        <div class="panel">${polySvg(SH.sq, { sw: 6 })}<p>Cuadrado · 2D</p></div>
        <div class="panel">${c3('cubo', 'grab')}<p>Cubo · 3D</p></div>
        <div class="panel">${optSvg(NONPOLY.circle.svg('#9b6bff'))}<p>Círculo · 2D</p></div>
        <div class="panel">${c3('cilindro', 'grab')}<p>Cilindro · 3D</p></div></div>` },
    { gate: true, say: '¿Cuál es una figura 3D? ¡Tócala!', render: mkQ(true) },
    { gate: true, say: 'Ahora, ¿cuál es una figura 2D?', render: mkQ(false) },
    { gate: true, say: 'Una más. ¿Cuál es 3D?', render: mkQ(true) },
    doneStep('intro3d', '¡Muy bien!', 'Ya sabes distinguir 2D y 3D', `¡Genial, ${save.name}! Ahora vamos a conocer los cuerpos 3D.`),
  ], () => go('map'), '#1b9f72');
}

/* ---------- Construye (2D) ---------- */
function viewBuild() {
  const S = SH[cur.id], n = S.n;
  const draw = first => {
    const ang = first ? 0 : (Math.random() * 360 | 0) * Math.PI / 180;
    const cs = Math.cos(ang), sn = Math.sin(ang);
    const P = S.pts.map(([x, y]) => { const dx = x - 100, dy = y - 100; return [200 + (dx * cs - dy * sn) * 1.7, 200 + (dx * sn + dy * cs) * 1.7].map(v => Math.max(48, Math.min(352, v))); });
    const el = frame(`<div class="board-wrap">
      <svg class="board" viewBox="0 0 400 400"><g id="fill"></g><g id="segs"></g><g id="dots">${P.map((p, i) => `<g class="dot" data-i="${i}"><circle class="r" cx="${p[0]}" cy="${p[1]}" r="24" fill="#fff" stroke="${S.c}" stroke-width="6"/><text x="${p[0]}" y="${p[1] + 9}" text-anchor="middle" font-family="Baloo 2,Arial" font-weight="800" font-size="26" fill="${S.d}">${i + 1}</text></g>`).join('')}</g></svg>
      <div class="side-panel" style="--d:${S.d}"><div class="counter" id="cnt"><b id="cn">0</b> de ${n} lados</div><div class="res" id="res"></div></div></div>`);
    let step = 0;
    const dots = $$('.dot', el), segs = $('#segs', el);
    const mark = () => dots.forEach((d, i) => d.classList.toggle('next', i === (step % n) && step <= n));
    mark();
    poli.say(`Toca los puntos en orden, del uno al ${NUM[n]}. Al final, vuelve al uno para cerrar la figura.`);
    dots.forEach(d => d.onclick = () => {
      const i = +d.dataset.i; if (step > n) return;
      const want = step % n;
      if (i !== want) { sfx.bad(); d.animate([{ transform: 'translateX(-8px)' }, { transform: 'translateX(8px)' }, { transform: 'none' }], { duration: 300 }); poli.oops(`Casi. Ahora toca el número ${want + 1}.`); return; }
      if (step > 0) {
        const a = P[(step - 1) % n], b = P[i];
        segs.insertAdjacentHTML('beforeend', `<line class="seg" x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" stroke="${S.c}"/>`);
        $('#cn').textContent = step;
      }
      sfx.tap(step); step++;
      d.querySelector('circle').setAttribute('fill', S.c); d.querySelector('text').setAttribute('fill', '#fff');
      if (step === n) poli.say('¡Casi! Ahora vuelve al número uno para cerrar la figura.');
      if (step === n + 1) finish(); else mark();
    });
    const finish = async () => {
      dots.forEach(d => d.classList.remove('next'));
      await sleep(350);
      $('#fill', el).innerHTML = `<polygon points="${ps(P)}" fill="${S.c}" fill-opacity=".85" stroke="${S.d}" stroke-width="6" stroke-linejoin="round" style="animation:pop .6s;transform-origin:200px 200px"/>`;
      $('#cnt').classList.add('full');
      $('#res').innerHTML = `<div class="big-name">¡${cap(S.name)}!</div><span class="chip">${n} lados</span><span class="chip">${n} vértices</span>`;
      sfx.win(); confetti(70);
      award('build', S.id);
      poli.cheer(`¡Lo construiste! ${cap(S.art)} ${S.name} tiene ${n} lados y ${n} vértices.`);
      setAction('¡Listo!', () => finJuego({ F: S, sub: `${n} lados y ${n} vértices`, otra: () => go('build', { id: S.id, gira: true }) })); // la misma pantalla final de todos los juegos; otra vez: la figura sale girada
    };
  };
  draw(!cur.gira);
}

/* ---------- Pinta las caras (3D) ---------- */
function viewPaint() {
  const B = SB[cur.id], M = MESH[B.id], total = M.groups.length, painted = new Map(), s = stats(B.id), nm = `${B.art} ${B.name}`;
  const word = s.poly ? 'caras' : 'partes';
  const el = frame(`<div class="board-wrap"><canvas class="c3d board3d" id="pc"></canvas>
    <div class="side-panel" style="--d:${B.d}"><div class="counter" id="cnt"><b id="cn">0</b> de ${total} ${word}</div>
    <div class="tray" id="tray"></div><span class="hint3d">Arrastra para girar · Toca para pintar</span><div class="res" id="res"></div></div></div>`);
  let hinted = false, cheered = false;
  const cv = $('#pc', el);
  const api = view3D(cv, B.id, {
    interactive: true, blank: true, painted, onTap: g => {
      if (g == null || painted.has(g)) return;
      const G = M.groups[g], k = faceKey(G);
      painted.set(g, FACECOL[k]); sfx.tap(painted.size);
      $('#tray').insertAdjacentHTML('beforeend', trayIcon(k));
      $('#cn').textContent = painted.size;
      if (painted.size === total) return finish();
      // sin voz en cada toque: solo una pista si ya no quedan caras a la vista, y un ánimo a la mitad
      setTimeout(() => {
        if (!cv.isConnected || hinted) return;
        if ([...api.visibleGroups()].every(x => painted.has(x))) { hinted = true; poli.say('¡Gira la figura con el dedo para encontrar las que faltan!'); }
      }, 250);
      if (!cheered && total > 3 && painted.size === Math.ceil(total / 2)) { cheered = true; poli.cheer(pick(['¡Vas muy bien!', '¡Ya vas en la mitad!', '¡Sigue así!'], 1)[0]); }
    },
  });
  const finish = () => {
    // la bandeja se ordena por tipo de cara para ver el resumen
    const order = ['sq', 'tri', 'rect', 'circ', 'curva'], keys = M.groups.map(faceKey).sort((a, b) => order.indexOf(a) - order.indexOf(b));
    $('#tray').innerHTML = keys.map(trayIcon).join('');
    $('#cnt').classList.add('full');
    $('#res').innerHTML = `<div class="big-name">¡${cap(B.name)}!</div><span class="chip">${cap(facesSentence(B))}</span>`;
    sfx.win(); confetti(80); award('paint', B.id);
    poli.cheer(`¡Pintaste todas! ${cap(nm)} tiene ${facesSentence(B)}.`);
    setAction('¡Listo!', () => finJuego({ F: B, sub: cap(facesSentence(B)), otra: () => go('paint', { id: B.id }) }));
  };
  poli.say(`Pinta todas las ${word} ${del(B)}. Cada tipo de cara tiene su color. ¡No olvides las de atrás!`);
}

/* ---------- Caza en la vida real ---------- */
function viewHunt() {
  const F = FIG[cur.id], is3 = F.kind === '3d';
  const pool = (is3 ? OBJ3 : OBJ).filter(o => o.shape === F.id);
  // una sola ronda: a veces pocos objetos correctos, a veces varios
  const good = pickFresh(pool, Math.min(pool.length, 2 + (Math.random() * 3 | 0)), F.id), TOTAL = 8;
  let others;
  // las dos pirámides se ven muy parecidas en dibujo: no se usan como distractoras entre sí
  const twin = { piramide: 'piramide3', piramide3: 'piramide' }[F.id];
  if (is3) others = pick(OBJ3.filter(o => o.shape !== F.id && o.shape !== twin), TOTAL - good.length);
  else {
    const circ = pick(OBJ.filter(o => o.shape === 'circ' || o.shape === 'curva'), 2);
    others = [...circ, ...pick(OBJ.filter(o => SH[o.shape] && o.shape !== F.id), TOTAL - good.length - circ.length)];
  }
  const cards = shuffle([...good, ...others]);
  let found = 0, missed = false;
  const el = frame(`<div class="hunt-title" style="--d:${F.d}">${figSvg(F)}<span class="tag">Encuentra ${plural(F)}: ${good.length}</span></div>
    <div class="hgrid g8">${objCards(cards, 'hcard')}</div>`);
  poli.say(`Hay ${NUM[good.length]} objetos con forma de ${F.name}. ¡Encuéntralos!`);
  $$('.hcard', el).forEach(c => c.onclick = () => {
    if (c.classList.contains('right')) return;
    const o = OBJS[c.dataset.id];
    if (o.shape === F.id) {
      c.classList.add('right'); found++; sfx.ok();
      const left = good.length - found;
      if (!left) {
        track(is3 ? 'fig3d' : 'poli', !missed);
        setTimeout(() => { confetti(); sfx.win(); award('hunt', F.id); poli.cheer(`¡Los encontraste todos, ${save.name}!`); setAction('¡Listo!', () => finJuego({ F, sub: '¡Los encontraste todos!', otra: () => go('hunt', { id: F.id }) })); }, 400);
      } else if (left === 1) poli.cheer('¡Falta uno!');
    } else {
      missed = true; c.classList.remove('wrong'); void c.offsetWidth; c.classList.add('wrong'); sfx.bad();
      const why = o.shape === 'circ' ? `${cap(o.n)} es redondo.` : o.shape === 'curva' ? `${cap(o.n)} tiene curvas.` : `${cap(o.n)} tiene forma de ${FIG[o.shape].name}.`;
      poli.oops(why);
    }
  });
}

/* ---------- Gran Desafío ---------- */
function makeQuestion(type) {
  if (type.startsWith('n:')) return freshQ(() => NQ[type.slice(2)]());
  const cols = shuffle(COLORS);
  const S = pick(SHAPES, 1)[0];
  if (type === 'sides' || type === 'vert') {
    const word = type === 'sides' ? 'lados' : 'vértices';
    const wrong = pick([3, 4, 5, 6, 7, 8].filter(x => x !== S.n), 2);
    return { prompt: `¿Cuántos ${word} tiene?`, shape: polySvg(S, { cls: 'qshape' }),
      opts: shuffle([S.n, ...wrong].map(v => ({ html: v, ok: v === S.n, say: `¡Sí! Tiene ${NUM[S.n]} ${word}.`, hint: `Cuenta otra vez ${type === 'sides' ? 'las líneas rectas' : 'las esquinas'}.` }))) };
  }
  if (type === 'name') {
    const wrong = pick(SHAPES.filter(s => s.id !== S.id), 2);
    return { prompt: '¿Cómo se llama esta figura?', shape: polySvg(S, { cls: 'qshape' }), cls: 'txt',
      opts: shuffle([S, ...wrong].map(s => ({ html: cap(s.name), ok: s.id === S.id, say: `¡Correcto! Es ${S.art} ${S.name}.`, hint: 'Mira cuántos lados tiene y piensa otra vez.' }))) };
  }
  if (type === 'notpoly') {
    const k = pick(NPKEYS, 1)[0], ps2 = pick(SHAPES, 2);
    return { prompt: '¿Cuál NO es un polígono?',
      opts: shuffle([...ps2.map((s, i) => ({ html: polyOpt(s, cols[i]), ok: false, hint: 'Ese sí es un polígono. ¡Busca otro!' })), { html: optSvg(NONPOLY[k].svg(cols[3])), ok: true, say: '¡Correcto!' }]) };
  }
  if (type === 'poly') {
    const ks = pick(NPKEYS, 2);
    return { prompt: '¿Cuál es un polígono?',
      opts: shuffle([{ html: polyOpt(S, cols[0]), ok: true, say: `¡Sí! ${cap(S.art)} ${S.name} es un polígono.` }, ...ks.map((k, i) => ({ html: optSvg(NONPOLY[k].svg(cols[i + 1])), ok: false, hint: NONPOLY[k].hint }))]) };
  }
  /* preguntas 3D */
  const B = pick(SOLIDS, 1)[0];
  if (type === 'is3d' || type === 'is2d') return q2d3d(type === 'is3d');
  if (type === 'name3d') {
    const wrong = pick(SOLIDS.filter(s => s.id !== B.id), 2);
    return { prompt: '¿Cómo se llama este cuerpo?', shape: c3(B.id, 'qc3'), cls: 'txt',
      opts: shuffle([B, ...wrong].map(s => ({ html: cap(s.name), ok: s.id === B.id, say: `¡Correcto! Es ${B.art} ${B.name}.`, hint: 'Míralo bien: ¿tiene puntas? ¿es curvo?' }))) };
  }
  if (type === 'print') {
    const P = pick(SOLIDS.filter(s => s.print), 1)[0];
    const ks = shuffle([P.print, ...pick(['sq', 'rect', 'tri', 'circ'].filter(k => k !== P.print), 2)]);
    return { prompt: `¿Qué huella deja ${P.art} ${P.name} ${P.art === 'la' ? 'apoyada' : 'apoyado'} sobre ${P.base}?`, shape: c3(P.id, 'qc3'),
      opts: ks.map((k, i) => ({ html: flatOpt(k, cols[i]), ok: k === P.print, say: `¡Sí! La huella es un ${NAME2D[k]}.`, hint: 'Piensa en su cara de abajo.' })) };
  }
  if (type === 'rolls') {
    const yes = pick(SOLIDS.filter(s => s.id === 'esfera' || s.id === 'cilindro'), 1)[0], no = pick(SOLIDS.filter(s => !s.rolls), 2);
    return { prompt: '¿Cuál puede rodar?',
      opts: shuffle([{ html: c3(yes.id), ok: true, say: `¡Sí! ${cap(yes.art)} ${yes.name} rueda porque tiene una parte curva.` }, ...no.map(s => ({ html: c3(s.id), ok: false, hint: `${cap(s.art)} ${s.name} solo tiene caras planas, no rueda.` }))]) };
  }
  if (type === 'count3d') {
    const P = pick(SOLIDS.filter(s => stats(s.id).poly), 1)[0], st = stats(P.id);
    const [k, word, hint] = pick([['caras', 'caras', 'Cuenta las partes planas.'], ['aristas', 'aristas', 'Cuenta las líneas donde se juntan dos caras.'], ['vertices', 'vértices', 'Cuenta las puntas.']], 1)[0];
    const n = st[k], wrong = pick([-3, -2, -1, 1, 2, 3].map(d => n + d).filter(v => v > 0), 2);
    return { prompt: `¿${k === 'vertices' ? 'Cuántos' : 'Cuántas'} ${word} tiene ${P.art} ${P.name}?`, shape: c3(P.id, 'qc3 grab'),
      opts: shuffle([n, ...wrong].map(v => ({ html: v, ok: v === n, say: `¡Sí! Tiene ${n} ${word}.`, hint: `${hint} ¡Puedes ${P.art === 'la' ? 'girarla' : 'girarlo'}!` }))) };
  }
}
function viewChallenge() {
  const ch = CH[cur.ch] ? cur.ch : 1, key = CH[ch].chal;
  /* fin: la última pregunta siempre es de este grupo (Medición cierra con las cintas) */
  const fin = CH[ch].fin, ts = shuffle(CH[ch].types).slice(0, (CH[ch].chalN || 8) - (fin ? 1 : 0)); if (fin) ts.push(pick(fin, 1)[0]);
  const qs = ts.map(makeQuestion); // chalN: preguntas del desafío (8; Medición 10, sorteadas de su lista)
  const res = []; let qi = 0;
  const show = () => {
    const q = qs[qi];
    const el = frame(`<div class="progress">${qs.map((_, i) => `<i class="${i < qi ? (res[i] ? 'ok' : 'meh') : i === qi ? 'now' : ''}"></i>`).join('')}</div><div class="stepbody"></div>`);
    choice($('.stepbody', el), { ...qArgs(q), onRight: first => { res[qi] = first; track(topicOf(ts[qi]), first); afterSay(() => { qi++; qi < qs.length ? show() : finish(); }, el); } });
    poli.say(q.voice || q.prompt); // (Gran Desafío: sin pistas)
  };
  const finish = () => {
    const good = res.filter(Boolean).length, n = qs.length, stars = good >= Math.ceil(n * 7 / 8) ? 3 : good >= Math.ceil(n * 5 / 8) ? 2 : 1; // con 8: 7 y 5
    if (stars > (save[key] || 0)) { save[key] = stars; persist(); refreshStars(true); }
    if (!demoMode) { (save.chalN ||= {})[key] = CH[ch].figs.length; persist(); } // ya jugó el desafío con todas las islas: deja de ser «¡Nuevo!»
    sfx.win(); confetti(160);
    frame(`<div class="stepbody"><div class="col trophy"><h2>¡Terminaste el desafío!</h2><div style="display:flex;gap:6px">${[0, 1, 2].map(i => `<div class="star-big" style="animation-delay:${.2 + i * .25}s">${starSvg(i < stars, 110)}</div>`).join('')}</div><span class="sub">${good} de ${qs.length} a la primera</span></div></div>`);
    setAction('Volver al mapa', () => go('map'));
    poli.cheer(stars === 3 ? `¡Perfecto, ${save.name}! Eres ${CH[ch].champ()}.` : `¡Buen trabajo, ${save.name}! Puedes volver a jugar para ganar más estrellas.`);
  };
  show();
}

/* ---------- Taller libre ---------- */
function viewWorkshop() {
  const N = 6, GAP = 64, OFF = 40;
  const grid = [];
  for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) grid.push([OFF + c * GAP, OFF + r * GAP]);
  const cross = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const segInt = (a, b, c, d) => { const d1 = cross(a, b, c), d2 = cross(a, b, d), d3 = cross(c, d, a), d4 = cross(c, d, b); return d1 * d2 < 0 && d3 * d4 < 0; };
  let pts = [], closed = false;
  const el = frame(`<div class="board-wrap"><svg class="board" viewBox="0 0 400 400">
      <g id="fill"></g><g id="segs"></g>
      ${grid.map(([x, y], i) => `<g class="dot" data-i="${i}"><circle class="r" cx="${x}" cy="${y}" r="9" fill="#cfd5f5"/><circle cx="${x}" cy="${y}" r="28" fill="transparent"/></g>`).join('')}
    </svg>
    <div class="side-panel" style="--d:#5a3fe0"><div class="counter" id="cnt"><b id="cn">0</b> lados</div><div class="res" id="res"></div>
      <button class="btn ghost sm" id="clr">Borrar</button></div></div>`);
  const redraw = () => {
    const col = '#7c5cff';
    $('#segs', el).innerHTML = pts.map((p, i) => i === 0 ? '' : `<line x1="${pts[i - 1][0]}" y1="${pts[i - 1][1]}" x2="${p[0]}" y2="${p[1]}" stroke="${col}" stroke-width="9" stroke-linecap="round"/>`).join('') +
      (closed ? `<line x1="${pts[pts.length - 1][0]}" y1="${pts[pts.length - 1][1]}" x2="${pts[0][0]}" y2="${pts[0][1]}" stroke="${col}" stroke-width="9" stroke-linecap="round"/>` : '');
    $('#fill', el).innerHTML = closed ? `<polygon points="${ps(pts)}" fill="${col}" fill-opacity=".3"/>` : '';
    $$('.dot', el).forEach((d, i) => { const on = pts.some(p => p[0] === grid[i][0] && p[1] === grid[i][1]); const c = d.querySelector('.r'); c.setAttribute('fill', on ? col : '#cfd5f5'); c.setAttribute('r', on ? 14 : 9); });
    $('#cn').textContent = closed ? pts.length : Math.max(0, pts.length - 1);
  };
  const reset = () => { pts = []; closed = false; $('#res').innerHTML = ''; $('#cnt').classList.remove('full'); redraw(); };
  const validate = () => {
    const n = pts.length;
    for (let i = 0; i < n; i++) {
      const a = pts[(i + n - 1) % n], b = pts[i], c = pts[(i + 1) % n];
      if (cross(a, b, c) === 0) return 'Hay tres puntos en línea recta. ¡Mueve alguno para hacer una esquina!';
    }
    for (let i = 0; i < n; i++) for (let j = i + 2; j < n; j++) {
      if (i === 0 && j === n - 1) continue;
      if (segInt(pts[i], pts[(i + 1) % n], pts[j], pts[(j + 1) % n])) return 'Tus líneas se cruzan. Un polígono no se cruza a sí mismo. ¡Inténtalo otra vez!';
    }
    return '';
  };
  $$('.dot', el).forEach((d, i) => d.onclick = () => {
    if (closed) return;
    const p = grid[i];
    if (pts.length >= 3 && p[0] === pts[0][0] && p[1] === pts[0][1]) {
      const err = validate();
      if (err) { sfx.bad(); poli.oops(err); reset(); return; }
      closed = true; redraw(); sfx.win(); confetti(70); $('#cnt').classList.add('full');
      const n = pts.length; let name = POLYNAMES[n] || `polígono de ${n} lados`;
      const dt = (a, b, c) => (b[0] - a[0]) * (c[0] - b[0]) + (b[1] - a[1]) * (c[1] - b[1]);
      if (n === 4 && [0, 1, 2, 3].every(k => dt(pts[k], pts[(k + 1) % 4], pts[(k + 2) % 4]) === 0)) {
        const l = k => Math.hypot(pts[(k + 1) % 4][0] - pts[k][0], pts[(k + 1) % 4][1] - pts[k][1]);
        name = Math.abs(l(0) - l(1)) < 1 ? 'cuadrado' : 'rectángulo';
      }
      $('#res').innerHTML = `<div class="big-name">¡${cap(name)}!</div><span class="chip">${n} lados</span><span class="chip">${n} vértices</span>`;
      poli.cheer(`¡Creaste un ${name}! Tiene ${n} lados y ${n} vértices.`);
      return;
    }
    if (pts.some(q => q[0] === p[0] && q[1] === p[1])) { sfx.bad(); return; }
    if (pts.length >= 10) { poli.oops('¡Qué polígono tan grande! Toca el primer punto para cerrarlo.'); return; }
    pts.push(p); sfx.tap(pts.length); redraw();
    if (pts.length === 3) poli.say('Ya puedes cerrar la figura tocando el primer punto, ¡o seguir agregando más!');
  });
  $('#clr').onclick = () => { sfx.pop(); reset(); };
  poli.say('Toca los puntos para dibujar tu propio polígono. Para cerrarlo, vuelve a tocar el primer punto. ¡Yo te digo cómo se llama!');
}

/* =========================================================
   Arranque
   ========================================================= */
function initBg() {
  let h = '<div class="sun"></div>';
  for (let i = 0; i < 5; i++) h += `<div class="cloud" style="top:${6 + i * 14}%;animation-duration:${60 + i * 22}s;animation-delay:-${i * 19}s;transform:scale(${.8 + (i % 3) * .3})"></div>`;
  for (let i = 0; i < 12; i++) {
    const n = 3 + (i % 6), sz = 26 + (i * 17) % 50;
    h += `<svg class="poly" viewBox="0 0 100 100" style="left:${(i * 83) % 96}%;top:${(i * 37 + 10) % 78}%;width:${sz}px;animation-duration:${6 + (i % 5) * 2}s;animation-delay:-${i}s"><polygon points="${rs(n, -90, 44)}" fill="${COLORS[i % 6]}"/></svg>`;
  }
  $('#bg').innerHTML = h;
}
function updateVoiceIcon() {
  const on = save.voice || save.fx;
  $('#btnVoice').setAttribute('aria-label', on ? 'Silenciar' : 'Activar sonido');
  $('#icoVoice').innerHTML = on
    ? '<path d="M4 9v6h4l5 4V5L8 9H4z" fill="currentColor"/><path d="M16 8.5a5 5 0 010 7M18.5 6a8.5 8.5 0 010 12" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/>'
    : '<path d="M4 9v6h4l5 4V5L8 9H4z" fill="currentColor"/><path d="M17 9l5 6M22 9l-5 6" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/>';
}
$('#poli').innerHTML = POLI_SVG;
$('#btnBack').onclick = () => { if (stepBack) { sfx.pop(); stepBack(); return; } const t = backTarget(); if (t) go(t[0], t[1] || {}); };
$('#btnVoice').onclick = () => { const on = !(save.voice || save.fx); save.voice = save.fx = on; persist(); updateVoiceIcon(); if (!on) speechSynthesis?.cancel?.(); else sfx.pop(); };
$('#starsPill').onclick = () => { if (cur.name !== 'premios' && !demoMode && !tourOn) go('premios'); };
$('#replay').onclick = () => { sfx.pop(); if (lastSay) { const v = save.voice; save.voice = true; speak(lastSay); save.voice = v; } };
/* al girar el celular, el mapa se rearma (solo si cambia de vertical a horizontal) */
let lastVert = isVertical(), rsT;
addEventListener('resize', () => {
  clearTimeout(rsT);
  rsT = setTimeout(() => { if (cur.name === 'map') $('#title').textContent = titleFor(); const v = isVertical(); if (v !== lastVert) { lastVert = v; if (cur.name === 'map') viewMap(); } }, 250);
});
(() => {
  const SEL = '.round[aria-label],.warr[aria-label],#replay';
  let timer = 0, fired = false, tip = null;
  const hide = () => { clearTimeout(timer); if (tip) { tip.remove(); tip = null; } };
  addEventListener('pointerdown', e => {
    if (e.pointerType === 'mouse') return;
    const b = e.target.closest(SEL); if (!b) return;
    fired = false; hide();
    timer = setTimeout(() => {
      fired = true;
      const r = b.getBoundingClientRect(), label = b.getAttribute('aria-label');
      tip = document.createElement('div'); tip.className = 'ptip'; tip.textContent = label; document.body.appendChild(tip);
      const below = r.bottom + 60 < innerHeight;
      tip.style.left = Math.min(innerWidth - 8 - tip.offsetWidth, Math.max(8, r.left + r.width / 2 - tip.offsetWidth / 2)) + 'px';
      tip.style.top = (below ? r.bottom + 10 : r.top - 10 - tip.offsetHeight) + 'px';
      if (navigator.vibrate) navigator.vibrate(12);
      speak(label);
    }, 500);
  }, true);
  addEventListener('pointerup', () => { clearTimeout(timer); if (tip) setTimeout(hide, 1100); }, true);
  addEventListener('pointercancel', hide, true);
  addEventListener('click', e => { if (fired && e.target.closest(SEL)) { e.stopPropagation(); e.preventDefault(); fired = false; } }, true);
  addEventListener('contextmenu', e => { if (e.target.closest(SEL)) e.preventDefault(); });
})();

/* arranca cuando ya cargaron todos los scripts (js/numeros.js agrega el capítulo 3) */
const boot = () => {
  /* al abrir: sin jugadores, la portada con el formulario; con uno solo, directo a su mapa (el jugador y el capítulo
     ya quedan guardados); con dos o más, la portada para que cada niño toque su tarjeta */
  if (root.order.length === 1 && root.cur && save.g) cur = { name: 'map' };
  initBg(); updateVoiceIcon(); render();
  // modo sin internet y actualizarse sola (js/actualiza.js; solo cuando la app está publicada, no al abrir el archivo directo)
  if (typeof actIniciar === 'function') actIniciar();
  else if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) navigator.serviceWorker.register('sw.js').catch(() => { });
};
/* instalar la app: el navegador avisa cuando se puede (Chrome / Android) */
let installPrompt = null;
/* ¿la app ya está instalada? (abierta como app, sin la barra del navegador) */
const appInstalled = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
/* instalar: en Android/Chrome abre la instalación del navegador; si no se puede (iPhone, otros), muestra los pasos */
async function askInstall(after) {
  if (installPrompt) { installPrompt.prompt(); await installPrompt.userChoice; installPrompt = null; if (after) after(); return; }
  const ov = document.createElement('div'); ov.className = 'modal';
  ov.innerHTML = `<div class="mcard" role="dialog" aria-label="Instalar la app"><h2>📲 Instalar la app</h2>${INSTALL_STEPS}<button class="btn" id="mOk">Listo</button></div>`;
  $('#app').appendChild(ov); $('#mOk', ov).onclick = () => { sfx.pop(); ov.remove(); };
}
const INSTALL_STEPS = `<p>Queda con su ícono en la pantalla de inicio y funciona sin internet.</p><ul class="psteps"><li><b>Android (Chrome):</b> menú ⋮ → <i>Instalar app</i> o <i>Agregar a la pantalla principal</i>.</li>
  <li><b>iPad o iPhone (Safari):</b> botón Compartir → <i>Agregar a inicio</i>. En Apple la app instalada guarda su progreso aparte de Safari: usa el respaldo para pasarlo.</li>
  <li><b>Computador (Chrome o Edge):</b> ícono de instalar al final de la barra de direcciones, o menú → <i>Instalar Aprende con Poli</i>.</li></ul>`;
addEventListener('beforeinstallprompt', e => { e.preventDefault(); installPrompt = e; });
document.readyState === 'loading' ? addEventListener('DOMContentLoaded', boot) : boot();
