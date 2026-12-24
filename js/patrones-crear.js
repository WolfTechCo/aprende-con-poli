'use strict';
/* =========================================================
   Capítulo 4 · Crear patrones (temario de la prueba del 2-12: «identificar, crear y continuar patrones»).
   Dos islas nuevas al final del capítulo 4, con el mismo motor (islas tipo 'num', NQ, NUMLESSON, NUMGAME, quizGame, runSteps):
   - «Crea patrones» (figuras y colores): el niño ARMA la fila tocando fichas a partir de lo que se repite, y revisa filas.
   - «Crea secuencias» (números): ARMA la secuencia con el número inicial y la regla, e inventa y descubre reglas.
   Referencia de método: SM Savia 2° básico, Unidad 4 (Texto p126-137 y Cuaderno p44): número inicial + regla, creciente o
   decreciente, patrones combinados, triángulos de fósforos, el monedero que suma cada día y revisar si una secuencia cumple
   su regla. Ejercicios, textos y dibujos propios. Usa las fichas del capítulo 4 (tokSvg, patHtml) para verse igual que sus islas.
   Siempre UNA sola respuesta correcta; todo al azar (freshQ).
   ========================================================= */

/* ---------- motor «arma»: tocar fichas para llenar los espacios en orden ---------- */
/* r = { prompt, voice, head (lo que guía: lo que se repite o la regla), given (fichas ya puestas, html), slots: [{ key, html }],
         pal: [{ key, html }] (la paleta: las fichas que se pueden tocar), hint(i), done (lo que dice Poli al terminar) } */
function buildRound(body, r, onDone) {
  body.innerHTML = `<div class="bld"><h2 class="q">${r.prompt}</h2>${r.head}
    <div class="bslots">${r.given.map(h => `<span class="bslot given">${h}</span>`).join('')}${r.slots.map((_, i) => `<span class="bslot ${i ? '' : 'now'}" data-i="${i}">?</span>`).join('')}</div>
    <div class="bpal">${r.pal.map((p, i) => `<button class="btile" data-p="${i}" aria-label="Ficha ${i + 1}">${p.html}</button>`).join('')}</div></div>`;
  let i = 0, missed = false;
  $$('.btile', body).forEach(b => b.onclick = () => {
    if (i >= r.slots.length) return;
    const p = r.pal[+b.dataset.p], s = $$('.bslot:not(.given)', body)[i];
    if (p.key !== r.slots[i].key) { missed = true; sfx.bad(); b.classList.remove('wrong'); void b.offsetWidth; b.classList.add('wrong'); poli.oops(r.hint(i)); return; }
    s.innerHTML = r.slots[i].html; s.classList.remove('now'); s.classList.add('ok'); sfx.tap(i + 1);
    i++;
    const nx = $$('.bslot:not(.given)', body)[i]; if (nx) nx.classList.add('now');
    if (i === r.slots.length) { sfx.ok(); poli.cheer(r.done); onDone(!missed); }
  });
}
/* juego de 5 rondas de armar, con barra de avance (como quizGame) */
function buildGame(F, k, mk, msg, n = 5, repaso = false) {
  const rs = Array.from({ length: n }, () => freshQ(() => { const r = mk(); r.opts = [{ ok: true, html: r.slots.map(x => x.key).join() }]; return r; })), res = []; // opts: para que freshQ no repita rondas
  let qi = 0;
  const show = () => {
    const el = frame(`${progressBar(rs.length, qi, res)}<div class="stepbody"></div>`);
    buildRound($('.stepbody', el), rs[qi], first => { res[qi] = first; track(F.id, first); afterSay(() => { qi++; qi < rs.length ? show() : gameDone(F, k, msg, { res, repaso, prac: () => buildGame(F, k, mk, 'Practicaste lo que te costó', res.filter(x => x === false).length, true) }); }, el); });
    poli.say(vozQ(rs[qi]));
  };
  show();
}

