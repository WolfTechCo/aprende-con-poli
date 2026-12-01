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
    const objs = [['Plátano 1 · curvo', B.platano1, 104, 70], ['Plátano 2 · medio pelado', B.platano2, 100, 100], ['Goma 1 · rectángulo con un lado redondo', B.goma1, 80, 52], ['Goma 2 · con funda', B.goma2, 82, 52], ['Lápiz 1 · de lado', B.lapiz1, 108, 30], ['Lápiz 2 · en perspectiva', B.lapiz2, 112, 60]];
    document.body.innerHTML = `<style>body{font-family:'Baloo 2',Arial;background:#eaf6ff;margin:0;padding:14px;overflow:visible}h2{margin:10px 0 6px;color:#2b2d6e;font-size:22px}.r{display:flex;flex-wrap:wrap;gap:10px}.c{background:#fff;border-radius:16px;padding:8px;text-align:center}.d{display:flex;align-items:center;justify-content:center}b{color:#2b2d6e;font-size:15px}.sm .d svg{width:auto!important}</style>`
      + row('Niña o niño · ronda 1 (piezas encimadas, NO): A «como Poli» · A más alto · B Gel por piezas · C chibi', [['A niña', B.ninoA('a')], ['A niño', B.ninoA('o')], ['A más alta', B.ninoA('a', true)], ['A más alto', B.ninoA('o', true)], ['B niña', B.ninoB('a')], ['B niño', B.ninoB('o')], ['C niña', B.ninoC('a')], ['C niño', B.ninoC('o')]].map(([t, s]) => card(t, B.svg(60, 130, s), 110, 220)))
      + row('Niña o niño · ronda 2: UNA figura entera (brazos, piernas y cuello marcados con detalles) · D volumen suave (recomendado) · E más volumen', [['D niña', B.ninoD('a')], ['D niño', B.ninoD('o')], ['E niña', B.ninoD('a', true)], ['E niño', B.ninoD('o', true)]].map(([t, s]) => card(t, B.svg(70, 122, s), 130, 230)))
      + row('Goma con funda: antes (funda gruesa) y ahora (papel delgado)', [['Antes', B.svg(82, 52, B.goma2(false))], ['Ahora', B.svg(82, 52, B.goma2b(false))], ['Ahora con cara', B.svg(82, 52, B.goma2b(true))]].map(([t, s2]) => card(t, s2, 190, 120)))
      + row('Objetos · con cara', objs.map(([t, f, w, h]) => card(t, B.svg(w, h, f(true)), 190, 120)))
      + row('Objetos · sin cara', objs.map(([t, f, w, h]) => card(t, B.svg(w, h, f(false)), 190, 120)))
      + row('Objetos a tamaño real (como en el celular)', objs.flatMap(([t, f, w, h]) => [card('', B.svg(w, h, f(true)), 70, 44), card('', B.svg(w, h, f(false)), 70, 44)]))
      + row('Regla junto al niño · 1 la de ahora + rótulos · 2 huincha de 150 cm (recomendada) · 3 medidor de pared', [['1 · metro y raya «1 m»', B.regla1()], ['2 · huincha más alta que tú', B.regla2()], ['3 · medidor de pared', B.regla3()]].map(([t, s]) => card(t, B.svg(100, 126, s, 0, -6), 220, 260)));
  });
  await p.waitForTimeout(300); fs.mkdirSync(require('path').dirname(out), { recursive: true });
  await p.screenshot({ path: out, fullPage: true }); await b.close(); console.log(out); })();
