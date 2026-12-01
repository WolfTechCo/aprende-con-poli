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
  const { PAL, DEFS, P, C, E, R, arc, dot, face } = MG.KIT;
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

  const O = {
    /* ---------- cosas chicas (se miden en centímetros) ---------- */
    cuaderno: { w: 84, h: 104, real: 28, dim: 'h', d: () => sombra(44, 101, 34)
      + gl(R(14, 8, 66, 90, 6), 'crema', 1) + gl(R(10, 4, 66, 92, 7), 'azul', 1.4)
      + `<rect x="10" y="74" width="66" height="9" fill="#fff" opacity=".35"/>` // elástico
      + gl(R(26, 20, 40, 22, 6), 'blanco', 1) + ln('M32 28H60M32 35H52', PX.azul[2], 2)
      + arc('M18 10Q30 7 46 8', 2.2, .7)
      + Array.from({ length: 9 }, (_, i) => `<path d="M6 ${12 + i * 9.5}q-4 3 0 6h9" fill="none" stroke="${PX.plata[3]}" stroke-width="3.6" stroke-linecap="round"/><path d="M6 ${12 + i * 9.5}q-4 3 0 6h9" fill="none" stroke="${PX.plata[1]}" stroke-width="1.8" stroke-linecap="round"/>`).join('')
      + at(46, 58, 1.5, face(0, 1)) },
    goma: { w: 78, h: 44, real: 6, dim: 'w', d: () => sombra(39, 41, 32)
      + gl(P('M10 14L18 6H72L64 14Z'), 'azul', 1) + gl(P('M64 14L72 6V30L64 38Z'), 'azul', 1)
      + gl(P('M10 6Q10 6 10 6M30 6L22 14H10L18 6Z'), 'rosa', 1)
      + gl(R(6, 14, 58, 24, 5), 'azul', 1.3) + `<path d="M11 14H28V38H11Q6 38 6 33V19Q6 14 11 14Z" fill="url(#kg-rosa)" stroke="${PX.rosa[3]}" stroke-width="1.2"/>`
      + arc('M10 18Q16 16 24 17', 1.6, .8) + arc('M34 18H58', 1.6, .6) + at(46, 27, 1.25, face(0, 1)) },
    /* clip: el alambre con sus tres vueltas (adentro a la izquierda, al medio a la derecha y afuera a la izquierda) */
    clip: { w: 96, h: 36, real: 3.5, dim: 'w', d: () => { const d = 'M68 21H22A3.5 3.5 0 0 1 22 14H82A7 7 0 0 1 82 28H14A10 10 0 0 1 14 8H72';
      return sombra(48, 34, 40) + ln(d, PX.lila[3], 5.6) + ln(d, PX.lila[1], 3.4) + ln('M20 9.2H60M30 26.8H70', '#fff', 1.1, 'opacity=".85"'); } },
    mano: { w: 72, h: 100, real: 15, dim: 'h', d: () => { const d = 'M24 98C23 88 18 81 15 74C11 68 4 61 2 55C0 49 5 45 9 48C13 51 16 56 18 58L17 26C17 19 26 19 26 26L26.5 49L27 18C27 11 36 11 36 18L36.5 49L37 23C37 16 46 16 46 23L46 50L47 35C47 28 55 28 55 35L55 64C55 76 52 86 50 98Z';
      return sombra(37, 98, 18) + uni('mano', d, 'piel', [['#ffffff', 'M0 0H72V100H0Z', 'opacity="0"']], 1.4)
        + ln('M26.5 49V40M36.5 49V40M46 50V42', PX.piel[3], 1, 'opacity=".55"') + ln('M22 70Q32 76 44 68M26 80Q34 84 42 79', PX.piel[3], 1, 'opacity=".45"')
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
      + [0, 1, 2, 3].map(i => ln(`M${41 + i * 6} ${16 + i * 3.6}L${48 + i * 6} ${12 + i * 3.6}`, '#fff', 2.2)).join('')
      + gl(R(9, 12, 8, 14, 4), 'amarillo', 1) + arc('M15 16Q20 12 30 12', 1.8, .8) + at(30, 33, 1.3, face(0, 1)) },
    platano: { w: 104, h: 54, real: 18, dim: 'w', d: () => { const d = 'M12 12C15 34 40 48 70 45C84 43 95 35 99 25C90 31 77 35 63 35C41 35 24 27 19 9Z';
      return sombra(56, 51, 40) + gl(R(9, 2, 9, 11, 3), 'cafe', 1)
        + uni('platano', d, 'amarillo', [['#8a5a2b', 'M94 20L104 20L104 40L94 40Z']], 1.4, PX.amarillo[3])
        + ln('M22 26C34 38 52 42 72 40', PX.amarillo[2], 1.1, 'opacity=".7"') + arc('M20 16Q26 30 40 36', 1.8, .7) + at(56, 38, 1.15, face(0, 1)); } },
    lapiz: { w: 104, h: 30, real: 17, dim: 'w', d: () => sombra(52, 28, 46) + at(2, 14, 1.6, MD_LAPIZ(62)) },

    /* ---------- cosas grandes (se miden en metros) ---------- */
    puerta: { w: 72, h: 120, real: 200, dim: 'h', d: () => sombra(36, 118, 34)
      + gl(R(2, 2, 68, 117, 4), 'cafe', 1.4) + gl(R(8, 8, 56, 111, 3), 'naranja', 1.4)
      + gl(R(15, 15, 42, 38, 5), 'naranja', 1) + gl(R(15, 62, 42, 48, 5), 'naranja', 1)
      + `<rect x="20" y="20" width="32" height="28" rx="4" fill="#cdeeff" stroke="${PX.naranja[3]}" stroke-width="1"/>` + arc('M23 24Q28 22 34 23', 1.4, .9)
      + gl(C(53, 60, 3.6), 'amarillo', 1) + gl(R(41, 58, 13, 4.4, 2.2), 'amarillo', 1) // manilla
      + arc('M12 12V40', 2, .55) + at(36, 84, 1.7, face(0, 1)) },
    bus: { w: 170, h: 84, real: 1000, dim: 'w', d: () => sombra(86, 81, 80)
      + gl(P('M8 18Q8 8 18 8H140Q152 8 158 18L164 34Q166 38 166 44V64Q166 70 160 70H14Q8 70 8 64Z'), 'amarillo', 1.6)
      + `<rect x="8" y="50" width="158" height="5" fill="${PX.oscuro[1]}" opacity=".75"/>`
      + [0, 1, 2, 3, 4].map(i => `<rect x="${16 + i * 24}" y="16" width="19" height="22" rx="4" fill="#cdeeff" stroke="${PX.amarillo[3]}" stroke-width="1.2"/>` + arc(`M${19 + i * 24} 20H${27 + i * 24}`, 1.4, .9)).join('')
      + `<path d="M136 14H148Q153 14 156 20L162 36H136Z" fill="#cdeeff" stroke="${PX.amarillo[3]}" stroke-width="1.2"/>`
      + gl(R(122, 16, 11, 38, 3), 'naranja', 1) + ln('M127.5 18V52', PX.naranja[3], 1)
      + gl(C(161, 58, 3.4), 'blanco', 1) + gl(R(4, 56, 8, 6, 2), 'rojo', .8)
      + [36, 138].map(x => gl(C(x, 70, 12), 'oscuro', 1.4) + gl(C(x, 70, 5), 'plata', 1)).join('')
      + arc('M14 12Q30 9 60 10', 2.4, .7) + at(146, 46, 1.3, face(0, 1)) },
    cama: { w: 150, h: 84, real: 200, dim: 'w', d: () => sombra(76, 82, 70)
      + gl(R(4, 14, 20, 66, 8), 'cafe', 1.4) + gl(R(130, 38, 16, 42, 7), 'cafe', 1.4)
      + gl(R(18, 46, 118, 18, 7), 'blanco', 1.3)
      + gl(P('M58 40Q100 36 136 42V64Q136 72 128 72H58Q52 58 58 40Z'), 'azul', 1.4)
      + [0, 1, 2].map(i => `<circle cx="${78 + i * 20}" cy="${54 + (i % 2) * 6}" r="3.4" fill="#fff" opacity=".55"/>`).join('')
      + gl(P('M24 36Q22 28 32 28H52Q60 28 58 38Q58 46 50 46H30Q24 46 24 36Z'), 'blanco', 1.2) + at(41, 38, 1.1, face(0, 1, { boca: 'sonrisa' }))
      + gl(R(8, 76, 8, 6, 2), 'cafe', 1) + gl(R(134, 76, 8, 6, 2), 'cafe', 1) + arc('M8 20V60', 2, .55) },
    arbol: { w: 110, h: 140, real: 500, dim: 'h', d: () => { // UNA silueta: copa y tronco con un solo contorno
      const d = 'M48 136C50 122 50 108 48 96C36 100 18 96 12 84C2 80 2 62 12 56C6 44 14 28 28 28C30 12 48 4 60 10C72 4 90 12 90 28C104 30 110 46 102 58C110 66 106 84 94 88C88 98 74 100 62 96C60 108 60 122 64 136Z';
      return sombra(56, 136, 30) + uni('arbol', d, 'hoja', [['cafe', 'M40 92H72V140H40Z'], ['cafe', 'M36 94Q56 104 76 94V100H36Z']], 1.6, '#2f6a1e')
        + ln('M47 96Q55 99 63 96', '#2f6a1e', 1.2, 'opacity=".7"')
        + [[30, 50], [78, 44], [58, 70], [26, 74], [86, 72]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="4" fill="url(#kg-rojo)" stroke="${PX.rojo[3]}" stroke-width=".8"/>` + dot(x - 1.2, y - 1.4, .9)).join('')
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
    nino: { w: 44, h: 90, real: 120, dim: 'h', d: () => { const d = 'M22 2C32 2 39 9 39 18C39 25 35 30 30 32C35 33 39 36 41 43L43 54C43.5 57 39.6 58 38.8 55L36 46L35 64L33 86Q33 88 31 88H25.5Q23.5 88 23.5 86L22.6 70H21.4L20.5 86Q20.5 88 18.5 88H13Q11 88 11 86L9 64L8 46L5.2 55C4.4 58 .5 57 1 54L3 43C5 36 9 33 14 32C9 30 5 25 5 18C5 9 12 2 22 2Z';
      return sombra(22, 88, 16) + uni('nino', d, 'piel', [['azul', 'M0 31H44V66H0Z'], ['lila', 'M0 64H44V82H0Z'], ['rojo', 'M0 82H44V90H0Z'], ['pelo', 'M0 0H44V12Q34 8 22 13Q10 8 0 12Z']], 1.3, '#8a5a48')
        + arc('M11 9Q16 4 24 4', 1.6, .6) + at(22, 20, 1.45, face(0, 1)); } },
    /* el metro: una vara de 1 m con sus rayas (cada 10 cm) */
    metro: { w: 22, h: 106, real: 100, dim: 'h', d: () => sombra(11, 104, 10) + gl(R(4, 2, 14, 102, 3), 'amarillo', 1.3)
      + Array.from({ length: 11 }, (_, i) => ln(`M4 ${104 - i * 10.2}h${i % 5 ? 5 : 8}`, PX.amarillo[3], 1.2)).join('') + arc('M8 6V50', 1.6, .7) },
  };
  /* el lápiz se dibuja con el de medir con objetos (js/medicion.js), que se define después: se llama al usarlo */
  function MD_LAPIZ(L) { return typeof MD !== 'undefined' ? MD.LONGRAW.lapiz(L) : ''; }

  const NAME = { cuaderno: ['un cuaderno', 'cuaderno'], goma: ['una goma', 'goma'], clip: ['un clip', 'clip'], mano: ['tu mano', 'mano'], hoja: ['una hoja', 'hoja'],
    cuchara: ['una cuchara', 'cuchara'], zapato: ['tu zapato', 'zapato'], platano: ['un plátano', 'plátano'], lapiz: ['un lápiz', 'lápiz'],
    puerta: ['la puerta', 'puerta'], bus: ['un bus', 'bus'], cama: ['una cama', 'cama'], arbol: ['un árbol', 'árbol'], pizarra: ['la pizarra', 'pizarra'],
    patio: ['el patio', 'patio'], cancha: ['una cancha', 'cancha'], pasillo: ['el pasillo', 'pasillo'], piscina: ['una piscina', 'piscina'] };
  const CHICAS = ['cuaderno', 'goma', 'clip', 'mano', 'hoja', 'cuchara', 'zapato', 'platano', 'lapiz'];
  const GRANDES = ['puerta', 'bus', 'cama', 'arbol', 'pizarra', 'patio', 'cancha', 'pasillo', 'piscina'];

  const svg = (w, h, inner, cls = '', x0 = 0, y0 = 0) => `<svg viewBox="${x0} ${y0} ${w} ${h}" class="grp mg ${cls}" style="--vw:${Math.round(w)};--vh:${Math.round(h)}">${DEFS}${XDEFS}${inner}</svg>`;
  /* un dibujo solo, en su caja */
  const one = (k, cls = '') => svg(O[k].w, O[k].h, O[k].d(), 'mob ' + cls);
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
  function escena(k, modo = 'A', { tu = 'Tú' } = {}) {
    const o = O[k], { s, wcm, hcm } = sz(k), chica = CHICAS.includes(k);
    if (modo === 'C') return svg(o.w + 8, o.h + 8, `<g transform="translate(4 4)">${o.d()}</g>`, 'mob esc escC');
    if (chica && modo === 'A') {
      /* la regla justa para la cosa (10, 15, 20 o 30 cm): así la goma o el clip no quedan perdidos en una regla larga */
      const n = [10, 15, 20, 30].find(v => v >= (o.dim === 'h' ? hcm : wcm) + 3) || 30, u = 240 / n; // unidades por cm
      if (o.dim === 'h') { // de pie junto a una regla de pie
        const W = 30 + wcm * u + 12, H = n * u + 22, yb = H - 8;
        return svg(W, H, regla30(4, yb, u, true, n) + place(k, 34, yb, s * u), 'mob esc escA');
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
  /* la referencia sola: tú y el metro (para «¿Qué mide más de 1 metro?») */
  const refMetro = (tu = 'Tú') => { const u = 150 / 120, kw = O.nino.w * u * 120 / O.nino.h, mw = O.metro.w * u * 100 / O.metro.h;
    return svg(kw + mw + 16 + 70, 166, place('nino', 0, 150, 120 / O.nino.h * u) + place('metro', kw + 10, 150, 100 / O.metro.h * u)
      + ln(`M${kw + mw + 14} ${150 - 125}h50`, '#ff4d64', 2, 'stroke-dasharray="4 3"') + tx(kw + mw + 44, 150 - 132, 13, '1 m') + tx(kw / 2, 164, 11, tu) + tx(kw + 10 + mw / 2, 164, 11, '1 m'), 'mob esc escR'); };

  return { O, PX, XDEFS, NAME, CHICAS, GRANDES, escena, refMetro, LUGAR, gl, ln, uni, at, sombra, svg, one, place };
})();
