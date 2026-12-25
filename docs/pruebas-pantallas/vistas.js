/* Generador de vistas (dueña, 25-12: ruedas que parecían derrapar, parachoques y espejos «como una pieza encima», parabrisas sin simetría).
   El vehículo se describe una vez como cuerpo 3D redondeado; cada pieza se apoya en esa superficie y se proyecta con la misma cámara, así todo calza en
   cualquier vista. Devuelve un dibujo Gel en 120 × 100. Uso: node vistas.js → capturas/vistas.json (textos svg, sin DEFS; el color va como «@»)
   node vistas.js app → además lo deja escrito al final de js/objetos.js (VISTAS); lo usa MG.veh */
const fs = require('fs'), path = require('path');
const sg = Math.sign, ab = Math.abs, f1 = v => (Math.round(v * 10) / 10).toString();
/* cuerpo: centro, radios y «cuadratura» (e1 vertical, e2 horizontal). frente(x,y) → z · costado(z,y) → x */
const cuerpo = (c, r, e1, e2) => { const h = y => Math.pow(Math.max(0, 1 - Math.pow(ab((y - c[1]) / r[1]), 2 / e1)), e1 / 2);
  return { c, r, frente: (x, y, k = 0) => { const q = h(y), a = Math.min(.999, ab((x - c[0]) / (r[0] * q || 1e-6))); return [x, y, c[2] + (r[2] * q) * Math.pow(1 - Math.pow(a, 2 / e2), e2 / 2) + k]; }, lado: (z, y, k = 0) => { const q = h(y), a = Math.min(.999, ab((z - c[2]) / (r[2] * q || 1e-6))); return [c[0] + r[0] * q * Math.pow(1 - Math.pow(a, 2 / e2), e2 / 2) + k, y, z]; },
    /* punto de la vuelta completa a una altura: t = 0 frente, 1 costado visible (se sigue la curva de la esquina) */
    vuelta: (t, y, k = 0) => { const q = h(y), a = t * Math.PI / 2, s = Math.sin(a), o = Math.cos(a), p = (v, e) => sg(v) * Math.pow(ab(v), e); return [c[0] + (r[0] * q + k) * p(s, e2), y, c[2] + (r[2] * q + k) * p(o, e2)]; },
    /* igual, pero sin achicarse arriba ni abajo: para parachoques y zócalos */
    aro: (t, y, k = 0) => { const a = t * Math.PI / 2, p = (v, e) => sg(v) * Math.pow(ab(v), e); return [c[0] + (r[0] + k) * p(Math.sin(a), e2), y, c[2] + (r[2] + k) * p(Math.cos(a), e2)]; },
    nube: () => { const L = []; for (let i = 0; i <= 40; i++) for (let j = 0; j < 72; j++) { const la = -Math.PI / 2 + i * Math.PI / 40, lo = j * Math.PI / 36, p = (v, e) => sg(v) * Math.pow(ab(v), e), m = p(Math.cos(la), e1); L.push([c[0] + r[0] * m * p(Math.sin(lo), e2), c[1] + r[1] * p(Math.sin(la), e1), c[2] + r[2] * m * p(Math.cos(lo), e2)]); } return L; } }; };
