/* Lámina de dibujos EN GRANDE para revisarlos antes de mostrarlos (dueña, 24-12: bajar lo que ella tiene que revisar).
   Uso: node lamina-dibujos.js [grupo|todo]   (grupos: medir, cosas, reloj, real1, real2, fichas, cosas5, grupos5, peso, largos, poli, islas)  →  capturas/dibujos-<grupo>.png
   Mirar cada uno: ¿se reconoce al tiro?, ¿proporciones reales?, ¿piezas sueltas o encimadas?, ¿algo tapa números o la cara?,
   ¿se corta?, ¿la línea mide justo la cosa? */
const { chromium } = require('playwright'), path = require('path'), fs = require('fs'), OUT = path.join(__dirname, 'capturas');
const G = {
  medir: `['puerta','cama','pizarra','arbol','bus','lapiz','cuchara','zapato','platano','cuaderno','goma'].map(k=>[k,MO.cota(k)]).concat([['al acertar',MO.cota('puerta','2 m|= 200 cm')]])`,
  cosas: `Object.keys(MO.NAME).map(k=>[k,MO.one(k)]).concat([['huincha',MO.huinchaPuerta()],['medidor',MO.medidor()]])`,
  reloj: `[['10:30',MD.ana(10,30)],['12:00',MD.ana(12,0,{col:'azul'})],['6:30',MD.ana(6,30,{col:'rosa'})],['cintas',MD.cintas([9,'rosa'],[6,'azul'])],['sobra',MD.cintas([5,'menta'],[7,'lila'],{sobra:'¿?'})],['juntas',MD.cintas([9,'naranja'],[5,'rosa'],{junta:true})],['digital',MD.clock(9,30,{col:'azul'})],['calendario',MD.cal(11,2026)],['problemas',FIG.mcm.ico.g3]]`,
  /* capítulos 1 y 2: cosas de la vida real */
  real1: `OBJ.map(o=>[o.n,objSvg(o)])`, real2: `OBJ3.map(o=>[o.n,objSvg(o)])`,
  fichas: `[...[0,1,2,3,4,5].map(i=>['ficha '+i,tokSvg({k:'c',i})]),...[0,1,2,3,4].map(i=>['figura '+i,tokSvg({k:'f',i})]),['torres',towerSvg([1,2,3,4])]]`,
  cosas5: `Object.keys(MG.KIT.ITEM).map((k,i)=>[k,V('-17 -17 34 34',MG.KIT.DEFS+MG.KIT.ITEM[k](i))])`,
  grupos5: `[...MG.THEMES.flatMap((t,i)=>[3,5].map(n=>[t.pl+' '+n,MG.grp([n],t,{cols:1})])),['bicicletas',MG.bikes(1)],['sobres',MG.sobres(1,5)],['filas',MG.filas(3,4)],...MG.STORY_KEYS.map(k=>['cuento '+k,MG.storyIco(k)])]`,
  escenas: `patWorld().match(/<svg[^]*?<.svg>/g).map((x,i)=>['mundo '+i,x])`,
  peso: `[...Object.keys(PE.COSA).filter(k=>PE.COSA[k][0]==='n').map(k=>[k,PE.one(k)]),['equilibrada',PE.equilibrada('sandia',5,'i')],['compara',PE.compara('sandia','pluma','balanza')],['manos',PE.manos('sandia','pluma','i')]]`,
  largos: `[...Object.keys(MD.LONG_NAME).map(k=>[k,V('-6 -26 172 52',MG.KIT.DEFS+MD.LONG[k](160))]),['clips',MD.measure('lapiz',5,'clip')],['gomas',MD.measure('tren',5,'goma')],['cubos',MD.measure('cinta',5,'cubo')],['pasos',MD.measure('cinta',4,'paso',{u:46})],['saltos',MD.saltos(4)],['sol',MD.mom('sol')],['luna',MD.mom('luna')]]`,
  poli: `[['Poli',poliSvg('')],...ACCS.map(a=>[a.name,poliSvg(a.id)]),['islita',isleSvg()],['trofeo',TROPHY_ICO()],['estrella',STAR_ICO('#34d399')]]`,
  islas: `Object.values(CH).flatMap(C=>C.figs).map(F=>[F.short||F.name,figSvg(F)])`,
};
(async () => { await require('./servidor')(); fs.mkdirSync(OUT, { recursive: true });
  const q = process.argv[2] || 'todo', b = await chromium.launch();
  await Promise.all((q === 'todo' ? Object.keys(G) : [q]).map(async g => { const p = await b.newPage({ viewport: { width: 1620, height: 900 } }); p.on('pageerror', e => console.log('ERROR', g, e.message));
    await p.goto('http://127.0.0.1:8766/'); await p.waitForTimeout(400);
    await p.evaluate(() => { addProfile('Ana', 'a'); window.V = (vb, g) => `<svg viewBox="${vb}">${g}</svg>`; });
    await p.evaluate(`document.documentElement.style.cssText='height:auto;overflow:auto';document.body.style.cssText='height:auto;overflow:auto;position:static;margin:0';document.body.innerHTML='<style>#g{display:grid;grid-template-columns:repeat(6,270px);background:linear-gradient(#8fd8ff,#e8f8ff)}#g>div{height:290px;display:flex;flex-direction:column;align-items:center;justify-content:center;font:700 18px "Baloo 2",Arial}*,*::before,*::after{animation-duration:0s!important;animation-delay:0s!important}#g svg{width:245px!important;height:245px!important;max-width:none!important;max-height:none!important}</style><div id="g">'+${G[g]}.map(([t,s])=>'<div>'+s+t+'</div>').join('')+'</div>'`);
    await p.waitForTimeout(300); await (await p.$('#g')).screenshot({ path: path.join(OUT, `dibujos-${g}.png`) }); console.log('capturas/dibujos-' + g + '.png'); }));
  await b.close(); process.exit(0); })();
