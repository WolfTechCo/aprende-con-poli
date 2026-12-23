/* Repaso en pantallas bajas (pendiente 12: «a veces se pasa 9 px»). Abre el Repaso muchas veces (las preguntas salen al azar
   de todos los capítulos) en celulares bajos y mide si algo se pasa de la pantalla. Uso: node repaso-alto.js [veces]  (12, ≈ 1 min) */
const { chromium } = require('playwright');
const { metric } = require('./metrica');
const VECES = +(process.argv[2] || 12), DEV = { bajoH1: [667, 375], bajoH2: [740, 360], bajoV: [360, 640], celH: [844, 390] };
(async () => {
  await require('./servidor')();
  const b = await chromium.launch(); let malos = 0;
  await Promise.all(Object.entries(DEV).map(async ([dn, [w, h]]) => { // los 4 tamaños a la vez
    const p = await (await b.newContext({ viewport: { width: w, height: h }, hasTouch: true })).newPage();
    const err = []; p.on('pageerror', e => err.push(e.message));
    await p.goto('http://127.0.0.1:8766/');
    await p.evaluate(() => { localStorage.clear(); for (const [k, v] of [['poli-recorrido-visto', '99'], ['poli-recorrido-ajustes-visto', '99'], ['poli-novedades-visto', '9.9.9']]) localStorage.setItem(k, v); });
    await p.reload(); await p.waitForTimeout(300);
    await p.evaluate(() => { addProfile('Ana', 'a'); save.voice = false;
      for (const C of Object.values(CH)) { prog(C.intro).lesson = true; C.figs.forEach(F => Object.assign(prog(F.id), { lesson: true, g1: true, g2: true, build: true, paint: true, hunt: true })); }
      const now = Date.now(); save.stats = {}; for (const T of TOPICS) save.stats[T.id] = { n: 10, h: '1010101010', last: now - 864e5 * 9 }; persist(); });
    await p.addStyleTag({ content: '*,*::before,*::after{animation-duration:0s!important;animation-delay:0s!important;transition:none!important}' });
    const peores = {};
    for (let i = 0; i < VECES; i++) {
      await p.evaluate(() => go('repaso')); await p.waitForTimeout(150);
      // recorre las preguntas del Repaso (se responde la correcta para ir a la siguiente)
      for (let q = 0; q < 6; q++) {
        const m = await p.evaluate(metric), t = await p.evaluate(() => (document.querySelector('.q')?.textContent || cur.name).slice(0, 50));
        if (m.desb > (peores[t] || 0)) { peores[t] = m.desb; require('fs').mkdirSync(__dirname + '/capturas', { recursive: true }); await p.screenshot({ path: `${__dirname}/capturas/repaso-${dn}-${Object.keys(peores).indexOf(t)}.jpg`, type: 'jpeg', quality: 60, fullPage: true }); }
        const ok = await p.evaluate(() => { const o = document.querySelector('.opt'); if (!o) return false; for (const x of document.querySelectorAll('.opt')) { x.click(); if (document.querySelector('.opt.right')) break; } return true; });
        if (!ok) break; await p.mouse.click(10, h / 2); await p.waitForTimeout(250);
      }
    }
    const lista = Object.entries(peores).sort((a, b) => b[1] - a[1]);
    malos += lista.length;
    console.log(`${dn.padEnd(6)} ${lista.length ? lista.map(([t, px]) => `se pasa ${px}px: «${t}»`).join('\n       ') : 'nunca se pasa'}${err.length ? '\n       ERROR ' + err[0] : ''}`);
    await p.close();
  }));
  console.log(malos ? 'NO PASA' : 'PASA'); process.exitCode = malos ? 1 : 0; await b.close();
})();