/* ---------- armar patrones de fichas ---------- */
const tokTile = t => tokSvg(t, 48);
function armaPat() {
  const kind = pick(['c', 'f'], 1)[0], unit = patUnit(kind), u = unit.length, reps = u <= 2 ? 3 : 2;
  const seq = Array.from({ length: u * reps }, (_, i) => unit[i % u]), given = seq.slice(0, u), rest = seq.slice(u);
  const pal = shuffle([...new Map([...unit, ...foreign(unit, kind, 1)].map(t => [tokKey(t), t])).values()]);
  return { prompt: 'Arma el patrón', voice: `Lo que se repite es ${unitSay(unit)}. Toca las fichas para seguir el patrón.`,
    head: `<div class="bhead"><span class="mcap">Se repite</span>${patSmall(unit)}</div>`, given: given.map(tokTile),
    slots: rest.map(t => ({ key: tokKey(t), html: tokTile(t) })), pal: pal.map(t => ({ key: tokKey(t), html: tokTile(t) })),
    hint: i => `Ahora va ${kind === 'c' ? 'el' : 'la ficha'} ${tokName(rest[i])}. Mira lo que se repite: ${unitSay(unit)}.`, done: `¡Armaste el patrón! ${cap(unitSay(unit))}, una y otra vez.` };
}
/* armar secuencias de números: número inicial + regla */
const reglaTxt = s => `${s > 0 ? 'suma' : 'resta'} ${Math.abs(s)}`;
const reglaInf = s => `${s > 0 ? 'sumar' : 'restar'} ${Math.abs(s)}`; // «La regla es sumar 5»
function armaSeq() {
  const step = pick([2, 3, 4, 5, 10, -2, -3, -5, -10], 1)[0], n = 4;
  const a0 = step > 0 ? rnd(1, 40) : rnd(Math.abs(step) * n + 5, 90), vals = Array.from({ length: n + 1 }, (_, i) => a0 + step * i);
  const rest = vals.slice(1), extra = pick([...new Set(rest.flatMap(v => [v + 1, v - 1, v + step * -1 * 0 + (step > 0 ? -step : -step)]))].filter(v => v > 0 && v <= 100 && !vals.includes(v)), 3);
  const pal = shuffle([...rest, ...extra]);
  return { prompt: `Comienza en ${a0} y ${reglaTxt(step)}`, voice: `Arma la secuencia: comienza en ${a0} y ${reglaTxt(step)}. Toca los números en orden.`,
    head: `<div class="bhead"><span class="mcap">${step > 0 ? 'Creciente' : 'Decreciente'} · ${reglaTxt(step)}</span></div>`, given: [`<b class="bnum">${a0}</b>`],
    slots: rest.map(v => ({ key: v, html: `<b class="bnum">${v}</b>` })), pal: pal.map(v => ({ key: v, html: `<b class="bnum">${v}</b>` })),
    hint: i => `${i ? rest[i - 1] : a0} ${step > 0 ? 'más' : 'menos'} ${Math.abs(step)}. ¿Cuánto da?`, done: `¡Armaste la secuencia! ${a0}, ${rest.join(', ')}.` };
}

/* ---------- preguntas de la isla «Crea patrones» ---------- */
function creaPatQ(type) {
  const kind = pick(['c', 'f'], 1)[0], unit = patUnit(kind), u = unit.length;
  const row = (un, n = Math.max(6, u * 2)) => Array.from({ length: n }, (_, i) => un[i % un.length]);
  if (type === 'fila') { // ¿qué fila sigue lo que se repite?
    const good = row(unit), bad1 = good.slice(), j = rnd(u, good.length - 1);
    bad1[j] = pick([...unit.filter(t => tokKey(t) !== tokKey(good[j])), ...foreign(unit, kind, 1)], 1)[0];
    const bad2 = row([...unit].reverse().some((t, i) => tokKey(t) !== tokKey(unit[i])) ? [...unit].reverse() : [...unit.slice(1), unit[0]]);
    const opts = [{ t: good, ok: true }, { t: bad1, ok: false }];
    if (bad2.map(tokKey).join() !== good.map(tokKey).join()) opts.push({ t: bad2, ok: false });
    else { const b3 = good.slice(); b3[u - 1] = foreign(unit, kind, 1)[0]; opts.push({ t: b3, ok: false }); }
    return { prompt: '¿Qué fila sigue el patrón?', voice: `Lo que se repite es ${unitSay(unit)}. ¿Qué fila está bien hecha?`, cls: 'txt prow',
      shape: `<div class="nshape"><span class="mcap">Se repite</span>${patSmall(unit)}</div>`,
      opts: shuffle(opts).map(o => ({ html: patSmall(o.t), ok: o.ok, say: `¡Sí! Esa fila repite ${unitSay(unit)} sin errores.`, hint: 'Revisa ficha por ficha: debe repetirse siempre igual.' })) };
  }
  if (type === 'malo') { // ¿qué fila NO tiene patrón? (cada fila con su propio patrón; una tiene un error)
    let us; do us = [unit, patUnit(kind), patUnit(kind)]; while (new Set(us.map(x => x.map(tokKey).join())).size < 3);
    const rows = us.map(x => row(x, 8)), b = rnd(0, 2), j = rnd(us[b].length, 7);
    rows[b][j] = pick([...us[b].filter(t => tokKey(t) !== tokKey(rows[b][j])), ...foreign(us[b], kind, 1)], 1)[0];
    return { prompt: '¿Qué fila tiene un error?', voice: 'Dos filas tienen un patrón y una tiene un error. ¿Cuál tiene el error?', cls: 'txt prow',
      opts: rows.map((r, i) => ({ html: patSmall(r), ok: i === b, say: '¡Sí! Ahí una ficha no sigue lo que se repite.', hint: 'En esa fila todo se repite igual. Busca otra.' })) };
  }
  // veces: ¿cuántas veces se repite?
  const k = rnd(2, 4);
  return { prompt: '¿Cuántas veces se repite?', voice: `Lo que se repite es ${unitSay(unit)}. ¿Cuántas veces está en la fila?`,
    shape: `<div class="nshape">${patHtml(row(unit, u * k))}<span class="mcap">Se repite: ${unitSay(unit)}</span></div>`,
    opts: smallChoices(k, `¡Sí! ${cap(unitSay(unit))} está ${k} veces.`, `Busca ${unitSay(unit)} desde el principio y cuenta cuántas veces aparece.`) };
}

