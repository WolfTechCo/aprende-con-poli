'use strict';
/* =========================================================
   Capítulo 4: Patrones — colores, figuras y patrones que crecen.
   Se enchufa al mismo motor del capítulo 3 (islas tipo 'num', NQ, NUMLESSON, NUMGAME, quizGame, runSteps),
   así que no cambia nada de lo anterior. Los ejercicios son al azar (freshQ) y no se repiten en la sesión.
   Para sumar otra isla: agregarla a PATS, a CH[4].nodes, y definir su lección (NUMLESSON), juegos (NUMGAME),
   ícono (PICON) y preguntas (NQ.xx_*, con su tema en N_TOPIC).
   ========================================================= */

/* ---------- fichas: círculos de colores y figuras ---------- */
const PCOL = [['rojo', '#ff6b6b', '#d94646'], ['azul', '#4ea8ff', '#2a7fd6'], ['amarillo', '#ffc233', '#e09a00'], ['verde', '#22c58b', '#169a6a'], ['morado', '#9b6bff', '#7447e0'], ['naranja', '#ff8a3d', '#e0651a']];
const PSHP = ['círculo', 'cuadrado', 'triángulo', 'estrella', 'rombo'];
const tokKey = t => t.k + t.i;
const tokName = t => t.k === 'c' ? PCOL[t.i][0] : PSHP[t.i];
/* fichas en estilo Gel 3D (piezas de MG.KIT, js/multiplicacion.js): volumen, contorno del mismo color, brillo y carita.
   Las formas mantienen su silueta exacta (círculo, cuadrado, triángulo, estrella, rombo) para que se distingan bien. */
const TOKG = ['rojo', 'azul', 'amarillo', 'verde', 'lila', 'naranja'];
const TOKSH = {
  0: 'M20 5A15 15 0 1 1 19.99 5Z', 1: 'M10 6H30Q34 6 34 10V30Q34 34 30 34H10Q6 34 6 30V10Q6 6 10 6Z', 2: 'M18 6.5Q20 3.5 22 6.5L35 31Q36.6 34 33 34H7Q3.4 34 5 31Z',
  3: null, 4: 'M18 5.2Q20 3.4 22 5.2L34.8 18Q36.6 20 34.8 22L22 34.8Q20 36.6 18 34.8L5.2 22Q3.4 20 5.2 18Z',
};
function tokSvg(t, px = 44) {
  const K = MG.KIT, col = t.k === 'c' ? TOKG[t.i] : 'lila', sh = t.k === 'c' ? 0 : t.i;
  const d = TOKSH[sh] || `M${starPts(20, 21.5, 17).split(' ').join('L')}Z`;
  const fy = { 0: 21, 1: 21, 2: 25, 3: 23, 4: 21 }[sh], fs = { 0: .9, 1: .9, 2: .72, 3: .66, 4: .78 }[sh];
  return `<svg viewBox="0 0 40 41" width="${px}" height="${px}" class="pt" aria-hidden="true">${K.DEFS}<ellipse cx="20" cy="37.5" rx="13" ry="2.6" fill="url(#kg-piso)"/>`
    + K.gel(K.P(d), col, 1.6) + K.arc({ 2: 'M14 21Q16 15 18.5 11', 3: 'M18.2 13.4L19.6 9.4', 4: 'M10.8 19.4L18 12.2' }[sh] || 'M10.5 15Q12.5 9.5 18 8.6', sh === 3 ? 1.7 : 2.2, .8) + `<g transform="translate(20 ${fy})">${K.face(0, fs)}</g></svg>`;
}
/* dibujos de la lección de inicio (en vez de emojis): collar de cuentas, polera a rayas, baldosas y semana */
function patWorld() {
  const K = MG.KIT;
  const collar = `<path d="M6 10Q30 46 54 10" fill="none" stroke="#a86b38" stroke-width="1.6"/>` + Array.from({ length: 7 }, (_, i) => { const x = 8 + i * 7.4, y = 10 + Math.sin(i / 6 * Math.PI) * 17; return K.gel(K.C(x, y, 3.6), i % 2 ? 'azul' : 'rosa', .9); }).join('');
  const polera = K.gel(K.P('M18 6L10 10L4 20L11 24L14 19V52H46V19L49 24L56 20L50 10L42 6Q38 12 30 12Q22 12 18 6Z'), 'blanco', 1.4)
    + [16, 26, 36, 46].map((y, i) => `<path d="M${y < 20 ? 14 : 14} ${y}H46" stroke="${['#ff4d64', '#5fb0ff', '#ff4d64', '#5fb0ff'][i]}" stroke-width="4.4" opacity=".85"/>`).join('') + `<g transform="translate(30 30)">${K.face(0, 1)}</g>`;
  const baldosa = Array.from({ length: 9 }, (_, i) => K.gel(K.R(6 + (i % 3) * 16, 4 + Math.floor(i / 3) * 16, 15, 15, 3), i % 2 ? 'amarillo' : 'menta', .9)).join('');
  const semana = ['L', 'M', 'M', 'J', 'V', 'S', 'D'].map((l, i) => K.gel(K.R(2 + i * 8.2, 18, 7.4, 18, 3), i > 4 ? 'naranja' : 'lila', .8) + `<text x="${5.7 + i * 8.2}" y="30" text-anchor="middle" font-size="6.5" font-weight="800" fill="#fff" font-family="sans-serif">${l}</text>`).join('');
  const one = (g, nm) => `<span class="pw"><svg viewBox="0 0 60 56">${K.DEFS}${g}</svg><small>${nm}</small></span>`;
  return `<div class="pworld">${one(collar, 'Collar')}${one(polera, 'Polera')}${one(baldosa, 'Baldosas')}${one(semana, 'Semana')}</div>`;
}
const patHtml = (toks, hole = -1, tail = false) => `<div class="pat" style="--n:${toks.length + (tail ? 1 : 0)}">${toks.map((t, i) => i === hole ? '<span class="ptq">?</span>' : tokSvg(t)).join('')}${tail ? '<span class="ptq">?</span>' : ''}</div>`;
const patSmall = toks => `<span class="pat sm">${toks.map(t => tokSvg(t, 34)).join('')}</span>`;

