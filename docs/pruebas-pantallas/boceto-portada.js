/* Boceto (dueña, 01-12-2026): rehacer la portada, que tiene muchos colores y «¿Quién va a jugar?» se pierde en el celeste.
   Saca la portada real como está hoy y con 3 propuestas (CSS y un envoltorio inyectados; no toca la app), en tablet de pie,
   celular de pie y celular acostado, con 2 jugadores. Uso (servidor en 8766): node boceto-portada.js [carpeta]
   Todas: menos colores (morado, blanco y el dorado de «Poli»), una sola línea bajo el título y «¿Quién va a jugar?» junto a las tarjetas.
   A «Cielo tranquilo»: las figuras que giran alrededor de Poli en blanco suave; los jugadores en una tarjeta blanca.
   B «Banda morada»: igual, pero los jugadores en una tarjeta morada (lo que más resalta).
   C «Tarjeta única»: sin figuras alrededor; título, línea y jugadores en una sola tarjeta blanca. */
const { chromium } = require('playwright');
const path = require('path');
const OUT = process.argv[2] || path.join(__dirname, 'propuesta-portada');
require('fs').mkdirSync(OUT, { recursive: true });

const COMUN = `
.welcome .subline{display:none}
.welcome .tagline{background:rgba(255,255,255,.82);color:var(--violet-d);box-shadow:none}
.home .whobox{display:flex;flex-direction:column;align-items:center;gap:4px;border-radius:26px;padding:8px 14px 0;max-width:100%}
.home .whobox p.who{text-shadow:none;margin:2px 0 0}`;
const OPC = {
  hoy: '',
  A: COMUN + `
.hero .orb{opacity:.8;filter:none}
.hero .orb svg *{fill:#fff!important;stroke:#fff!important}
.home .whobox{background:#fff;box-shadow:0 6px 0 #c7c9f0,0 12px 24px rgba(43,45,110,.14)}
.home .whobox p.who{color:var(--violet-d)}
.home .whobox .kid{background:#f3f0ff;box-shadow:0 4px 0 #d9d2ff}`,
  B: COMUN + `
.hero .orb{opacity:.8;filter:none}
.hero .orb svg *{fill:#fff!important;stroke:#fff!important}
.home .whobox{background:var(--violet);box-shadow:0 6px 0 var(--violet-d),0 12px 24px rgba(43,45,110,.2)}
.home .whobox p.who{color:#fff}
.home .whobox .kid{background:#fff;box-shadow:0 4px 0 var(--violet-d)}`,
  C: COMUN + `
.hero .orb{display:none}
.home .txt{background:#fff;border-radius:30px;padding:14px 20px 6px;box-shadow:0 6px 0 #c7c9f0,0 14px 28px rgba(43,45,110,.15)}
.home h2{color:var(--violet);text-shadow:0 4px 0 #d9d2ff}
.welcome .tagline{background:#f3f0ff}
.home .whobox{padding-top:0}
.home .whobox p.who{color:var(--violet-d)}
.home .whobox .kid{background:#f3f0ff;box-shadow:0 4px 0 #d9d2ff}`,
};
(async () => {
  const b = await chromium.launch(), shots = [];
  for (const [w, h, dn] of [[820, 1180, 'tabV'], [390, 844, 'celV'], [844, 390, 'celH']]) {
    const p = await b.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 2 });
    await p.goto('http://127.0.0.1:8766/');
    await p.evaluate(() => { localStorage.clear(); for (const [k, v] of [['poli-recorrido-visto', '99'], ['poli-recorrido-ajustes-visto', '99'], ['poli-novedades-visto', '9.9.9']]) localStorage.setItem(k, v); });
    await p.reload(); await p.waitForTimeout(300);
    await p.evaluate(() => { addProfile('Ana', 'a'); addProfile('Tomás', 'o'); save.voice = false; persist(); }); await p.reload(); await p.waitForTimeout(500);
    await p.addStyleTag({ content: '*{animation:none!important;transition:none!important}' });
    for (const [k, css] of Object.entries(OPC)) {
      await p.evaluate(([k, css]) => {
        let s = document.getElementById('bq'); if (!s) { s = document.createElement('style'); s.id = 'bq'; document.head.append(s); } s.textContent = css;
        const who = document.querySelector('.home p.who'), row = document.querySelector('.home .whowrap'), tag = document.querySelector('.welcome .tagline');
        if (k !== 'hoy' && who && !who.parentElement.classList.contains('whobox')) { const box = document.createElement('div'); box.className = 'whobox'; who.before(box); box.append(who, row); }
        if (tag) tag.textContent = k === 'hoy' ? 'Matemáticas · 2° básico' : 'Matemáticas de 2° básico';
      }, [k, css]);
      await p.waitForTimeout(150);
      const f = path.join(OUT, `${dn}-${k}.png`); await p.screenshot({ path: f }); shots.push(f);
    }
    await p.close();
  }
  await b.close(); console.log(shots.join('\n'));
})();