/* cámara: giro (el frente mira hacia la izquierda), un poco desde arriba, con perspectiva suave */
const camara = (giro, alza, esc, cx, cy) => { const cg = Math.cos(giro), s = Math.sin(giro), ca = Math.cos(alza), sa = Math.sin(alza), D = 11; return ([x, y, z]) => { const X = x * cg - z * s, Z = x * s + z * cg, Y = y * ca - Z * sa, W = y * sa + Z * ca, k = D / (D - W); return [cx + X * k * esc, cy - Y * k * esc]; }; };
const casco = P => { P = [...P].sort((a, b) => a[0] - b[0] || a[1] - b[1]); const g = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]), m = L => { const H = []; for (const p of L) { while (H.length > 1 && g(H[H.length - 2], H[H.length - 1], p) <= 0) H.pop(); H.push(p); } H.pop(); return H; }; return [...m(P), ...m([...P].reverse())]; };
/* menos puntos sin perder la forma */
let TOL = 1;
const simple = (P, t0 = .06) => { const t = t0 * TOL, d = (p, a, b) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (l < 1e-6) return Math.hypot(p[0] - a[0], p[1] - a[1]); return ab((b[0] - a[0]) * (a[1] - p[1]) - (a[0] - p[0]) * (b[1] - a[1])) / l; }, f = L => { if (L.length < 3) return L; let m = 0, k = 0; for (let i = 1; i < L.length - 1; i++) { const v = d(L[i], L[0], L[L.length - 1]); if (v > m) { m = v; k = i; } } return m > t ? [...f(L.slice(0, k + 1)).slice(0, -1), ...f(L.slice(k))] : [L[0], L[L.length - 1]]; }; return f(P); };
const via = (P, c = true, t) => { const Q = simple(c ? [...P, P[0]] : P, t); if (c) Q.pop(); return 'M' + Q.map(p => f1(p[0]) + ' ' + f1(p[1])).join('L') + (c ? 'Z' : ''); };
/* formas planas en unidades del vehículo */
const redondo = (x, y, w, h, r, n = 7) => { const L = []; for (const [cx, cy, a] of [[x + w - r, y + r, -90], [x + w - r, y + h - r, 0], [x + r, y + h - r, 90], [x + r, y + r, 180]]) for (let i = 0; i <= n; i++) { const t = (a + 90 * i / n) * Math.PI / 180; L.push([cx + r * Math.cos(t), cy + r * Math.sin(t)]); } const o = []; L.forEach((p, i) => { const q = L[(i + 1) % L.length]; o.push(p); const n = Math.floor(Math.hypot(q[0] - p[0], q[1] - p[1]) / .12); for (let k = 1; k < n; k++) o.push([p[0] + (q[0] - p[0]) * k / n, p[1] + (q[1] - p[1]) * k / n]); }); return o; };
const oval = (x, y, a, b, n = 40) => Array.from({ length: n }, (_, i) => [x + a * Math.cos(i * 2 * Math.PI / n), y + b * Math.sin(i * 2 * Math.PI / n)]);
const B = { rojo: '#9c1532', amarillo: '#a87200', oscuro: '#1a1426', blanco: '#8f97b8', agua: '#2a7fb8', naranja: '#a84f05', vainilla: '#a87200' };
function vehiculo(tipo, P) { const bus = tipo === 'bus', col = '@', bo = '@b', o = [], g = (d, c, w = 2) => o.push(`<path d="${d}" fill="url(#kg-${c})" stroke="${c === col ? bo : B[c]}" stroke-width="${w}" stroke-linejoin="round"/>`), f = (d, c, op = 1) => o.push(`<path d="${d}" fill="${c}"${op < 1 ? ` opacity="${op}"` : ''}/>`), l = (d, c, w, op = 1) => o.push(`<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"${op < 1 ? ` opacity="${op}"` : ''}/>`);
  const inf = bus ? cuerpo([0, 1.36, 0], [1, 1.06, 1.62], .3, .36) : cuerpo([0, .88, 0], [1.02, .52, 1.62], .5, .5), cab = bus ? inf : cuerpo([0, 1.42, -.22], [.86, .78, 1.02], .62, .56), R = bus ? .38 : .4, ej = bus ? [1.02, -.98] : [.98, -.98], xr = bus ? .93 : .95;
  const F = (S, L, k) => L.map(([x, y]) => P(S.frente(x, y, k))), piel = (S, z, y, k = 0) => { const m = S.lado(z, Math.max(y, S.c[1] - S.r[1] * .62), k); return [m[0], y, m[2]]; }, C = (S, L, k) => L.map(([z, y]) => P(piel(S, z, y, k))) /* abajo la carrocería se recoge: las piezas del costado bajan derechas */, id = (bus ? 'vb' : 'va');
  /* sombra pegada al piso */
  f(via(oval(0, 0, 1.12, bus ? 1.75 : 1.78).map(([x, z]) => P([x, 0, z]))), '#2b2d6e', .2);
  const disco = (x, z, r) => oval(0, 0, r, r, 44).map(([a, b]) => P([x, R + b, z + a]));
  /* rueda del otro lado: solo asoma la goma por debajo del frente */
  g(via(casco([...disco(-xr + .06, ej[0], R), ...disco(-xr + .34, ej[0], R)])), 'oscuro', 1.8);
  const silueta = S => via(casco(S.nube().map(P)), true, .04), dI = silueta(inf);
  /* ruedas de este lado: la goma va detrás de la carrocería; la cara de afuera, al ras del costado */
  for (const z of ej.slice().reverse()) g(via(casco([...disco(xr - .24, z, R), ...disco(xr + .04, z, R)])), 'oscuro', 1.7);
  /* piso oscuro bajo la carrocería: une las ruedas con el cuerpo */
  f(via(casco([[-.85, 1.4], [.85, 1.4], [.9, -1.4], [-.8, -1.4]].flatMap(([x, z]) => [P([x, .34, z]), P([x, .6, z])]))), '#1a1426');
  const costado = (S, t) => { const L = []; for (let y = S.c[1] - S.r[1] * .995; y <= S.c[1] + S.r[1] * .995; y += .05) L.push(P(S.vuelta(t, y))); return L; };
  const tono = (S, d, n) => { const z = [P([S.r[0] * 1.6, S.c[1] + S.r[1] * 1.6, -S.r[2] * 1.4]), P([S.r[0] * 1.6, S.c[1] - S.r[1] * 1.6, -S.r[2] * 1.4])]; o.push(`<clipPath id="${id}${n}"><path d="${d}"/></clipPath>`); return [.24, .3, .36, .42, .48, .54].map(t => `<path d="${via([...costado(S, t), ...z])}" fill="${bo}" opacity=".045"/>`).join(''); };
  /* hasta dónde se ve por el otro lado: la vuelta parte en el borde visible */
  const borde = (S, y) => { let m = 1e9, k = 0; for (let t = -1; t <= 0; t += .01) { const x = P(S.aro(t, y))[0]; if (x < m) { m = x; k = t; } } return k; };
  const cinta = (S, y0, y1, a, b, k, m = 'aro', punta = 0) => { const u = [], v = []; if (a < 0) a = Math.max(a, borde(S, y0)); for (let i = 0; i <= 44; i++) { const t = a + (b - a) * i / 44, w = punta && t > b - .13 ? 1 - Math.sqrt(1 - Math.pow((t - b + .13) / .13, 2)) : 0, c = (y1 - y0) * .46 * w; u.push(P(S[m](t, y1 - c, k))); v.unshift(P(S[m](t, y0 + c, k))); } return via([...u, ...v], true, .04); }, linea = (S, y, a, b, k = 0) => { if (a < 0) a = Math.max(a, borde(S, y) + .06); return via(Array.from({ length: 41 }, (_, i) => P(S.aro(a + (b - a) * i / 40, y, k))), false, .04); };
  const ojos = (S, y, sep, a) => { for (const q of [-1, 1]) { f(via(F(S, oval(q * sep, y, a, a * 1.3))), 'url(#kg-ojo)'); f(via(F(S, oval(q * sep + a * .3, y + a * .5, a * .42, a * .42, 18))), '#fff'); f(via(F(S, oval(q * sep - a * .32, y - a * .6, a * .2, a * .2, 14))), '#fff'); } };
  const boca = (S, y, w) => { const L = []; for (let i = 0; i <= 16; i++) { const t = -1 + i / 8; L.push([w * t, y - w * .2 * (1 - t * t)]); } for (let i = 1; i < 16; i++) { const t = 1 - i / 8; L.push([w * t, y - w * .95 * Math.pow(1 - t * t, .6)]); } const d = via(F(S, L), true, .05); f(d, '#7a2a44'); f(via(F(S, oval(0, y - w * .78, w * .46, w * .16, 20))), '#ff8fab'); l(d, '#5a1f34', 1.5); };
  const mej = (S, x, y, a = .13) => { for (const q of [-1, 1]) f(via(F(S, oval(q * x, y, a, a * .62, 22))), '#ff5c8a', .5); }, foco = (S, x, y, r) => { for (const q of [-1, 1]) { g(via(F(S, oval(q * x, y, r, r))), 'blanco', 1.5); g(via(F(S, oval(q * x, y, r * .72, r * .72))), 'vainilla', 1); f(via(F(S, oval(q * x - r * .22, y + r * .28, r * .2, r * .2, 14))), '#fff'); } };
  if (!bus) { const dC = silueta(cab); g(dC, col, 2.2); const t = tono(cab, dC, 'c'); o.push(`<g clip-path="url(#${id}c)">${t}</g>`); l(dC, bo, 2.2);
    const pb = redondo(-.64, 1.47, 1.28, .52, .17).map(([x, y]) => [x * (1 - (y - 1.47) * .16), y]); g(via(F(cab, pb)), 'blanco', 1.7); f(via(F(cab, redondo(-.6, 1.51, .34, .44, .1).map(([x, y]) => [x + (y - 1.51) * .22, y]))), '#9fdcff', .4); ojos(cab, 1.74, .27, .158);
    for (const [a, w] of [[-.02, .5], [-.72, .56]]) { g(via(C(cab, redondo(a, 1.47, w, .47, .13))), 'agua', 1.6); l(via(C(cab, [[a + w * .72, 1.62], [a + w * .52, 1.82]]), false), '#fff', 1.7, .9); } }
  g(dI, col, 2.2); { const t = tono(inf, dI, 'i'); o.push(`<g clip-path="url(#${id}i)">${t}`);
    /* franja: es parte de la pintura, da la vuelta completa por la esquina */
    if (bus) f(cinta(inf, .2, .92, -1.3, 1.5, 0), '#ff8a2e'); f(cinta(inf, .1, bus ? .5 : .56, -1.3, 1.5, 0), bo, .28); o.push('</g>'); }
  /* pasos de rueda metidos en el costado y ruedas a medio esconder: mismas elipses para las dos (paralelas al costado) */
  l(dI, bo, 2.2);
  for (const z of ej.slice().reverse()) { const X = xr + .05; o.push(`<g clip-path="url(#${id}i)"><path d="${via(oval(0, 0, R * 1.22, R * 1.22, 48).map(([p, q]) => P([X, R + q, z + p])))}" fill="#1a1426" stroke="${bo}" stroke-width="2.6"/></g>`); g(via(disco(X, z, R)), 'oscuro', 1.5); g(via(disco(X, z, R * .58)), 'blanco', 1.3); f(via(disco(X, z, R * .2)), B.blanco); l(via(oval(0, 0, R * .8, R * .8, 60).slice(20, 29).map(([p, q]) => P([X, R + q, z + p])), false), '#fff', 1.4, .5); }
  const y0 = bus ? .4 : .42, y1 = bus ? .64 : .64, ho = bus ? .4 : .42;
  /* parachoques: la misma curva de la carrocería, un poco más afuera; termina redondeado justo antes del paso de rueda */
  g(cinta(inf, y0, y1, -.95, ho + .03, .03, 'aro', 1), 'blanco', 1.8); l(linea(inf, y1 - .07, -.8, ho - .06, .035), '#fff', 1.6, .9);
  if (bus) { /* parabrisas simétrico y centrado, con marco del color del bus alrededor */
    g(via(F(inf, redondo(-.72, 1.42, 1.44, .66, .2))), 'blanco', 1.8); f(via(F(inf, redondo(-.67, 1.47, .36, .56, .12).map(([x, y]) => [x + (y - 1.47) * .24, y]))), '#9fdcff', .4); ojos(inf, 1.73, .33, .175); g(via(F(inf, redondo(-.42, 2.14, .84, .14, .07))), 'blanco', 1.2); [['#ff4d64', -.2], ['#ffc233', 0], ['#45a826', .2]].forEach(([c, x]) => f(via(F(inf, oval(x, 2.21, .04, .04, 12))), c));
    foco(inf, .64, .92, .13); boca(inf, 1.22, .23); mej(inf, .5, 1.2);
    for (const [a, w] of [[-1.42, .5], [-.8, .5], [-.18, .5]]) { g(via(C(inf, redondo(a, 1.42, w, .62, .12))), 'agua', 1.6); l(via(C(inf, [[a + w * .74, 1.66], [a + w * .5, 1.9]]), false), '#fff', 1.7, .9); }
    /* puerta de dos hojas con vidrios, manilla y peldaño */
    g(via(C(inf, redondo(.46, .62, .74, 1.44, .1))), 'naranja', 1.6); for (const a of [.52, .86]) { g(via(C(inf, redondo(a, 1.22, .28, .74, .08))), 'agua', 1.1); f(via(C(inf, redondo(a, .74, .28, .36, .06))), '#a84f05', .22); } l(via(C(inf, [[.83, .66], [.83, 2.02]]), false), B.naranja, 1.2);
    /* espejos: nacen de la esquina con su brazo y cuelgan por fuera, sin tocar el parabrisas */
    for (const q of [-1, 1]) { const e = q > 0 ? inf.vuelta(.36, 2.02) : inf.vuelta(-.36, 2.02), t = [e[0] + q * .24, 2.0, e[2] + .14]; l(via([P(e), P([t[0], 2.04, t[2]])], false), bo, 2.6); g(via(casco(cuerpo([t[0], 1.78, t[2]], [.085, .22, .06], .5, .5).nube().map(P))), 'naranja', 1.5); }
    l(linea(inf, 2.3, -.5, .3), '#fff', 2.2, .6); }
  else { foco(inf, .62, .96, .17); boca(inf, 1.02, .2); mej(inf, .37, .92, .1); l(via(Array.from({ length: 21 }, (_, i) => { const x = -.72 + i * .072; return P(inf.frente(x, 1.24 - .03 * Math.pow(x / .72, 2))); }), false), '#fff', 2, .55);
    /* puerta y manilla en el costado; espejos en la base del parabrisas */
    l(via(C(inf, [[.5, 1.3], [.52, 1], [.5, .72]]), false), bo, 1.4, .6); l(via(C(inf, [[-.62, 1.28], [-.6, 1.05], [-.5, .84]]), false), bo, 1.4, .6); l(via(C(inf, [[-.42, 1.14], [-.22, 1.14]]), false), bo, 1.7, .7);
    for (const q of [-1, 1]) g(via(casco(cuerpo([q * .98, 1.5, .5], [.13, .1, .08], .7, .7).nube().map(P))), col, 1.4); }
  return o.join(''); }
