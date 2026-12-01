'use strict';
/* =========================================================
   Pieza «Mira aquí» (pendiente 8; dueña 30-11, B1 y B5): resalta una parte del dibujo con una burbuja, Poli la nombra
   y se avanza cuando el niño o la niña la TOCA (no solo con «Siguiente»). Sirve para toda la app.
   Uso: miraAqui(body, [{ el, label, say }, …], { done })
     el: el elemento a resaltar (o un selector dentro de body) · label: lo que dice la burbuja · say: lo que dice Poli.
   Lo tocado queda con el marco verde que se dibuja despacio (regla de lo encontrado) y su etiqueta.
   Estilos (MIRA_ESTILO): 'A' aro que late con globito (elegido) · 'B' foco: lo demás se oscurece · 'C' manito que apunta.
   ========================================================= */
let MIRA_ESTILO = 'A';
function miraAqui(body, parts, { done, estilo = MIRA_ESTILO, soloUna = false } = {}) {
  const lay = document.createElement('div');
  lay.className = `mira mira${estilo}`; body.classList.add('mira-on'); body.appendChild(lay);
  const items = parts.map(p => ({ ...p, el: typeof p.el === 'string' ? body.querySelector(p.el) : p.el }));
  let i = -1;
  const place = (box, bub, el) => {
    const B = body.getBoundingClientRect(), r = el.getBoundingClientRect(), pad = Math.max(4, Math.min(10, r.height * .12));
    const x = r.left - B.left - pad, y = r.top - B.top - pad, w = r.width + pad * 2, h = r.height + pad * 2;
    Object.assign(box.style, { left: x + 'px', top: y + 'px', width: w + 'px', height: h + 'px' });
    if (bub) { const up = y > 54; bub.classList.toggle('abajo', !up);
      const hw = (bub.offsetWidth || 0) / 2 + 4; // la burbuja entera dentro de la pantalla
      Object.assign(bub.style, { left: Math.max(hw, Math.min(B.width - hw, x + w / 2)) + 'px', top: (up ? y - 8 : y + h + 8) + 'px' }); }
  };
  const boxes = [];
  const redo = () => boxes.forEach(([box, bub, el]) => el.isConnected && place(box, bub, el));
  const ro = new ResizeObserver(() => { if (!body.isConnected) { ro.disconnect(); return; } redo(); });
  ro.observe(body); [...body.children].forEach(c => c !== lay && ro.observe(c)); // si el dibujo se mueve (aparece algo abajo), los marcos lo siguen
  const next = () => {
    i++;
    if (i >= items.length) { body.classList.remove('mira-on'); lay.classList.add('fin'); if (done) done(); return; }
    const it = items[i];
    if (!it.el) { next(); return; }
    const box = document.createElement('button'), bub = document.createElement('div');
    box.className = 'mbox'; box.setAttribute('aria-label', String(it.label).replace(/<[^>]+>/g, ''));
    box.innerHTML = `<svg viewBox="0 0 100 100" preserveAspectRatio="none"><rect class="mfr" pathLength="100" x="2" y="2" width="96" height="96" rx="14" vector-effect="non-scaling-stroke"/></svg>`
      + (estilo === 'C' ? `<svg class="mano" viewBox="0 0 40 44"><path d="M14 42C9 36 3 30 2 25C1 21 5 19 8 22L12 26V6C12 2 18 2 18 6V18C18 15 24 15 24 18V20C24 17 30 17 30 20V22C30 19 36 19 36 23V32C36 38 32 42 28 42Z" fill="#ffd4bc" stroke="#b86e50" stroke-width="1.6" stroke-linejoin="round"/><path d="M14 8Q15 5 16 8" stroke="#fff" stroke-width="1.4" fill="none" stroke-linecap="round"/></svg>` : '');
    bub.className = 'mbub'; bub.innerHTML = it.label;
    if (soloUna) boxes.forEach(([, bb]) => bb.classList.add('ida')); // partes muy juntas (la regla): queda solo la burbuja nueva
    lay.append(box, bub); boxes.push([box, bub, it.el]); place(box, bub, it.el); requestAnimationFrame(() => place(box, bub, it.el));
    it.el.classList.add('mira-el');
    if (it.say) poli.say(it.say);
    const tap = e => { if (e) e.stopPropagation(); if (box.classList.contains('got')) return;
      box.classList.add('got'); bub.classList.add('got'); it.el.classList.remove('mira-el'); it.el.classList.add('mira-ok');
      sfx.ok(); if (it.ok) poli.cheer(it.ok);
      it.el.removeEventListener('click', tap); setTimeout(() => { if (body.isConnected) next(); }, it.ok ? 900 : 550); };
    box.onclick = tap; it.el.addEventListener('click', tap);
  };
  next();
}
