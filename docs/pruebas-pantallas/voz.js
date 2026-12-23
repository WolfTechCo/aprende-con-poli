/* voz.js: revisa lo que Poli dice en voz alta en toda la app.
   1. Preguntas: genera miles (todas las de NQ), sus respuestas y pistas.
   2. Lecciones (pendiente 18, 02-12): recorre cada paso de cada lección de todos los capítulos tocando lo que hay que
      tocar, y anota todo lo que Poli dice (poli.say), también lo que dice al tocar.
   A todo le aplica vozTxt (js/app.js: el «traductor» de lo escrito a cómo se dice) y avisa si queda algo que la voz del
   aparato podría leer mal (AM/PM, horas con dos puntos, $, cm, una «m» suelta, el punto de multiplicar, fechas con barras,
   siglas). Además avisa lo que está MAL ESCRITO desde el origen aunque vozTxt lo corrija (regla de la dueña, 02-12):
   «número: número» (la voz lo leía como hora: «suma 5: 10» sonaba «5 y 10 de la mañana»).
   Uso: node voz.js            → lista de frases con problemas (o «ok»)
        node voz.js muestra    → además, ejemplos de cómo quedó cada traducción
        (las lecciones se recorren en 6 pestañas a la vez: ≈ 25 s)
        node voz.js preguntas  → solo las preguntas (más rápido)
        node voz.js textos     → además guarda TODO lo que se escribe y se dice (sin repetidos) en capturas/textos.txt, para leerlo */
