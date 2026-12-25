/* Lámina de dibujos EN GRANDE para revisarlos antes de mostrarlos (dueña, 24-12: bajar lo que ella tiene que revisar).
   Uso: node lamina-dibujos.js revisar  (busca errores solo, ≈ 15 s)  ·  node lamina-dibujos.js [grupo|todo]   (grupos: medir, cosas, reloj, real1, real2, fichas, cosas5, grupos5, peso, largos, poli, islas)  →  capturas/dibujos-<grupo>.png
   Mirar cada uno: ¿se reconoce al tiro?, ¿proporciones reales?, ¿piezas sueltas o encimadas?, ¿algo tapa números o la cara?,
   ¿se corta?, ¿la línea mide justo la cosa? */
const { chromium } = require('playwright'), path = require('path'), fs = require('fs'), OUT = path.join(__dirname, 'capturas');
const G = {
  medir: `['puerta','cama','pizarra','arbol','bus','lapiz','cuchara','zapato','platano','cuaderno','goma'].map(k=>[k,MO.cota(k)]).concat([['al acertar',MO.cota('puerta','2 m|= 200 cm')]])`,
  cosas: `Object.keys(MO.NAME).map(k=>[k,MO.one(k)]).concat([['huincha',MO.huinchaPuerta()],['medidor',MO.medidor()]])`,
  reloj: `[['10:30',MD.ana(10,30)],['12:00',MD.ana(12,0,{col:'azul'})],['6:30',MD.ana(6,30,{col:'rosa'})],['cintas',MD.cintas([9,'rosa'],[6,'azul'])],['sobra',MD.cintas([5,'menta'],[7,'lila'],{sobra:'¿?'})],['juntas',MD.cintas([9,'naranja'],[5,'rosa'],{junta:true})],['digital',MD.clock(9,30,{col:'azul'})],['calendario',MD.cal(11,2026)]]`,
  /* capítulos 1 y 2: cosas de la vida real */
  real1: `OBJ.map(o=>[o.n,objSvg(o)])`, real2: `OBJ3.map(o=>[o.n,objSvg(o)])`,
  fichas: `[...[0,1,2,3,4,5].map(i=>['ficha '+i,tokSvg({k:'c',i})]),...[0,1,2,3,4].map(i=>['figura '+i,tokSvg({k:'f',i})]),['torres',towerSvg([1,2,3,4])]]`,
  cosas5: `Object.keys(MG.KIT.ITEM).map((k,i)=>[k,V('-17 -17 34 34',MG.KIT.DEFS+MG.KIT.ITEM[k](i))])`,
  grupos5: `[...MG.THEMES.flatMap((t,i)=>[3,5].map(n=>[t.pl+' '+n,MG.grp([n],t,{cols:1})])),['bicicletas',MG.bikes(1)],['sobres',MG.sobres(1,5)],['filas',MG.filas(3,4)],...MG.STORY_KEYS.map(k=>['cuento '+k,MG.storyIco(k)])]`,
  escenas: `patWorld().match(/<svg[^]*?<.svg>/g).map((x,i)=>['mundo '+i,x])`,
  peso: `[...Object.keys(PE.COSA).filter(k=>PE.COSA[k][0]==='n').map(k=>[k,PE.one(k)]),['equilibrada',PE.equilibrada('sandia',5,'i')],['compara',PE.compara('sandia','pluma','balanza')],['manos',PE.manos('sandia','pluma','i')]]`,
  largos: `[...Object.keys(MD.LONG_NAME).map(k=>[k,V('-6 -26 172 52',MG.KIT.DEFS+MD.LONG[k](160))]),['clips',MD.measure('lapiz',5,'clip')],['gomas',MD.measure('tren',5,'goma')],['cubos',MD.measure('cinta',5,'cubo')],['pasos',MD.measure('cinta',4,'paso',{u:46})],['saltos',MD.saltos(4)],['sol',MD.mom('sol')],['luna',MD.mom('luna')]]`,
  medallas: `MEDALS.map(m=>[m.name,m.ico])`,
  juegos: `Object.values(CH).flatMap(C=>C.figs).flatMap(F=>(F.acts?F.acts.map(a=>a.k):['lesson',F.kind==='3d'?'paint':'build','hunt']).filter((k,i)=>i||F.id==='tri').map(k=>[F.id+' '+k,icoJuego(F,k)]))`,
  poli: `[['Poli',poliSvg('')],...ACCS.map(a=>[a.name,poliSvg(a.id)]),['islita',isleSvg()],['trofeo',TROPHY_ICO()],['estrella',STAR_ICO('#34d399')]]`,
  numeros: `[['centena',V('0 0 100 100',BLO('c'))],['decena',V('0 0 100 100',BLO('d'))],['unidad',V('0 0 100 100',BLO('u'))],['caramelos sueltos',candySvg(23,false)],['caramelos de 10 en 10',candySvg(23,true)],['locomotora',locoSvg()]].filter(x=>x[1])`,
  relojes: `[...['gato','oso','conejo','antena','boton'].map(t=>['digital '+t,MD.clock(7,30,{col:'menta',top:t})]),['AM',MD.clock(8,0,{ap:'AM',col:'amarillo'})],['PM',MD.clock(8,0,{ap:'PM',col:'lila'})],['semana',MD.week({})]]`,
  gente: `[['niña',(save.g='a',MO.one('nino'))],['niño',(save.g='o',MO.one('nino'))],['metro',MO.one('metro')]]`,
  islas: `Object.values(CH).flatMap(C=>C.figs).map(F=>[F.short||F.name,figSvg(F)])`,
};
/* catalogo <carpeta>: cada grupo en una hoja sin nombres (6 por fila, 300 px) y catalogo.json con los nombres, para la página donde la
   dueña marca lo que hay que mejorar */