/* ---------- triángulos y cuadrados de fósforos (SM: 3, 6, 9…) ---------- */
function fosforos(k, lados) {
  const S = 34, G = 12, W = k * (S + G) + G, H = S + 22;
  const stick = (x1, y1, x2, y2) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#a86b38" stroke-width="5.4" stroke-linecap="round"/><line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#e8b57a" stroke-width="3" stroke-linecap="round"/><circle cx="${x2}" cy="${y2}" r="3.4" fill="#ff4d64" stroke="#b02a3a" stroke-width="1"/>`;
  let g = '';
  for (let i = 0; i < k; i++) {
    const x = G + i * (S + G), y = 8;
    g += lados === 3 ? stick(x, y + S, x + S / 2, y + 2) + stick(x + S / 2, y + 2, x + S, y + S) + stick(x + S, y + S, x, y + S)
      : stick(x, y + S, x, y) + stick(x, y, x + S, y) + stick(x + S, y, x + S, y + S) + stick(x + S, y + S, x, y + S);
  }
  return `<svg viewBox="0 0 ${W} ${H}" class="fosf" style="--k:${k}">${g}</svg>`;
}
function fosfQ() {
  const lados = pick([3, 4], 1)[0], nm = lados === 3 ? 'triángulos' : 'cuadrados', q = rnd(4, 6), ans = lados * q;
  return { prompt: `¿Cuántos fósforos para ${q} ${nm}?`, voice: `Con fósforos armamos ${nm}. ¿Cuántos fósforos se necesitan para ${q} ${nm}?`,
    shape: `<div class="nshape fosrow">${[1, 2, 3].map(k => `<div>${fosforos(k, lados)}<span class="mcap">${lados * k}</span></div>`).join('')}</div>`,
    opts: smallChoices(ans, `¡Sí! Cada ${lados === 3 ? 'triángulo' : 'cuadrado'} suma ${lados}, y se cuenta así. ${Array.from({ length: q }, (_, i) => lados * (i + 1)).join(', ')}.`, `Mira: cada vez se suman ${lados} fósforos.`) };
}

