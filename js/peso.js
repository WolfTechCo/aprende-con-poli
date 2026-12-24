'use strict';
/* =========================================================
   Capítulo 6 · isla 7 «El peso» (temario de la prueba: «Medición: … peso»).
   Referencia de método: libro de Astoreca 2° básico, capítulo 6 (p256-263), con ejercicios, textos y dibujos propios:
   - comparar con las manos (la mano con lo más pesado baja) y con la balanza (el lado más pesado baja);
   - el más pesado y el más liviano entre tres (también la naranja entera, la mitad y un gajo: lo mismo partido pesa menos);
   - el kilogramo: un paquete de harina pesa 1 kg; ¿pesa más o menos que 1 kg?;
   - estimar: dos opciones que difieren 10 veces («30 kg sería demasiado»);
   - calcular pesos: la balanza equilibrada con pesas de 1 kg (contar las pesas = el peso).
   Se enchufa al motor de los capítulos 3 a 6 (islas tipo 'num', NQ, NUMLESSON, NUMGAME, quizGame, runSteps) y se agrega al
   final del capítulo 6, como «Crea patrones» en el capítulo 4. Quien ya jugaba la ve con «¡Nuevo!» y no pierde nada.
   Siempre UNA sola respuesta correcta: solo se comparan cosas de pesos muy distintos (clases de peso).
   Boceto aprobado por la dueña (01-12-2026): docs/pruebas-pantallas/boceto-peso.js (pesa A con asa, cosas con cara,
   manos y balanza).
   ========================================================= */

