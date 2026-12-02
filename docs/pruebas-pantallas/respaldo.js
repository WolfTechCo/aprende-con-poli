/* Prueba del respaldo (dueña, 02-12-2026): guardar con «Compartir» y cargar SIN borrar a nadie.
   Simula una tablet (Ana con mucho avance y Sofía) y un celular (Ana con poco avance y Luis): arma el respaldo en la tablet,
   lo carga en el celular, revisa qué queda (agregar, actualizar, quedarse con los dos con otro nombre, máximo 6) y deshace.
   Saca capturas de cada paso en celular de pie, tablet de pie y PC.
   Uso (servidor en 8766): node respaldo.js [carpeta] */
const { chromium } = require('playwright');
const path = require('path');
const OUT = process.argv[2] || path.join(__dirname, 'propuesta-respaldo');
require('fs').mkdirSync(OUT, { recursive: true });
const ok = [], bad = [];
const check = (c, t) => (c ? ok : bad).push(t);
(async () => {
  await require('./servidor')(); // enciende solo el servidor local si no está andando
  const b = await chromium.launch();
  /* 1. la tablet arma el respaldo */
  const t = await b.newPage();
  await t.goto('http://127.0.0.1:8766/');
  await t.evaluate(() => { localStorage.clear(); for (const [k, v] of [['poli-recorrido-visto', '99'], ['poli-recorrido-ajustes-visto', '99'], ['poli-novedades-visto', '9.9.9']]) localStorage.setItem(k, v); });
  await t.reload(); await t.waitForTimeout(300);
  const json = await t.evaluate(async () => {
    addProfile('Ana', 'a'); save.voice = false;
    for (const C of Object.values(CH)) { prog(C.intro).lesson = true; C.figs.slice(0, 3).forEach(F => Object.assign(prog(F.id), { lesson: true, g1: true, g2: true })); }
    save.days = ['2026-11-28', '2026-11-29', '2026-12-01']; save.stats = { mpeso: { n: 10, h: '1111111111', last: Date.now() - 864e5 } }; persist();
    addProfile('Sofía', 'a'); prog('intro6').lesson = true; persist();
    return await backupFile().text();
  });
  const fileName = await t.evaluate(() => backupFile().name);
  check(/^poli-progreso-familia-\d{4}-\d{2}-\d{2}\.json$/.test(fileName), 'nombre del archivo: ' + fileName);
  check(JSON.parse(json).appVer && JSON.parse(json).origen === 'app', 'el archivo dice versión y origen');
  await t.close();

  for (const [w, h, dn] of [[390, 844, 'celV'], [820, 1180, 'tabV'], [1366, 768, 'pc']]) {
    const p = await b.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: dn === 'celV' ? 2 : 1 });
    await p.goto('http://127.0.0.1:8766/');
    await p.evaluate(() => { localStorage.clear(); for (const [k, v] of [['poli-recorrido-visto', '99'], ['poli-recorrido-ajustes-visto', '99'], ['poli-novedades-visto', '9.9.9']]) localStorage.setItem(k, v); });
    await p.reload(); await p.waitForTimeout(300);
    /* 2. el celular: Ana con poco avance y Luis */
    await p.evaluate(() => { addProfile('Ana', 'a'); prog('intro6').lesson = true; save.voice = false; persist(); addProfile('Luis', 'o'); persist(); });
    await p.reload(); await p.waitForTimeout(400);
    await p.addStyleTag({ content: '*{animation:none!important;transition:none!important}' });
    await p.evaluate(() => { navigator.canShare = () => true; navigator.share = () => Promise.resolve(); go('adultos', { ok: true, sec: 'backup' }); }); // como un celular que puede compartir
    await p.waitForTimeout(400);
    check(await p.isVisible('#bSave') && !(await p.$('#bShare')) && /WhatsApp/.test(await p.textContent('.bkgrid')), `${dn}: un solo «Guardar respaldo», con la explicación de compartir`);
    await p.screenshot({ path: path.join(OUT, `${dn}-1-guardar.png`) });
    /* 3. cargar el respaldo de la tablet */
    await p.setInputFiles('#fLoad', { name: fileName, mimeType: 'application/json', buffer: Buffer.from(json) });
    await p.waitForSelector('.amerge'); await p.waitForTimeout(200);
    check(await p.evaluate(() => document.querySelector('input[name="c0"][value="bak"]').checked), `${dn}: Ana viene marcada con la del respaldo (más avance)`);
    await p.screenshot({ path: path.join(OUT, `${dn}-2-comparar.png`) });
    if (dn === 'celV') {
      /* quedarse con las dos, con un nombre repetido: no deja cargar */
      await p.check('input[name="c0"][value="both"]'); await p.fill('.mren', 'Luis'); await p.waitForTimeout(100);
      check(await p.evaluate(() => document.querySelector('#mOk').disabled && !document.querySelector('#mErr').hidden), 'nombre repetido: no deja cargar y avisa');
      await p.screenshot({ path: path.join(OUT, `${dn}-3-nombre-repetido.png`) });
      await p.fill('.mren', 'Ana T'); await p.waitForTimeout(100);
      await p.click('#mOk'); await p.waitForTimeout(500);
      const r = await p.evaluate(() => root.order.map(id => root.profiles[id].name));
      check(JSON.stringify([...r].sort()) === JSON.stringify(['Ana', 'Ana T', 'Luis', 'Sofía']), 'quedan Ana, Luis, Sofía y Ana T: ' + r.join(', '));
      check(await p.evaluate(() => { const id = n => root.order.find(i => root.profiles[i].name === n); return profileStars(id('Ana T')) > profileStars(id('Ana')); }), 'Ana T trae el avance del respaldo y Ana el del celular');
      await p.screenshot({ path: path.join(OUT, `${dn}-4-resumen.png`) });
      /* deshacer */
      await p.click('#bUndo'); await p.waitForTimeout(200); await p.click('#cYes'); await p.waitForTimeout(500);
      const u = await p.evaluate(() => root.order.map(id => root.profiles[id].name));
      check(JSON.stringify(u) === JSON.stringify(['Ana', 'Luis']), 'deshacer: vuelve a Ana y Luis: ' + u.join(', '));
      /* máximo 6: con 5 en el celular, el respaldo trae 2 nuevos */
      await p.evaluate(() => { for (const n of ['Pía', 'Tomás', 'Leo']) addProfile(n, 'o'); persist(); go('adultos', { ok: true, sec: 'backup' }); });
      await p.waitForTimeout(300);
      await p.setInputFiles('#fLoad', { name: fileName, mimeType: 'application/json', buffer: Buffer.from(json) });
      await p.waitForSelector('.amerge'); await p.check('input[name="c0"][value="both"]'); await p.waitForTimeout(100);
      check(await p.evaluate(() => document.querySelector('#mOk').disabled), 'más de 6: no deja cargar');
      await p.screenshot({ path: path.join(OUT, `${dn}-5-maximo.png`) });
    } else {
      await p.click('#mOk'); await p.waitForTimeout(500);
      const r = await p.evaluate(() => root.order.map(id => root.profiles[id].name));
      check(JSON.stringify(r) === JSON.stringify(['Ana', 'Luis', 'Sofía']), `${dn}: quedan Ana (del respaldo), Luis y Sofía: ` + r.join(', '));
      await p.screenshot({ path: path.join(OUT, `${dn}-4-resumen.png`) });
    }
    await p.close();
  }
  await b.close();
  console.log(ok.map(x => 'ok    ' + x).join('\n')); if (bad.length) console.log(bad.map(x => 'FALLA ' + x).join('\n'));
  console.log(bad.length ? 'NO PASA' : 'PASA');
})();