/* una "unidad" que se repite: AB, AAB, ABB, ABC, AABB… */
function patUnit(kind) {
  const form = pick(['AB', 'AB', 'ABB', 'AAB', 'ABC', 'AABB'], 1)[0], letters = [...new Set(form)];
  const ids = pick(Array.from({ length: kind === 'c' ? PCOL.length : PSHP.length }, (_, i) => i), letters.length), map = {};
  letters.forEach((ch, j) => map[ch] = { k: kind, i: ids[j] });
  return [...form].map(ch => map[ch]);
}
const unitSay = u => listY(u.map(tokName));
const foreign = (unit, kind, n) => pick(Array.from({ length: kind === 'c' ? PCOL.length : PSHP.length }, (_, i) => ({ k: kind, i })).filter(t => !unit.some(x => tokKey(x) === tokKey(t))), n);
/* tres opciones de ficha: la correcta y dos más (una del mismo patrón si hay, otra de afuera) */
function tokOpts(right, unit, kind, say, hint) {
  const same = shuffle(unit.filter(t => tokKey(t) !== tokKey(right))), wrong = [...same.slice(0, 1), ...foreign(unit, kind, 2)].slice(0, 2);
  return shuffle([right, ...wrong]).map(t => ({ html: tokSvg(t, 56), ok: tokKey(t) === tokKey(right), say, hint }));
}