/* ---------- dibujos propios: estilo Gel 3D ---------- */
const PE = (() => {
  const { PAL, DEFS, P, C, R, gel, arc, dot, piso, face, ITEM } = MG.KIT, { PX, XDEFS, gl, ln, uni, sombra } = MO;
  const FONT = `font-family="'Baloo 2',Arial,sans-serif" font-weight="800"`;
  const T = (x, y, s, t, c = '#2b2d6e') => `<text x="${x}" y="${y}" text-anchor="middle" ${FONT} font-size="${s}" fill="${c}">${t}</text>`;
  const svg = (w, h, inner, cls = '', x0 = 0, y0 = 0) => `<svg viewBox="${x0} ${y0} ${w} ${h}" class="grp mg ${cls}" style="--vw:${Math.round(w)};--vh:${Math.round(h)}">${DEFS}${XDEFS}${inner}</svg>`;
  const cara = (x, y, s) => `<g transform="translate(${x} ${y})">${face(0, s)}</g>`;

  /* la pesa de 1 kg (elegida: A, con asa y plateada). Sin cara: es para contar. Base en (x, y); ocupa 32 × 31 */
  const pesa = (x, y, i = 0) => `<g class="pesa" data-i="${i}">`
    + `<path d="M${x - 5} ${y - 22}Q${x - 6} ${y - 30} ${x} ${y - 30}Q${x + 6} ${y - 30} ${x + 5} ${y - 22}" fill="none" stroke="${PX.plata[3]}" stroke-width="3.4"/>`
    + `<path d="M${x - 5} ${y - 22}Q${x - 6} ${y - 30} ${x} ${y - 30}Q${x + 6} ${y - 30} ${x + 5} ${y - 22}" fill="none" stroke="#fff" stroke-width="1.2" opacity=".7"/>`
    + gl(P(`M${x - 10} ${y - 22}H${x + 10}Q${x + 13} ${y - 22} ${x + 14} ${y - 18}L${x + 16} ${y - 4}Q${x + 16} ${y} ${x + 12} ${y}H${x - 12}Q${x - 16} ${y} ${x - 16} ${y - 4}L${x - 14} ${y - 18}Q${x - 13} ${y - 22} ${x - 10} ${y - 22}Z`), 'plata', 1.3)
    + arc(`M${x - 11} ${y - 18}Q${x - 6} ${y - 20} ${x - 1} ${y - 20}`, 1.5, .9) + T(x, y - 4.5, 12.5, '1 kg', '#2b2d6e') + '</g>'; // texto oscuro y grande: se lee en la balanza (dueña, 01-12)
  /* pila de n pesas (de 1 a 7): filas de 3 como máximo, la de abajo más larga; con 4, dos y dos */
  const pila = (cx, y, n) => { const rows = n <= 3 ? [n] : n === 4 ? [2, 2] : n <= 6 ? [3, n - 3] : [3, 3, n - 6]; let i = 0;
    return rows.map((k, r) => Array.from({ length: k }, (_, j) => pesa(cx + (j - (k - 1) / 2) * 30, y - r * 27, i++)).join('')).join(''); };

  /* la balanza de dos platillos. tilt > 0 baja el lado derecho. left / right: (x, y) => SVG, con la base en y */
  function balanza(left, right, tilt = 0, { col = 'lila', W = 324, H = 210 } = {}) { // W: los platillos (brazo 104 + medio platillo 52) caben a cada lado
    const cx = W / 2, py = 70, arm = 104, a = Math.max(-14, Math.min(14, tilt)) * Math.PI / 180;
    const ends = [-1, 1].map(s => [cx + s * arm * Math.cos(a), py + s * arm * Math.sin(a)]);
    let g = `<g transform="translate(${cx} ${H - 6})">${piso(0, 80)}</g>`
      + gel(P(`M${cx - 40} ${H - 8}Q${cx - 40} ${H - 24} ${cx - 18} ${H - 24}H${cx + 18}Q${cx + 40} ${H - 24} ${cx + 40} ${H - 8}Z`), col, 1.4)
      + gel(R(cx - 7, py, 14, H - 24 - py, 6), col, 1.2);
    g += `<g transform="rotate(${(a * 180 / Math.PI).toFixed(1)} ${cx} ${py})">` + gel(R(cx - arm - 7, py - 6, 2 * arm + 14, 12, 6), col, 1.2) + arc(`M${cx - arm} ${py - 3}H${cx - 24}`, 1.6, .7) + '</g>'
      + gel(C(cx, py, 12), 'amarillo', 1.2) + gel(C(cx, py, 4.4), 'naranja', 1) + arc(`M${cx - 7.5} ${py - 3}Q${cx - 6} ${py - 7} ${cx - 2} ${py - 8}`, 1.8, .8); // sin cara (dueña, 23-12: ahí no aporta, las cosas que se pesan ya tienen)
    ends.forEach(([x, y], i) => {
      const by = y + 58;
      g += `<path d="M${x} ${y}L${x - 46} ${by - 2}M${x} ${y}L${x + 46} ${by - 2}" stroke="#8a8fb8" stroke-width="1.8"/>` + gel(C(x, y, 4), 'oscuro', .8)
        + gel(P(`M${x - 52} ${by - 3}Q${x} ${by + 17} ${x + 52} ${by - 3}Z`), 'azul', 1.3) + arc(`M${x - 42} ${by}Q${x - 24} ${by + 6} ${x - 8} ${by + 6}`, 1.4, .6)
        + `<g class="plato" data-l="${i ? 'd' : 'i'}">${(i ? right : left)(x, by - 1)}</g>`;
    });
    return svg(W, H, g, 'bal');
  }

  /* ---------- cosas nuevas (cada una en su caja w × h, con el suelo abajo) ---------- */
  const O = {
    harina: { w: 64, h: 86, d: () => sombra(32, 84, 28)
      + gl(P('M8 22L12 10H52L56 22V78Q56 83 51 83H13Q8 83 8 78Z'), 'blanco', 1.4)
      + gl(P('M12 10L16 2H48L52 10Z'), 'blanco', 1.2) + ln('M20 2L22 10M32 2V10M44 2L42 10', '#b9bfd6', 1)
      + `<path d="M9 38H55V68H9Z" fill="url(#kg-rojo)"/>` + ln('M9 38H55M9 68H55', PAL.rojo[3], 1)
      + T(32, 47.5, 9, 'HARINA', '#fff') + T(32, 65, 17, '1 kg', '#fff') + arc('M13 26V36', 2, .8) + arc('M14 72V77', 1.6, .6) + cara(32, 27.5, 1.45) },
    sandia: { w: 96, h: 70, d: () => { const d = 'M48 6C76 6 94 22 94 40C94 58 74 68 48 68C22 68 2 58 2 40C2 22 20 6 48 6Z';
      const st = [14, 30, 48, 66, 82].map(x => [PAL.verde[3], `M${x - 4} 0Q${x - 10} 38 ${x - 4} 70H${x + 4}Q${x - 2} 38 ${x + 4} 0Z`, 'opacity=".55"']);
      return sombra(48, 68, 44) + uni('sandia', d, 'verde', st, 1.5, PAL.verde[3]) + arc('M16 24Q24 12 40 10', 2.6, .8) + dot(12, 32, 1.2) + cara(48, 40, 1.5); } },
    pina: { w: 60, h: 96, d: () => { const body = 'M30 34C46 34 54 48 54 64C54 82 44 94 30 94C16 94 6 82 6 64C6 48 14 34 30 34Z';
      const hojas = ['M30 38Q18 22 12 8Q24 16 30 30', 'M30 38Q42 22 48 8Q36 16 30 30', 'M30 38Q24 18 30 0Q36 18 30 38', 'M30 38Q20 26 20 12Q28 22 30 34', 'M30 38Q40 26 40 12Q32 22 30 34'];
      const cross = [];
      for (let i = -4; i <= 6; i++) cross.push([PAL.naranja[3], `M${i * 9} 30L${i * 9 + 60} 100`, 'stroke="#a84f05" stroke-width="1" opacity=".5" fill="none"'], [PAL.naranja[3], `M${i * 9 + 60} 30L${i * 9} 100`, 'stroke="#a84f05" stroke-width="1" opacity=".5" fill="none"']);
      return sombra(30, 94, 24) + hojas.map(h => gel(P(h), 'hoja', 1.1)).join('') + uni('pina', body, 'amarillo', cross, 1.4, PAL.naranja[3])
        + arc('M14 50Q18 42 26 40', 2, .8) + cara(30, 66, 1.25); } },
    mochila: { w: 72, h: 86, d: () => sombra(36, 84, 30)
      + `<path d="M24 16Q24 4 36 4Q48 4 48 16" fill="none" stroke="${PAL.azul[3]}" stroke-width="5"/><path d="M24 16Q24 4 36 4Q48 4 48 16" fill="none" stroke="${PAL.azul[1]}" stroke-width="2.6"/>`
      + gl(P('M10 30Q10 14 26 14H46Q62 14 62 30V76Q62 82 56 82H16Q10 82 10 76Z'), 'azul', 1.5)
      + gl(P('M18 52Q18 48 22 48H50Q54 48 54 52V72Q54 76 50 76H22Q18 76 18 72Z'), 'menta', 1.2) + ln('M18 56H54', PAL.menta[3], 1.2)
      + gl(R(33, 53, 6, 7, 2), 'amarillo', .8) + arc('M16 30Q18 20 28 18', 2.2, .8) + cara(36, 33, 1.95) },
    /* pluma con su cañón, barbas a los dos lados y cortes en el borde (antes parecía una vaina; 24-12) */
    pluma: { w: 90, h: 54, d: () => { const d = 'M20 42Q20 30 32 22L35 25L38 18Q56 5 87 4Q86 20 72 31L67 29L66 35Q56 42 44 44L42 40L38 45Q28 46 20 42Z';
      const barbas = [[30, 37, 29, 27], [40, 32, 41, 18], [51, 25.5, 55, 11], [62, 18.5, 69, 7], [36, 34, 44, 42], [47, 28, 58, 38], [58, 21, 70, 29], [69, 14, 80, 20]];
      return sombra(48, 51, 32) + uni('pluma', d, 'rosa', [], 1.3, PAL.rosa[3]) + barbas.map(([a, b, c, e]) => ln(`M${a} ${b}L${c} ${e}`, '#fff', 1.2, 'opacity=".6"')).join('')
        + ln('M4 50Q20 44 40 32Q62 19 84 6', PAL.rosa[3], 1.6) + cara(44, 31, 1.15); } },
    saco: { w: 70, h: 84, d: () => sombra(35, 82, 30)
      + gl(P('M14 28Q8 50 10 70Q11 81 22 81H48Q59 81 60 70Q62 50 56 28Q50 22 35 22Q20 22 14 28Z'), 'crema', 1.4)
      + gl(P('M20 26Q22 14 18 6Q30 10 35 8Q40 10 52 6Q48 14 50 26Q35 30 20 26Z'), 'crema', 1.2)
      + `<path d="M20 25Q35 30 50 25" fill="none" stroke="${PAL.rojo[2]}" stroke-width="2.4"/>`
      + gl(R(14, 48, 42, 20, 5), 'blanco', 1) + T(35, 62.5, 12, 'azúcar', PAL.azul[3]) + arc('M16 40Q16 32 22 30', 2, .7) + cara(35, 40, 1.05) },
    naranja: { w: 60, h: 68, d: () => `<g transform="translate(30 39) scale(2.4)">${ITEM.naranja()}</g>` },
    mitad: { w: 64, h: 56, d: () => sombra(32, 54, 26) + gel(P('M3 20A29 33 0 0 0 61 20Z'), 'naranja', 1.3)
      + arc('M9 28Q12 40 22 46', 2, .7) + [[44, 40], [50, 30], [38, 48]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r=".7" fill="#ffd2a0" opacity=".8"/>`).join('')
      + `<ellipse cx="32" cy="20" rx="29" ry="11" fill="#fff3c4" stroke="${PAL.naranja[3]}" stroke-width="1.3"/><ellipse cx="32" cy="20" rx="25" ry="8.6" fill="#ffb54a"/>`
      + Array.from({ length: 8 }, (_, i) => { const t = i * Math.PI / 4; return ln(`M32 20L${(32 + 24 * Math.cos(t)).toFixed(1)} ${(20 + 8.3 * Math.sin(t)).toFixed(1)}`, '#fff3c4', 1.3); }).join('')
      + `<ellipse cx="32" cy="20" rx="2.6" ry="1.4" fill="#fff3c4"/>` + cara(32, 37, .75) },
    gajo: { w: 50, h: 30, d: () => sombra(25, 28, 20) + gel(P('M3 24Q6 4 25 4Q44 4 47 24Q36 20 25 20Q14 20 3 24Z'), 'naranja', 1.3)
      + `<path d="M8 21Q12 8 25 8Q38 8 42 21Q34 18 25 18Q16 18 8 21Z" fill="#ffc46a"/>` + ln('M25 9V18M16 11L19 19M34 11L31 19', '#fff3c4', 1.1)
      + arc('M10 12Q14 7 20 6', 1.4, .8) + cara(25, 26, .55) },
  };

  /* ---------- todas las cosas que se pesan: dibujo nuevo (n), del capítulo 5 (i) o de cm y m (m) ----------
     c: clase de peso (1 muy liviano, 2 liviano, 3 de unos kilos, 4 pesado, 5 muy pesado); solo se comparan clases distintas.
     z: tamaño para verlas a escala entre ellas (0 a 1). Las de clase 1 a 3 se pueden tomar con la mano o poner en la balanza */
  const COSA = {
    pluma: ['n', 'una pluma', 'pluma', 1, .62], clip: ['m', 'un clip', 'clip', 1, .32], goma: ['m', 'una goma', 'goma', 1, .4], lapiz: ['m', 'un lápiz', 'lápiz', 1, .62],
    cereza: ['i', 'una cereza', 'cereza', 1, .32], fruti: ['i', 'una frutilla', 'frutilla', 1, .34], caramelo: ['i', 'un dulce', 'dulce', 1, .32],
    manzana: ['i', 'una manzana', 'manzana', 2, .44], naranja: ['n', 'una naranja', 'naranja', 2, .46], platano: ['m', 'un plátano', 'plátano', 2, .56],
    cuaderno: ['m', 'un cuaderno', 'cuaderno', 2, .6], zapato: ['m', 'un zapato', 'zapato', 2, .56], pelota: ['i', 'una pelota', 'pelota', 2, .5],
    osito: ['i', 'un osito de peluche', 'osito', 2, .5], cupcake: ['i', 'un cupcake', 'cupcake', 2, .4],
    pina: ['n', 'una piña', 'piña', 3, .74], sandia: ['n', 'una sandía', 'sandía', 3, .86], mochila: ['n', 'una mochila', 'mochila', 3, .76], saco: ['n', 'un saco de azúcar', 'saco de azúcar', 3, .76],
    harina: ['n', 'un paquete de harina', 'harina', 2.5, .6], // 2,5: pesa justo 1 kg, no entra en las comparaciones ni en «más o menos de 1 kg»
    nino: ['m', '', '', 4, 1], cama: ['m', 'una cama', 'cama', 4, 1], puerta: ['m', 'una puerta', 'puerta', 4, 1],
    arbol: ['m', 'un árbol', 'árbol', 5, 1], bus: ['m', 'un bus', 'bus', 5, 1],
  };
  const art = k => k === 'nino' ? gx('una niña', 'un niño') : COSA[k][1], nom = k => k === 'nino' ? gx('niña', 'niño') : COSA[k][2];
  /* el color de las cosas del capítulo 5 (pelota, dulce) se sortea UNA vez por pregunta (nuevo()): así la pelota de la balanza
     y la de la tarjeta son del mismo color (dueña, 01-12) */
  let VI = 0; const nuevo = () => { VI = rnd(0, 7); };
  /* el dibujo de una cosa: { w, h, d } */
  const dib = k => { const t = COSA[k] ? COSA[k][0] : 'n'; // la mitad y el gajo solo están en O
    if (t === 'n') return O[k];
    if (t === 'm') return MO.O[k];
    return { w: 30, h: 30, d: () => `<g transform="translate(15 15)">${ITEM[k](VI)}</g>` }; };
  const one = (k, cls = 'mopt') => { const o = dib(k); return svg(o.w + 6, o.h + 6, `<g transform="translate(3 3)">${o.d()}</g>`, 'mob ' + cls); };
  /* a escala: todas en una caja de 100 × 100, del tamaño z. Se compara por SUPERFICIE (no por el lado más largo): así el bus,
     largo y bajito, no queda más chico que la mochila, que es alta (dueña, 01-12). Lo que no cabe se achica a la caja */
  const escala = (k, cls = 'mopt', set = false) => { const o = dib(k), z = set ? { naranja: .9, mitad: .82, gajo: .5 }[k] : .3 + .7 * COSA[k][4];
    const s = Math.min(94 / o.w, 94 / o.h, 66 * z / Math.sqrt(o.w * o.h));
    return svg(100, 100, `<g transform="translate(${50 - o.w * s / 2} ${97 - o.h * s}) scale(${s.toFixed(3)})">${o.d()}</g>`, 'mob ' + cls); };
  /* tamaño de una cosa en la balanza o en la mano: cabe en una caja de ancho W y de alto según su tamaño (z). Antes se medía solo
     por el ancho y lo alto (la harina, la piña) quedaba chico al lado de las pesas (dueña, 01-12) */
  const escalaCaja = (k, W = 96) => { const o = dib(k), z = COSA[k] ? COSA[k][4] : .6; return Math.min(W / o.w, (30 + 52 * z) / o.h); };
  /* una cosa sobre el platillo (base en y) */
  const enPlato = k => (x, y) => { const o = dib(k), s = escalaCaja(k); return `<g transform="translate(${x - o.w * s / 2} ${y - o.h * s + 3}) scale(${s.toFixed(3)})">${o.d()}</g>`; };
  /* n paquetes de harina juntos en un platillo (para estimar: la mochila pesa como 3 paquetes) */
  const harinas = n => (x, y) => { const o = O.harina, s = 46 / o.h, w = o.w * s; return Array.from({ length: n }, (_, i) => `<g transform="translate(${x - n * w / 2 + i * w} ${y - o.h * s + 3}) scale(${s.toFixed(3)})">${o.d()}</g>`).join(''); };

  /* ---------- las dos manos: una cosa en cada mano; la mano con lo más pesado baja ----------
     Vistas DE LADO (dueña, 01-12): la palma estirada hacia arriba, los dedos juntos hacia el centro, el pulgar arriba cerca de la
     muñeca y el puño de la manga afuera; la cosa va apoyada encima de la palma. Una sola silueta. y = arriba de la palma */
  function mano(x, y, flip = false) {
    const d = 'M-50 26L-50 4Q-44 1 -38 0Q-37 -9 -30 -9Q-22 -9 -24 -1L22 -1Q34 -2 40 -6Q46 -9 47 -3Q47 4 40 7Q24 11 8 13Q-14 16 -26 20Q-38 24 -50 26Z';
    return `<g transform="translate(${x} ${y}) scale(${flip ? -1 : 1} 1)">${uni('mano', d, 'piel', [[PX.piel[2], 'M-50 17Q-30 13 -10 13Q10 12 40 5V14H-50Z', 'opacity=".35"']], 1.4, PX.piel[3])}`
      + ln('M-31 -3Q-29 0 -26 0', PX.piel[3], .9, 'opacity=".6"') + ln('M10 4Q26 4 40 2', PX.piel[3], .8, 'opacity=".45"') + arc('M-18 1H18', 1.4, .7)
      + gel(R(-68, -4, 22, 34, 7), 'azul', 1.3) + arc('M-64 2V14', 1.4, .7) + '</g>';
  }
  /* izq y der: las cosas; baja: 'i' o 'd' (la mano con lo más pesado) */
  function manos(izq, der, baja) {
    const yI = baja === 'i' ? 150 : 122, yD = baja === 'd' ? 150 : 122;
    const cosa = (k, x, y) => { const o = dib(k), s = escalaCaja(k, 74); return `<g transform="translate(${x - o.w * s / 2} ${y - o.h * s + 2}) scale(${s.toFixed(3)})">${o.d()}</g>`; };
    const flecha = x => `<path d="M${x} 94v38m-9 -10l9 11l9 -11" fill="none" stroke="#ff4d64" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>`;
    return svg(300, 210, mano(84, yI) + cosa(izq, 94, yI) + mano(216, yD, true) + cosa(der, 206, yD) + flecha(baja === 'i' ? 27 : 273), 'manos', 0, 0);
  }
  /* la balanza con una cosa en cada platillo: baja la más pesada */
  const compara = (izq, der, baja) => balanza(enPlato(izq), enPlato(der), baja === 'd' ? 12 : -12);
  /* la balanza equilibrada: una cosa y n pesas de 1 kg (lado: dónde va la cosa) */
  const equilibrada = (k, n, lado = 'i') => lado === 'i' ? balanza(enPlato(k), (x, y) => pila(x, y, n)) : balanza((x, y) => pila(x, y, n), enPlato(k));

  return { pesa, pila, balanza, O, COSA, art, nom, dib, one, escala, enPlato, harinas, manos, compara, equilibrada, svg, nuevo };
})();

/* ---------- preguntas ---------- */
const PCLASE = c => Object.keys(PE.COSA).filter(k => PE.COSA[k][3] === c);
const amano = () => Object.keys(PE.COSA).filter(k => PE.COSA[k][3] <= 3); // se pueden tomar o poner en la balanza
const elDe = k => PE.art(k).replace(/^una /, 'la ').replace(/^un /, 'el ');
const liv = k => /^una /.test(PE.art(k)) ? 'liviana' : 'liviano';
const pesOpt = (k, ok, say, hint, f = PE.one) => ({ html: `${f(k)}<span>${cap(PE.nom(k))}</span>`, ok, say, hint });

/* mira: ¿cuál pesa más (o menos)? Con las manos o con la balanza inclinada (libro p256 y la balanza) */
function pesoMiraQ(vis = Math.random() < .5 ? 'manos' : 'balanza', mas = Math.random() < .7) {
  PE.nuevo();
  const cs = pick([1, 2, 3], 2).sort((a, b) => a - b), lig = pick(PCLASE(cs[0]), 1)[0], hev = pick(PCLASE(cs[1]).filter(k => amano().includes(k)), 1)[0];
  const ladoH = Math.random() < .5 ? 'i' : 'd', [izq, der] = ladoH === 'i' ? [hev, lig] : [lig, hev];
  const right = mas ? hev : lig;
  const pic = vis === 'manos' ? PE.manos(izq, der, ladoH) : PE.compara(izq, der, ladoH);
  const why = vis === 'manos' ? (mas ? 'su mano baja' : 'su mano queda arriba') : (mas ? 'su lado de la balanza baja' : 'su lado de la balanza sube');
  const say = mas ? `¡Sí! ${cap(PE.art(hev))} pesa más: ${why}.` : `¡Sí! ${cap(PE.art(lig))} es más ${liv(lig)}: ${why}.`;
  const hint = vis === 'manos' ? 'La mano que baja tiene lo más pesado.' : 'El lado de la balanza que baja tiene lo más pesado.';
  return { prompt: `¿Cuál pesa ${mas ? 'más' : 'menos'}?`, voice: vis === 'manos' ? `Mira las manos. ¿Cuál pesa ${mas ? 'más' : 'menos'}?` : `Mira la balanza. ¿Cuál pesa ${mas ? 'más' : 'menos'}?`,
    cls: 'txt mpic', shape: shp(pic), opts: [izq, der].map(k => pesOpt(k, k === right, say, hint)) };
}
/* fila: el más pesado y el más liviano entre tres (libro p257), a escala; a veces la naranja entera, la mitad y un gajo */
function pesoFilaQ() {
  PE.nuevo();
  const mas = Math.random() < .5;
  if (Math.random() < .25) {
    const ks = shuffle(['naranja', 'mitad', 'gajo']), right = mas ? 'naranja' : 'gajo';
    const say = mas ? '¡Sí! La naranja entera pesa más que sus partes.' : '¡Sí! Un gajo es lo más liviano: lo mismo partido pesa menos.';
    return { prompt: `¿Cuál pesa ${mas ? 'más' : 'menos'}?`, voice: `La naranja entera, la mitad y un gajo. ¿Cuál pesa ${mas ? 'más' : 'menos'}?`, cls: 'txt mpic',
      opts: ks.map(k => ({ html: `${PE.escala(k, 'mopt', true)}<span>${{ naranja: 'Naranja', mitad: 'Media naranja', gajo: 'Un gajo' }[k]}</span>`, ok: k === right, say, hint: 'Si partes la naranja, cada parte pesa menos que la naranja entera.' })) };
  }
  const cs = pick([1, 2, 3, 4, 5], 3).sort((a, b) => a - b), ks = cs.map(c => pick(PCLASE(c), 1)[0]), right = mas ? ks[2] : ks[0];
  const say = mas ? `¡Sí! ${cap(PE.art(right))} es lo más pesado de los tres.` : `¡Sí! ${cap(PE.art(right))} es lo más liviano de los tres.`;
  return { prompt: `¿Cuál es el más ${mas ? 'pesado' : 'liviano'}?`, cls: 'txt mpic',
    opts: shuffle(ks).map(k => pesOpt(k, k === right, say, mas ? 'Piensa: ¿cuál te costaría más levantar?' : 'Piensa: ¿cuál levantarías con un dedo?', PE.escala)) };
}
/* kilo: ¿pesa más o menos que 1 kg? Junto al paquete de harina de 1 kg (libro p258-259). La pregunta nombra la cosa y
   compara con «que» (dueña, 01-12: antes decía solo «¿Más o menos de 1 kg?») */
function pesoKgQ() {
  PE.nuevo();
  const mas = Math.random() < .5, k = pick(Object.keys(PE.COSA).filter(x => mas ? PE.COSA[x][3] >= 3 : PE.COSA[x][3] <= 2), 1)[0];
  const say = `¡Sí! ${cap(elDe(k))} pesa ${mas ? 'más' : 'menos'} que el paquete de harina: ${mas ? 'más' : 'menos'} que 1 kg.`;
  return { prompt: `¿${cap(elDe(k))} pesa más o menos que 1 kg?`, voice: `El paquete de harina pesa un kilo. ¿${cap(elDe(k))} pesa más o menos que un kilo?`, cls: 'txt',
    shape: `<div class="nshape mcomp mrow">${mlab(PE.escala(k, ''), cap(PE.nom(k)))}${mlab(PE.escala('harina', ''), 'Harina: 1 kg')}</div>`,
    opts: [['Más que 1&nbsp;kg', mas], ['Menos que 1&nbsp;kg', !mas]].map(([html, ok]) => ({ html, ok, say, hint: 'El paquete de harina pesa 1 kg. ¿Esto pesa más o menos que la harina?' })) };
}
/* estima: dos opciones que difieren 10 veces; la otra «sería demasiado» o «muy poco» (libro p260-261) */
const PEST = { mochila: [3, 30], sandia: [5, 50], pina: [2, 20], nino: [20, 200], cama: [50, 5], puerta: [30, 3], saco: [5, 50] };
function pesoEstimaQ() {
  PE.nuevo();
  const k = pick(Object.keys(PEST), 1)[0], [r, w] = PEST[k];
  const say = `¡Sí! Más o menos ${r} kg. ${w} kg sería ${w > r ? 'demasiado' : 'muy poco'}.`;
  return { prompt: `¿Cuánto pesa ${PE.art(k)}?`, voice: `¿Cuánto pesa ${PE.art(k)}, más o menos?`, cls: 'txt', shape: shp(PE.one(k, ''), 'más o menos'),
    opts: shuffle([r, w]).map(v => ({ html: `${v} kg`, ok: v === r, say, hint: 'Piensa en el paquete de harina: pesa 1 kg. ¿Pesa como pocos paquetes o como muchos?' })) };
}
/* balanza: está equilibrada; se cuentan las pesas de 1 kg (libro p262-263) */
const PBAL = [['saco', 2, 7], ['sandia', 3, 7], ['pina', 1, 3], ['mochila', 2, 5]];
function pesoBalanzaQ() {
  PE.nuevo();
  const [k, a, b] = pick(PBAL, 1)[0], n = rnd(a, b), lado = Math.random() < .5 ? 'i' : 'd';
  const say = `¡Sí! La balanza está derecha: ${PE.art(k)} pesa lo mismo que ${n === 1 ? 'una pesa' : `${n} pesas`}. Pesa ${n} kg.`;
  return { prompt: `¿Cuánto pesa ${PE.art(k)}?`, voice: `La balanza está derecha: los dos lados pesan lo mismo. ¿Cuánto pesa ${PE.art(k)}?`, shape: shp(PE.equilibrada(k, n, lado)),
    opts: nOpts(n, [n + 1, n - 1, n + 2], say, 'La balanza está derecha: cuenta las pesas de 1 kg.', 9).map(o => ({ ...o, html: `${o.html} kg` })), hintFx: pulse('svg.bal .pesa') };
}
/* con qué: ¿qué usarías para saber…? Balanza, regla, huincha o reloj (libro p265, Desafíos) */
function pesoConQ() {
  PE.nuevo();
  const t = pick(['peso', 'peso', 'chico', 'grande', 'tiempo'], 1)[0];
  const INS = { balanza: 'Una balanza', regla: 'Una regla', huincha: 'Una huincha', reloj: 'Un reloj' };
  let k, ask, right, shape;
  if (t === 'peso') { k = pick(amano().filter(x => PE.COSA[x][3] >= 2), 1)[0]; ask = `cuánto pesa ${PE.art(k)}`; right = 'balanza'; shape = shp(PE.one(k, '')); }
  else if (t === 'chico') { k = pick(['lapiz', 'cuaderno', 'zapato', 'goma', 'platano'], 1)[0]; ask = `cuánto mide de largo ${PE.art(k)}`; right = 'regla'; shape = shp(PE.one(k, '')); }
  else if (t === 'grande') { k = pick(['puerta', 'cama'], 1)[0]; ask = `cuánto mide de ${k === 'cama' ? 'largo' : 'alto'} ${PE.art(k)}`; right = 'huincha'; shape = shp(PE.one(k, '')); }
  else { const e = pick(['el recreo', 'la clase de música', 'la película', 'el partido'], 1)[0]; ask = `cuánto dura ${e}`; right = 'reloj'; shape = shp(`<p class="mstory">¿Cuánto dura ${e}?</p>`); }
  const no = right === 'regla' ? 'huincha' : right === 'huincha' ? 'regla' : null;
  const opts = [right, ...pick(Object.keys(INS).filter(x => x !== right && x !== no), 2)];
  const say = { balanza: '¡Sí! El peso se mide con una balanza.', regla: '¡Sí! Lo chico se mide con la regla.', huincha: '¡Sí! Lo grande se mide con la huincha.', reloj: '¡Sí! El tiempo se mide con el reloj.' }[right];
  return { prompt: '¿Qué usarías?', voice: `¿Qué usarías para saber ${ask}?`, cls: 'txt', shape: shape.replace('</div>', `<span class="mcap">Para saber ${ask}</span></div>`),
    opts: shuffle(opts).map(x => ({ html: INS[x], ok: x === right, say, hint: 'El peso, con la balanza. El largo, con la regla o la huincha. El tiempo, con el reloj.' })) };
}

Object.assign(NQ, { pe_mira: () => pesoMiraQ(), pe_fila: pesoFilaQ, pe_kg: pesoKgQ, pe_estima: pesoEstimaQ, pe_balanza: pesoBalanzaQ, pe_con: pesoConQ });
Object.assign(N_TOPIC, { pe_mira: 'mpeso', pe_fila: 'mpeso', pe_kg: 'mpeso', pe_estima: 'mpeso', pe_balanza: 'mpeso', pe_con: 'mpeso' });
/* respuestas largas en columna (como las demás preguntas del capítulo) */
for (const k of ['pe_con']) { const g = NQ[k]; NQ[k] = () => { const q = g(); q.cls += ' vopt'; return q; }; }

/* ---------- la isla (al final del capítulo 6, antes del Gran Desafío) ---------- */
const MPESO = { id: 'mpeso', title: 'El peso', short: 'Peso', isle: 'el peso', c: '#5b6ee8', d: '#3b4cc4', l: '#d6dcff', chips: ['1 kg', 'Más pesado'],
  acts: [{ k: 'lesson', t: 'Aprende', sub: 'Pesado, liviano y el kilo' }, { k: 'g1', t: '¿Cuál pesa más?', sub: 'Manos y balanza' }, { k: 'g2', t: '¿Cuántos kilos?', sub: 'Estima y cuenta pesas' }],
  kind: 'num', name: 'El peso', ch: 6 };
const PEICO = w => `<path d="M50 20V78" stroke="${w ? '#fff' : '#3b4cc4'}" stroke-width="7" stroke-linecap="round"/><path d="M14 30H86" stroke="${w ? '#fff' : '#5b6ee8'}" stroke-width="7" stroke-linecap="round"/>`
  + `<path d="M30 84H70" stroke="${w ? '#fff' : '#3b4cc4'}" stroke-width="8" stroke-linecap="round"/><circle cx="50" cy="24" r="7" fill="${w ? '#fff' : '#ffd23c'}"/>`
  + `<path d="M14 30L4 56H24Z M86 30L76 56H96Z" fill="none" stroke="${w ? '#fff' : '#8a8fb8'}" stroke-width="2.4" stroke-linejoin="round"/>`
  + `<path d="M2 56Q14 66 26 56Z M74 56Q86 66 98 56Z" fill="${w ? '#fff' : '#5fb0ff'}"/><path d="M8 52H20L18 44H10Z" fill="${w ? 'rgba(255,255,255,.7)' : '#aab3cc'}"/>`;
FIG.mpeso = MPESO; MPESO.ico = { g1: `<svg viewBox="0 0 100 100">${PEICO(false)}</svg>` };
MEDS.push(MPESO);
CH[6].nodes = ['intro6', ...MEDS.map(T => T.id), 'challengeMed'];
CH[6].types = [...CH[6].types, 'n:pe_mira', 'n:pe_fila', 'n:pe_kg', 'n:pe_balanza', 'n:pe_con'];
const _numIconPeso = numIcon;
numIcon = (id, white) => id === 'mpeso' ? `<svg viewBox="0 0 100 100">${PEICO(white)}</svg>` : _numIconPeso(id, white);

/* ---------- lección ---------- */
/* tocar cada pesa de la balanza equilibrada para contarla (se encienden y se cuentan) */
function stepTapPesas(b, ctx, k, n) {
  b.innerHTML = `<div class="col">${PE.equilibrada(k, n, 'i')}<div class="counter"><b class="cnt">0</b> kg</div></div>`;
  let c = 0;
  $$('svg.bal .pesa', b).forEach(p => p.onclick = () => {
    if (p.classList.contains('lit')) return;
    p.classList.add('lit'); c++; $('.cnt', b).textContent = c; sfx.tap(c); speak(String(c));
    if (c === n) setTimeout(() => { if (!b.isConnected) return; $('.counter', b).classList.add('full'); sfx.ok(); poli.cheer(`¡${n} pesas de 1 kg! ${cap(PE.art(k))} pesa ${n} kilos.`); ctx.unlock(); }, 450);
  });
}
NUMLESSON.mpeso = F => {
  const n = rnd(3, 5);
  runSteps([
    { say: 'Toma una cosa en cada mano. La mano con lo más pesado baja: la sandía pesa más que la pluma.',
      render: b => b.innerHTML = `<div class="col">${PE.manos('sandia', 'pluma', 'i')}<span class="sub">La mano que baja tiene lo más pesado</span></div>` },
    { say: 'La balanza hace lo mismo: el lado más pesado baja y el más liviano sube.',
      render: b => b.innerHTML = `<div class="col">${PE.compara('pluma', 'mochila', 'd')}<span class="sub">Baja lo más pesado, sube lo más liviano</span></div>` },
    { say: 'De estas tres cosas, el bus es lo más pesado y la cereza, lo más liviano.',
      render: b => b.innerHTML = `<div class="qwrap pesoles"><div class="opts">${[['cereza', 'Más liviana'], ['mochila', ''], ['bus', 'Más pesado']].map(([k, t]) => `<div class="opt mpic solo">${PE.escala(k)}<span>${cap(PE.nom(k))}${t ? `<br><b class="pesot">${t}</b>` : ''}</span></div>`).join('')}</div></div>` },
    { say: 'Para saber cuánto pesa algo, usamos el kilogramo. Este paquete de harina pesa un kilogramo: se escribe 1 kg. La balanza está derecha: los dos lados pesan lo mismo.',
      render: b => b.innerHTML = `<div class="col">${PE.equilibrada('harina', 1, 'd')}<div class="mbig mcm">1 kilogramo <small>(1 kg)</small></div></div>` },
    { gate: true, say: 'Si la balanza está derecha, cuenta las pesas de 1 kg para saber cuánto pesa. Toca cada pesa.', render: (b, c) => stepTapPesas(b, c, 'saco', n) },
    { say: 'Para estimar, compara con algo que conoces. Esta mochila pesa lo mismo que 3 paquetes de harina: más o menos 3 kg. ¿30 kg? No: ¡serían 30 paquetes de harina!',
      render: b => b.innerHTML = `<div class="col">${PE.balanza(PE.enPlato('mochila'), PE.harinas(3))}<span class="sub">Mochila = 3 paquetes de harina = más o menos 3 kg</span></div>` },
    askStepV('Ahora tú.', () => pesoMiraQ('balanza', true)), // Poli lee la pregunta que salió
    askStepV('Ahora tú.', NQ.pe_kg),
    doneStep(F.id, '¡Lección completa!', 'Pesado, liviano y el kilo', `¡Muy bien, ${save.name}! Ya sabes comparar y medir el peso.`),
  ], () => go('island', { id: F.id }), F.d);
};

/* ---------- juegos ---------- */
NUMGAME.mpeso = {
  g1: F => quizGame(F, 'g1', bag([NQ.pe_mira, NQ.pe_fila, NQ.pe_mira, NQ.pe_fila]), '¡Comparaste todos los pesos!'),
  g2: F => quizGame(F, 'g2', bag([NQ.pe_kg, NQ.pe_estima, NQ.pe_balanza, NQ.pe_con]), '¡Ya sabes cuántos kilos pesa cada cosa!'),
};

/* ---------- Repaso y Mi avance ---------- */
MEGEN.mpeso = [NQ.pe_mira, NQ.pe_fila, NQ.pe_kg, NQ.pe_estima, NQ.pe_balanza, NQ.pe_con];
{ const topic = { id: 'mpeso', ch: 6, name: 'El peso', learned: () => !!prog('mpeso').lesson, gen: () => pick(MEGEN.mpeso, 1)[0]() }; TOPICS.push(topic); TOP.mpeso = topic; }