/* ---------- preguntas de la isla «Crea secuencias» ---------- */
const seqOf = (a0, s, n = 5) => Array.from({ length: n }, (_, i) => a0 + s * i);
const okSeq = v => v.every(x => x >= 0 && x <= 100);
function creaSeqQ(type) {
  const step = pick([2, 3, 4, 5, 10, -2, -3, -5, -10], 1)[0], a0 = step > 0 ? rnd(1, 50) : rnd(Math.abs(step) * 5 + 2, 95), vals = seqOf(a0, step);
  if (type === 'elige') { // comienza en … y suma …: ¿qué secuencia es?
    let w1 = seqOf(a0, step + (Math.abs(step) > 2 ? Math.sign(step) : Math.sign(step) * 2)); if (w1.some(x => x < 0)) w1 = seqOf(a0, step + 1); // sin negativos
    const w2 = seqOf(a0, -step).every(x => x >= 0) ? seqOf(a0, -step) : seqOf(a0 + step, step);
    return { prompt: `Comienza en ${a0} y ${reglaTxt(step)}`, voice: `¿Qué secuencia comienza en ${a0} y ${reglaTxt(step)}?`, cls: 'txt prow',
      opts: shuffle([[vals, true], [w1, false], [w2, false]]).map(([v, ok]) => ({ html: v.join(', '), ok, say: `¡Sí! ${vals.join(', ')}.`, hint: `Empieza en ${a0} y ${reglaTxt(step)} cada vez.` })) };
  }
  if (type === 'regla') { // Poli inventó esta secuencia: ¿cuál es su regla?
    const wr = [-step, step + Math.sign(step)].map(reglaTxt);
    return { prompt: '¿Cuál es la regla?', voice: 'Poli inventó esta secuencia. ¿Cuál es su regla?', cls: 'txt', shape: `<div class="nshape">${seqHtml(vals, { hops: '?' })}<span class="mcap">${step > 0 ? 'Creciente' : 'Decreciente'}</span></div>`,
      opts: shuffle([reglaTxt(step), ...wr]).map(t => ({ html: cap(t), ok: t === reglaTxt(step), say: `¡Sí! La regla es ${reglaInf(step)}.`, hint: 'Mira cuánto cambia de un número al siguiente.' })) };
  }
  if (type === 'error') { // bingo: ¿qué número no cumple la regla?
    const i = rnd(1, 4), bad = vals.slice(); bad[i] = vals[i] + pick([1, -1, 2, -2].filter(o => !vals.includes(vals[i] + o) && vals[i] + o > 0), 1)[0];
    const others = pick([0, 1, 2, 3, 4].filter(x => x !== i), 2);
    return { prompt: '¿Qué número está mal?', voice: `La regla es ${reglaInf(step)}. ¿Qué número está mal?`, shape: `<div class="nshape">${seqHtml(bad, {})}<span class="mcap">Regla: ${reglaTxt(step)}</span></div>`,
      opts: shuffle([i, ...others]).map(x => ({ html: bad[x], ok: x === i, say: `¡Sí! Debía ser ${vals[i]}.`, hint: `Revisa de a uno: cada número ${reglaTxt(step)}.` })) };
  }
  if (type === 'combi') { // patrón combinado: suma 4 y resta 1
    const [p, m] = pick([[4, 1], [3, 1], [5, 2], [10, 5], [2, 1], [6, 2]], 1)[0], s0 = rnd(1, 20), v = [s0];
    for (let i = 1; i < 7; i++) v.push(v[i - 1] + (i % 2 ? p : -m));
    const ans = v[6], shown = v.slice(0, 6);
    return { prompt: '¿Qué número sigue?', voice: `Esta secuencia suma ${p} y resta ${m}, una y otra vez. ¿Qué número sigue?`,
      shape: `<div class="nshape">${seqHtml([...shown, ans], { miss: [6] })}<span class="mcap">Suma ${p} y resta ${m}</span></div>`,
      opts: smallChoices(ans, `¡Sí! ${shown[5]} menos ${m} es ${ans}.`, `Toca restar ${m}: después de sumar viene restar.`) };
  }
  if (type === 'crece') { // ¿creciente o decreciente?
    return { prompt: '¿Cómo es la secuencia?', cls: 'txt', shape: `<div class="nshape">${seqHtml(vals, {})}</div>`,
      opts: [['Creciente', step > 0], ['Decreciente', step < 0]].map(([h, ok]) => ({ html: h, ok, say: step > 0 ? '¡Sí! Los números van creciendo: es creciente.' : '¡Sí! Los números van bajando: es decreciente.', hint: '¿Los números van subiendo o bajando?' })) };
  }
  if (type === 'monedero') { // ahorra cada día: tabla Día 1… Día 5
    const sv = pick([2, 5, 10], 1)[0], m0 = pick([0, 5, 10, 20], 1)[0], d = rnd(4, 6), name = pick(['Ana', 'Benja', 'Sofía', 'Tomás', 'Poli'], 1)[0];
    const v = Array.from({ length: d }, (_, i) => m0 + sv * (i + 1)), ans = v[d - 1];
    return { prompt: `¿Cuánto tiene el día ${d}?`, voice: `${name} junta ${sv} pesos cada día en su monedero. ¿Cuánto tiene el día ${d}?`,
      shape: `<div class="nshape"><div class="dtab">${v.map((x, i) => `<span><small>Día ${i + 1}</small><b>${i === d - 1 ? '?' : '$' + x}</b></span>`).join('')}</div><span class="mcap">+ $${sv} cada día</span></div>`,
      opts: smallChoices(ans, `¡Sí! $${v[d - 2]} más $${sv} son $${ans}.`, `Cada día suma $${sv}.`).map(o => ({ ...o, html: '$' + o.html })) };
  }
  return fosfQ();
}
Object.assign(NQ, {
  pk_fila: () => creaPatQ('fila'), pk_malo: () => creaPatQ('malo'), pk_veces: () => creaPatQ('veces'),
  pn_elige: () => creaSeqQ('elige'), pn_regla: () => creaSeqQ('regla'), pn_error: () => creaSeqQ('error'), pn_combi: () => creaSeqQ('combi'),
  pn_crece: () => creaSeqQ('crece'), pn_monedero: () => creaSeqQ('monedero'), pn_fosf: fosfQ,
});
Object.assign(N_TOPIC, { pk_fila: 'pcrea', pk_malo: 'pcrea', pk_veces: 'pcrea', pn_elige: 'pnum', pn_regla: 'pnum', pn_error: 'pnum', pn_combi: 'pnum', pn_crece: 'pnum', pn_monedero: 'pnum', pn_fosf: 'pnum' });

