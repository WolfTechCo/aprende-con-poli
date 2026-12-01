/* Boceto de la balanza (igualdad y desigualdad, y «más pesado / más liviano»), en estilo Gel, dentro de la app real.
   No toca la app: arma pantallas de prueba con choice() y el escenario de los capítulos nuevos, y saca capturas.
   Referencia de método: SM Savia 2° básico, Unidad 4, lección 2 (balanza de cubos y sacos: =, <, >, número que falta).
   Uso (servidor en 8766): node boceto-balanza.js [carpeta]   → capturas en celular de pie y acostado, y una lámina */
const { chromium } = require('playwright');
const path = require('path');
const OUT = process.argv[2] || path.join(__dirname, 'propuesta-balanza');
require('fs').mkdirSync(OUT, { recursive: true });

/* todo lo que sigue corre dentro de la página */
const BAL = () => {
  const { svg, gel, R, C, P, PAL, face, arc, piso, T } = MD;
  /* objetos que se ponen en los platillos (cada uno de una sola pieza) */
  const cube = (x, y, c, s = 12) => gel(R(x - s / 2, y - s, s, s, 3), c, 1) + arc(`M${x - s / 2 + 2.5} ${y - s + 3}H${x}`, 1.1, .7);
  const sack = (x, y, n, c = 'cafe', w = 26) => gel(P(`M${x - w / 2} ${y}Q${x - w / 2 - 2} ${y - w * .55} ${x - w * .22} ${y - w * .8}L${x - w * .3} ${y - w * .98}Q${x} ${y - w * 1.08} ${x + w * .3} ${y - w * .98}L${x + w * .22} ${y - w * .8}Q${x + w / 2 + 2} ${y - w * .55} ${x + w / 2} ${y}Z`), c, 1.1)
    + `<path d="M${x - w * .26} ${y - w * .84}Q${x} ${y - w * .76} ${x + w * .26} ${y - w * .84}" fill="none" stroke="${PAL.rojo[2]}" stroke-width="1.6"/>` + T(x, y - w * .26, n === '?' ? 13 : n > 9 ? 11 : 13, n, '#fff', `stroke="${PAL[c][3]}" stroke-width="2.4" paint-order="stroke"`);
  const pile = (cx, y, n, c) => { let g = ''; for (let i = 0; i < n; i++) { const row = Math.floor(i / 4), col = i % 4, inRow = Math.min(4, n - row * 4); g += cube(cx + (col - (inRow - 1) / 2) * 13, y - row * 13, c); } return g; };
  /* la balanza: tilt > 0 baja el lado derecho; items(lado) = SVG de lo que lleva cada platillo, dibujado sobre su base */
  function balanza(left, right, tilt = 0, { col = 'lila', W = 230, H = 170 } = {}) {
    const cx = W / 2, py = 54, arm = 82, a = Math.max(-14, Math.min(14, tilt)) * Math.PI / 180;
    const ends = [-1, 1].map(s => [cx + s * arm * Math.cos(a), py + s * arm * Math.sin(a)]);
    let g = `<g transform="translate(${cx} ${H - 6})">${piso(0, 70)}</g>`
      + gel(P(`M${cx - 34} ${H - 8}Q${cx - 34} ${H - 22} ${cx - 16} ${H - 22}H${cx + 16}Q${cx + 34} ${H - 22} ${cx + 34} ${H - 8}Z`), col, 1.4)
      + gel(R(cx - 6, py, 12, H - 22 - py, 5), col, 1.2);
    g += `<g transform="rotate(${(a * 180 / Math.PI).toFixed(1)} ${cx} ${py})">` + gel(R(cx - arm - 6, py - 5, 2 * arm + 12, 10, 5), col, 1.2) + arc(`M${cx - arm} ${py - 2.4}H${cx - 20}`, 1.4, .7) + '</g>'
      + gel(C(cx, py, 10), 'amarillo', 1.2) + `<g transform="translate(${cx} ${py + 1})">${face(0, .62, { sep: 3 })}</g>`;
    ends.forEach(([x, y], i) => {
      const by = y + 46;
      g += `<path d="M${x} ${y}L${x - 28} ${by - 2}M${x} ${y}L${x + 28} ${by - 2}" stroke="#8a8fb8" stroke-width="1.6"/>` + gel(C(x, y, 3.4), 'oscuro', .8)
        + (i ? right : left)(x, by - 3) + gel(P(`M${x - 36} ${by - 3}Q${x} ${by + 14} ${x + 36} ${by - 3}Z`), 'plata' in PAL ? 'plata' : 'azul', 1.2);
    });
    return svg(W, H, g, 'bal');
  }
  /* «más pesado / más liviano»: cosas de distinto peso (dibujos del capítulo 5) */
  const thing = k => (x, y) => `<g transform="translate(${x} ${y - 16}) scale(1.4)">${MG.KIT.ITEM[k](0)}</g>`;
  return { cube, sack, pile, balanza, thing };
};

