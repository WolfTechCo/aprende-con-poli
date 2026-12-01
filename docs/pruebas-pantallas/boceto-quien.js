/* Boceto (dueña, 01-12-2026): «¿Quién va a jugar?» de la portada se nota poco (blanco sobre celeste).
   Saca la portada real con el estilo de hoy y con 3 opciones, en celular de pie, tablet y celular acostado, y arma una lámina.
   No toca la app. Uso (servidor en 8766): node boceto-quien.js [carpeta] */
const { chromium } = require('playwright');
const path = require('path');
const OUT = process.argv[2] || path.join(__dirname, 'propuesta-quien');
require('fs').mkdirSync(OUT, { recursive: true });
const BASE = '.home p.who{text-shadow:none}';
const OPC = {
  hoy: '',
  A: BASE + '.home p.who{background:var(--violet,#7a5ce0);color:#fff;padding:.18em .9em;border-radius:999px;box-shadow:0 4px 0 var(--violet-d,#4f36a8),0 8px 16px rgba(43,45,110,.25)}',
  B: BASE + '.home p.who{background:#fff;color:var(--violet-d,#4f36a8);padding:.18em .9em;border-radius:999px;box-shadow:0 4px 0 #c7c9f0,0 8px 16px rgba(43,45,110,.18)}',
  C: BASE + '.home p.who{color:#ffd23c;-webkit-text-stroke:.16em var(--violet-d,#4f36a8);paint-order:stroke fill;text-shadow:0 4px 0 var(--violet-d,#4f36a8)}',
};
(async () => {
  const b = await chromium.launch(), shots = [];
  for (const [w, h, dn] of [[820, 1180, 'tabV'], [390, 844, 'celV'], [844, 390, 'celH']]) {
    const p = await b.newPage({ viewport: { width: w, height: h } });
    await p.goto('http://127.0.0.1:8766/');
    await p.evaluate(() => { localStorage.clear(); for (const [k, v] of [['poli-recorrido-visto', '99'], ['poli-recorrido-ajustes-visto', '99'], ['poli-novedades-visto', '9.9.9']]) localStorage.setItem(k, v); });
    await p.reload(); await p.waitForTimeout(300);
    await p.evaluate(() => { addProfile('Ana', 'a'); addProfile('Tomás', 'o'); save.voice = false; persist(); }); await p.reload(); await p.waitForTimeout(500);
    await p.addStyleTag({ content: '*{animation:none!important;transition:none!important}' });
    for (const [k, css] of Object.entries(OPC)) {
      await p.evaluate(css => { let s = document.getElementById('bq'); if (!s) { s = document.createElement('style'); s.id = 'bq'; document.head.append(s); } s.textContent = css; }, css);
      await p.waitForTimeout(150);
      const f = path.join(OUT, `${dn}-${k}.png`); await p.screenshot({ path: f }); shots.push(f);
    }
    await p.close();
  }
  await b.close(); console.log(shots.join('\n'));
})();
