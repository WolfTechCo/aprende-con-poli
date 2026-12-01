/* Boceto (dueña, 01-12-2026): cómo se ve «Siguiente» mientras Poli habla en las lecciones. Saca la lección real del peso con la
   voz simulada (Poli «hablando») y 4 formas de mostrar la espera, más el botón ya activo. No toca la app.
   Uso (servidor en 8766): node boceto-siguiente.js [carpeta]
   hoy  : la de 3.6.6 (difuminado + relleno morado que se ve gris por el filtro del difuminado)
   A    : difuminado, igual que los pasos donde hay que hacer algo (lo que la app ya usa); al activarse, el movimiento de siempre
   B    : «Escuchando…» con un parlante que late, difuminado
   C    : el botón no aparece hasta que Poli termina (como en los juegos) */
const { chromium } = require('playwright');
const path = require('path');
const OUT = process.argv[2] || path.join(__dirname, 'propuesta-siguiente');
require('fs').mkdirSync(OUT, { recursive: true });
const OPC = {
  hoy: { css: '#action.esperando::before{animation:none;width:55%}' },
  A: { css: '#action.esperando::before{display:none}' },
  B: { css: '#action.esperando::before{display:none}', label: '<svg viewBox="0 0 24 24" width="20" height="20" style="vertical-align:-4px;margin-right:6px"><path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor"/><path d="M16 8.5q2.5 3.5 0 7M18.5 6q4.5 6 0 12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>Escuchando…' },
  C: { css: '#action.esperando{visibility:hidden}' },
  activo: { css: '', on: true },
};
(async () => {
  const b = await chromium.launch(), shots = [];
  for (const [w, h, dn] of [[390, 844, 'celV'], [820, 1180, 'tabV']]) {
    for (const [k, o] of Object.entries(OPC)) {
      const p = await b.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 2 });
      await p.goto('http://127.0.0.1:8766/');
      await p.evaluate(() => { localStorage.clear(); for (const [k, v] of [['poli-recorrido-visto', '99'], ['poli-recorrido-ajustes-visto', '99'], ['poli-novedades-visto', '9.9.9']]) localStorage.setItem(k, v); });
      await p.reload(); await p.waitForTimeout(300);
      await p.evaluate(() => { addProfile('Ana', 'a'); save.voice = true; persist(); }); await p.reload(); await p.waitForTimeout(400);
      await p.evaluate(() => { // voz simulada: Poli «habla» 60 s (así la captura muestra la espera)
        Object.defineProperty(speechSynthesis, 'getVoices', { value: () => [{ lang: 'es-ES', name: 'x' }] });
        Object.defineProperty(speechSynthesis, 'speaking', { get: () => true }); Object.defineProperty(speechSynthesis, 'pending', { get: () => false });
        speechSynthesis.speak = () => { }; speechSynthesis.cancel = () => { }; });
      await p.addStyleTag({ content: '*{animation-play-state:paused!important}' + o.css });
      await p.evaluate(() => { save.ch = 6; go('lesson', { id: 'mpeso' }); }); await p.waitForTimeout(500);
      if (o.label) await p.evaluate(l => { document.querySelector('#action').innerHTML = l; }, o.label);
      if (o.on) await p.evaluate(() => { stepToken++; const a = document.querySelector('#action'); a.classList.remove('esperando'); a.disabled = false; });
      await p.waitForTimeout(200);
      const f = path.join(OUT, `${dn}-${k}.png`); await p.screenshot({ path: f }); shots.push(f); await p.close();
    }
  }
  await b.close(); console.log(shots.join('\n'));
})();