(async () => {
  const b = await chromium.launch(), shots = [];
  for (const [w, h, dn] of [[390, 844, 'celV'], [844, 390, 'celH']]) {
    const p = await b.newPage({ viewport: { width: w, height: h } });
    await p.goto('http://127.0.0.1:8766/');
    await p.evaluate(() => { localStorage.clear(); for (const [k, v] of [['poli-recorrido-visto', '99'], ['poli-recorrido-ajustes-visto', '99'], ['poli-novedades-visto', '9.9.9']]) localStorage.setItem(k, v); });
    await p.reload(); await p.waitForTimeout(300);
    await p.evaluate(() => { addProfile('Ana', 'a'); save.voice = false; persist(); }); await p.reload(); await p.waitForTimeout(300);
    await p.addStyleTag({ content: '*{animation:none!important;transition:none!important}#app.stage .stepbody svg.bal{--k:2.2}@container (orientation:portrait){#app.stage .stepbody svg.bal{--H:46cqh}}@container (orientation:landscape){#app.stage .stepbody svg.bal{--H:70cqh}}.bigeq{font-size:clamp(30px,min(9cqw,7cqh),64px);font-weight:800;color:var(--ink);background:#fff;border-radius:22px;padding:2px 22px;box-shadow:0 6px 0 #c7c9f0}' });
    const screens = [
      ['1-leccion', 'Aprende: la balanza', `B => { const s = B.balanza((x, y) => B.pile(x, y, 5, 'azul'), (x, y) => B.pile(x, y, 5, 'rosa'), 0);
        return { lesson: true, html: '<div class="col">' + s + '<div class="bigeq">5 = 5</div><span class="sub">Si pesan lo mismo, queda derecha: es una igualdad</span></div>', say: 'Si los dos lados tienen lo mismo, la balanza queda derecha. ¡Es una igualdad! Cinco es igual a cinco.' }; }`],
      ['2-signo', '¿Qué signo va?', `B => ({ prompt: '¿Qué signo va?', shape: '<div class="nshape">' + B.balanza((x, y) => B.sack(x, y, 12, 'naranja'), (x, y) => B.sack(x, y, 8, 'menta'), -9) + '<div class="bigeq">12 ? 8</div></div>',
        opts: ['&lt;', '&gt;', '='].map(v => ({ html: v, ok: v === '&gt;' })), cls: '' })`],
      ['3-agrega', 'Equilibra la balanza', `B => { const s = B.balanza((x, y) => B.pile(x, y, 7, 'azul'), (x, y) => B.pile(x, y, 5, 'rosa'), -6);
        return { lesson: true, html: '<div class="col">' + s + '<div class="clkrow"><span class="counter"><b class="cnt">5</b> y 7</span><button class="btn mbtn">+ 1 cubo</button></div></div>', say: 'Toca para agregar cubos al lado rosado hasta que la balanza quede derecha.' }; }`],
      ['4-falta', '¿Qué número falta?', `B => ({ prompt: '¿Qué número falta?', shape: '<div class="nshape">' + B.balanza((x, y) => B.sack(x - 15, y, 12, 'naranja', 24) + B.sack(x + 15, y, '?', 'lila', 24), (x, y) => B.sack(x, y, 15, 'menta'), 0) + '<div class="bigeq">12 + ? = 15</div></div>',
        opts: [2, 3, 4].map(v => ({ html: v, ok: v === 3 })), cls: '' })`],
      ['5-pesado', '¿Cuál pesa más?', `B => ({ prompt: '¿Cuál pesa más?', shape: '<div class="nshape">' + B.balanza(B.thing('cereza'), B.thing('osito'), 11) + '</div>',
        opts: [['La cereza', false], ['El osito', true]].map(([h, ok]) => ({ html: h, ok })), cls: 'txt' })`],
    ];
    for (const [id, title, fn] of screens) {
      await p.evaluate(([fn, title, BALSRC]) => {
        const B = eval(`(${BALSRC})`)(); const S = eval(fn)(B);
        cur = { name: 'game', id: 'mcm', k: 'g1' }; save.ch = 6;
        document.querySelector('#app').classList.add('stage'); document.querySelector('#title').textContent = title;
        const el = frame(`${S.lesson ? '<div class="dots"><i class="on"></i><i></i><i></i><i></i></div>' : '<div class="progress"><i class="now"></i><i></i><i></i><i></i><i></i></div>'}<div class="stepbody"></div>`);
        const body = el.querySelector('.stepbody');
        if (S.lesson) { body.innerHTML = S.html; poli.say(S.say, false); setAction('Siguiente ➜', () => {}, true); }
        else { choice(body, { ...S, onRight() { } }); poli.say(S.prompt, false); setAction(null); }
        document.querySelector('#app').classList.remove('is-home'); document.querySelector('#barSlot').innerHTML = ''; document.querySelector('#btnBack').hidden = false;
      }, [fn, title, BAL.toString()]);
      await p.waitForTimeout(250);
      const f = path.join(OUT, `${dn}-${id}.png`); await p.screenshot({ path: f }); shots.push(f);
    }
    await p.close();
  }
  await b.close(); console.log(shots.join('\n'));
})();