/* ---------- las dos islas nuevas (al final del capítulo 4, antes del Gran Desafío) ---------- */
const PCREA = [
  { id: 'pcrea', title: 'Crea patrones', short: 'Crea patrones', isle: 'crear patrones', c: '#ff8a3d', d: '#e0651a', l: '#ffe0c8',
    chips: ['Tú lo armas', 'Se repite'],
    acts: [{ k: 'lesson', t: 'Aprende', sub: 'Arma tu propio patrón' }, { k: 'g1', t: 'Arma el patrón', sub: 'Toca las fichas en orden' }, { k: 'g2', t: '¿Está bien hecho?', sub: 'Revisa las filas' }] },
  { id: 'pnum', title: 'Crea secuencias', short: 'Secuencias', isle: 'crear secuencias', c: '#4ea8ff', d: '#2a7fd6', l: '#cfe6ff',
    chips: ['Comienza en 10', 'Suma 5'],
    acts: [{ k: 'lesson', t: 'Aprende', sub: 'Número inicial y regla' }, { k: 'g1', t: 'Arma la secuencia', sub: 'Comienza en… y suma…' }, { k: 'g2', t: 'Inventa y descubre', sub: 'Reglas, errores y fósforos' }] },
].map(T => ({ ...T, kind: 'num', name: T.title, ch: 4 }));
const PCICO = {
  pcrea: white => [[18, 0], [50, 1], [82, 1]].map(([x, k]) => `<circle cx="${x}" cy="34" r="14" fill="${white ? '#fff' : PCOL[k][1]}" ${white ? '' : `stroke="${PCOL[k][2]}" stroke-width="3"`}/>`).join('')
    + [18, 50, 82].map(x => `<rect x="${x - 12}" y="60" width="24" height="24" rx="7" fill="none" stroke="${white ? '#fff' : '#e0651a'}" stroke-width="4" stroke-dasharray="6 4"/>`).join('') + `<circle cx="18" cy="72" r="6.5" fill="${white ? '#fff' : PCOL[0][1]}"/>`,
  pnum: white => `<text x="50" y="44" text-anchor="middle" font-family="Baloo 2,Arial" font-weight="800" font-size="30" fill="${white ? '#fff' : '#2a7fd6'}">10, 15</text><text x="50" y="82" text-anchor="middle" font-family="Baloo 2,Arial" font-weight="800" font-size="30" fill="${white ? '#fff' : '#ff8a3d'}">+5</text>`,
};
PCREA.forEach(T => { FIG[T.id] = T; T.ico = { g1: `<svg viewBox="0 0 100 100">${PCICO[T.id](false)}</svg>` }; PATS.push(T); });
CH[4].nodes = ['intro4', ...PATS.map(T => T.id), 'challengePat'];
CH[4].types = [...CH[4].types, 'n:pk_fila', 'n:pk_malo', 'n:pn_elige', 'n:pn_regla', 'n:pn_error', 'n:pn_combi', 'n:pn_fosf'];
const _numIconCrea = numIcon;
numIcon = (id, white) => PCICO[id] ? `<svg viewBox="0 0 100 100">${PCICO[id](white)}</svg>` : _numIconCrea(id, white);

