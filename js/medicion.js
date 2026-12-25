'use strict';
/* =========================================================
   Capítulo 6: Medición — el calendario, las fechas, el reloj digital, cuánto tiempo pasa, medir con objetos y
   centímetros y metros (2° básico, OA 17, 18 y 19 de las Bases Curriculares).
   Sigue el orden del texto de 2° básico (Unidad 5 «Medición», editorial SM) como referencia de método, con
   ejercicios, textos y dibujos propios. Se enchufa al mismo motor de los capítulos 3 a 5 (islas tipo 'num', NQ,
   NUMLESSON, NUMGAME, quizGame, runSteps) y usa el estilo Gel 3D del capítulo 5 (MG.KIT de js/multiplicacion.js).
   Reglas para que siempre haya UNA sola respuesta correcta:
   - Los calendarios son reales (se calculan con la fecha): la semana parte el lunes, como en el colegio.
   - Las horas son en punto o y media (reloj digital), con AM (mañana) y PM (tarde y noche).
   - Las medidas son números enteros: los objetos miden justo una cantidad de clips o de centímetros.
   ========================================================= */

/* ---------- dibujos propios: estilo Gel 3D ----------
   El calendario, el reloj y la regla varían un poco el estilo a favor del contenido (CLAUDE.md: «es la base, no una camisa
   de fuerza»): los números y las rayas deben leerse exactos, así que van planos y grandes; el relieve, el brillo y la carita
   van en el cuerpo del objeto. Cada dibujo informa su ancho (--vw) y alto (--vh) para que el escenario lo escale parejo. */
