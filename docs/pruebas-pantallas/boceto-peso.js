/* Boceto de la isla 7 «El peso» (capítulo 6), con el libro de Astoreca 2° básico p256-263 como referencia de método
   (comparar con las manos, más pesado y más liviano, el kilogramo, estimar y balanza equilibrada con pesas de 1 kg).
   No toca la app: inyecta los dibujos nuevos en la página, arma una lámina y pantallas de prueba con choice() y el
   escenario de los capítulos nuevos, y saca capturas.
   Uso (servidor en 8766, desde la carpeta de la app: python3 -m http.server 8766):
     node boceto-peso.js [carpeta]   → lamina-peso.png + pantallas en tablet de pie, celular de pie y celular acostado */
const { chromium } = require('playwright');
const path = require('path');
const OUT = process.argv[2] || path.join(__dirname, 'propuesta-peso');
require('fs').mkdirSync(OUT, { recursive: true });

/* ---------- todo lo que sigue corre dentro de la página (usa MG.KIT y MO de la app) ---------- */
const PESO = () => {
  const { PAL, DEFS, P, C, E, R, gel, arc, dot, piso, face, ITEM } = MG.KIT, { PX, XDEFS, gl, ln, uni, sombra } = MO;
  const FONT = `font-family="'Baloo 2',Arial,sans-serif" font-weight="800"`;
  const T = (x, y, s, t, c = '#2b2d6e', x2 = '') => `<text x="${x}" y="${y}" text-anchor="middle" ${FONT} font-size="${s}" fill="${c}" ${x2}>${t}</text>`;
  const svg = (w, h, inner, cls = '', x0 = 0, y0 = 0) => `<svg viewBox="${x0} ${y0} ${w} ${h}" class="grp mg ${cls}" style="--vw:${Math.round(w)};--vh:${Math.round(h)}">${DEFS}${XDEFS}${inner}</svg>`;
  let CARA = true; // los objetos con cara (como el resto del capítulo) o sin cara (para comparar: inventario de caras)
  const cara = (x, y, s) => CARA ? `<g transform="translate(${x} ${y})">${face(0, s)}</g>` : '';

  /* ---------- la pesa de 1 kg ----------
     A: pesa de verdad (cuerpo en trapecio con asa arriba), plateada: se reconoce como pesa.
     B: bloque de color con «1 kg» (como los cuadritos del libro): se apila y se cuenta más fácil.
     Sin cara: son para contar (como las pesas de un almacén), y así no compiten con lo que se pesa. Cada pesa ocupa 30 × 26
     y se dibuja con la base en (x, y). */
  let PESA = 'A';
  function pesa(x, y, est = PESA) {
    if (est === 'B') return gel(R(x - 14, y - 24, 28, 24, 5), 'amarillo', 1.3) + arc(`M${x - 10} ${y - 20}H${x}`, 1.6, .8) + T(x, y - 7.5, 10.5, '1 kg', PAL.amarillo[3]);
    return `<path d="M${x - 5} ${y - 22}Q${x - 6} ${y - 30} ${x} ${y - 30}Q${x + 6} ${y - 30} ${x + 5} ${y - 22}" fill="none" stroke="${PX.plata[3]}" stroke-width="3.4"/>`
      + `<path d="M${x - 5} ${y - 22}Q${x - 6} ${y - 30} ${x} ${y - 30}Q${x + 6} ${y - 30} ${x + 5} ${y - 22}" fill="none" stroke="#fff" stroke-width="1.2" opacity=".7"/>`
      + gl(P(`M${x - 10} ${y - 22}H${x + 10}Q${x + 13} ${y - 22} ${x + 14} ${y - 18}L${x + 16} ${y - 4}Q${x + 16} ${y} ${x + 12} ${y}H${x - 12}Q${x - 16} ${y} ${x - 16} ${y - 4}L${x - 14} ${y - 18}Q${x - 13} ${y - 22} ${x - 10} ${y - 22}Z`), 'plata', 1.3)
      + arc(`M${x - 11} ${y - 18}Q${x - 6} ${y - 20} ${x - 1} ${y - 20}`, 1.5, .9) + T(x, y - 5.5, 10, '1 kg', PX.plata[3]);
  }
  /* pila de n pesas: filas de a 4 como máximo, la de abajo más larga (como en el libro) */
  function pila(cx, y, n, est = PESA) {
    const rows = n <= 3 ? [n] : n === 4 ? [2, 2] : n <= 6 ? [3, n - 3] : [3, 3, n - 6];
    return rows.map((k, i) => Array.from({ length: k }, (_, j) => pesa(cx + (j - (k - 1) / 2) * 30, y - i * 27, est)).join('')).join('');
  }
  /* ---------- la balanza de dos platillos (la misma del boceto del 01-12, más ancha para que quepan las pesas) ----------
     tilt > 0: baja el lado derecho. left / right: (x, y) => SVG de lo que va en cada platillo, con la base en y */
  function balanza(left, right, tilt = 0, { col = 'lila', W = 300, H = 210 } = {}) {
    const cx = W / 2, py = 70, arm = 104, a = Math.max(-14, Math.min(14, tilt)) * Math.PI / 180;
    const ends = [-1, 1].map(s => [cx + s * arm * Math.cos(a), py + s * arm * Math.sin(a)]);
    let g = `<g transform="translate(${cx} ${H - 6})">${piso(0, 80)}</g>`
      + gel(P(`M${cx - 40} ${H - 8}Q${cx - 40} ${H - 24} ${cx - 18} ${H - 24}H${cx + 18}Q${cx + 40} ${H - 24} ${cx + 40} ${H - 8}Z`), col, 1.4)
      + gel(R(cx - 7, py, 14, H - 24 - py, 6), col, 1.2);
    g += `<g transform="rotate(${(a * 180 / Math.PI).toFixed(1)} ${cx} ${py})">` + gel(R(cx - arm - 7, py - 6, 2 * arm + 14, 12, 6), col, 1.2) + arc(`M${cx - arm} ${py - 3}H${cx - 24}`, 1.6, .7) + '</g>'
      + gel(C(cx, py, 12), 'amarillo', 1.2) + `<g transform="translate(${cx} ${py + 1})">${face(0, .75, { sep: 3 })}</g>`;
    ends.forEach(([x, y], i) => {
      const by = y + 58;
      g += `<path d="M${x} ${y}L${x - 46} ${by - 2}M${x} ${y}L${x + 46} ${by - 2}" stroke="#8a8fb8" stroke-width="1.8"/>` + gel(C(x, y, 4), 'oscuro', .8)
        + gel(P(`M${x - 52} ${by - 3}Q${x} ${by + 17} ${x + 52} ${by - 3}Z`), 'azul', 1.3) + arc(`M${x - 42} ${by}Q${x - 24} ${by + 6} ${x - 8} ${by + 6}`, 1.4, .6) + (i ? right : left)(x, by - 1);
    });
    return svg(W, H, g, 'bal');
  }

  /* ---------- cosas para pesar (nuevas). Cada una: { w, h, d } con el suelo abajo; d() dibuja en su caja ---------- */
  const O = {
    harina: { w: 64, h: 86, d: () => sombra(32, 84, 28)
      + gl(P('M8 22L12 10H52L56 22V78Q56 83 51 83H13Q8 83 8 78Z'), 'blanco', 1.4)
      + gl(P('M12 10L16 2H48L52 10Z'), 'blanco', 1.2) + ln('M20 2L22 10M32 2V10M44 2L42 10', PX.blanco ? '#b9bfd6' : '#bbb', 1)
      + `<path d="M9 40H55V64H9Z" fill="url(#kg-rojo)"/>` + ln('M9 40H55M9 64H55', PAL.rojo[3], 1)
      + T(32, 50.5, 8.5, 'HARINA', '#fff') + T(32, 61.5, 11, '1 kg', '#fff') + arc('M13 26V36', 2, .8) + arc('M14 70V76', 1.6, .6)
      + cara(32, 30, .9) },
    sandia: { w: 96, h: 70, d: () => { const d = 'M48 6C76 6 94 22 94 40C94 58 74 68 48 68C22 68 2 58 2 40C2 22 20 6 48 6Z';
      const st = [14, 30, 48, 66, 82].map(x => [PAL.verde[3], `M${x - 4} 0Q${x - 10} 38 ${x - 4} 70H${x + 4}Q${x - 2} 38 ${x + 4} 0Z`, 'opacity=".55"']);
      return sombra(48, 68, 44) + uni('sandia', d, 'verde', st, 1.5, PAL.verde[3]) + arc('M16 24Q24 12 40 10', 2.6, .8) + dot(12, 32, 1.2) + cara(48, 40, 1.5); } },
    pina: { w: 60, h: 96, d: () => { const body = 'M30 34C46 34 54 48 54 64C54 82 44 94 30 94C16 94 6 82 6 64C6 48 14 34 30 34Z';
      const hojas = [[-28, 'M30 38Q18 22 12 8Q24 16 30 30'], [28, 'M30 38Q42 22 48 8Q36 16 30 30'], [0, 'M30 38Q24 18 30 0Q36 18 30 38'], [-12, 'M30 38Q20 26 20 12Q28 22 30 34'], [12, 'M30 38Q40 26 40 12Q32 22 30 34']];
      const cross = [];
      for (let i = -4; i <= 6; i++) cross.push([PAL.naranja[3], `M${i * 9} 30L${i * 9 + 60} 100`, 'stroke="#a84f05" stroke-width="1" opacity=".5" fill="none"'], [PAL.naranja[3], `M${i * 9 + 60} 30L${i * 9} 100`, 'stroke="#a84f05" stroke-width="1" opacity=".5" fill="none"']);
      return sombra(30, 94, 24) + hojas.map(([, h]) => gel(P(h), 'hoja', 1.1)).join('') + uni('pina', body, 'amarillo', cross, 1.4, PAL.naranja[3])
        + arc('M14 50Q18 42 26 40', 2, .8) + cara(30, 66, 1.25); } },
    mochila: { w: 72, h: 86, d: () => sombra(36, 84, 30)
      + `<path d="M24 16Q24 4 36 4Q48 4 48 16" fill="none" stroke="${PAL.azul[3]}" stroke-width="5"/><path d="M24 16Q24 4 36 4Q48 4 48 16" fill="none" stroke="${PAL.azul[1]}" stroke-width="2.6"/>`
      + gl(P('M10 30Q10 14 26 14H46Q62 14 62 30V76Q62 82 56 82H16Q10 82 10 76Z'), 'azul', 1.5)
      + gl(P('M18 52Q18 48 22 48H50Q54 48 54 52V72Q54 76 50 76H22Q18 76 18 72Z'), 'menta', 1.2) + ln('M18 56H54', PAL.menta[3], 1.2)
      + gl(R(33, 53, 6, 7, 2), 'amarillo', .8) + arc('M16 30Q18 20 28 18', 2.2, .8) + cara(36, 34, 1.1) },
    pluma: { w: 90, h: 50, d: () => { const d = 'M6 44Q30 40 54 24Q72 12 86 4Q82 18 68 30Q50 44 20 46Q10 47 6 44Z';
      const z = [[PAL.rosa[0], 'M10 44Q40 34 84 6L86 4Q72 20 56 32Q36 44 10 44Z', 'opacity=".55"']];
      return sombra(46, 48, 34) + uni('pluma', d, 'rosa', z, 1.2, PAL.rosa[3]) + ln('M2 47Q36 38 84 6', PAL.rosa[3], 1.3)
        + ln('M30 40L26 32M42 34L38 25M54 26L51 17M64 19L62 11', PAL.rosa[3], .8, 'opacity=".6"') + cara(48, 34, .8); } },
    saco: { w: 70, h: 84, d: () => sombra(35, 82, 30)
      + gl(P('M14 28Q8 50 10 70Q11 81 22 81H48Q59 81 60 70Q62 50 56 28Q50 22 35 22Q20 22 14 28Z'), 'crema', 1.4)
      + gl(P('M20 26Q22 14 18 6Q30 10 35 8Q40 10 52 6Q48 14 50 26Q35 30 20 26Z'), 'crema', 1.2)
      + `<path d="M20 25Q35 30 50 25" fill="none" stroke="${PAL.rojo[2]}" stroke-width="2.4"/>`
      + gl(R(19, 50, 32, 16, 4), 'blanco', 1) + T(35, 61.5, 8.5, 'azúcar', PAL.azul[3]) + arc('M16 40Q16 32 22 30', 2, .7) + cara(35, 40, 1.05) },
    /* la naranja entera, la mitad y un gajo (libro p257: lo mismo partido pesa menos) */
    naranja: { w: 60, h: 58, d: () => `<g transform="translate(30 30) scale(2.4)">${CARA ? ITEM.naranja() : ITEM.naranja().split(face(1.2, .82)).join('')}</g>` },
    mitad: { w: 64, h: 44, d: () => sombra(32, 42, 28) + gel(P('M4 26A28 15 0 0 1 60 26Q60 40 32 40Q4 40 4 26Z'), 'naranja', 1.3)
      + `<ellipse cx="32" cy="24" rx="27" ry="13" fill="url(#kg-amarillo)" stroke="${PAL.naranja[3]}" stroke-width="1.3"/>`
      + `<ellipse cx="32" cy="24" rx="23" ry="10.5" fill="#ffb54a"/>` + Array.from({ length: 8 }, (_, i) => { const t = i * Math.PI / 4; return ln(`M32 24L${(32 + 22 * Math.cos(t)).toFixed(1)} ${(24 + 10 * Math.sin(t)).toFixed(1)}`, '#fff3c4', 1.4); }).join('')
      + `<circle cx="32" cy="24" r="2" fill="#fff3c4"/>` + cara(32, 34, .7) },
    gajo: { w: 50, h: 30, d: () => sombra(25, 28, 20) + gel(P('M3 24Q6 4 25 4Q44 4 47 24Q36 20 25 20Q14 20 3 24Z'), 'naranja', 1.3)
      + `<path d="M8 21Q12 8 25 8Q38 8 42 21Q34 18 25 18Q16 18 8 21Z" fill="#ffc46a"/>` + ln('M25 9V18M16 11L19 19M34 11L31 19', '#fff3c4', 1.1)
      + arc('M10 12Q14 7 20 6', 1.4, .8) + cara(25, 26, .55) },
  };
  const NOMBRE = { harina: 'Harina', sandia: 'Sandía', pina: 'Piña', mochila: 'Mochila', pluma: 'Pluma', saco: 'Azúcar', naranja: 'Naranja', mitad: 'Media naranja', gajo: 'Un gajo' };
  const one = (k, cls = 'mopt') => svg(O[k].w + 6, O[k].h + 6, `<g transform="translate(3 3)">${O[k].d()}</g>`, 'mob ' + cls);
  /* una cosa sobre el platillo, a un ancho dado */
  const enPlato = (k, w = 70) => (x, y) => { const s = w / O[k].w; return `<g transform="translate(${x - w / 2} ${y - O[k].h * s + 4}) scale(${s})">${O[k].d()}</g>`; };
  /* una cosa de la app (capítulo 5 o cm y m) sobre el platillo */
  const itemPlato = (k, s = 2.2) => (x, y) => `<g transform="translate(${x} ${y - 11 * s}) scale(${s})">${ITEM[k]()}</g>`;

  /* ---------- las dos manos (libro p256): una cosa en cada mano; la mano con lo más pesado baja ----------
     Cada mano es UNA silueta (palma ahuecada con el pulgar y la muñeca), en el color de piel de la niña o el niño. */
  function mano(x, y, flip = false, ropa = 'azul') {
    const d = 'M-10 66L-10 36Q-23 31 -25 18Q-35 12 -33 1Q-31 -6 -25 -1Q-21 4 -19 8Q-19 -2 -13 -2Q-8 -2 -8 4Q-8 -4 -2 -4Q4 -4 4 4Q4 -4 10 -4Q16 -4 15 4Q16 -2 21 -1Q26 0 25 12Q25 30 10 36L10 66Z';
    const z = [[PX.piel[2], 'M-12 32Q0 37 12 32V40Q0 43 -12 40Z', 'opacity=".4"']];
    return `<g transform="translate(${x} ${y}) scale(${flip ? -1 : 1} 1)">${uni('mano' + (flip ? 'd' : 'i'), d, 'piel', z, 1.4, PX.piel[3])}`
      + ln('M-8 4Q-8 9 -6 11M4 4Q4 9 5 11M15 4Q15 8 14 10', PX.piel[3], .9, 'opacity=".55"') + ln('M-25 18Q-22 14 -19 8', PX.piel[3], .9, 'opacity=".55"')
      + arc('M-30 2Q-30 -2 -27 -2', 1.4, .8) + arc('M-12 -1Q-10 -2.5 -8.5 -1', 1.1, .8)
      + gel(R(-16, 50, 32, 18, 6), ropa, 1.3) + arc('M-12 54H2', 1.4, .7) + '</g>';
  }
  function manos(kL, kR, pesada /* 'L' | 'R' */, wL = 64, wR = 64) {
    const W = 300, H = 232, dy = 28, yL = pesada === 'L' ? 124 + dy : 124, yR = pesada === 'R' ? 124 + dy : 124;
    /* la cosa va detrás de los dedos: su base queda a la altura de la palma */
    const cosa = (k, x, y, w) => { const s = w / O[k].w; return `<g transform="translate(${x - w / 2} ${y - O[k].h * s + 12}) scale(${s})">${O[k].d()}</g>`; };
    const flecha = x => `<path d="M${x} 140v40m-9 -10l9 11l9 -11" fill="none" stroke="#ff4d64" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>`;
    return svg(W, H, cosa(kL, 80, yL, wL) + mano(80, yL) + cosa(kR, 220, yR, wR) + mano(220, yR, true) + flecha(pesada === 'L' ? 18 : 282), 'manos', 0, 0);
  }
  return { pesa, pila, balanza, O, NOMBRE, one, enPlato, itemPlato, manos, svg, T, setPesa: v => PESA = v, setCara: v => CARA = v };
};

