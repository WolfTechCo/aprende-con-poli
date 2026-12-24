const { chromium } = require('playwright');
(async () => {
  await require('./servidor')(); // enciende solo el servidor local si no está andando
  const b = await chromium.launch(), p = await b.newPage(); const errs = [];
  p.on('pageerror', e => errs.push(e.message));
  await p.goto('http://127.0.0.1:8766/'); await p.waitForTimeout(500);
  const r = await p.evaluate(() => {
    const keys = Object.keys(N_TOPIC).filter(k => /^m[s2e5]_|^p[cf]_|^vtoca$|^(ca|fe|re|ti|ob|cm|pk|pn|pe)_/.test(k)), out = {};
    const twoOk = new Set(['re_ampm', 'cm_um', 'cm_metro', 'ob_comp', 'pn_crece', 'pe_mira', 'pe_kg', 'pe_estima', 'cm_aprox', 'cm_clar']); // preguntas de 2 opciones (AM o PM, cm o m, más o menos de 1 metro, cuál de los dos)
    const txt = h => String(h).replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
    for (const k of keys) {
      let bad = 0, ex = '';
      for (let i = 0; i < 3000; i++) {
        const q = NQ[k](), oks = q.opts.filter(o => o.ok), hs = q.opts.map(o => o.html);
        const nums = q.opts.map(o => o.html).filter(h => typeof h === 'number');
        let prob = '';
        if (oks.length !== 1) prob = 'correctas=' + oks.length;
        else if (new Set(hs.map(String)).size !== hs.length) prob = 'repetidas';
        else if (q.opts.length !== 3 && !(twoOk.has(k) && q.opts.length === 2)) prob = 'opciones=' + q.opts.length;
        else if (/undefined|NaN/.test(txt(q.prompt) + (q.voice || '') + hs.map(txt).join('') + (q.shape || ''))) prob = 'undefined';
        /* se muestra solo lo que se pregunta (dueña, 02-12 y 24-12): una niña o un metro al lado son otras medidas y confunden */
        else if (/mo-(nino|metro)\b/.test((q.shape || '') + hs.join(''))) prob = 'otra medida al lado (niña o metro)';
        else if (nums.some(v => !Number.isInteger(v) || v <= 0 || v > 100)) prob = 'numero fuera ' + nums;
        else if (/[·]/.test((q.voice || '') + q.opts.map(o => (o.say || '') + (o.hint || '')).join(''))) prob = 'voz con punto';
        else { // nunca la multiplicación dada vuelta como opción incorrecta
          const exs = hs.map(txt).filter(t => /^\d+ ?· ?\d+$/.test(t)).map(t => t.split('·').map(s => +s.trim()));
          const right = txt(oks[0].html);
          if (/·/.test(right)) { const [a, c] = right.split('·').map(s => +s.trim()); if (a !== c && exs.some(([x, y]) => x === c && y === a)) prob = 'dada vuelta'; }
        }
        if (prob) { bad++; ex = prob + ' :: ' + txt(q.prompt) + ' | ' + hs.map(txt).join(' / '); }
      }
      out[k] = bad ? `${bad} malas, ej: ${ex}` : 'ok';
    }
    return out;
  });
  console.log(JSON.stringify(r, null, 1)); console.log('errores', errs);
  await b.close();
})();