const MD = (() => {
  const { PAL, DEFS, P, C, E, R, gel, arc, dot, piso, face } = MG.KIT;
  const FONT = `font-family="'Baloo 2',Arial,sans-serif" font-weight="800"`;
  const svg = (w, h, inner, cls = '', x0 = 0, y0 = 0) => `<svg viewBox="${x0} ${y0} ${w} ${h}" class="grp mg ${cls}" style="--vw:${Math.round(w)};--vh:${Math.round(h)}">${DEFS}${inner}</svg>`;
  const T = (x, y, s, txt, fill = '#2b2d6e', extra = '') => `<text x="${x}" y="${y}" text-anchor="middle" ${FONT} font-size="${s}" fill="${fill}" ${extra}>${txt}</text>`;

  /* ---------- calendario de un mes ----------
     m: 0-11, y: año. op: mark (días con sticker), hide (días con «?»), pick (días que se pueden tocar: data-d), col (color del mes) */
  const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
  const MCOL = ['azul', 'rosa', 'naranja', 'menta', 'lila', 'rojo', 'azul', 'naranja', 'verde', 'rosa', 'lila', 'rojo'];
  const DIAS = ['lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado', 'domingo'];
  const daysIn = (m, y) => new Date(y, m + 1, 0).getDate();
  const wd = (d, m, y) => (new Date(y, m, d).getDay() + 6) % 7; // 0 = lunes
  /* got: días que el niño o la niña acaba de encontrar (verde, con su número: el «?» que se completó). Cada día y cada letra
     llevan su columna (data-w) para iluminarla como pista */
  function cal(m, y, { mark = [], hide = [], ring = [], got = [], tap = false, col = MCOL[m], title = true } = {}) {
    const CW = 34, CH = 30, PX = 10, HEAD = title ? 54 : 14, start = wd(1, m, y), n = daysIn(m, y), rows = Math.ceil((start + n) / 7);
    const W = 7 * CW + 2 * PX, H = HEAD + 26 + rows * CH + 12;
    let g = `<rect x="2" y="6" width="${W - 4}" height="${H - 4}" rx="18" fill="${PAL[col][3]}" opacity=".35"/>` + gel(R(2, 2, W - 4, H - 4, 18), 'blanco', 1.6);
    if (title) g += gel(R(2, 2, W - 4, HEAD, 18), col, 1.6) + `<rect x="3" y="${HEAD - 14}" width="${W - 6}" height="14" fill="url(#kg-${col})"/>`
      + T(W / 2, 44, 23, cap(MESES[m]), '#fff', `stroke="${PAL[col][3]}" stroke-width="3" paint-order="stroke"`)
      + `<g transform="translate(${W / 2} 15)">${face(0, 1.5)}</g>` // la cara, sobre el nombre del mes (dueña, 23-12)
      + arc(`M16 14Q24 8 40 8`, 2.4, .7)
      + [W * .3, W * .7].map(x => `<rect x="${x - 4}" y="-5" width="8" height="16" rx="4" fill="url(#kg-oscuro)" stroke="${PAL.oscuro[3]}" stroke-width="1"/>`).join('');
    g += ['L', 'M', 'M', 'J', 'V', 'S', 'D'].map((l, i) => `<g class="cw" data-w="${i}"><rect x="${PX + i * CW + 3}" y="${HEAD + 4}" width="${CW - 6}" height="22" rx="8" fill="transparent"/>${T(PX + i * CW + CW / 2, HEAD + 20, 15, l, i === 6 ? PAL.rojo[2] : PAL[col][3])}</g>`).join('');
    for (let d = 1; d <= n; d++) {
      const k = start + d - 1, x = PX + (k % 7) * CW, yy = HEAD + 26 + Math.floor(k / 7) * CH, sun = k % 7 === 6;
      const isG = got.includes(d), isM = !isG && mark.includes(d), isH = !isG && hide.includes(d), isR = ring.includes(d);
      g += `<g class="cd${isG ? ' got' : ''}" data-d="${d}" data-w="${k % 7}">` + (isG ? `<rect class="cbg" x="${x + 2}" y="${yy + 1}" width="${CW - 4}" height="${CH - 3}" rx="9" fill="#e6f9dc"/>`
        : isM ? gel(R(x + 2, yy + 1, CW - 4, CH - 3, 9), 'amarillo', 1.2) + arc(`M${x + 7} ${yy + 7}Q${x + 10} ${yy + 4} ${x + 15} ${yy + 4}`, 1.4, .8)
        : isH ? gel(R(x + 2, yy + 1, CW - 4, CH - 3, 9), 'lila', 1.2) : `<rect class="cbg" x="${x + 2}" y="${yy + 1}" width="${CW - 4}" height="${CH - 3}" rx="9" fill="${sun ? '#ffeef1' : '#f3f5ff'}"/>`)
        + T(x + CW / 2, yy + 21, 17, isH ? '?' : d, isG ? PAL.verde[3] : isM ? PAL.amarillo[3] : isH ? '#fff' : sun ? PAL.rojo[2] : '#2b2d6e')
        + (isG ? `<rect class="gfr" pathLength="100" x="${x + .5}" y="${yy - .5}" width="${CW - 1}" height="${CH}" rx="10" fill="none" stroke="${PAL.verde[2]}" stroke-width="3.6"/>` : '')
        + (isR ? `<rect x="${x + 1}" y="${yy}" width="${CW - 2}" height="${CH - 1}" rx="10" fill="none" stroke="${PAL.rojo[1]}" stroke-width="3"/>` : '')
        + (tap ? `<rect x="${x}" y="${yy}" width="${CW}" height="${CH}" fill="transparent"/>` : '') + '</g>';
    }
    return svg(W, H + 8, g, 'cal', 0, -8);
  }

  /* ---------- reloj digital gel ----------
     h: 1-12, mi: 0 o 30, ap: 'AM' | 'PM' | '' ; hide: muestra «?» ; col: color del cuerpo */
  const pad = mi => String(mi).padStart(2, '0');
  /* lo que lleva arriba el reloj (se sortea para que no se repita): botón, orejas de gato, conejo u osito, o antena */
  const TOPS = {
    boton: c => gel(R(84 - 14, 2, 28, 10, 5), 'rojo', 1.2),
    gato: c => [[28, 1], [140, -1]].map(([x, f]) => gel(P(`M${x - 16 * f} 24L${x - 6 * f} -6L${x + 14 * f} 14Z`), c, 1.6) + `<path d="M${x - 9 * f} 16L${x - 5 * f} 2L${x + 6 * f} 12Z" fill="#ffb8c8" opacity=".85"/>`).join(''),
    conejo: c => [[50, -10], [118, 10]].map(([x, r]) => `<g transform="rotate(${r} ${x} 20)">${gel(E(x, -6, 10, 24), c, 1.6)}<ellipse cx="${x}" cy="-4" rx="4.6" ry="16" fill="#ffc8d6" opacity=".85"/></g>`).join(''),
    oso: c => [32, 136].map(x => gel(C(x, 14, 14), c, 1.6) + `<circle cx="${x}" cy="14" r="7" fill="#ffd2b8" opacity=".9"/>`).join(''),
    antena: c => `<path d="M84 12V-6" stroke="${PAL[c][3]}" stroke-width="3" stroke-linecap="round"/>` + gel(C(84, -8, 6), 'amarillo', 1.2) + dot(82, -10, 1.4),
  };
  const TOPK = Object.keys(TOPS);
  /* el adorno sale de la hora (no al azar): así la misma pregunta dibuja el mismo reloj y freshQ la reconoce si se repite */
  function clock(h, mi, { ap = '', hide = false, col = 'menta', small = false, top = TOPK[(h * 2 + (mi ? 1 : 0)) % TOPK.length] } = {}) {
    const W = 168, H = 112;
    const txt = hide ? '?' : `${h}:${pad(mi)}`, txtH = hide ? '?' : `<tspan class="chh">${h}</tspan>:<tspan class="cmm">${pad(mi)}</tspan>`; // hora y minutos se pueden resaltar («Mira aquí»)
    const g = `<g transform="translate(${W / 2} 0)">${piso(H - 4, 66)}</g>` + gel(R(36, H - 16, 18, 12, 6), col, 1.2) + gel(R(W - 54, H - 16, 18, 12, 6), col, 1.2)
      + TOPS[top](col) + `<g class="cbd">${gel(R(6, 8, W - 12, H - 20, 30), col, 1.8)}</g>`
      + arc('M22 26Q30 15 50 14', 3, .75) + dot(18, 36, 1.4)
      + `<rect class="scr" x="22" y="20" width="${W - 44}" height="52" rx="14" fill="#2a2238" stroke="${PAL[col][3]}" stroke-width="2"/><rect x="26" y="24" width="${W - 52}" height="18" rx="9" fill="#fff" opacity=".07"/>`
      /* con AM o PM la hora usa el espacio de la izquierda (de 22 a W-58) y se achica si tiene dos cifras: así no se sale de la pantalla */
      + T(ap ? 68 : W / 2, ap ? 58 : 61, ap ? (txt.length > 4 ? 31 : 36) : (txt.length > 4 ? 40 : 44), txtH, '#8dffc4', 'class="scrt" letter-spacing="1"')
      + (ap ? T(W - 42, 42, 15, ap, ap === 'AM' ? '#ffe28a' : '#b9c8ff') + (ap === '?' ? '' : ap === 'AM' ? `<g transform="translate(${W - 42} 58)"><circle r="4.4" fill="#ffd23c"/>${[0, 1, 2, 3, 4, 5, 6, 7].map(i => `<path d="M0 -6.4V-8.6" stroke="#ffd23c" stroke-width="1.8" stroke-linecap="round" transform="rotate(${i * 45})"/>`).join('')}</g>` : `<path d="M${W - 40} 52a6 6 0 1 0 4 10a5 5 0 1 1 -4 -10Z" fill="#b9c8ff"/>`) : '')
      + `<g transform="translate(${W / 2} 84)">${face(0, 1.9, { sep: 4 })}</g>`;
    return svg(W, H + 34, g, 'clk' + (small ? ' clks' : ''), 0, -32);
  }

  /* ---------- reloj de agujas (despertador; dueña, 23-12) ----------
     La cara va en el botón que apaga la alarma (idea suya: tiene un lugar natural y se aprieta: ver «.btnal» al final del archivo).
     Proporción medida en relojes reales y animados (dueña, 23-12): campanas grandes (35 %) y botón chico (25 %, algo más que el
     real para que la cara se vea en celular).
     Aguja corta (horario) siempre morada y larga (minutero) naranja, iguales a cuando Poli las nombra (.nc2 y .nc1). En y media el
     horario queda entre dos números, como en un reloj de verdad.
     pinta: media esfera pintada (pasó media hora) · sin: agujas que no se dibujan ('h', 'm') · marca: número encendido ·
     tap: se puede tocar cada número (.nt, data-n) */
  const BOTCOL = { rosa: 'lila', naranja: 'azul', rojo: 'azul' };
  function ana(h, mi, { col = 'menta', pinta = false, sin = '', marca = 0, tap = false, cls = '' } = {}) {
    const rad = d => (d - 90) * Math.PI / 180, xy = (d, r) => [100 + r * Math.cos(rad(d)), 100 + r * Math.sin(rad(d))], pt = (d, r) => xy(d, r).map(v => v.toFixed(1)).join(' ');
    const RZ = 80, pie = x => gel(R(x, 172, 18, 22, 8), col, 1.4);
    let g = `<g transform="translate(100 196)">${piso(0, 62)}</g>` + pie(48) + pie(134)
      + [-43, 43].map(r => `<g transform="rotate(${r} 100 100)">${gel(R(96, -4, 8, 12, 2), 'blanco', 1.2)}<g class="camp">${gel(P('M66 -1A34 29 0 0 1 134 -1Q134 3 130 3H70Q66 3 66 -1Z'), 'amarillo', 1.8)}</g></g>`).join('')
      + gel(R(86, -6, 28, 14, 3), 'blanco', 1.3)
      + `<g class="btnal">${gel(P('M76 -3Q76 -27 100 -27Q124 -27 124 -3Q124 0 120 0H80Q76 0 76 -3Z'), BOTCOL[col] || 'rojo', 1.7)}${arc('M81 -13Q84 -20 91 -22.5', 2, .75)}<g transform="translate(100 -12.5)">${face(0, 1.42, { sep: 4 })}</g></g>`
      + gel(C(100, 100, 96), col, 2.2) + arc('M30 52Q46 26 74 17', 5, .75) + `<circle cx="100" cy="100" r="${RZ}" fill="#fffdf7" stroke="${PAL[col][3]}" stroke-width="2"/>`
      + (pinta ? `<path class="media" d="M100 100L${pt(0, RZ - 1)}A${RZ - 1} ${RZ - 1} 0 0 1 ${pt(180, RZ - 1)}Z" fill="#ffd98a" opacity=".85"/>` : '');
    for (let i = 0; i < 60; i++) if (i % 5) g += `<path d="M${pt(i * 6, RZ - 3)}L${pt(i * 6, RZ - 6)}" stroke="#b9bcd8" stroke-width="1"/>`;
    for (let i = 1; i <= 12; i++) { const [x, y] = xy(i * 30, RZ - 15);
      g += (marca === i ? `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="12.5" fill="#ffe28a" stroke="#e09a00" stroke-width="2"/>` : '') + `<path d="M${pt(i * 30, RZ - 2)}L${pt(i * 30, RZ - 6)}" stroke="#2b2d6e" stroke-width="2.2"/>` + T(x.toFixed(1), (y + 6.2).toFixed(1), 18, i, '#2b2d6e'); }
    /* aguja con punta de flecha y borde blanco (se separa de los números) */
    const aguja = (k, d, L, w, c) => sin.includes(k) ? '' : `<g class="ag${k}" transform="rotate(${d} 100 100)"><path d="M${100 - w / 2} 100V${100 - L + 11}H${100 - w / 2 - 5}L100 ${100 - L - 5}L${100 + w / 2 + 5} ${100 - L + 11}H${100 + w / 2}V100Z" fill="${c}" stroke="#fff" stroke-width="2" stroke-linejoin="round" paint-order="stroke"/></g>`;
    g += aguja('h', (h % 12) * 30 + mi / 2, 32, 11, '#6a45f0') + aguja('m', mi * 6, 48, 4.8, '#c2500c') + '<circle cx="100" cy="100" r="7" fill="#ffc233" stroke="#e09a00" stroke-width="2"/>';
    if (tap) for (let i = 1; i <= 12; i++) { const [x, y] = xy(i * 30, RZ - 14); g += `<circle class="nt" data-n="${i}" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="17" fill="transparent"/>`; }
    return svg(208, 238, g, 'ana ' + cls, -4, -32);
  }

  /* ---------- objetos largos (para medir): centrados en el largo L (en unidades del dibujo), alto ~ 24 ---------- */
  const LONG = {
    /* lápiz (dueña, 02-12): de lado, con las caras del hexágono (3 franjas), la virola metálica y la goma vista de un solo lado */
    lapiz: L => { const b = L - 18;
      return gel(P('M3 -7H11V7H3Q0 7 0 4V-4Q0 -7 3 -7Z'), 'rosa', 1.1) + gel(R(10, -7.5, 7, 15, 1), 'blanco', 1) + `<path d="M12.6 -7.5V7.5M14.6 -7.5V7.5" stroke="#8f97b8" stroke-width=".7"/>`
        + `<path d="M17 -7.5H${b}V7.5H17Z" fill="url(#kg-amarillo)" stroke="${PAL.amarillo[3]}" stroke-width="1.1"/><path d="M17 -2.5H${b}V2.5H17Z" fill="#ffe27a"/><path d="M17 2.5H${b}V7.5H17Z" fill="${PAL.amarillo[2]}" opacity=".55"/>`
        + `<path d="M${b} -7.5L${L} 0L${b} 7.5Z" fill="url(#kg-crema)" stroke="${PAL.crema[3]}" stroke-width="1"/><path d="M${L - 6} -2.1L${L} 0L${L - 6} 2.1Z" fill="#3a3248"/>`
        + arc(`M21 -5.6H${b - 6}`, 1.3, .8) + `<g transform="translate(${(17 + b) / 2} 0)">${face(0, .95, { sep: 3.6 })}</g>`; },
    cuncuna: (L, c = 'verde') => { const n = Math.max(4, Math.round(L / 11.5)), H = 12.5, s = (L - H - 7.5) / (n - 1), hx = L - H, on = i => Math.sin(i * .95) * 2.6; // de lado: patitas, cuerpo por partes y la cabeza grande adelante
      return /* guía de la dueña (25-12): el cuerpo sube y baja en onda, cada parte muerde a la siguiente y las patitas son gotas cortas */ Array.from({ length: n - 1 }, (_, i) => gel(E(7.5 + i * s, on(i) + 8, 2.2, 2.8), c, .9)).join('') + Array.from({ length: n - 1 }, (_, i) => gel(C(7.5 + i * s, on(i), 7.3), i % 2 && c === 'verde' ? 'hoja' : c, 1.1) + arc(`M${3.6 + i * s} ${on(i) - 2.6}Q${4.8 + i * s} ${on(i) - 5} ${7.6 + i * s} ${on(i) - 5.2}`, 1, .6)).join('')
        + `<path d="M${hx - 3} -9Q${hx - 5} -14 ${hx - 7} -15M${hx + 4} -9Q${hx + 5} -14 ${hx + 7} -15" fill="none" stroke="#2a7414" stroke-width="1.5" stroke-linecap="round"/><circle cx="${hx - 7}" cy="-15.4" r="1.9" fill="#ff8cbf"/><circle cx="${hx + 7}" cy="-15.4" r="1.9" fill="#ff8cbf"/>` + gel(P(`M${hx - 11.800} -.5Q${hx - 11.800} -11.800 ${hx} -11.800Q${L - .8} -11.200 ${L - .6} -.500Q${L - 1.200} 10.600 ${hx} 10.600Q${hx - 11.500} 10.600 ${hx - 11.800} -.5Z`), c, 1.2) + arc(`M${hx - 7} -4Q${hx - 5.500} -7.600 ${hx - 1.500} -8.200`, 1.4, .8) + MG.perfil(hx + 2.6, -1.4, 1.2, 1, 4.6, 4.8); },
    /* cinta de tela con puntas en V, igual a la de las dos cintas (antes parecía una barra; 24-12) */
    cinta: (L, c = 'rosa') => { const d = `M0 -7.5H${L}L${L - 6} 0L${L} 7.5H0L6 0Z`; return P(d)(`fill="${PAL[c][1]}" stroke="${PAL[c][3]}" stroke-width="1.2" stroke-linejoin="round"`)
      + `<path d="M2 -4.6H${L - 4}M2 4.6H${L - 4}" stroke="#fff" stroke-width="1" stroke-dasharray="4 3" opacity=".85"/><path d="M6 -1.4H${L - 8}" stroke="#fff" stroke-width="2" opacity=".35"/>`; },
    /* tren: vagones y, adelante (a la derecha), la locomotora con chimenea, ventana y cara (antes todos los carros iguales; 30-11) */
    tren: (L, c = 'rojo') => { const n = Math.max(2, Math.round(L / 24)), s = L / n, x0 = (n - 1) * s;
      return Array.from({ length: n - 1 }, (_, i) => gel(R(i * s + 1.5, -7, s - 3, 13, 3.6), ['azul', 'amarillo', 'menta', 'lila'][i % 4], 1.1)
          + `<path d="M${i * s + s - 1.5} 1H${i * s + s + 1.5}" stroke="#4a4060" stroke-width="1.6"/>` + gel(C(i * s + s * .3, 8, 3.2), 'oscuro', .8) + gel(C(i * s + s * .7, 8, 3.2), 'oscuro', .8)).join('')
        + gel(R(x0 + s * .5, -13, 5, 7, 1.5), 'oscuro', .9) + gel(R(x0 + 1.5, -15, s * .38, 21, 3.2), c, 1.1) + `<rect x="${x0 + 3.4}" y="-12.6" width="${s * .38 - 3.8}" height="5.4" rx="1.6" fill="#cdeeff" stroke="${PAL[c][3]}" stroke-width=".8"/>`
        + gel(R(x0 + s * .36, -7, s * .64 - 1, 13, 5.5), c, 1.1) + gel(C(x0 + s - 2.2, -1, 2), 'amarillo', .7)
        + gel(C(x0 + s * .3, 8, 3.4), 'oscuro', .8) + gel(C(x0 + s * .72, 8, 3.4), 'oscuro', .8)
        + `<g transform="translate(${x0 + s * .66} -.6)">${face(0, .72, { sep: 3.2 })}</g>`; },
  };
  Object.assign(LONG, {
    zanahoria: L => [-28, 0, 28].map(r => `<g transform="rotate(${r} 4 0)">${gel(E(-4, 0, 9, 3.4), 'hoja', 1)}</g>`).join('') + gel(P(`M5 -11.5Q${L * .5} -11 ${L - 4} -3.4Q${L} 0 ${L - 4} 3.4Q${L * .5} 11 5 11.5Q0 11 0 0Q0 -11 5 -11.5Z`), 'naranja', 1.2)
      + [.35, .55, .75].map(f => `<path d="M${L * f} -5.5q3 2 0 4" fill="none" stroke="#a84f05" stroke-width="1" opacity=".6"/>`).join('') + arc(`M8 -7H${L * .42}`, 1.8, .6) + `<g transform="translate(${Math.min(24, L * .32)} 1)">${face(0, 1, { sep: 3.4 })}</g>`,
    pincel: (L, c = 'lila') => { const a = L * .6, b = a + Math.min(20, L * .14); // mango que se angosta atrás, virola de metal con sus dos marcas y cerdas con pintura
      return gel(P(`M4 -2.6Q${L * .3} -7 ${a} -4.4V4.4Q${L * .3} 7 4 2.6Q0 0 4 -2.6Z`), c, 1.1) + gel(P(`M${a} -5L${b} -6.4V6.4L${a} 5Z`), 'blanco', 1.1) + `<path d="M${a + (b - a) * .35} -5.4V5.4M${a + (b - a) * .65} -5.900V5.900" stroke="#8f97b8" stroke-width=".9"/>`
        + gel(P(`M${b} -6.600Q${(b + L) / 2} -9.500 ${L} 0Q${(b + L) / 2} 9.500 ${b} 6.600Z`), 'cafe', 1.1) + gel(P(`M${b + (L - b) * .42} -7.400Q${b + (L - b) * .8} -5.600 ${L} 0Q${b + (L - b) * .8} 5.600 ${b + (L - b) * .42} 7.400Q${b + (L - b) * .56} 3.500 ${b + (L - b) * .46} 0Q${b + (L - b) * .58} -3.500 ${b + (L - b) * .42} -7.400Z`), 'rojo', .9) + arc(`M10 -2.400Q${L * .28} -4.800 ${a - 8} -2.800`, 1.200, .6) + `<g transform="translate(${L * .33} .2)">${face(0, .74, { sep: 3 })}</g>`; },
    /* serpiente: UNA sola pieza (dueña, 30-11): el contorno sigue el cuerpo ondulado, nace fino en la cola, engorda y se
       ensancha suave en la cabeza, como las mascotas. Se calcula punto a punto a lo largo de la línea del centro. */
    serpiente: (L, c = 'menta') => { const HL = Math.min(26, L * .3), BL = L - HL, A = 5, lam = Math.max(34, BL / Math.max(1.5, Math.round(BL / 40))), WB = 9.5, WH = 17;
      const ease = t => t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t);
      const cy = x => x < BL ? A * Math.sin(2 * Math.PI * x / lam) * ease((BL - x) / (lam * .6)) : 0; // la onda se calma suave antes de la cabeza
      const half = x => { if (x < BL) return Math.max(.4, WB / 2 * Math.min(1, x / (L * .22)) ** .7); // cola en punta
        const t = (x - BL) / HL; return t < .5 ? WB / 2 + (WH - WB) / 2 * ease(t / .5) : WH / 2 * Math.sqrt(Math.max(0, 1 - ((t - .5) / .5) ** 2)); };
      const N = 160, top = [], bot = [];
      for (let k = 0; k <= N; k++) { const x = L * (1 - Math.cos(Math.PI * k / N)) / 2 * .25 + L * k / N * .75, /* más puntos en la cola y la cabeza */ d = .5, sl = (cy(x + d) - cy(x - d)) / (2 * d), nl = Math.hypot(1, sl), nx = -sl / nl, ny = 1 / nl, h = half(x), y = cy(x);
        top.push([x - nx * h, y - ny * h]); bot.push([x + nx * h, y + ny * h]); }
      /* contorno con curvas suaves (Catmull-Rom → Bézier), no con tramos rectos: la cabeza se veía con líneas rectas (dueña, 30-11) */
      const ring = [...top, ...bot.reverse()], n2 = ring.length, f = ([x, y]) => `${x.toFixed(2)} ${y.toFixed(2)}`;
      let body = `M${f(ring[0])}`;
      for (let k = 0; k < n2; k++) { const p0 = ring[(k - 1 + n2) % n2], p1 = ring[k], p2 = ring[(k + 1) % n2], p3 = ring[(k + 2) % n2];
        body += `C${f([p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6])} ${f([p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6])} ${f(p2)}`; }
      body += 'Z';
      const spots = Array.from({ length: Math.floor(BL / 16) }, (_, k) => { const x = 14 + k * 16; return x < BL - 6 ? `<ellipse cx="${x}" cy="${(cy(x) - 1).toFixed(1)}" rx="3" ry="1.8" fill="${PAL[c][0]}" opacity=".8"/>` : ''; }).join('');
      return gel(P(body), c, 1.2) + spots + arc(`M${BL + 3} ${-WH / 2 + 3.4}Q${L - HL * .45} ${-WH / 2 + .8} ${L - 4} ${-WH / 2 + 4.4}`, 1.4, .8)
        + MG.perfil(L - HL * .5, -1.6, .95, 1, 6.4, 4.4); },
    /* chocolate (dueña, 01-12: «que se reconozca al tiro»): la tableta café con sus cuadritos en relieve (borde claro arriba
       y oscuro abajo), una mordida en la punta, el papel plateado arrugado que asoma y el envoltorio rojo abierto con su
       franja dorada. La mordida es una máscara: se ve el fondo, sea cual sea */
    chocolate: L => { const W0 = L - Math.min(L * .4, 44), H = 11, n = Math.max(2, Math.round((W0 - 4) / 11)), s = (W0 - 4) / n, id = `mo-mord-${Math.round(L)}`;
      const sq = (x, y, w, h) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="1.2" fill="#6b3a1c"/><path d="M${x} ${y + h}V${y + 1.2}Q${x} ${y} ${x + 1.2} ${y}H${x + w}L${x + w - 1.8} ${y + 1.8}H${x + 1.8}V${y + h - 1.8}Z" fill="#b97445"/>`
        + `<path d="M${x + w} ${y}V${y + h - 1.2}Q${x + w} ${y + h} ${x + w - 1.2} ${y + h}H${x}L${x + 1.8} ${y + h - 1.8}H${x + w - 1.8}V${y + 1.8}Z" fill="#4a2410"/><rect x="${x + 1.8}" y="${y + 1.8}" width="${w - 3.6}" height="${h - 3.6}" rx=".8" fill="#8a4c26"/>`
        + `<path d="M${x + 2.6} ${y + 3}H${x + w * .55}" stroke="#d9a070" stroke-width=".9" stroke-linecap="round" opacity=".8"/>`;
      return `<mask id="${id}"><rect x="-2" y="-14" width="${L + 4}" height="28" fill="#fff"/>${[[1.5, -8, 5.2], [7.5, -11.8, 4.4], [-1, -1.5, 4]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#000"/>`).join('')}</mask>`
        + `<g mask="url(#${id})">${gel(R(0, -H, W0 + 2, H * 2, 3), 'cafe', 1.2)}<rect x="1" y="${-H + 1}" width="${W0}" height="${H * 2 - 2}" rx="2.4" fill="#5a2e14"/>`
        + Array.from({ length: n * 2 }, (_, i) => sq(2 + (i % n) * s, i < n ? -H + 2 : .6, s - 1.2, H - 2.6)).join('') + '</g>'
        /* el papel plateado y el rojo son delgados (sobresalen medio punto, como la funda de la goma) y lisos, con su borde roto */
        + (() => { const Hw = H + .5, xa = W0 - 3, xr = W0 + 3, roto = (x0, amp) => [-Hw, -7, -3.5, 0, 3.5, 7, Hw].map((y, i) => `L${x0 + (i % 2 ? amp : 0)} ${y}`).join('');
          return `<path d="M${xr + 1} ${-Hw}H${xa}${roto(xa, -1.6)}L${xr + 1} ${Hw}Z" fill="url(#kg-blanco)" stroke="#8f97b8" stroke-width=".7" stroke-linejoin="round"/>`
            + [[0, -Hw, 3, -6, -1, -2], [1, -2, 4, 2, 0, 6], [-.5, 5, 3, Hw, 1, 9]].map(([a, y1, b, y2, c, y3]) => `<path d="M${xa + a} ${y1}L${xa + b + 2} ${y2}L${xa + c} ${y3}Z" fill="#fff" opacity=".55"/>`).join('')
            + `<path d="M${L - 2} ${-Hw}H${xr}${roto(xr, 1.8)}L${L - 2} ${Hw}Q${L} ${Hw} ${L} ${Hw - 2}V${-Hw + 2}Q${L} ${-Hw} ${L - 2} ${-Hw}Z" fill="url(#kg-rojo)" stroke="${PAL.rojo[3]}" stroke-width=".8" stroke-linejoin="round"/>`
            + `<rect x="${xr + 1.8}" y="-4" width="${L - xr - 1.8}" height="8" fill="url(#kg-amarillo)" opacity=".95"/>` + arc(`M${xr + 4} ${-Hw + 2}H${L - 4}`, 1.1, .6)
            + `<g transform="translate(${(xr + L) / 2 + 1} .3)">${face(0, .62, { sep: 3.2 })}</g>`; })(); },
  });
  const LONG_K = Object.keys(LONG);
  const LONG_NAME = { lapiz: ['el lápiz', 'lápiz'], cuncuna: ['la cuncuna', 'cuncuna'], cinta: ['la cinta', 'cinta'], tren: ['el tren', 'tren'],
    zanahoria: ['la zanahoria', 'zanahoria'], pincel: ['el pincel', 'pincel'], serpiente: ['la serpiente', 'serpiente'], chocolate: ['el chocolate', 'chocolate'] };

  /* ---------- regla en centímetros ----------
     cm: largo de la regla; obj: { k, from, len } objeto apoyado (desde la marca «from» y de «len» cm). U = unidades por cm */
  function ruler(cm, { obj = null, U = 24, col = 'amarillo', show = true, tap = false, seg = false } = {}) {
    const W = cm * U + (cm > 9 ? 56 : 50), X0 = 14, Y = obj ? 34 : 6; // con dos cifras, más espacio antes de «cm»
    let g = obj ? `<g class="mobj" transform="translate(${X0 + obj.from * U} 16)">${LONG[obj.k](obj.len * U, obj.c)}</g>`
      + `<path d="M${X0 + obj.from * U} 28V${Y + 4}M${X0 + (obj.from + obj.len) * U} 28V${Y + 4}" stroke="${PAL.rojo[1]}" stroke-width="1.6" stroke-dasharray="3 2"/>` : '';
    g += `<rect x="2" y="${Y + 4}" width="${W - 4}" height="44" rx="9" fill="${PAL[col][3]}" opacity=".3"/>` + gel(R(2, Y, W - 4, 44, 9), col, 1.6) + arc(`M10 ${Y + 6}H${W * .4}`, 2.4, .6);
    for (let i = 0; i <= cm; i++) {
      const x = X0 + i * U;
      g += `<path d="M${x} ${Y}v14" stroke="${PAL[col][3]}" stroke-width="2"/>` + (show ? `<g class="rn" data-n="${i}">${T(x, Y + 34, 15, i, PAL[col][3])}${tap ? `<rect x="${x - U / 2}" y="${Y}" width="${U}" height="44" fill="transparent"/>` : ''}</g>` : '');
      if (i < cm) g += `<path d="M${x + U / 2} ${Y}v8" stroke="${PAL[col][3]}" stroke-width="1.3"/>`;
    }
    /* seg: cada espacio de 1 cm (entre dos rayas largas) es un rectángulo que se puede resaltar y tocar (lección de cm y m) */
    if (seg) for (let i = 0; i < cm; i++) g += `<rect class="rseg" data-s="${i}" x="${X0 + i * U + 1}" y="${Y + 1}" width="${U - 2}" height="18" rx="3" fill="transparent"/>`;
    g += T(W - 18, Y + 34, 14, 'cm', PAL[col][3]);
    return svg(W, Y + 52, g, 'rul');
  }

  /* ---------- dos cintas sobre la regla (cierre de Medición; dueña, 24-12) ----------
     a y b: [largo, color]. Cada una con su raya hasta la regla. sobra: marca lo que la larga mide de más · junta: una a continuación de la otra */
  function cintas(a, b, { sobra = '', junta = false } = {}) {
    const [la, ca] = a, [lb, cb] = b, n = junta ? la + lb + 1 : Math.max(la, lb) + 2, U = junta ? 22 : 34, W = n * U + (n > 9 ? 56 : 50), X = 14, H = junta ? 62 : 122, V = H + 58;
    /* cinta de tela: puntas en V (las puntas llegan justo al largo), borde cosido y pliegues suaves. En «juntas», el lado que se une va recto */
    const cin = (x, y, L, c, izq = true, der = true) => { const w = L * U, v = Math.min(13, w * .16), d = `M0 0H${w}${der ? `L${w - v} 23L${w} 46` : 'V46'}H0${izq ? `L${v} 23Z` : 'Z'}`, id = `ci${c}${izq ? 1 : 0}${der ? 1 : 0}${L}`;
      return `<g transform="translate(${x} ${y})"><clipPath id="${id}"><path d="${d}"/></clipPath><path d="${d}" fill="${PAL[c][1]}"/><g clip-path="url(#${id})"><rect y="0" width="${w}" height="8.5" fill="${PAL[c][2]}" opacity=".8"/><rect y="37.5" width="${w}" height="8.5" fill="${PAL[c][2]}" opacity=".8"/>`
        + `<path d="M0 8.5H${w}M0 37.5H${w}" stroke="#fff" stroke-width="1.6" stroke-dasharray="5 4" opacity=".85"/><path d="M0 17H${w}" stroke="#fff" stroke-width="5" opacity=".28"/></g><path d="${d}" fill="none" stroke="${PAL[c][3]}" stroke-width="1.8" stroke-linejoin="round"/></g>`; };
    const raya = (x, y, c) => `<path d="M${x} ${y}V${H + 2}" stroke="${PAL[c][3]}" stroke-width="2" stroke-dasharray="4 3"/>`;
    let g = junta ? cin(X, 8, la, ca, true, false) + cin(X + la * U, 8, lb, cb, false, true) + raya(X + (la + lb) * U, 54, cb)
      : raya(X + la * U, 54, ca) + raya(X + lb * U, 112, cb) + cin(X, 8, la, ca) + cin(X, 66, lb, cb);
    if (sobra) { const lo = Math.min(la, lb), hi = Math.max(la, lb), arriba = la > lb;
      g += `<rect x="${X + lo * U}" y="${arriba ? 4 : 62}" width="${(hi - lo) * U}" height="54" rx="8" fill="#fff" opacity=".5"/><rect x="${X + lo * U}" y="${arriba ? 4 : 62}" width="${(hi - lo) * U}" height="54" rx="8" fill="none" stroke="#b36b00" stroke-width="3" stroke-dasharray="6 4"/>`
        + T(X + (lo + hi) / 2 * U, arriba ? 98 : 42, 27, sobra, '#7a4a00'); }
    return svg(W, V, g + `<g transform="translate(0 ${H})">${ruler(n, { U }).replace(/^<svg[^>]*>|<\/svg>$/g, '')}</g>`, 'rul cin2');
  }

  /* ---------- medir con objetos: el objeto y debajo la fila de unidades (clips, gomas, cubos) ---------- */
  const UNIT = {
    clip: (w, c) => `<path d="M${w - 4} -3.5H5Q1.5 -3.5 1.5 0Q1.5 3.5 5 3.5H${w - 7}Q${w - 4.5} 3.5 ${w - 4.5} 1.5Q${w - 4.5} -.5 ${w - 7} -.5H8" fill="none" stroke="${PAL[c][3]}" stroke-width="4.2" stroke-linecap="round" stroke-linejoin="round"/><path d="M${w - 4} -3.5H5Q1.5 -3.5 1.5 0Q1.5 3.5 5 3.5H${w - 7}Q${w - 4.5} 3.5 ${w - 4.5} 1.5Q${w - 4.5} -.5 ${w - 7} -.5H8" fill="none" stroke="${PAL[c][1]}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>`,
    goma: (w, c) => gel(R(1, -6, w - 2, 12, 4), c, 1) + `<rect x="${w * .55}" y="-6" width="${w * .45 - 1}" height="12" rx="4" fill="#fff" opacity=".55"/>` + arc(`M4 -3H${w * .4}`, 1.2, .7),
    cubo: (w, c) => gel(R(1, -(w - 2) / 2, w - 2, w - 2, 3.5), c, 1) + arc(`M4 ${-(w - 2) / 2 + 3}H${w * .5}`, 1.2, .7),
  };
  /* huella de pie: para medir con pasos (u = largo de un paso) */
  UNIT.paso = (w, c) => `<g transform="scale(${(w / 41).toFixed(3)})">${gel(P('M2 0C2 -6 8 -7.4 14 -5.6C18 -4.4 20.5 -6.6 26 -7.2C31 -7.6 33.5 -3.6 33.5 0C33.5 3.6 31 7.6 26 7.2C20.5 6.6 18 4.4 14 5.6C8 7.4 2 6 2 0Z'), c, 1)}`
    + [[36.4, -5.2, 2.6], [38.2, -1.2, 2.1], [38.2, 2.6, 1.9], [37, 5.6, 1.7], [35, 8, 1.5]].map(([x, y, r]) => gel(C(x, y, r), c, .8)).join('') + arc('M7 -3.4Q10 -5.4 14 -4.4', 1.1, .7) + '</g>';
  const UNAME = { clip: ['clip', 'clips'], goma: ['goma', 'gomas'], cubo: ['cubo', 'cubos'], paso: ['paso', 'pasos'] };
  /* bad: 'gap' (con espacios) · 'late' (no parte en la punta) · 'over' (encimados): para «¿quién midió bien?» */
  function measure(k, n, unit, { u = 30, show = true, tap = false, cc = 'azul', bad = '', cls = '' } = {}) {
    const L = n * u, X0 = 12, cols = ['rosa', 'azul', 'amarillo', 'menta', 'lila', 'naranja'];
    const xs = bad === 'gap' ? Array.from({ length: n - 1 }, (_, i) => i * (L - u) / (n - 2)) // con espacios: caben menos
      : bad === 'late' ? Array.from({ length: n }, (_, i) => u * .7 + i * u) // no parte en la punta: se pasa
        : bad === 'over' ? Array.from({ length: Math.round((L - u) / (u * .7)) + 1 }, (_, i) => i * u * .7) // encimados: salen más
          : Array.from({ length: n }, (_, i) => i * u);
    const W = Math.max(L, xs[xs.length - 1] + u) + 24;
    let g = `<g transform="translate(${X0} 18)">${LONG[k](L, cc)}</g>`
      + `<path d="M${X0} 30V64M${X0 + L} 30V64" stroke="${PAL.rojo[1]}" stroke-width="1.6" stroke-dasharray="3 2"/>`;
    xs.forEach((x, i) => { g += `<g class="mu ${show ? '' : 'off'}" data-i="${i}" style="--d:${i}" transform="translate(${X0 + x} ${bad === 'over' ? 50 + (i % 2) * 5 : 50})">${UNIT[unit](u, cols[i % 6])}${tap ? `<rect x="0" y="-14" width="${u}" height="28" fill="transparent"/>` : ''}</g>`; });
    return svg(W, 70, g, 'meas ' + cls);
  }
  /* 1 unidad grande arriba y, abajo, las r chicas que caben en ella: así se ve que la grande vale por varias */
  function unitPair(a, b, us, r) {
    const W = us * r + 20, cols = ['rosa', 'azul', 'amarillo', 'menta'];
    let g = `<g transform="translate(10 12)">${UNIT[b](us * r, 'lila')}</g>`;
    for (let i = 0; i < r; i++) g += `<g transform="translate(${10 + i * us} ${a === 'cubo' ? 38 : 34})">${UNIT[a](us, cols[i % 4])}</g>`;
    g += `<path d="M10 2V50M${10 + us * r} 2V50" stroke="${PAL.rojo[1]}" stroke-width="1.4" stroke-dasharray="3 2"/>`;
    return svg(W, 52, g, 'upair');
  }
  /* la semana en fila (lunes a domingo); mark = días marcados (0 = lunes), hide = día con «?», tap: se pueden tocar */
  function week({ mark = [], hide = -1, tap = false, full = false } = {}) {
    const S = full ? 92 : 46, W = 7 * S + 8, H = 50;
    const g = DIAS.map((nm, i) => { const x = 4 + i * S, on = mark.includes(i), c = on ? MCOL[(i * 2) % 12] : null;
      return `<g class="wd" data-w="${i}">` + (on ? gel(R(x + 2, 4, S - 4, 42, 14), c, 1.4) : `<rect x="${x + 2}" y="4" width="${S - 4}" height="42" rx="14" fill="${i === 6 ? '#ffeef1' : '#fff'}" stroke="#c7c9f0" stroke-width="2"/>`)
        + T(x + S / 2, 32, full ? 16 : 19, i === hide ? '?' : full ? cap(nm) : nm[0].toUpperCase(), on ? '#fff' : i === 6 ? PAL.rojo[2] : '#2b2d6e', on ? `stroke="${PAL[c][3]}" stroke-width="2.4" paint-order="stroke"` : '')
        + (tap ? `<rect x="${x}" y="0" width="${S}" height="${H}" fill="transparent"/>` : '') + '</g>'; }).join('');
    return svg(W, H, g, 'week' + (full ? ' wfull' : ''));
  }
  /* horario (por ejemplo de la biblioteca): días abiertos marcados y la hora de abrir y cerrar */
  function horario(title, days, h1, h2, col = 'lila') {
    const W = 7 * 40 + 24, H = 150;
    const g = `<rect x="2" y="6" width="${W - 4}" height="${H - 8}" rx="18" fill="${PAL[col][3]}" opacity=".3"/>` + gel(R(2, 2, W - 4, H - 8, 18), 'blanco', 1.6) + gel(R(2, 2, W - 4, 38, 18), col, 1.6)
      + `<rect x="3" y="26" width="${W - 6}" height="14" fill="url(#kg-${col})"/>` + T(W / 2, 29, 19, title, '#fff', `stroke="${PAL[col][3]}" stroke-width="3" paint-order="stroke"`)
      + DIAS.map((nm, i) => { const x = 12 + i * 40, on = days.includes(i); return (on ? gel(R(x, 50, 36, 36, 11), 'menta', 1.2) : `<rect x="${x}" y="50" width="36" height="36" rx="11" fill="#f3f5ff"/>`)
        + T(x + 18, 74, 17, nm[0].toUpperCase(), on ? '#fff' : '#b0b4d8', on ? `stroke="${PAL.menta[3]}" stroke-width="2.4" paint-order="stroke"` : ''); }).join('')
      + T(W / 2, 122, 24, `${h1} a ${h2}`, '#2b2d6e');
    return svg(W, H, g, 'hor');
  }
  /* saltos de 1 metro: n arcos con su «1 m» */
  function saltos(n) {
    const S = 64, W = n * S + 40, H = 92;
    let g = gel(R(4, 70, W - 8, 14, 7), 'hoja', 1.4);
    for (let i = 0; i < n; i++) g += `<path d="M${20 + i * S} 70Q${20 + i * S + S / 2} 14 ${20 + (i + 1) * S} 70" fill="none" stroke="${PAL.azul[1]}" stroke-width="2.4" stroke-dasharray="5 4"/>` + T(20 + i * S + S / 2, 64, 14, '1 m', PAL.azul[3]);
    for (let i = 0; i <= n; i++) g += `<circle cx="${20 + i * S}" cy="72" r="3.4" fill="#fff" stroke="${PAL.hoja[3]}" stroke-width="1.4"/>`;
    g += `<g transform="translate(${20 + n * S - 22} 34) scale(.43)">${MG.bicho.rana()}</g>`; // la ranita, sentada donde terminó el último salto
    return svg(W, H, g, 'salt');
  }

  /* ---------- íconos de momentos del día (AM o PM) ---------- */
  const MOM = {
    sol: () => Array.from({ length: 8 }, (_, i) => `<path d="M0 -15V-19" transform="rotate(${i * 45})" stroke="#f0a800" stroke-width="3" stroke-linecap="round"/>`).join('') + gel(C(0, 0, 12), 'amarillo') + arc('M-7 -4Q-6 -8 -2 -9', 1.6) + face(1, .62),
    luna: () => gel(P('M4 -13A13 13 0 1 0 12 7A10 10 0 1 1 4 -13Z'), 'lila') + `<circle cx="11" cy="-10" r="1.6" fill="#ffd23c"/><circle cx="14" cy="-2" r="1.1" fill="#ffd23c"/>` + `<g transform="translate(-6.6 1.4)">${face(0, .46, { sep: 3 })}</g>`,
  };
  const mom = k => `<svg class="bf-st" viewBox="-22 -22 44 44" width="1.2em" height="1.2em">${DEFS}${MOM[k]()}</svg>`;

  return { unitPair, LONGRAW: LONG, MESES, MCOL, DIAS, daysIn, wd, cal, clock, ana, pad, ruler, cintas, LONG, measure, week, horario, saltos, LONG_K, LONG_NAME, UNAME, mom, T, svg, gel, R, C, P, PAL, face, arc, piso };
})();

/* ---------- ayudas ---------- */
const MES = MD.MESES, DIA = MD.DIAS;
const Y0 = new Date().getFullYear();
const randMonth = () => ({ m: rnd(0, 11), y: Y0 + rnd(0, 1) });
const fecha = (d, m) => `${d} de ${MES[m]}`;
const pad2 = n => String(n).padStart(2, '0');
const hora = (h, mi) => `${h}:${pad2(mi)}`;
const dt = (h, mi, ap = '') => `<span class="dtime">${hora(h, mi)}${ap ? `<small>${ap}</small>` : ''}</span>`;
/* la hora en palabras, como se dice en Chile: «las cinco y media», «la una en punto» */
const NUMW = ['', 'una', 'dos', 'tres', 'cuatro', 'cinco', 'seis', 'siete', 'ocho', 'nueve', 'diez', 'once', 'doce'];
const horaW = (h, mi) => `${h === 1 ? 'la' : 'las'} ${NUMW[h]} ${mi ? 'y media' : 'en punto'}`;
/* sumar minutos en un reloj de 12 horas (h 1-12, mi 0 o 30) */
const addMin = (h, mi, d) => { let t = ((h % 12) * 60 + mi + d) % 720; if (t < 0) t += 720; const hh = Math.floor(t / 60); return [hh === 0 ? 12 : hh, t % 60]; };
const durW = min => min === 30 ? 'media hora' : min % 60 ? `${Math.floor(min / 60)} ${min < 120 ? 'hora' : 'horas'} y media` : `${min / 60} ${min === 60 ? 'hora' : 'horas'}`;
const durF = min => durW(min).replace(/^1 hora/, 'una hora'); // dentro de una frase se escribe «una hora»; en los rótulos queda «1 hora»
/* opciones de texto: la correcta y dos distintas (sin repetir) */
const tOpts = (right, wrongs, say, hint) => shuffle([right, ...pick([...new Set(wrongs)].filter(w => w !== right), 2)]).map(v => ({ html: v, ok: v === right, say, hint }));
/* opciones de número (de 1 a 100) */
function nOpts(right, cands, say, hint, max = 100) {
  const w = [];
  for (const v of [...shuffle(cands), right + 1, right - 1, right + 2, right - 2]) if (v !== right && v > 0 && v <= max && !w.includes(v) && w.length < 2) w.push(v);
  return shuffle([right, ...w]).map(v => ({ html: v, ok: v === right, say, hint }));
}
/* pistas que se ven y respuestas que aparecen en el dibujo (dueña, 30-11): iluminar una columna del calendario, cambiar el
   dibujo por uno con la respuesta puesta, y las preguntas que se responden tocando el calendario o la lista de meses */
const colHl = w => body => { $$('.hl', body).forEach(e => e.classList.toggle('hl', false)); $$(`svg.cal [data-w="${w}"]`, body).forEach(e => e.classList.add('hl')); };
const swapSvg = (sel, html) => body => { const v = $(sel, body); if (v) v.outerHTML = html; };
const pulse = sel => body => $$(sel, body).forEach(e => { e.classList.toggle('hl', false); void e.getBoundingClientRect(); e.classList.add('hl'); });
const tapCal = (ans, say, hint, label = 'Toca la fecha en el calendario') => ({ sel: 'svg.cal .cd', val: el => +el.dataset.d, ans, say, hint, label });
const tapMes = (ans, say, hint) => ({ sel: 'svg.mstrip .ms', val: el => +el.dataset.m, ans, say, hint, label: 'Toca el mes en la lista' });
const shp = (html, sub = '') => `<div class="nshape">${html}${sub ? `<span class="mcap">${sub}</span>` : ''}</div>`;
const ord = ['', 'primer', 'segundo', 'tercer', 'cuarto'];

/* ---------- isla 1: el calendario ---------- */
function calQ(type) {
  const { m, y } = randMonth(), n = MD.daysIn(m, y);
  if (type === 'wd') { // ¿qué día de la semana es el 13?
    const d = rnd(3, n), w = MD.wd(d, m, y);
    return { prompt: `¿Qué día es el ${d}?`, voice: `Mira el calendario de ${MES[m]}. ¿Qué día de la semana es el ${d}?`, cls: 'txt', shape: shp(MD.cal(m, y, { ring: [d] })), hintFx: colHl(w), reveal: colHl(w),
      opts: tOpts(cap(DIA[w]), [cap(DIA[(w + 1) % 7]), cap(DIA[(w + 6) % 7]), cap(DIA[(w + 2) % 7])], `¡Sí! El ${d} de ${MES[m]} es ${DIA[w]}.`, 'Busca el número y sube por su columna hasta la letra del día.') };
  }
  if (type === 'nth') { // el segundo viernes, el último domingo
    const w = rnd(0, 6), first = ((w - MD.wd(1, m, y)) + 7) % 7 + 1, all = []; for (let d = first; d <= n; d += 7) all.push(d);
    const last = Math.random() < .35, k = rnd(1, 3), d = last ? all[all.length - 1] : all[k - 1], txt = last ? `el último ${DIA[w]}` : `el ${ord[k]} ${DIA[w]}`;
    const sayR = `¡Sí! ${cap(txt)} de ${MES[m]} es el ${d}.`, hintW = `Busca la columna del ${DIA[w]} y cuenta ${last ? 'hasta el último' : 'desde arriba'}.`;
    return { prompt: `¿Qué fecha es ${txt}?`, voice: `En ${MES[m]}, ¿qué fecha es ${txt}? Tócala en el calendario.`, cls: 'tapcal', shape: shp(MD.cal(m, y, { tap: true })),
      opts: nOpts(d, [d + 7, d - 7, d + 1, d - 1], sayR, hintW, n),
      tap: tapCal(d, sayR, v => MD.wd(v, m, y) === w ? `Ese es un ${DIA[w]}, pero no ${txt}. Cuenta ${last ? 'hasta el último' : 'desde arriba'}.` : `Ese es ${DIA[MD.wd(v, m, y)]}. ${hintW}`),
      hintFx: colHl(w), reveal: swapSvg('svg.cal', MD.cal(m, y, { got: [d] })) };
  }
  if (type === 'mes') { // ¿qué mes viene después / antes?
    const after = Math.random() < .6, k = after ? rnd(1, 2) : 1, r = (m + (after ? k : -k) + 12) % 12;
    const ask = after ? (k === 1 ? `¿Qué mes viene después de ${MES[m]}?` : `¿Qué mes viene 2 meses después de ${MES[m]}?`) : `¿Qué mes viene antes de ${MES[m]}?`;
    const sayM = `¡Sí! ${cap(MES[r])}.`;
    return { prompt: ask, voice: `${ask} Tócalo en la lista.`, cls: 'tapcal', shape: shp(monthsStrip(m)),
      opts: tOpts(cap(MES[r]), [cap(MES[(r + 1) % 12]), cap(MES[(r + 11) % 12]), cap(MES[m])], sayM, 'Los meses van en orden: enero, febrero, marzo…'),
      tap: tapMes(r, sayM, v => v === m ? `Ese es ${MES[m]}. Busca el que viene ${after ? 'después' : 'antes'}.` : `Ese es ${MES[v]}. Parte en ${MES[m]} y ${after ? 'avanza' : 'retrocede'} ${k === 1 ? 'uno' : 'dos'}.`),
      reveal: swapSvg('svg.mstrip', monthsStrip(m, { got: r })) };
  }
  // dias: ¿cuántos días tiene este mes?
  return { prompt: `¿Cuántos días tiene ${MES[m]}?`, shape: shp(MD.cal(m, y)),
    opts: shuffle([n, ...pick([28, 29, 30, 31].filter(v => v !== n && !(v === 29 && n === 28) && !(v === 28 && n === 29)), 2)])
      .map(v => ({ html: v, ok: v === n, say: `¡Sí! ${cap(MES[m])} tiene ${n} días.`, hint: 'Mira el último número del mes.' })) };
}
/* los 12 meses: número y nombre (así no hay que saberse el número de cada mes; dueña, 30-11).
   mk: el mes de la pregunta (pintado) · got: el mes encontrado (verde) · cada mes se puede tocar (data-m) */
function monthsStrip(mk, { got = -1, done = 0, dim = false } = {}) {
  const NC = innerWidth > innerHeight ? 4 : 3, CWm = 80, CHm = 46, W = NC * CWm + 8, H = (12 / NC) * CHm + 8; // de pie: 3 columnas (más grande)
  const g = MES.map((nm, i) => { const x = 4 + (i % NC) * CWm, yy = 4 + Math.floor(i / NC) * CHm, on = i === mk || (i < done && mk < 0), c = MD.MCOL[i];
    const ink = on ? '#fff' : '#2b2d6e', st = on ? `stroke="${MD.PAL[c][3]}" stroke-width="2.4" paint-order="stroke"` : '';
    return `<g class="ms" data-m="${i}"${dim && !on ? ' opacity=".38"' : ''}>` + (on ? MD.gel(MD.R(x + 2, yy + 2, CWm - 4, CHm - 4, 12), c, 1.4) : `<rect x="${x + 2}" y="${yy + 2}" width="${CWm - 4}" height="${CHm - 4}" rx="12" fill="#fff" stroke="#c7c9f0" stroke-width="2"/>`)
      + MD.T(x + 14, yy + 19, 13, i + 1, on ? '#fff' : '#8a8fc0', st) + MD.T(x + CWm / 2, yy + 35, nm.length > 7 ? 13 : 15, cap(nm), ink, st)
      + (i === got ? `<rect class="gfr" pathLength="100" x="${x}" y="${yy}" width="${CWm}" height="${CHm}" rx="14" fill="none" stroke="${MD.PAL.verde[2]}" stroke-width="4"/>` : '') + '</g>'; }).join('');
  return MD.svg(W, H, g, 'mstrip');
}

/* ---------- isla 2: fechas y semanas ---------- */
function fechaQ(type) {
  const { m, y } = randMonth(), n = MD.daysIn(m, y), yy = String(y).slice(2);
  if (type === 'simp') { // 14/05/26 → 14 de mayo
    const d = rnd(1, n);
    return { prompt: `¿Qué fecha es ${pad2(d)}/${pad2(m + 1)}/${yy}?`, voice: '¿Qué fecha está escrita?', cls: 'txt', shape: shp(`<span class="fecha">${pad2(d)}/${pad2(m + 1)}/${yy}</span>`, 'día / mes / año'),
      opts: tOpts(fecha(d, m), [fecha(d, (m + 1) % 12), fecha(d, (m + 11) % 12), ...(d <= 12 && d - 1 !== m ? [fecha(m + 1, d - 1)] : [])], `¡Sí! El ${d} de ${MES[m]} de ${y}.`, 'Primero va el día, después el mes y al final el año. El mes 1 es enero.') };
  }
  if (type === 'des') { // 3 de octubre → 03/10/26
    const d = rnd(1, 28), f = (a, b) => `${pad2(a)}/${pad2(b)}/${yy}`;
    const wr = [f(d, ((m + 1) % 12) + 1), f(d, ((m + 11) % 12) + 1)]; if (d <= 12 && d !== m + 1) wr.unshift(f(m + 1, d));
    return { prompt: `¿Cómo se escribe corto el ${fecha(d, m)}?`, voice: `¿Cómo se escribe en forma corta el ${fecha(d, m)} de ${y}?`, cls: 'txt',
      opts: tOpts(f(d, m + 1), wr, `¡Sí! ${f(d, m + 1)}: día, mes y año.`, `${cap(MES[m])} es el mes ${m + 1}. Primero va el día.`) };
  }
  if (type === 'sem') { // una o dos semanas después / una semana antes
    const k = pick([1, 1, 2, -1], 1)[0], d = k > 0 ? rnd(1, n - 7 * k) : rnd(8, n), r = d + 7 * k;
    const txt = k === 2 ? '2 semanas después' : k === 1 ? 'una semana después' : 'una semana antes';
    const sayS = `¡Sí! ${cap(txt)} es el ${r}: ${k > 0 ? 'bajas' : 'subes'} ${Math.abs(k) === 2 ? 'dos filas' : 'una fila'}.`, rows = `${k > 0 ? 'baja' : 'sube'} ${Math.abs(k) === 2 ? 'dos filas' : 'una fila'}`;
    return { prompt: `¿Qué fecha es ${txt} del ${d}?`, voice: `Hoy es ${fecha(d, m)}. ¿Qué fecha es ${txt}? Tócala en el calendario.`, cls: 'tapcal', shape: shp(MD.cal(m, y, { mark: [d], tap: true })),
      opts: nOpts(r, [r + 1, r - 1, d + k, d + 7 * k + 7, d - 7 * k].filter(v => v !== d), sayS, `Una semana son 7 días: ${rows} en el calendario.`, n),
      tap: tapCal(r, sayS, v => v === d ? `Ese es el ${d}, hoy. Desde ahí, ${rows}.` : `Ese es el ${v}. Desde el ${d}, ${rows} en la misma columna.`),
      hintFx: colHl(MD.wd(d, m, y)), reveal: swapSvg('svg.cal', MD.cal(m, y, { mark: [d], got: [r] })) };
  }
  // meses: 3 meses después de abril
  const k = pick([2, 3, 4, -2, -3], 1)[0], r = (m + k + 12) % 12;
  const askF = `¿Qué mes es ${Math.abs(k)} meses ${k > 0 ? 'después' : 'antes'} de ${MES[m]}?`, hintF = `Parte en ${MES[m]} y cuenta ${Math.abs(k)} meses hacia ${k > 0 ? 'adelante' : 'atrás'}, de uno en uno.`;
  return { prompt: askF, voice: `${askF} Tócalo en la lista.`, cls: 'tapcal', shape: shp(monthsStrip(m)),
    opts: tOpts(cap(MES[r]), [cap(MES[(r + 1) % 12]), cap(MES[(r + 11) % 12]), cap(MES[(m - k + 12) % 12])], `¡Sí! ${cap(MES[r])}.`, hintF),
    tap: tapMes(r, `¡Sí! ${cap(MES[r])}.`, v => v === m ? `Ese es ${MES[m]}, donde partimos. ${hintF}` : `Ese es ${MES[v]}. ${hintF}`), reveal: swapSvg('svg.mstrip', monthsStrip(m, { got: r })) };
}

/* ---------- isla 3: el reloj digital ---------- */
const CCOL = ['menta', 'rosa', 'lila', 'azul', 'naranja', 'amarillo'];
const MOMENTS = [
  { t: 'toma desayuno', n: 'Desayuno', h: [7, 8], ap: 'AM' }, { t: 'se despierta', n: 'Despertar', h: [6, 7], ap: 'AM' }, { t: 'entra al colegio', n: 'Entrada al colegio', h: [8], ap: 'AM' },
  { t: 'sale a recreo', n: 'Recreo', h: [10, 11], ap: 'AM' }, { t: 'se lava los dientes en la mañana', n: 'Lavarse los dientes', h: [7], ap: 'AM' }, { t: 'tiene clase de música', n: 'Clase de música', h: [9], ap: 'AM' },
  { t: 'almuerza', n: 'Almuerzo', h: [1], ap: 'PM' }, { t: 'toma once', n: 'Once', h: [5, 6], ap: 'PM' }, { t: 'hace las tareas', n: 'Tareas', h: [3, 4], ap: 'PM' },
  { t: 'se pone el pijama', n: 'Pijama', h: [8, 9], ap: 'PM' }, { t: 'se va a dormir', n: 'A dormir', h: [9], ap: 'PM' }, { t: 'juega en la plaza', n: 'Plaza', h: [4, 5], ap: 'PM' },
  { t: 'mira las estrellas', n: 'Mirar estrellas', h: [10], ap: 'PM' }, { t: 'va a natación', n: 'Natación', h: [2, 3], ap: 'PM' }, { t: 'sale del colegio', n: 'Salida del colegio', h: [1, 3], ap: 'PM' },
];
const AMW = { AM: 'AM · de la mañana', PM: 'PM · de la tarde o noche' };
function relojQ(type) {
  const h = rnd(1, 12), mi = pick([0, 30], 1)[0], col = pick(CCOL, 1)[0];
  if (type === 'leer') {
    const [h2] = addMin(h, 0, 60);
    return { prompt: '¿Qué hora marca el reloj?', cls: 'txt', shape: shp(MD.clock(h, mi, { col })), hintFx: pulse('svg.clk .scrt'),
      opts: tOpts(cap(horaW(h, mi)), [cap(horaW(h, mi ? 0 : 30)), cap(horaW(h2, mi)), cap(horaW(h2, mi ? 0 : 30))], `¡Sí! ${h === 1 ? 'Es' : 'Son'} ${horaW(h, mi)}.`, mi ? 'Cuando dice 30, es y media.' : 'Cuando dice 00, es en punto.') };
  }
  if (type === 'pic') { // las ocho y media → ¿qué reloj?
    const [h2] = addMin(h, 0, 60), cs = shuffle([[h, mi], [h, mi ? 0 : 30], [h2, mi]]);
    return { prompt: `¿Qué reloj marca ${horaW(h, mi)}?`, cls: 'txt',
      opts: cs.map(([a, b], i) => ({ html: dt(a, b), ok: a === h && b === mi, say: `¡Sí! ${cap(horaW(h, mi))} se escribe ${hora(h, mi)}.`, hint: mi ? 'Y media se escribe con 30.' : 'En punto se escribe con 00.' })) };
  }
  if (type === 'ampm') {
    const M = pick(MOMENTS, 1)[0], hh = pick(M.h, 1)[0], m2 = pick([0, 30], 1)[0];
    return { prompt: `Poli ${M.t} a ${hh === 1 ? 'la' : 'las'} ${hora(hh, m2)}. ¿AM o PM?`, voice: `Poli ${M.t} a ${horaW(hh, m2)}. ¿Es AM o PM?`, cls: 'txt',
      shape: shp(MD.clock(hh, m2, { col, ap: '?' })), hintFx: pulse('svg.clk .scrt'),
      opts: [{ html: `${MD.mom('sol')} AM<small class="apw">de la mañana</small>`, ok: M.ap === 'AM' }, { html: `${MD.mom('luna')} PM<small class="apw">de la tarde o noche</small>`, ok: M.ap === 'PM' }].map(o => ({ ...o, say: M.ap === 'AM' ? '¡Sí! AM es en la mañana, antes del mediodía.' : '¡Sí! PM es en la tarde y en la noche, después del mediodía.', hint: 'AM es en la mañana. PM es en la tarde y en la noche.' })) };
  }
  if (type === 'ampm2') { // con palabras: «las nueve de la noche» → 9:00 PM
    const M = pick(MOMENTS, 1)[0], hh = pick(M.h, 1)[0], m2 = pick([0, 30], 1)[0], w = M.ap === 'AM' ? 'de la mañana' : hh >= 7 && hh !== 12 ? 'de la noche' : 'de la tarde';
    const other = M.ap === 'AM' ? 'PM' : 'AM', [h2] = addMin(hh, 0, 60);
    return { prompt: `¿Qué reloj marca ${horaW(hh, m2)} ${w}?`, cls: 'txt vopt',
      opts: shuffle([[hh, m2, M.ap], [hh, m2, other], [h2, m2, M.ap]]).map(([a, b, c]) => ({ html: dt(a, b, c), ok: a === hh && c === M.ap, say: `¡Sí! ${cap(horaW(hh, m2))} ${w} es ${hora(hh, m2)} ${M.ap}.`, hint: `${cap(w)} es ${M.ap}. Fíjate también en la hora.` })) };
  }
  // datos: 1 día = 24 horas, 1 hora = 60 minutos, media hora = 30 minutos
  const F = pick([['¿Cuántas horas tiene un día?', 24, [12, 30, 60], 'Un día completo, de noche a noche, tiene 24 horas.'], ['¿Cuántos minutos tiene una hora?', 60, [30, 24, 100], 'Una hora tiene 60 minutos.'], ['¿Cuántos minutos son media hora?', 30, [60, 15, 50], 'Media hora es la mitad de 60, o sea 30 minutos.']], 1)[0];
  return { prompt: F[0], shape: shp(MD.clock(h, mi, { col })), opts: shuffle([F[1], ...pick(F[2], 2)]).map(v => ({ html: v, ok: v === F[1], say: `¡Sí! ${F[3]}`, hint: F[3] })) };
}

/* reloj de agujas (libro de Astoreca, p224-235): leer, elegir el reloj y poner las agujas */
const MIRA_AG = 'Mira primero la aguja corta y después la larga.', laH = h => h === 1 ? 'la 1' : `las ${h}`;
function agujasQ(type) {
  const col = pick(CCOL.filter(c => c !== 'amarillo'), 1)[0], mi = pick([0, 30], 1)[0];
  let h = rnd(1, 12); const [h2] = addMin(h, 0, 60), [h0] = addMin(h, 0, -60);
  if (type === 'leer') {
    /* en y media el error más común es leer la hora que viene, porque el horario ya va hacia ella */
    const w = mi ? [[h2, 30], [h, 0]] : [[pick([h0, h2], 1)[0], 0], [h, 30]];
    return { prompt: '¿Qué hora marca el reloj?', voice: `¿Qué hora marca el reloj? ${MIRA_AG}`, cls: 'txt', shape: shp(MD.ana(h, mi, { col })), hintFx: pulse('svg.ana .agh'),
      opts: shuffle([[h, mi], ...w]).map(([a, b]) => ({ html: dt(a, b), ok: a === h && b === mi, say: `¡Sí! ${h === 1 ? 'Es' : 'Son'} ${horaW(h, mi)}.`,
        hint: b !== mi ? (mi ? 'La aguja larga está en el 6: es y media.' : 'La aguja larga está en el 12: es en punto.') : mi ? `La aguja corta va entre el ${h} y el ${h2}: todavía no llega ${laH(h2) === 'la 1' ? 'a la 1' : `a las ${h2}`}.` : 'Mira a qué número apunta la aguja corta.' })) };
  }
  if (type === 'pic') { // tres relojes; uno trae las agujas cambiadas (el error más común)
    if (h % 12 === (mi ? 6 : 0)) h = h % 12 === 6 ? 7 : 1; // ahí las agujas cambiadas darían la misma hora
    const [hb] = addMin(h, 0, 60), cs = shuffle([[h, mi, 'ok'], [mi ? 6 : 12, h * 5 % 60, 'x'], [hb, mi, 'h']]), cc = pick(['azul', 'menta', 'rosa', 'lila', 'naranja'], 3);
    return { prompt: `¿Qué reloj marca ${horaW(h, mi)}?`, voice: `¿Qué reloj marca ${horaW(h, mi)}? ${MIRA_AG}`, cls: 'rana',
      opts: cs.map(([a, b, k], i) => ({ html: MD.ana(a, b, { col: cc[i], cls: 'mgo' }), ok: k === 'ok', say: `¡Sí! Ahí son ${horaW(h, mi)}.`.replace('son la una', 'es la una'),
        hint: k === 'x' ? 'Ahí las agujas están cambiadas. La corta dice la hora.' : 'Mira de nuevo la aguja corta: es la que dice la hora.' })) };
  }
  /* poner: se toca el número donde va cada aguja, primero la larga */
  const nm = mi ? 6 : 12, fin = MD.ana(h, mi, { col });
  const paso2 = MD.ana(h, mi, { col, sin: 'h', tap: true });
  return { prompt: 'Pon las agujas', voice: `El reloj debe marcar ${horaW(h, mi)}. Toca el número donde va la aguja larga, el {1|minutero}.`, cls: 'tapana',
    shape: `<div class="nshape"><div class="mbig hpon">${hora(h, mi)}</div>${MD.ana(h, mi, { col, sin: 'hm', tap: true })}</div>`,
    opts: tOpts(hora(h, mi), [hora(h2, mi), hora(h, mi ? 0 : 30)], '', ''),
    tap: { sel: 'svg.ana .nt', val: e => +e.dataset.n, label: 'Toca dónde va la <b class="nc1">aguja larga</b>', fase: 0, pasos: [
      { ans: nm, say: `¡Eso! La aguja larga va en el ${nm}. Ahora toca dónde va la aguja corta, el {2|horario}.`, hint: () => mi ? 'En y media, la aguja larga va en el 6.' : 'En punto, la aguja larga va en el 12.',
        hecho: b => { swapSvg('svg.ana', paso2)(b); const t = $('.taphint', b); if (t) t.innerHTML = 'Ahora, la <b class="nc2">aguja corta</b>'; } },
      { ans: h, say: mi ? `¡Sí! Como ya pasó media hora, la aguja corta queda entre el ${h} y el ${h2}.` : `¡Sí! La aguja corta va en el ${h}: ${h === 1 ? 'es' : 'son'} ${horaW(h, 0)}.`,
        hint: v => mi && v === h2 ? `Todavía no llega al ${h2}. Toca el ${h}.` : `La aguja corta dice la hora. Busca el ${h}.` }] },
    reveal: swapSvg('svg.ana', fin) };
}

/* ---------- isla 4: ¿cuánto tiempo pasa? ---------- */
function tiempoQ(type) {
  const col = pick(CCOL, 1)[0];
  if (type === 'mas') { // media hora / una hora / dos horas después o antes
    const h = rnd(1, 11), mi = pick([0, 30], 1)[0], d = pick([30, 30, 60, 60, 120], 1)[0], [rh, rm] = addMin(h, mi, d);
    const txt = `${durF(Math.abs(d))} ${d > 0 ? 'después' : 'antes'}`;
    const wr = [addMin(h, mi, -d), addMin(h, mi, d + 30), addMin(h, mi, d - 30), addMin(h, mi, d + 60)].filter(([a, b]) => !(a === rh && b === rm) && !(a === h && b === mi));
    return { prompt: `¿Qué hora es ${txt}?`, voice: `El reloj marca ${horaW(h, mi)}. ¿Qué hora es ${txt}?`, cls: 'txt', shape: shp(Math.random() < .5 && col !== 'amarillo' ? MD.ana(h, mi, { col }) : MD.clock(h, mi, { col })),
      opts: tOpts(dt(rh, rm), wr.map(([a, b]) => dt(a, b)), `¡Sí! ${cap(txt)} ${rh === 1 ? 'es' : 'son'} ${horaW(rh, rm)}.`, d === 30 || d === -30 ? `Media hora son 30 minutos. Mira el reloj y ${d > 0 ? 'avanza' : 'retrocede'} media hora.` : `${d > 0 ? 'Avanza' : 'Retrocede'} ${durF(Math.abs(d))} desde ${horaW(h, mi)}.`), hintFx: pulse('svg.clk .scrt') };
  }
  /* hacia atrás, siempre con un cuento que da el motivo (dueña, 24-12: «se lee mejor la nueva que la actual») */
  if (type === 'atras') {
    const [q, fin, dur, ini] = pick([['El bus', 'llegó', 'demoró', 'partió'], ['El tren', 'llegó', 'demoró', 'partió'], ['La película', 'terminó', 'duró', 'empezó'], ['El partido', 'terminó', 'duró', 'empezó'], ['El cumpleaños', 'terminó', 'duró', 'empezó']], 1)[0];
    const h = rnd(1, 12), mi = pick([0, 30], 1)[0], d = pick([60, 120, 180], 1)[0], [rh, rm] = addMin(h, mi, -d), cc = pick(CCOL.filter(c => c !== 'amarillo'), 1)[0], A = h === 1 ? 'la' : 'las';
    const wr = [addMin(h, mi, d), addMin(h, mi, d === 60 ? -120 : 60 - d), addMin(h, mi, -d - 60)].filter(([a, b]) => !(a === rh && b === rm) && !(a === h && b === mi));
    return { prompt: `¿A qué hora ${ini}?`, voice: `${q} ${fin} {1|a ${horaW(h, mi)}} y ${dur} {3|${durF(d)}}. ¿A qué hora ${ini}?`, cls: 'txt',
      shape: shp(`<p class="mstory">${q} ${fin} a ${A} <b class="nc1">${hora(h, mi)}</b> y ${dur} <b class="nc3">${durF(d)}</b>.</p>${MD.ana(h, mi, { col: cc })}`),
      opts: tOpts(dt(rh, rm), wr.slice(0, 2).map(([a, b]) => dt(a, b)), `¡Sí! ${cap(ini)} a ${horaW(rh, rm)}.`, `Eso pasó antes: vuelve hacia atrás ${durF(d)} desde ${horaW(h, mi)}.`),
      reveal: swapSvg('svg.ana', MD.ana(rh, rm, { col: cc })), hintFx: pulse('svg.ana .agh') };
  }
  if (type === 'dura') { // de 9:00 a 11:00
    const h = rnd(1, 9), mi = pick([0, 30], 1)[0], d = pick([30, 60, 90, 120, 180], 1)[0], [eh, em] = addMin(h, mi, d);
    return { prompt: '¿Cuánto tiempo duró?', voice: `Empezó a ${horaW(h, mi)} y terminó a ${horaW(eh, em)}. ¿Cuánto tiempo duró?`, cls: 'txt',
      shape: `<div class="nshape"><div class="clk2"><div>${MD.clock(h, mi, { col, small: true })}<span class="mcap">Empieza</span></div><span class="mrot">➜</span><div>${MD.clock(eh, em, { col: 'rosa', small: true })}<span class="mcap">Termina</span></div></div></div>`,
      opts: tOpts(cap(durW(d)), [30, 60, 90, 120, 180, 150].filter(v => v !== d && Math.abs(v - d) <= 60).map(v => cap(durW(v))), `¡Sí! Duró ${durF(d)}.`, `Cuenta desde ${hora(h, mi)} hasta ${hora(eh, em)}, de media hora en media hora.`), hintFx: pulse('svg.clk .scrt') };
  }
  // cuento: empieza y dura → ¿a qué hora termina?
  const S = pick([['El taller de pintura', 'empieza'], ['La película', 'empieza'], ['El partido', 'empieza'], ['La clase de música', 'empieza']], 1)[0];
  const h = rnd(1, 9), mi = pick([0, 30], 1)[0], d = pick([60, 90, 120], 1)[0], [eh, em] = addMin(h, mi, d);
  const wr = [addMin(h, mi, d - 30), addMin(h, mi, d + 30), addMin(h, mi, d + 60), addMin(h, mi, 60)].filter(([a, b]) => !(a === eh && b === em));
  return { prompt: '¿A qué hora termina?', voice: `${S[0]} ${S[1]} {1|a ${horaW(h, mi)}} y dura {3|${durF(d)}}. ¿A qué hora termina?`, cls: 'txt',
    shape: shp(`<p class="mstory">${S[0]} ${S[1]} a ${h === 1 ? 'la' : 'las'} <b class="nc1">${hora(h, mi)}</b> y dura <b class="nc3">${durF(d)}</b>.</p>`),
    opts: tOpts(dt(eh, em), wr.map(([a, b]) => dt(a, b)), `¡Sí! Termina a ${horaW(eh, em)}.`, `Suma ${durF(d)} a ${h === 1 ? 'la' : 'las'} ${hora(h, mi)}.`) };
}

/* cada dibujo con su etiqueta debajo; la conclusión va aparte, en una línea propia (dueña, 02-12) */
/* ---------- estimar, «¿Quién tiene razón?» y las dos cintas (24-12) ----------
   Se ve SOLO lo que se mide, con una línea punteada en la parte que se mide (MO.cota) */
const EST = { puerta: [2, 'm'], cama: [2, 'm'], pizarra: [3, 'm'], arbol: [5, 'm'], bus: [10, 'm'], lapiz: [15, 'cm'], cuchara: [15, 'cm'], zapato: [20, 'cm'], platano: [20, 'cm'], cuaderno: [30, 'cm'], goma: [5, 'cm'] };
const UN = { m: 'metros', cm: 'centímetros' };
function estimaQ() {
  const k = pick(Object.keys(EST), 1)[0], [v, u] = EST[k], t = MO.NAME[k][0], no = v * 10;
  const porque = u === 'm' ? `${no} metros es como ${no / 10} buses en fila.` : no === 50 ? '50 centímetros es la mitad de un metro.' : no === 300 ? '300 centímetros son 3 metros.' : no === 200 ? '200 centímetros es como una puerta.' : `${no} centímetros es más alto que tú.`;
  return { prompt: `¿Cuánto mide ${t}, más o menos?`, voice: `¿Cuánto mide ${t}, más o menos? Imagina ${t.replace(/^la /, 'una ').replace(/^tu /, 'un ')} de verdad.`, cls: 'txt', shape: shp(MO.cota(k)),
    opts: shuffle([v, no]).map(n => ({ html: `${n} ${UN[u]}`, ok: n === v, say: `¡Sí! Mide más o menos ${v} ${UN[u]}.`, hint: `¡Eso es demasiado! ${porque}` })), reveal: swapSvg('svg.cota', MO.cota(k, `${v} ${u}`)) };
}
/* la misma medida dicha de dos formas: 2 metros y 200 centímetros. A veces uno se equivoca por 10 */
function razonQ() {
  const k = pick(['puerta', 'cama', 'pizarra', 'arbol'], 1)[0], v = EST[k][0], t = MO.NAME[k][0], caso = pick(['dos', 'dos', 'm', 'cm'], 1)[0], alReves = Math.random() < .5;
  const M = { tx: `${caso === 'cm' ? v * 10 : v} metros`, ok: caso !== 'cm' }, C = { tx: `${caso === 'm' ? v * 10 : v * 100} centímetros`, ok: caso !== 'm' }, [a, b] = alReves ? [C, M] : [M, C];
  const res = a.ok && b.ok ? 'Los dos' : a.ok ? 'Solo Ana' : 'Solo Tomás', cierre = `${v} metros son ${v * 100} centímetros.`;
  return { prompt: '¿Quién tiene razón?', voice: `Midieron ${t}. {2|Ana dice ${a.tx}} y {3|Tomás, ${b.tx}}. ¿Quién tiene razón?`, cls: 'txt',
    shape: `<div class="nshape razon">${MO.cota(k)}<div class="dice"><p class="mstory"><b class="nc2">Ana:</b> mide ${a.tx}</p><p class="mstory"><b class="nc3">Tomás:</b> mide ${b.tx}</p></div></div>`,
    opts: ['Solo Ana', 'Solo Tomás', 'Los dos'].map(x => ({ html: x, ok: x === res, say: res === 'Los dos' ? `¡Sí, los dos! ${cierre} Es lo mismo dicho de dos formas.` : `¡Sí! ${cap(t)} mide ${v} metros, y ${cierre}`, hint: 'Un metro tiene 100 centímetros. Compara lo que dice cada uno.' })),
    reveal: swapSvg('svg.cota', MO.cota(k, `${v} m|= ${v * 100} cm`)) };
}
const CINTA = { rosa: ['rosada', '#c2185b'], azul: ['azul', '#1f5fc4'], menta: ['verde', '#0f776b'], naranja: ['naranja', '#b34a00'], lila: ['morada', '#6a45f0'] };
/* un problema: dos cintas que se usan en las tres preguntas seguidas */
function cintasNuevas() { const hi = rnd(6, 9), lo = rnd(3, Math.min(hi - 2, 14 - hi)), [c1, c2] = pick(Object.keys(CINTA), 2); return Math.random() < .5 ? [[hi, c1], [lo, c2]] : [[lo, c1], [hi, c2]]; }
function cintaQ(type, P = cintasNuevas()) {
  const [a, b] = P, L = a[0] > b[0] ? a : b, S = L === a ? b : a, nm = c => CINTA[c[1]][0], d = L[0] - S[0], s = L[0] + S[0], cms = o => ({ ...o, html: `${o.html} cm` });
  if (type === 'larga') return { prompt: '¿Qué cinta es más larga?', voice: 'Hay dos cintas para un regalo. ¿Cuál es más larga?', cls: 'txt', shape: shp(MD.cintas(a, b)),
    opts: [a, b].map(c => ({ html: `La <b style="color:${CINTA[c[1]][1]}">${nm(c)}</b>`, ok: c === L, say: `¡Sí! La ${nm(L)} mide ${L[0]} centímetros y la ${nm(S)}, ${S[0]}.`, hint: 'Las dos parten en el cero. Mira cuál llega más lejos.' })) };
  if (type === 'mas') return { prompt: `¿Cuánto más mide la ${nm(L)}?`, voice: `¿Cuánto más mide la ${nm(L)} que la ${nm(S)}? Mira el pedacito que sobra.`, cls: 'txt', shape: shp(MD.cintas(a, b, { sobra: '¿?' })),
    opts: nOpts(d, [s, L[0], d + 1], `¡Sí! ${L[0]} menos ${S[0]} es ${d}: mide ${d} centímetros más.`, `Cuenta del ${S[0]} al ${L[0]}: es lo que sobra.`, 20).map(cms), reveal: swapSvg('svg.cin2', MD.cintas(a, b, { sobra: `${d} cm` })) };
  return { prompt: '¿Cuánto miden juntas?', voice: `Unimos las dos cintas: una de ${a[0]} centímetros y otra de ${b[0]}. ¿Cuánto miden juntas?`, cls: 'txt', shape: shp(MD.cintas(a, b, { junta: true }), `${a[0]} cm y ${b[0]} cm`),
    opts: nOpts(s, [d, s - 1, s + 1], `¡Sí! ${a[0]} más ${b[0]} es ${s}: juntas miden ${s} centímetros.`, `Suma ${a[0]} más ${b[0]}, o mira dónde termina la última cinta.`, 20).map(cms) };
}

const mlab = (svg, txt) => `<div class="mlab">${svg}<span class="mcap">${txt}</span></div>`;
const mconc = txt => `<span class="mcap mconc">${txt}</span>`;

/* ---------- isla 5: medir con objetos ---------- */
function objetoQ(type) {
  const k = pick(MD.LONG_K, 1)[0], [art, nm] = MD.LONG_NAME[k], u = pick(['clip', 'goma', 'cubo'], 1)[0], [u1, uN] = MD.UNAME[u];
  if (type === 'cuenta') {
    const n = rnd(3, 8);
    return { prompt: `¿${u === 'goma' ? 'Cuántas' : 'Cuántos'} ${uN} mide ${art}?`, shape: shp(MD.measure(k, n, u, { u: u === 'cubo' ? 24 : 30 })),
      opts: nOpts(n, [n + 1, n - 1, n + 2], `¡Sí! ${cap(art)} mide ${n} ${uN}.`, `Cuenta ${u === 'goma' ? 'las' : 'los'} ${uN} de una punta a la otra.`) };
  }
  if (type === 'comp') { // dos objetos medidos con lo mismo: ¿cuál es más largo?
    const [k1, k2] = pick(MD.LONG_K, 2), a = rnd(3, 7); let b = rnd(3, 7); if (b === a) b = a + pick([-2, 2], 1)[0];
    const big = a > b ? k1 : k2;
    return { prompt: '¿Cuál es más largo?', voice: `Medimos con ${uN}. ¿Cuál es más largo?`, cls: 'txt',
      shape: `<div class="nshape mcomp">${MD.measure(k1, a, u, { u: 26 })}${MD.measure(k2, b, u, { u: 26, cc: 'rosa' })}</div>`,
      opts: [k1, k2].map(x => ({ html: cap(MD.LONG_NAME[x][1]), ok: x === big, say: `¡Sí! ${cap(MD.LONG_NAME[big][0])} mide ${Math.max(a, b)} ${uN} y ${MD.LONG_NAME[big === k1 ? k2 : k1][0]}, ${Math.min(a, b)}.`, hint: `Cuenta ${u === 'goma' ? 'las' : 'los'} ${uN} de cada uno. Más ${uN}, más largo.` })) };
  }
  /* unidad: medir con otra unidad, en los dos sentidos (dueña 30-11, B8): con algo más chico salen MÁS veces y con algo más
     grande salen MENOS. Abajo se ven las dos unidades juntas (1 grande = 2 o 3 chicas), para no depender de la memoria */
  return unidadQ(k);
}
const fem1 = u => u === 'goma' ? 'una' : 'un';
const UPARES = [['cubo', 'goma', 2], ['cubo', 'clip', 2], ['cubo', 'clip', 3], ['cubo', 'goma', 3]];
function unidadQ(k, haciaMenos = Math.random() < .5) {
  const [art] = MD.LONG_NAME[k], [a, b, r] = pick(UPARES, 1)[0], us = r === 3 ? 16 : 20, m = rnd(2, r === 3 ? 3 : 4), n = m * r;
  const [, aN] = MD.UNAME[a], [, bN] = MD.UNAME[b];
  const [ya, yaN, yaU, otro, otroN] = haciaMenos ? [n, aN, a, b, bN] : [m, bN, b, a, aN];
  const fem = otro === 'goma';
  return { prompt: `Ahora ${/^la /.test(art) ? 'la' : 'lo'} medimos con ${otroN}. ¿Salen más o menos?`, voice: `${cap(art)} mide ${ya} ${yaN}. Si ${/^la /.test(art) ? 'la' : 'lo'} medimos con ${otroN}, ¿salen más o menos?`, cls: 'txt vopt',
    shape: `<div class="nshape mcomp">${mlab(MD.measure(k, ya, yaU, { u: haciaMenos ? us : us * r }), `${cap(art)} mide ${ya} ${yaN}`)}${mlab(MD.unitPair(a, b, us, r), `1 ${MD.UNAME[b][0]} = ${r} ${aN}`)}</div>`,
    opts: [['Más de ' + ya, !haciaMenos], ['Menos de ' + ya, haciaMenos], ['Lo mismo', false]].map(([h, ok]) => ({ html: h, ok,
      say: haciaMenos ? `¡Sí! ${fem ? 'Las' : 'Los'} ${otroN} son más grandes: caben menos veces. Salen ${m}.` : `¡Sí! Los ${otroN} son más chicos: caben más veces. Salen ${n}.`,
      hint: haciaMenos ? `Mira abajo: ${fem1(b)} ${MD.UNAME[b][0]} es tan larg${fem ? 'a' : 'o'} como ${r} ${aN}. ¿Caben más o menos veces?` : `Mira abajo: en ${fem1(b)} ${MD.UNAME[b][0]} caben ${r} ${aN}. ¿Caben más o menos veces?` })) };
}

/* ---------- isla 6: centímetros y metros ---------- */
/* modo de las escenas de cm y m (MO.escena): 'C' (la cosa sola) desde el 02-12; 'A' y 'B' quedan para comparar */
let MO_MODO = 'C'; // dueña, 02-12: «¿Con qué medirías…?» va sin regla ni niño, con el dibujo solo y bien definido
function cmQ(type) {
  const k = pick(MD.LONG_K, 1)[0], [art] = MD.LONG_NAME[k];
  if (type === 'regla' || type === 'trampa') {
    const tr = type === 'trampa', len = rnd(3, tr ? 8 : 10), from = tr ? rnd(1, 3) : 0, cm = Math.max(10, from + len + 1);
    return { prompt: `¿Cuánto mide ${art}?`, voice: tr ? `${cap(art)} no empieza en el cero. ¿Cuánto mide?` : `¿Cuánto mide ${art}?`,
      shape: shp(MD.ruler(cm, { obj: { k, from, len } })),
      opts: nOpts(len, tr ? [from + len, len + 1, len - 1] : [len + 1, len - 1], `¡Sí! Mide ${len} centímetros.`, tr ? `Empieza en el ${from}: cuenta los centímetros desde el ${from} hasta el ${from + len}.` : 'Mira dónde termina: la regla parte en 0.', 20).map(o => ({ ...o, html: `${o.html} cm` })) };
  }
  if (type === 'um') { // ¿cm o m? La cosa se ve junto a la regla (si es chica) o junto a ti y al metro (si es grande): pendiente 48
    const ob = pick([...MO.CHICAS, ...MO.GRANDES], 1)[0], u = MO.CHICAS.includes(ob) ? 'cm' : 'm', t = MO.NAME[ob][0];
    return { prompt: `¿Con qué medirías ${t}?`, cls: 'txt', shape: shp(MO.escena(ob, MO_MODO)),
      opts: [['Centímetros (cm)', 'cm'], ['Metros (m)', 'm']].map(([h, x]) => ({ html: h, ok: x === u, say: u === 'm' ? '¡Sí! Las cosas grandes se miden en metros.' : '¡Sí! Las cosas chicas se miden en centímetros.', hint: 'Lo chico se mide en centímetros y lo grande en metros.' })) };
  }
  // metro: 1 m = 100 cm, más o menos que 1 metro (se compara con «que», como el peso)
  if (Math.random() < .35) return { prompt: '¿Cuántos centímetros tiene 1 metro?', shape: shp(MD.ruler(10, {}), '1 m = ? cm'),
    opts: shuffle([100, 10, 50]).map(v => ({ html: v, ok: v === 100, say: '¡Sí! Un metro tiene 100 centímetros.', hint: 'Un metro es largo: tiene 100 centímetros.' })) };
  const a = pick([20, 30, 40, 50, 60, 70], 1)[0], b = pick([20, 30, 40, 50, 60], 1)[0], s = a + b;
  if (s === 100) return cmQ('metro');
  return { prompt: '¿Más o menos que 1 metro?', voice: `Juntamos ${a} centímetros y ${b} centímetros. ¿Es más o menos que 1 metro?`, cls: 'txt',
    shape: shp(`<div class="mbig">${a} cm <i>+</i> ${b} cm</div>`, '1 metro = 100 cm'),
    opts: [['Más que 1 metro', s > 100], ['Menos que 1 metro', s < 100]].map(([h, ok]) => ({ html: h, ok, say: `¡Sí! ${a} más ${b} es ${s}: ${s > 100 ? 'más' : 'menos'} que 100 centímetros.`, hint: `Suma ${a} más ${b} y compara con 100.` })) };
}

/* ---------- más preguntas sacadas de SM (Unidad 5: Texto y Cuaderno) ---------- */
const EFEM = [[21, 4, 'el Día de las Glorias Navales'], [18, 8, 'el día de las Fiestas Patrias'], [12, 9, 'el Día del Encuentro de Dos Mundos'], [27, 3, 'el Día del Carabinero'], [30, 5, 'el Día del Bombero'],
  [23, 3, 'el Día del Libro'], [1, 2, 'el inicio de las clases'], [25, 11, 'Navidad'], [31, 9, 'Halloween'], [21, 8, 'el Día de la Primavera']];
function calMasQ(type) {
  const { m, y } = randMonth(), n = MD.daysIn(m, y);
  if (type === 'falta') { // completa el calendario
    const d = rnd(2, n - 1);
    return { prompt: '¿Qué número falta?', voice: `En el calendario de ${MES[m]} falta un número. ¿Cuál es?`, shape: shp(MD.cal(m, y, { hide: [d] })), reveal: swapSvg('svg.cal', MD.cal(m, y, { got: [d] })),
      opts: nOpts(d, [d + 7, d - 7, d + 1, d - 1], `¡Sí! Entre el ${d - 1} y el ${d + 1} va el ${d}.`, 'Mira el número de antes y el de después, o el de arriba más 7.', n) };
  }
  if (type === 'inicio') { // abril terminó en jueves: ¿en qué día empieza mayo?
    const w = MD.wd(MD.daysIn((m + 11) % 12, m ? y : y - 1), (m + 11) % 12, m ? y : y - 1), r = (w + 1) % 7;
    return { prompt: `¿En qué día empieza ${MES[m]}?`, voice: `${cap(MES[(m + 11) % 12])} terminó un ${DIA[w]}. ¿En qué día de la semana empieza ${MES[m]}?`, cls: 'txt',
      shape: shp(MD.week({ mark: [w] }), `${cap(MES[(m + 11) % 12])} terminó un ${DIA[w]}`),
      opts: tOpts(cap(DIA[r]), [cap(DIA[w]), cap(DIA[(w + 2) % 7]), cap(DIA[(w + 6) % 7])], `¡Sí! Después del ${DIA[w]} viene el ${DIA[r]}: ahí empieza ${MES[m]}.`, `El mes nuevo empieza al día siguiente: ¿qué día viene después del ${DIA[w]}?`) };
  }
  if (type === 'verdad') { // ¿cuál es verdadera?
    const ds = pick(Array.from({ length: n }, (_, i) => i + 1), 3), tr = rnd(0, 2);
    const st = ds.map((d, i) => { const w = MD.wd(d, m, y); return { d, w: i === tr ? w : (w + rnd(1, 6)) % 7 }; });
    return { prompt: '¿Cuál es verdadera?', voice: `Mira el calendario de ${MES[m]}. ¿Cuál es verdadera?`, cls: 'txt', shape: shp(MD.cal(m, y)),
      opts: st.map((x, i) => ({ html: `El ${x.d} es ${DIA[x.w]}`, ok: i === tr, say: `¡Sí! El ${x.d} de ${MES[m]} es ${DIA[x.w]}.`, hint: 'Busca cada número y mira la letra de su columna.' })) };
  }
  // efem: fechas importantes de Chile
  const [d, mm, t] = pick(EFEM, 1)[0], w = MD.wd(d, mm, y);
  return { prompt: `¿Qué día cae ${t}?`, voice: `El ${fecha(d, mm)} es ${t}. ¿Qué día de la semana cae?`, cls: 'txt', shape: shp(MD.cal(mm, y, { ring: [d] }), `${fecha(d, mm)}`), hintFx: colHl(w), reveal: colHl(w),
    opts: tOpts(cap(DIA[w]), [cap(DIA[(w + 1) % 7]), cap(DIA[(w + 6) % 7]), cap(DIA[(w + 3) % 7])], `¡Sí! El ${fecha(d, mm)} de ${y} cae ${DIA[w]}.`, 'Busca el número marcado y sube hasta la letra del día.') };
}
function fechaMasQ(type) {
  const { m, y } = randMonth(), n = MD.daysIn(m, y);
  if (type === 'ayer') { // ayer, mañana, pasado mañana
    const d = rnd(3, n - 2), w = MD.wd(d, m, y), k = pick([1, -1, 2, -2], 1)[0], r = d + k, wr = (w + k + 7) % 7;
    const txt = { 1: 'mañana', '-1': 'ayer', 2: 'pasado mañana', '-2': 'anteayer' }[k];
    const f = (dd, ww) => `${cap(DIA[ww])} ${dd}`;
    const sayA = `¡Sí! ${cap(txt)} es ${DIA[wr]} ${r}.`, hintA = k > 0 ? 'Mañana es el día que viene; pasado mañana, el que sigue.' : 'Ayer es el día que pasó; anteayer, el de antes.';
    return { prompt: `Hoy es ${DIA[w]} ${d}. ¿Y ${txt}?`, voice: `Hoy es ${DIA[w]} ${d} de ${MES[m]}. ¿Qué día es ${txt}? Tócalo en el calendario.`, cls: 'tapcal', shape: shp(MD.cal(m, y, { mark: [d], tap: true })),
      opts: tOpts(f(r, wr), [f(d - k, (w - k + 7) % 7), (r + (k > 0 ? 1 : -1) >= 1 && r + (k > 0 ? 1 : -1) <= n ? f(r + (k > 0 ? 1 : -1), (wr + (k > 0 ? 1 : 6)) % 7) : f(r - (k > 0 ? 1 : -1), (wr + (k > 0 ? 6 : 1)) % 7)), d + 7 <= n ? f(d + 7, w) : f(d - 7, w)], sayA, hintA),
      tap: tapCal(r, sayA, v => v === d ? `Ese es hoy. ${hintA}` : `Ese es el ${v}. Parte en el ${d}, que es hoy. ${hintA}`, 'Toca el día en el calendario'),
      reveal: swapSvg('svg.cal', MD.cal(m, y, { mark: [d], got: [r] })) };
  }
  // horario de la biblioteca
  const days = pick([[0, 2, 4], [1, 3], [0, 1, 2, 3, 4], [1, 2, 3], [0, 4], [2, 3, 4, 5]], 1)[0], h1 = pick([9, 10, 2, 3], 1)[0], d = pick([1, 2, 3], 1)[0];
  const [h2] = addMin(h1, 0, d * 60), place = pick(['Biblioteca', 'Taller de arte', 'Piscina', 'Ludoteca'], 1)[0];
  if (Math.random() < .5) return { prompt: `¿Cuántos días abre a la semana?`, voice: `Mira el horario. ¿Cuántos días a la semana abre?`, shape: shp(MD.horario(place, days, hora(h1, 0), hora(h2, 0))),
    opts: nOpts(days.length, [days.length + 1, days.length - 1, 7], `¡Sí! Abre ${days.length} días: ${listY(days.map(i => DIA[i]))}.`, 'Cuenta los días pintados.', 7) };
  return { prompt: `¿Cuántas horas abre cada día?`, voice: `Abre de ${horaW(h1, 0)} a ${horaW(h2, 0)}. ¿Cuántas horas abre cada día?`, cls: 'txt', shape: shp(MD.horario(place, days, hora(h1, 0), hora(h2, 0))),
    opts: tOpts(cap(durW(d * 60)), [60, 120, 180, 240].filter(v => v !== d * 60).map(v => cap(durW(v))), `¡Sí! De ${hora(h1, 0)} a ${hora(h2, 0)} hay ${durF(d * 60)}.`, `Cuenta las horas desde ${h1 === 1 ? 'la' : 'las'} ${h1} hasta ${h2 === 1 ? 'la' : 'las'} ${h2}.`) };
}
const tkey = M => (M.ap === 'PM' ? 12 : 0) + (M.hh % 12) + M.m2 / 60;
function relojMasQ() { // ¿qué pasa primero?
  let ms; do { ms = pick(MOMENTS, 3).map(M => ({ ...M, hh: pick(M.h, 1)[0], m2: pick([0, 30], 1)[0] })); } while (new Set(ms.map(tkey)).size < 3);
  const first = ms.reduce((a, b) => tkey(a) < tkey(b) ? a : b);
  return { prompt: '¿Qué pasa primero en el día?', cls: 'txt',
    opts: ms.map(M => ({ html: `<span class="orden">${M.n}</span> ${dt(M.hh, M.m2, M.ap)}`, ok: M === first, say: `¡Sí! ${first.n}, a ${horaW(first.hh, first.m2)} ${first.ap === 'AM' ? 'de la mañana' : 'de la tarde'} es lo más temprano.`, hint: 'Primero va la mañana (AM) y después la tarde (PM). Después mira la hora.' })) };
}
function sobraQ() { // ¿qué dato no necesitas?
  const h = rnd(2, 5), d = pick([60, 90, 120], 1)[0], k = rnd(2, 6), S = pick([
    { a: `Sofía entra a natación a las ${h}:00.`, b: `Lleva ${k} toallas.`, c: `La clase dura ${durF(d)}.`, q: '¿A qué hora sale?' },
    { a: `La película empieza a las ${h}:00.`, b: `Compraron ${k} bolsas de cabritas.`, c: `Dura ${durF(d)}.`, q: '¿A qué hora termina?' },
    { a: `El cumpleaños empieza a las ${h}:00.`, b: `Van ${k + 8} niños.`, c: `Dura ${durF(d)}.`, q: '¿A qué hora termina?' },
    { a: `El tren sale a las ${h}:00.`, b: `Tiene ${k} vagones.`, c: `El viaje dura ${durF(d)}.`, q: '¿A qué hora llega?' },
  ], 1)[0];
  return { prompt: '¿Qué dato NO necesitas?', voice: `${S.a} ${S.b} ${S.c} ${S.q} ¿Qué dato no necesitas para responder?`, cls: 'txt',
    shape: shp(`<p class="mstory">${S.a} ${S.b} ${S.c} <b>${S.q}</b></p>`),
    opts: shuffle([[S.a, false], [S.b, true], [S.c, false]]).map(([t, ok]) => ({ html: t, ok, say: '¡Sí! Ese dato sobra: no sirve para saber la hora.', hint: 'Para saber la hora necesitas cuándo empieza y cuánto dura.' })) };
}
function objetoMasQ(type) {
  const k = pick(MD.LONG_K, 1)[0], [art] = MD.LONG_NAME[k];
  if (type === 'pasos') { // pasos largos y cortos
    const n = rnd(3, 4), big = pick(['La profe', 'El papá', 'El abuelo', 'La tía'], 1)[0], kid = pick(['Ana', 'Tomás', 'Sofía', 'Benja', 'Poli'], 1)[0];
    const ask = Math.random() < .5;
    return { prompt: ask ? '¿Quién da más pasos?' : '¿Quién da menos pasos?', voice: `${big} y ${kid} miden la alfombra con pasos. ${big} da pasos largos y ${kid}, pasos cortos. ${ask ? '¿Quién da más pasos?' : '¿Quién da menos pasos?'}`, cls: 'txt',
      shape: `<div class="nshape mcomp">${mlab(MD.measure('cinta', n, 'paso', { u: 46, cc: 'lila' }), `${big}: pasos largos`)}${mlab(MD.measure('cinta', n * 2, 'paso', { u: 23, cc: 'lila' }), `${kid}: pasos cortos`)}</div>`,
      opts: [[big, !ask], [kid, ask], ['Los dos igual', false]].map(([t, ok]) => ({ html: t, ok, say: ask ? `¡Sí! Con pasos cortos se necesitan más pasos.` : '¡Sí! Con pasos largos se necesitan menos pasos.', hint: 'Si el paso es más corto, cabe más veces.' })) };
  }
  // bien: ¿quién midió bien?
  const n = rnd(4, 5), bads = pick(['gap', 'late', 'over'], 2), mk = b => MD.measure(k, n, 'clip', { u: 28, bad: b, cls: 'mgo' });
  return { prompt: '¿Quién midió bien?', voice: `Tres amigos midieron ${art} con clips. ¿Quién midió bien?`,
    opts: shuffle([{ html: mk(''), ok: true }, ...bads.map(b => ({ html: mk(b), ok: false, hint: b === 'gap' ? 'Ahí quedaron espacios entre los clips.' : b === 'late' ? 'Ahí no partió en la punta.' : 'Ahí los clips quedaron montados.' }))]).map(o => ({ ...o, say: '¡Sí! Desde la punta, uno al lado del otro, sin espacios y sin montarlos.' })) };
}
function cmMasQ(type) {
  if (type === 'rep') { // la regla que calza con los datos
    const k = pick(MD.LONG_K, 1)[0], [art] = MD.LONG_NAME[k], len = rnd(3, 6), cm = 8, mk = (from, l) => MD.ruler(cm, { obj: { k, from, len: l }, U: 22 }).replace('class="grp mg rul', 'class="grp mg rul mgo');
    return { prompt: `${cap(art)} mide ${len} cm. ¿Qué regla lo muestra?`, voice: `${cap(art)} mide ${len} centímetros. ¿Qué regla lo muestra bien?`,
      opts: shuffle([[0, len, true], [0, len + 1, false], [2, len, false]].map(([f, l, ok]) => ({ html: mk(f, l), ok, say: `¡Sí! Parte en 0 y llega al ${len}.`, hint: ok ? '' : f ? `Esa mide ${len} cm, pero no parte en 0: llega al ${f + len}.` : `Esa llega al ${l}: mide ${l} cm.` }))) };
  }
  if (type === 'salto') {
    const n = rnd(3, 7);
    return { prompt: '¿Cuántos metros avanzó?', voice: `La ranita salta un metro en cada salto. Da ${n} saltos. ¿Cuántos metros avanzó?`, shape: shp(MD.saltos(n), `1 salto = 1 metro`),
      opts: nOpts(n, [n + 1, n - 1, n * 2], `¡Sí! ${n} saltos de un metro son ${n} metros.`, 'Cuenta los saltos: cada uno es un metro.', 20).map(o => ({ ...o, html: `${o.html} m` })) };
  }
  // estima: ¿qué mide más (o menos) de 1 metro? Arriba, el metro junto a ti; en cada respuesta, el dibujo de la cosa (pendiente 48)
  const more = Math.random() < .5, big = MO.GRANDES.filter(k => !MO.LUGAR.includes(k)), sm = MO.CHICAS;
  const right = pick(more ? big : sm, 1)[0], wr = pick(more ? sm : big, 2), nm = k => cap(MO.NAME[k][0]);
  return { prompt: `¿Qué mide ${more ? 'más' : 'menos'} de 1 metro?`, cls: 'txt mpic solo',
    opts: shuffle([right, ...wr]).map(k => ({ html: `${MO.escala(k, 'mopt')}<span>${nm(k)}</span>`, ok: k === right, say: `¡Sí! ${nm(right)} mide ${more ? 'más' : 'menos'} de 1 metro.`, hint: 'Un metro es casi tan alto como tú. ¿Qué es más grande que eso?' })) };
}

Object.assign(NQ, {
  ca_falta: () => calMasQ('falta'), ca_inicio: () => calMasQ('inicio'), ca_verdad: () => calMasQ('verdad'), ca_efem: () => calMasQ('efem'),
  fe_ayer: () => fechaMasQ('ayer'), fe_hor: () => fechaMasQ('hor'), re_orden: relojMasQ, ti_sobra: sobraQ,
  ob_pasos: () => objetoMasQ('pasos'), ob_bien: () => objetoMasQ('bien'), cm_rep: () => cmMasQ('rep'), cm_salto: () => cmMasQ('salto'), cm_estima: () => cmMasQ('estima'),
});
Object.assign(N_TOPIC, { ca_falta: 'mcal', ca_inicio: 'mcal', ca_verdad: 'mcal', ca_efem: 'mcal', fe_ayer: 'mfecha', fe_hor: 'mfecha', re_orden: 'mreloj', ti_sobra: 'mtiempo',
  ob_pasos: 'mobjeto', ob_bien: 'mobjeto', cm_rep: 'mcm', cm_salto: 'mcm', cm_estima: 'mcm' });

Object.assign(NQ, {
  ca_wd: () => calQ('wd'), ca_nth: () => calQ('nth'), ca_mes: () => calQ('mes'), ca_dias: () => calQ('dias'),
  fe_simp: () => fechaQ('simp'), fe_des: () => fechaQ('des'), fe_sem: () => fechaQ('sem'), fe_mes: () => fechaQ('mes'),
  re_leer: () => relojQ('leer'), re_pic: () => relojQ('pic'), re_ampm: () => relojQ('ampm'), re_ampm2: () => relojQ('ampm2'), re_dato: () => relojQ('dato'),
  an_leer: () => agujasQ('leer'), an_pic: () => agujasQ('pic'), an_pon: () => agujasQ('pon'),
  ti_mas: () => tiempoQ('mas'), ti_dura: () => tiempoQ('dura'), ti_cuento: () => tiempoQ('cuento'), ti_atras: () => tiempoQ('atras'),
  cm_aprox: estimaQ, cm_razon: razonQ, cm_clar: () => cintaQ('larga'), cm_cmas: () => cintaQ('mas'), cm_cjun: () => cintaQ('juntas'),
  ob_cuenta: () => objetoQ('cuenta'), ob_comp: () => objetoQ('comp'), ob_unidad: () => objetoQ('unidad'),
  cm_regla: () => cmQ('regla'), cm_trampa: () => cmQ('trampa'), cm_um: () => cmQ('um'), cm_metro: () => cmQ('metro'),
});
Object.assign(N_TOPIC, { ca_wd: 'mcal', ca_nth: 'mcal', ca_mes: 'mcal', ca_dias: 'mcal', fe_simp: 'mfecha', fe_des: 'mfecha', fe_sem: 'mfecha', fe_mes: 'mfecha',
  re_leer: 'mreloj', re_pic: 'mreloj', re_ampm: 'mreloj', re_ampm2: 'mreloj', re_dato: 'mreloj', an_leer: 'mreloj', an_pic: 'mreloj', an_pon: 'mreloj', ti_mas: 'mtiempo', ti_atras: 'mtiempo', cm_aprox: 'mcm', cm_razon: 'mcm', cm_clar: 'mcm', cm_cmas: 'mcm', cm_cjun: 'mcm', ti_dura: 'mtiempo', ti_cuento: 'mtiempo',
  ob_cuenta: 'mobjeto', ob_comp: 'mobjeto', ob_unidad: 'mobjeto', cm_regla: 'mcm', cm_trampa: 'mcm', cm_um: 'mcm', cm_metro: 'mcm' });

/* respuestas largas: van en columna (clase vopt), para que quepan en el celular de pie */
const txtLen = h => String(h).replace(/<[^>]+>/g, '').trim().length;
for (const k of Object.keys(N_TOPIC).filter(k => /^(ca|fe|re|ti|ob|cm)_/.test(k))) {
  const g = NQ[k];
  NQ[k] = () => { const q = g(); if (!/mpic/.test(q.cls || '') && (q.opts.some(o => txtLen(o.html) > 11) || q.opts.reduce((t, o) => t + txtLen(o.html), 0) > 21)) q.cls = (q.cls || '') + ' vopt'; return q; };
}

/* ---------- islas del capítulo ---------- */
const MEDS = [
  { id: 'mcal', title: 'El calendario', short: 'Calendario', isle: 'el calendario', c: '#ff5c7a', d: '#d63a5a', l: '#ffd3dc', chips: ['7 días', '12 meses'],
    acts: [{ k: 'lesson', t: 'Aprende', sub: 'Días, semanas y meses' }, { k: 'g1', t: '¿Qué día es?', sub: 'Busca en el calendario' }, { k: 'g2', t: 'Los meses', sub: 'Antes, después y sus días' }] },
  { id: 'mfecha', title: 'Fechas y semanas', short: 'Fechas', isle: 'las fechas', c: '#ff9f1c', d: '#e07b00', l: '#ffe3bf', chips: ['14/05/26', '+7 días'],
    acts: [{ k: 'lesson', t: 'Aprende', sub: 'Escribir fechas' }, { k: 'g1', t: 'Fechas cortas', sub: 'Día, mes y año' }, { k: 'g2', t: 'Salta semanas', sub: 'Una semana después' }] },
  { id: 'mreloj', title: 'El reloj', short: 'Reloj', isle: 'el reloj', c: '#2ec4b6', d: '#1f9e92', l: '#c3f1ec', chips: ['7:00', '7:30'],
    acts: [{ k: 'lesson', t: 'Aprende', sub: 'Agujas y reloj digital' }, { k: 'g1', t: '¿Qué hora es?', sub: 'Lee y pon las agujas' }, { k: 'g2', t: 'Mañana y noche', sub: 'AM y PM' }] },
  { id: 'mtiempo', title: '¿Cuánto tiempo pasa?', short: '¿Cuánto pasa?', isle: 'el tiempo que pasa', c: '#4ea8ff', d: '#2a7fd6', l: '#cfe6ff', chips: ['Media hora', 'Duró 2 horas'],
    acts: [{ k: 'lesson', t: 'Aprende', sub: 'Antes, después y cuánto dura' }, { k: 'g1', t: 'Avanza el reloj', sub: 'Media hora y una hora' }, { k: 'g2', t: '¿Cuánto duró?', sub: 'Cuentos con horas' }] },
  { id: 'mobjeto', title: 'Medir con objetos', short: 'Con objetos', isle: 'medir con objetos', c: '#9b6bff', d: '#7447e0', l: '#e0d3ff', chips: ['5 clips', 'Más largo'],
    acts: [{ k: 'lesson', t: 'Aprende', sub: 'Cuántas veces cabe' }, { k: 'g1', t: 'Cuenta clips', sub: 'Mide con clips, gomas y cubos' }, { k: 'g2', t: '¿Cuál es más largo?', sub: 'Compara medidas' }] },
  { id: 'mcm', title: 'Centímetros y metros', short: 'cm y m', isle: 'los centímetros y metros', c: '#22c58b', d: '#14996a', l: '#c9f5e4', chips: ['1 m = 100 cm', 'Regla'],
    acts: [{ k: 'lesson', t: 'Aprende', sub: 'La regla y el metro' }, { k: 'g1', t: 'Usa la regla', sub: 'Mide en centímetros' }, { k: 'g2', t: '¿cm o m?', sub: 'Elige la unidad y estima' }, { k: 'g3', t: 'Problemas', sub: 'Dos cintas y quién tiene razón', extra: true }] },
].map(T => ({ ...T, kind: 'num', name: T.title, ch: 6 }));
/* íconos: tarjeta del juego, mapa, isla y stickers (white = blanco sobre el color de la burbuja del mapa) */
const MEICON = {
  mcal: w => `<rect x="12" y="18" width="76" height="70" rx="12" fill="${w ? 'rgba(255,255,255,.25)' : '#fff'}" stroke="${w ? '#fff' : '#d63a5a'}" stroke-width="5"/><path d="M12 30Q12 18 24 18H76Q88 18 88 30V38H12Z" fill="${w ? '#fff' : '#ff5c7a'}"/><rect x="30" y="8" width="8" height="18" rx="4" fill="${w ? '#fff' : '#4a4060'}"/><rect x="62" y="8" width="8" height="18" rx="4" fill="${w ? '#fff' : '#4a4060'}"/>`
    + Array.from({ length: 9 }, (_, i) => `<rect x="${22 + (i % 3) * 20}" y="${46 + Math.floor(i / 3) * 13}" width="14" height="9" rx="3" fill="${w ? '#fff' : i === 4 ? '#ffc233' : '#dfe3ff'}"/>`).join(''),
  mfecha: w => `<rect x="10" y="22" width="80" height="56" rx="14" fill="${w ? 'rgba(255,255,255,.25)' : '#fff'}" stroke="${w ? '#fff' : '#e07b00'}" stroke-width="5"/><text x="50" y="60" text-anchor="middle" font-family="Baloo 2,Arial" font-weight="800" font-size="24" fill="${w ? '#fff' : '#e07b00'}">14/05</text>`,
  mreloj: w => `<rect x="8" y="20" width="84" height="58" rx="18" fill="${w ? 'rgba(255,255,255,.25)' : '#2ec4b6'}" stroke="${w ? '#fff' : '#1f9e92'}" stroke-width="5"/><rect x="18" y="30" width="64" height="32" rx="9" fill="${w ? '#fff' : '#2a2238'}"/><text x="50" y="56" text-anchor="middle" font-family="Baloo 2,Arial" font-weight="800" font-size="25" fill="${w ? '#1f9e92' : '#8dffc4'}">7:30</text><rect x="26" y="78" width="12" height="8" rx="4" fill="${w ? '#fff' : '#1f9e92'}"/><rect x="62" y="78" width="12" height="8" rx="4" fill="${w ? '#fff' : '#1f9e92'}"/>`,
  mtiempo: w => `<path d="M28 12H72M28 88H72M32 12Q32 40 50 50Q32 60 32 88M68 12Q68 40 50 50Q68 60 68 88" fill="none" stroke="${w ? '#fff' : '#2a7fd6'}" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/><path d="M38 28Q50 36 62 28Q58 42 50 46Q42 42 38 28ZM36 84Q38 66 50 62Q62 66 64 84Z" fill="${w ? '#fff' : '#ffc233'}"/>`,
  mobjeto: w => `<rect x="10" y="26" width="80" height="16" rx="8" fill="${w ? '#fff' : '#9b6bff'}" stroke="${w ? '#fff' : '#7447e0'}" stroke-width="3"/>` + [0, 1, 2, 3].map(i => `<rect x="${12 + i * 20}" y="58" width="16" height="10" rx="5" fill="none" stroke="${w ? '#fff' : ['#ff8cbf', '#5fb0ff', '#ffd23c', '#5fd6b0'][i]}" stroke-width="4"/>`).join('') + `<path d="M10 48V74M90 48V74" stroke="${w ? '#fff' : '#ff4d64'}" stroke-width="3" stroke-dasharray="4 3"/>`,
  mcm: w => `<rect x="6" y="34" width="88" height="32" rx="8" fill="${w ? 'rgba(255,255,255,.25)' : '#ffd23c'}" stroke="${w ? '#fff' : '#a87200'}" stroke-width="4"/>` + Array.from({ length: 9 }, (_, i) => `<path d="M${14 + i * 9} 34v${i % 2 ? 7 : 13}" stroke="${w ? '#fff' : '#a87200'}" stroke-width="3"/>`).join('') + `<text x="50" y="62" text-anchor="middle" font-family="Baloo 2,Arial" font-weight="800" font-size="15" fill="${w ? '#fff' : '#a87200'}">cm</text>`,
};
MEDS.forEach(T => { FIG[T.id] = T; T.ico = { g3: `<svg viewBox="0 0 100 100"><path d="M6 20H94L84 34L94 48H6L16 34Z" fill="#ff8dbb" stroke="#c2185b" stroke-width="5" stroke-linejoin="round"/><path d="M6 58H60L50 72L60 86H6L16 72Z" fill="#6cb8ff" stroke="#1f5fc4" stroke-width="5" stroke-linejoin="round"/><text x="79" y="86" text-anchor="middle" font-family="Baloo 2,Arial" font-weight="800" font-size="40" fill="#6a45f0">?</text></svg>`, g1: `<svg viewBox="0 0 100 100">${MEICON[T.id](false)}</svg>` }; });
const _numIconMed = numIcon;
numIcon = (id, white) => MEICON[id] ? `<svg viewBox="0 0 100 100">${MEICON[id](white)}</svg>` : _numIconMed(id, white);
CH[6] = {
  nodes: ['intro6', ...MEDS.map(T => T.id), 'challengeMed'], intro: 'intro6', chal: 'challengeMed', figs: MEDS, label: '<span class="cn">6 · </span>Medición', nm: 'Medición',
  ico: '<svg viewBox="0 0 24 24"><rect x="1.5" y="1.5" width="21" height="21" rx="6" fill="#22c58b"/><rect x="4" y="9" width="16" height="7" rx="2" fill="#ffd23c"/><path d="M6 9v3M9 9v2M12 9v3M15 9v2M18 9v3" stroke="#a87200" stroke-width="1.2"/></svg>',
  introLabel: 'Medir', sticker: () => [gx('Medidora', 'Medidor'), 'Qué es medir'], chalTitle: 'Gran Desafío de Medición', champ: () => gx('una campeona', 'un campeón') + ' de la medición',
  hello: n => `¡${gx('Bienvenida', 'Bienvenido')} al capítulo de la medición, ${n}! Toca la isla verde.`,
  chalN: 10, fin: ['n:cm_cmas', 'n:cm_cjun'], types: ['n:ca_wd', 'n:ca_nth', 'n:fe_sem', 'n:fe_simp', 'n:re_leer', 'n:re_ampm', 'n:ti_mas', 'n:ti_dura', 'n:ti_cuento', 'n:ob_cuenta', 'n:ob_bien', 'n:cm_regla', 'n:cm_trampa', 'n:cm_um', 'n:cm_metro'],
};

/* ---------- juegos ---------- */
/* cada juego: 5 preguntas sacadas al azar de su bolsa (sin repetir tipo seguido), para que se sienta siempre nuevo */
const bag = (gens, n = 5) => { const out = []; let last = null; while (out.length < n) { const g = pick(gens, 1)[0]; if (g !== last || gens.length === 1) { out.push(g); last = g; } } return out; };
NUMGAME.mcal = {
  g1: F => quizGame(F, 'g1', bag([NQ.ca_wd, NQ.ca_nth, NQ.ca_efem, NQ.ca_verdad, NQ.ca_falta]), '¡Encontraste todos los días!'),
  g2: F => quizGame(F, 'g2', bag([NQ.ca_mes, NQ.ca_dias, NQ.ca_inicio, NQ.ca_falta]), '¡Ya conoces los meses!'),
};
NUMGAME.mfecha = {
  g1: F => quizGame(F, 'g1', bag([NQ.fe_simp, NQ.fe_des, NQ.fe_ayer]), '¡Leíste todas las fechas!'),
  g2: F => quizGame(F, 'g2', bag([NQ.fe_sem, NQ.fe_mes, NQ.fe_hor]), '¡Saltaste semanas y meses!'),
};
NUMGAME.mreloj = {
  g1: F => quizGame(F, 'g1', bag([NQ.an_leer, NQ.an_pic, NQ.an_pon, NQ.re_leer, NQ.re_pic]), '¡Leíste todos los relojes!'),
  g2: F => quizGame(F, 'g2', bag([NQ.re_ampm, NQ.re_ampm2, NQ.re_orden, NQ.re_dato]), '¡Ya sabes de la mañana a la noche!'),
};
NUMGAME.mtiempo = {
  g1: F => quizGame(F, 'g1', bag([NQ.ti_mas, NQ.ti_mas, NQ.ti_atras]), '¡Moviste todos los relojes!'),
  g2: F => quizGame(F, 'g2', bag([NQ.ti_dura, NQ.ti_cuento, NQ.ti_sobra]), '¡Calculaste todo el tiempo!'),
};
NUMGAME.mobjeto = {
  g1: F => quizGame(F, 'g1', bag([NQ.ob_cuenta, NQ.ob_bien, NQ.ob_unidad, NQ.ob_cuenta]), '¡Mediste todo!'),
  g2: F => quizGame(F, 'g2', bag([NQ.ob_comp, NQ.ob_pasos, NQ.ob_unidad]), gx('¡Comparaste como experta!', '¡Comparaste como experto!')),
};
NUMGAME.mcm = {
  g1: F => quizGame(F, 'g1', bag([NQ.cm_regla, NQ.cm_trampa, NQ.cm_rep, NQ.cm_regla]), '¡Mediste con la regla!'),
  g2: F => quizGame(F, 'g2', bag([NQ.cm_um, NQ.cm_metro, NQ.cm_salto, NQ.cm_estima, NQ.cm_aprox]), '¡Ya sabes cuándo usar cm y m!'),
  /* cierre (dueña, 24-12): un problema con las mismas dos cintas en tres pasos, y lo demás de la isla aplicado */
  g3: F => { const P = cintasNuevas(); quizGame(F, 'g3', [...[['larga', 'cm_clar'], ['mas', 'cm_cmas'], ['juntas', 'cm_cjun']].map(([t, k]) => Object.assign(() => cintaQ(t, P), { otra: NQ[k] })), NQ.cm_razon, NQ.cm_aprox], '¡Resolviste todos los problemas!'); },
};

/* ---------- Repaso y Mi avance: los temas del capítulo ---------- */
const MEGEN = {
  mcal: [NQ.ca_wd, NQ.ca_nth, NQ.ca_mes, NQ.ca_dias, NQ.ca_falta, NQ.ca_inicio, NQ.ca_verdad, NQ.ca_efem], mfecha: [NQ.fe_simp, NQ.fe_des, NQ.fe_sem, NQ.fe_mes, NQ.fe_ayer, NQ.fe_hor],
  mreloj: [NQ.an_leer, NQ.an_pic, NQ.an_pon, NQ.re_leer, NQ.re_pic, NQ.re_ampm, NQ.re_ampm2, NQ.re_dato, NQ.re_orden], mtiempo: [NQ.ti_mas, NQ.ti_atras, NQ.ti_dura, NQ.ti_cuento, NQ.ti_sobra],
  mobjeto: [NQ.ob_cuenta, NQ.ob_comp, NQ.ob_unidad, NQ.ob_pasos, NQ.ob_bien], mcm: [NQ.cm_regla, NQ.cm_trampa, NQ.cm_um, NQ.cm_metro, NQ.cm_rep, NQ.cm_salto, NQ.cm_estima, NQ.cm_aprox, NQ.cm_razon, NQ.cm_cmas, NQ.cm_cjun],
};
for (const T of MEDS) {
  const topic = { id: T.id, ch: 6, name: T.title, learned: () => !!prog(T.id).lesson, gen: () => pick(MEGEN[T.id], 1)[0]() };
  TOPICS.push(topic); TOP[T.id] = topic;
}

/* ---------- lección de inicio: ¿qué es medir? ---------- */
/* tocar cada unidad bajo el objeto para medirlo (se encienden y se cuentan) */
function stepTapUnits(b, ctx, k, n, unit, done) {
  const [, uN] = MD.UNAME[unit];
  b.innerHTML = `<div class="col">${MD.measure(k, n, unit, { show: false, tap: true, u: unit === 'cubo' ? 26 : 32 })}<div class="counter"><b class="cnt">0</b> ${uN}</div></div>`;
  let c = 0;
  $$('.mu', b).forEach(u => u.onclick = () => {
    if (+u.dataset.i !== c) { sfx.bad(); poli.oops('Empieza por la punta de la izquierda, uno al lado del otro.'); return; }
    u.classList.remove('off'); u.classList.add('lit'); c++;
    $('.cnt', b).textContent = c; sfx.tap(c); speak(String(c));
    if (c === n) setTimeout(() => { if (!b.isConnected) return; $('.counter', b).classList.add('full'); sfx.ok(); poli.cheer(done); ctx.unlock(); }, 450);
  });
}
function lessonIntroMed() {
  const k = pick(MD.LONG_K, 1)[0], [art] = MD.LONG_NAME[k], n = rnd(4, 6);
  runSteps([
    { say: `¡Hola, ${save.name}! Medir es saber cuánto. Cuánto mide algo de largo, o cuánto tiempo pasa.`,
      render: b => b.innerHTML = `<div class="duo mduo"><div class="panel">${MD.ruler(8, { obj: { k: 'lapiz', from: 0, len: 6 } })}<p>¿Cuánto mide?</p></div><div class="panel">${MD.clock(9, 30, { col: 'rosa' })}<p>¿Cuánto tiempo pasa?</p></div></div>` },
    { gate: true, say: `Midamos ${art} con clips. Toca cada clip, desde la punta de la izquierda.`,
      render: (b, c) => stepTapUnits(b, c, k, n, 'clip', `¡${cap(art)} mide ${n} clips! Medir es contar cuántas veces cabe algo.`) },
    { say: 'El tiempo también se mide. Con el calendario contamos los días, las semanas y los meses. Con el reloj, las horas.',
      render: b => { const d = new Date(); b.innerHTML = `<div class="duo mduo"><div class="panel">${MD.cal(d.getMonth(), d.getFullYear(), { mark: [d.getDate()] })}<p>Hoy</p></div><div class="panel">${MD.clock(8, 0, { ap: 'AM' })}<p>Las ocho en punto</p></div></div>`; } },
    askStepV('Ahora tú.', NQ.ob_comp),
    doneStep('intro6', '¡Muy bien!', 'Se abre la isla del calendario', `¡Genial, ${save.name}! Ya sabes qué es medir.`),
  ], () => go('map'), '#1b9f72');
}

/* ---------- pasos que se tocan (lecciones) ---------- */
/* tocar los días de la semana en orden */
function stepTapWeek(b, ctx) {
  const full = innerWidth > innerHeight;
  b.innerHTML = `<div class="col">${MD.week({ tap: true, full })}<div class="counter"><b class="cnt">0</b> días</div></div>`;
  let c = 0;
  const bind = () => $$('.wd', b).forEach(g => g.onclick = () => {
    const i = +g.dataset.w; if (i < c) return;
    if (i > c) { sfx.bad(); poli.oops(`Toca primero el ${DIA[c]}.`); return; }
    c++; $('.cnt', b).textContent = c; sfx.tap(c); speak(cap(DIA[i]));
    $('svg.week', b).outerHTML = MD.week({ tap: true, full, mark: Array.from({ length: c }, (_, k) => k) }); bind();
    if (c === 7) setTimeout(() => { if (!b.isConnected) return; $('.counter', b).classList.add('full'); sfx.ok(); poli.cheer('¡7 días! Lunes, martes, miércoles, jueves, viernes, sábado y domingo: eso es una semana.'); ctx.unlock(); }, 400);
  });
  bind();
}
/* tocar los 12 meses en orden: Poli dice cada uno y al final muestra en qué mes estamos (dueña, 30-11) */
function stepTapMonths(b, ctx, now) {
  b.innerHTML = `<div class="col">${monthsStrip(-1)}<div class="counter"><b class="cnt">0</b> meses</div></div>`;
  let c = 0;
  const bind = () => $$('svg.mstrip .ms', b).forEach(g => g.onclick = () => {
    const i = +g.dataset.m; if (i < c) { speak(cap(MES[i])); return; }
    if (i > c) { sfx.bad(); g.classList.remove('bad'); void g.getBoundingClientRect(); g.classList.add('bad'); poli.oops(`Toca primero ${MES[c]}, el mes ${c + 1}.`); return; }
    c++; $('.cnt', b).textContent = c; sfx.tap(c % 8); speak(cap(MES[i]));
    $('svg.mstrip', b).outerHTML = monthsStrip(-1, { done: c }); bind();
    /* pausa: primero se celebra que son 12 y, un momento después, aparece el marco del mes en que estamos (dueña, 30-11: era muy rápido) */
    if (c === 12) setTimeout(() => { if (!b.isConnected) return;
      $('.counter', b).classList.add('full'); sfx.ok(); poli.cheer('¡Muy bien! Un año tiene 12 meses.');
      setTimeout(() => { if (!b.isConnected) return;
        $('svg.mstrip', b).outerHTML = monthsStrip(now, { got: now, dim: true }); sfx.star(); // los demás en gris: el foco queda en el mes actual
        poli.say(`Y ahora estamos en ${MES[now]}, el mes ${now + 1}.`); ctx.unlock(); }, 1700); }, 900);
  });
  bind();
}
/* tocar un día en el calendario */
function stepTapCal(b, ctx, m, y, target, { mark = [], right, wrong } = {}) {
  b.innerHTML = `<div class="col">${MD.cal(m, y, { tap: true, mark })}</div>`;
  $$('.cd', b).forEach(g => g.onclick = () => {
    const d = +g.dataset.d;
    if (d !== target) { sfx.bad(); poli.oops(wrong(d)); return; }
    $('svg.cal', b).outerHTML = MD.cal(m, y, { mark, ring: [target] }); sfx.ok(); poli.cheer(right); ctx.unlock();
  });
}
/* reloj que avanza de media hora en media hora con un botón, hasta llegar a la hora pedida */
function stepClock(b, ctx, h, mi, n, { col = 'menta', top = 'boton', done }) {
  let k = 0, [hh, mm] = [h, mi];
  const draw = () => { b.innerHTML = `<div class="col">${MD.clock(hh, mm, { col, top })}<div class="clkrow"><span class="counter"><b class="cnt">${k ? durW(k * 30) : '0 minutos'}</b></span><button class="btn mbtn">+ media hora</button></div></div>`;
    $('.mbtn', b).onclick = () => { if (k >= n) return; k++; [hh, mm] = addMin(h, mi, k * 30); sfx.tap(k); draw(); speak(cap(horaW(hh, mm)));
      if (k === n) { $('.mbtn', b).disabled = true; setTimeout(() => { if (!b.isConnected) return; $('.counter', b).classList.add('full'); sfx.ok(); poli.cheer(done(hh, mm)); ctx.unlock(); }, 450); } };
    if (k >= n) $('.mbtn', b).disabled = true; };
  draw();
}
/* tocar el número de la regla donde termina el objeto */
function stepTapRuler(b, ctx, k, from, len, done) {
  b.innerHTML = `<div class="col">${MD.ruler(10, { obj: { k, from, len }, tap: true })}</div>`;
  $$('.rn', b).forEach(g => g.onclick = () => {
    const n = +g.dataset.n;
    if (n !== from + len) { sfx.bad(); poli.oops(n < from + len ? 'Sigue un poco más: mira dónde termina la punta.' : 'Te pasaste: mira dónde termina la punta.'); return; }
    sfx.ok(); g.classList.add('on'); poli.cheer(done); ctx.unlock();
  });
}
/* pregunta dentro de una lección: Poli dice la pregunta entera (con su contexto), no solo una frase fija */
const tagOk = (ok, html, p) => `<div class="panel"><span class="tagx" style="background:${ok ? 'var(--good)' : '#ff8a3d'}">${ok ? '✓ Bien' : '✗ Mal'}</span>${html}<p>${p}</p></div>`;

/* ---------- lecciones de las islas ---------- */
NUMLESSON.mcal = F => {
  const now = new Date(), m = now.getMonth(), y = now.getFullYear(), t = rnd(10, 20), w = MD.wd(t, m, y);
  runSteps([
    { gate: true, say: 'Una semana tiene 7 días. Tócalos en orden, desde el lunes.', render: (b, c) => stepTapWeek(b, c) },
    { gate: true, say: 'Un año tiene 12 meses. Tócalos en orden, desde enero, y escucha cómo se llaman.', render: (b, c) => stepTapMonths(b, c, m) },
    { say: 'Los meses tienen 30 o 31 días. Febrero es el más corto: tiene 28, y cada 4 años, 29.',
      render: b => b.innerHTML = `<div class="ttab mdays">${MES.map((nm, i) => `<span>${cap(nm)} <b>${MD.daysIn(i, y)}</b></span>`).join('')}</div>` },
    { gate: true, say: `En el calendario, cada columna es un día de la semana. Toca el ${t}.`,
      render: (b, c) => stepTapCal(b, c, m, y, t, { right: `¡Ahí está! Sube por su columna: el ${t} es ${DIA[w]}.`, wrong: d => `Ese es el ${d}. Busca el ${t}.` }) },
    askStepV('Ahora tú.', NQ.ca_wd),
    doneStep(F.id, '¡Lección completa!', 'Días, semanas y meses', `¡Muy bien, ${save.name}! Ya sabes leer el calendario.`),
  ], () => go('island', { id: F.id }), F.d);
};
NUMLESSON.mfecha = F => {
  const now = new Date(), m = now.getMonth(), y = now.getFullYear(), yy = String(y).slice(2), d = rnd(3, 12), n0 = rnd(2, 6);
  runSteps([
    { say: `Una fecha dice el {1|día}, el {2|mes} y el {3|año}. Por ejemplo: ${d} de ${MES[m]} de ${y}.`, render: b => b.innerHTML = `<div class="col"><div class="mbig partes">${[[d, 'día', 1], [MES[m], 'mes', 2], [y, 'año', 3]].map(([t, n, c]) => `<span class="nc${c}">${t}<small>${n}</small></span>`).join('<i>de</i>')}</div><span class="sub">Forma larga</span></div>` },
    /* «Mira aquí» (pendiente 9): se toca el día, el mes y el año de la fecha corta, y Poli lee cada parte */
    { gate: true, say: '',
      render: (b, c) => { b.innerHTML = `<div class="col"><span class="fecha fgr"><span class="fp" data-p="d">${pad2(d)}</span>/<span class="fp" data-p="m">${pad2(m + 1)}</span>/<span class="fp" data-p="y">${yy}</span></span><span class="sub fpal">${d} de ${MES[m]} de ${y}</span></div>`;
        miraAqui(b, [{ el: '[data-p="d"]', label: 'día', say: 'También se escribe corta, con números. Primero va el día: tócalo.', ok: `El día ${d}.` },
          { el: '[data-p="m"]', label: 'mes', say: 'Después va el mes: tócalo.', ok: `El mes ${m + 1}: ${MES[m]}.` },
          { el: '[data-p="y"]', label: 'año', say: 'Al final va el año: tócalo.', ok: `${yy} es el año ${y}.` }],
        { done: () => setTimeout(() => { if (!b.isConnected) return; $('.fpal', b).classList.add('on'); poli.cheer(`¡Eso es! Día, mes y año: ${d} de ${MES[m]} de ${y}.`); c.unlock(); }, 700) }); } },
    { gate: true, say: `Una semana son 7 días. En el calendario, una semana después queda justo abajo. Toca la fecha una semana después del ${n0}.`,
      render: (b, c) => stepTapCal(b, c, m, y, n0 + 7, { mark: [n0], right: `¡Sí! ${n0} más 7 es ${n0 + 7}: justo abajo.`, wrong: x => x === n0 ? `Ese es el ${n0}. Baja una fila.` : 'Busca justo abajo, en la misma columna.' }) },
    askStepV('Ahora tú.', NQ.fe_simp),
    askStepV('', NQ.fe_sem),
    doneStep(F.id, '¡Lección completa!', 'Fechas largas, cortas y semanas', `¡Excelente, ${save.name}! Ya sabes escribir fechas.`),
  ], () => go('island', { id: F.id }), F.d);
};
const relojL = (t, dib, abajo) => `<div class="col reloj"><h2>${t}</h2>${dib}${abajo}</div>`;
NUMLESSON.mreloj = F => runSteps([
  /* una idea por pantalla (dueña, 23-12): aguja corta, aguja larga, en punto, y media, y los dos relojes con la misma hora */
  { gate: true, say: '', render: (b, c) => { b.innerHTML = relojL('La aguja corta', MD.ana(3, 0, { sin: 'm' }), '<span class="etq nc2">Horario</span>');
    miraAqui(b, [{ el: '.agh', label: 'horario', say: 'Este es un reloj de agujas. La aguja corta dice la hora: tócala.', ok: 'Se llama {2|horario}. Aquí apunta al 3: son las 3.' }], { done: () => { $('.etq', b)?.classList.add('on'); c.unlock(); } }); } },
  { gate: true, say: '', render: (b, c) => { b.innerHTML = relojL('La aguja larga', MD.ana(3, 0, { sin: 'h' }), '<span class="etq nc1">Minutero</span>');
    miraAqui(b, [{ el: '.agm', label: 'minutero', say: 'La aguja larga dice los minutos: tócala.', ok: 'Se llama {1|minutero}.' }], { done: () => { $('.etq', b)?.classList.add('on'); c.unlock(); } }); } },
  { say: 'Si el {1|minutero} está en el 12, es en punto. Son las tres en punto.', render: b => b.innerHTML = relojL('En punto', MD.ana(3, 0, { marca: 12 }), '<div class="mbig">3:00</div>') },
  { say: 'Si el {1|minutero} está en el 6, pasó media hora. Son las tres y media. El {2|horario} ya va camino al 4.', render: b => b.innerHTML = relojL('Y media', MD.ana(3, 30, { pinta: true, marca: 6 }), '<div class="mbig">3:30</div>') },
  { say: 'Este otro es un reloj digital: dice la hora con números. Los dos marcan las nueve en punto.', render: b => b.innerHTML = relojL('Dos relojes, la misma hora', `<div class="dosr">${MD.ana(9, 0, { col: 'naranja' })}${MD.clock(9, 0, { col: 'azul', top: 'boton' })}</div>`, '<div class="mbig">Las nueve en punto</div>') },
  /* «Mira aquí»: en el digital, la hora va antes de los dos puntos y los minutos, después */
  { gate: true, say: '',
    render: (b, c) => { b.innerHTML = `<div class="col">${MD.clock(4, 30, { col: 'azul', top: 'gato' })}</div>`;
      miraAqui(b, [{ el: '.chh', dentro: '.scr', label: 'la hora', say: 'En el reloj digital, antes de los dos puntos va la hora: tócala.', ok: 'Son las cuatro…' },
        { el: '.cmm', dentro: '.scr', label: 'y media', say: 'Después van los minutos: tócalos.', ok: 'Treinta es y media: las cuatro y media.' }],
      { done: () => c.unlock() }); } },
  { gate: true, say: 'Toca el botón para que el reloj avance media hora. Llega hasta las nueve.', render: (b, c) => stepClock(b, c, 7, 0, 4, { col: 'lila', done: () => '¡Las nueve en punto! Cada media hora son 30 minutos.' }) },
  { say: 'AM es de la mañana, antes del mediodía. PM es de la tarde y de la noche, después del mediodía.',
    render: b => b.innerHTML = `<div class="duo mduo"><div class="panel">${MD.clock(8, 0, { ap: 'AM', col: 'amarillo', top: 'antena' })}<p>${MD.mom('sol')} 8:00 AM · desayuno</p></div><div class="panel">${MD.clock(8, 0, { ap: 'PM', col: 'lila', top: 'gato' })}<p>${MD.mom('luna')} 8:00 PM · pijama</p></div></div>` },
  { say: 'Un día completo tiene 24 horas. Una hora tiene 60 minutos, y media hora, 30 minutos.',
    render: b => b.innerHTML = `<div class="ttab t1"><span>1 día <i>=</i> <b>24 horas</b></span><span>1 hora <i>=</i> <b>60 minutos</b></span><span>media hora <i>=</i> <b>30 minutos</b></span></div>` },
  askStepV('Ahora tú.', NQ.an_leer),
  askStepV('', NQ.an_pon),
  askStepV('Y ahora esta.', NQ.re_ampm),
  doneStep(F.id, '¡Lección completa!', 'Con agujas y digital, AM y PM', `¡Muy bien, ${save.name}! Ya sabes leer los dos relojes.`),
], () => go('island', { id: F.id }), F.d);
NUMLESSON.mtiempo = F => runSteps([
  /* «Mira aquí» (pendiente 11): relojes en fila; en cada salto aparece la burbuja «+ media hora» al tocar el reloj que sigue */
  { gate: true, say: '',
    render: (b, c) => { b.innerHTML = `<div class="col"><div class="clk2 clk3"><div>${MD.clock(3, 0, { col: 'azul', top: 'boton', small: true })}</div><span class="mrot">➜</span><div>${MD.clock(3, 30, { col: 'menta', top: 'boton', small: true })}</div><span class="mrot">➜</span><div>${MD.clock(4, 0, { col: 'rosa', top: 'boton', small: true })}</div></div></div>`;
      const ck = $$('svg.clk .cbd', b);
      miraAqui(b, [{ el: ck[1], label: '+ media hora', say: 'Son las tres. Toca el reloj que sigue para ver cuánto avanzó.', ok: 'Media hora después: ¡las tres y media!' },
        { el: ck[2], label: '+ media hora', say: 'Ahora toca el último reloj.', ok: 'Y media hora después: ¡las cuatro!' }],
      { done: () => { poli.cheer('¡Dos saltos de media hora son una hora!'); c.unlock(); } }); } },
  { gate: true, say: 'El taller empieza a las dos y dura una hora y media. Avanza el reloj de media hora en media hora.',
    render: (b, c) => stepClock(b, c, 2, 0, 3, { col: 'naranja', done: () => '¡Termina a las tres y media! Media hora, una hora, una hora y media.' }) },
  /* sumando las horas: se toca cada hora y la burbuja va diciendo 1 hora, 2 horas */
  { gate: true, say: '',
    render: (b, c) => { b.innerHTML = `<div class="col"><div class="clk2 clk3"><div>${MD.clock(9, 0, { col: 'azul', top: 'oso', small: true })}<span class="mcap">Empieza</span></div><span class="mrot">➜</span><div>${MD.clock(10, 0, { col: 'menta', top: 'oso', small: true })}<span class="mcap">&nbsp;</span></div><span class="mrot">➜</span><div>${MD.clock(11, 0, { col: 'rosa', top: 'oso', small: true })}<span class="mcap">Termina</span></div></div></div>`;
      const ck = $$('svg.clk .cbd', b);
      miraAqui(b, [{ el: ck[1], label: '1 hora', say: 'Para saber cuánto duró algo, cuenta las horas. Empieza a las nueve: toca las diez.', ok: 'De las nueve a las diez pasó una hora.' },
        { el: ck[2], label: '2 horas', say: 'Ahora toca las once.', ok: 'De las diez a las once, otra hora: ¡dos horas!' }],
      { done: () => { poli.cheer('De las nueve a las once duró dos horas.'); c.unlock(); } }); } },
  askStepV('Ahora tú.', NQ.ti_mas),
  askStepV('', NQ.ti_dura),
  doneStep(F.id, '¡Lección completa!', 'Antes, después y cuánto dura', `¡Lo lograste, ${save.name}! Ya sabes cuánto tiempo pasa.`),
], () => go('island', { id: F.id }), F.d);
NUMLESSON.mobjeto = F => {
  const k = pick(MD.LONG_K, 1)[0], [art] = MD.LONG_NAME[k], n = rnd(3, 5), [k2, k3, k4] = pick(MD.LONG_K.filter(x => x !== k), 3);
  runSteps([
    { gate: true, say: `Midamos ${art} con gomas. Toca cada goma, desde la punta de la izquierda.`, render: (b, c) => stepTapUnits(b, c, k, n, 'goma', `¡${cap(art)} mide ${n} gomas!`) },
    { say: 'Para medir bien: desde la punta, una al lado de la otra, sin espacios y sin montarlas.',
      render: b => b.innerHTML = `<div class="duo mduo">${tagOk(true, MD.measure(k2, 4, 'clip', { u: 28 }), 'Sin espacios')}${tagOk(false, MD.measure(k2, 4, 'clip', { u: 28, bad: 'gap' }), 'Con espacios')}</div>` },
    { say: `Si mides con algo más chico, cabe más veces. ${cap(MD.LONG_NAME[k3][0])} mide 3 gomas, pero 6 cubos.`,
      render: b => b.innerHTML = `<div class="nshape mcomp">${mlab(MD.measure(k3, 3, 'goma', { u: 44, cc: 'rosa' }), '3 gomas')}${mlab(MD.measure(k3, 6, 'cubo', { u: 22, cc: 'rosa' }), '6 cubos')}${mconc('Más chico, más veces')}</div>` },
    { say: `Y al revés: con algo más grande, cabe menos veces. ${cap(MD.LONG_NAME[k4][0])} mide 6 cubos, pero solo 2 clips.`,
      render: b => b.innerHTML = `<div class="nshape mcomp">${mlab(MD.measure(k4, 6, 'cubo', { u: 16, cc: 'azul' }), '6 cubos')}${mlab(MD.measure(k4, 2, 'clip', { u: 48, cc: 'azul' }), '2 clips')}${mconc('Más grande, menos veces')}</div>` },
    { say: 'Con los pasos pasa lo mismo: los de un adulto son largos y los tuyos, cortos. Por eso tú das más pasos.',
      render: b => b.innerHTML = `<div class="nshape mcomp">${mlab(MD.measure('cinta', 3, 'paso', { u: 46, cc: 'lila' }), '3 pasos largos')}${mlab(MD.measure('cinta', 6, 'paso', { u: 23, cc: 'lila' }), '6 pasos cortos')}${mconc('3 pasos largos son menos que 6 pasos cortos')}</div>` },
    askStepV('Ahora tú.', NQ.ob_cuenta),
    askStepV('', NQ.ob_bien),
    askStepV('Ahora tú.', () => unidadQ(pick(MD.LONG_K, 1)[0], true)),
    doneStep(F.id, '¡Lección completa!', 'Cuántas veces cabe', `¡Excelente, ${save.name}! Ya sabes medir con objetos.`),
  ], () => go('island', { id: F.id }), F.d);
};
NUMLESSON.mcm = F => {
  const k = pick(MD.LONG_K, 1)[0], [art] = MD.LONG_NAME[k], len = rnd(4, 8);
  runSteps([
    /* «Mira aquí» (pendiente 12): se toca cada espacio de 1 centímetro y la burbuja va sumando, con la palabra completa */
    { gate: true, say: '',
      render: (b, c) => { b.innerHTML = `<div class="col">${MD.ruler(6, { seg: true, U: 34 })}<div class="mbig mcm">1 centímetro <small>(1 cm)</small></div></div>`;
        miraAqui(b, [{ el: '.rseg[data-s="0"]', label: '1 centímetro', say: 'Para que todos midamos igual, usamos el centímetro. Toca el espacio que va del 0 al 1.', ok: 'Del 0 al 1 hay 1 centímetro.' },
          { el: '.rseg[data-s="1"]', label: '2 centímetros', say: 'Ahora toca el espacio que sigue.', ok: 'Del 1 al 2, otro centímetro: ya van 2 centímetros.' },
          { el: '.rseg[data-s="2"]', label: '3 centímetros', say: 'Toca uno más.', ok: '¡3 centímetros! Cada espacio de un número al siguiente es 1 centímetro.' }],
        { soloUna: true, done: () => c.unlock() }); } },
    { gate: true, say: `${cap(art)} parte en el cero. Toca el número donde termina.`, render: (b, c) => stepTapRuler(b, c, k, 0, len, `¡Mide ${len} centímetros!`) },
    { say: '¡Cuidado! Si no parte en el cero, cuenta los centímetros desde donde empieza. De 2 a 7 hay 5 centímetros.',
      render: b => b.innerHTML = `<div class="col">${MD.ruler(10, { obj: { k: 'lapiz', from: 2, len: 5 } })}<span class="mcap">De 2 a 7: 5 centímetros</span></div>` },
    { say: 'Para cosas grandes usamos el metro. Un metro tiene 100 centímetros: en el medidor es la raya roja. ¡Tú mides más de un metro, más o menos un metro y 20 centímetros!',
      render: b => b.innerHTML = `<div class="duo mduo mmet"><div class="panel">${MO.medidor()}</div><div class="col"><div class="mbig mcm">1 metro <i>=</i> 100 centímetros</div><span class="sub">1 m = 100 cm</span></div></div>` },
    { say: 'Lo chico se mide en centímetros, con la regla: el cuaderno mide 28 centímetros. Lo grande se mide en metros, con la huincha: la puerta mide 2 metros.',
      render: b => b.innerHTML = `<div class="duo mduo mcmp"><div class="panel">${MO.escena('cuaderno', 'A', { medida: true })}<p>Centímetros, con la regla</p></div><div class="panel">${MO.huinchaPuerta()}<p>Metros, con la huincha</p></div></div>` },
    { say: 'Estimar es decir cuánto mide algo, más o menos, sin usar la regla. Una cama mide más o menos 2 metros.', render: b => b.innerHTML = `<div class="col"><h2>Estimar</h2>${MO.cota('cama', '2 metros')}</div>` },
    askStepV('Ahora tú.', NQ.cm_trampa),
    askStepV('', NQ.cm_um),
    doneStep(F.id, '¡Lección completa!', 'La regla y el metro', `¡Muy bien, ${save.name}! Ya sabes medir en centímetros y metros.`),
  ], () => go('island', { id: F.id }), F.d);
};
const mBig6 = (html, sub) => `<div class="col"><div class="mbig">${html}</div>${sub ? `<span class="sub">${sub}</span>` : ''}</div>`;

/* el botón del despertador se aprieta: baja, suenan las campanas y no cuenta como respuesta (dueña, 23-12: que tenga una forma que se
   apriete). Dentro de una tarjeta de respuesta no hace nada: ahí el toque elige */
document.addEventListener('click', e => { const b = e.target.closest?.('.btnal'); if (!b || b.closest('.opt')) return;
  const s = b.closest('svg'); s.classList.remove('riing'); void s.getBoundingClientRect(); s.classList.add('riing'); [0, 90, 180, 270].forEach((t, i) => setTimeout(() => sfx.tap(5 + i % 2 * 2), t)); });