/* ---------- preguntas de colores y de figuras ---------- */
function patQ(kind, type) {
  const unit = patUnit(kind), u = unit.length, what = kind === 'c' ? 'color' : 'figura', hint = `Mira qué se repite: ${unitSay(unit)}.`;
  const say = t => `¡Sí! El patrón es ${unitSay(unit)} y se repite. Aquí va ${kind === 'c' ? 'el' : (t.i === 3 ? 'la' : 'el')} ${tokName(t)}.`;
  if (type === 'next') {
    const L = u * 2 + (u === 2 ? 1 : rnd(1, u - 1)), seq = Array.from({ length: L }, (_, i) => unit[i % u]), ans = unit[L % u];
    return { prompt: `¿Qué ${what} sigue?`, shape: `<div class="nshape">${patHtml(seq, -1, true)}</div>`, opts: tokOpts(ans, unit, kind, say(ans), hint) };
  }
  if (type === 'miss') {
    const L = u * 3, i = rnd(u, 2 * u - 1), seq = Array.from({ length: L }, (_, k) => unit[k % u]), ans = seq[i];
    return { prompt: `¿Qué ${what} falta?`, shape: `<div class="nshape">${patHtml(seq, i)}</div>`, opts: tokOpts(ans, unit, kind, say(ans), hint) };
  }
  // core: qué parte se repite (las opciones equivocadas llevan una ficha de afuera, así nunca son otra forma de decir lo mismo)
  const seq = Array.from({ length: u * 3 }, (_, k) => unit[k % u]), wrongs = [], tries = shuffle(unit.flatMap((_, p) => foreign(unit, kind, 3).map(f => [p, f])));
  for (const [p, f] of tries) { if (wrongs.length < 2 && !wrongs.some(w => w.p === p && tokKey(w.f) === tokKey(f))) wrongs.push({ p, f }); }
  const opts = shuffle([{ toks: unit, ok: true }, ...wrongs.map(w => ({ toks: unit.map((t, i) => i === w.p ? w.f : t), ok: false }))]);
  return { prompt: '¿Qué parte se repite?', shape: `<div class="nshape">${patHtml(seq)}</div>`, cls: 'txt',
    opts: opts.map(o => ({ html: patSmall(o.toks), ok: o.ok, say: `¡Sí! Se repite ${unitSay(unit)}.`, hint: 'Busca la parte que aparece una y otra vez, desde el principio.' })) };
}

/* ---------- patrones que crecen: torres de cubos ---------- */
function towerSvg(vals, hole = -1, tail = false) {
  const n = vals.length + (tail ? 1 : 0), W = 38, C = 15, rows = Math.max(5, Math.max(...vals) + 1), H = rows * C + 10, svg = []; // filas = torre más alta + 1 (mínimo 5)
  const show = vals.map((v, i) => i === hole ? null : v);
  for (let i = 0; i < n; i++) {
    const x = 6 + i * W, v = show[i];
    if (v) for (let k = 0; k < v; k++) { const y = H - 6 - (k + 1) * C; svg.push(`<rect x="${x}" y="${y}" width="${W - 10}" height="${C - 2}" rx="3.4" fill="url(#kg-azul)" stroke="#1d55a8" stroke-width="1.6"/><path d="M${x + 4} ${y + 3.6}H${x + 12}" stroke="#fff" stroke-width="1.6" stroke-linecap="round" opacity=".8"/>`); if (k === v - 1) svg.push(`<g transform="translate(${x + (W - 10) / 2} ${y + 7})">${MG.KIT.face(0, .55, { sep: 3 })}</g>`); }
    else svg.push(`<rect x="${x}" y="${H - 6 - 4 * C}" width="${W - 10}" height="${4 * C - 2}" rx="5" fill="none" stroke="#9b6bff" stroke-width="3" stroke-dasharray="6 5"/><text x="${x + (W - 10) / 2}" y="${H - 6 - 2 * C + 6}" text-anchor="middle" font-size="22" font-weight="800" fill="#7447e0">?</text>`);
  }
  return `<svg viewBox="0 0 ${n * W + 6} ${H}" class="towers" style="--n:${n};--ar:${(H / (n * W + 6)).toFixed(3)}">${MG.KIT.DEFS}${svg.join('')}</svg>`;
}
const smallChoices = (right, say, hint) => {
  const w = pick([right + 1, right - 1, right + 2, right - 2].filter(v => v > 0 && v !== right), 2);
  return shuffle([right, ...w]).map(v => ({ html: v, ok: v === right, say, hint }));
};
function growQ(type) {
  const s0 = rnd(1, 2), d = rnd(1, 2), cnt = type === 'next' ? 4 : 5, vals = Array.from({ length: cnt }, (_, i) => s0 + d * i), more = `${d === 1 ? 'un cubo' : d + ' cubos'} más`;
  const hint = 'Mira cuántos cubos más tiene cada torre que la anterior.';
  if (type === 'next') {
    const ans = s0 + d * cnt;
    return { prompt: '¿Cuántos cubos tendrá la torre que sigue?', shape: `<div class="nshape">${towerSvg(vals, -1, true)}</div>`, opts: smallChoices(ans, `¡Sí! Cada torre tiene ${more}. La que sigue tiene ${ans}.`, hint) };
  }
  const i = rnd(1, cnt - 2), ans = vals[i];
  return { prompt: '¿Cuántos cubos tiene la torre que falta?', shape: `<div class="nshape">${towerSvg(vals, i)}</div>`, opts: smallChoices(ans, `¡Sí! Cada torre tiene ${more}. A esta le tocan ${ans}.`, hint) };
}

