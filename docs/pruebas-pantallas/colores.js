/* colores.js: ¿la misma cosa sale de distinto color en el dibujo de la pregunta y en las tarjetas de respuesta? (pendiente 20:
   pasó con la pelota de la balanza y la de la tarjeta). Genera cientos de preguntas de cada tipo y compara cada cosa dibujada.
   Uso: node colores.js   (≈ 10 s)
        node colores.js autoprueba   → sortea los colores a propósito: debe decir FALLA (comprueba que la herramienta ve el error)
   Cómo sabe qué es cada cosa: marca cada dibujo de las colecciones (capítulo 5, cm y m, peso, objetos largos) con su nombre y su color.
   FALLA: la cosa sale arriba de un solo color y en la tarjeta de otro. Los grupos surtidos (autos de varios colores) no cuentan. */
const { chromium } = require('playwright');
(async () => {
  await require('./servidor')();
  const b = await chromium.launch(), p = await b.newPage(), errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('http://127.0.0.1:8766/'); await p.waitForTimeout(300);
  const r = await p.evaluate(prueba => {
    const hash = s => { let h = 0; for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0; return h; };
    const marca = (k, v, s) => `<g data-cosa="${k}" data-color="${v}">${s}</g>`;
    const IT = MG.KIT.ITEM; for (const k in IT) { const f = IT[k]; IT[k] = (...a) => { const s = f(...(prueba ? [rnd(0, 7)] : a)); return marca(k, hash(s), s); }; }
    for (const O of [MO.O, PE.O]) for (const k in O) { const f = O[k].d; O[k].d = (...a) => { const s = f(...a); return marca(k, hash(s), s); }; }
    const L = MD.LONGRAW; for (const k in L) { const f = L[k]; L[k] = (len, c, ...a) => marca(k, c || 'propio', f(len, c, ...a)); }
    const cosas = h => { const m = {}; const d = new DOMParser().parseFromString(String(h || ''), 'text/html'); d.querySelectorAll('[data-cosa]').forEach(e => (m[e.dataset.cosa] ||= new Set()).add(e.dataset.color)); return m; };
    const malas = {}, vistas = {}; let n = 0;
    for (const k in NQ) for (let i = 0; i < 300; i++) { let q; try { q = NQ[k](); } catch (e) { continue; } n++;
      const arriba = cosas(q.shape), abajo = (q.opts || []).map(o => cosas(o.html));
      for (const c in arriba) for (const o of abajo) if (o[c]) { vistas[k] = (vistas[k] || 0) + 1; if (arriba[c].size === 1 && o[c].size === 1 && [...arriba[c]][0] !== [...o[c]][0]) (malas[k + ' · ' + c] ||= [0, q.prompt])[0]++; } }
    return { malas, vistas, n };
  }, process.argv.includes('autoprueba'));
  console.log(`Revisadas ${r.n} preguntas. Tipos que muestran la misma cosa arriba y en las tarjetas: ${Object.keys(r.vistas).join(', ') || 'ninguno'}.`);
  for (const [k, [n, q]] of Object.entries(r.malas)) console.log(`FALLA ${k.padEnd(28)} ${n} veces · «${q}»`);
  if (!Object.keys(r.malas).length) console.log('PASA: la misma cosa sale siempre del mismo color');
  if (errs.length) console.log('errores de la app:', errs.slice(0, 3));
  process.exitCode = Object.keys(r.malas).length || errs.length ? 1 : 0; await b.close();
})();
