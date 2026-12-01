/* Lámina del boceto-medicion-2.js (02-12-2026): niña o niño A/B/C, plátano, goma y lápiz (con y sin cara) y la regla junto
   al niño (3 formas). Uso, con el servidor en 8766: node lamina-medicion-2.js [salida.png] */
const { chromium } = require('playwright'), fs = require('fs');
const out = process.argv[2] || __dirname + '/propuesta/lamina-medicion-2.png';
(async () => { const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1300, height: 900 } });
  p.on('pageerror', e => console.log('ERR', e.message));
  await p.goto('http://127.0.0.1:8766/'); await p.waitForTimeout(400);
  await p.evaluate(fs.readFileSync(__dirname + '/boceto-medicion-2.js', 'utf8'));
  await p.evaluate(() => { const B = BOC2, card = (t, s, w = 150, h = 170) => `<div class="c"><div class="d" style="height:${h}px">${s.replace('<svg ', `<svg style="max-width:${w}px;max-height:${h}px;width:${w}px;height:${h}px" `)}</div><b>${t}</b></div>`;
    const row = (h, items) => `<h2>${h}</h2><div class="r">${items.join('')}</div>`;
    const objs = [['Plátano 1 · curvo', B.platano1, 104, 70], ['Plátano 2 · medio pelado', B.platano2, 100, 100], ['Goma 1 · lado redondo', B.goma1b, 82, 52], ['Goma 2 · con funda', B.goma2b, 82, 52], ['Lápiz 1 · de lado', B.lapiz1, 108, 30], ['Lápiz 2 · en perspectiva', B.lapiz2, 112, 60]];
    document.body.innerHTML = `<style>body{font-family:'Baloo 2',Arial;background:#eaf6ff;margin:0;padding:14px;overflow:visible}h2{margin:10px 0 6px;color:#2b2d6e;font-size:22px}.r{display:flex;flex-wrap:wrap;gap:10px}.c{background:#fff;border-radius:16px;padding:8px;text-align:center}.d{display:flex;align-items:center;justify-content:center}b{color:#2b2d6e;font-size:15px}.sm .d svg{width:auto!important}</style>`
      + row('Niña o niño D (elegido) · antes y con cabeza de tamaño intermedio (≈ 36 % del alto)', [['D niña', B.ninoD('a'), 4, 118.5], ['D niño', B.ninoD('o'), 4, 118.5], ['D niña · término medio', B.ninoD('a', false, true), B.ALTO.top(true), B.ALTO.pie(true)], ['D niño · término medio', B.ninoD('o', false, true), B.ALTO.top(true), B.ALTO.pie(true)]].map(([t, s2, t0, p0]) => card(t, B.svg(70, p0 - t0 + 6, s2, 0, t0 - 2), 130, 240)))
      + row('Chocolate · antes (la app) y ahora (papel delgado, con arrugas)', [['Antes', MD.svg(120, 34, `<g transform="translate(6 17)">${MD.LONGRAW.chocolate(108)}</g>`)], ['Ahora', MD.svg(120, 34, `<g transform="translate(6 17)">${B.chocolate2(108)}</g>`)], ['Antes (largo)', MD.svg(200, 34, `<g transform="translate(6 17)">${MD.LONGRAW.chocolate(188)}</g>`)], ['Ahora (largo)', MD.svg(200, 34, `<g transform="translate(6 17)">${B.chocolate2(188)}</g>`)]].map(([t, s2]) => card(t, s2, 280, 90)))
      + row('Gomas · con funda de papel fina (arriba y abajo igual) · la de lado redondo ahora blanca con la misma funda', [['Goma de lado redondo', B.svg(82, 52, B.goma1b(false))], ['Con cara', B.svg(82, 52, B.goma1b(true))], ['Goma con funda', B.svg(82, 52, B.goma2b(false))], ['Con cara', B.svg(82, 52, B.goma2b(true))]].map(([t, s2]) => card(t, s2, 190, 120)))
      + row('Objetos · con cara', objs.map(([t, f, w, h]) => card(t, B.svg(w, h, f(true)), 190, 120)))
      + row('Objetos · sin cara', objs.map(([t, f, w, h]) => card(t, B.svg(w, h, f(false)), 190, 120)))
      + row('Objetos a tamaño real (como en el celular)', objs.flatMap(([t, f, w, h]) => [card('', B.svg(w, h, f(true)), 70, 44), card('', B.svg(w, h, f(false)), 70, 44)]))
      + row('Regla junto al niño (término medio) · 2 huincha de 150 cm · 3 medidor de pared', [['2 · huincha más alta que tú', B.regla2()], ['3 · medidor de pared', B.regla3()]].map(([t, s]) => card(t, B.svg(126, 126, s, 0, -6), 300, 300)));
  });
  await p.waitForTimeout(300); fs.mkdirSync(require('path').dirname(out), { recursive: true });
  await p.screenshot({ path: out, fullPage: true }); await b.close(); console.log(out); })();
