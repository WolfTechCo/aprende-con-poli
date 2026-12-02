/* Capturas fijas de la isla «El peso» para mostrarle a la dueña (lecciones y preguntas elegidas, no al azar).
   Uso (servidor en 8766): node fotos-peso.js [carpeta] → una imagen por pantalla y tamaño (celular de pie, tablet de pie, celular acostado) */
const { chromium } = require('playwright');
const path = require('path');
const OUT = process.argv[2] || path.join(__dirname, 'fotos-peso');
require('fs').mkdirSync(OUT, { recursive: true });
/* pantallas: [nombre, paso de la lección (número) o pregunta (función que devuelve la pregunta)] */
const SCREENS = [
  ['1-manos', 0], ['2-tarjetas', 2], ['3-kilo', 3], ['4-mochila', 5],
  ['5-mas-menos-1kg', () => { for (;;) { const q = NQ.pe_kg(); if (/sandía/.test(q.prompt)) return q; } }],
  ['6-cual-pesa-mas-manos', () => pesoMiraQ('manos', true)],
  ['7-cual-pesa-mas-balanza', () => { for (;;) { const q = pesoMiraQ('balanza', true); if (/pelota|dulce/i.test(q.shape + q.opts.map(o => o.html).join(''))) return q; } }],
  ['9-naranja', () => { for (;;) { const q = NQ.pe_fila(); if (q.opts.some(o => /Media naranja/.test(o.html))) return q; } }],
  ['8-cuenta-pesas', () => { for (;;) { const q = NQ.pe_balanza(); if (/piña/.test(q.prompt)) return q; } }],
];
(async () => {
  const b = await chromium.launch(), shots = [];
  for (const [w, h, dn] of [[390, 844, 'celV'], [820, 1180, 'tabV'], [844, 390, 'celH']]) {
    const p = await b.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 2 });
    await p.goto('http://127.0.0.1:8766/');
    await p.evaluate(() => { localStorage.clear(); for (const [k, v] of [['poli-recorrido-visto', '99'], ['poli-recorrido-ajustes-visto', '99'], ['poli-novedades-visto', '9.9.9']]) localStorage.setItem(k, v); });
    await p.reload(); await p.waitForTimeout(300);
    await p.evaluate(() => { addProfile('Ana', 'a'); save.voice = false; persist(); }); await p.reload(); await p.waitForTimeout(400);
    await p.addStyleTag({ content: '*{animation:none!important;transition:none!important}' });
    for (const [id, what] of SCREENS) {
      if (typeof what === 'number') {
        await p.evaluate(() => { save.ch = 6; go('lesson', { id: 'mpeso' }); }); await p.waitForTimeout(400);
        for (let i = 0; i < what; i++) { await p.evaluate(() => { const a = document.querySelector('#action'); a.disabled = false; a.click(); }); await p.waitForTimeout(250); }
      } else {
        await p.evaluate(src => {
          const q = eval(`(${src})`)(); cur = { name: 'game', id: 'mpeso', k: 'g1' }; save.ch = 6;
          document.querySelector('#app').classList.add('stage'); document.querySelector('#title').textContent = '¿Cuál pesa más?';
          const el = frame('<div class="progress"><i class="now"></i><i></i><i></i><i></i><i></i></div><div class="stepbody"></div>');
          choice(el.querySelector('.stepbody'), { ...qArgs(q), onRight() { } }); poli.say(q.voice || q.prompt, false); setAction(null);
          document.querySelector('#app').classList.remove('is-home'); document.querySelector('#barSlot').innerHTML = ''; document.querySelector('#btnBack').hidden = false;
        }, what.toString());
      }
      await p.waitForTimeout(300);
      const f = path.join(OUT, `${dn}-${id}.png`); await p.screenshot({ path: f }); shots.push(f);
    }
    await p.close();
  }
  await b.close(); console.log(shots.join('\n'));
})();