/* preguntas del Gran Desafío y de los juegos (se registran en NQ y su tema en N_TOPIC) */
Object.assign(NQ, {
  pc_next: () => patQ('c', 'next'), pc_miss: () => patQ('c', 'miss'), pc_core: () => patQ('c', 'core'),
  pf_next: () => patQ('f', 'next'), pf_miss: () => patQ('f', 'miss'), pf_core: () => patQ('f', 'core'),
  pg_next: () => growQ('next'), pg_miss: () => growQ('miss'),
});
Object.assign(N_TOPIC, { pc_next: 'pcolor', pc_miss: 'pcolor', pc_core: 'pcolor', pf_next: 'pfigura', pf_miss: 'pfigura', pf_core: 'pfigura', pg_next: 'pcrece', pg_miss: 'pcrece' });

/* ---------- islas del capítulo ---------- */
const PATS = [
  { id: 'pcolor', title: 'Patrones de colores', short: 'Colores', isle: 'los patrones de colores', c: '#ff6b6b', d: '#d94646', l: '#ffd6d6',
    chips: ['Rojo, azul, rojo, azul…', 'Se repite'],
    acts: [{ k: 'lesson', t: 'Aprende', sub: 'Descubre qué se repite' }, { k: 'g1', t: 'Sigue el patrón', sub: 'Elige el color que viene' }, { k: 'g2', t: 'Completa el patrón', sub: 'Encuentra la parte que falta' }] },
  { id: 'pfigura', title: 'Patrones de figuras', short: 'Figuras', isle: 'los patrones de figuras', c: '#9b6bff', d: '#7447e0', l: '#e0d3ff',
    chips: ['Círculo, cuadrado…', 'Se repite'],
    acts: [{ k: 'lesson', t: 'Aprende', sub: 'Las figuras también se repiten' }, { k: 'g1', t: 'Sigue el patrón', sub: 'Elige la figura que viene' }, { k: 'g2', t: 'Completa el patrón', sub: 'Encuentra la parte que falta' }] },
  { id: 'pcrece', title: 'Patrones que crecen', short: 'Que crecen', isle: 'los patrones que crecen', c: '#22c58b', d: '#169a6a', l: '#d2f7e8',
    chips: ['1, 2, 3 cubos…', 'Cada vez más'],
    acts: [{ k: 'lesson', t: 'Aprende', sub: 'Torres que van creciendo' }, { k: 'g1', t: 'Las torres crecen', sub: 'Cuenta los cubos que siguen' }, { k: 'g2', t: 'Completa las torres', sub: 'Encuentra el número que falta' }] },
].map(T => ({ ...T, kind: 'num', name: T.title, ch: 4 }));
/* ícono de la tarjeta del juego 1 de cada isla (en vez del de los bloques de las unidades) */
const PICO = {
  pcolor: '<svg viewBox="0 0 24 24"><circle cx="5.5" cy="12" r="4.2" fill="#ff6b6b"/><circle cx="12" cy="12" r="4.2" fill="#4ea8ff"/><circle cx="18.5" cy="12" r="4.2" fill="#ff6b6b"/></svg>',
  pfigura: '<svg viewBox="0 0 24 24"><circle cx="6" cy="12" r="4.4" fill="#9b6bff"/><polygon points="14,7 19.5,17 8.5,17" fill="#9b6bff" transform="translate(3 0)"/></svg>',
  pcrece: '<svg viewBox="0 0 24 24"><rect x="3" y="15" width="5" height="5" rx="1" fill="#22c58b"/><rect x="9.5" y="10" width="5" height="5" rx="1" fill="#22c58b"/><rect x="9.5" y="15" width="5" height="5" rx="1" fill="#22c58b"/><rect x="16" y="5" width="5" height="5" rx="1" fill="#22c58b"/><rect x="16" y="10" width="5" height="5" rx="1" fill="#22c58b"/><rect x="16" y="15" width="5" height="5" rx="1" fill="#22c58b"/></svg>',
};
PATS.forEach(T => { FIG[T.id] = T; T.ico = { g1: PICO[T.id] }; });
CH[4] = {
  nodes: ['intro4', ...PATS.map(T => T.id), 'challengePat'], intro: 'intro4', chal: 'challengePat', figs: PATS, label: '<span class="cn">4 · </span>Patrones', nm: 'Patrones',
  ico: '<svg viewBox="0 0 24 24"><circle cx="4.5" cy="12" r="3.6" fill="#ff6b6b"/><circle cx="12" cy="12" r="3.6" fill="#4ea8ff"/><circle cx="19.5" cy="12" r="3.6" fill="#ff6b6b"/></svg>',
  introLabel: 'Patrones', sticker: () => ['Detective', 'Descubrir patrones'], chalTitle: 'Gran Desafío de Patrones', champ: () => gx('una campeona', 'un campeón') + ' de los patrones',
  hello: n => `¡${gx('Bienvenida', 'Bienvenido')} al capítulo de los patrones, ${n}! Toca la isla verde.`,
  types: ['n:pc_next', 'n:pf_next', 'n:pc_miss', 'n:pf_miss', 'n:pc_core', 'n:pf_core', 'n:pg_next', 'n:pg_miss'],
};

