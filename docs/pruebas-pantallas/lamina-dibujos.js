/* Lámina de dibujos EN GRANDE para revisarlos antes de mostrarlos (dueña, 24-12: bajar lo que ella tiene que revisar).
   Uso: node lamina-dibujos.js [medir|cosas|reloj|todo]  →  capturas/dibujos-<grupo>.png
   Mirar cada uno: ¿se reconoce al tiro?, ¿proporciones reales?, ¿piezas sueltas o encimadas?, ¿algo tapa números o la cara?,
   ¿se corta?, ¿la línea mide justo la cosa? */
const { chromium } = require('playwright'), path = require('path'), fs = require('fs'), OUT = path.join(__dirname, 'capturas');
const G = {
  medir: `['puerta','cama','pizarra','arbol','bus','lapiz','cuchara','zapato','platano','cuaderno','goma'].map(k=>[k,MO.cota(k)]).concat([['al acertar',MO.cota('puerta','2 m|= 200 cm')]])`,
  cosas: `Object.keys(MO.NAME).map(k=>[k,MO.one(k)]).concat([['huincha',MO.huinchaPuerta()],['medidor',MO.medidor()]])`,
  reloj: `[['10:30',MD.ana(10,30)],['12:00',MD.ana(12,0,{col:'azul'})],['6:30',MD.ana(6,30,{col:'rosa'})],['cintas',MD.cintas([9,'rosa'],[6,'azul'])],['sobra',MD.cintas([5,'menta'],[7,'lila'],{sobra:'¿?'})],['juntas',MD.cintas([9,'naranja'],[5,'rosa'],{junta:true})],['digital',MD.clock(9,30,{col:'azul'})],['calendario',MD.cal(11,2026)],['problemas',FIG.mcm.ico.g3]]`,
};
(async () => { await require('./servidor')(); fs.mkdirSync(OUT, { recursive: true });
  const q = process.argv[2] || 'todo', b = await chromium.launch();
  await Promise.all((q === 'todo' ? Object.keys(G) : [q]).map(async g => { const p = await b.newPage({ viewport: { width: 1640, height: 900 } }); p.on('pageerror', e => console.log('ERROR', g, e.message));
    await p.goto('http://127.0.0.1:8766/'); await p.waitForTimeout(400);
    await p.evaluate(`document.documentElement.style.cssText='height:auto;overflow:auto';document.body.style.cssText='height:auto;overflow:auto;position:static;margin:0';document.body.innerHTML='<style>#g{display:grid;grid-template-columns:repeat(4,410px);background:linear-gradient(#8fd8ff,#e8f8ff)}#g>div{height:420px;display:flex;flex-direction:column;align-items:center;justify-content:center;font:700 18px Arial}#g svg{width:370px!important;height:370px!important;max-width:none!important;max-height:none!important}</style><div id="g">'+${G[g]}.map(([t,s])=>'<div>'+s+t+'</div>').join('')+'</div>'`);
    await p.waitForTimeout(300); await (await p.$('#g')).screenshot({ path: path.join(OUT, `dibujos-${g}.png`) }); console.log('capturas/dibujos-' + g + '.png'); }));
  await b.close(); process.exit(0); })();
