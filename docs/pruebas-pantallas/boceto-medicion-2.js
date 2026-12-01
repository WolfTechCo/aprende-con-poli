/* Boceto (02-12-2026, pedido de la dueña): opciones de la niña o el niño de referencia, el plátano, la goma, el lápiz y la
   regla junto al niño. No se carga en la app: lamina-medicion-2.js lo inyecta y saca la lámina. Usa MG.KIT y MO de la app.
   Niña o niño: A «como Poli» (piezas planas con contorno marcado) · B Gel por piezas · C chibi (cabeza grande).
   Objetos: dos versiones de cada uno, con cara y sin cara (la dueña está revisando las caras en cosas no animadas). */
(function () {
  const { PAL, DEFS, P, C, E, R, gel, arc, dot, face } = MG.KIT, { gl, PX, XDEFS } = MO;
  const svg = (w, h, inner, x0 = 0, y0 = 0) => `<svg viewBox="${x0} ${y0} ${w} ${h}" xmlns="http://www.w3.org/2000/svg">${DEFS}${XDEFS}${inner}</svg>`;
  const ln = (d, c, w = 1.2, x = '') => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${x}/>`;
  const FONT = `font-family="'Baloo 2',Arial,sans-serif" font-weight="800"`;
  const tx = (x, y, s, t, c = '#2b2d6e', a = 'middle') => `<text x="${x}" y="${y}" text-anchor="${a}" ${FONT} font-size="${s}" fill="${c}">${t}</text>`;
  const PIEL = ['#ffe3d1', '#c98a6a'], PELO = ['#6e4630', '#3e2416'];
  const ROPA = { a: ['#ff8cbf', '#c94f86'], o: ['#5fb0ff', '#2f6fc0'] }, PANT = ['#6a6fe0', '#4146a8'], ZAP = ['#ff6b6b', '#c94a4a'];
  /* ojos como los de Poli: blanco grande, pupila y brillo */
  const ojosPoli = (cx, cy, s = 1) => [-1, 1].map(k => `<ellipse cx="${cx + k * 7 * s}" cy="${cy}" rx="${4 * s}" ry="${4.6 * s}" fill="#fff" stroke="#2b2d6e" stroke-width=".8"/><circle cx="${cx + k * 7 * s + .6 * s}" cy="${cy + .6 * s}" r="${2.6 * s}" fill="#2b2d6e"/><circle cx="${cx + k * 7 * s + 1.5 * s}" cy="${cy - .6 * s}" r="${1 * s}" fill="#fff"/>`).join('')
    + [-1, 1].map(k => `<circle cx="${cx + k * 13 * s}" cy="${cy + 6 * s}" r="${3 * s}" fill="#ff8fc0" opacity=".7"/>`).join('')
    + `<path d="M${cx - 3 * s} ${cy + 7 * s}Q${cx} ${cy + 10.5 * s} ${cx + 3 * s} ${cy + 7 * s}" fill="none" stroke="#7a2a55" stroke-width="${1.6 * s}" stroke-linecap="round"/>`;
  const f = (c, o, w = 1.8) => `fill="${c}" stroke="${o}" stroke-width="${w}" stroke-linejoin="round"`;
  const lin = (id, a, b) => `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`;

  /* ---------- A: como Poli (piezas planas, contorno marcado, degradado suave de arriba abajo) ---------- */
  function ninoA(g, alto = false) { const [rc, ro] = ROPA[g], id = 'nA' + g + (alto ? 'h' : ''), D = alto ? 16 : 0; // alto: cabeza más chica y piernas más largas (proporción más real)
    let s = `<defs>${lin(id + 'r', '#fff', rc)}${lin(id + 'p', '#fff4ec', PIEL[0])}</defs>`;
    s += `<ellipse cx="30" cy="103" rx="20" ry="3" fill="#3a2a5a" opacity=".15"/>`;
    let hd = '';
    if (g === 'a') hd += [[9, 24], [51, 24]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="7.5" ${f(PELO[0], PELO[1])}/>`).join('') + [[9, 15], [51, 15]].map(([x, y]) => `<path d="M${x - 5} ${y}l5 3l5 -3v6l-5 -3l-5 3z" ${f('#ff6bb0', '#c94f86', 1.2)}/>`).join('');
    s = s.replace('cy="103"', `cy="${103 + D}"`);
    s += [[24, 99 + D], [36, 99 + D]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="7" ry="4" ${f(ZAP[0], ZAP[1])}/>`).join('');
    s += [[20, 70], [32, 70]].map(([x, y]) => `<rect x="${x}" y="${y}" width="8" height="${28 + D}" rx="4" ${f(PANT[0], PANT[1])}/>`).join('');
    s += [[12, 62, 15], [48, 62, -15]].map(([x, y, r]) => `<ellipse cx="${x}" cy="${y}" rx="4.6" ry="11" transform="rotate(${r} ${x} ${y})" ${f(`url(#${id}p)`, PIEL[1])}/>`).join('');
    s += g === 'a' ? `<path d="M18 48Q30 43 42 48L44 62L49 80Q30 85 11 80L16 62Z" ${f(`url(#${id}r)`, ro)}/>` : `<path d="M17 50Q17 46 22 45H38Q43 46 43 50L45 76Q45 79 42 79H18Q15 79 15 76Z" ${f(`url(#${id}r)`, ro)}/>`;
    s += [[14, 52], [46, 52]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="5.4" ${f(`url(#${id}r)`, ro)}/>`).join('');
    s += `<path d="M25 45Q30 49 35 45" fill="none" stroke="${ro}" stroke-width="1.6"/>`;
    hd += `<circle cx="30" cy="26" r="19" ${f(`url(#${id}p)`, PIEL[1])}/>`;
    hd += `<path d="M11 27Q9 6 30 6Q51 6 49 27Q46 17 38 15Q35 21 27 20Q21 15 16 18Q12 21 11 27Z" ${f(PELO[0], PELO[1])}/>` + `<path d="M18 11Q24 8 30 8" fill="none" stroke="#fff" stroke-width="1.6" opacity=".5" stroke-linecap="round"/>` + ojosPoli(30, 29, .9);
    // la niña lleva las colitas detrás de la cabeza: van primero (s ya las tiene si se dibujaron antes); la cabeza se achica hacia el cuello
    return s + (alto ? `<g transform="translate(30 45) scale(.72) translate(-30 -45)">${hd}</g>` : hd); }

  /* ---------- B: Gel por piezas (cada pieza con su volumen y contorno; cabeza, cuello y ropa bien separados) ---------- */
  function ninoB(g) { const ropa = g === 'a' ? 'rosa' : 'azul';
    let s = `<ellipse cx="30" cy="103" rx="20" ry="3" fill="#3a2a5a" opacity=".15"/>`;
    if (g === 'a') s += [[9, 24], [51, 24]].map(([x, y]) => gl(C(x, y, 7.5), 'pelo', 1.4)).join('');
    s += [[24, 99], [36, 99]].map(([x, y]) => gl(E(x, y, 7, 4), 'rojo', 1.4)).join('');
    s += [[20, 70], [32, 70]].map(([x, y]) => gl(R(x, y, 8, 28, 4), 'lila', 1.4)).join('');
    s += [[12, 62, 15], [48, 62, -15]].map(([x, y, r]) => `<g transform="rotate(${r} ${x} ${y})">${gl(E(x, y, 4.6, 11), 'piel', 1.3)}</g>`).join('');
    s += g === 'a' ? gl(P('M18 48Q30 43 42 48L44 62L49 80Q30 85 11 80L16 62Z'), ropa, 1.5) : gl(P('M17 50Q17 46 22 45H38Q43 46 43 50L45 76Q45 79 42 79H18Q15 79 15 76Z'), ropa, 1.5);
    s += [[14, 52], [46, 52]].map(([x, y]) => gl(C(x, y, 5.4), ropa, 1.3)).join('') + gl(R(26, 40, 8, 7, 3), 'piel', 1.1);
    s += gl(C(30, 26, 19), 'piel', 1.5) + gl(P('M11 27Q9 6 30 6Q51 6 49 27Q46 17 38 15Q35 21 27 20Q21 15 16 18Q12 21 11 27Z'), 'pelo', 1.4);
    s += arc('M18 11Q24 8 30 8', 1.6, .55) + `<g transform="translate(30 31)">${face(0, 2.1, { sep: 3.6 })}</g>`;
    return s; }

  /* ---------- C: chibi (cabeza grande, cuerpo chico de una pieza, como un muñequito) ---------- */
  function ninoC(g) { const [rc, ro] = ROPA[g], id = 'nC' + g;
    let s = `<defs>${lin(id + 'r', '#fff', rc)}${lin(id + 'p', '#fff4ec', PIEL[0])}</defs><ellipse cx="30" cy="103" rx="18" ry="3" fill="#3a2a5a" opacity=".15"/>`;
    if (g === 'a') s += [[5, 36], [55, 36]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="6" ry="10" ${f(PELO[0], PELO[1])}/>`).join('');
    s += `<path d="M14 66Q14 58 22 58H38Q46 58 46 66V86Q46 92 40 92V100H33V92H27V100H20V92Q14 92 14 86Z" ${f(`url(#${id}r)`, ro)}/>`;
    s += [[23, 100], [37, 100]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="6" ry="3.4" ${f(ZAP[0], ZAP[1])}/>`).join('');
    s += [[11, 72], [49, 72]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="5" ${f(`url(#${id}p)`, PIEL[1])}/>`).join('');
    s += `<circle cx="30" cy="32" r="26" ${f(`url(#${id}p)`, PIEL[1])}/>`;
    s += `<path d="M4 34Q2 5 30 5Q58 5 56 34Q52 20 40 18Q36 26 26 24Q16 18 10 24Q6 28 4 34Z" ${f(PELO[0], PELO[1])}/>`;
    return s + ojosPoli(30, 37, 1.15); }

  /* ---------- plátano ---------- */
  const platano1 = (cara) => { // curvo y gordito, con sus aristas, tallo verde-café arriba y punta café
    const d = 'M13 14C13 44 40 62 74 58C86 56 95 48 99 39L97 36C88 42 79 45 68 44C42 42 26 28 22 10Z';
    return `<ellipse cx="58" cy="66" rx="36" ry="4" fill="#3a2a5a" opacity=".14"/>` + gel(P(d), 'amarillo', 1.5)
      + ln('M17 22C22 42 44 54 72 52', PAL.amarillo[2], 1.4, 'opacity=".8"') + ln('M20 16C27 34 46 45 70 47', '#fff', 1.6, 'opacity=".55"')
      + `<path d="M95 37L100 38L99 42L95 41Z" fill="#6e4220"/>` + gel(P('M12 15L10 3Q12 0 16 1L22 11Z'), 'hoja', 1.1) + `<path d="M10 3Q12 0 16 1L15.5 4L11 5Z" fill="#8a5a2b"/>`
      + (cara ? `<g transform="translate(52 50)">${face(0, 1.3)}</g>` : ''); };
  const platano2 = (cara) => { // medio pelado: la fruta crema arriba y la cáscara abierta en 3 tiras
    return `<ellipse cx="50" cy="96" rx="22" ry="3.4" fill="#3a2a5a" opacity=".14"/>`
      + gel(P('M42 50Q40 20 48 8Q52 4 56 8Q62 22 58 50Z'), 'vainilla', 1.3) + arc('M47 14Q45 26 46 40', 1.6, .7)
      + gel(P('M40 48Q30 42 22 52Q30 54 38 60Z'), 'amarillo', 1.3) + gel(P('M60 48Q70 42 78 52Q70 54 62 60Z'), 'amarillo', 1.3)
      + gel(P('M40 46H60L62 86Q62 94 54 94H46Q38 94 38 86Z'), 'amarillo', 1.5) + gel(P('M45 46L50 38L55 46Z'), 'amarillo', 1)
      + `<path d="M46 92H54V97H46Z" fill="#6e4220"/>` + ln('M50 48V90', PAL.amarillo[2], 1.2, 'opacity=".7"')
      + (cara ? `<g transform="translate(50 72)">${face(0, 1.3)}</g>` : ''); };
  /* ---------- goma ---------- */
  const goma1 = (cara) => // de frente: un rectángulo con un lado redondeado, dos colores (azul y rojo)
    `<ellipse cx="42" cy="48" rx="34" ry="3.4" fill="#3a2a5a" opacity=".14"/>` + gel(P('M8 10H58Q76 10 76 27Q76 44 58 44H8Q4 44 4 40V14Q4 10 8 10Z'), 'azul', 1.5)
    + `<path d="M46 10H58Q76 10 76 27Q76 44 58 44H46Z" fill="url(#kg-rojo)" stroke="${PAL.rojo[3]}" stroke-width="1.4"/>` + arc('M10 15H40', 2, .7) + arc('M50 15Q64 14 70 20', 1.8, .7)
    + (cara ? `<g transform="translate(26 28)">${face(0, 1.4)}</g>` : '');
  const goma2 = (cara) => // goma blanca con funda de cartón al medio (de frente, todo unido)
    `<ellipse cx="42" cy="48" rx="34" ry="3.4" fill="#3a2a5a" opacity=".14"/>` + gel(R(4, 10, 74, 34, 7), 'blanco', 1.5)
    + gel(R(26, 8, 40, 38, 3), 'azul', 1.4) + `<rect x="30" y="20" width="32" height="14" rx="4" fill="#fff" opacity=".9"/>` + arc('M9 15H22', 1.8, .8)
    + (cara ? `<g transform="translate(46 27)">${face(0, 1.2)}</g>` : tx(46, 31, 9, 'GOMA', PAL.azul[3]));
  /* ---------- lápiz ---------- */
  const lapiz1 = (cara) => // de lado, con sus caras del hexágono (3 franjas), virola metálica y la goma vista de lado
    `<ellipse cx="56" cy="27" rx="48" ry="2.6" fill="#3a2a5a" opacity=".14"/>` + gel(P('M4 8H14V22H4Q1 22 1 19V11Q1 8 4 8Z'), 'rosa', 1.2)
    + gl(R(13, 7.5, 9, 15, 1), 'plata', 1.1) + ln('M16 8V22M19 8V22', PX.plata[3], .8)
    + `<path d="M22 7.5H82V22.5H22Z" fill="url(#kg-amarillo)" stroke="${PAL.amarillo[3]}" stroke-width="1.2"/><path d="M22 12.5H82V17.5H22Z" fill="#ffe27a"/><path d="M22 17.5H82V22.5H22Z" fill="${PAL.amarillo[2]}" opacity=".55"/>`
    + `<path d="M82 7.5L104 15L82 22.5Z" fill="url(#kg-crema)" stroke="${PAL.crema[3]}" stroke-width="1"/><path d="M96 12.3L104 15L96 17.7Z" fill="#3a3248"/>`
    + arc('M26 9.6H76', 1.4, .8) + (cara ? `<g transform="translate(52 15.5)">${face(0, 1.05)}</g>` : '');
  const lapiz2 = (cara) => { // en perspectiva: cruzado en diagonal; se ve un lado y el final de la goma como un óvalo
    const k = 'rotate(-14 56 30)';
    return `<ellipse cx="56" cy="50" rx="46" ry="3" fill="#3a2a5a" opacity=".14"/><g transform="${k}">`
      + `<path d="M8 22L12 20H86V40H12L8 38Z" fill="url(#kg-amarillo)" stroke="${PAL.amarillo[3]}" stroke-width="1.2"/><path d="M12 27H86V33H12Z" fill="#ffe27a"/><path d="M12 33H86V40H12Z" fill="${PAL.amarillo[2]}" opacity=".5"/>`
      + gl(R(12, 19.5, 10, 21, 1), 'plata', 1.1) + gel(P('M12 20.5V39.5Q2 39.5 2 30Q2 20.5 12 20.5Z'), 'rosa', 1.2) + `<ellipse cx="5" cy="30" rx="2.6" ry="8.6" fill="#ffd0e4" opacity=".8"/>`
      + `<path d="M86 20L108 30L86 40Z" fill="url(#kg-crema)" stroke="${PAL.crema[3]}" stroke-width="1"/><path d="M100 27.3L108 30L100 32.7Z" fill="#3a3248"/>`
      + arc('M26 22H78', 1.4, .8) + (cara ? `<g transform="translate(56 30)">${face(0, 1.2)}</g>` : '') + '</g>'; };

  /* ---------- regla junto al niño ---------- */
  const U = 0.75; // unidades por cm (el niño mide 120 cm = 90 unidades)
  /* el niño «A más alto»: del pelo (y = 20,5, la cabeza achicada) a la suela (y = 119) mide 120 cm */
  const kid = (x, yb, g = 'o') => { const sc = 120 * U / (119 - 20.5); return `<g transform="translate(${x} ${yb - 119 * sc}) scale(${sc.toFixed(3)})">${ninoA(g, true)}</g>`; };
  function regla1() { // la de ahora, con el alto escrito y una raya que muestra hasta dónde te llega 1 m
    const yb = 110, top = yb - 100 * U;
    return kid(6, yb) + gel(R(58, top, 10, 100 * U, 3), 'amarillo', 1.2) + Array.from({ length: 11 }, (_, i) => ln(`M58 ${yb - i * 10 * U}h${i % 5 ? 4 : 7}`, PAL.amarillo[3], 1)).join('')
      + ln(`M2 ${top}H76`, '#ff4d64', 1.6, 'stroke-dasharray="4 3"') + tx(78, top + 3, 8, '1 m', '#d42645', 'start') + tx(29, yb + 10, 8, 'Tú: 1 m 20') + tx(63, yb + 10, 8, '1 m'); }
  function regla2() { // una huincha de 150 cm más alta que el niño: el 1 m marcado en rojo y su alto en verde
    const yb = 110, H = 150 * U;
    let s = gel(R(54, yb - H, 14, H, 3), 'amarillo', 1.2);
    for (let i = 0; i <= 15; i++) { const y = yb - i * 10 * U; s += ln(`M54 ${y}h${i % 5 ? 4 : 8}`, PAL.amarillo[3], 1) + (i % 5 === 0 && i ? tx(64, y + 2.6, 6.5, i * 10, PAL.amarillo[3]) : ''); }
    s += `<rect x="52" y="${yb - 100 * U - 2}" width="18" height="4" rx="2" fill="#ff4d64"/>` + tx(74, yb - 100 * U + 3, 8, '1 m', '#d42645', 'start');
    s += ln(`M8 ${yb - 120 * U}H52`, '#45a826', 1.6, 'stroke-dasharray="4 3"') + tx(74, yb - 120 * U + 3, 7, 'tú', '#2a7414', 'start');
    return kid(6, yb) + s + tx(29, yb + 10, 8, 'Tú'); }
  function regla3() { // medidor de estatura de pared, por colores cada 10 cm; la franja del metro se destaca
    const yb = 110, cols = ['#ffd6e8', '#ffe8b0', '#d2f7e8', '#d2ebff', '#e9e0ff'];
    let s = '';
    for (let i = 0; i < 15; i++) s += `<rect x="40" y="${yb - (i + 1) * 10 * U}" width="34" height="${10 * U}" fill="${cols[i % 5]}" stroke="#fff" stroke-width=".6"/>` + tx(70, yb - i * 10 * U - 2, 5.5, (i + 1) * 10, '#8f97b8', 'end');
    s += `<rect x="40" y="${yb - 100 * U - 1.5}" width="34" height="3" fill="#ff4d64"/>` + tx(76, yb - 100 * U + 3, 8, '1 m', '#d42645', 'start');
    return `<rect x="38" y="${yb - 150 * U - 2}" width="38" height="${150 * U + 2}" rx="4" fill="none" stroke="#c7c9f0" stroke-width="1.4"/>` + s + kid(-6, yb) + tx(20, yb + 10, 8, 'Tú'); }

  window.BOC2 = { svg, ninoA, ninoB, ninoC, platano1, platano2, goma1, goma2, lapiz1, lapiz2, regla1, regla2, regla3 };
})();
