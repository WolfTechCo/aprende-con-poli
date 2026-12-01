'use strict';
/* =========================================================
   Pieza «Mira aquí» (pendiente 8; dueña 30-11, B1 y B5): resalta una parte del dibujo con una burbuja, Poli la nombra
   y se avanza cuando el niño o la niña la TOCA (no solo con «Siguiente»). Sirve para toda la app.
   Uso: miraAqui(body, [{ el, label, say, ok }, …], { done })
     el: el elemento a resaltar (o un selector dentro de body) · label: lo que dice la burbuja · say: lo que Poli dice ANTES
     (qué tocar; el marco aparece cuando termina) · ok: lo que dice DESPUÉS de tocar (lo que sigue espera a que termine).
   Lo tocado queda con el marco verde que se dibuja despacio (regla de lo encontrado) y su etiqueta.
   Estilos (MIRA_ESTILO): 'A' aro que late con globito (elegido) · 'B' foco: lo demás se oscurece · 'C' manito que apunta.
   ========================================================= */
let MIRA_ESTILO = 'A';
/* espera a que Poli termine de hablar (con voz: hasta que calla; sin voz: el tiempo de leer). A diferencia de afterSay, tocar
   la pantalla NO la adelanta: así un toque apurado no marca nada antes de tiempo */
function esperaPoli(fn) {
  const t0 = Date.now(), leer = Math.min(5000, 900 + lastSay.length * 35);
  const conVoz = () => save.voice && 'speechSynthesis' in window && speechSynthesis.getVoices().length > 0;
  let calla = 0;
  const tick = () => { const t = Date.now() - t0;
    if (conVoz() && (speechSynthesis.speaking || speechSynthesis.pending)) calla = 0; else calla ||= Date.now();
    const listo = conVoz() && t > 500 ? calla && Date.now() - calla > 250 && t > 700 : t > leer;
    if (listo || t > 15000) fn(); else setTimeout(tick, 100); };
  setTimeout(tick, 200);
}
function miraAqui(body, parts, { done, estilo = MIRA_ESTILO, soloUna = false } = {}) {
  const lay = document.createElement('div');
  lay.className = `mira mira${estilo}`; body.classList.add('mira-on'); body.appendChild(lay);
  const items = parts.map(p => { const el = typeof p.el === 'string' ? body.querySelector(p.el) : p.el;
    /* dentro: el marco no se sale de esa caja (por ejemplo, la pantalla negra del reloj) */
    return { ...p, el, lim: el && p.dentro ? (typeof p.dentro === 'string' ? el.closest('svg')?.querySelector(p.dentro) : p.dentro) : null }; });
  let i = -1;
  const place = (box, bub, el, lim) => {
    const B = body.getBoundingClientRect(), r = el.getBoundingClientRect(), pad = Math.max(4, Math.min(10, r.height * .12));
    let x = r.left - B.left - pad, y = r.top - B.top - pad, w = r.width + pad * 2, h = r.height + pad * 2;
    if (lim) { const L = lim.getBoundingClientRect(), x0 = Math.max(x, L.left - B.left + 3), y0 = Math.max(y, L.top - B.top + 3);
      w = Math.min(x + w, L.right - B.left - 3) - x0; h = Math.min(y + h, L.bottom - B.top - 3) - y0; x = x0; y = y0; }
    Object.assign(box.style, { left: x + 'px', top: y + 'px', width: w + 'px', height: h + 'px' });
    if (bub) { const up = y > 54; bub.classList.toggle('abajo', !up);
      const hw = (bub.offsetWidth || 0) / 2 + 4; // la burbuja entera dentro de la pantalla
      Object.assign(bub.style, { left: Math.max(hw, Math.min(B.width - hw, x + w / 2)) + 'px', top: (up ? y - 8 : y + h + 8) + 'px' }); }
  };
  const boxes = [];
  const redo = () => boxes.forEach(([box, bub, el, lim]) => el.isConnected && place(box, bub, el, lim));
  const ro = new ResizeObserver(() => { if (!body.isConnected) { ro.disconnect(); return; } redo(); });
  ro.observe(body); [...body.children].forEach(c => c !== lay && ro.observe(c)); // si el dibujo se mueve (aparece algo abajo), los marcos lo siguen
  const next = () => {
    i++;
    if (i >= items.length) { body.classList.remove('mira-on'); lay.classList.add('fin'); if (done) done(); return; }
    const it = items[i];
    if (!it.el) { next(); return; }
    /* Poli dice qué tocar y el marco aparece MIENTRAS habla (antes del «tócalo», se ve natural); recién cuando termina el
       marco acepta el toque: si lo tocan antes, no pasa nada y Poli no se corta (dueña, 02-12) */
    if (it.say && !it.dicho) { it.dicho = true; poli.say(it.say); esperaPoli(() => { it.listo = true; }); const espera = Math.min(1400, 300 + it.say.length * 14);
      setTimeout(() => { if (body.isConnected) { i--; next(); } }, espera); return; }
    const box = document.createElement('button'), bub = document.createElement('div');
    box.className = 'mbox'; box.setAttribute('aria-label', String(it.label).replace(/<[^>]+>/g, ''));
    box.innerHTML = `<svg><rect class="mfr" pathLength="100" x="2" y="2" rx="12" style="width:calc(100% - 4px);height:calc(100% - 4px)"/></svg>`
      + (estilo === 'C' ? `<svg class="mano" viewBox="0 0 40 44"><path d="M14 42C9 36 3 30 2 25C1 21 5 19 8 22L12 26V6C12 2 18 2 18 6V18C18 15 24 15 24 18V20C24 17 30 17 30 20V22C30 19 36 19 36 23V32C36 38 32 42 28 42Z" fill="#ffd4bc" stroke="#b86e50" stroke-width="1.6" stroke-linejoin="round"/><path d="M14 8Q15 5 16 8" stroke="#fff" stroke-width="1.4" fill="none" stroke-linecap="round"/></svg>` : '');
    bub.className = 'mbub'; bub.innerHTML = it.label;
    if (soloUna) boxes.forEach(([, bb]) => bb.classList.add('ida')); // partes muy juntas (la regla): queda solo la burbuja nueva
    lay.append(box, bub); boxes.push([box, bub, it.el, it.lim]); place(box, bub, it.el, it.lim); requestAnimationFrame(() => place(box, bub, it.el, it.lim));
    it.el.classList.add('mira-el');
    const t0 = Date.now();
    const tap = e => { if (e) e.stopPropagation(); if (box.classList.contains('got') || (it.say && !it.listo) || Date.now() - t0 < 350) return; // antes de que Poli termine, el toque no cuenta
      box.classList.add('got'); bub.classList.add('got'); it.el.classList.remove('mira-el'); it.el.classList.add('mira-ok');
      sfx.ok(); it.el.removeEventListener('click', tap);
      /* ok: lo que dice Poli al tocar; lo que sigue espera a que termine (así no se corta) */
      if (it.ok) { poli.cheer(it.ok); afterSay(() => next(), body); } else setTimeout(() => { if (body.isConnected) next(); }, 550); };
    box.onclick = tap; it.el.addEventListener('click', tap);
  };
  /* la primera instrucción va en la primera parte (el paso de la lección no dice nada propio): se parte de inmediato */
  setTimeout(next, 0);
}