/* revisar (dueña, 24-12: «bajar lo que ella tiene que revisar»): además de dibujar, busca solo los errores que ella ha encontrado:
   ojos que tocan o cruzan el borde · dibujos cortados por su marco · piezas sueltas que flotan · bordes mucho más finos o gruesos que los de su grupo */
const OJOS = process.argv[2] === 'revisar' || process.argv[2] === 'ojos';
/* piezas sueltas que son a propósito (rayos, burbujas, migas, letras…) */
    /* en los íconos de juegos («udc g1») las fichas y cubos van separados a propósito */
const SUELTAS = /^(50 estrellas|Mente brillante|sol$|luna$|manos|huincha|Aureola|patito|pajaro|dona|medidor|al acertar|clips|gomas|cubos|pasos|saltos|cometa|la lata|m?[a-z0-9]+ g[1-3]$)/;
const CATA = process.argv[2] === 'catalogo' ? process.argv[3] : '';
(async () => { await require('./servidor')(); fs.mkdirSync(OUT, { recursive: true });
  const q = CATA || OJOS ? 'todo' : process.argv[2] || 'todo', cat = {}, b = await chromium.launch();
  await Promise.all((q === 'todo' ? Object.keys(G) : [q]).map(async g => { const p = await b.newPage({ viewport: { width: 1620, height: 900 } }); p.on('pageerror', e => console.log('ERROR', g, e.message));
    await p.goto('http://127.0.0.1:8766/'); await p.waitForTimeout(400);
    await p.evaluate(() => { addProfile('Ana', 'a'); window.BLO = k => { const t = colSvg(k, 1), m = t.match(/<svg[^>]*viewBox="([^"]+)"[^>]*>([^]*)<.svg>/); return m ? `<svg viewBox="${m[1]}" width="100" height="100">${m[2]}</svg>` : ''; }; window.V = (vb, g) => `<svg viewBox="${vb}">${g}</svg>`; });
    await p.evaluate(`document.documentElement.style.cssText='height:auto;overflow:auto';document.body.style.cssText='height:auto;overflow:auto;position:static;margin:0';document.body.innerHTML='<style>#g{display:grid;grid-template-columns:repeat(6,270px);background:linear-gradient(#8fd8ff,#e8f8ff)}#g>div{height:290px;display:flex;flex-direction:column;align-items:center;justify-content:center;font:700 18px "Baloo 2",Arial}*,*::before,*::after{animation-duration:0s!important;animation-delay:0s!important}#g svg{width:245px!important;height:245px!important;max-width:none!important;max-height:none!important}</style><div id="g">'+${G[g]}.map(([t,s])=>'<div>'+s+t+'</div>').join('')+'</div>'`);
    if (OJOS) { const R = await p.evaluate(() => { const mal = []; let n = 0; for (const d of document.querySelectorAll('#g>div')) { const nom = d.lastChild.textContent.trim();
        d.querySelectorAll('ellipse[fill="url(#kg-ojo)"]').forEach(e => { n++; const cx = e.cx.baseVal.value, cy = e.cy.baseVal.value, rx = e.rx.baseVal.value, ry = e.ry.baseVal.value, sv = e.ownerSVGElement, M = e.getScreenCTM();
          const F = [...sv.querySelectorAll('path,rect,circle,ellipse,polygon')].filter(f => f !== e && e.compareDocumentPosition(f) & 2 && !f.closest('defs,clipPath') && !/kg-(ojo|mej|piso)/.test(f.getAttribute('fill') || 'none') && (f.getAttribute('fill') || '') !== 'none' && +(f.getAttribute('opacity') || 1) > .3);
          let fuera = 0; for (let i = 0; i < 24; i++) { const t = i * Math.PI / 12, q = new DOMPoint(cx + Math.cos(t) * rx * 1.1, cy + Math.sin(t) * ry * 1.1).matrixTransform(M); if (!F.some(f => f.isPointInFill(q.matrixTransform(f.getScreenCTM().inverse())))) fuera++; } if (fuera > 1) mal.push(nom + ' (' + Math.round(fuera / 24 * 100) + ' %)'); }); } return { n, mal: [...new Set(mal)] }; });
      const largo = g === 'largos', uno = !['grupos5', 'escenas', 'numeros', 'relojes', 'reloj', 'medir', 'islas', 'fichas', 'gente'].includes(g); // grupos y escenas tienen muchas piezas a propósito
      const Q = uno ? await p.evaluate(async ([sue, largo]) => { const out = [], G = [], re = new RegExp(sue); await document.fonts.ready;
        for (const d of document.querySelectorAll('#g>div')) { const sv = d.querySelector('svg'), nom = d.lastChild.textContent.trim(); if (!sv) continue; const vb = (sv.getAttribute('viewBox') || '0 0 100 100').split(/[ ,]+/).map(Number), lado = Math.max(vb[2], vb[3]);
          const foto = async (v, W) => { const c = sv.cloneNode(true); c.setAttribute('viewBox', v.join(' ')); c.setAttribute('width', W); c.setAttribute('height', Math.round(W * v[3] / v[2])); c.removeAttribute('class'); c.setAttribute('xmlns', 'http://www.w3.org/2000/svg'); c.querySelectorAll('[opacity=".16"],[opacity=".14"],[fill="url(#kg-piso)"]').forEach(e => e.remove()); const i = new Image(); i.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(c.outerHTML); try { await i.decode(); } catch (e) { return null; } const q = document.createElement('canvas'); q.width = W; q.height = Math.round(W * v[3] / v[2]); const x = q.getContext('2d', { willReadFrequently: true }); x.drawImage(i, 0, 0); return x.getImageData(0, 0, q.width, q.height); };
          /* marco un 12 % más grande: lo pintado fuera del marco real se corta en la app */
          const m = lado * .12, V = [vb[0] - m, vb[1] - m, vb[2] + 2 * m, vb[3] + 2 * m], W = 240, I = await foto(V, W); if (!I) continue; const k = W / V[2], w = I.width, h = I.height, on = new Uint8Array(w * h); let tot = 0, cor = 0; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (I.data[(y * w + x) * 4 + 3] > 110) { on[y * w + x] = 1; tot++; if (x / k < m - lado * .012 || y / k < m - lado * .012 || x / k > m + vb[2] + lado * .012 || y / k > m + vb[3] + lado * .012) cor++; }
          if (cor > 6 && !largo && sv.style.overflow !== 'visible') out.push(`${nom}: se corta en el borde`);
          const vis = new Uint8Array(w * h), P = []; for (let s = 0; s < w * h; s++) if (on[s] && !vis[s]) { let n = 0; const st = [s]; vis[s] = 1; while (st.length) { const q = st.pop(), x = q % w; n++; for (const z of [q - w, q + w, x ? q - 1 : -1, x < w - 1 ? q + 1 : -1, x ? q - w - 1 : -1, x < w - 1 ? q - w + 1 : -1, x ? q + w - 1 : -1, x < w - 1 ? q + w + 1 : -1]) if (z >= 0 && z < w * h && on[z] && !vis[z]) { vis[z] = 1; st.push(z); } } P.push(n); } P.sort((a, b) => b - a); const su = P.slice(1).filter(n => n > 5); if (su.length && !re.test(nom)) out.push(`${nom}: ${su.length} pieza${su.length > 1 ? 's' : ''} suelta${su.length > 1 ? 's' : ''}`);
          /* grosor del borde de la pieza más grande, en % del dibujo */
          let gr = 0, ar = 0; sv.querySelectorAll('[stroke][stroke-width][fill^="url(#kg-"]').forEach(e => { const b = e.getBBox(), M = e.getCTM(), a = b.width * b.height * M.a * M.a; if (a > ar) { ar = a; gr = +e.getAttribute('stroke-width') * Math.hypot(M.a, M.b) / Math.hypot(sv.getScreenCTM().a, 0) * Math.hypot(sv.getScreenCTM().a, 0) / sv.getBoundingClientRect().width * 100; } }); if (gr && !/^(sol|luna|manos|equilibrada|compara|la cometa de seis lados)$/.test(nom)) G.push([nom, gr]); }
        const me = G.map(x => x[1]).sort((a, b) => a - b)[G.length >> 1]; for (const [n, v] of G) if (v < me * .5 || v > me * 2) out.push(`${n}: borde ${v < me ? 'fino' : 'grueso'} (${v.toFixed(1)} contra ${me.toFixed(1)} del grupo)`); return out; }, [SUELTAS.source, largo]) : [];
      const T = [...R.mal.map(x => x + ': ojos que se salen'), ...Q]; console.log(`${T.length ? 'REVISAR' : 'ok'} ${g}: ${R.n} ojos${T.length ? '\n   ' + T.join('\n   ') : ''}`); return; }
    if (CATA) { cat[g] = await p.evaluate(() => [...document.querySelectorAll('#g>div')].map(d => { const n = d.lastChild; const t = n.nodeType === 3 ? n.textContent : d.textContent; if (n.nodeType === 3) n.remove(); return t.trim(); }));
      await p.addStyleTag({ content: '#g{grid-template-columns:repeat(6,300px)!important;background:#e3f4ff!important}#g>div{height:300px!important}#g svg{width:270px!important;height:270px!important}' }); await p.setViewportSize({ width: 1800, height: 900 }); await p.waitForTimeout(300);
      await (await p.$('#g')).screenshot({ path: path.join(CATA, g + '.jpg'), type: 'jpeg', quality: 84 }); return; }
    await p.waitForTimeout(300); await (await p.$('#g')).screenshot({ path: path.join(OUT, `dibujos-${g}.png`) }); console.log('capturas/dibujos-' + g + '.png'); }));
  if (CATA) fs.writeFileSync(path.join(CATA, 'catalogo.json'), JSON.stringify(cat)); await b.close(); process.exit(0); })();