(async () => {
  const b = await chromium.launch(), shots = [];
  const base = async (w, h) => {
    const p = await b.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 2 });
    await p.goto('http://127.0.0.1:8766/');
    await p.evaluate(() => { localStorage.clear(); for (const [k, v] of [['poli-recorrido-visto', '99'], ['poli-recorrido-ajustes-visto', '99'], ['poli-novedades-visto', '9.9.9']]) localStorage.setItem(k, v); });
    await p.reload(); await p.waitForTimeout(300);
    await p.evaluate(() => { addProfile('Ana', 'a'); save.voice = false; persist(); }); await p.reload(); await p.waitForTimeout(400);
    await p.evaluate(src => { window.PS = eval(`(${src})`)(); }, PESO.toString());
    return p;
  };

  /* ---------- 1. lámina de los dibujos nuevos ---------- */
  {
    const p = await base(1400, 1000);
    await p.evaluate(() => {
      const card = (t, s, w = 200) => `<div class="c" style="width:${w}px"><div class="d">${s}</div><b>${t}</b></div>`;
      const row = (t, items) => `<h2>${t}</h2><div class="r">${items.join('')}</div>`;
      PS.setCara(true);
      const cosas = Object.keys(PS.O).map(k => card(PS.NOMBRE[k], PS.one(k, ''), 130));
      PS.setCara(false);
      const sin = Object.keys(PS.O).map(k => card(PS.NOMBRE[k], PS.one(k, ''), 130));
      PS.setCara(true);
      const pesaA = PS.svg(140, 90, PS.pila(70, 84, 3, 'A')), pesaB = PS.svg(140, 90, PS.pila(70, 84, 3, 'B'));
      PS.setPesa('A');
      const bal = PS.balanza(PS.enPlato('saco', 62), (x, y) => PS.pila(x, y, 4), 0);
      const balF = PS.balanza((x, y) => PS.pila(x, y, 1), PS.enPlato('harina', 46), 0);
      const balI = PS.balanza(PS.enPlato('pluma', 70), PS.enPlato('mochila', 58), 12);
      const man = PS.manos('sandia', 'pluma', 'L', 96, 70);
      document.body.innerHTML = `<style>body{margin:0;background:#fff;font-family:'Baloo 2',Arial,sans-serif;color:#2b2d6e;padding:18px 24px}h1{margin:0 0 4px;font-size:30px}
        h2{font-size:20px;margin:14px 0 6px}.r{display:flex;gap:14px;flex-wrap:wrap;align-items:flex-end}.c{display:flex;flex-direction:column;align-items:center;gap:4px;background:#f3f5ff;border-radius:16px;padding:10px}
        .c .d{width:100%;display:flex;justify-content:center;align-items:flex-end;height:120px}.c svg{max-width:100%;max-height:120px;width:auto;height:auto}.big .d{height:190px}.big svg{max-height:190px}
        .c b{font-size:15px;text-align:center}p{margin:2px 0;font-size:15px}</style>
        <h1>Isla 7 «El peso» · dibujos nuevos (boceto)</h1><p>Estilo Gel, como el resto del capítulo 6. Las cosas, con cara y sin cara, para decidir con el inventario de caras.</p>`
        + row('La balanza y la pesa de 1 kg', [`<div class="c big" style="width:300px"><div class="d">${bal}</div><b>Equilibrada: el azúcar pesa 4 kg</b></div>`,
          `<div class="c big" style="width:300px"><div class="d">${balF}</div><b>La harina pesa 1 kg</b></div>`,
          `<div class="c big" style="width:300px"><div class="d">${balI}</div><b>Inclinada: baja lo más pesado</b></div>`,
          card('Pesa A (recomendada)', pesaA, 170), card('Pesa B (bloque)', pesaB, 170)])
        + row('Comparar con las manos (libro p256)', [`<div class="c big" style="width:330px"><div class="d">${man}</div><b>La mano con lo más pesado baja</b></div>`])
        + row('Cosas para pesar · con cara', cosas) + row('Cosas para pesar · sin cara', sin);
    });
    await p.waitForTimeout(300);
    const f = path.join(OUT, 'lamina-peso.png'); await p.screenshot({ path: f, fullPage: true }); shots.push(f); await p.close();
  }

  /* ---------- 2. pantallas de prueba dentro de la app ---------- */
  const screens = [
    ['1-leccion-kg', 'Aprende: el kilogramo', `S => ({ lesson: true, html: '<div class="col">' + S.balanza((x, y) => S.pila(x, y, 1), S.enPlato('harina', 46), 0) + '<div class="bigeq">1 kg</div><span class="sub">La harina pesa 1 kilogramo: 1 kg</span></div>', say: 'La balanza está derecha: los dos lados pesan lo mismo. Este paquete de harina pesa un kilogramo. Se escribe 1 kg.' })`],
    ['2-manos', '¿Cuál pesa más?', `S => ({ prompt: '¿Cuál pesa más?', shape: '<div class="nshape">' + S.manos('sandia', 'pluma', 'L', 96, 70) + '</div>', cls: 'txt mpic solo',
      opts: [['sandia', true], ['pluma', false]].map(([k, ok]) => ({ html: S.one(k) + '<span>' + S.NOMBRE[k] + '</span>', ok })) })`],
    ['3-balanza-inclinada', '¿Cuál pesa más?', `S => ({ prompt: '¿Cuál pesa más?', shape: '<div class="nshape">' + S.balanza(S.enPlato('pluma', 70), S.enPlato('mochila', 58), 12) + '</div>', cls: 'txt mpic solo',
      opts: [['pluma', false], ['mochila', true]].map(([k, ok]) => ({ html: S.one(k) + '<span>' + S.NOMBRE[k] + '</span>', ok })) })`],
    ['4-mas-pesado', '¿Cuál es el más pesado?', `S => ({ prompt: '¿Cuál es el más pesado?', cls: 'txt mpic solo',
      opts: [['mitad', false], ['naranja', true], ['gajo', false]].map(([k, ok]) => ({ html: S.one(k) + '<span>' + S.NOMBRE[k] + '</span>', ok })) })`],
    ['5-mas-menos-kg', '¿Más o menos de 1 kg?', `S => ({ prompt: '¿La sandía pesa más o menos de 1 kg?', shape: '<div class="nshape mcomp">' + S.one('sandia', '') + S.one('harina', '') + '</div>', cls: 'txt',
      opts: [['Más de 1 kg', true], ['Menos de 1 kg', false]].map(([html, ok]) => ({ html, ok })) })`],
    ['6-estima', '¿Cuánto pesa?', `S => ({ prompt: '¿Cuánto pesa la mochila, más o menos?', shape: '<div class="nshape">' + S.one('mochila', '') + '</div>', cls: 'txt',
      opts: [['3 kg', true], ['30 kg', false]].map(([html, ok]) => ({ html, ok })) })`],
    ['7-cuenta-pesas', '¿Cuánto pesa?', `S => ({ prompt: '¿Cuánto pesa el azúcar?', shape: '<div class="nshape">' + S.balanza(S.enPlato('saco', 62), (x, y) => S.pila(x, y, 4), 0) + '</div>',
      opts: [3, 4, 5].map(v => ({ html: v + ' kg', ok: v === 4 })) })`],
  ];
  for (const [w, h, dn] of [[820, 1180, 'tabV'], [390, 844, 'celV'], [844, 390, 'celH']]) {
    const p = await base(w, h);
    await p.addStyleTag({ content: '*{animation:none!important;transition:none!important}#app.stage .stepbody svg.bal,#app.stage .stepbody svg.manos{--k:1.6}.bigeq{font-size:clamp(28px,min(8cqw,6cqh),56px);font-weight:800;color:var(--ink);background:#fff;border-radius:22px;padding:2px 22px;box-shadow:0 6px 0 #c7c9f0}' });
    for (const [id, title, fn] of screens) {
      await p.evaluate(([fn, title]) => {
        const S = eval(fn)(PS);
        cur = { name: 'game', id: 'mcm', k: 'g1' }; save.ch = 6;
        document.querySelector('#app').classList.add('stage'); document.querySelector('#title').textContent = title;
        const el = frame(`${S.lesson ? '<div class="dots"><i class="on"></i><i></i><i></i><i></i></div>' : '<div class="progress"><i class="now"></i><i></i><i></i><i></i><i></i></div>'}<div class="stepbody"></div>`);
        const body = el.querySelector('.stepbody');
        if (S.lesson) { body.innerHTML = S.html; poli.say(S.say, false); setAction('Siguiente ➜', () => {}, true); }
        else { choice(body, { ...S, onRight() { } }); poli.say(S.prompt, false); setAction(null); }
        document.querySelector('#app').classList.remove('is-home'); document.querySelector('#barSlot').innerHTML = ''; document.querySelector('#btnBack').hidden = false;
      }, [fn, title]);
      await p.waitForTimeout(250);
      const f = path.join(OUT, `${dn}-${id}.png`); await p.screenshot({ path: f }); shots.push(f);
    }
    await p.close();
  }
  await b.close(); console.log(shots.join('\n'));
})();
