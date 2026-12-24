/* Todo lo del Repaso en una sola herramienta (24-12: se juntaron repaso-alto, repaso-capturas y temas-repaso).
   Uso: node repaso.js [alto|capturas|temas] [veces]   (sin nada: alto)
     alto      abre el Repaso muchas veces en celulares bajos y avisa si algo se pasa de la pantalla (veces: 12, ≈ 1 min)
     capturas  una pregunta de cada capítulo con escenario, para mirar el diseño → capturas/repaso-lamina.jpg
     temas     «Elegir temas del Repaso» en Mi avance: candado, encender y apagar, todos, ninguno, pestañas y volver */
const { chromium } = require('playwright'), MODO = /^\d*$/.test(process.argv[2] || '') ? 'alto' : process.argv.splice(2, 1)[0];
if (MODO === 'alto') {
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
}
if (MODO === 'capturas') {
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
}
if (MODO === 'temas') {
(async()=>{await require('./servidor')();const b=await chromium.launch(),p=await b.newPage({viewport:{width:390,height:844}});p.on('pageerror',e=>console.log('ERR',e.message));await p.goto('http://127.0.0.1:8766/');
await p.evaluate(()=>{for(const k of['poli-recorrido-visto','poli-recorrido-ajustes-visto'])localStorage.setItem(k,'99');localStorage.setItem('poli-novedades-visto','9.9.9')});await p.reload();
await p.evaluate(()=>{addProfile('Ana','a');save.voice=false;for(const C of Object.values(CH)){prog(C.intro).lesson=true;C.figs.forEach(F=>prog(F.id).lesson=true)}persist();go('avance',{ch:6})});await p.waitForTimeout(500);
await p.click('#bRepSel');await p.waitForTimeout(400);const q=await p.textContent('.aq');const [x,y]=q.match(/\d+/g).map(Number);await p.fill('#ag',String(x*y));await p.click('#ago');await p.waitForTimeout(600);
const e=()=>p.evaluate(()=>[document.querySelector('#title').textContent,JSON.stringify(save.repasoOff||[]),document.querySelectorAll('[aria-checked=true]').length,document.querySelector('.ctab.on')?.textContent.trim().replace(/\s+/g,' '),document.querySelector('#bTodos')?.textContent].join(' | '));
console.log('entró:',await e());await p.click('.tcard:nth-child(4)');await p.waitForTimeout(300);console.log('apaga 4:',await e());await p.click('.tcard:nth-child(4)');await p.waitForTimeout(300);console.log('enciende 4:',await e());await p.click('#bTodos');await p.waitForTimeout(300);console.log('ninguno:',await e());await p.click('.ctab:nth-child(5)');await p.waitForTimeout(300);console.log('cap 5:',await e());
await p.click('.ctab:nth-child(6)');await p.waitForTimeout(300);await p.click('#bTodos');await p.waitForTimeout(300);await p.click('.tcard:nth-child(2)');await p.waitForTimeout(300);await p.click('#bListo');await p.waitForTimeout(400);console.log('listo:',await e());
await p.click('#bRepSel');await p.waitForTimeout(300);await p.click('#btnBack');await p.waitForTimeout(300);console.log('volver del candado:',await e());await p.evaluate(()=>go('avance',{ch:6,elige:true}));await p.waitForTimeout(300);console.log('sin candado no elige:',await e());await b.close()})()
}