/* íconos (en el mapa, en la isla y en el álbum) */
const PICON = {
  pcolor: white => [[28, 28, 0], [72, 28, 1], [28, 72, 1], [72, 72, 0]].map(([x, y, k]) => `<circle cx="${x}" cy="${y}" r="21" fill="${white ? '#fff' : PCOL[k][1]}" ${white ? '' : `stroke="${PCOL[k][2]}" stroke-width="4"`}/>`).join(''),
  pfigura: white => { const f = white ? 'fill="#fff"' : 'fill="#9b6bff" stroke="#7447e0" stroke-width="4" stroke-linejoin="round"'; return `<circle cx="28" cy="28" r="21" ${f}/><polygon points="72,6 94,46 50,46" ${f}/><polygon points="28,54 50,94 6,94" ${f}/><circle cx="72" cy="72" r="21" ${f}/>`; },
  pcrece: white => [1, 2, 3, 4].map((n, i) => Array.from({ length: n }, (_, k) => `<rect x="${6 + i * 23}" y="${76 - k * 21}" width="19" height="18" rx="3.5" fill="${white ? '#fff' : '#22c58b'}" ${white ? '' : 'stroke="#169a6a" stroke-width="2.5"'}/>`).join('')).join(''),
};
const _numIcon = numIcon;
numIcon = (id, white) => PICON[id] ? `<svg viewBox="0 0 100 100">${PICON[id](white)}</svg>` : _numIcon(id, white);

/* ---------- lecciones ---------- */
const EX = { c: [{ k: 'c', i: 0 }, { k: 'c', i: 1 }], f: [{ k: 'f', i: 0 }, { k: 'f', i: 2 }] };
const exSeq = (u, n = 6) => Array.from({ length: n }, (_, i) => u[i % u.length]);
/* askStepV: Poli dice una entrada corta («Ahora tú.») y LEE LA PREGUNTA QUE SALIÓ (q.voice o q.prompt), así lo que dice
   y lo que está escrito siempre calzan (pendiente 25). askStep (texto fijo) queda para pasos que no repiten la pregunta */