const { chromium } = require('playwright');
const MUESTRA = process.argv.includes('muestra'), SOLO_PREG = process.argv.includes('preguntas'), TEXTOS = process.argv.includes('textos');
(async () => {
  await require('./servidor')(); // enciende solo el servidor local si no está andando
  const b = await chromium.launch(), errs = [];
  /* abre la app en una pestaña aparte (con su propio guardado) y deja listas las reglas; las lecciones se reparten entre varias */
  const abrir = async () => {
  const p = await (await b.newContext({ viewport: { width: 820, height: 1180 } })).newPage();
  p.on('pageerror', e => errs.push(e.message));
  await p.goto('http://127.0.0.1:8766/');
  await p.evaluate(() => { localStorage.clear(); for (const [k, v] of [['poli-recorrido-visto', '99'], ['poli-recorrido-ajustes-visto', '99'], ['poli-novedades-visto', '9.9.9']]) localStorage.setItem(k, v); });
  await p.reload(); await p.waitForTimeout(400);
  // reglas (se definen una vez en la página)
  await p.evaluate(() => {
    window.RIESGO = [[/\bAM\b|\bPM\b/, 'AM o PM'], [/\d:\d/, 'hora con dos puntos'], [/\$/, 'signo $'], [/\bcm\b/, 'cm'], [/\d\s?m\b(?![a-záéíóúñ])/i, '«m» suelta'],
      [/·/, 'punto de multiplicar'], [/\d\/\d/, 'barra'], [/\b[A-Z]{2,}\b/, 'sigla'], [/<[^>]+>/, 'etiqueta HTML'], [/\bkg\b/, 'kg'],
      [/(^|[^\d:.,/·=])(\d?[02-9])?1 (?!(más|menos|por|es|son|de|y|e|o|u|a|en|al|entre|hasta|desde|está|hay|va|vale|cae|da|cuánto|como|con|sin|tiene|suma|resta|grupos)(?![a-záéíóúñ]))[a-záéíóúñ]/, '«1 + palabra» sonaría «uno» (agregar la palabra a UNO_EL o UNO_LA de app.js)']];
    window.ESCRITO = [[/\d\s*:\s+¡?\d/, '«número: número» escrito (usar punto)'],
      [/\b(las|son la) (1\b|una (en punto|y))/i, 'la una va en singular («es la una», «desde la 1»)'], [/\bla ([2-9]|1[0-2]):\d\d/i, 'las horas van con «las»'],
      [/(^|[^\p{L}])(?!cero)(\p{L}{2,}) \2(?!\p{L})/iu, 'palabra repetida (salvo «cero cero», los minutos)'], [/(^|[^\p{L}])(\p{L}+) (no|que|de) \2 (?!\p{L}+ (no|que|de))/iu, 'palabra repetida («tiene no tiene»)']]; // mal escrito aunque vozTxt lo arregle
    const txt = h => String(h).replace(/\{\d\|([^}]+)\}/g, '$1').replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').trim();
    window.__malas = {}; window.__cambios = {}; window.__todos = {}; // __todos: cada texto distinto (los números se cambian por # para no repetir)
    window.revisarVoz = (k, s) => { if (!s || typeof s !== 'string') return; const t = txt(s), v = vozTxt(t); if (v !== t && !__cambios[k]) __cambios[k] = [t, v];
      (__todos[k] ||= {})[t.replace(/\d+/g, '#')] ||= t;
      for (const [re, nm] of RIESGO) if (re.test(v)) { const key = k + ' · ' + nm; if (!__malas[key]) __malas[key] = v; }
      for (const [re, nm] of ESCRITO) if (re.test(t)) { const key = k + ' · ' + nm; if (!__malas[key]) __malas[key] = t; } };
  });
  return p; };
  const p = await abrir();
  // 1. preguntas
  await p.evaluate(() => {
    for (const k of Object.keys(NQ)) for (let i = 0; i < 400; i++) { let q; try { q = NQ[k](); } catch (e) { continue; }
      revisarVoz('pregunta ' + k, vozQ(q)); if (q.voice) revisarVoz('pregunta ' + k, q.prompt);
      for (const o of q.opts || []) { revisarVoz('pregunta ' + k, typeof o.html === 'string' && !/<svg/.test(o.html) ? o.html : ''); revisarVoz('pregunta ' + k, o.say); revisarVoz('pregunta ' + k, o.hint); } }
  });
  // 2. lecciones: se anota todo lo que dice Poli mientras se recorren
  let nLec = 0, nDichos = 0;
  if (!SOLO_PREG) {
    const lecciones = await p.evaluate(() => Object.keys(CH).flatMap(n => [CH[n].intro, ...CH[n].figs.map(F => F.id)].map(id => [n, id])));
    nLec = lecciones.length;
    const p0 = p; await Promise.all(Array.from({ length: 6 }, async () => { const p = await abrir();
    await p.evaluate(() => { addProfile('Ana', 'a'); save.voice = false; persist();
      const orig = poli.say.bind(poli); poli.say = (t, ...r) => { window.__dicho = t; (window.__dichos ||= []).push([window.__donde, t]); return orig(t, ...r); }; });
    for (let it; (it = lecciones.shift());) { const [n, id] = it;
      await p.evaluate(([n, id]) => { window.__donde = `lección ${id} (cap. ${n})`; save.ch = +n; go('lesson', { id }); }, [n, id]); await p.waitForTimeout(150);
      for (let st = 0; st < 16; st++) {
        if (await p.evaluate(() => cur.name) !== 'lesson') break;
        // toca lo que se puede tocar en el paso (para que Poli diga lo que dice al tocar), sin esperar
        await p.evaluate(async () => {
          const clic = e => e && e.dispatchEvent(new MouseEvent('click', { bubbles: true }));
          document.querySelectorAll('.stepbody .pl, .stepbody .mu, .stepbody button.btn:not([disabled])').forEach(clic);
          for (const o of document.querySelectorAll('.stepbody .opt')) { if (document.querySelector('.opt.right')) break; clic(o); }
        });
        await p.waitForTimeout(80);
        for (let k = 0; k < 25 && await p.$('.mira-on'); k++) { await p.evaluate(() => { const b = [...document.querySelectorAll('.mbox:not(.got)')].pop(); b && b.click(); }); await p.waitForTimeout(300); }
        await p.evaluate(() => { const a = document.querySelector('#action'); if (a) { a.disabled = false; a.click(); } }); await p.waitForTimeout(100);
      }
    }
    const dichos = await p.evaluate(() => window.__dichos || []); nDichos += dichos.length;
    await p0.evaluate(d => { for (const [k, t] of d) revisarVoz(k, t); }, dichos); // se juntan todas en la primera pestaña
    }));
  }
  const r = await p.evaluate(() => ({ malas: __malas, cambios: __cambios, todos: Object.fromEntries(Object.entries(__todos).map(([k, v]) => [k, Object.values(v)])) }));
  if (TEXTOS) { const f = require('path').join(__dirname, 'capturas', 'textos.txt'); require('fs').mkdirSync(require('path').dirname(f), { recursive: true });
    require('fs').writeFileSync(f, Object.entries(r.todos).map(([k, v]) => `## ${k}\n${v.map(t => '- ' + t).join('\n')}`).join('\n\n')); console.log('Textos en ' + f); }
  const m = Object.entries(r.malas);
  console.log(`Revisado: todas las preguntas${SOLO_PREG ? '' : ` y ${nLec} lecciones (${nDichos} frases de Poli)`}.`);
  if (!m.length) console.log('ok: nada que la voz pueda leer mal');
  for (const [k, v] of m) console.log('REVISAR', k.padEnd(44), '|', v.slice(0, 120));
  if (MUESTRA) for (const [k, [a, v]] of Object.entries(r.cambios)) console.log('\n' + k + '\n  escrito: ' + a.slice(0, 110) + '\n  se dice: ' + v.slice(0, 110));
  if (errs.length) console.log('errores de la app:', errs.slice(0, 5));
  process.exitCode = m.length || errs.length ? 1 : 0;
  await b.close();
})();
