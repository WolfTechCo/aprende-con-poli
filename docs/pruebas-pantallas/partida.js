/* Juega un capítulo de punta a punta (lección de inicio, los juegos de cada isla y el Gran Desafío) y comprueba que
   lo ganado no se pierda al llegar el capítulo. Uso (servidor local en 8766): node partida.js [capítulo]   (5 por defecto; 6 = Medición)
   Responde también las preguntas que se tocan en el dibujo (calendario y meses del capítulo 6) y arma las rondas de
   «Arma el patrón» y «Arma la secuencia» (capítulo 4). */
const { chromium } = require('playwright');
const N = +(process.argv[2] || 5);
(async () => {
  await require('./servidor')(); // enciende solo el servidor local si no está andando
  const b = await chromium.launch(), out = [];
  const p = await (await b.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true })).newPage();
  p.on('pageerror', e => out.push('ERROR ' + e.message));
  await p.goto('http://127.0.0.1:8766/');
  await p.evaluate(() => { localStorage.clear(); for (const [k, v] of [['poli-recorrido-visto', '4'], ['poli-recorrido-ajustes-visto', '99'], ['poli-novedades-visto', '3.1.0']]) localStorage.setItem(k, v); });
  await p.reload(); await p.waitForTimeout(300);
  // jugador que ya lo tenía todo de los capítulos anteriores (como una familia que actualiza)
  await p.evaluate(n => {
    addProfile('Ana', 'a'); save.voice = false;
    const prev = Object.keys(CH).map(Number).filter(k => k < n);
    for (const ch of prev) { const C = CH[ch]; prog(C.intro).lesson = true; C.figs.forEach(F => Object.assign(prog(F.id), { lesson: true, build: true, paint: true, hunt: true, g1: true, g2: true })); save[C.chal] = 3; }
    save.ch = n - 1; save.badges = n > 5 ? ['c5'] : []; // ya había pasado por la llegada del capítulo 5
    save.stats = { poli: { n: 60, h: '11111111111111111111', last: Date.now() } }; persist();
  }, N);
  out.push('al actualizar (ya tenía todo): ' + JSON.stringify(await p.evaluate(() => ({ r: rankOf(), mente: medalsEarned().includes('mente'), badges: save.badges.slice().sort().join(), stars: totalStars() + '/' + maxStars() }))));
  out.push('con temas nuevos sin aprender: ' + JSON.stringify(await p.evaluate(() => ({ r: rankOf(), mente: medalsEarned().includes('mente'), todosAprendidos: TOPICS.every(T => T.learned()) }))));
  out.push('jugador nuevo: ' + JSON.stringify(await p.evaluate(() => { addProfile('Luis', 'o'); const r = { r: rankOf(), mente: medalsEarned().includes('mente'), n: medalsEarned().length }; switchProfile(root.order[0]); return r; })));
  /* preguntas que se responden tocando el dibujo (calendario, meses…): la app no muestra la respuesta, así que se escucha
     cada pregunta que se dibuja (choice) y se guarda qué hay que tocar; así se toca lo correcto, sin intentos al azar */
  await p.evaluate(() => { const orig = choice; window.choice = (b, args) => { window.__tap = args.tap || null; return orig(b, args); }; });
  /* rondas de «arma» (capítulo 4: «Arma el patrón» y «Arma la secuencia»): se escucha cada ronda que se dibuja (buildRound)
     y se tocan las fichas de la paleta en el orden de los espacios */
  await p.evaluate(() => { const orig = buildRound; window.buildRound = (b, r, d) => { window.__build = r; return orig(b, r, d); }; });
  const armar = () => p.evaluate(() => { const r = window.__build; if (!r || !document.querySelector('.bld')) return false;
    const n = document.querySelectorAll('.bslot.ok').length;
    r.slots.slice(n).forEach(s => document.querySelector(`.btile[data-p="${r.pal.findIndex(x => x.key === s.key)}"]`)?.dispatchEvent(new MouseEvent('click', { bubbles: true })));
    return true; });
  const tapAns = () => p.evaluate(() => { const t = window.__tap; if (!t) return false;
    const el = [...document.querySelectorAll(t.sel)].find(e => t.val(e) === t.ans); if (!el) return false;
    el.dispatchEvent(new MouseEvent('click', { bubbles: true })); return true; });
  const play = async maxQ => {
    for (let q = 0; q < maxQ; q++) {
      await p.waitForTimeout(350);
      const opts = await p.$$('.opt');
      if (!opts.length) { if ((await p.$('.qwrap.tapq') && await tapAns()) || (await p.$('.bld') && await armar())) { await p.waitForTimeout(450); await p.mouse.click(195, 300); await p.waitForTimeout(600); continue; } return q; }
      for (const o of opts) { const d = await o.evaluate(e => e.classList.contains('wrong') || e.classList.contains('right')); if (d) continue; await o.click({ timeout: 2000 }).catch(() => { }); await p.waitForTimeout(120); if (await p.evaluate(() => !!document.querySelector('.opt.right'))) break; }
      await p.waitForTimeout(450); await p.mouse.click(195, 300); await p.waitForTimeout(600);
    }
    return maxQ;
  };
  const C = await p.evaluate(n => ({ intro: CH[n].intro, chal: CH[n].chal, ids: CH[n].figs.map(F => F.id) }), N);
  await p.evaluate(n => { save.ch = n; persist(); go('map'); }, N); await p.waitForTimeout(600);
  /* juega una lección paso a paso: toca las partes, cuenta, arma, responde y pulsa «Siguiente» */
  const leccion = async id => {
    await p.evaluate(i => go('lesson', { id: i }), id); await p.waitForTimeout(500);
    const t0 = Date.now(); let antes = '', pegado = 0;
    for (let st = 0; st < 16; st++) {
      if (await p.evaluate(() => cur.name) !== 'lesson') break;
      // si el paso no cambia en dos vueltas seguidas, la lección quedó pegada: se deja (y sale «false»)
      const firma = await p.evaluate(() => (document.querySelector('.screen')?.innerText || '') + document.querySelectorAll('.progress i.done, .progress i.now').length);
      if (firma === antes && ++pegado >= 2) { require('fs').mkdirSync(__dirname + '/capturas', { recursive: true }); await p.screenshot({ path: `${__dirname}/capturas/partida-pegada-${id}.jpg`, type: 'jpeg', quality: 60 }); break; } if (firma !== antes) pegado = 0; antes = firma;
      for (const e of await p.$$('.pl')) await e.click({ timeout: 800 }).catch(() => { });
      for (const e of await p.$$('.stepbody button.btn:not([disabled])')) { await e.click({ timeout: 800 }).catch(() => { }); await p.waitForTimeout(700); } // capítulo 3: «Agrupar de 10 en 10» y otros botones del paso
      const nmu = (await p.$$('.mu')).length; // capítulo 6: tocar los clips en orden
      for (let i = 0; i < nmu; i++) { await p.evaluate(i => document.querySelector(`.mu[data-i="${i}"]`)?.dispatchEvent(new MouseEvent('click', { bubbles: true })), i); await p.waitForTimeout(60); }
      if (nmu) await p.waitForTimeout(600);
      if (await armar()) await p.waitForTimeout(600); // capítulo 4: pasos de armar
      // capítulo 6: «Mira aquí» (el marco acepta el toque recién cuando Poli termina): se toca cada marco hasta terminar
      for (let k = 0; k < 60 && await p.$('.mira-on'); k++) {
        await p.evaluate(() => { const b = [...document.querySelectorAll('.mbox:not(.got)')].pop(); b && b.click(); }); await p.waitForTimeout(400);
      }
      if (await p.$('.qwrap.tapq') && await tapAns()) await p.waitForTimeout(600); // capítulo 6: tocar en el dibujo
      for (const o of await p.$$('.opt')) { await o.click({ timeout: 800 }).catch(() => { }); if (await p.evaluate(() => !document.querySelector('#action')?.disabled)) break; }
      await p.waitForTimeout(500); await p.click('#action', { timeout: 1500 }).catch(() => { }); await p.waitForTimeout(300);
    }
    leccion.seg = Math.round((Date.now() - t0) / 1000);
    return p.evaluate(i => !!prog(i).lesson, id);
  };
  await leccion(C.intro);
  out.push('lección de inicio completa: ' + await p.evaluate(i => !!prog(i).lesson, C.intro) + ' · estrellas ' + await p.evaluate(n => chStars(n), N));
  for (const id of C.ids) {
    const hecha = await leccion(id); out.push(`${id} lección: ${hecha}` + (hecha ? '' : ` (quedó en un paso que no supo resolver; ${leccion.seg} s)`));
    if (!hecha) await p.evaluate(i => { prog(i).lesson = true; persist(); }, id); // sigue con los juegos igual
    for (const k of ['g1', 'g2']) {
      await p.evaluate(([i, k]) => go('game', { id: i, k }), [id, k]); await p.waitForTimeout(400);
      await play(12); await p.waitForTimeout(800); // juega hasta que el juego termina (hay juegos de 5 y de 6 preguntas)
      out.push(`${id} ${k}: ${await p.evaluate(([i, k]) => !!prog(i)[k], [id, k])}`);
    }
  }
  await p.evaluate(n => go('challenge', { ch: n }), N); await p.waitForTimeout(400);
  await play(await p.evaluate(n => CH[n].chalN || 8, N)); await p.waitForTimeout(900);
  out.push(`Gran Desafío ${N} estrellas: ` + await p.evaluate(k => save[k], C.chal));
  out.push('estrellas: ' + await p.evaluate(() => totalStars() + ' de ' + maxStars()) + ' · stickers ' + await p.evaluate(() => stickerCount() + ' de ' + stickerMax()) + ' · rango ' + await p.evaluate(() => rankOf()));
  out.push('respaldo conserva desafío: ' + await p.evaluate(k => restoreFrom({ app: 'aprende-con-poli', perfiles: [JSON.parse(JSON.stringify(save))] })[0][k], C.chal));
  console.log(out.join('\n')); await b.close();
})();
