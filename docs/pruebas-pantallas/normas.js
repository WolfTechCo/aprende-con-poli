/* normas.js: revisa las pantallas contra normas y guías que ya existen (pendiente 34), no solo contra errores ya vistos.
   Lo usa revisar.js con la palabra «normas»:   node revisar.js rapido todos normas
   Cada aviso dice qué norma lo pide:
     [WCAG 2.5.8]  lo que se toca mide 24 × 24 px o más (mínimo; menos es FALLA, salvo que tenga aire alrededor)
     [Apple 44]    lo que se toca mide 44 × 44 px o más (Apple 44 pt, WCAG 2.5.5 AAA; Google pide 48)
     [letra]       letras de 12 px o más en las pantallas de los niños, también las de adentro de los dibujos (criterio nuestro:
                   ninguna norma da un número; ver poli-referencias/referencias/normas/normas.md)
     [WCAG …]      lo que encuentra axe-core: contraste de las letras (1.4.3), nombres para lectores de pantalla (4.1.2), etc.
   axe-core no se guarda en el repositorio: se baja solo la primera vez a capturas/normas (carpeta que no se sube). */
const fs = require('fs'), path = require('path'), { execSync } = require('child_process');
const DIR = path.join(__dirname, 'capturas', 'normas'), AXE_VER = '4.14.1';
function axeCodigo() {
  const f = path.join(DIR, 'node_modules', 'axe-core', 'axe.min.js');
  if (!fs.existsSync(f)) { fs.mkdirSync(DIR, { recursive: true }); fs.writeFileSync(path.join(DIR, 'package.json'), '{"private":true}'); execSync(`npm i --silent --no-audit --no-fund axe-core@${AXE_VER}`, { cwd: DIR }); }
  return fs.readFileSync(f, 'utf8');
}
/* se ejecuta dentro de la página: devuelve [{ norma, falla, que, valor, texto }] */
const normasDentro = async conAxe => {
  const out = [], adultos = /adultos|novedades/.test(cur.name);
  const vis = e => { for (let a = e; a && a !== document.documentElement; a = a.parentElement) { const s = getComputedStyle(a); if (s.display === 'none' || s.visibility === 'hidden' || +s.opacity < .05 || a.hidden) return false; } return true; };
  const enPantalla = r => r.width > 1 && r.height > 1 && r.right > 0 && r.bottom > 0 && r.left < innerWidth && r.top < innerHeight;
  const cls = e => { const c = (e.getAttribute && e.getAttribute('class') || '').split(/\s+/).filter(x => x && !/^(on|now|done|ok|right|wrong|got|c\d)$/.test(x)); return e.id ? '#' + e.id : c.length ? '.' + c.slice(0, 2).join('.') : e.tagName.toLowerCase(); };
  // 1. tamaño de lo que se toca
  const toca = [...document.querySelectorAll('button,a[href],input,select,[role=button],[onclick]')].filter(e => vis(e) && !e.disabled && enPantalla(e.getBoundingClientRect()));
  const cajas = toca.map(e => e.getBoundingClientRect());
  toca.forEach((e, i) => { const r = cajas[i], cx0 = (r.left + r.right) / 2, cy0 = (r.top + r.bottom) / 2;
    // cuenta también el borde invisible que agranda la zona de toque (::before): se prueba tocando desde el centro hacia cada lado
    const da = (x, y) => { const t = document.elementFromPoint(Math.max(1, Math.min(innerWidth - 1, x)), Math.max(1, Math.min(innerHeight - 1, y))); return t && (t === e || e.contains(t)); };
    const largo = (dx, dy) => { let n = 0; while (n < 30 && da(cx0 + dx * (n + 1), cy0 + dy * (n + 1))) n++; return n; };
    const ancho = Math.max(r.width, largo(1, 0) + largo(-1, 0)), alto = Math.max(r.height, largo(0, 1) + largo(0, -1));
    const m = Math.min(ancho, alto); if (m >= 43.5) return;
    let falla = false;
    if (m < 23.5) { // excepción de la 2.5.8: un círculo de 24 px en su centro que no toque a otro
      const cx = (r.left + r.right) / 2, cy = (r.top + r.bottom) / 2;
      falla = cajas.some((q, j) => { if (j === i || toca[j].contains(e) || e.contains(toca[j])) return false; const dx = Math.max(q.left - cx, 0, cx - q.right), dy = Math.max(q.top - cy, 0, cy - q.bottom); return Math.hypot(dx, dy) < 12; });
    }
    out.push({ norma: falla ? 'WCAG 2.5.8' : 'Apple 44', falla, que: cls(e), valor: Math.round(m), texto: (e.getAttribute('aria-label') || e.textContent || '').trim().slice(0, 30) }); });
  // 2. tamaño de las letras tal como se ven (con el achique del dibujo o de la animación)
  if (!adultos) {
    const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    for (let n; (n = w.nextNode());) { const t = n.textContent.trim(); if (!t || !/[\p{L}\d]/u.test(t)) continue; const e = n.parentElement; if (/^(SCRIPT|STYLE|TITLE)$/i.test(e.tagName) || !vis(e)) continue;
      const rg = document.createRange(); rg.selectNodeContents(n); if (!enPantalla(rg.getBoundingClientRect())) continue;
      let k = 1; if (e.ownerSVGElement) { const M = e.getScreenCTM(); k = Math.sqrt(Math.abs(M.a * M.d - M.b * M.c)); } else if (e.offsetWidth) k = e.getBoundingClientRect().width / e.offsetWidth || 1;
      const px = parseFloat(getComputedStyle(e).fontSize) * k; if (px >= 11.75) continue;
      const sv = e.ownerSVGElement; out.push({ norma: 'letra', falla: false, que: (sv ? 'dibujo ' + cls(sv) + ' ' : '') + cls(e), valor: Math.round(px * 10) / 10, texto: t.slice(0, 30) }); }
  }
  // 3. axe-core
  if (conAxe) { const r = await axe.run(document, { resultTypes: ['violations'], runOnly: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'], rules: { 'target-size': { enabled: false } } });
    for (const v of r.violations) for (const n of v.nodes) { const el = document.querySelector(n.target[0]) || document.body, d = (n.any[0] || {}).data || {}, sc = (v.tags.find(t => /^wcag\d{3,}$/.test(t)) || '').replace('wcag', '').replace(/^(\d)(\d)(\d+)$/, '$1.$2.$3');
      out.push({ norma: 'WCAG ' + sc, falla: false, que: `${v.id} ${cls(el)}`, valor: d.contrastRatio || 0, texto: d.contrastRatio ? `${(el.textContent || '').trim().slice(0, 24)} (${d.fgColor} sobre ${d.bgColor}, pide ${d.expectedContrastRatio})` : (el.outerHTML || '').slice(0, 90) }); } }
  return out;
};
/* junta lo repetido: una línea por cosa, con el peor valor, en cuántas pantallas sale y un ejemplo */
function resumen(todo) {
  const g = {};
  for (const [dn, pant] of Object.entries(todo)) for (const [name, m] of Object.entries(pant)) for (const x of m.normas || []) {
    const k = `${x.norma}|${x.que}`, e = g[k] ||= { ...x, pant: new Set(), tam: new Set(), ej: `${dn}/${name}` }; e.pant.add(dn + name); e.tam.add(dn); e.falla ||= x.falla;
    if (x.valor < e.valor) Object.assign(e, { valor: x.valor, texto: x.texto, ej: `${dn}/${name}` });
  }
  return Object.values(g).sort((a, b) => a.norma.localeCompare(b.norma) || b.pant.size - a.pant.size)
    .map(e => `${e.falla ? 'FALLA ' : 'norma '} [${e.norma}] ${e.que.padEnd(34)} peor ${String(e.valor).padEnd(5)} ${String(e.pant.size).padStart(4)} pantallas (${[...e.tam].join(', ')}) · ej. ${e.ej} «${e.texto}»`);
}
module.exports = { axeCodigo, normasDentro, resumen };
