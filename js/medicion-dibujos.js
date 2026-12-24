'use strict';
/* =========================================================
   Capítulo 6: dibujos de las cosas que se miden en centímetros y en metros (pendiente 48, dueña 01-12-2026).
   Estilo Gel 3D (molde docs/pruebas-pantallas/boceto-gel.js, bloque MG.KIT de js/multiplicacion.js) con la FORMA CORRECTA
   de cada cosa, para que se reconozca al tiro:
   - los objetos pueden tener sus partes (ruedas del bus, manilla de la puerta, espiral del cuaderno);
   - los seres vivos (la mano, el árbol, el plátano, la niña o el niño de referencia) van en UNA sola silueta: un solo
     contorno y, adentro, los colores pintados con un recorte (uni), sin piezas pegadas.
   Cada dibujo tiene su caja (w × h, el suelo abajo) y su medida real (cm) en el largo que manda (dim: 'w' ancho, 'h' alto),
   para ponerlo a escala junto a la regla, al metro o a una persona (MO.escena).
   ========================================================= */
const MO = (() => {
  const { PAL, DEFS, P, C, E, R, gel, arc, dot, face } = MG.KIT;
  /* colores que no estaban en la paleta: piel, plata y pasto (mismo orden: claro, base, oscuro, contorno) */
  const PX = { ...PAL, piel: ['#fff1e8', '#ffd4bc', '#f2a989', '#b86e50'], plata: ['#ffffff', '#e4e9f4', '#aab3cc', '#6f7894'],
    pasto: ['#d8f7b0', '#8fdc5a', '#4fae2e', '#2f7a18'], pelo: ['#a9735a', '#6e4630', '#4a2c1c', '#2e1a10'], tabla: ['#7fd8a8', '#2f9e6e', '#1f7a52', '#14543a'] };
  const XDEFS = '<defs>' + ['piel', 'plata', 'pasto', 'pelo', 'tabla'].map(k => { const [l, b, d] = PX[k];
    return `<radialGradient id="kg-${k}" cx=".35" cy=".28" r=".92"><stop offset="0" stop-color="${l}"/><stop offset=".5" stop-color="${b}"/><stop offset="1" stop-color="${d}"/></radialGradient>`; }).join('')
    + `<linearGradient id="mo-cielo" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#bfe6ff"/><stop offset="1" stop-color="#eaf7ff"/></linearGradient></defs>`;
  const gl = (shape, p, w = 1.2) => shape(`fill="url(#kg-${p})" stroke="${PX[p][3]}" stroke-width="${w}" stroke-linejoin="round"`);
  const ln = (d, c, w = 1.2, x = '') => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${x}/>`;
  const sombra = (cx, y, rx) => `<ellipse cx="${cx}" cy="${y}" rx="${rx}" ry="${(rx * .16).toFixed(1)}" fill="#3a2a5a" opacity=".16"/>`;
  /* UNA sola silueta con varios colores adentro: se pinta la base, luego cada zona recortada por la silueta y al final un
     solo contorno (así no quedan piezas pegadas). id fijo por dibujo: si hay dos iguales en pantalla, el recorte es el mismo */
  const uni = (id, d, base, zones = [], w = 1.3, stroke = PX[base][3]) => `<clipPath id="mo-${id}"><path d="${d}"/></clipPath><path d="${d}" fill="url(#kg-${base})"/>`
    + `<g clip-path="url(#mo-${id})">${zones.map(([c, zd, x = '']) => `<path d="${zd}" fill="${c.startsWith('#') ? c : `url(#kg-${c})`}" ${x}/>`).join('')}</g>`
    + `<path d="${d}" fill="none" stroke="${stroke}" stroke-width="${w}" stroke-linejoin="round"/>`;
  const at = (x, y, s, inner) => `<g transform="translate(${x} ${y}) scale(${s})">${inner}</g>`;

  /* ---------- dibujos elegidos por la dueña (02-12; boceto en docs/pruebas-pantallas/boceto-medicion-2.js) ----------
     niña o niño D (UNA figura entera, cabeza de tamaño intermedio), plátano curvo, goma blanca de lado redondo con funda de
     papel fina y lápiz en perspectiva */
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
  const platano1 = (cara) => { // grosor intermedio; el tallo nace del mismo cuerpo (dueña, 24-12)
    const d = 'M15 9Q14 5 18 4L23 3Q26 3 26 7Q26 19 32 28Q45 47 72 48Q81 48 87 43Q92 40 94 45Q97 60 76 70Q46 80 25 59Q8 41 17 22Q18 16 15 9Z';
    return `<ellipse cx="56" cy="79" rx="34" ry="3.6" fill="#3a2a5a" opacity=".14"/><g transform="translate(-4.6 -1) scale(1.08)">` + gel(P(d), 'amarillo', 2) + `<clipPath id="plcl"><path d="${d}"/></clipPath><linearGradient id="plve" x1="0" y1="0" x2=".25" y2="1"><stop offset="0" stop-color="#7cc142"/><stop offset=".45" stop-color="#7cc142" stop-opacity=".75"/><stop offset="1" stop-color="#7cc142" stop-opacity="0"/></linearGradient>`
      + `<g clip-path="url(#plcl)"><rect x="6" y="0" width="30" height="33" fill="url(#plve)"/><path d="M10 0H30V7Q20 9 10 10ZM87 36H100V51Q92 50 87 43Z" fill="#7a4a24"/>` + ln('M23 25Q30 54 62 59Q80 60 92 51', PAL.amarillo[3], 1.7, 'opacity=".5"') + `</g><path d="${d}" fill="none" stroke="${PAL.amarillo[3]}" stroke-width="2" stroke-linejoin="round"/>` + arc('M19 35Q19 46 28 55', 2.8, .75)
      + (cara ? `<g transform="translate(51 64.5) rotate(10) scale(1.5)">${face(0, 1)}</g>` : '') + '</g>'; };
  const goma1b = (cara) => // de frente, blanca, con el lado redondo a la vista y la funda de papel fina (como la goma 2)
    `<ellipse cx="42" cy="48" rx="34" ry="3.4" fill="#3a2a5a" opacity=".14"/>` + gel(P('M8 10H58Q76 10 76 27Q76 44 58 44H8Q4 44 4 40V14Q4 10 8 10Z'), 'blanco', 1.5)
    + `<path d="M8 9.2H46V44.8H8Q3.4 44.8 3.4 40.2V13.8Q3.4 9.2 8 9.2Z" fill="url(#kg-azul)" stroke="${PAL.azul[3]}" stroke-width="1"/>` + `<path d="M9 12.6H42" stroke="#fff" stroke-width="1.4" stroke-linecap="round" opacity=".6"/>`
    + `<rect x="9" y="20" width="31" height="14" rx="3" fill="#fff" opacity=".92"/>` + arc('M52 15Q64 14 70 20', 1.8, .8)
    + (cara ? `<g transform="translate(24.5 27)">${face(0, 1.2)}</g>` : tx(24.5, 30.5, 8.5, 'GOMA', PAL.azul[3]));
  const lapiz2 = (cara) => { // en perspectiva: cruzado en diagonal; se ve un lado y el final de la goma como un óvalo
    const k = 'rotate(-14 56 30)';
    return `<ellipse cx="56" cy="50" rx="46" ry="3" fill="#3a2a5a" opacity=".14"/><g transform="${k}">`
      + `<path d="M8 22L12 20H86V40H12L8 38Z" fill="url(#kg-amarillo)" stroke="${PAL.amarillo[3]}" stroke-width="1.2"/><path d="M12 27H86V33H12Z" fill="#ffe27a"/><path d="M12 33H86V40H12Z" fill="${PAL.amarillo[2]}" opacity=".5"/>`
      + gl(R(12, 19.5, 10, 21, 1), 'plata', 1.1) + gel(P('M12 20.5V39.5Q2 39.5 2 30Q2 20.5 12 20.5Z'), 'rosa', 1.2) + `<ellipse cx="5" cy="30" rx="2.6" ry="8.6" fill="#ffd0e4" opacity=".8"/>`
      + `<path d="M86 20L108 30L86 40Z" fill="url(#kg-crema)" stroke="${PAL.crema[3]}" stroke-width="1"/><path d="M100 27.3L108 30L100 32.7Z" fill="#3a3248"/>`
      + arc('M26 22H78', 1.4, .8) + (cara ? `<g transform="translate(56 30)">${face(0, 1.2)}</g>` : '') + '</g>'; };
  const nGx = () => typeof gx === 'function' ? gx('a', 'o') : 'o'; // niña o niño según quien juega

  const O = {
    /* ---------- cosas chicas (se miden en centímetros) ---------- */
    cuaderno: { w: 84, h: 104, real: 28, dim: 'h', d: () => sombra(44, 101, 34)
      + gl(R(14, 8, 66, 90, 6), 'crema', 1) + gl(R(10, 4, 66, 92, 7), 'azul', 1.4)
      + `<rect x="10" y="74" width="66" height="9" fill="#fff" opacity=".35"/>` // elástico
      + gl(R(26, 20, 40, 22, 6), 'blanco', 1) + ln('M32 28H60M32 35H52', PX.azul[2], 2)
      + arc('M18 10Q30 7 46 8', 2.2, .7)
      + Array.from({ length: 9 }, (_, i) => `<path d="M6 ${12 + i * 9.5}q-4 3 0 6h9" fill="none" stroke="${PX.plata[3]}" stroke-width="3.6" stroke-linecap="round"/><path d="M6 ${12 + i * 9.5}q-4 3 0 6h9" fill="none" stroke="${PX.plata[1]}" stroke-width="1.8" stroke-linecap="round"/>`).join('')
      + at(46, 58, 2.6, face(0, 1)) },
    goma: { w: 82, h: 52, real: 6, dim: 'w', d: () => goma1b(true) },
    /* clip: el alambre con sus tres vueltas (adentro a la izquierda, al medio a la derecha y afuera a la izquierda) */
    clip: { w: 96, h: 36, real: 3.5, dim: 'w', d: () => { const d = 'M68 21H22A3.5 3.5 0 0 1 22 14H82A7 7 0 0 1 82 28H14A10 10 0 0 1 14 8H72';
      return sombra(48, 34, 40) + ln(d, PX.lila[3], 5.6) + ln(d, PX.lila[1], 3.4) + ln('M20 9.2H60M30 26.8H70', '#fff', 1.1, 'opacity=".85"'); } },
    mano: { w: 72, h: 100, real: 15, dim: 'h', d: () => { const d = 'M24 98C23 88 18 81 15 74C11 68 4 61 2 55C0 49 5 45 9 48C13 51 16 56 18 58L17 26C17 19 26 19 26 26L26.5 49L27 18C27 11 36 11 36 18L36.5 49L37 23C37 16 46 16 46 23L46 50L47 35C47 28 55 28 55 35L55 64C55 76 52 86 50 98Z';
      return sombra(37, 98, 18) + uni('mano', d, 'piel', [['#ffffff', 'M0 0H72V100H0Z', 'opacity="0"']], 1.4)
        + ln('M26.5 49V40M36.5 49V40M46 50V42', PX.piel[3], 1, 'opacity=".55"') + ln('M20 60q3 2 6 0M30 57q3 2 6 0M40 59q3 2 6 0', PX.piel[3], 1, 'opacity=".5"')
        + [[21.5, 23], [31.5, 15], [41.5, 20], [51, 32]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="2.6" ry="2.2" fill="#fff" opacity=".7"/>`).join('')
        + arc('M20 30V44', 1.4, .6) + arc('M30 22V40', 1.4, .6); } },
    hoja: { w: 80, h: 104, real: 28, dim: 'h', d: () => sombra(42, 101, 34)
      + gl(P('M8 4H58L74 20V98H8Z'), 'blanco', 1.4) + `<path d="M58 4V20H74Z" fill="${PX.blanco[2]}" stroke="${PX.blanco[3]}" stroke-width="1.2" stroke-linejoin="round"/>`
      + Array.from({ length: 8 }, (_, i) => ln(`M10 ${30 + i * 8.5}H72`, '#9fd0ff', 1.2)).join('') + ln('M20 6V96', '#ff9aa8', 1.4)
      + arc('M14 10H44', 2, .9) + at(46, 58, 1.5, face(0, 1)) },
    cuchara: { w: 104, h: 40, real: 15, dim: 'w', d: () => sombra(54, 37, 44)
      + gl(P('M9 15Q2 15 2 20Q2 25 9 25L58 23.5C64 23.5 64 34 80 34C95 34 101 27 101 20C101 13 95 6 80 6C64 6 64 16.5 58 16.5Z'), 'plata', 1.4)
      + `<ellipse cx="82" cy="20" rx="14" ry="9" fill="${PX.plata[2]}" opacity=".35"/>` + arc('M70 11Q78 8 88 9', 1.8, .9) + arc('M8 18H50', 1.4, .8)
      + at(82, 21, 1.1, face(0, 1)) },
    zapato: { w: 104, h: 60, real: 20, dim: 'w', d: () => sombra(52, 57, 46)
      + gl(P('M10 46V20Q10 10 20 10H34Q40 10 43 16Q48 26 62 29L86 33Q99 36 99 46Z'), 'rojo', 1.4)
      + gl(P('M74 31L86 33Q99 36 99 46H80Q76 38 74 31Z'), 'blanco', 1)
      + gl(R(5, 44, 97, 11, 5.5), 'blanco', 1.3) + ln('M8 50H98', PX.blanco[2], 1)
      + [[41.5, 15.5, 35], [45.5, 21, 38.5], [51, 25.4, 44], [58, 28.6, 51]].map(([x, y, x2], i) => ln(`M${x} ${y}L${x2} ${y + 6.4}`, PX.blanco[3], 3.4) + ln(`M${x} ${y}L${x2} ${y + 6.4}`, '#fff', 2.2)).join('')
      + gl(R(9, 12, 8, 14, 4), 'amarillo', 1) + arc('M20 14Q24 12.4 32 12.6', 1.8, .8) + at(28, 34, 1.3, face(0, 1)) },
    platano: { w: 104, h: 82, real: 18, dim: 'w', d: () => platano1(true) },
    lapiz: { w: 112, h: 60, real: 17, dim: 'w', d: () => lapiz2(true) },

    /* ---------- cosas grandes (se miden en metros) ---------- */
    puerta: { w: 72, h: 120, real: 200, dim: 'h', d: () => sombra(36, 118, 34)
      + gl(R(2, 2, 68, 117, 4), 'cafe', 1.4) + gl(R(8, 8, 56, 111, 3), 'naranja', 1.4)
      + gl(R(15, 15, 42, 38, 5), 'naranja', 1) + gl(R(15, 62, 42, 48, 5), 'naranja', 1)
      + `<rect x="20" y="20" width="32" height="28" rx="4" fill="#cdeeff" stroke="${PX.naranja[3]}" stroke-width="1"/>` + arc('M23 24Q28 22 34 23', 1.4, .9)
      + gl(C(53, 60, 3.6), 'amarillo', 1) + gl(R(41, 58, 13, 4.4, 2.2), 'amarillo', 1) // manilla
      + arc('M12 12V40', 2, .55) + at(36, 85, 2.4, face(0, 1)) },
    bus: { w: 170, h: 84, real: 1000, dim: 'w', d: () => sombra(86, 81, 80)
      + gl(P('M8 18Q8 8 18 8H140Q152 8 158 18L164 34Q166 38 166 44V64Q166 70 160 70H14Q8 70 8 64Z'), 'amarillo', 1.6)
      + `<rect x="8" y="50" width="158" height="5" fill="${PX.oscuro[1]}" opacity=".75"/>`
      + [0, 1, 2, 3].map(i => `<rect x="${16 + i * 26}" y="16" width="21" height="22" rx="4" fill="#cdeeff" stroke="${PX.amarillo[3]}" stroke-width="1.2"/>` + arc(`M${19 + i * 26} 20H${28 + i * 26}`, 1.4, .9)).join('')
      + `<path d="M136 14H148Q153 14 156 20L162 36H136Z" fill="#cdeeff" stroke="${PX.amarillo[3]}" stroke-width="1.2"/>`
      + gl(R(122, 16, 11, 38, 3), 'naranja', 1) + ln('M127.5 18V52', PX.naranja[3], 1)
      + gl(C(161, 58, 3.4), 'blanco', 1) + gl(R(4, 56, 8, 6, 2), 'rojo', .8)
      + [36, 138].map(x => gl(C(x, 70, 12), 'oscuro', 1.4) + gl(C(x, 70, 5), 'plata', 1)).join('')
      + arc('M14 12Q30 9 60 10', 2.4, .7) + at(146, 46, 1.3, face(0, 1)) },
    /* cama (dueña, 02-12: eran puras formas encimadas): el marco de madera es UNA pieza (cabecera, baranda, pie y patas) y la
       ropa de cama es otra (colchón, almohada y plumón de un solo contorno, con la almohada pintada adentro) */
    cama: { w: 150, h: 88, real: 200, dim: 'w', d: () => { const marco = 'M4 82V18Q4 8 13 8Q22 8 22 18V54H130V42Q130 36 138 36Q146 36 146 42V82H139V64H29V82Z';
      const ropa = 'M22 57V40Q22 30 32 30Q44 28 50 34Q54 38 62 36Q96 30 132 38V58Q130 66 122 66Q92 64 62 66Q40 68 22 62Z';
      return sombra(76, 84, 70) + gl(P(marco), 'cafe', 1.5) + arc('M9 16V72', 2, .5) + arc('M141.5 45V74', 1.6, .45)
        + uni('cama', ropa, 'azul', [['blanco', 'M0 0H60V70H0Z'], ['azul', 'M56 30Q62 46 55 70H140V20H60Z']], 1.4, PX.azul[3])
        + ln('M56.5 35Q61 48 56.5 65.6', PX.azul[3], 1.3) + ln('M24 56Q40 60 55 58.5', PX.blanco[3], 1.1) + ln('M30 36Q40 32 49 37', '#fff', 1.5, 'opacity=".85"') + ln('M70 41Q96 36 124 42', '#fff', 1.5, 'opacity=".55"')
        + [[78, 46], [98, 44], [118, 48], [86, 58], [108, 58]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.6" fill="#fff" opacity=".55"/>`).join('')
        + at(39.5, 46, 1.35, face(0, 1)); } }, // la cara en la almohada (dueña, 23-12: sin ojos se veía rara; en la frazada quedaba perdida)
    arbol: { w: 110, h: 140, real: 500, dim: 'h', d: () => { // UNA silueta: copa y tronco con un solo contorno
      const d = 'M48 136C50 122 50 108 48 96C36 100 18 96 12 84C2 80 2 62 12 56C6 44 14 28 28 28C30 12 48 4 60 10C72 4 90 12 90 28C104 30 110 46 102 58C110 66 106 84 94 88C88 98 74 100 62 96C60 108 60 122 64 136Z';
      return sombra(56, 136, 30) + uni('arbol', d, 'hoja', [['cafe', 'M47.4 97.5Q55 101.5 62.6 97.5L70 140H40Z']], 1.6, '#2f6a1e')
        + ln('M48 97Q55 101.5 62 97', '#2f6a1e', 1.6)
        + [[30, 50], [78, 44], [58, 84], [26, 74], [86, 72]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="4" fill="url(#kg-rojo)" stroke="${PX.rojo[3]}" stroke-width=".8"/>` + dot(x - 1.2, y - 1.4, .9)).join('')
        + arc('M22 40Q28 30 40 30', 2.4, .7) + at(56, 58, 1.8, face(0, 1)); } },
    pizarra: { w: 160, h: 100, real: 300, dim: 'w', d: () => sombra(80, 97, 70)
      + gl(R(4, 4, 152, 84, 6), 'cafe', 1.4) + gl(R(11, 11, 138, 70, 3), 'tabla', 1.2)
      + `<text x="44" y="46" text-anchor="middle" font-family="'Baloo 2',Arial,sans-serif" font-weight="800" font-size="20" fill="#fff" opacity=".9">1 + 1</text>`
      + ln('M86 34Q98 26 110 34T134 34', '#fff', 2, 'opacity=".8"') + ln('M24 62H64', '#ffe680', 2, 'opacity=".8"')
      + `<path d="M118 52l3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1z" fill="#ffd6e8" opacity=".9"/>`
      + gl(R(18, 86, 124, 7, 3.5), 'cafe', 1.2) + gl(R(40, 82, 14, 5, 2.5), 'blanco', .8) + gl(R(60, 82, 12, 5, 2.5), 'amarillo', .8) + gl(R(108, 81, 18, 7, 2), 'azul', .8)
      + arc('M16 16Q40 13 70 14', 2, .35) },

    /* ---------- lugares grandes: con su forma (en perspectiva) ---------- */
    patio: { w: 180, h: 100, real: 2000, dim: 'w', d: () => `<rect x="0" y="0" width="180" height="40" rx="10" fill="url(#mo-cielo)"/>`
      + gl(R(6, 16, 168, 26, 4), 'salmon', 1.2) + Array.from({ length: 7 }, (_, i) => `<rect x="${12 + i * 23}" y="22" width="16" height="12" rx="2" fill="#cdeeff" stroke="${PX.salmon[3]}" stroke-width="1"/>`).join('')
      + gl(P('M2 98L26 40H154L178 98Z'), 'crema', 1.4) + ln('M48 40L36 98M90 40V98M132 40L144 98M14 70H166', PX.crema[2], 1)
      + [[88, 88, '1'], [88, 76, '2'], [81, 64, '3'], [95, 64, '4'], [88, 53, '5']].map(([x, y, n]) => `<rect x="${x - 6.5}" y="${y - 5.5}" width="13" height="11" rx="1.5" fill="none" stroke="#ff8cbf" stroke-width="1.6"/><text x="${x}" y="${y + 3.5}" text-anchor="middle" font-family="Arial" font-weight="800" font-size="8" fill="#ff8cbf">${n}</text>`).join('')
      + gl(R(122, 72, 32, 5, 2), 'cafe', 1) + gl(R(126, 77, 4, 8, 1), 'cafe', .8) + gl(R(146, 77, 4, 8, 1), 'cafe', .8)
      + gl(C(46, 80, 6), 'rojo', 1) + arc('M43 77Q45 75 48 76', 1, .9) },
    cancha: { w: 180, h: 100, real: 4000, dim: 'w', d: () => `<rect x="0" y="0" width="180" height="34" rx="10" fill="url(#mo-cielo)"/>`
      + gl(P('M2 96L30 22H150L178 96Z'), 'pasto', 1.4)
      + [0, 1, 2].map(i => `<path d="M${30 + i * 40 + 8} 22L${2 + i * 58 + 19.33} 96L${2 + (i + .5) * 58 + 19.33} 96L${30 + (i + .5) * 40 + 8} 22Z" fill="#fff" opacity=".1"/>`).join('')
      + ln('M10 90L34 26H146L170 90Z', '#fff', 1.8) + ln('M90 26V90', '#fff', 1.6) + `<ellipse cx="90" cy="56" rx="17" ry="9" fill="none" stroke="#fff" stroke-width="1.6"/>`
      + ln('M24 50L30 70H44L38 50M156 50L150 70H136L142 50', '#fff', 1.4)
      + gl(P('M14 44V60L22 64V48Z'), 'blanco', 1) + gl(P('M166 44V60L158 64V48Z'), 'blanco', 1)
      + gl(C(100, 66, 4), 'blanco', 1) + `<path d="M98 64l2-1 2 1-.6 2h-2.8z" fill="#4a4060"/>` },
    pasillo: { w: 130, h: 110, real: 1500, dim: 'w', d: () => gl(R(2, 2, 126, 106, 6), 'crema', 1.2)
      + `<path d="M2 108L48 62H82L128 108Z" fill="url(#kg-azul)" stroke="${PX.azul[3]}" stroke-width="1.2"/>`
      + ln('M65 62V108M56 62L36 108M74 62L94 108M30 80H100M17 93H113', PX.azul[0], 1, 'opacity=".7"')
      + `<path d="M2 2L48 40H82L128 2Z" fill="#fffef6" stroke="${PX.crema[2]}" stroke-width="1"/>`
      + gl(R(48, 40, 34, 22, 1.5), 'vainilla', 1) + `<rect x="56" y="43" width="18" height="12" rx="2" fill="#cdeeff" stroke="${PX.vainilla[3]}" stroke-width="1"/>`
      + gl(P('M12 30L28 40V86L12 96Z'), 'naranja', 1) + gl(C(25, 64, 1.6), 'amarillo', .6) + gl(P('M118 30L102 40V86L118 96Z'), 'verde', 1) + gl(C(105, 64, 1.6), 'amarillo', .6)
      + gl(P('M34 46L42 51V74L34 79Z'), 'rosa', .9) + gl(P('M96 46L88 51V74L96 79Z'), 'lila', .9)
      + [[65, 12, 14], [65, 28, 8]].map(([x, y, w]) => `<rect x="${x - w}" y="${y}" width="${w * 2}" height="3" rx="1.5" fill="#fff6b8" stroke="${PX.vainilla[3]}" stroke-width=".6"/>`).join('') },
    piscina: { w: 180, h: 100, real: 2500, dim: 'w', d: () => `<rect x="0" y="0" width="180" height="36" rx="10" fill="url(#mo-cielo)"/>`
      + gl(P('M2 98L24 26H156L178 98Z'), 'blanco', 1.4) + gl(P('M14 90L32 32H148L166 90Z'), 'agua', 1.4)
      + [0, 1, 2].map(i => { const t = (i + 1) / 4, xl = 32 - 18 * 0, y0 = 32, y1 = 90;
        return ln(`M${32 + 116 * t} ${y0}L${14 + 152 * t} ${y1}`, '#ff4d64', 1.8, 'stroke-dasharray="3 3"'); }).join('')
      + [44, 60, 76].map(y => ln(`M${30 - (y - 32) * .3} ${y}q6 -3 12 0t12 0`, '#fff', 1.2, 'opacity=".8"')).join('')
      + ln('M150 26V12M162 26V12M150 16H162M150 21H162', PX.plata[3], 2.2) + ln('M150 26V12M162 26V12', PX.plata[0], 1)
      + `<g transform="translate(124 70)"><ellipse rx="10" ry="5" fill="url(#kg-rosa)" stroke="${PX.rosa[3]}" stroke-width="1"/><ellipse rx="4.4" ry="2.2" fill="url(#kg-agua)"/></g>` },

    /* ---------- referencias de tamaño ---------- */
    /* niña o niño de 2° básico (más o menos 1 m 20): UNA sola silueta (cabeza, cuerpo, brazos y piernas juntos) */
    /* niña o niño de referencia (1 m 20): el D elegido, de cabeza a pies */
    nino: { w: 70, h: ALTO.pie(true) - ALTO.top(true) + 6, real: 120, dim: 'h', d: () => `<g transform="translate(0 ${-(ALTO.top(true) - 2)})">${ninoD(nGx(), false, true)}</g>` },
    /* el metro: una vara de 1 m con sus rayas (cada 10 cm) */
    metro: { w: 22, h: 106, real: 100, dim: 'h', d: () => sombra(11, 104, 10) + gl(R(4, 2, 14, 102, 3), 'amarillo', 1.3)
      + Array.from({ length: 11 }, (_, i) => ln(`M4 ${104 - i * 10.2}h${i % 5 ? 5 : 8}`, PX.amarillo[3], 1.2)).join('') + arc('M8 6V50', 1.6, .7) },
  };

  const NAME = { cuaderno: ['un cuaderno', 'cuaderno'], goma: ['una goma', 'goma'], clip: ['un clip', 'clip'], mano: ['tu mano', 'mano'], hoja: ['una hoja', 'hoja'],
    cuchara: ['una cuchara', 'cuchara'], zapato: ['tu zapato', 'zapato'], platano: ['un plátano', 'plátano'], lapiz: ['un lápiz', 'lápiz'],
    puerta: ['la puerta', 'puerta'], bus: ['un bus', 'bus'], cama: ['una cama', 'cama'], arbol: ['un árbol', 'árbol'], pizarra: ['la pizarra', 'pizarra'],
    patio: ['el patio', 'patio'], cancha: ['una cancha', 'cancha'], pasillo: ['el pasillo', 'pasillo'], piscina: ['una piscina', 'piscina'] };
  const CHICAS = ['cuaderno', 'goma', 'clip', 'mano', 'hoja', 'cuchara', 'zapato', 'platano', 'lapiz'];
  const GRANDES = ['puerta', 'bus', 'cama', 'arbol', 'pizarra', 'patio', 'cancha', 'pasillo', 'piscina'];

  const svg = (w, h, inner, cls = '', x0 = 0, y0 = 0) => `<svg viewBox="${x0} ${y0} ${w} ${h}" class="grp mg ${cls}" style="--vw:${Math.round(w)};--vh:${Math.round(h)}">${DEFS}${XDEFS}${inner}</svg>`;
  /* un dibujo solo, en su caja */
  const one = (k, cls = '') => svg(O[k].w, O[k].h, O[k].d(), 'mob ' + cls);
  /* a escala entre ellas (pendiente 24, el método del peso ya aprobado): todas en una caja de 100 × 100 y comparadas por superficie.
     El tamaño sale del largo real en cm, suavizado (con el tamaño de verdad, el clip al lado del bus no se vería) */
  const escala = (k, cls = '') => { const o = O[k], z = Math.max(0, Math.min(1, (Math.log10(o.real) - .5) / 2.3));
    const s = Math.min(94 / o.w, 94 / o.h, 68 * (.42 + .58 * z) / Math.sqrt(o.w * o.h));
    return svg(100, 100, `<g transform="translate(${(50 - o.w * s / 2).toFixed(1)} ${(97 - o.h * s).toFixed(1)}) scale(${s.toFixed(3)})">${o.d()}</g>`, 'mob ' + cls); };
  /* el dibujo dentro de otro svg, escalado para que su largo real mida «px» unidades por cm */
  const place = (k, x, yBase, s) => `<g class="mo-${k}" transform="translate(${x} ${yBase - O[k].h * s}) scale(${s})">${O[k].d()}</g>`;

  /* ---------- escenas: la cosa junto a algo que da el tamaño (pendiente 48) ----------
     modo 'A' (recomendado): lo chico junto a una regla de 30 cm (de pie si es alto) y lo grande junto a ti y a un metro,
       a escala de verdad; los lugares (patio, cancha, pasillo, piscina) llevan a la niña o el niño adentro, chiquitito.
     modo 'B': siempre junto a ti y al metro; lo chico, además, en una lupa sobre la regla.
     modo 'C': la cosa sola y grande (la referencia sale recién como pista). */
  const FONT = `font-family="'Baloo 2',Arial,sans-serif" font-weight="800"`;
  const tx = (x, y, sz, t, c = '#2b2d6e', a = 'middle') => `<text x="${x}" y="${y}" text-anchor="${a}" ${FONT} font-size="${sz}" fill="${c}" stroke="#fff" stroke-width="${sz / 5}" paint-order="stroke">${t}</text>`;
  const LUGAR = ['patio', 'cancha', 'pasillo', 'piscina'];
  /* regla de 30 cm (u unidades por cm), acostada o de pie; números cada 5 */
  function regla30(x, y, u, vert = false, n = 30) {
    const L = n * u, Wd = Math.max(16, Math.min(34, u * 1.6)), c = PX.amarillo[3]; // grosor con tope: con reglas cortas no se pone gorda
    let g = vert ? gl(R(x, y - L - 6, Wd, L + 12, 4), 'amarillo', 1.2) : gl(R(x - 6, y, L + Wd * 1.3 + 8, Wd, 4), 'amarillo', 1.2);
    for (let i = 0; i <= n; i++) { const t = i % 5 ? Wd * .26 : Wd * .46;
      g += vert ? ln(`M${x + Wd} ${y - i * u}h${-t}`, c, i % 5 ? .8 : 1.2) : ln(`M${x + i * u} ${y}v${t}`, c, i % 5 ? .8 : 1.2);
      if (i % (n > 15 ? 10 : 5) === 0) g += vert ? `<text x="${x + Wd * .32}" y="${y - i * u + Wd * .2}" text-anchor="middle" ${FONT} font-size="${Wd * .48}" fill="${c}">${i}</text>`
        : `<text x="${x + i * u}" y="${y + Wd * .88}" text-anchor="middle" ${FONT} font-size="${Wd * .48}" fill="${c}">${i}</text>`; }
    return g + (vert ? '' : `<text x="${x + L + Wd * .75}" y="${y + Wd * .88}" text-anchor="middle" ${FONT} font-size="${Wd * .42}" fill="${c}">cm</text>`);
  }
  const sz = k => { const o = O[k], s = o.real / o[o.dim]; return { s, wcm: o.w * s, hcm: o.h * s }; }; // cm por unidad, ancho y alto en cm
  function escena(k, modo = 'C', { tu = 'Tú', medida = false } = {}) {
    const o = O[k], { s, wcm, hcm } = sz(k), chica = CHICAS.includes(k);
    if (modo === 'C') return svg(o.w + 8, o.h + 8, `<g transform="translate(4 4)">${o.d()}</g>`, 'mob esc escC');
    if (chica && modo === 'A') {
      /* la regla justa para la cosa (10, 15, 20 o 30 cm): así la goma o el clip no quedan perdidos en una regla larga */
      const n = [10, 15, 20, 30].find(v => v >= (o.dim === 'h' ? hcm : wcm) + 3) || 30, u = 240 / n; // unidades por cm
      if (o.dim === 'h') { // de pie junto a una regla de pie
        const W = 30 + wcm * u + 12 + (medida ? 76 : 0), H = n * u + 22, yb = H - 8, xm = 34 + wcm * u + 10, ym = yb - hcm * u + 4;
        /* medida: una llave punteada con el largo de verdad (el cuaderno universitario mide unos 28 cm de alto) */
        const llave = medida ? `<path d="M${xm - 4} ${ym}H${xm}V${yb - 4}H${xm - 4}" fill="none" stroke="#ff4d64" stroke-width="2" stroke-dasharray="4 3"/>` + tx(xm + 32, (ym + yb) / 2 + 7, 22, `${o.real} cm`, '#d42645') : '';
        return svg(W, H, regla30(4, yb, u, true, n) + place(k, 34, yb, s * u) + llave, 'mob esc escA');
      }
      const W = n * u + 30 + Math.min(34, u * 1.6) * 1.4, oh = hcm * u, H = oh + Math.max(16, Math.min(34, u * 1.6)) + 14, yb = oh + 6;
      return svg(W, H, place(k, 12, yb, s * u) + regla30(12, yb + 2, u, false, n), 'mob esc escA');
    }
    /* junto a ti y al metro (y a la cosa, a escala) */
    if (LUGAR.includes(k)) {
      const W = o.w, H = o.h, kh = H * .3, ks = kh / O.nino.h, ms = kh * (100 / 120) / O.metro.h;
      return svg(W + 4, H + 14, `<g transform="translate(2 2)">${o.d()}${place('nino', W * .74, H - 4, ks)}${place('metro', W * .74 + O.nino.w * ks + 2, H - 4, ms)}</g>`
        + tx(W * .74 + O.nino.w * ks / 2 + 2, H + 13, 8, tu) + tx(W * .74 + O.nino.w * ks + 2 + O.metro.w * ms / 2 + 2, H + 13, 8, '1 m'), 'mob esc escA');
    }
    const H0 = 150, kidcm = 120, top = Math.max(hcm, kidcm, 100);
    let u = H0 / top; const gap = 10;
    const kw = O.nino.w * (kidcm / O.nino.h) * u, mw = O.metro.w * (100 / O.metro.h) * u;
    let ow = wcm * u, oh = hcm * u;
    let lupa = '';
    if (chica) { // modo B: la cosa a escala (chiquitita) y en la lupa, grande sobre la regla
      const R0 = 46, cx = kw + mw + gap * 2 + Math.max(ow, 6) + R0 + 18, cy = H0 - R0 - 6, fit = Math.min(1.5 * R0 / o.w, 1.1 * R0 / o.h);
      lupa = `<path d="M${kw + mw + gap * 2 + ow / 2} ${H0 - oh - 2}L${cx - R0 * .8} ${cy + R0 * .3}" stroke="#7a5ce0" stroke-width="1.6" stroke-dasharray="3 3"/>`
        + `<circle cx="${cx}" cy="${cy}" r="${R0}" fill="#fff" stroke="#7a5ce0" stroke-width="4"/>` + place(k, cx - o.w * fit / 2, cy + o.h * fit / 2, fit)
        + `<path d="M${cx + R0 * .7} ${cy + R0 * .7}l14 14" stroke="#7a5ce0" stroke-width="8" stroke-linecap="round"/>`;
      const W = cx + R0 + 22;
      return svg(W, H0 + 16, place('nino', 0, H0, kidcm / O.nino.h * u) + place('metro', kw + gap, H0, 100 / O.metro.h * u) + place(k, kw + mw + gap * 2, H0, s * u) + lupa
        + tx(kw / 2, H0 + 14, 11, tu) + tx(kw + gap + mw / 2, H0 + 14, 11, '1 m'), 'mob esc escB');
    }
    const W0 = 300; if (kw + mw + ow + gap * 2 > W0) { const f = (W0 - kw - mw - gap * 2) / ow; ow *= f; oh *= f; } // muy ancha: la cosa se achica un poco
    const W = kw + mw + ow + gap * 2 + 4, H = Math.max(H0, oh) + 16, yb = H - 16;
    return svg(W, H, place('nino', 0, yb, kidcm / O.nino.h * u) + place('metro', kw + gap, yb, 100 / O.metro.h * u) + place(k, kw + mw + gap * 2, yb, ow / o.w)
      + tx(kw / 2, yb + 14, 11, tu) + tx(kw + gap + mw / 2, yb + 14, 11, '1 m'), 'mob esc esc' + modo);
  }
  /* medidor de estatura de pared (cada 10 cm de un color), con la niña o el niño al lado: el metro en rojo y su alto en verde */
  function medidor({ alto = 120 } = {}) {
    const U = .8, yb = 132, X = 58, cols = ['#ffd6e8', '#ffe8b0', '#d2f7e8', '#d2ebff', '#e9e0ff'], t = ALTO.top(true), b = ALTO.pie(true), sc = alto * U / (b - t);
    let g = `<rect x="${X - 2}" y="${yb - 150 * U - 2}" width="38" height="${150 * U + 2}" rx="4" fill="#fff" stroke="#c7c9f0" stroke-width="1.4"/>`;
    for (let i = 0; i < 15; i++) g += `<rect x="${X}" y="${yb - (i + 1) * 10 * U}" width="34" height="${10 * U}" fill="${cols[i % 5]}" stroke="#fff" stroke-width=".6"/>` + `<text x="${X + 30}" y="${yb - i * 10 * U - 2}" text-anchor="end" ${FONT} font-size="6.4" fill="#8f97b8">${(i + 1) * 10}</text>`;
    g += `<rect x="${X}" y="${yb - 100 * U - 1.6}" width="34" height="3.2" fill="#ff4d64"/>` + tx(X + 40, yb - 100 * U + 5, 13, '1 m', '#d42645', 'start');
    g += `<g transform="translate(-4 ${yb - b * sc}) scale(${sc.toFixed(3)})">${ninoD(nGx(), false, true)}</g>`;
    g += ln(`M8 ${yb - alto * U}H${X + 36}`, '#45a826', 1.8, 'stroke-dasharray="4 3"') + tx(X + 40, yb - alto * U + 5, 13, 'tú', '#2a7414', 'start');
    return svg(X + 64, yb + 6, g, 'mob esc escM', 0, yb - 150 * U - 8);
  }
  /* la puerta (2 m) con una huincha de verdad (caja con su botón, cinta con rayas y gancho arriba) y una llave punteada */
  function huinchaPuerta() {
    const yb = 126, pu = O.puerta, sc = 120 / pu.h, X = 84, top = yb - 120;
    let g = place('puerta', 4, yb, sc);
    g += `<rect x="${X}" y="${top}" width="7" height="${120 - 14}" fill="url(#kg-amarillo)" stroke="${PX.amarillo[3]}" stroke-width=".8"/>`
      + Array.from({ length: 21 }, (_, i) => ln(`M${X} ${yb - 14 - i * (106 / 20)}h${i % 5 ? 2.4 : 4.4}`, PX.amarillo[3], .7)).join('')
      + `<path d="M${X - 1} ${top}h9v3h-9z" fill="url(#kg-plata)" stroke="${PX.plata[3]}" stroke-width=".7"/>`
      + gl(R(X - 9, yb - 18, 26, 18, 6), 'amarillo', 1.3) + `<circle cx="${X + 4}" cy="${yb - 9}" r="5.4" fill="url(#kg-plata)" stroke="${PX.plata[3]}" stroke-width=".8"/><circle cx="${X + 4}" cy="${yb - 9}" r="1.6" fill="${PX.plata[3]}"/>`
      + gl(R(X + 13, yb - 16, 6, 4, 1.5), 'rojo', .8) + arc(`M${X - 6} ${yb - 15}H${X + 2}`, 1.2, .8);
    g += `<path d="M${X + 26} ${top}V${yb}M${X + 22} ${top}H${X + 30}M${X + 22} ${yb}H${X + 30}" fill="none" stroke="#ff4d64" stroke-width="2" stroke-dasharray="4 3"/>`
      + tx(X + 70, yb - 66, 17, '2 metros', '#d42645') + tx(X + 74, yb - 50, 10, '(200 centímetros)', '#d42645');
    return svg(X + 120, yb + 8, g, 'mob esc escP', 0, top - 4);
  }
  /* la cosa SOLA y una línea punteada en lo que se mide (dueña, 02-12 y 24-12: lo que se muestra tiene que coincidir con lo que se
     pregunta; una niña y un metro al lado son otras dos medidas y confunden). txt: '¿?' al preguntar, la medida al acertar */
  /* BORDE: de dónde a dónde llega el dibujo de verdad (sin su sombra ni el margen de la caja): la línea mide la cosa, ni más ni menos */
  const BORDE = { puerta: [2, 119], cama: [4, 146], pizarra: [4, 156], arbol: [8, 136], bus: [8, 166], cuchara: [2, 101], zapato: [5, 102], platano: [8.4, 97.4], cuaderno: [4, 98], goma: [3, 76.6], lapiz: [0, 130] };
  function cota(k, txt = '¿?') {
    /* el lápiz se mide acostado: el inclinado haría que la línea mida su sombra y no su largo */
    const o = k === 'lapiz' ? { w: 130, h: 34, dim: 'w', d: () => sombra(65, 31, 56) + `<g transform="translate(0 15)">${MD.LONG.lapiz(130)}</g>` } : O[k], [b0, b1] = BORDE[k] || [0, o[o.dim]];
    const f = 130 / Math.max(o.w, o.h), w = o.w * f, h = o.h * f, c = txt === '¿?' ? '#6a45f0' : '#0f776b', ls = txt === '¿?' ? ['¿ ?'] : txt.split('|');
    const li = (raya, topes) => `<path d="${raya}${topes}" fill="none" stroke="#fff" stroke-width="5.4" stroke-linecap="round"/><path d="${raya}" fill="none" stroke="${c}" stroke-width="2.6" stroke-dasharray="5 4"/><path d="${topes}" fill="none" stroke="${c}" stroke-width="2.8" stroke-linecap="round"/>`;
    const dib = (x, y) => `<g transform="translate(${x.toFixed(1)} ${y}) scale(${f.toFixed(3)})">${o.d()}</g>`;
    if (o.dim === 'h') { const x = w + 14, y0 = 5 + b0 * f, y1 = 5 + b1 * f;
      return svg(w + 84, h + 10, dib(4, 5) + li(`M${x} ${y0}V${y1}`, `M${x - 6} ${y0}H${x + 6}M${x - 6} ${y1}H${x + 6}`) + ls.map((t, i) => tx(x + 11, (y0 + y1) / 2 + 6 + (i - (ls.length - 1) / 2) * 18, ls.length > 1 ? 14 : 19, t, c, 'start')).join(''), 'mob esc cota'); }
    const y = h + 17, W = Math.max(w + 8, 138), xi = (W - w) / 2, x0 = xi + b0 * f, x1 = xi + b1 * f;
    return svg(W, h + 34 + ls.length * 16, dib(xi, 5) + li(`M${x0} ${y}H${x1}`, `M${x0} ${y - 6}V${y + 6}M${x1} ${y - 6}V${y + 6}`) + ls.map((t, i) => tx((x0 + x1) / 2, y + 23 + i * 17, 18, t, c)).join(''), 'mob esc cota');
  }
  /* la referencia sola: tú y el metro (para «¿Qué mide más de 1 metro?») */
  const refMetro = (tu = 'Tú') => { const u = 150 / 120, kw = O.nino.w * u * 120 / O.nino.h, mw = O.metro.w * u * 100 / O.metro.h;
    return svg(kw + mw + 16 + 70, 166, place('nino', 0, 150, 120 / O.nino.h * u) + place('metro', kw + 10, 150, 100 / O.metro.h * u)
      + ln(`M${kw + mw + 14} ${150 - 125}h50`, '#ff4d64', 2, 'stroke-dasharray="4 3"') + tx(kw + mw + 44, 150 - 132, 13, '1 m') + tx(kw / 2, 164, 11, tu) + tx(kw + 10 + mw / 2, 164, 11, '1 m'), 'mob esc escR'); };

  return { O, PX, XDEFS, NAME, CHICAS, GRANDES, escena, cota, refMetro, medidor, huinchaPuerta, LUGAR, gl, ln, uni, at, sombra, svg, one, escala, place };
})();
