/* armado.js · ¿las partes de un dibujo están bien armadas? (dueño, 25-12: «revisar como se arman bien los cuerpos, naturalidad, que no se solapen las partes»)
   Mira cada pieza Gel con borde y busca, midiendo en una malla:
     se topan  dos piezas distintas se cruzan a medias (la puerta del bus sobre la rueda): ninguna está dentro de la otra
     pegada    una pieza del mismo material que el cuerpo asoma de él con su borde entero, como puesta encima (los retrovisores)
     apenas    una pieza toca al cuerpo por un puntito, o cuelga solo de una línea, y parece que se va a caer
   No decide si es bonito ni si se parece al objeto real: marca dónde mirar. Lo usa lamina-dibujos.js (revisar y mirar). Se ejecuta dentro de la página */
const armado = svg => {
  const N = 110, B = svg.getBoundingClientRect(), nomC = { blanco: 'blanca', oscuro: 'oscura', rojo: 'roja', amarillo: 'amarilla', cafe: 'café' };
  const P = [...svg.querySelectorAll('path,rect,circle,ellipse,polygon')].filter(e => /url\(#kg-(?!ojo|piso|mej)/.test(e.getAttribute('fill') || '') && !e.closest('defs,clipPath,mask,pattern') && +(e.getAttribute('opacity') || 1) > .6).map(e => ({ e, col: e.getAttribute('fill').match(/#kg-(\w+)/)[1], borde: (e.getAttribute('stroke') || 'none') !== 'none' && +(e.getAttribute('stroke-width') || 1) > 0, M: e.getScreenCTM().inverse(), m: new Uint8Array(N * N), n: 0, sx: 0, sy: 0 }));
  if (P.length > 90) return []; // grupos grandes: se revisan por pieza, no juntos
  const q = new DOMPoint(); for (const p of P) { const r = p.e.getBoundingClientRect(), x0 = Math.max(0, Math.floor((r.left - B.left) / B.width * N)), x1 = Math.min(N - 1, Math.ceil((r.right - B.left) / B.width * N)), y0 = Math.max(0, Math.floor((r.top - B.top) / B.height * N)), y1 = Math.min(N - 1, Math.ceil((r.bottom - B.top) / B.height * N)); for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { q.x = B.left + (x + .5) / N * B.width; q.y = B.top + (y + .5) / N * B.height; if (p.e.isPointInFill(q.matrixTransform(p.M))) { p.m[y * N + x] = 1; p.n++; p.sx += x; p.sy += y; } } }
  const V = P.filter(p => p.borde && p.n > N * N * .004); if (V.length < 2) return [];
  const C = V.reduce((a, b) => b.n > a.n ? b : a), ic = P.indexOf(C), out = [], ix = (a, b) => { let k = 0, sx = 0, sy = 0; for (let i = 0; i < N * N; i++) if (a.m[i] && b.m[i]) { k++; sx += i % N; sy += i / N | 0; } return [k, sx / k / N, sy / k / N]; };
  const don = (x, y) => (y < .36 ? 'arriba' : y > .64 ? 'abajo' : 'al medio') + (x < .36 ? ' a la izquierda' : x > .64 ? ' a la derecha' : ''), nom = p => `pieza ${nomC[p.col] || p.col}`;
  /* lo que sigue siendo parte de la misma pieza (la llanta dentro de la rueda) no cuenta */
  const T = V.filter(p => p !== C && p.n < C.n * .8);
  for (let i = 0; i < T.length; i++) for (let j = i + 1; j < T.length; j++) { const a = T[i], b = T[j]; if (a.col === b.col) continue; const [k, x, y] = ix(a, b), s = k / Math.min(a.n, b.n); if (s < .1 || s > .8 || k < N * N * .0016) continue;
    /* ¿se ve? la de abajo no puede estar tapada por el cuerpo */
    if (P.indexOf(a) < ic || P.indexOf(b) < ic) { if (P.indexOf(a) < ic && P.indexOf(b) < ic) continue; const h = P.indexOf(a) < ic ? a : b; let vis = 0; for (let z = 0; z < N * N; z++) if (h.m[z] && !C.m[z] && (h === a ? b : a).m[z]) vis++; if (vis < k * .3) continue; }
    out.push({ t: 'se topan', d: `${nom(a)} y ${nom(b)}, ${don(x, y)} (${Math.round(s * 100)} %)`, x, y, p: Math.min(s, 1 - s) }); }
  for (const p of T) { const at = P.indexOf(p) > ic, [k, x, y] = ix(p, C), s = k / p.n; if (at && p.col === C.col && s > .1 && s < .92) out.push({ t: 'pegada', d: `${nom(p)}, ${don(x, y)}: es del mismo material que el cuerpo y se le ve el borde entero encima`, x, y, p: .4 }); }
  /* cuánto de su contorno queda junto a otra pieza (a 2 celdas o menos): las caras vecinas de un cubo se apoyan de sobra */
  for (const p of T) if (p.n > N * N * .006) { let bo = 0, ju = 0; for (let y = 2; y < N - 2; y++) for (let x = 2; x < N - 2; x++) { const z = y * N + x; if (!p.m[z] || (p.m[z - 1] && p.m[z + 1] && p.m[z - N] && p.m[z + N])) continue; bo++; if (V.some(o => { if (o === p) return false; for (let a = -2; a < 3; a++) for (let b = -2; b < 3; b++) if (o.m[z + a * N + b]) return true; return false; })) ju++; } if (bo && ju / bo < .05) { const x = p.sx / p.n / N, y = p.sy / p.n / N; out.push({ t: 'apenas', d: `${nom(p)}, ${don(x, y)}: casi no se apoya en otra pieza`, x, y, p: .3 }); } }
  const u = new Set(); return out.sort((a, b) => b.p - a.p).filter(o => { const k = o.t + Math.round(o.x * 7) + Math.round(o.y * 7); return !u.has(k) && u.add(k); }).slice(0, 5); };
module.exports = armado;
