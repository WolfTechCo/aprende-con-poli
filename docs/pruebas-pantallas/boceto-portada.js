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
/* sobre la A, sin la tarjeta blanca detrás de los jugadores (dueña, 01-12): tres formas de mostrar «¿Quién va a jugar?» */
const CIELO = COMUN + `
.hero .orb{opacity:.8;filter:none}
.hero .orb svg *{fill:#fff!important;stroke:#fff!important}
.home .whobox{background:none;box-shadow:none;padding:0}`;
const OPC = {
  hoy: '',
  /* A1: la pregunta como título (blanco con sombra morada, como «Aprende con Poli») y los niños como avatares grandes, sin tarjeta */
  A1: CIELO + `
.home .whobox p.who{color:#fff;font-size:clamp(22px,min(3.4vw,4.4vh),36px);text-shadow:0 4px 0 var(--violet-d),0 8px 0 rgba(79,54,168,.28),0 12px 18px rgba(43,45,110,.25)}
.home .whobox .kid{background:none;box-shadow:none;padding:2px 6px}
.home .whobox .kid .av{width:clamp(58px,9vh,84px);height:clamp(58px,9vh,84px);font-size:clamp(30px,4.6vh,44px);border:5px solid #fff;box-shadow:0 6px 0 rgba(79,54,168,.35)}
.home .whobox .kid b{background:#fff;color:var(--violet-d);border-radius:99px;padding:0 .7em;margin-top:5px;text-shadow:none;box-shadow:0 3px 0 #c7c9f0}
.home .whobox .kid small{color:#ffd23c;text-shadow:0 2px 0 var(--violet-d)}`,
  /* A2: la pregunta en un banderín morado (cinta con las puntas cortadas); las tarjetas de siempre */
  A2: CIELO + `
.home .whobox p.who{background:var(--violet);color:#fff;padding:.12em 1.5em;clip-path:polygon(0 0,100% 0,95% 50%,100% 100%,0 100%,5% 50%);filter:drop-shadow(0 4px 0 var(--violet-d))}`,
  /* A2c: el banderín con las figuras de colores de siempre (dueña, 01-12: «¿por qué sacaste los polígonos?») */
  A2c: COMUN + `
.home .whobox{background:none;box-shadow:none;padding:0}
.home .whobox p.who{background:var(--violet);color:#fff;padding:.12em 1.5em;clip-path:polygon(0 0,100% 0,95% 50%,100% 100%,0 100%,5% 50%);filter:drop-shadow(0 4px 0 var(--violet-d))}`,
  /* A3: la pregunta sobre una nubecita blanca (va con el cielo); las tarjetas de siempre */
  A3: CIELO + `
.home .whobox p.who{position:relative;isolation:isolate;background:#fff;color:var(--violet-d);border-radius:999px;padding:.18em 1.1em .14em;margin-top:1em;box-shadow:0 5px 0 #c7c9f0}
.home .whobox p.who::before,.home .whobox p.who::after{content:"";position:absolute;z-index:-1;background:#fff;border-radius:50%}
.home .whobox p.who::before{width:1.9em;height:1.9em;top:-.95em;left:16%}
.home .whobox p.who::after{width:2.5em;height:2.5em;top:-1.3em;right:18%}`,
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