const chico = (t, c) => { TOL = 2.6; const v = vehiculo(t, c); TOL = 1; return v; }; // para grupos: menos puntos
const vistas = { autoChico: chico('auto', camara(.6, .17, 31.5, 61, 88)), bus: vehiculo('bus', camara(.6, .15, 28.5, 64, 91)), auto: vehiculo('auto', camara(.6, .17, 31.5, 61, 88)) };
if (require.main === module) { fs.mkdirSync(path.join(__dirname, 'capturas'), { recursive: true }); fs.writeFileSync(path.join(__dirname, 'capturas/vistas.json'), JSON.stringify(vistas)); if (process.argv[2] === 'app') { const A = path.join(__dirname, '../../js/objetos.js'), t = fs.readFileSync(A, 'utf8'), m = '/* VISTAS: lo escribe docs/pruebas-pantallas/vistas.js app; no se edita a mano */'; fs.writeFileSync(A, t.split(m)[0].trimEnd() + '\n' + m + '\nwindow.VISTAS = ' + JSON.stringify(vistas) + ';\n'); } console.log(Object.entries(vistas).map(([k, s]) => `${k}: ${(s.length / 1024).toFixed(1)} KB`).join(' · ')); }
module.exports = { cuerpo, camara, casco, vehiculo, vistas };
