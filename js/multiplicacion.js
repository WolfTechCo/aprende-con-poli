'use strict';
/* =========================================================
   Capítulo 5: Multiplicación — sumas que se repiten, ¿es multiplicación?, la tabla del 2 y las tablas del 5 y del 10.
   Sigue el orden del texto de 2° básico (Lección «Multiplicación», editorial SM) como referencia de método, con
   ejercicios, textos y dibujos propios: contar de a grupos → suma de iguales → «veces» → el signo «·» (se lee «por»).
   Se enchufa al mismo motor de los capítulos 3 y 4 (islas tipo 'num', NQ, NUMLESSON, NUMGAME, quizGame, runSteps).
   Reglas para que siempre haya UNA sola respuesta correcta:
   - En los dibujos, el primer número dice las veces (grupos o filas) y el segundo cuánto hay en cada uno: 3 · 2 = 3 veces 2.
   - Nunca se ofrece la multiplicación «dada vuelta» (2 · 3 en vez de 3 · 2) como respuesta incorrecta.
   - En las tablas se pregunta por el resultado (el orden no lo cambia: se descubre en la isla 2).
   - Todos los números llegan hasta 100.
   Para sumar otra isla: agregarla a MULS, a CH[5].nodes, y definir su lección (NUMLESSON), juegos (NUMGAME),
   ícono (MICON) y preguntas (NQ.xx, con su tema en N_TOPIC).
   ========================================================= */

/* el signo de la multiplicación: el punto, como en los libros del colegio (Poli dice «por») */
const ex = (a, b) => `<span class="ex">${a}<i class="por">·</i>${b}</span>`;
const exV = (a, b) => `${a} por ${b}`;
const sumH = (n, g) => Array(g).fill(n).join(' + ');
const vez = (g, n) => `${g} ${g === 1 ? 'vez' : 'veces'} ${n}`;

/* ---------- dibujos propios: estilo Gel 3D ----------
   Regla de figuras de CLAUDE.md (lindas, kawaii, con relieve; estilo Gel 3D elegido por la dueña el 22-11-2026).
   Molde y capturas de prueba en docs/pruebas-pantallas/boceto-gel.js y figuras.js. Todo va dentro de MG para no chocar
   con otros nombres de la app; afuera quedan las mismas funciones de siempre (grpSvg, arrSvg, bikeSvg, sobreSvg).
   Cada dibujo informa su ancho (--vw) y su alto (--vh) en unidades: el CSS los escala parejo (ver «Escenario» en style.css). */
