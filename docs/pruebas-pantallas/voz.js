/* voz.js: revisa lo que Poli dice en voz alta en toda la app.
   Genera miles de preguntas (todas las de NQ), sus respuestas, pistas y textos de lección, les aplica vozTxt (js/app.js:
   el «traductor» de lo escrito a cómo se dice) y avisa si queda algo que la voz del aparato podría leer mal
   (AM/PM, horas con dos puntos, $, cm, una «m» suelta, el punto de multiplicar, fechas con barras, siglas).
   Uso (con el servidor en el puerto 8766): node voz.js            → lista de frases con problemas (o «ok»)
                                            node voz.js muestra    → además, ejemplos de cómo quedó cada traducción */
const { chromium } = require('playwright');
const MUESTRA = process.argv.includes('muestra');
(async () => {
  await require('./servidor')(); // enciende solo el servidor local si no está andando
  const b = await chromium.launch(), p = await b.newPage(); const errs = [];
  p.on('pageerror', e => errs.push(e.message));
  await p.goto('http://127.0.0.1:8766/'); await p.waitForTimeout(500);
  const r = await p.evaluate(() => {
    const RIESGO = [[/\bAM\b|\bPM\b/, 'AM o PM'], [/\d:\d/, 'hora con dos puntos'], [/\$/, 'signo $'], [/\bcm\b/, 'cm'], [/\d\s?m\b(?![a-záéíóúñ])/i, '«m» suelta'],
      [/·/, 'punto de multiplicar'], [/\d\/\d/, 'barra'], [/\b[A-Z]{2,}\b/, 'sigla'], [/<[^>]+>/, 'etiqueta HTML']];
    const txt = h => String(h).replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
    const malas = {}, cambios = {};
    const revisar = (k, s) => { if (!s) return; const v = vozTxt(txt(s)); if (v !== txt(s) && !cambios[k]) cambios[k] = [txt(s), v];
      for (const [re, nm] of RIESGO) if (re.test(v)) { const key = k + ' · ' + nm; if (!malas[key]) malas[key] = v; } };
    for (const k of Object.keys(NQ)) for (let i = 0; i < 400; i++) { let q; try { q = NQ[k](); } catch (e) { continue; }
      revisar(k, q.voice || q.prompt); for (const o of q.opts) { revisar(k, o.say); revisar(k, o.hint); } }
    return { malas, cambios };
  });
  const m = Object.entries(r.malas);
  if (!m.length) console.log('ok: nada que la voz pueda leer mal en las preguntas');
  for (const [k, v] of m) console.log('REVISAR', k.padEnd(30), '|', v.slice(0, 120));
  if (MUESTRA) for (const [k, [a, v]] of Object.entries(r.cambios)) console.log('\n' + k + '\n  escrito: ' + a.slice(0, 110) + '\n  se dice: ' + v.slice(0, 110));
  console.log('errores', errs); await b.close();
})();
