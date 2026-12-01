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

  /* ---------- D y E: UNA figura entera (dueña, 02-12): un solo contorno de cabeza a pies; brazos, piernas y cuello salen del
     cuerpo y se marcan con detalles suaves (borde de la manga, sombra entre brazo y cuerpo, sombra bajo la barbilla, hueco
     entre las piernas), como en las referencias 3D de la entrega 4. Proporción de las referencias: cabeza ≈ 42 % del alto,
     brazos hasta medio muslo. D: volumen suave (vinilo) · E: más volumen y brillo (Gel). ---------- */
  const IZQ = [ // mitad izquierda del contorno, de arriba al centro de abajo: [c1x,c1y,c2x,c2y,x,y]
    [20, 4, 9, 15, 9, 32], [9, 44, 14, 50, 21, 53], [25, 55, 28, 55.5, 30, 56], [30, 57, 30, 58, 30, 59], [26, 59, 22, 60, 19, 62],
    [15, 64, 13, 68, 13, 74], [12.5, 80, 12, 86, 12, 90], [11.5, 94, 14, 96, 16.5, 95.5], [19, 95, 19.5, 92, 19.4, 89],
    [19.6, 84, 20, 78, 20.6, 74], [21, 80, 21.4, 86, 21.6, 92], [21.8, 97, 22.4, 103, 22.8, 109], [20, 110, 17.5, 112, 18, 115],
    [18.5, 118, 22, 118.5, 26, 118.5], [30, 118.5, 33.5, 118.5, 33.6, 115], [33.6, 112, 33.6, 108, 33.8, 103], [34, 99, 34.4, 97, 35, 96.5]];
  const silueta = () => { const S = [35, 4], m = ([a, b, c, d, x, y]) => [70 - a, b, 70 - c, d, 70 - x, y];
    let d = `M${S[0]} ${S[1]}`; IZQ.forEach(q => d += `C${q.join(' ')}`);
    const der = IZQ.map(m), pts = [S, ...IZQ.map(q => [q[4], q[5]])].map(([x, y]) => [70 - x, y]);
    for (let i = der.length - 1; i >= 0; i--) { const q = der[i], p0 = pts[i]; d += `C${q[2]} ${q[3]} ${q[0]} ${q[1]} ${p0[0]} ${p0[1]}`; }
    return d + 'Z'; };
  const COL = { piel: ['#ffe6d6', '#f7c8ac', '#c98a6a'], pelo: ['#8a5a3c', '#5c3820', '#3a2214'], a: ['#ffc2dc', '#ff8cbf', '#c94f86'], o: ['#bfe1ff', '#5fb0ff', '#2f6fc0'],
    short: ['#9aa0f2', '#6a6fe0', '#4146a8'], zap: ['#ffb3b3', '#ff6b6b', '#c94a4a'], medias: ['#ffffff', '#f0f2fa', '#c7cbe0'] };
  /* real: cabeza más proporcionada (dueña, 02-12: «más real y no tan grande», para que el metro calce): la cabeza se achica
     hacia el cuello (hs) y el cuerpo se alarga por tramos (Y): tronco ×1,25, piernas ×1,7, zapatos igual. Cabeza ≈ 27 % del alto */
  /* término medio (dueña, 02-12): ni la cabeza original (≈ 46 % del alto) ni la «real» (≈ 27 %, se veía chica): ≈ 36 % */
  const HS = .8, K1 = 1.12, K2 = 1.4, Yr = y => y <= 57 ? y : y <= 88 ? 57 + (y - 57) * K1 : y <= 110 ? 57 + 31 * K1 + (y - 88) * K2 : 57 + 31 * K1 + 22 * K2 + (y - 110);
  const ALTO = { top: real => real ? 57 - 53 * HS : 4, pie: real => real ? Yr(118.5) : 118.5 }; // del pelo a la suela
  function ninoD(g, vol = false, real = false) {
    const Y = real ? Yr : y => y, hs = real ? HS : 1, HT = real ? `translate(35 57) scale(${HS}) translate(-35 -57)` : '';
    const Pt = (x, y) => y <= 57 ? [35 + (x - 35) * hs, 57 - (57 - y) * hs] : [x, Y(y)];
    const id = `nD${g}${vol ? 'v' : ''}${real ? 'r' : ''}`, ro = COL[g], OUT = '#7a4a3a';
    /* contorno: el mismo de siempre, con cada punto llevado a la proporción pedida */
    const S0 = Pt(35, 4), m = q => [Pt(q[0], q[1]), Pt(q[2], q[3]), Pt(q[4], q[5])].flat();
    const L = IZQ.map(m), f2 = v => +v.toFixed(2);
    let d = `M${S0.map(f2).join(' ')}`; L.forEach(q => d += `C${q.map(f2).join(' ')}`);
    const ends = [S0, ...L.map(q => [q[4], q[5]])];
    for (let i = L.length - 1; i >= 0; i--) { const q = L[i], p0 = ends[i]; d += `C${f2(70 - q[2])} ${f2(q[3])} ${f2(70 - q[0])} ${f2(q[1])} ${f2(70 - p0[0])} ${f2(p0[1])}`; }
    d += 'Z';
    const lg = (k, [a, b]) => `<linearGradient id="${id}${k}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`;
    let s = `<defs>${lg('p', COL.piel)}${lg('h', COL.pelo)}${lg('r', ro)}${lg('s', COL.short)}${lg('z', COL.zap)}${lg('m', COL.medias)}`
      + `<linearGradient id="${id}L" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff" stop-opacity="${vol ? .35 : .18}"/><stop offset=".45" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#3a2a5a" stop-opacity="${vol ? .22 : .12}"/></linearGradient>`
      + `<clipPath id="${id}c"><path d="${d}"/></clipPath></defs>`;
    s += `<ellipse cx="35" cy="${Y(118.5)}" rx="20" ry="2.6" fill="#3a2a5a" opacity=".16"/>`;
    const z = (fill, path, extra = '') => `<path d="${path}" fill="${fill}" ${extra}/>`;
    const pelo = g === 'a' ? 'M0 0H70V54Q63 50 59 42Q60 28 54 24Q49 17 42 22Q35 15 28 22Q21 17 16 24Q10 28 11 42Q7 50 0 54Z' : 'M0 0H70V40Q65 37 61 37Q60 25 54 22Q49 15 42 20Q36 13 30 20Q23 15 17 22Q10 25 9 37Q5 37 0 40Z'; // el pelo enmarca la cara (lados), con flequillo de mechones
    let head = '';
    if (g === 'a') head += [[5, 30, -1], [65, 30, 1]].map(([x, y, k]) => `<path d="M${x} ${y - 9}Q${x - 8 * k} ${y - 4} ${x - 6 * k} ${y + 8}Q${x - 4 * k} ${y + 14} ${x + 2 * k} ${y + 10}Z" fill="url(#${id}h)" stroke="${OUT}" stroke-width="${1.6 / hs}" stroke-linejoin="round"/>`).join('');
    s += `<g transform="${HT}">${head}</g>`;
    const H = (x1, y1, x2) => `M${x1} ${Y(y1)}H${x2}`;
    s += `<g clip-path="url(#${id}c)">` + z(`url(#${id}p)`, 'M0 0H70V160H0Z')
      + z(`url(#${id}r)`, `M0 ${Y(57)}H70V${Y(73)}H49.2V${Y(g === 'a' ? 93 : 88)}H20.8V${Y(73)}H0Z`)
      + (g === 'a' ? '' : z(`url(#${id}s)`, `M20.8 ${Y(87)}H49.2V${Y(97)}H20.8Z`))
      + z(`url(#${id}m)`, `M0 ${Y(107)}H70V${Y(111.5)}H0Z`) + z(`url(#${id}z)`, `M0 ${Y(111.5)}H70V160H0Z`)
      + `<g transform="${HT}">${z(`url(#${id}h)`, pelo)}<ellipse cx="35" cy="56" rx="9" ry="3" fill="${COL.piel[2]}" opacity=".35"/></g>` // pelo y sombra bajo la barbilla
      + `<path d="M28.5 ${Y(57.5)}Q35 ${Y(62)} 41.5 ${Y(57.5)}" fill="none" stroke="${ro[2]}" stroke-width="1.3"/>` // cuello de la polera
      + `<path d="${H(12, 73, 20.6)}${H(49.4, 73, 58)}" stroke="${ro[2]}" stroke-width="1.3"/>` // borde de las mangas
      + `<path d="M20.4 ${Y(75)}Q20.8 ${Y(84)} 21.4 ${Y(92)}M49.6 ${Y(75)}Q49.2 ${Y(84)} 48.6 ${Y(92)}" fill="none" stroke="#3a2a5a" stroke-width="1.6" opacity=".14"/>` // sombra entre brazo y cuerpo
      + (g === 'a' ? `<path d="${H(21, 93, 49)}" stroke="${ro[2]}" stroke-width="1.2"/>` + [74, 79].map(y => `<path d="${H(22, y, 48)}" stroke="#fff" stroke-width="1.6" opacity=".45"/>`).join('')
        : `<path d="${H(21, 88, 49)}M35 ${Y(88)}V${Y(95)}" stroke="${COL.short[2]}" stroke-width="1.1"/>` + [76, 82].map(y => `<path d="${H(22, y, 48)}" stroke="#fff" stroke-width="1.8" opacity=".5"/>`).join(''))
      + `<path d="${H(18, 111.5, 34)}${H(36, 111.5, 52)}" stroke="#fff" stroke-width="1.2" opacity=".8"/>` + `<path d="M28 ${Y(98)}Q28.6 ${Y(102)} 28.2 ${Y(105)}M42 ${Y(98)}Q41.4 ${Y(102)} 41.8 ${Y(105)}" fill="none" stroke="${COL.piel[2]}" stroke-width=".8" opacity=".5"/>` + `<path d="${H(18, 115.5, 33)}${H(37, 115.5, 52)}" stroke="#fff" stroke-width="1.6" opacity=".7"/>` // rodillas y suela
      + `<path d="M15.5 ${Y(91.5)}Q17 ${Y(90)} 18.4 ${Y(91)}M54.5 ${Y(91.5)}Q53 ${Y(90)} 51.6 ${Y(91)}" fill="none" stroke="${COL.piel[2]}" stroke-width=".9" opacity=".7"/>` // pulgar de la manito
      + z(`url(#${id}L)`, 'M0 0H70V160H0Z') // volumen: luz a la izquierda, sombra a la derecha
      + (vol ? `<g transform="${HT}"><ellipse cx="25" cy="14" rx="10" ry="4" fill="#fff" opacity=".28" transform="rotate(-20 25 14)"/></g><ellipse cx="27" cy="${Y(64)}" rx="5" ry="2" fill="#fff" opacity=".35"/>` : '')
      + '</g>' + `<path d="${d}" fill="none" stroke="${OUT}" stroke-width="1.7" stroke-linejoin="round"/>`;
    let cara = '';
    if (g === 'a') cara += [[19, 19, -20], [51, 19, 20]].map(([x, y, r]) => `<g transform="rotate(${r} ${x} ${y})"><path d="M${x - 6} ${y - 4}L${x} ${y}L${x - 6} ${y + 4}ZM${x + 6} ${y - 4}L${x} ${y}L${x + 6} ${y + 4}Z" fill="#ff6bb0" stroke="#c94f86" stroke-width="1" stroke-linejoin="round"/><circle cx="${x}" cy="${y}" r="1.8" fill="#ffd166"/></g>`).join('');
    /* cara: ojos grandes y bajos con iris café y varios brillos, nariz mínima, mejillas y boca chica */
    cara += [-1, 1].map(k => { const x = 35 + k * 9.5, y = 36;
      return `<ellipse cx="${x}" cy="${y}" rx="4.6" ry="5.6" fill="#3a2214"/><ellipse cx="${x}" cy="${y + 1}" rx="3.6" ry="4.4" fill="#8a5232"/><ellipse cx="${x}" cy="${y + 1.6}" rx="2" ry="2.6" fill="#2a160c"/>`
        + `<circle cx="${x + 1.4}" cy="${y - 2}" r="1.7" fill="#fff"/><circle cx="${x - 1.6}" cy="${y + 2.6}" r=".8" fill="#fff"/><circle cx="${x + 2}" cy="${y + 1.4}" r=".5" fill="#fff" opacity=".9"/>`
        + (g === 'a' ? `<path d="M${x - 4.6 * k} ${y - 3}l${-2 * k} -1.6M${x - 3.4 * k} ${y - 4.6}l${-1.4 * k} -1.8" stroke="#3a2214" stroke-width="1" stroke-linecap="round"/>` : '')
        + `<path d="M${x - 3} ${y - 8.5}Q${x} ${y - 10} ${x + 3} ${y - 8.5}" fill="none" stroke="#5c3820" stroke-width="1.1" stroke-linecap="round"/>`
        + `<ellipse cx="${35 + k * 15}" cy="${y + 7}" rx="3.6" ry="2.2" fill="#ff8fab" opacity=".55"/>`; }).join('')
      + `<ellipse cx="35" cy="41.5" rx=".9" ry=".6" fill="${COL.piel[2]}"/><path d="M32 45Q35 48 38 45" fill="none" stroke="#7a2a44" stroke-width="1.3" stroke-linecap="round"/>`;
    return s + `<g transform="${HT}">${cara}</g>`; }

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
  const goma2b = (cara) => // la funda es un papel de cartón delgado que envuelve la goma: casi no sobresale (dueña, 02-12)
    `<ellipse cx="42" cy="48" rx="34" ry="3.4" fill="#3a2a5a" opacity=".14"/>` + gel(R(4, 10, 74, 34, 7), 'blanco', 1.5)
    + `<rect x="27" y="9.2" width="38" height="35" rx="1.2" fill="url(#kg-azul)" stroke="${PAL.azul[3]}" stroke-width="1"/>` + `<path d="M27.6 10.4H64.4" stroke="#fff" stroke-width="1" opacity=".6"/>`
    + `<rect x="31" y="20" width="30" height="14" rx="3" fill="#fff" opacity=".92"/>` + arc('M9 15H22', 1.8, .8)
    + (cara ? `<g transform="translate(46 27)">${face(0, 1.2)}</g>` : tx(46, 30.5, 8.5, 'GOMA', PAL.azul[3]));
  const goma1b = (cara) => // de frente, blanca, con el lado redondo a la vista y la funda de papel fina (como la goma 2)
    `<ellipse cx="42" cy="48" rx="34" ry="3.4" fill="#3a2a5a" opacity=".14"/>` + gel(P('M8 10H58Q76 10 76 27Q76 44 58 44H8Q4 44 4 40V14Q4 10 8 10Z'), 'blanco', 1.5)
    + `<path d="M3.4 9.2H46V44.2H3.4Q3.4 44.2 3.4 41V12.4Q3.4 9.2 6.6 9.2Z" fill="url(#kg-azul)" stroke="${PAL.azul[3]}" stroke-width="1"/>` + `<path d="M5 10.4H45" stroke="#fff" stroke-width="1" opacity=".6"/>`
    + `<rect x="9" y="20" width="31" height="14" rx="3" fill="#fff" opacity=".92"/>` + arc('M52 15Q64 14 70 20', 1.8, .8)
    + (cara ? `<g transform="translate(24.5 27)">${face(0, 1.2)}</g>` : tx(24.5, 30.5, 8.5, 'GOMA', PAL.azul[3]));
  /* chocolate 2 (dueña, 02-12: «muy bueno», pero el envoltorio era grueso como la funda de antes y le faltaban arrugas):
     el papel rojo y el plateado casi del mismo alto que la tableta, con pliegues (rayas claras y oscuras) y bordes rotos */
  function chocolate2(L) { const W0 = L * .6, H = 11, n = Math.max(2, Math.round((W0 - 4) / 11)), s2 = (W0 - 4) / n, id = `mo-mord2-${Math.round(L)}`;
    const sq = (x, y, w, h) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="1.2" fill="#6b3a1c"/><path d="M${x} ${y + h}V${y + 1.2}Q${x} ${y} ${x + 1.2} ${y}H${x + w}L${x + w - 1.8} ${y + 1.8}H${x + 1.8}V${y + h - 1.8}Z" fill="#b97445"/>`
      + `<path d="M${x + w} ${y}V${y + h - 1.2}Q${x + w} ${y + h} ${x + w - 1.2} ${y + h}H${x}L${x + 1.8} ${y + h - 1.8}H${x + w - 1.8}V${y + 1.8}Z" fill="#4a2410"/><rect x="${x + 1.8}" y="${y + 1.8}" width="${w - 3.6}" height="${h - 3.6}" rx=".8" fill="#8a4c26"/>`
      + `<path d="M${x + 2.6} ${y + 3}H${x + w * .55}" stroke="#d9a070" stroke-width=".9" stroke-linecap="round" opacity=".8"/>`;
    const Hw = H + .5, xa = W0 - 3, xr = W0 + 3; // el papel sobresale apenas medio punto
    const roto = (x0, amp) => [-Hw, -7, -3.5, 0, 3.5, 7, Hw].map((y, i) => `L${x0 + (i % 2 ? amp : 0)} ${y}`).join('');
    /* pliegues del envoltorio: pares de raya clara y oscura en diagonal, irregulares */
    const pl = [[.12, -1], [.3, 1], [.5, -1], [.68, 1], [.86, -1]].map(([t, k]) => { const x = xr + 4 + (L - xr - 8) * t;
      return `<path d="M${x} ${-Hw + .6}L${x + 2.4 * k} -2L${x - .6 * k} ${Hw - .6}" fill="none" stroke="#fff" stroke-width="1" opacity=".6" stroke-linejoin="round"/><path d="M${x + .9} ${-Hw + .6}L${x + 3.3 * k} -2L${x + .3 * k} ${Hw - .6}" fill="none" stroke="#7a1022" stroke-width=".8" opacity=".45" stroke-linejoin="round"/>`; }).join('');
    const plata = [[0, -Hw, 3, -6, -1, -2], [1, -2, 4, 2, 0, 6], [-.5, 5, 3, Hw, 1, 9]].map(([a, y1, b, y2, c, y3]) => `<path d="M${xa + a} ${y1}L${xa + b + 2} ${y2}L${xa + c} ${y3}Z" fill="#fff" opacity=".55"/>`).join('');
    return `<mask id="${id}"><rect x="-2" y="-14" width="${L + 4}" height="28" fill="#fff"/>${[[1.5, -8, 5.2], [7.5, -11.8, 4.4], [-1, -1.5, 4]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#000"/>`).join('')}</mask>`
      + `<g mask="url(#${id})">${gel(R(0, -H, W0 + 2, H * 2, 3), 'cafe', 1.2)}<rect x="1" y="${-H + 1}" width="${W0}" height="${H * 2 - 2}" rx="2.4" fill="#5a2e14"/>`
      + Array.from({ length: n * 2 }, (_, i) => sq(2 + (i % n) * s2, i < n ? -H + 2 : .6, s2 - 1.2, H - 2.6)).join('') + '</g>'
      + `<path d="M${xr + 1} ${-Hw}H${xa}${roto(xa, -1.6)}L${xr + 1} ${Hw}Z" fill="url(#kg-blanco)" stroke="#8f97b8" stroke-width=".7" stroke-linejoin="round"/>` + plata
      + `<path d="M${L - 2} ${-Hw}H${xr}${roto(xr, 1.8)}L${L - 2} ${Hw}Q${L} ${Hw} ${L} ${Hw - 2}V${-Hw + 2}Q${L} ${-Hw} ${L - 2} ${-Hw}Z" fill="url(#kg-rojo)" stroke="${PAL.rojo[3]}" stroke-width=".8" stroke-linejoin="round"/>`
      + `<rect x="${xr + 1.8}" y="-4" width="${L - xr - 1.8}" height="8" fill="url(#kg-amarillo)" opacity=".95"/>` + pl
      + `<g transform="translate(${(xr + L) / 2 + 1} .3)">${face(0, .62, { sep: 3.2 })}</g>`; }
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
  /* el niño D (una figura entera): del pelo (y = 4) a la suela (y = 118,5) mide 120 cm */
  const kid = (x, yb, g = 'o') => { const t = ALTO.top(true), b = ALTO.pie(true), sc = 120 * U / (b - t); return `<g transform="translate(${x} ${yb - b * sc}) scale(${sc.toFixed(3)})">${ninoD(g, false, true)}</g>`; };
  function regla1() { // la de ahora, con el alto escrito y una raya que muestra hasta dónde te llega 1 m
    const yb = 110, top = yb - 100 * U;
    return kid(6, yb) + gel(R(58, top, 10, 100 * U, 3), 'amarillo', 1.2) + Array.from({ length: 11 }, (_, i) => ln(`M58 ${yb - i * 10 * U}h${i % 5 ? 4 : 7}`, PAL.amarillo[3], 1)).join('')
      + ln(`M2 ${top}H76`, '#ff4d64', 1.6, 'stroke-dasharray="4 3"') + tx(78, top + 3, 8, '1 m', '#d42645', 'start') + tx(29, yb + 10, 8, 'Tú: 1 m 20') + tx(63, yb + 10, 8, '1 m'); }
  function regla2() { // una huincha de 150 cm más alta que el niño: el 1 m marcado en rojo y su alto en verde
    const yb = 110, H = 150 * U;
    let s = gel(R(54, yb - H, 14, H, 3), 'amarillo', 1.2);
    for (let i = 0; i <= 15; i++) { const y = yb - i * 10 * U; s += ln(`M54 ${y}h${i % 5 ? 4 : 8}`, PAL.amarillo[3], 1) + (i % 5 === 0 && i ? tx(64, y + 2.6, 6.5, i * 10, PAL.amarillo[3]) : ''); }
    s += `<rect x="52" y="${yb - 100 * U - 2}" width="18" height="4" rx="2" fill="#ff4d64"/>` + tx(74, yb - 100 * U + 3, 8, '1 m', '#d42645', 'start');
    s += ln(`M2 ${yb - 120 * U}H52`, '#45a826', 1.6, 'stroke-dasharray="4 3"') + tx(74, yb - 120 * U + 3, 7, 'tú: 1 m 20 cm', '#2a7414', 'start');
    return kid(6, yb) + s + tx(29, yb + 10, 8, 'Tú'); }
  function regla3() { // medidor de estatura de pared, por colores cada 10 cm; la franja del metro se destaca
    const yb = 110, cols = ['#ffd6e8', '#ffe8b0', '#d2f7e8', '#d2ebff', '#e9e0ff'];
    let s = '';
    for (let i = 0; i < 15; i++) s += `<rect x="40" y="${yb - (i + 1) * 10 * U}" width="34" height="${10 * U}" fill="${cols[i % 5]}" stroke="#fff" stroke-width=".6"/>` + tx(70, yb - i * 10 * U - 2, 5.5, (i + 1) * 10, '#8f97b8', 'end');
    s += `<rect x="40" y="${yb - 100 * U - 1.5}" width="34" height="3" fill="#ff4d64"/>` + tx(76, yb - 100 * U + 3, 8, '1 m', '#d42645', 'start');
    return `<rect x="38" y="${yb - 150 * U - 2}" width="38" height="${150 * U + 2}" rx="4" fill="none" stroke="#c7c9f0" stroke-width="1.4"/>` + s + kid(-6, yb) + ln(`M2 ${yb - 120 * U}H76`, '#45a826', 1.6, 'stroke-dasharray="4 3"') + tx(78, yb - 120 * U + 3, 7, 'tú: 1 m 20 cm', '#2a7414', 'start') + tx(20, yb + 10, 8, 'Tú'); }

  window.BOC2 = { chocolate2, ALTO, goma1b, goma2b, ninoD, svg, ninoA, ninoB, ninoC, platano1, platano2, goma1, goma2, lapiz1, lapiz2, regla1, regla2, regla3 };
})();
