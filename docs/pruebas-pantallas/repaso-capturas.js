/* Capturas del Repaso con una pregunta de cada capítulo con escenario (4, 5, 6), en tablet, celular de pie y acostado,
   y celular bajo acostado. Para mirar el diseño antes de publicar. Uso: node repaso-capturas.js  → capturas/repaso-lamina.jpg */
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const OUT = path.join(__dirname, 'capturas'), DEV = { tabV: [820, 1180], celV: [390, 844], celH: [844, 390], bajoH1: [667, 375] };
const TEMAS = ['pcolor', 'mul2', 'mtiempo', 'mcal'];
(async () => {
  await require('./servidor')(); fs.mkdirSync(OUT, { recursive: true });
  const b = await chromium.launch(), figs = [];
  for (const [dn, [w, h]] of Object.entries(DEV)) {
    const p = await (await b.newContext({ viewport: { width: w, height: h }, hasTouch: true })).newPage();
    await p.goto('http://127.0.0.1:8766/');
    await p.evaluate(() => { localStorage.clear(); for (const [k, v] of [['poli-recorrido-visto', '99'], ['poli-recorrido-ajustes-visto', '99'], ['poli-novedades-visto', '9.9.9']]) localStorage.setItem(k, v); });
    await p.reload(); await p.waitForTimeout(300);
    await p.addStyleTag({ content: '*,*::before,*::after{animation-duration:0s!important;animation-delay:0s!important;transition:none!important}' });
    for (const t of TEMAS) {
      const ok = await p.evaluate(t => { if (!root.order.length) { addProfile('Ana', 'a'); save.voice = false; }
        const T = TOPICS.find(x => x.id === t); if (!T) return false;
        for (const C of Object.values(CH)) { prog(C.intro).lesson = true; C.figs.forEach(F => Object.assign(prog(F.id), { lesson: true, g1: true, g2: true, build: true, paint: true, hunt: true })); }
        save.repasoOff = TOPICS.filter(x => x.id !== t).map(x => x.id); persist(); go('repaso'); return true; }, t);
      if (!ok) continue;
      await p.waitForTimeout(250);
      const f = path.join(OUT, `repaso-${dn}-${t}.jpg`); await p.screenshot({ path: f, type: 'jpeg', quality: 60 }); figs.push([`${dn} · ${t}`, f, w, h]);
    }
    await p.close();
  }
  const html = figs.map(([n, f, w, h]) => `<figure><img src="data:image/jpeg;base64,${fs.readFileSync(f).toString('base64')}" style="height:${w > h ? 200 : 380}px"><figcaption>${n}</figcaption></figure>`).join('');
  const pg = await b.newPage({ viewport: { width: 1700, height: 600 } });
  await pg.setContent(`<style>body{margin:0;padding:6px;font:13px sans-serif;display:flex;flex-wrap:wrap;gap:8px;align-items:flex-start}figure{margin:0}img{display:block;border:1px solid #ccc}</style>${html}`);
  await pg.screenshot({ path: path.join(OUT, 'repaso-lamina.jpg'), type: 'jpeg', quality: 70, fullPage: true });
  console.log('capturas/repaso-lamina.jpg'); await b.close();
})();