const askStepV = (intro, gen) => ({ gate: true, say: '', render: (b, c) => { const q = freshQ(gen); choice(b, { ...qArgs(q), onRight: () => c.unlock() }); poli.say(`${intro} ${vozQ(q)}`.trim()); } });
const askStep = (say, gen) => ({ gate: true, say, render: (b, c) => { const q = freshQ(gen); choice(b, { ...qArgs(q), onRight: () => c.unlock() }); } });
function lessonIntroPat() {
  runSteps([
    { say: `¡Hola, ${save.name}! Mira esta fila: rojo, azul, rojo, azul… ¡Se repite una y otra vez! Eso se llama patrón.`,
      render: b => b.innerHTML = `<div class="col">${patHtml(exSeq(EX.c, 6))}<h2>Un patrón es algo que se repite</h2><span class="sub">Una y otra vez, siempre igual</span></div>` },
    askStepV('Ahora tú. Fíjate en lo que se repite.', NQ.pc_next),
    { say: 'Los patrones están en todas partes: en las rayas de una polera, en los azulejos, en la música y hasta en los días de la semana.',
      render: b => b.innerHTML = `<div class="col">${patWorld()}<h2>¡Hay patrones por todos lados!</h2><span class="sub">Tú también puedes inventar uno</span></div>` },
    doneStep('intro4', '¡Muy bien!', 'Se abre la isla de los patrones de colores', `¡Genial, ${save.name}! Ya sabes qué es un patrón.`),
  ], () => go('map'), '#1b9f72');
}
/* tocar cada parte que se repite, en orden (idea de la dueña, 30-11: lecciones que se tocan): la que toca lleva borde punteado; al tocarla
   queda en verde con su cuenta. partes: [html] · dice(i): lo que dice Poli al tocar la parte i */
function stepPartes(b, c, tit, partes, dice, etq) {
  b.innerHTML = `<div class="col pt3"><h2>${tit}</h2><div class="fil">${partes.map((h, i) => `<button class="gru ${i ? '' : 'toca'}" data-i="${i}" aria-label="Parte ${i + 1}">${h}</button>`).join('')}</div></div>`;
  let i = 0;
  $$('.gru', b).forEach(g => g.onclick = () => {
    if (+g.dataset.i !== i) { if (+g.dataset.i > i) poli.oops('Toca la que está marcada.'); return; }
    g.classList.remove('toca'); g.classList.add('ok'); g.insertAdjacentHTML('beforeend', `<em>${etq(i)}</em>`); sfx.tap(i + 1); poli.cheer(dice(i)); i++;
    const nx = $$('.gru', b)[i]; nx ? nx.classList.add('toca') : (sfx.ok(), c.unlock());
  });
}
const fichas = u => u.map(t => tokSvg(t, 48)).join(''), VECES = i => i ? `${i + 1} veces` : '1 vez';
/* una ficha está mal: se toca en la fila */
function tocaMalQ(kind) {
  const u = patUnit(kind), n = u.length > 3 ? 8 : u.length === 3 ? 9 : 8, row = Array.from({ length: n }, (_, i) => u[i % u.length]), j = rnd(u.length, n - 1), bien = row[j]; row[j] = foreign(u, kind, 1)[0];
  return { prompt: 'Una ficha está mal: tócala', voice: `Se repite ${unitSay(u)}. ¿Cuál ficha no sigue el patrón?`, shape: `<div class="nshape"><div class="fil una">${row.map((t, i) => `<button class="fch" data-i="${i}" aria-label="Ficha ${i + 1}">${tokSvg(t, 48)}</button>`).join('')}</div></div>`,
    opts: [j, (j + 1) % n, (j + 2) % n].map((i, k) => ({ html: i + 1, ok: !k, say: '', hint: '' })),
    tap: { sel: '.fch', val: e => +e.dataset.i, ans: j, label: 'Toca la ficha en la fila', say: `¡Sí! Ahí iba ${kind === 'c' ? 'el' : 'la ficha'} ${tokName(bien)}.`, hint: () => `Esa está bien. Di en voz baja: ${unitSay(u)}, y mira cuál no calza.` } };
}
Object.assign(NQ, { pc_toca: () => tocaMalQ('c'), pf_toca: () => tocaMalQ('f') });
Object.assign(N_TOPIC, { pc_toca: 'pcolor', pf_toca: 'pfigura' });
NUMLESSON.pcolor = F => runSteps([
  { gate: true, say: 'Mira la parte marcada: rojo, rojo, azul. Tócala.', render: (b, c) => stepPartes(b, c, '¿Qué se repite?', Array(3).fill(fichas([EX.c[0], EX.c[0], EX.c[1]])), i => i < 2 ? '¡Eso! Otra vez rojo, rojo, azul. Toca la que sigue.' : '¡Rojo, rojo, azul se repite 3 veces! Eso es un patrón.', VECES) },
  askStepV('', NQ.pc_next),
  askStepV('Ahora busca lo que se repite.', NQ.pc_core),
  doneStep(F.id, '¡Lección completa!', 'Los colores también hacen patrones', `¡Lo lograste, ${save.name}! Ya sabes seguir patrones de colores.`),
], () => go('island', { id: F.id }), F.d);
NUMLESSON.pfigura = F => runSteps([
  { gate: true, say: 'Las figuras también hacen patrones. Toca la parte marcada: círculo, triángulo.', render: (b, c) => stepPartes(b, c, '¿Qué se repite?', Array(3).fill(fichas(EX.f)), i => i < 2 ? '¡Eso! Otra vez círculo, triángulo. Toca la que sigue.' : '¡Círculo, triángulo se repite 3 veces!', VECES) },
  askStepV('', NQ.pf_next),
  askStepV('Ahora completa el patrón.', NQ.pf_miss),
  doneStep(F.id, '¡Lección completa!', 'Las figuras también hacen patrones', `¡Muy bien, ${save.name}! Ya sabes seguir patrones de figuras.`),
], () => go('island', { id: F.id }), F.d);
NUMLESSON.pcrece = F => runSteps([
  { gate: true, say: 'Hay patrones que crecen. Toca la primera torre: tiene un cubo.', render: (b, c) => stepPartes(b, c, '¡Un cubo más cada vez!', [1, 2, 3, 4].map(n => towerSvg([n])), i => ['Un cubo. Toca la que sigue.', 'Dos cubos: uno más.', 'Tres cubos: uno más.', '¡Cuatro cubos! Cada torre tiene un cubo más.'][i], i => i ? '+1' : '1') },
  askStepV('', NQ.pg_next),
  askStepV('Ahora la torre que falta.', NQ.pg_miss),
  doneStep(F.id, '¡Lección completa!', 'Los patrones también pueden crecer', `¡Excelente, ${save.name}! Ya sabes seguir patrones que crecen.`),
], () => go('island', { id: F.id }), F.d);