const MG = (() => {
  /* paleta: claro, base, oscuro, contorno */
  const PAL = {
    rojo: ['#ffb8c2', '#ff4d64', '#d42645', '#9c1532'], rosa: ['#ffd6e8', '#ff8cbf', '#e8558f', '#b02a66'],
    naranja: ['#ffdcae', '#ffa23d', '#e8730f', '#a84f05'], amarillo: ['#fff4b0', '#ffd23c', '#f0a800', '#a87200'],
    verde: ['#dcf8b8', '#7fd650', '#45a826', '#2a7414'], menta: ['#cdf6e8', '#5fd6b0', '#2fae86', '#1d7a5c'],
    azul: ['#d2ebff', '#5fb0ff', '#2f7fe0', '#1d55a8'], lila: ['#e9e0ff', '#a98cff', '#7a5ce0', '#4f36a8'],
    cafe: ['#f5d9b8', '#d9a06a', '#a86b38', '#6e4220'], crema: ['#fffcf3', '#f8eed8', '#e0cfaa', '#a08a60'],
    blanco: ['#ffffff', '#f3f5fb', '#d4d9ea', '#8f97b8'], oscuro: ['#8a809e', '#4a4060', '#2a2238', '#1a1426'],
    agua: ['#e2f6ff', '#9fdcff', '#5ab4ea', '#2a7fb8'], hoja: ['#cff4c6', '#72d66c', '#39a83a', '#237a26'],
    salmon: ['#ffd8c4', '#ff9a72', '#ec6a43', '#b0401f'], vainilla: ['#fffbe6', '#ffeeb0', '#f0d070', '#b09030'],
  };
  const DEFS = '<defs>' + Object.entries(PAL).map(([k, [l, b, d]]) => `<radialGradient id="kg-${k}" cx=".35" cy=".28" r=".92"><stop offset="0" stop-color="${l}"/><stop offset=".5" stop-color="${b}"/><stop offset="1" stop-color="${d}"/></radialGradient>`).join('')
    + '<radialGradient id="kg-ojo" cx=".5" cy=".8" r=".75"><stop offset="0" stop-color="#7a4a6e"/><stop offset=".55" stop-color="#3a1f3a"/><stop offset="1" stop-color="#22121f"/></radialGradient>'
    + '<radialGradient id="kg-piso" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#3a2a5a" stop-opacity=".3"/><stop offset="1" stop-color="#3a2a5a" stop-opacity="0"/></radialGradient>'
    + '<radialGradient id="kg-mej" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#ff5c8a" stop-opacity=".75"/><stop offset="1" stop-color="#ff5c8a" stop-opacity="0"/></radialGradient></defs>';
  const P = d => a => `<path d="${d}" ${a}/>`, C = (cx, cy, r) => a => `<circle cx="${cx}" cy="${cy}" r="${r}" ${a}/>`, E = (cx, cy, rx, ry) => a => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" ${a}/>`, R = (x, y, w, h, rx) => a => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" ${a}/>`;
  const gel = (shape, p, w = 1.2) => shape(`fill="url(#kg-${p})" stroke="${PAL[p][3]}" stroke-width="${w}" stroke-linejoin="round"`);
  const arc = (d, w = 2, o = .85) => `<path d="${d}" fill="none" stroke="#fff" stroke-width="${w}" stroke-linecap="round" opacity="${o}"/>`;
  const dot = (x, y, r = .9) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff" opacity=".9"/>`;
  const piso = (y, rx) => `<ellipse cy="${y}" rx="${rx}" ry="${(rx * .3).toFixed(1)}" fill="url(#kg-piso)"/>`;
  /* cara gel: ojos grandes con dos brillos, mejillas difusas, boca chica (s = tamaño, y = altura, sep = separación) */
  const face = (y = 0, s = 1, { sep = 3.4, boca = 'sonrisa' } = {}) => `<g transform="translate(0 ${y}) scale(${s})">`
    + [-sep, sep].map(x => `<ellipse cx="${x}" cy="-.8" rx="2.3" ry="2.7" fill="url(#kg-ojo)"/><circle cx="${x + .8}" cy="-1.9" r="1" fill="#fff"/><circle cx="${x - .7}" cy=".4" r=".45" fill="#fff"/>`).join('')
    + (boca === 'abierta' ? `<path d="M-1.3 1.9Q0 4.2 1.3 1.9Z" fill="#7a2a44"/><path d="M-.7 2.9Q0 3.8 .7 2.9" fill="#ff8fab"/>` : `<path d="M-1.2 2.1Q0 3.4 1.2 2.1" fill="none" stroke="#5a2a44" stroke-width=".9" stroke-linecap="round"/>`)
    + `<ellipse cx="${-sep - 2.4}" cy="2" rx="2.2" ry="1.4" fill="url(#kg-mej)"/><ellipse cx="${sep + 2.4}" cy="2" rx="2.2" ry="1.4" fill="url(#kg-mej)"/></g>`;
  const leaf = (x, y, r = -30, s = 1) => `<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})">${gel(P('M0 0Q4.5 -5.5 10 -1Q5 3.5 0 0Z'), 'hoja', .9)}${arc('M2.5 -1.4Q5 -3 7.5 -1.6', .9, .7)}</g>`;
  /* cara de perfil: un solo ojo hacia adelante, sonrisa corta pegada al hocico y mejilla (regla de la dueña, 24-12). q: 1 mira a la derecha, -1 a la izquierda */
  const perfil = (x, y, k = 1, q = 1, bx = 5.4, by = 4.6) => `<g transform="translate(${x} ${y}) scale(${k * q} ${k})"><ellipse cx="-1.6" cy="5" rx="2.6" ry="1.6" fill="#ff5c8a" opacity=".45"/><ellipse cx="0" cy="0" rx="2.4" ry="3" fill="url(#kg-ojo)"/><circle cx=".9" cy="-1.1" r="1" fill="#fff"/><circle cx="-.7" cy="1.2" r=".5" fill="#fff"/><path d="M${bx - 2.2} ${by}Q${bx} ${by + 1.5} ${bx + 1.8} ${by - 1}" fill="none" stroke="#5a2a44" stroke-width="1" stroke-linecap="round"/></g>`;
  /* bichitos en 100 × 100 (piloto del 24-12): chinita y ranita de lado */
  const bicho = (() => { const li = (d, c, w = 3, o = 1) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" opacity="${o}"/>`, g = (d, c, w = 3.6) => gel(P(d), c, w);
    const oj = (x, y, a, b) => `<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="url(#kg-ojo)"/><circle cx="${x + a * .35}" cy="${y - b * .38}" r="${a * .42}" fill="#fff"/><circle cx="${x - a * .3}" cy="${y + b * .4}" r="${a * .2}" fill="#fff"/>`;
    return { /* guía de la dueña (25-12): 3 patas de este lado y 2 del otro, más oscuras y atrás; nacen de abajo del cuerpo, nunca del rojo */ chinita: () => li('M35 74L33 85M55 74L57 85', '#6a5f80', 4.4) + li('M24 74L16 87M45 76L43 89M65 74L72 87', '#2a2238', 5) + li('M12 77H92', '#2a2238', 5) + li('M84 48Q83 34 92 31M77 49Q72 36 78 29', '#2a2238', 3.4) + `<circle cx="93" cy="30" r="3.6" fill="#2a2238"/><circle cx="78.5" cy="27.500" r="3.600" fill="#2a2238"/>` + g('M68 77Q64 47 81 45Q98 47 97 63Q96 77 84 77Z', 'oscuro', 2.6) + g('M8 77Q8 31 45 26Q77 28 80 77Z', 'rojo') + li('M46 26Q62 48 60 77', PAL.rojo[3], 3)
        + [[30, 46, 7.5], [22, 65, 6], [44, 63, 7.5], [70, 62, 4.6], [60, 41, 4.4]].map(([x, y, q]) => `<circle cx="${x}" cy="${y}" r="${q}" fill="#3a2f4e"/>`).join('') + arc('M17 52Q21 40 32 33', 4, .75) + `<ellipse cx="87" cy="59" rx="6.6" ry="7.6" fill="#fff"/>` + oj(88, 59.5, 4, 5.2) + li('M87 70.5Q91 72 94.500 68', '#fff', 2.4),
      rana: () => g('M66 30Q66 17 75 17.500Q83 18.500 82 31Z', 'verde', 3) + `<ellipse cx="76" cy="27" rx="3.600" ry="5.400" fill="#fff"/>` + oj(77, 27.500, 2.400, 4) + li('M66 70Q67 80 72 83M36 78Q40 84 46 84', '#2a7414', 6) + g('M11 72Q11 47 37 42Q45 37 50 31Q48 17 61 16Q72 16 73 27Q92 32 92 48Q91 59 77 62Q76 70 80 78Q82 84 75 84H62Q57 84 57 78L56 70Q51 72 45 72Q48 76 53 78Q57 84 50 84H22Q11 84 11 72Z', 'verde') + `<path d="M52 61Q72 66 88 54Q83 62 71 64Q58 68 52 61Z" fill="#f3ffe0" opacity=".9"/>` + g('M14 74Q12 55 28 52Q45 52 45 66Q45 74 37 76Q47 78 52 80Q54 84 48 84H22Q14 84 14 74Z', 'verde', 2.8) + li('M67 48Q82 53 91 45', PAL.verde[3], 3) + `<circle cx="61.500" cy="27.500" r="8" fill="#fff"/>` + oj(63.500, 28, 4.600, 6) + `<ellipse cx="75" cy="42" rx="5" ry="3" fill="#ff5c8a" opacity=".45"/>` + arc('M26 49Q33 46 39 45', 4, .7) }; })();
  /* auto y bus (dueña, 24-12: «Ambos diseños están geniales!»): el frente ocupa la mitad, todo redondo, ojos en el parabrisas y sonrisa simple. Vista media en
     120 × 100 y de lado (mirando a la derecha) en 170 × 84 */
  const veh = (() => { const S = g => g, g = (d, c, w = 2.2) => gel(P(d), c, w);
  const li = (d, c, w = 2, o = 1) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" opacity="${o}"/>`, fo = (d, c, o = 1) => `<path d="${d}" fill="${c}" opacity="${o}"/>`, som = (x, y, rx, ry) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="#2b2d6e" opacity=".16"/>`;
    const clip = (id, d, h) => `<clipPath id="${id}"><path d="${d}"/></clipPath><g clip-path="url(#${id})">${h}</g>`;
    const oj = (x, y, a = 5.4, b = 7) => `<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="url(#kg-ojo)"/><circle cx="${x + a * .3}" cy="${y - b * .4}" r="${a * .42}" fill="#fff"/><circle cx="${x - a * .32}" cy="${y + b * .4}" r="${a * .2}" fill="#fff"/>`, mej = (x, y) => `<ellipse cx="${x}" cy="${y}" rx="4.600" ry="2.800" fill="#ff5c8a" opacity=".5"/>`;
    const boca = (x, y, w = 7) => { const d = `M${x - w} ${y}Q${x} ${y + w * .36} ${x + w} ${y}Q${x + w * .7} ${y + w * 1.15} ${x} ${y + w * 1.15}Q${x - w * .7} ${y + w * 1.15} ${x - w} ${y}Z`; return fo(d, '#7a2a44') + clip('bc' + (x * 10 | 0) + (y | 0), d, `<ellipse cx="${x}" cy="${y + w * 1.15}" rx="${w * .6}" ry="${w * .45}" fill="#ff8fab"/>`) + `<path d="${d}" fill="none" stroke="#5a1f34" stroke-width="1.800" stroke-linejoin="round"/>`; };
    const rue = (x, y, rx, ry) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="url(#kg-oscuro)" stroke="#1a1426" stroke-width="2"/><ellipse cx="${x + rx * .1}" cy="${y}" rx="${rx * .52}" ry="${ry * .54}" fill="url(#kg-blanco)" stroke="#8f97b8" stroke-width="1.500"/>`;
    /* las 4 ruedas apoyan en un mismo piso: la cercana de adelante es la más baja; la del otro lado se ve de frente (solo la goma) y un poco más arriba; la de atrás sube
       siguiendo el borde de abajo; la cuarta queda tapada */
    const goma = (x, y, w, h) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="4" fill="url(#kg-oscuro)" stroke="#1a1426" stroke-width="2"/>` + li(`M${x + w * .36} ${y + 4}V${y + h - 3}M${x + w * .66} ${y + 4}V${y + h - 3}`, '#6a5f80', 1.2, .8);
    const luz = (x, y, a, b) => `<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="url(#kg-vainilla)" stroke="#a87200" stroke-width="1.800"/><ellipse cx="${x - a * .3}" cy="${y - b * .35}" rx="${a * .32}" ry="${b * .26}" fill="#fff"/>`;
    /* bus */
    const bB = 'M9 40Q10 21 30 17Q60 11 90 19Q109 23 111 36L112 68Q112 76 104 77L66 83Q38 87 17 82Q9 80 9 70Z', vid = 'M16 47Q15 31 22 28.500Q42 24 61 26.500Q65 27.500 65.500 32L66.500 50Q42 54 19 51.500Q16 51 16 47Z';
    const bus = S(`<path d="M10 86Q36 92 84 91.500L112 84.500Q113 81 100 80.500H20Q8 82 10 86Z" fill="#2b2d6e" opacity=".16"/><ellipse cx="81" cy="89.500" rx="9" ry="2.200" fill="#2b2d6e" opacity=".4"/><ellipse cx="104" cy="83.600" rx="8" ry="1.900" fill="#2b2d6e" opacity=".4"/><ellipse cx="20" cy="88.300" rx="8" ry="1.800" fill="#2b2d6e" opacity=".4"/>` + goma(14, 74, 12, 14.500) + g('M40 16Q42 8 52 8H76Q85 9 88 19Z', 'amarillo') + g(bB, 'amarillo', 2.600) + clip('bB', bB, fo('M69 0Q75 40 72 100H130V0Z', '#c97b00', .2) + fo('M72 60Q92 59 114 56V62Q92 65.500 72 67Z', '#ff8a2e'))
      + [[76.500, 85.500, 30, 51.500], [89, 97.500, 31, 50.500], [101, 108, 32.500, 49.500]].map(([a, b, y, m]) => g(`M${a} ${y + 2}Q${a} ${y} ${a + 2} ${y}L${b - 2} ${y + .6}Q${b} ${y + .8} ${b} ${y + 3}V${m - 2}Q${b} ${m} ${b - 2} ${m}L${a + 2} ${m + .5}Q${a} ${m + .5} ${a} ${m - 2}Z`, 'agua', 1.700) + arc(`M${a + 2.600} ${y + 9}L${a + 5} ${y + 4.500}`, 1.600, .9)).join('')
      + g('M29 17.500Q42 15 54 16.500Q56 17 56 19V21Q56 23 54 23Q42 22 30 24Q28 24 28 22V19.500Q28 18 29 17.500Z', 'blanco', 1.500) + `<circle cx="35" cy="20.300" r="1.700" fill="#ff4d64"/><circle cx="41.500" cy="19.700" r="1.700" fill="#ffc233"/><circle cx="48" cy="19.700" r="1.700" fill="#45a826"/>`
      + g(vid, 'blanco', 2.200) + fo('M17 45Q16 32 22 29.500Q34 27 42 26.800L30 51.800Q18 52 17 45Z', '#9fdcff', .35) + oj(32, 39.500, 6, 7.600) + oj(52, 39.500, 6, 7.600)
      + luz(17.500, 67, 5, 5.600) + luz(64, 68, 5, 5.600) + mej(26.500, 58.500) + mej(56.500, 59) + boca(41, 58.500, 8.500) + g('M7 74.500Q7 72 10 72.200Q40 76 69 73.800Q72 73.600 72 76.500V80Q72 83 69 83.300Q40 85.500 11 82.200Q7 81.800 7 78.500Z', 'blanco', 2)
      + rue(80.500, 79.500, 8, 10) + rue(103, 75, 6.500, 8.600) + g('M4 33Q4 30 7 30Q10 30 10 33V43Q10 46 7 46Q4 46 4 43Z', 'naranja', 1.700) + g('M68 31Q68 28 71 28Q74 28 74 31V41Q74 44 71 44Q68 44 68 41Z', 'naranja', 1.700) + arc('M15 26Q22 21 27 20', 2.600, .8) + arc('M60 15.500Q76 16 88 20.500', 2.600, .6));
    /* auto */
    const cB = 'M7 66Q6 51 26 47Q58 41 92 47Q113 50 114 64V69Q114 76 107 77L68 83Q38 87 16 83Q7 81 7 72Z', cC = 'M23 50Q27 18 60 16Q92 15 101 49Q62 54 23 50Z';
    const auto = c => S(`<path d="M10 86Q36 92 84 91.500L112 84.500Q113 81 100 80.500H20Q8 82 10 86Z" fill="#2b2d6e" opacity=".16"/><ellipse cx="81" cy="89.500" rx="9" ry="2.200" fill="#2b2d6e" opacity=".4"/><ellipse cx="104" cy="83.600" rx="8" ry="1.900" fill="#2b2d6e" opacity=".4"/><ellipse cx="20" cy="88.300" rx="8" ry="1.800" fill="#2b2d6e" opacity=".4"/>` + goma(13, 74, 12, 14.500) + g(cC, c, 2.600) + clip('cC', cC, fo('M76 0Q80 30 80 60H120V0Z', PAL[c][3], .2)) + g('M28 48Q31 24 52 21.500Q67 20 71 24Q74 34 75 48Q50 51 28 48Z', 'blanco', 2) + fo('M29.500 47Q32 26 48 23L38 48.500Q30 48.500 29.500 47Z', '#9fdcff', .4) + g('M78 23.500Q92 27 96 46.500Q88 48 81 48Q80 34 78 23.500Z', 'agua', 1.800) + arc('M84 32Q88 36 90 42', 2, .9)
      + oj(43.500, 34.500, 6, 7.600) + oj(61.500, 33.800, 6, 7.600) + g(cB, c, 2.600) + clip('cB', cB, fo('M75 30Q79 60 74 100H130V30Z', PAL[c][3], .22)) + li('M14 57Q40 47 74 52', PAL[c][3], 1.700, .45) + arc('M22 53Q36 48 52 47.800', 2.800, .8) + li('M100 49Q102 60 100 68M89 56H94', PAL[c][3], 1.700, .6)
      + luz(17.500, 66, 6, 6.600) + luz(65, 67, 6, 6.600) + mej(29.500, 67) + mej(53.500, 67.500) + boca(41.500, 62.500, 7.500) + g('M5 74.500Q5 72 8 72.200Q40 76 70 73.800Q73 73.600 73 76.500V80Q73 83 70 83.300Q40 85.500 9 82.200Q5 81.800 5 78.500Z', 'blanco', 2) + rue(82, 79.500, 8, 10) + rue(104, 74.500, 6.300, 8.600) + g('M74 47Q74 42 79 42Q84 43 83 47Q81 50 77 50Q74 50 74 47Z', c, 1.700));
    /* de lado (guía de la dueña, 24-12): la cara va en el tercio de adelante; los dos ojos en el parabrisas, el lejano al 70 %; la boca en la parrilla, separada del
       borde de abajo; ventanas de atrás simples para que no compitan con la cara */
    const L = g => g, arco = (x, r) => `<path d="M${x - r - 4} 71V${82 - r}A${r + 4} ${r + 4} 0 0 1 ${x + r + 4} ${82 - r}V71Z" fill="#1a1426" opacity=".45"/>`, rl = (x, r) => `<circle cx="${x}" cy="${82 - r}" r="${r}" fill="url(#kg-oscuro)" stroke="#1a1426" stroke-width="2.200"/><circle cx="${x}" cy="${82 - r}" r="${r * .52}" fill="url(#kg-blanco)" stroke="#8f97b8" stroke-width="1.600"/>` + arc(`M${x - r * .62} ${82 - r * 1.35}Q${x - r * .45} ${82 - r * 1.72} ${x - r * .05} ${82 - r * 1.76}`, 1.600, .5);
    const piso2 = `<ellipse cx="85" cy="82.500" rx="74" ry="3.200" fill="#2b2d6e" opacity=".16"/>`, foco2 = (x, y, a, b) => luz(x, y, a, b);
    const bL = 'M5 23Q5 7 22 6Q84 2 138 7Q156 9 161 26L165 47Q167 53 167 60V66Q167 73 159 73H13Q5 73 5 65Z';
    const busL = L(piso2 + g(bL, 'amarillo', 2.600) + clip('bL', bL, fo('M0 52H101V58.500H0Z', '#ff8a2e') + fo('M0 66H170V80H0Z', PAL.amarillo[3], .18)) + `<path d="${bL}" fill="none" stroke="${PAL.amarillo[3]}" stroke-width="2.600" stroke-linejoin="round"/>` + [13, 42, 71].map(x => g(`M${x + 5} 16H${x + 19}Q${x + 24} 16 ${x + 24} 21V38Q${x + 24} 43 ${x + 19} 43H${x + 5}Q${x} 43 ${x} 38V21Q${x} 16 ${x + 5} 16Z`, 'agua', 1.900) + arc(`M${x + 6} 29L${x + 12} 21.500`, 2.200, .9)).join('')
      + g('M103 16H112Q115 16 115 19V68H100V19Q100 16 103 16Z', 'naranja', 1.900) + li('M107.500 21V63', PAL.naranja[3], 1.500, .6)
      + g('M126 14H141Q149 14 151.500 22L158.500 42Q160 47 155 47H126Q121 47 121 42V19Q121 14 126 14Z', 'blanco', 2.200) + fo('M123 41V19Q123 16 126 16H134L125 45Q123 45 123 41Z', '#9fdcff', .4) + oj(133.500, 31, 6.200, 8.600) + oj(148, 31.500, 4.300, 7.200)
      + luz(138.500, 60, 4.600, 5.200) + luz(163.300, 59.500, 2.300, 4.200) + boca(152, 55.500, 7.200) + mej(127.500, 53) + arco(38, 12.500) + arco(116, 12.500) + g('M134 68H165Q169 68 169 71Q169 75.500 164 75.500H134Q131 75.500 131 72Q131 68 134 68Z', 'blanco', 1.900) + g('M4 68H19Q22 68 22 71.500Q22 75.500 19 75.500H6Q2 75.500 2 71.500Q2 68 4 68Z', 'blanco', 1.900) + rl(38, 12.500) + rl(116, 12.500) + arc('M13 19Q15 11 26 10.500H58', 3, .75));
    const cL = 'M5 60Q4 43 19 40L33 37.500Q42 7 77 6H93Q123 8 134 38Q154 40 162 51Q166 57 166 65Q165 73 157 73H14Q5 73 5 66Z';
    const autoL = c => L(piso2 + g(cL, c, 2.600) + clip('cL', cL, fo('M0 65H170V80H0Z', PAL[c][3], .22)) + `<path d="${cL}" fill="none" stroke="${PAL[c][3]}" stroke-width="2.600" stroke-linejoin="round"/>` + g('M44 35Q52 14 77 13.500H85Q89 13.500 89 17.500V36Q89 39.500 85 39.500H47Q42.500 39.500 44 35Z', 'agua', 1.900) + arc('M53 32Q57 23.500 64 20.500', 2.400, .9)
      + g('M99 13.500Q119 14.500 128 35.500Q129.500 40 125 40.500Q112 42 99 41Q95 40.500 95 36.500V17.500Q95 13.500 99 13.500Z', 'blanco', 2.200) + fo('M97 36.500V17.500Q97 15.500 99 15.500H106L98.500 39Q97 38.500 97 36.500Z', '#9fdcff', .4) + oj(105.500, 28.500, 6, 8.200) + oj(118.500, 30, 4.100, 6.600)
      + li('M92 45V66M79 49H86', PAL[c][3], 1.900, .55) + li('M128 44.500Q146 45 156 52', PAL[c][3], 1.700, .4) + arc('M18 46.500Q26 43 36 42.500', 3, .8) + arc('M136 42.500Q146 43.500 152 47', 2.400, .7)
      + luz(142.500, 56, 4.800, 5.600) + luz(162.300, 57, 2.200, 4) + boca(153, 56, 5.800) + mej(130.500, 52) + g('M3 52H9Q11 52 11 55.500Q11 59.500 9 59.500H4Q2 59.500 2 56Q2 52 3 52Z', 'rojo', 1.400)
      + arco(40, 13) + arco(120, 13) + g('M139 68H164Q168 68 168 71Q168 75.500 163 75.500H139Q136 75.500 136 72Q136 68 139 68Z', 'blanco', 1.900) + g('M4 68H20Q23 68 23 71.500Q23 75.500 20 75.500H6Q2 75.500 2 71.500Q2 68 4 68Z', 'blanco', 1.900) + rl(40, 13) + rl(120, 13));
    return { bus, auto, busL, autoL }; })();
  /* aves (base aprobada por la dueña, 24-12): un solo cuerpo, y las alas nacen del hombro. Se dibujan en 100 × 100 y se llevan a la caja de 34 */
  const ave = (() => { const caja = g => `<g transform="translate(-15.6 -15.6) scale(.312)">${g}</g>`, li = (d, c, w = 3.6) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`, g = (d, c, w = 4) => gel(P(d), c, w);
    const oj = (x, y, a = 5, b = 6.6) => `<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="url(#kg-ojo)"/><circle cx="${x + a * .3}" cy="${y - b * .38}" r="${a * .42}" fill="#fff"/><circle cx="${x - a * .3}" cy="${y + b * .4}" r="${a * .2}" fill="#fff"/>`, mej = (x, y) => `<ellipse cx="${x}" cy="${y}" rx="5" ry="3" fill="#ff5c8a" opacity=".45"/>`;
    const pies = a => a.map(x => g(`M${x - 9} 93Q${x} 82 ${x + 9} 93Z`, 'naranja', 2.6)).join(''), cop = (c, x = 0) => `<g transform="translate(${x} 0)">${li('M44 13Q40 3 49 6Q51 -1 57 9', c, 4.4)}</g>`;
    const frente = (c, panza, pico, cr) => caja(pies([38, 62]) + cop(PAL[c][3], cr) + g('M50 9Q75 9 75 33Q75 41 71 46Q80 50 87 60Q95 70 90 79Q87 83 82 77Q78 89 50 89Q22 89 18 77Q13 83 10 79Q5 70 13 60Q20 50 29 46Q25 41 25 33Q25 9 50 9Z', c) + li('M82 77Q84 68 78 61M18 77Q16 68 22 61', PAL[c][3]) + `<ellipse cx="50" cy="71" rx="20" ry="13" fill="${panza}" opacity=".85"/>` + oj(39, 31) + oj(61, 31) + mej(32, 42) + mej(68, 42) + pico + arc('M33 22Q37 15 45 14', 4, .8));
    return { frente: () => frente('amarillo', '#fff6c8', g('M40 40Q50 33 60 40Q58 48 50 48Q42 48 40 40Z', 'naranja', 2.8), 0),
      pajaro: () => frente('azul', '#e6f4ff', g('M43 37H57L50 47Z', 'amarillo', 2.8), 0),
      medio: () => caja(pies([50, 70]) + cop(PAL.amarillo[3], 4) + g('M55 9Q79 10 80 32Q80 41 76 47Q90 57 88 71Q85 89 54 89Q24 89 14 71L7 57Q17 59 24 54Q30 50 34 47Q30 41 30 33Q31 9 55 9Z', 'amarillo') + `<ellipse cx="71" cy="71" rx="13" ry="12" fill="#fff6c8" opacity=".85"/>` + li('M53 59Q58 71 45 77Q32 81 20 71Q28 71 33 65', PAL.amarillo[3]) + oj(52, 30, 4.8, 6.3) + oj(69.5, 30, 3.8, 5.8) + mej(46, 42) + g('M58 40Q66 32 77 38Q87 41 84 45Q76 49 66 48Q59 46 58 40Z', 'naranja', 2.8) + arc('M38 23Q42 15 50 14', 4, .8)),
      pollo: () => caja(pies([39, 61]) + cop(PAL.amarillo[3]) + g('M50 11Q73 11 79 37Q82 47 91 54Q96 60 87 65Q86 89 50 89Q14 89 13 65Q4 60 9 54Q18 47 21 37Q27 11 50 11Z', 'amarillo') + li('M87 65Q82 65 79 59M13 65Q18 65 21 59', PAL.amarillo[3]) + `<ellipse cx="50" cy="74" rx="21" ry="11" fill="#fff6c8" opacity=".85"/>` + oj(37, 42) + oj(63, 42) + mej(28, 53) + mej(72, 53) + g('M43 48H57L50 57Z', 'naranja', 2.8) + arc('M30 28Q35 18 45 16', 4, .8)) }; })();
  const VAR = ['rojo', 'azul', 'amarillo', 'menta', 'lila', 'naranja', 'rosa', 'verde'];

  /* ---------- cosas (centradas en 0,0, caben en unos 24 × 24) ---------- */
  const ITEM = {
    fruti: () => piso(11, 8) + gel(P('M0 11C-6 9 -11 2.5 -11 -2.5C-11 -7.5 -7.5 -10 -4 -9.3C-2.4 -9 -1.2 -8.4 0 -8.4C1.2 -8.4 2.4 -9 4 -9.3C7.5 -10 11 -7.5 11 -2.5C11 2.5 6 9 0 11Z'), 'rojo')
      + [[-6, 1], [6, 1], [-2.5, 6.5], [2.5, 6.5], [-7.5, -4], [7.5, -4]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx=".75" ry="1.05" fill="#ffe28a"/>`).join('')
      + leaf(-1, -9, -150, .8) + leaf(1, -9, -30, .8) + leaf(0, -9, -90, .7) + arc('M-8 -4Q-7 -7.5 -3.5 -7.6', 1.8) + face(0, .78),
    manzana: () => piso(11, 9) + gel(P('M0 -6.5C5 -11 11.5 -7 11 0C10.5 7 6 11 2.5 10.5C1 10.3 .6 9.8 0 9.8C-.6 9.8 -1 10.3 -2.5 10.5C-6 11 -10.5 7 -11 0C-11.5 -7 -5 -11 0 -6.5Z'), 'rojo')
      + `<path d="M0 -6.5Q.5 -10 2 -12" stroke="#8a5a2b" stroke-width="1.6" stroke-linecap="round" fill="none"/>` + leaf(1.5, -10.5, -25, .9) + arc('M-8.5 -2Q-7.5 -6.5 -3.5 -7.2', 2) + dot(-8.6, .6) + face(1.8, .82),
    cereza: () => piso(11, 8) + `<path d="M0 -3Q0 -9 4 -12.5" fill="none" stroke="#3f9e4f" stroke-width="1.6" stroke-linecap="round"/>` + leaf(4, -12.5, -10, .8)
      + gel(C(0, 2.5, 8.8), 'rojo') + arc('M-6 -1Q-5 -4.5 -1.5 -5.2', 1.8) + dot(-6.4, 1.6) + face(3.6, .72),
    naranja: () => piso(11, 9) + gel(C(0, 0, 10.8), 'naranja') + leaf(1, -10.5, -40, .85) + [[5, -4], [6.5, 1], [-6, 5], [3, 6]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r=".55" fill="#ffd2a0" opacity=".8"/>`).join('') + arc('M-7.5 -3Q-6.5 -7 -2.5 -8', 2) + dot(-7.8, -.2) + face(1.2, .82),
    cupcake: () => piso(12, 9) + gel(P('M-8.6 2Q-8.6 1 -7.6 1L7.6 1Q8.6 1 8.6 2L6.8 10.6Q6.6 11.6 5.6 11.6L-5.6 11.6Q-6.6 11.6 -6.8 10.6Z'), 'menta')
      + `<path d="M-4 2L-3.4 11M0 2V11M4 2L3.4 11" stroke="#2fae86" stroke-width=".8" opacity=".7"/>`
      + gel(P('M-10 3Q-12 -2.5 -7 -4.5Q-7 -10 0 -10Q7 -10 7 -4.5Q12 -2.5 10 3Q5 5 0 3.6Q-5 5 -10 3Z'), 'rosa') + gel(C(0, -11, 2.6), 'rojo', 1) + dot(-.8, -11.8, .6)
      + arc('M-7 -3Q-6 -7 -2 -8', 1.6) + face(-1.4, .72),
    dona: () => piso(11, 10) + gel(P('M-10.8 0a10.8 10.8 0 1 0 21.6 0a10.8 10.8 0 1 0 -21.6 0ZM-3.1 0a3.1 3.1 0 1 0 6.2 0a3.1 3.1 0 1 0 -6.2 0Z'), 'cafe')
      + gel(P('M-9 -1.5Q-9.4 -8.8 -1 -9.2Q8.4 -9.4 9 -1Q9.3 2.2 7.3 1.2Q5.8 3.8 4.1 1.6A4.3 4.3 0 1 0 -4.1 1.6Q-6.2 4.1 -7.3 1.6Q-9.4 2.6 -9 -1.5Z'), 'rosa', 1)
      + [[-6, -4.5, '#fff4b0', 20], [-1.5, -7.2, '#a8e6ff', -40], [5, -5.8, '#b8ffb0', 60], [6.6, -1.5, '#ffffff', 10], [-7, -.4, '#d9c4ff', -60]].map(([x, y, c, r]) => `<rect x="${x - 1.3}" y="${y - .55}" width="2.6" height="1.1" rx=".55" fill="${c}" transform="rotate(${r} ${x} ${y})"/>`).join('')
      + arc('M-6.5 -6Q-4.5 -8 -1.5 -8.2', 1.4) + face(6.6, .58),
    macaron: i => { const p = ['rosa', 'menta', 'lila', 'amarillo', 'azul', 'naranja'][i % 6]; return piso(11, 10) + gel(E(0, 4.5, 10.8, 5.4), p) + gel(R(-9.6, -1.5, 19.2, 4, 2), 'vainilla', .9) + gel(E(0, -3.6, 10.8, 6), p) + arc('M-7 -6Q-4 -8.6 1 -8.6', 1.6) + face(-3, .66); },
    helado: i => { const p = ['rosa', 'menta', 'vainilla', 'lila', 'salmon', 'azul'][i % 6]; return gel(P('M-6.4 .5L6.4 .5L.8 14Q0 15.4 -.8 14Z'), 'cafe', 1) + `<path d="M-3.8 2.5L2 11M3.8 2.5L-2 11" stroke="#a86b38" stroke-width=".7" opacity=".8"/>`
      + gel(P('M-8.4 1.6Q-10.4 -2.4 -7.2 -4.6Q-8 -11.6 0 -11.6Q8 -11.6 7.2 -4.6Q10.4 -2.4 8.4 1.6Q4 3.8 0 1.8Q-4 3.8 -8.4 1.6Z'), p) + arc('M-5.5 -6Q-4.5 -9.4 -1 -9.8', 1.6) + face(-3.4, .66); },
    caramelo: i => { const p = VAR[i % 8]; return piso(10, 11) + gel(P('M-7 0L-12.6 -5.4Q-13.4 0 -12.6 5.4Z'), p, 1) + gel(P('M7 0L12.6 -5.4Q13.4 0 12.6 5.4Z'), p, 1) + gel(E(0, 0, 8.2, 7.4), p)
      + `<path d="M-4 -6.2Q.2 0 -4 6.2M2 -7Q6.2 0 2 7" fill="none" stroke="#fff" stroke-width="1.3" opacity=".5"/>` + arc('M-5.5 -3Q-4.5 -5.6 -1.8 -6.2', 1.4) + face(1, .62); },
    sushi: () => piso(10, 11) + gel(R(-11, -2, 22, 11.5, 5.5), 'blanco') + gel(P('M-11.6 -1Q-12 -7.5 -5 -7.8L5 -7.8Q12 -7.5 11.6 -1Q11 1.4 8 1L-8 1Q-11 1.4 -11.6 -1Z'), 'salmon')
      + `<path d="M-6 -6.6L-4 -.4M-1 -7L1 -.6M4 -6.8L6 -.6" stroke="#ffe1d2" stroke-width="1.2" stroke-linecap="round"/>` + gel(R(-2.4, -8, 4.8, 17.6, 1.2), 'oscuro', .8)
      + arc('M-8.5 -4.6Q-7 -6.6 -4 -6.8', 1.3) + `<g transform="translate(5.6 4.6)">${face(0, .5, { sep: 3 })}</g>`,
    pelota: i => { const p = VAR[i % 8]; return piso(11, 9) + gel(C(0, 0, 10.8), p) + `<path d="M-10.4 -2.4Q0 2.6 10.4 -2.4" fill="none" stroke="#fff" stroke-width="2.6" opacity=".9"/>` + gel(P('M5.6 -9L6.6 -6.6L9 -6.4L7.2 -4.8L7.8 -2.4L5.6 -3.6L3.4 -2.4L4 -4.8L2.2 -6.4L4.6 -6.6Z'), 'amarillo', .6) + arc('M-7.5 -4Q-6.5 -7.4 -3 -8.4', 1.8) + face(3.4, .76); },
    patito: () => piso(11, 9) + `<g transform="translate(0 1.4) scale(.86)">${ave.medio()}</g>`,
    osito: () => piso(11, 9) + gel(C(-7.2, -7.2, 3.7), 'cafe') + gel(C(7.2, -7.2, 3.7), 'cafe') + `<circle cx="-7.2" cy="-7.2" r="1.8" fill="#ffc8b0"/><circle cx="7.2" cy="-7.2" r="1.8" fill="#ffc8b0"/>`
      + gel(C(0, 0, 10), 'cafe') + gel(E(0, 4.2, 4.6, 3.4), 'crema', .8) + `<ellipse cx="0" cy="3" rx="1.5" ry="1.1" fill="#3a1f3a"/>` + arc('M-6.8 -3.6Q-5.6 -6.8 -2.4 -7.6', 1.6) + face(-.6, .76).replace(/<path d="M-1.2 2.1[^>]*>/, ''),
    /* dino: UNA sola silueta (dueña, 30-11): cabeza, cuello, lomo, cola y patas con el mismo contorno, como un cuerpo
       de verdad (antes eran piezas sueltas: un rectángulo de cuello bajo una cabeza redonda). Placas y panza van encima o detrás. */
    dino: i => { const p = ['verde', 'menta', 'lila', 'naranja', 'azul', 'rosa'][i % 6]; return piso(11.6, 12)
      + [[1.6, -5.2, 0], [5.6, -4.6, .2], [9.2, -2.6, .6], [12, -.2, 1]].map(([x, y, k]) => gel(P(`M${x - 2.4} ${y + 2.4}L${x - .2} ${y - 3 + k}L${x + 2.2} ${y + 2.4}Z`), 'amarillo', .7)).join('')
      + gel(P('M-12.6 -6.8Q-12.6 -12.2 -6.8 -12.2Q-1.4 -12.2 -1.2 -7.4Q-1 -4.4 1 -4Q6.6 -5.4 10.6 -1.6Q12.6 .6 14.6 2Q14.8 2.8 14 3.1Q11.8 4.6 9.8 6L9.4 10.8Q9.4 11.8 8.4 11.8L6.4 11.8Q5.4 11.8 5.4 10.8L5.4 8.4Q2.6 9.2 -.2 8.4L-.2 10.8Q-.2 11.8 -1.2 11.8L-3.2 11.8Q-4.2 11.8 -4.2 10.8L-4.4 6.6Q-6.8 4.4 -6.9 .4Q-7 -2 -8.6 -2.4Q-12.6 -2.8 -12.6 -6.8Z'), p)
      + `<path d="M-1.4 10.6V9.4M7.4 10.6V9.4" stroke="${PAL[p][3]}" stroke-width=".8" stroke-linecap="round" opacity=".5"/>`
      + arc('M-10.6 -8.4Q-9.6 -10.8 -6.6 -11', 1.3) + arc('M2 -2.6Q5.6 -3.6 8.4 -1.6', 1.2, .6) + perfil(-7.2, -8, .78, -1, 3.8, 3.8); },
    pollito: () => piso(11.4, 9) + ave.pollo(),
    /* pez: cuerpo en gota, aletas arriba y abajo, agalla, escamas y cola partida (antes era un óvalo igual al caramelo; 30-11) */
    pez: i => { const p = ['naranja', 'azul', 'rosa', 'amarillo', 'menta', 'lila'][i % 6], dk = PAL[p][3];
      return gel(P('M7 0L13.6 -7Q11.6 0 13.6 7Z'), p, 1) + gel(P('M-4 -6.6Q0 -13 6 -5.6Z'), p, 1) + gel(P('M0 6.4Q2 11 5.6 5.4Z'), p, .9)
        + gel(P('M-11 0Q-10.4 -7.8 -1 -8Q6.4 -7.8 8.8 0Q6.4 7.8 -1 8Q-10.4 7.8 -11 0Z'), p)
        + `<path d="M-2.6 -5.4Q-.2 0 -2.6 5.4" fill="none" stroke="${dk}" stroke-width="1.1" stroke-linecap="round" opacity=".7"/>`
        + [[2.4, -2.6], [5, .4], [2.4, 3.2]].map(([x, y]) => `<path d="M${x} ${y - 1.8}Q${x + 2} ${y} ${x} ${y + 1.8}" fill="none" stroke="#fff" stroke-width="1" opacity=".6"/>`).join('')
        + arc('M-8 -3.4Q-6.6 -6.2 -3.4 -6.6', 1.4) + perfil(-5.6, -1, .8, -1, 3.2, 4); },
    chinita: () => piso(9.6, 11) + `<g transform="translate(-13.4 -13.4) scale(.255)">${bicho.chinita()}</g>`,
    crayon: i => { const p = VAR[i % 8]; return gel(R(-4.4, -9, 8.8, 20, 2.2), p, 1) + gel(R(-4.6, -3, 9.2, 8, 1.6), 'blanco', .8) + `<path d="M-4.6 -1H4.6M-4.6 3H4.6" stroke="${PAL[p][1]}" stroke-width="1"/>`
      + gel(P('M-4.4 -9L0 -16.4L4.4 -9Z'), p, 1) + arc('M-2.2 -6V8', 1.3, .6) + `<g transform="translate(0 1.2)">${face(0, .46, { sep: 3 })}</g>`; },
    auto: i => { const c = VAR.filter(x => x !== 'amarillo')[i % 7]; return `<g transform="translate(-15.2 -13.6) scale(.25)">${veh.auto(c).replace(/stroke-width="([\d.]+)"/g, (_, w) => `stroke-width="${(w * 1.6).toFixed(1)}"`)}</g>`; },
  };
  /* ---------- disposiciones ---------- */
  /* cosas vistas desde arriba: grandes si son pocas (hasta 3 en una fila), un poco menos si van en dos filas */
  const topSc = n => n <= 3 ? 1.5 : 1.28;
  const spots = (n, S = n <= 3 ? 36 : 33) => { const top = n <= 3 ? n : Math.ceil(n / 2), rows = n <= 3 ? [n] : [top, n - top];
    return rows.flatMap((m, r) => Array.from({ length: m }, (_, i) => [(i - (m - 1) / 2) * S, rows.length === 1 ? 0 : r ? 15 : -14])); };
  const row = (n, S) => Array.from({ length: n }, (_, i) => [(i - (n - 1) / 2) * S, 0]);
  const stand = (n, S = 30) => n <= 3 ? row(n, S).map(([x]) => [x, -4]) : [...row(Math.ceil(n / 2), S).map(([x]) => [x, -24]), ...row(n - Math.ceil(n / 2), S).map(([x]) => [x, -3])];
  /* ---------- recipientes gel (sin cara) ---------- */
  const shine = (x, y, w) => arc(`M${x} ${y}Q${x + w * .3} ${y - 6} ${x + w} ${y - 7}`, 3, .7);
  const CONT = {
    pocillo: { lay: spots, back: c => piso(32, 50) + gel(E(0, 0, 54, 33), c || 'rosa', 1.8) + `<ellipse rx="45" ry="25" fill="#fff6fa" opacity=".9"/>` + shine(-40, -10, 20) },
    plato: { lay: spots, back: c => piso(32, 50) + gel(E(0, 0, 54, 33), 'blanco', 1.8) + `<ellipse rx="44" ry="25" fill="none" stroke="${PAL[c || 'azul'][1]}" stroke-width="2.4" stroke-dasharray=".1 6" stroke-linecap="round"/>` + shine(-40, -10, 20) },
    bandeja: { lay: spots, back: c => piso(34, 52) + gel(R(-62, -9, 10, 18, 5), c || 'menta', 1.4) + gel(R(52, -9, 10, 18, 5), c || 'menta', 1.4) + gel(R(-56, -33, 112, 64, 18), c || 'menta', 1.8) + `<rect x="-47" y="-26" width="94" height="50" rx="12" fill="#ffffff" opacity=".5"/>` + shine(-48, -18, 22) },
    caja: { is: n => n <= 3 ? 1.26 : 1.14, lay: spots, back: c => piso(34, 52) + gel(R(-55, -33, 110, 66, 12), c || 'rosa', 1.8) + `<rect x="-48" y="-27" width="96" height="54" rx="8" fill="#fff6fa" opacity=".95"/>` + Array.from({ length: 8 }, (_, i) => `<circle cx="${-44 + i * 12.5}" cy="-30" r="1.4" fill="#fff"/>`).join('') },
    nido: { is: n => n <= 3 ? 1.26 : 1.14, lay: spots, back: () => piso(33, 52) + gel(E(0, 0, 55, 33), 'cafe', 1.8) + `<ellipse rx="44" ry="23" fill="#b9814c" opacity=".85"/><path d="M-50 -6Q-25 6 0 -2T50 -6M-46 10Q-20 18 6 12T46 10M-40 -18Q-10 -10 20 -18" fill="none" stroke="#f0c48a" stroke-width="1.8" stroke-linecap="round" opacity=".8"/>` },
    pecera: { is: n => n <= 3 ? 1.26 : 1.14, lay: spots, back: () => piso(35, 48) + gel(E(0, 0, 55, 34), 'agua', 1.8) + `<path d="M-40 26Q-38 16 -34 26M-30 27Q-27 14 -24 27" fill="none" stroke="#39a83a" stroke-width="2.4" stroke-linecap="round"/><circle cx="38" cy="-20" r="3" fill="#fff" opacity=".8"/><circle cx="44" cy="-12" r="2" fill="#fff" opacity=".8"/>` + shine(-44, -6, 22) },
    hoja: { lay: spots, back: () => piso(33, 52) + gel(P('M-58 4Q-40 -36 4 -32Q48 -30 58 0Q44 32 0 32Q-42 32 -58 4Z'), 'hoja', 1.8) + `<path d="M-50 3Q0 -2 52 0M-22 2L-30 -18M-22 2L-28 20M10 0L4 -22M10 0L6 22" fill="none" stroke="#237a26" stroke-width="1.4" stroke-linecap="round" opacity=".5"/>` + shine(-42, -8, 24) },
    isla: { is: n => n <= 3 ? 1.26 : 1.14, lay: spots, back: () => piso(34, 54) + gel(E(0, 4, 57, 30), 'cafe', 1.6) + gel(E(0, -2, 55, 27), 'hoja', 1.6) + [[-40, -8, '#fff4b0'], [42, 4, '#ffd6e8'], [30, -16, '#e9e0ff']].map(([x, y, c]) => `<circle cx="${x}" cy="${y}" r="2.6" fill="${c}" stroke="#fff" stroke-width="1"/>`).join('') + shine(-40, -12, 22) },
    pista: { lay: n => { if (n <= 2) return row(n, 46).map(([x]) => [x, 0]); const t = Math.ceil(n / 2), S = n <= 4 ? 46 : 35; return [...row(t, S).map(([x]) => [x, -15]), ...row(n - t, S).map(([x]) => [x, 16])]; },
      is: n => n <= 4 ? 1.55 : 1.2, back: () => piso(36, 54) + gel(R(-57, -34, 114, 68, 18), 'lila', 1.8) + `<rect x="-50" y="-27" width="100" height="54" rx="12" fill="#f4efff" opacity=".7"/><path d="M-47 2H47" stroke="#fff" stroke-width="3" stroke-dasharray="9 7" stroke-linecap="round"/>` },
    canasto: { is: n => n <= 3 ? 1.6 : 1.3, lay: n => stand(n, n <= 3 ? 36 : 32), back: () => piso(38, 52) + `<path d="M-48 10Q-48 -48 0 -48Q48 -48 48 10" fill="none" stroke="#a86b38" stroke-width="5" stroke-linecap="round"/><path d="M-46 4Q-44 -42 0 -45" fill="none" stroke="#f5d9b8" stroke-width="1.6" stroke-linecap="round" opacity=".7"/>`,
      front: () => gel(P('M-54 10L54 10L48 34Q47 38 42 38L-42 38Q-47 38 -48 34Z'), 'cafe', 1.8) + `<path d="M-51 20H51M-49 29H49M-30 10L-28 38M-10 10L-9 38M10 10L9 38M30 10L28 38" stroke="#a86b38" stroke-width="1.4" opacity=".8"/>` + gel(R(-57, 6, 114, 9, 4.5), 'cafe', 1.4) + shine(-50, 22, 18) },
    frasco: { is: n => n <= 3 ? 1.35 : 1.15, lay: n => spots(n, n <= 3 ? 33 : 29).map(([x, y]) => [x, y + 3]), back: () => piso(38, 50) + `<path d="M-50 -26Q-54 -26 -54 -20L-54 30Q-54 36 -48 36L48 36Q54 36 54 30L54 -20Q54 -26 50 -26Z" fill="#eaf8ff" stroke="#5ab4ea" stroke-width="1.8"/>`,
      front: () => `<path d="M-50 -26Q-54 -26 -54 -20L-54 30Q-54 36 -48 36L48 36Q54 36 54 30L54 -20Q54 -26 50 -26Z" fill="#cdeeff" opacity=".2"/>` + arc('M-46 -16V26', 4, .8) + arc('M46 18V26', 3, .6) + gel(R(-44, -36, 88, 12, 5), 'rosa', 1.6) },
    tina: { is: n => n <= 3 ? 1.6 : 1.3, lay: n => stand(n, n <= 3 ? 36 : 32), back: () => piso(40, 56),
      front: () => gel(P('M-56 8L56 8Q56 35 30 35L-30 35Q-56 35 -56 8Z'), 'blanco', 1.8) + `<path d="M-38 35L-41 39M38 35L41 39" stroke="#8f97b8" stroke-width="4" stroke-linecap="round"/>` + gel(R(-56, 4, 112, 8, 4), 'agua', 1.2) + [[-42, 6, 5], [-32, 4, 3.5], [38, 7, 4.5], [48, 4, 3]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff" stroke="#bfe3ff" stroke-width="1"/>`).join('') + shine(-48, 22, 18) },
    juguetes: { is: n => n <= 3 ? 1.6 : 1.2, lay: n => stand(n, n <= 3 ? 36 : 32).map(([x, y]) => [x, y - (n <= 3 ? 8 : 1)]), /* más arriba: la caja tapaba la cara */ back: () => piso(38, 56),
      front: () => gel(R(-56, 8, 112, 30, 10), 'lila', 1.8) + `<text x="0" y="29" text-anchor="middle" font-family="sans-serif" font-weight="900" font-size="14" fill="#fff" opacity=".9">★ ★ ★</text>` + gel(R(-58, 5, 116, 8, 4), 'lila', 1.4) + shine(-50, 22, 16) },
    tarro: { is: n => n <= 4 ? 1.55 : 1.3, lay: n => row(n, n > 4 ? 15 : 20).map(([x]) => [x, -14]), back: () => piso(37, 46),
      front: () => gel(P('M-48 2L48 2L44 32Q43.5 36 39 36L-39 36Q-43.5 36 -44 32Z'), 'amarillo', 1.8) + gel(R(-51, -2, 102, 9, 4.5), 'amarillo', 1.4) + [[-26, 19], [0, 23], [26, 19]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="4.6" fill="#fff" opacity=".7"/>`).join('') + shine(-42, 24, 16) },
    soporte: { is: n => n <= 3 ? 1.6 : n <= 5 ? 1.3 : 1.1, lay: n => row(n, n <= 3 ? 32 : n <= 5 ? 21 : 16).map(([x]) => [x, -10]), back: () => piso(42, 56),
      front: () => gel(R(-56, 6, 112, 30, 12), 'rosa', 1.8) + `<path d="M-56 16H56" stroke="#fff" stroke-width="2" opacity=".6"/>` + Array.from({ length: 9 }, (_, i) => `<circle cx="${-48 + i * 12}" cy="28" r="2" fill="#fff" opacity=".8"/>`).join('') + shine(-50, 22, 16) },
  };
  /* tarjetas (opción A): color pastel elegido para que la cosa resalte y no se pierda en el cielo celeste */
  const CARD = { crema: ['#fff6d9', '#f0cf7a'], menta: ['#e2f8ec', '#8fd6ad'], lila: ['#f0e8ff', '#b9a0f0'], durazno: ['#ffeadb', '#f3b88e'], rosa: ['#ffe8f1', '#f2a2c2'] };
  const THEMES = [
    { k: 'fruti', c1: 'pocillo', one: 'frutilla', pl: 'frutillas', f: 1, cont: 'pocillo', conts: 'pocillos', card: 'menta', grp: 'Frutas' },
    { k: 'manzana', c1: 'canasto', one: 'manzana', pl: 'manzanas', f: 1, cont: 'canasto', conts: 'canastos', card: 'menta', grp: 'Frutas' },
    { k: 'cereza', c1: 'plato', one: 'cereza', pl: 'cerezas', f: 1, cont: 'plato', conts: 'platos', card: 'crema', grp: 'Frutas' },
    { k: 'naranja', c1: 'frutera', one: 'naranja', pl: 'naranjas', f: 1, cont: 'pocillo', conts: 'fruteras', card: 'lila', grp: 'Frutas', contColor: 'azul' },
    { k: 'cupcake', c1: 'bandeja', one: 'cupcake', pl: 'cupcakes', f: 0, cont: 'bandeja', conts: 'bandejas', card: 'crema', grp: 'Dulces' },
    { k: 'dona', c1: 'caja', one: 'dona', pl: 'donas', f: 1, cont: 'caja', conts: 'cajas', card: 'lila', grp: 'Dulces' },
    { k: 'macaron', c1: 'caja', one: 'macarón', pl: 'macarones', f: 0, cont: 'caja', conts: 'cajas', card: 'crema', grp: 'Dulces', contColor: 'menta' },
    { k: 'helado', c1: 'soporte', one: 'helado', pl: 'helados', f: 0, cont: 'soporte', conts: 'soportes', card: 'lila', grp: 'Dulces' },
    { k: 'caramelo', c1: 'frasco', one: 'dulce', pl: 'dulces', f: 0, cont: 'frasco', conts: 'frascos', card: 'crema', grp: 'Dulces' },
    { k: 'sushi', c1: 'bandeja', one: 'sushi', pl: 'sushis', f: 0, cont: 'bandeja', conts: 'bandejas', card: 'crema', grp: 'Comidas del mundo', contColor: 'rojo' },
    { k: 'auto', c1: 'pista', one: 'autito', pl: 'autitos', f: 0, cont: 'pista', conts: 'pistas', card: 'crema', grp: 'Juguetes' },
    { k: 'pelota', c1: 'caja', one: 'pelota', pl: 'pelotas', f: 1, cont: 'juguetes', conts: 'cajas', card: 'crema', grp: 'Juguetes' },
    { k: 'patito', c1: 'tina', one: 'patito', pl: 'patitos', f: 0, cont: 'tina', conts: 'tinas', card: 'lila', grp: 'Juguetes' },
    { k: 'osito', c1: 'cojín', one: 'osito', pl: 'ositos', f: 0, cont: 'pocillo', conts: 'cojines', card: 'menta', grp: 'Juguetes', contColor: 'lila' },
    { k: 'dino', c1: 'isla', one: 'dinosaurio', pl: 'dinosaurios', f: 0, cont: 'isla', conts: 'islas', card: 'crema', grp: 'Animalitos' },
    { k: 'pollito', c1: 'nido', one: 'pollito', pl: 'pollitos', f: 0, cont: 'nido', conts: 'nidos', card: 'lila', grp: 'Animalitos' },
    { k: 'pez', c1: 'pecera', one: 'pez', pl: 'peces', f: 0, cont: 'pecera', conts: 'peceras', card: 'crema', grp: 'Animalitos' },
    { k: 'chinita', c1: 'hoja', one: 'chinita', pl: 'chinitas', f: 1, cont: 'hoja', conts: 'hojas', card: 'crema', grp: 'Animalitos' },
    { k: 'crayon', c1: 'tarro', one: 'crayón', pl: 'crayones', f: 0, cont: 'tarro', conts: 'tarros', card: 'lila', grp: 'Útiles' },
  ];
  const IS = 1.22;
  function group(th, n, st = 'A', i0 = 0) {
    const C = CONT[th.cont], pts = C.lay(n), sc = C.is ? C.is(n) : C.lay === spots ? topSc(n) : IS;
    const items = pts.map(([x, y], i) => `<g class="bf-it" style="--d:${i}" transform="translate(${x} ${y})"><g class="bf-a"><g transform="scale(${sc})">${ITEM[th.k](i + i0)}</g></g></g>`).join('');
    const inner = (C.back ? C.back(th.contColor) : '') + items + (C.front ? C.front(th.contColor) : '');
    const [bg, bd] = CARD[th.card];
    return `<rect x="-62" y="-40" width="124" height="84" rx="20" fill="${bd}" opacity=".55"/><rect x="-62" y="-43" width="124" height="84" rx="20" fill="${bg}" stroke="${bd}" stroke-width="2.4"/>${inner}`;
  }
  const GW = 132, GH = 92;
  /* tamaño que se informa al CSS (--vw/--vh) en la misma escala que los platos de antes (104 de ancho): así las pantallas ya probadas calzan */
  const K104 = 104 / 132;
  function grp(sizes, th, { cols = 3, cls = '', tap = false } = {}) {
    const rows = Math.ceil(sizes.length / cols), top = tap ? -26 : 0, H = rows * GH + 6 - top, W = cols * GW;
    const g = sizes.map((n, i) => { const cx = GW / 2 + (i % cols) * GW, cy = GH / 2 + 3 + Math.floor(i / cols) * GH;
      return `<g class="pl bf-g" data-i="${i}" style="--g:${i}" transform="translate(${cx} ${cy})">${group(th, n, 'A', i)}${tap ? '<text class="plc" y="-47" text-anchor="middle"></text><rect x="-64" y="-45" width="128" height="90" fill="transparent"/>' : ''}</g>`; }).join('');
    return `<svg viewBox="-2 ${top - 2} ${W + 4} ${H + 4}" class="grp mg ${cls}" style="--vw:${Math.round((W + 4) * K104)};--vh:${Math.round((H + 4) * K104)}">${DEFS}${g}</svg>`;
  }
  /* ---------- bicicletas gel (2 ruedas), sobres, filas ---------- */
  /* color: todas del mismo color (para nombrar un grupo); centra: la última fila, si queda incompleta, va al medio */
  function bikes(k, cols = Math.min(k, 3), { color = '', centra = false, cls = '' } = {}) {
    const W = 68, H = 50, BC = ['rosa', 'azul', 'menta', 'amarillo', 'lila', 'naranja'];
    const one = p => `<g class="bf-it" style="--d:0"><g class="bf-a"><g transform="translate(32 42)">${piso(0, 30)}</g>`
      + [13, 51].map(x => gel(C(x, 29, 11), 'oscuro', 1.2) + `<circle cx="${x}" cy="29" r="6.4" fill="#f3f1fb" stroke="#8a809e" stroke-width="1"/>`).join('')
      + `<path d="M13 29L25 13H43L51 29M25 13L32 29H13M32 29L43 13" fill="none" stroke="${PAL[p][3]}" stroke-width="5.2" stroke-linecap="round" stroke-linejoin="round"/><path d="M13 29L25 13H43L51 29M25 13L32 29H13M32 29L43 13" fill="none" stroke="${PAL[p][1]}" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/><path d="M26 12H41" stroke="#fff" stroke-width="1.2" stroke-linecap="round" opacity=".7"/>`
      + gel(R(19, 6, 12, 5, 2.5), 'lila', 1) + `<path d="M43 13l-2 -7h7" fill="none" stroke="#4a4060" stroke-width="3" stroke-linecap="round"/>` + gel(P('M47 3L59 3L57 12L49 12Z'), 'vainilla', 1) + `<circle cx="51" cy="2.6" r="2.4" fill="#ff8cbf"/><circle cx="55.4" cy="2.2" r="2" fill="#5fb0ff"/>`
      // ruedas sin cara (dueña, 23-12: «no aporta nada la cara»): se cuentan; llevan su eje, sus rayos y un brillo
      + [13, 51].map(x => `<path d="M${x} 23.4V34.6M${x - 4.9} 26.2L${x + 4.9} 31.8M${x - 4.9} 31.8L${x + 4.9} 26.2" stroke="#a59cb8" stroke-width=".9" stroke-linecap="round"/><circle cx="${x}" cy="29" r="2" fill="${PAL[p][1]}" stroke="${PAL[p][3]}" stroke-width=".9"/>`).join('') + '</g></g>';
    return `<svg viewBox="0 -2 ${cols * W} ${Math.ceil(k / cols) * H + 4}" class="grp mg bikes ${cls}" style="--vw:${cols * W};--vh:${Math.ceil(k / cols) * H + 4}">${DEFS}${Array.from({ length: k }, (_, i) => `<g class="bf-g" style="--g:${i}" transform="translate(${((i % cols) + (centra && Math.floor(i / cols) === Math.ceil(k / cols) - 1 && k % cols ? (cols - k % cols) / 2 : 0)) * W} ${Math.floor(i / cols) * H})">${one(color || BC[i % 6])}</g>`).join('')}</svg>`;
  }
  function sobres(k, t, cols = Math.min(k, 3)) {
    const W = 92, h = t === 10 ? 50 : 32, H = h + 14, SC = ['rosa', 'azul', 'lila', 'menta', 'amarillo', 'naranja'];
    const one = (p, i) => `<g class="bf-it" style="--d:0"><g class="bf-a">${gel(R(2, 2, 84, h + 4, 11), p, 1.6)}${arc('M8 8Q14 4.5 24 4.5', 2, .7)}${Array.from({ length: t }, (_, j) => { const x = 10 + (j % 5) * 15.2, y = 7 + Math.floor(j / 5) * 21; return gel(R(x, y, 12, 16, 3), 'blanco', .9) + `<path transform="translate(${x + 6} ${y + 8}) scale(.42)" d="M0 -9L2.6 -3L9 -2.6L4 1.8L5.6 8.4L0 5L-5.6 8.4L-4 1.8L-9 -2.6L-2.6 -3Z" fill="${PAL[['amarillo', 'rosa', 'azul', 'verde', 'lila'][(j + i) % 5]][1]}"/>`; }).join('')}</g></g>`;
    return `<svg viewBox="0 0 ${cols * W} ${Math.ceil(k / cols) * H}" class="grp mg sobres" style="--vw:${cols * W};--vh:${Math.ceil(k / cols) * H}">${DEFS}${Array.from({ length: k }, (_, i) => `<g class="bf-g" style="--g:${i}" transform="translate(${(i % cols) * W} ${Math.floor(i / cols) * H})">${one(SC[i % 6], i)}</g>`).join('')}</svg>`;
  }
  function filas(r, c, { band = false, col = 'rosa' } = {}) {
    const S = 27, P2 = 8, p = PAL[col] ? col : 'rosa';
    const bands = band ? Array.from({ length: r }, (_, i) => gel(R(2, P2 / 2 + i * S + 1, c * S + P2 - 4, S - 2, 13), 'vainilla', 1.2)).join('') : '';
    const dots = Array.from({ length: r * c }, (_, i) => `<g transform="translate(${P2 / 2 + S / 2 + (i % c) * S} ${P2 / 2 + S / 2 + Math.floor(i / c) * S})">${gel(C(0, 0, 10.4), p, 1.2)}${arc('M-6.5 -3Q-5.5 -6 -2.5 -6.8', 1.6)}${face(1, .62)}</g>`).join('');
    return `<svg viewBox="0 0 ${c * S + P2} ${r * S + P2}" class="grp mg arr" style="--c:${c};--r:${r}">${DEFS}${bands}${dots}</svg>`;
  }
  /* ---------- dibujos de los cuentos (gel) ---------- */
  const STORY = {
    pajaro: () => `<g transform="translate(20 20) scale(1.18)">${ave.pajaro()}</g>`, // de frente: se ven sus 2 alas (se cuentan)
    calcetin: () => [[6, 'lila'], [21, 'rosa']].map(([x, p]) => gel(P(`M${x} 5Q${x} 3 ${x + 2} 3H${x + 9}Q${x + 11} 3 ${x + 11} 5V23Q${x + 11} 35 ${x} 35Q${x - 5} 35 ${x - 5} 30Q${x - 5} 25 ${x} 25Z`), p) + `<path d="M${x} 8H${x + 11}M${x} 12H${x + 11}" stroke="#fff" stroke-width="1.8" opacity=".8"/><g transform="translate(${x + 3} 27)">${face(0, .6)}</g>`).join(''),
    /* mano: palma redonda con 4 dedos gorditos y pulgar, todos del mismo largo aproximado y redondeados */
    mano: () => gel(P('M10 22Q9 11 11 9.5Q13 8 14.5 10L15 16L15.5 7Q16 4.5 18.3 4.5Q20.6 4.5 20.8 7L21 15L21.5 6Q22 3.4 24.3 3.6Q26.6 3.8 26.6 6.4L26.4 15.5L27.6 8.6Q28.2 6.4 30.2 6.8Q32.2 7.2 32 9.6L31 24Q34 19 36 19.6Q38 20.4 36.6 23.4L31.6 32Q29 37 21.5 37Q12 37 10 29Z'), 'salmon', 1.2)
      + `<path d="M15.2 16V18M21 15V17M26.4 15.5V17.5" stroke="#ec6a43" stroke-width=".8" stroke-linecap="round" opacity=".5"/><g transform="translate(21 27)">${face(0, .85)}</g>` + arc('M12.4 13Q12.6 10.6 14 10.4', 1.3),
    estrella: () => gel(P('M20 3.5Q21 3 22 4.2L25.6 12.6Q26 13.6 27.2 13.7L36 14.6Q37.4 15 36.6 16.4L30 22.4Q29.2 23.2 29.4 24.2L31.4 33Q31.4 34.6 30 34.2L22 29.8Q21 29.3 20 29.8L12 34.2Q10.6 34.6 10.6 33L12.6 24.2Q12.8 23.2 12 22.4L5.4 16.4Q4.6 15 6 14.6L14.8 13.7Q16 13.6 16.4 12.6Z'), 'amarillo', 1.2) + `<g transform="translate(21 21)">${face(0, .9)}</g>` + arc('M15 14Q17 9 19.5 7.4', 1.6),
    caja: () => Array.from({ length: 10 }, (_, i) => gel(R(7 + i * 2.7, 4 + (i % 2) * 2, 2.4, 16, 1), VAR[i % 8], .5)).join('') + gel(R(5, 16, 30, 20, 5), 'amarillo', 1.2) + `<text x="20" y="24.6" font-size="6.6" font-weight="900" text-anchor="middle" fill="#fff" font-family="sans-serif">10</text><g transform="translate(20 30)">${face(0, .7)}</g>`,
    canasto: () => [[11, 14], [17, 11], [23, 14], [29, 11], [14, 8], [26, 8]].map(([x, y]) => gel(C(x, y + 4, 5), 'rojo', .9)).join('') + gel(P('M4 18H36L32 36H8Z'), 'cafe', 1.2) + `<path d="M6 24H34M14 18L13 36M26 18L27 36" stroke="#a86b38" stroke-width=".9" opacity=".8"/><text x="20" y="34" font-size="6.6" font-weight="900" text-anchor="middle" fill="#fff" font-family="sans-serif">10</text><g transform="translate(20 20.8)">${face(0, .6)}</g>`,
  };
  const STORY_KEYS = ['pajaro', 'calcetin', 'mano', 'estrella', 'caja', 'canasto'];
  const storyIco = k => `<svg class="bf-st" viewBox="0 0 40 40" width="1.15em" height="1.15em">${DEFS}${STORY[k]()}</svg>`;
  /* KIT: las piezas del estilo Gel para otros capítulos (capítulo 6 Medición, js/medicion.js) */
  return { THEMES, grp, bikes, sobres, filas, storyIco, STORY_KEYS, ave, veh, bicho, perfil, KIT: { PAL, DEFS, P, C, E, R, gel, arc, dot, piso, face, leaf, ITEM, CARD } };
})();
/* cosas que se agrupan, cada una con su recipiente y tarjeta; se sortean (ver msQ y meQ) */
const MTH = MG.THEMES;
/* recipientes por fila según la pantalla: de pie caben 3 (así crecen); acostada, hasta 5. 4 siempre en 2 × 2 */
const mNarrow = () => innerWidth < innerHeight;
const mCols = (n, wide = 5) => n === 4 ? 2 : mNarrow() ? (n <= 3 ? n : 3) : Math.min(n, wide);
function grpSvg(sizes, th, { cols = mCols(sizes.length), cls = '', tap = false } = {}) { return MG.grp(sizes, th, { cols, cls, tap }); }
/* filas (arreglos): dulces en filas; en azul el arreglo girado */
function arrSvg(r, c, { band = false, col = '#ff8a3d' } = {}) { return MG.filas(r, c, { band, col: col === '#4ea8ff' ? 'azul' : 'rosa' }); }
/* bicicletas: cada una con 2 ruedas */
function bikeSvg(k) { return MG.bikes(k, mNarrow() ? Math.min(k, 3) : k > 5 ? Math.ceil(k / 2) : k); }
/* sobres de láminas: t = 5 (una fila) o 10 (dos filas de 5, como la decena) */
function sobreSvg(k, t, cols = mNarrow() ? Math.min(k, 3) : k > 4 ? Math.ceil(k / 2) : k) { return MG.sobres(k, t, cols); }
/* «parte y suma»: t · k = t · a + t · b */
const partHtml = (t, k, a, { miss = false, sums = false, show = false } = {}) => `<div class="ptree"><span class="ptr">${ex(t, k)} <i>=</i> ${ex(t, a)} <i>+</i> ${ex(t, miss ? '<span class="mq">?</span>' : k - a)}</span>${sums ? `<span class="ptr">${t * a} <i>+</i> ${t * (k - a)} <i>=</i> ${show ? `<b>${t * k}</b>` : '<span class="mq">?</span>'}</span>` : ''}</div>`;
const bigQ = (html, sub = '') => `<div class="nshape"><div class="mbig">${html}</div>${sub ? `<span class="mcap">${sub}</span>` : ''}</div>`;
const capOf = txt => `<span class="mcap">${txt}</span>`;

/* ---------- opciones ---------- */
function mOpts(right, cands, say, hint) {
  const w = [];
  for (const v of [...shuffle(cands), right + 1, right - 1, right + 2, right + 3]) if (v !== right && v > 0 && v <= 100 && !w.includes(v) && w.length < 2) w.push(v);
  return shuffle([right, ...w]).map(v => ({ html: v, ok: v === right, say, hint }));
}
const prodOpts = (g, n, say, hint) => mOpts(g * n, [g * n + n, g * n - n, g + n, g * n + g, g * n - g], say, hint);
const unequal = (g, n) => { // g grupos casi iguales, uno distinto (siempre se nota)
  const s = Array(g).fill(n), i = rnd(0, g - 1); s[i] = n + (n > 2 && Math.random() < .5 ? -rnd(1, n - 1) : rnd(1, 2)); return s; };

/* poner las cosas: cada toque en un plato suma UNA y Poli la cuenta; al llegar, el plato queda en verde (24-12; la dueña preguntó cómo se
   explica: se dice en la pregunta y en la etiqueta) */
function armaQ() {
  const th = pick(MTH, 1)[0], g = rnd(2, 4), n = rnd(2, 5), una = `${th.f ? 'una' : 'un'} ${th.one}`, FEM = ['frutera', 'bandeja', 'caja', 'tina', 'isla', 'pista', 'pecera', 'hoja'].includes(th.c1);
  return { prompt: `Pon ${n} en cada ${th.c1}`, voice: `Cada toque pone ${una}. Pon ${n} ${th.pl} en cada ${th.c1}.`, shape: `<div class="nshape"><div class="pls g${g}">${Array.from({ length: g }, (_, i) => `<button class="plt" data-i="${i}" aria-label="${cap(th.c1)} ${i + 1}">${MG.grp([0], th, { cols: 1 })}<em>0</em></button>`).join('')}</div></div>`,
    opts: [g * n, g * n + 1, g * n + 2].map((v, i) => ({ html: v, ok: !i, say: '', hint: '' })),
    tap: { sel: '.plt', label: `Cada toque pone ${una}`, g, n, monta: (body, win, miss) => { const v = Array(g).fill(0); let fin = false;
      $$('.plt', body).forEach((b, i) => b.onclick = () => { if (fin) return; if (v[i] >= n) return miss(`Ahí ya hay ${n}. Sigue con ${FEM ? 'otra' : 'otro'} ${th.c1}.`);
        v[i]++; $('svg', b).outerHTML = MG.grp([v[i]], th, { cols: 1 }); $('em', b).textContent = v[i]; sfx.tap(v[i]); speak(String(v[i])); b.classList.toggle('ok', v[i] === n);
        if (v.every(x => x === n)) { fin = true; setTimeout(() => body.isConnected && win(`¡Sí! ${g} ${th.conts} con ${n} son ${vez(g, n)}: ${exV(g, n)} es ${g * n}.`), 500); } }); } } };
}
/* ---------- preguntas (juegos, Repaso y Gran Desafío) ---------- */
function msQ(type) {
  const th = pick(MTH, 1)[0], g = rnd(2, 5), n = rnd(2, 5), pic = grpSvg(Array(g).fill(n), th);
  const say = `¡Sí! Son ${vez(g, n)}. ${cap(exV(g, n))} es ${g * n}.`, hint = `Cuenta ${th.conts}: son las veces. Después mira cuántas cosas hay en cada ${th.c1}.`;
  if (type === 'sum') {
    const wrong = [[g + 1, n], [g - 1, n], [g, n + 1], [g, n - 1]].filter(([a, b]) => a >= 2 && b >= 1 && !(a === g && b === n));
    return { prompt: '¿Qué suma muestra el dibujo?', voice: '¿Qué suma muestra el dibujo?', cls: 'txt msum2', shape: `<div class="nshape">${pic}</div>`,
      opts: shuffle([{ html: sumH(n, g), ok: true, say: `¡Sí! ${g} ${th.conts} con ${n} son ${sumH(n, g).replace(/\+/g, 'más')}.` },
        ...pick(wrong, 2).map(([a, b]) => ({ html: sumH(b, a), ok: false, hint: `Mira: hay ${g} ${th.conts} y en cada ${th.c1} hay ${n}.` }))]) };
  }
  if (type === 'mul') {
    const wrong = [[g + 1, n], [g - 1, n], [g, n + 1], [g, n - 1]].filter(([a, b]) => a >= 1 && b >= 1 && !(a === g && b === n) && !(a === n && b === g));
    return { prompt: '¿Qué multiplicación muestra?', voice: '¿Qué multiplicación muestra el dibujo?', cls: 'txt', shape: `<div class="nshape">${pic}</div>`,
      opts: shuffle([{ html: ex(g, n), ok: true, say }, ...pick(wrong, 2).map(([a, b]) => ({ html: ex(a, b), ok: false, hint: `Primero van las veces: cuántos grupos hay. Después, cuánto hay en cada ${th.c1}.` }))]) };
  }
  if (type === 'tot') return { prompt: `${th.f ? '¿Cuántas' : '¿Cuántos'} ${th.pl} hay?`,
    shape: `<div class="nshape">${pic}${capOf(`${vez(g, n)}`)}</div>`, opts: prodOpts(g, n, say, `Cuenta de ${n} en ${n}.`) };
  // pic: ¿qué dibujo muestra g · n? (los incorrectos nunca son el dibujo dado vuelta)
  const g2 = rnd(2, 4), n2 = rnd(2, 4), mk = (a, b) => grpSvg(Array(a).fill(b), th, { cols: a <= 2 ? a : 2, cls: 'mgo' });
  const wrong = pick([[g2 + 1, n2], [g2 - 1, n2], [g2, n2 + 1], [g2, n2 - 1]].filter(([a, b]) => a >= 1 && b >= 1 && a <= 5 && b <= 5 && !(a === n2 && b === g2)), 2);
  return { prompt: `¿Qué dibujo muestra ${ex(g2, n2)}?`, voice: `¿Qué dibujo muestra ${exV(g2, n2)}?`,
    opts: shuffle([{ html: mk(g2, n2), ok: true, say: `¡Sí! ${g2} ${th.conts} con ${n2} en cada ${th.c1}.` }, ...wrong.map(([a, b]) => ({ html: mk(a, b), ok: false, hint: `Busca ${g2} ${th.conts} y ${n2} en cada ${th.c1}.` }))]) };
}
function meQ(type) {
  const th = pick(MTH, 1)[0];
  if (type === 'not' || type === 'yes') {
    const mk = s => grpSvg(s, th, { cols: s.length <= 2 ? s.length : 2, cls: 'mgo' });
    const eq = () => Array(rnd(2, 4)).fill(rnd(2, 4)), uq = () => unequal(rnd(2, 4), rnd(2, 4));
    const odd = type === 'not' ? uq() : eq(), seen = new Set([odd.join()]), rest = [];
    while (rest.length < 2) { const s = type === 'not' ? eq() : uq(); if (!seen.has(s.join())) { seen.add(s.join()); rest.push(s); } } // tres dibujos distintos
    return { prompt: type === 'not' ? '¿Cuál NO es multiplicación?' : '¿Cuál sí es multiplicación?',
      opts: shuffle([{ html: mk(odd), ok: true, say: type === 'not' ? '¡Sí! Ahí los grupos no tienen lo mismo.' : '¡Sí! Todos los grupos tienen lo mismo.' },
        ...rest.map(s => ({ html: mk(s), ok: false, hint: type === 'not' ? 'Ahí todos los grupos tienen lo mismo: sí es multiplicación.' : 'Mira bien: ahí un grupo tiene distinto.' }))]) };
  }
  const r = rnd(2, 5), c = rnd(2, 6);
  if (type === 'arr') {
    const wrong = [[r + 1, c], [r - 1, c], [r, c + 1], [r, c - 1]].filter(([a, b]) => a >= 1 && b >= 1 && !(a === r && b === c) && !(a === c && b === r));
    return { prompt: '¿Qué multiplicación muestran las filas?', cls: 'txt', shape: `<div class="nshape">${arrSvg(r, c, { band: true })}</div>`,
      opts: shuffle([{ html: ex(r, c), ok: true, say: `¡Sí! ${r} filas de ${c}. ${cap(exV(r, c))} es ${r * c}.` }, ...pick(wrong, 2).map(([a, b]) => ({ html: ex(a, b), ok: false, hint: 'Cuenta las filas primero. Después, cuántos dulces tiene cada fila.' }))]) };
  }
  // turn: el mismo arreglo girado
  const c2 = c === r ? c + 1 : c;
  return { prompt: '¿Cuántos dulces hay en cada uno?', shape: `<div class="nshape mturn">${arrSvg(r, c2, {})}<span class="mrot">↻</span>${arrSvg(c2, r, { col: '#4ea8ff', dk: '#2a7fd6' })}</div>`,
    opts: mOpts(r * c2, [r * c2 + r, r * c2 - c2, r + c2, r * c2 + 1], `¡Sí! ${exV(r, c2)} y ${exV(c2, r)} dan ${r * c2}. ¡Al girar da lo mismo!`, 'Son los mismos dulces, solo que girados. Cuenta uno de los dos.') };
}
function partQ(t, mode) {
  const k = rnd(3, 10), a = pick([...new Set([5, 2, 1, Math.floor(k / 2)])].filter(x => x > 0 && x < k), 1)[0], b = k - a;
  const say = `¡Sí! ${exV(t, k)} es ${exV(t, a)} más ${exV(t, b)}. Eso es ${t * a} más ${t * b}, ${t * k}.`;
  if (mode === 'miss') return { prompt: '¿Qué número falta?', voice: `Partimos ${exV(t, k)}. ¿Qué número falta?`, shape: `<div class="nshape">${partHtml(t, k, a, { miss: true })}</div>`,
    opts: mOpts(b, [b + 1, b - 1, k, a, b + 2], `¡Sí! ${k} es ${a} más ${b}.`, `Piensa: ${a} más cuánto da ${k}.`) };
  return { prompt: 'Parte y suma', voice: `Partimos ${exV(t, k)} en dos. ¿Cuánto es?`, shape: `<div class="nshape">${partHtml(t, k, a, { sums: true })}</div>`,
    opts: mOpts(t * k, [t * k + t, t * k - t, t * a, t * b, t * k + 1], say, `Suma ${t * a} más ${t * b}.`) };
}
function resQ(t) {
  const k = rnd(1, 10);
  return { prompt: '¿Cuánto es?', voice: `¿Cuánto es ${exV(t, k)}?`, shape: bigQ(`${ex(t, k)} <i>=</i> <span class="mq">?</span>`),
    opts: mOpts(t * k, [t * k + t, t * k - t, t + k, t * (k + 1), t * k + 1], `¡Sí! ${exV(t, k)} es ${t * k}.`, `Cuenta de ${t} en ${t}, ${k === 1 ? 'una vez' : k + ' veces'}.`) };
}
function seqQ(t) {
  const s0 = rnd(1, 5), vals = Array.from({ length: 5 }, (_, i) => t * (s0 + i)), i = rnd(1, 4);
  return { prompt: '¿Qué número falta?', voice: `Contamos de ${t} en ${t}. ¿Qué número falta?`, shape: `<div class="nshape">${seqHtml(vals, { miss: [i], hops: true })}</div>`,
    opts: mOpts(vals[i], [vals[i] + 1, vals[i] - 1, vals[i] + t, vals[i] - t, vals[i] + 10], `¡Sí! De ${t} en ${t} llegas al ${vals[i]}.`, `Mira: cada número tiene ${t} más que el anterior.`) };
}
function bikeQ() {
  const k = rnd(2, 10);
  return { prompt: '¿Cuántas ruedas hay?', shape: `<div class="nshape">${bikeSvg(k)}${capOf(`${k} bicicletas`)}</div>`,
    opts: mOpts(2 * k, [2 * k + 2, 2 * k - 2, k, 2 * k + 1], `¡Sí! ${vez(k, 2)} son ${2 * k} ruedas.`, 'Cada bicicleta tiene 2 ruedas. Cuenta de 2 en 2.') };
}
function sobreQ() {
  const t = pick([5, 10], 1)[0], k = rnd(2, t === 5 ? 8 : 6);
  return { prompt: '¿Cuántas láminas hay?', shape: `<div class="nshape">${sobreSvg(k, t)}${capOf(`${k} sobres de ${t}`)}</div>`,
    opts: mOpts(t * k, [t * k + t, t * k - t, t + k, t * k + 1], `¡Sí! ${vez(k, t)} son ${t * k}.`, `Cuenta de ${t} en ${t}: un sobre, otro sobre…`) };
}
function endQ() {
  const t = pick([5, 10], 1)[0], right = t * rnd(1, 10);
  const pool = Array.from({ length: 96 }, (_, i) => i + 3).filter(v => v % t && Math.abs(v - right) <= 12);
  const wrong = pick(pool, 2);
  return { prompt: `¿Cuál es de la tabla del ${t}?`, voice: `¿Qué número es de la tabla del ${t}?`,
    shape: bigQ(`${t}, ${2 * t}, ${3 * t}<i>…</i>`, t === 5 ? 'Terminan en 5 o en 0' : 'Siempre terminan en 0'),
    opts: shuffle([right, ...wrong]).map(v => ({ html: v, ok: v === right, say: `¡Sí! ${right} es de la tabla del ${t}.`, hint: t === 5 ? 'La tabla del 5 termina en 5 o en 0.' : 'La tabla del 10 siempre termina en 0.' })) };
}
/* cuentos de multiplicar: el dibujo muestra los grupos */
const STORIES = [
  { t: 2, ico: MG.storyIco('pajaro'), a: 'Cada pájaro tiene 2 alas.', q: k => `¿Cuántas alas tienen ${k} pájaros?` },
  { t: 2, ico: MG.storyIco('calcetin'), a: 'En un par hay 2 calcetines.', q: k => `¿Cuántos calcetines hay en ${k} pares?` },
  { t: 5, ico: MG.storyIco('mano'), a: 'Una mano tiene 5 dedos.', q: k => `¿Cuántos dedos hay en ${k} manos?` },
  { t: 5, ico: MG.storyIco('estrella'), a: 'Cada estrella tiene 5 puntas.', q: k => `¿Cuántas puntas tienen ${k} estrellas?` },
  { t: 10, ico: MG.storyIco('caja'), a: 'Cada caja trae 10 lápices.', q: k => `¿Cuántos lápices hay en ${k} cajas?` },
  { t: 10, ico: MG.storyIco('canasto'), a: 'Cada canasto tiene 10 manzanas.', q: k => `¿Cuántas manzanas hay en ${k} canastos?` },
];
function storyQ() {
  const S = pick(STORIES, 1)[0], k = rnd(2, 9), t = S.t;
  return { prompt: 'Cuento de multiplicar', voice: `${S.a} ${S.q(k)}`,
    shape: `<div class="nshape"><p class="mstory">${S.a} <b>${S.q(k)}</b></p><div class="memo">${Array(k).fill(`<span>${S.ico}</span>`).join('')}</div></div>`,
    opts: mOpts(t * k, [t * k + t, t * k - t, t + k, t * k + 1], `¡Sí! ${vez(k, t)} son ${t * k}.`, `Piensa: ${vez(k, t)}. Cuenta de ${t} en ${t}.`) };
}
Object.assign(NQ, {
  ms_sum: () => msQ('sum'), ms_mul: () => msQ('mul'), ms_tot: () => msQ('tot'), ms_pic: () => msQ('pic'), ms_arma: armaQ,
  me_not: () => meQ('not'), me_yes: () => meQ('yes'), me_arr: () => meQ('arr'), me_turn: () => meQ('turn'),
  m2_bike: bikeQ, m2_res: () => resQ(2), m2_part: () => partQ(2, pick(['miss', 'sum'], 1)[0]), m2_seq: () => seqQ(2),
  m5_bar: sobreQ, m5_res: () => resQ(pick([5, 10], 1)[0]), m5_end: endQ, m5_seq: () => seqQ(pick([5, 10], 1)[0]), m5_part: () => partQ(pick([5, 10], 1)[0], pick(['miss', 'sum'], 1)[0]), m5_prob: storyQ,
});
Object.assign(N_TOPIC, { ms_arma: 'msuma', ms_sum: 'msuma', ms_mul: 'msuma', ms_tot: 'msuma', ms_pic: 'msuma', me_not: 'mesmul', me_yes: 'mesmul', me_arr: 'mesmul', me_turn: 'mesmul',
  m2_bike: 'mtabla2', m2_res: 'mtabla2', m2_part: 'mtabla2', m2_seq: 'mtabla2', m5_bar: 'mtabla510', m5_res: 'mtabla510', m5_end: 'mtabla510', m5_seq: 'mtabla510', m5_part: 'mtabla510', m5_prob: 'mtabla510' });

/* ---------- islas del capítulo ---------- */
const MULS = [
  { id: 'msuma', title: 'Sumas que se repiten', short: 'Sumas iguales', isle: 'las sumas que se repiten', c: '#ff8a3d', d: '#e0651a', l: '#ffdcc4',
    chips: ['2 + 2 + 2', '3 veces 2'],
    acts: [{ k: 'lesson', t: 'Aprende', sub: 'De la suma a la multiplicación' }, { k: 'g1', t: 'Suma y por', sub: 'Elige la suma y la multiplicación' }, { k: 'g2', t: '¿Cuál es el dibujo?', sub: 'Encuentra el dibujo que calza' }] },
  { id: 'mesmul', title: '¿Es multiplicación?', short: '¿Es multiplicación?', isle: 'los grupos y las filas', c: '#4ea8ff', d: '#2a7fd6', l: '#cfe6ff',
    chips: ['Grupos iguales', 'Filas'],
    acts: [{ k: 'lesson', t: 'Aprende', sub: 'Grupos iguales y filas' }, { k: 'g1', t: 'Detective de grupos', sub: 'Descubre cuál sí y cuál no' }, { k: 'g2', t: 'Gira la fila', sub: 'Filas que dan lo mismo' }] },
  { id: 'mtabla2', title: 'La tabla del 2', short: 'Tabla del 2', isle: 'la tabla del 2', c: '#2ec4b6', d: '#1f9e92', l: '#c3f1ec',
    chips: ['2, 4, 6…', 'Parte y suma'],
    acts: [{ k: 'lesson', t: 'Aprende', sub: 'Ruedas de 2 en 2' }, { k: 'g1', t: 'Ruedas y más ruedas', sub: 'Cuenta de 2 en 2' }, { k: 'g2', t: 'Parte y suma', sub: 'Parte el número y suma' }] },
  { id: 'mtabla510', title: 'Las tablas del 5 y del 10', short: 'Tablas 5 y 10', isle: 'las tablas del 5 y del 10', c: '#9b6bff', d: '#7447e0', l: '#e0d3ff',
    chips: ['5, 10, 15…', '10, 20, 30…'],
    acts: [{ k: 'lesson', t: 'Aprende', sub: 'Sobres de 5 y de 10' }, { k: 'g1', t: 'Sobres de láminas', sub: 'Cuenta de 5 en 5 y de 10 en 10' }, { k: 'g2', t: 'Cuentos de multiplicar', sub: 'Problemas para resolver' }] },
].map(T => ({ ...T, kind: 'num', name: T.title, ch: 5 }));
/* íconos de la tarjeta del juego 1 de cada isla */
const MICO = {
  msuma: '<svg viewBox="0 0 24 24"><ellipse cx="7" cy="12" rx="5.5" ry="3.6" fill="#fff" stroke="#9fc3ff" stroke-width="1.4"/><ellipse cx="17" cy="12" rx="5.5" ry="3.6" fill="#fff" stroke="#9fc3ff" stroke-width="1.4"/><circle cx="5.3" cy="12" r="1.6" fill="#f2b14c"/><circle cx="8.7" cy="12" r="1.6" fill="#f2b14c"/><circle cx="15.3" cy="12" r="1.6" fill="#f2b14c"/><circle cx="18.7" cy="12" r="1.6" fill="#f2b14c"/></svg>',
  mesmul: '<svg viewBox="0 0 24 24">' + [0, 1, 2].map(r => [0, 1, 2, 3].map(c => `<circle cx="${4.5 + c * 5}" cy="${7 + r * 5}" r="1.9" fill="#4ea8ff"/>`).join('')).join('') + '</svg>',
  mtabla2: '<svg viewBox="0 0 24 24"><circle cx="6" cy="15" r="4.2" fill="none" stroke="#2b2d6e" stroke-width="1.8"/><circle cx="18" cy="15" r="4.2" fill="none" stroke="#2b2d6e" stroke-width="1.8"/><path d="M6 15l4.5-6h6L18 15M10.5 9l2.5 6H6" fill="none" stroke="#2ec4b6" stroke-width="2" stroke-linejoin="round"/></svg>',
  mtabla510: '<svg viewBox="0 0 24 24"><rect x="2" y="6" width="20" height="12" rx="3" fill="#e0d3ff" stroke="#9b6bff" stroke-width="1.5"/>' + Array.from({ length: 10 }, (_, i) => `<rect x="${4 + (i % 5) * 3.4}" y="${8 + Math.floor(i / 5) * 4.4}" width="2.6" height="3.4" rx=".6" fill="#ffc233"/>`).join('') + '</svg>',
};
MULS.forEach(T => { FIG[T.id] = T; T.ico = { g1: MICO[T.id] }; });
/* dibujo de cada isla (mapa, isla y stickers); white = blanco sobre el color de la burbuja del mapa */
const MICON = {
  msuma: w => [[25, 34], [75, 34], [50, 74]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="23" ry="15" fill="${w ? '#fff' : '#fff'}" ${w ? '' : 'stroke="#9fc3ff" stroke-width="3"'}/>` + [-7, 7].map(d => `<circle cx="${x + d}" cy="${y}" r="5.5" fill="${w ? 'rgba(43,45,110,.35)' : '#f2b14c'}" ${w ? '' : 'stroke="#c9822a" stroke-width="1.5"'}/>`).join('')).join(''),
  mesmul: w => Array.from({ length: 12 }, (_, i) => `<circle cx="${17 + (i % 4) * 22}" cy="${28 + Math.floor(i / 4) * 22}" r="8.5" fill="${w ? '#fff' : '#4ea8ff'}" ${w ? '' : 'stroke="#2a7fd6" stroke-width="2.5"'}/>`).join(''),
  mtabla2: w => `<g stroke-linecap="round" stroke-linejoin="round"><circle cx="24" cy="62" r="17" fill="none" stroke="${w ? '#fff' : '#2b2d6e'}" stroke-width="6"/><circle cx="76" cy="62" r="17" fill="none" stroke="${w ? '#fff' : '#2b2d6e'}" stroke-width="6"/><path d="M24 62L42 36H68L76 62M42 36L52 62H24M52 62L68 36" fill="none" stroke="${w ? '#fff' : '#2ec4b6'}" stroke-width="7"/><path d="M34 28h14" stroke="${w ? '#fff' : '#2b2d6e'}" stroke-width="6"/></g>`,
  mtabla510: w => `<rect x="6" y="20" width="88" height="60" rx="12" fill="${w ? 'rgba(255,255,255,.25)' : '#e0d3ff'}" stroke="${w ? '#fff' : '#9b6bff'}" stroke-width="4"/>` + Array.from({ length: 10 }, (_, i) => `<rect x="${14 + (i % 5) * 15.5}" y="${28 + Math.floor(i / 5) * 24}" width="12" height="19" rx="3" fill="${w ? '#fff' : '#ffc233'}" ${w ? '' : 'stroke="#e09a00" stroke-width="1.8"'}/>`).join(''),
};
const _numIconMul = numIcon;
numIcon = (id, white) => MICON[id] ? `<svg viewBox="0 0 100 100">${MICON[id](white)}</svg>` : _numIconMul(id, white);
CH[5] = {
  nodes: ['intro5', ...MULS.map(T => T.id), 'challengeMul'], intro: 'intro5', chal: 'challengeMul', figs: MULS, label: '<span class="cn">5 · </span>Multiplicación', nm: 'Multiplicación',
  ico: '<svg viewBox="0 0 24 24"><rect x="1.5" y="1.5" width="21" height="21" rx="6" fill="#ff8a3d"/>' + Array.from({ length: 6 }, (_, i) => `<circle cx="${7 + (i % 3) * 5}" cy="${9.5 + Math.floor(i / 3) * 5}" r="1.9" fill="#fff"/>`).join('') + '</svg>',
  introLabel: 'Multiplicar', sticker: () => [gx('Multiplicadora', 'Multiplicador'), 'Qué es multiplicar'], chalTitle: 'Gran Desafío de Multiplicación', champ: () => gx('una campeona', 'un campeón') + ' de la multiplicación',
  hello: n => `¡${gx('Bienvenida', 'Bienvenido')} al capítulo de la multiplicación, ${n}! Toca la isla verde.`,
  types: ['n:ms_mul', 'n:ms_sum', 'n:me_not', 'n:m2_res', 'n:m2_part', 'n:m5_res', 'n:m5_prob', 'n:m5_prob'],
};

/* ---------- lección de inicio: ¿qué es multiplicar? ---------- */
const mBig = (html, sub) => `<div class="col"><div class="mbig">${html}</div>${sub ? `<span class="sub">${sub}</span>` : ''}</div>`;
/* tocar cada recipiente para contar de n en n */
function stepTapGroups(b, ctx, g, n, th, done) {
  b.innerHTML = `<div class="col">${grpSvg(Array(g).fill(n), th, { tap: true, cls: 'tapg' })}<div class="counter"><b class="cnt">0</b> ${th.pl}</div></div>`;
  let k = 0;
  $$('.pl', b).forEach(p => p.onclick = () => {
    if (p.dataset.done) return;
    p.dataset.done = 1; p.classList.add('on'); k++;
    $$('.bf-it', p).forEach((it, j) => setTimeout(() => it.classList.add('lit'), j * 140)); // sus cosas se iluminan una a una
    $('.plc', p).textContent = k * n; $('.cnt', b).textContent = k * n;
    sfx.tap(k); speak(String(k * n));
    if (k === g) setTimeout(() => { if (!b.isConnected) return; $('.counter', b).classList.add('full'); sfx.ok(); poli.cheer(done); ctx.unlock(); }, 500);
  });
}
function lessonIntroMul() {
  const th = pick(MTH, 1)[0];
  runSteps([
    { gate: true, say: `¡Hola, ${save.name}! Hay 3 ${th.conts}, con 2 ${th.pl} en cada ${th.c1}. Toca cada ${th.c1} para contar de 2 en 2.`,
      render: (b, c) => stepTapGroups(b, c, 3, 2, th, `¡Contaste de 2 en 2! 2, 4, 6. Hay 6 ${th.pl}.`) },
    { say: 'Lo que contaste es una suma de números iguales: 2 más 2 más 2 es 6.', render: b => b.innerHTML = `<div class="col">${grpSvg([2, 2, 2], th)}<div class="mbig">2 + 2 + 2 <i>=</i> 6</div></div>` },
    { say: 'Cuando repites lo mismo, se dice veces. 3 veces 2 son 6.', render: b => b.innerHTML = mBig('<span class="mv">3</span> veces <span class="mn">2</span> son 6', `3 ${th.conts} · 2 en cada ${th.c1}`) },
    { say: 'Y se escribe con un punto: 3 por 2 es igual a 6. ¡El punto se lee por! Eso es multiplicar.', render: b => b.innerHTML = mBig(`<span class="mv">3</span><i class="por">·</i><span class="mn">2</span> <i>=</i> 6`, 'Se lee «3 por 2»') },
    askStepV('Ahora tú.', () => { let q; do q = NQ.ms_pic(); while (!q.voice.endsWith(`${exV(2, 4)}?`)); return q; }),
    doneStep('intro5', '¡Muy bien!', 'Se abre la isla de las sumas que se repiten', `¡Genial, ${save.name}! Ya sabes qué es multiplicar.`),
  ], () => go('map'), '#1b9f72');
}

/* ---------- lecciones de las islas ---------- */
NUMLESSON.msuma = F => {
  const th = pick(MTH, 1)[0], g = pick([3, 4], 1)[0], n = pick([2, 3, 5], 1)[0];
  runSteps([
    { say: `Hay ${g} ${th.conts}, con ${n} ${th.pl} en cada ${th.c1}. Sumamos ${Array(g).fill(n).join(' más ')}. ¡Son ${g * n}!`,
      render: b => b.innerHTML = `<div class="col">${grpSvg(Array(g).fill(n), th)}<div class="mbig">${sumH(n, g)} <i>=</i> ${g * n}</div></div>` },
    { say: `Son ${vez(g, n)}. Se escribe ${exV(g, n)} igual a ${g * n}. El primer número dice cuántas veces; el segundo, cuánto hay en cada ${th.c1}.`,
      render: b => b.innerHTML = mBig(`<span class="mv">${g}</span><i class="por">·</i><span class="mn">${n}</span> <i>=</i> ${g * n}`, `<span class="mv">${g} veces</span> <span class="mn">${n}</span>`) },
    askStepV('Ahora tú.', NQ.ms_sum),
    askStepV('', NQ.ms_mul),
    doneStep(F.id, '¡Lección completa!', 'Sumar iguales es multiplicar', `¡Lo lograste, ${save.name}! Ya sabes pasar de la suma a la multiplicación.`),
  ], () => go('island', { id: F.id }), F.d);
};
NUMLESSON.mesmul = F => {
  const th = pick(MTH, 1)[0];
  runSteps([
    { say: 'Para multiplicar, todos los grupos deben tener lo mismo. Aquí sí: 3, 3 y 3. Aquí no: 3, 1 y 4.',
      render: b => b.innerHTML = `<div class="duo mduo"><div class="panel"><span class="tagx" style="background:var(--good)">✓ Sí</span>${grpSvg([3, 3, 3], th, { cols: 3 })}<p>3, 3 y 3</p></div>
        <div class="panel"><span class="tagx" style="background:#ff8a3d">✗ No</span>${grpSvg([3, 1, 4], th, { cols: 3 })}<p>3, 1 y 4</p></div></div>` },
    askStepV('Ahora tú.', NQ.me_not),
    { say: 'Las cosas también se ordenan en filas. Aquí hay 3 filas de 5. 3 por 5 es 15.', render: b => b.innerHTML = `<div class="col">${arrSvg(3, 5, { band: true })}<div class="mbig">${ex(3, 5)} <i>=</i> 15</div></div>` },
    { say: 'Si giras las filas, quedan 5 filas de 3. ¡Y siguen siendo 15! 3 por 5 y 5 por 3 dan lo mismo.',
      render: b => b.innerHTML = `<div class="col"><div class="nshape mturn">${arrSvg(3, 5)}<span class="mrot">↻</span>${arrSvg(5, 3, { col: '#4ea8ff', dk: '#2a7fd6' })}</div><div class="mbig">${ex(3, 5)} <i>=</i> ${ex(5, 3)} <i>=</i> 15</div></div>` },
    askStepV('', NQ.me_arr),
    doneStep(F.id, '¡Lección completa!', 'Grupos iguales y filas', `¡Excelente, ${save.name}! Ya sabes cuándo hay multiplicación.`),
  ], () => go('island', { id: F.id }), F.d);
};
/* «parte y suma»: las bicicletas de cada parte, con su color (morado: 3 bicicletas; naranjo: una) */
const pysBici = (n, color) => MG.bikes(n, Math.min(n, 2), { color, centra: true, cls: 'pysv' });
const pysGrupos = (a, b, cls = '') => `<div class="pq ${cls}"><div class="pg pg2">${pysBici(3, 'lila')}${a ? `<b class="ec nc2">${a}</b>` : ''}</div>${cls === 'mas' ? '<b class="mas">+</b>' : ''}<div class="pg pg1">${pysBici(1, 'naranja')}${b ? `<b class="ec nc1">${b}</b>` : ''}</div></div>`;
NUMLESSON.mtabla2 = F => runSteps([
  { say: 'Cada bicicleta tiene 2 ruedas. Una bicicleta, 2 ruedas. 2 bicicletas, 4 ruedas. 3 bicicletas, 6 ruedas. ¡Contamos de 2 en 2!',
    render: b => b.innerHTML = `<div class="trio">${[1, 2, 3].map(k => `<div class="panel">${bikeSvg(k)}<p><b>${2 * k}</b> ruedas</p></div>`).join('')}</div>` },
  { say: 'Esta es la tabla del 2. 2, 4, 6, 8, 10… Se escribe 2 por 1, 2 por 2, 2 por 3. Como viste en las filas, el orden no cambia el resultado.',
    render: b => b.innerHTML = `<div class="ttab">${Array.from({ length: 10 }, (_, i) => `<span>${ex(2, i + 1)} <i>=</i> <b>${2 * (i + 1)}</b></span>`).join('')}</div>` },
  /* parte y suma, una idea por pantalla (norma de la dueña, 23-12): el problema, partir, cada parte y sumar. Cada parte tiene su color
     en las bicicletas, en los números y en lo que dice Poli */
  { say: '¿Cuántas ruedas tienen 4 bicicletas? Es 2 por 4. Si no te acuerdas, hay un truco.',
    render: b => b.innerHTML = `<div class="col pys"><h2>¿Y si no me acuerdo?</h2><div class="pq"><div class="pg pg0">${pysBici(4, 'azul')}</div></div><div class="mbig">${ex(2, 4)} <i>=</i> <span class="mq">?</span></div></div>` },
  { say: 'Parte el grupo: {2|3 bicicletas} por acá y {1|una} por allá.',
    render: b => b.innerHTML = `<div class="col pys"><h2>Parte</h2>${pysGrupos('', '', 'junto')}<div class="mbig">${ex(2, 4)} <i>=</i> <span class="nc2">${ex(2, 3)}</span> <i>+</i> <span class="nc1">${ex(2, 1)}</span></div></div>` },
  { say: '{2|3 bicicletas tienen 6 ruedas}. {1|Una bicicleta tiene 2}.',
    render: b => b.innerHTML = `<div class="col pys"><h2>Cada parte</h2>${pysGrupos(`${ex(2, 3)} = 6`, `${ex(2, 1)} = 2`)}</div>` },
  { say: '{2|6} más {1|2} es 8. Entonces, 2 por 4 es 8. ¡Partiste y sumaste!',
    render: b => b.innerHTML = `<div class="col pys"><h2>Suma</h2>${pysGrupos('6', '2', 'mas')}<div class="mbig"><span class="nc2">6</span> <i>+</i> <span class="nc1">2</span> <i>=</i> <b>8</b></div><div class="mbig pfin">${ex(2, 4)} <i>=</i> <b>8</b></div></div>` },
  { say: 'Los números que multiplicas se llaman factores. El resultado se llama producto.',
    render: b => b.innerHTML = `<div class="col"><div class="mbig fp"><span><span class="mv">2</span><small>factor</small></span><i class="por">·</i><span><span class="mn">4</span><small>factor</small></span><i>=</i><span><b>8</b><small>producto</small></span></div></div>` },
  askStepV('Ahora tú.', NQ.m2_bike),
  askStepV('Ahora parte y suma.', () => partQ(2, 'sum')),
  doneStep(F.id, '¡Lección completa!', 'La tabla del 2: 2, 4, 6, 8…', `¡Muy bien, ${save.name}! Ya sabes la tabla del 2.`),
], () => go('island', { id: F.id }), F.d);
NUMLESSON.mtabla510 = F => runSteps([
  { say: 'Mira estos sobres de láminas. Uno trae 5 láminas y el otro trae 10.',
    render: b => b.innerHTML = `<div class="duo mduo"><div class="panel">${sobreSvg(1, 5)}<p><b>5</b> láminas</p></div><div class="panel">${sobreSvg(1, 10)}<p><b>10</b> láminas</p></div></div>` },
  { say: 'Con sobres de 5 contamos de 5 en 5. 5, 10, 15. 3 por 5 es 15.', render: b => b.innerHTML = `<div class="col">${sobreSvg(3, 5)}${seqHtml([5, 10, 15], { hops: true })}</div>` },
  { say: 'Con sobres de 10 contamos de 10 en 10. 10, 20, 30. ¡Como las decenas!', render: b => b.innerHTML = `<div class="col">${sobreSvg(3, 10)}${seqHtml([10, 20, 30], { hops: true })}</div>` },
  { say: 'Mira cómo terminan: la tabla del 5 termina en 5 o en 0. La del 10 siempre termina en 0. ¡Y la del 10 es el doble de la del 5!',
    render: b => b.innerHTML = `<div class="ttab t2">${Array.from({ length: 5 }, (_, i) => `<span>${ex(5, i + 1)} <i>=</i> <b>${5 * (i + 1)}</b></span><span>${ex(10, i + 1)} <i>=</i> <b>${10 * (i + 1)}</b></span>`).join('')}</div>` },
  askStepV('Ahora tú.', NQ.m5_bar),
  askStepV('', NQ.m5_end),
  doneStep(F.id, '¡Lección completa!', 'Las tablas del 5 y del 10', `¡Excelente, ${save.name}! Ya sabes las tablas del 5 y del 10.`),
], () => go('island', { id: F.id }), F.d);

/* ---------- juegos ---------- */
NUMGAME.msuma = {
  g1: F => quizGame(F, 'g1', [NQ.ms_arma, NQ.ms_sum, NQ.ms_mul, NQ.ms_arma, NQ.ms_tot], '¡Pasaste todas las sumas a multiplicación!'),
  g2: F => quizGame(F, 'g2', [NQ.ms_pic, NQ.ms_pic, NQ.ms_tot, NQ.ms_pic, NQ.ms_pic], '¡Encontraste todos los dibujos!'),
};
NUMGAME.mesmul = {
  g1: F => quizGame(F, 'g1', [NQ.me_not, NQ.me_yes, NQ.me_not, NQ.me_yes, NQ.me_not], '¡Eres un detective de grupos!'),
  g2: F => quizGame(F, 'g2', [NQ.me_arr, NQ.me_turn, NQ.me_arr, NQ.me_turn, NQ.me_arr], '¡Giraste todas las filas!'),
};
NUMGAME.mtabla2 = {
  g1: F => quizGame(F, 'g1', [NQ.m2_bike, NQ.m2_bike, NQ.m2_res, NQ.m2_bike, NQ.m2_seq], '¡Contaste todas las ruedas!'),
  g2: F => quizGame(F, 'g2', [NQ.m2_part, NQ.m2_part, NQ.m2_res, NQ.m2_part, NQ.m2_res], '¡Partiste y sumaste todo!'),
};
NUMGAME.mtabla510 = {
  g1: F => quizGame(F, 'g1', [NQ.m5_bar, NQ.m5_bar, NQ.m5_seq, NQ.m5_part, NQ.m5_res], '¡Contaste todas las láminas!'),
  g2: F => quizGame(F, 'g2', [NQ.m5_prob, NQ.m5_prob, NQ.m5_end, NQ.m5_prob, NQ.m5_prob], '¡Resolviste todos los cuentos!'),
};

/* ---------- Repaso y Mi avance: los temas del capítulo ---------- */
const MGEN = {
  msuma: [NQ.ms_sum, NQ.ms_mul, NQ.ms_tot, NQ.ms_pic, NQ.ms_arma], mesmul: [NQ.me_not, NQ.me_yes, NQ.me_arr, NQ.me_turn],
  mtabla2: [NQ.m2_bike, NQ.m2_res, NQ.m2_part, NQ.m2_seq], mtabla510: [NQ.m5_bar, NQ.m5_res, NQ.m5_end, NQ.m5_seq, NQ.m5_part, NQ.m5_prob],
};
for (const T of MULS) {
  const topic = { id: T.id, ch: 5, name: T.title, learned: () => !!prog(T.id).lesson, gen: () => pick(MGEN[T.id], 1)[0]() };
  TOPICS.push(topic); TOP[T.id] = topic;
}

/* al tocar un grupo de cosas, rebota (regla de figuras: reaccionan al tocarlas) */
document.addEventListener('pointerdown', e => {
  const g = e.target.closest && e.target.closest('svg.mg .bf-g');
  if (!g) return;
  g.classList.remove('hop'); void g.getBoundingClientRect(); g.classList.add('hop');
});