/* ---------- lecciones ---------- */
/* paso que se toca: armar un patrón o una secuencia (gate) */
const buildStep = (say, mk) => ({ gate: true, say, render: (b, c) => buildRound(b, mk(), () => c.unlock()) });
NUMLESSON.pcrea = F => runSteps([
  { say: 'Para crear un patrón, primero eliges qué se va a repetir. Por ejemplo: rojo, azul, azul. Después lo repites una y otra vez.',
    render: b => b.innerHTML = `<div class="col"><span class="mcap">Se repite</span>${patSmall([EX.c[0], EX.c[1], EX.c[1]])}<h2>➜</h2>${patHtml(exSeq([EX.c[0], EX.c[1], EX.c[1]], 9))}</div>` },
  buildStep('Ahora tú. Toca las fichas para seguir el patrón.', armaPat),
  { say: 'Un patrón está bien hecho cuando se repite siempre igual, sin saltarse nada.', render: b => b.innerHTML = `<div class="col">${patHtml(exSeq(EX.f, 8))}<h2>Siempre igual</h2><span class="sub">Si una ficha cambia, ya no es patrón</span></div>` },
  askStepV('', NQ.pk_malo),
  doneStep(F.id, '¡Lección completa!', 'Ya sabes crear patrones', `¡Muy bien, ${save.name}! Ya sabes crear tus propios patrones.`),
], () => go('island', { id: F.id }), F.d);
NUMLESSON.pnum = F => runSteps([
  { say: 'Para crear una secuencia necesitas dos cosas: el número con que comienza y la regla. Comienza en 10 y suma 5, y queda así. 10, 15, 20, 25, 30.',
    render: b => b.innerHTML = `<div class="col">${seqHtml([10, 15, 20, 25, 30], { hops: true })}<h2>Comienza en 10 · suma 5</h2><span class="sub">Número inicial y regla</span></div>` },
  { say: 'Si la regla suma, la secuencia es creciente: los números suben. Si la regla resta, es decreciente: los números bajan.',
    render: b => b.innerHTML = `<div class="col">${seqHtml([2, 4, 6, 8], {})}<span class="mcap">Creciente · suma 2</span>${seqHtml([50, 40, 30, 20], {})}<span class="mcap">Decreciente · resta 10</span></div>` },
  buildStep('Ahora tú. Toca los números en orden para armar la secuencia.', armaSeq),
  { say: 'También hay patrones combinados: suma 4 y resta 1, una y otra vez. 2, 6, 5, 9, 8…', render: b => b.innerHTML = `<div class="col">${seqHtml([2, 6, 5, 9, 8], {})}<h2>Suma 4 · resta 1</h2><span class="sub">Dos reglas que se turnan</span></div>` },
  askStepV('', NQ.pn_regla),
  doneStep(F.id, '¡Lección completa!', 'Ya sabes crear secuencias', `¡Excelente, ${save.name}! Ya sabes crear secuencias con una regla.`),
], () => go('island', { id: F.id }), F.d);

/* ---------- juegos ---------- */
const bagP = (gens, n = 5) => { const out = []; let last = null; while (out.length < n) { const g = pick(gens, 1)[0]; if (g !== last || gens.length === 1) { out.push(g); last = g; } } return out; };
NUMGAME.pcrea = {
  g1: F => buildGame(F, 'g1', armaPat, '¡Armaste todos los patrones!'),
  g2: F => quizGame(F, 'g2', bagP([NQ.pk_fila, NQ.pk_malo, NQ.pk_veces]), '¡Revisaste todas las filas!'),
};
NUMGAME.pnum = {
  g1: F => buildGame(F, 'g1', armaSeq, '¡Armaste todas las secuencias!'),
  g2: F => quizGame(F, 'g2', bagP([NQ.pn_elige, NQ.pn_regla, NQ.pn_error, NQ.pn_combi, NQ.pn_crece, NQ.pn_monedero, NQ.pn_fosf]), '¡Inventaste y descubriste todo!'),
};

/* ---------- Repaso y Mi avance ---------- */
const PCGEN = { pcrea: [NQ.pk_fila, NQ.pk_malo, NQ.pk_veces], pnum: [NQ.pn_elige, NQ.pn_regla, NQ.pn_error, NQ.pn_combi, NQ.pn_crece, NQ.pn_monedero, NQ.pn_fosf] };
for (const T of PCREA) {
  const topic = { id: T.id, ch: 4, name: T.title, learned: () => !!prog(T.id).lesson, gen: () => pick(PCGEN[T.id], 1)[0]() };
  TOPICS.push(topic); TOP[T.id] = topic;
}