/* ---------- juegos ---------- */
NUMGAME.pcolor = {
  g1: F => quizGame(F, 'g1', [NQ.pc_next, NQ.pc_next, NQ.pc_next, NQ.pc_next, NQ.pc_next], '¡Seguiste todos los patrones de colores!'),
  g2: F => quizGame(F, 'g2', [NQ.pc_miss, NQ.pc_core, NQ.pc_toca, NQ.pc_miss, NQ.pc_toca], '¡Completaste todos los patrones!'),
};
NUMGAME.pfigura = {
  g1: F => quizGame(F, 'g1', [NQ.pf_next, NQ.pf_next, NQ.pf_next, NQ.pf_next, NQ.pf_next], '¡Seguiste todos los patrones de figuras!'),
  g2: F => quizGame(F, 'g2', [NQ.pf_miss, NQ.pf_core, NQ.pf_toca, NQ.pf_miss, NQ.pf_toca], '¡Completaste todos los patrones!'),
};
NUMGAME.pcrece = {
  g1: F => quizGame(F, 'g1', [NQ.pg_next, NQ.pg_next, NQ.pg_next, NQ.pg_next, NQ.pg_next], '¡Seguiste todas las torres!'),
  g2: F => quizGame(F, 'g2', [NQ.pg_miss, NQ.pg_miss, NQ.pg_miss, NQ.pg_miss, NQ.pg_miss], '¡Encontraste todas las torres que faltaban!'),
};

/* ---------- Repaso y Mi avance: los temas del capítulo ---------- */
for (const T of PATS) {
  const topic = { id: T.id, ch: 4, name: T.title, learned: () => !!prog(T.id).lesson,
    gen: () => ({ pcolor: () => pick([NQ.pc_next, NQ.pc_miss, NQ.pc_core, NQ.pc_toca], 1)[0](), pfigura: () => pick([NQ.pf_next, NQ.pf_miss, NQ.pf_core, NQ.pf_toca], 1)[0](), pcrece: () => pick([NQ.pg_next, NQ.pg_miss], 1)[0]() })[T.id]() };
  TOPICS.push(topic); TOP[T.id] = topic;
}
