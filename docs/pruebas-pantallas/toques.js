/* Toques (pendiente 8): el toque que salta la espera de Poli no debe marcar una respuesta de la pantalla siguiente.
   Juega preguntas en celular (toques reales de dedo) y, apenas acierta, toca la pantalla justo donde aparecerá una
   respuesta de la pregunta siguiente: (a) un toque corto, (b) dedo apoyado 0,6 s, (c) dos toques rápidos.
   Pasa si la pregunta nueva queda sin marcar en los tres casos. Uso: node toques.js [capítulo]   (5 por defecto) */
const { chromium } = require('playwright');
const N = +(process.argv[2] || 5);
(async () => {
  await require('./servidor')();
  const b = await chromium.launch(), out = []; let malos = 0;
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
  const p = await ctx.newPage(); p.on('pageerror', e => out.push('ERROR ' + e.message));
  await p.goto('http://127.0.0.1:8766/');
  await p.evaluate(() => { localStorage.clear(); for (const [k, v] of [['poli-recorrido-visto', '99'], ['poli-recorrido-ajustes-visto', '99'], ['poli-novedades-visto', '9.9.9']]) localStorage.setItem(k, v); });
  await p.reload(); await p.waitForTimeout(300);
  const id = await p.evaluate(n => { addProfile('Ana', 'a'); save.voice = false; persist(); return CH[n].figs[0].id; }, N);
  const cdp = await ctx.newCDPSession(p);
  const dedo = async (x, y, ms) => { // toque de dedo con duración
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] });
    await p.waitForTimeout(ms);
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  };
  for (const [caso, toque] of [['toque corto', async (x, y) => dedo(x, y, 60)], ['dedo apoyado 0,6 s', async (x, y) => dedo(x, y, 600)],
    ['dos toques rápidos', async (x, y) => { await dedo(x, y, 50); await p.waitForTimeout(90); await dedo(x, y, 50); }]]) {
    await p.evaluate(i => go('game', { id: i, k: 'g1' }), id); await p.waitForTimeout(500);
    // dónde está la primera respuesta (la pregunta siguiente usa el mismo lugar)
    const box = await p.evaluate(() => { const r = document.querySelector('.opt').getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2 }; });
    await p.evaluate(() => [...document.querySelectorAll('.opt')].find(o => o.__ok || o.dataset.ok === '1') ?.click());
    // si no se sabe cuál es la correcta, se prueban en orden hasta acertar (con clic de computador, que no salta nada)
    for (const o of await p.$$('.opt')) { if (await p.evaluate(() => !!document.querySelector('.opt.right'))) break; await o.click(); await p.waitForTimeout(80); }
    await p.waitForTimeout(450);
    await toque(box.x, box.y);
    await p.waitForTimeout(700);
    // el toque debe haber saltado la espera (la barra pasa a la pregunta 2) sin marcar nada en la pregunta nueva
    const r = await p.evaluate(() => ({ marcadas: document.querySelectorAll('.opt.right, .opt.wrong').length, segunda: [...document.querySelectorAll('.progress i')].findIndex(i => i.classList.contains('now')) === 1 }));
    const mal = r.marcadas > 0 || !r.segunda; malos += mal;
    out.push(`${mal ? 'FALLA' : 'pasa '} ${caso}: ${r.segunda ? 'pasó a la pregunta siguiente' : 'NO pasó a la pregunta siguiente'} y quedó con ${r.marcadas} respuesta(s) marcada(s)`);
  }
  console.log(out.join('\n') + `\n${malos ? 'NO PASA' : 'PASA'}: toques que saltan la espera de Poli`);
  process.exitCode = malos ? 1 : 0; await b.close();
})();
