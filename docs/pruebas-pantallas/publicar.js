/* Publicar en PRUEBAS con un solo comando (pendiente 21). Uso, desde cualquier carpeta:
     node docs/pruebas-pantallas/publicar.js 3.6.16 "Qué cambia (para el mensaje del commit)"
     opciones: --sin-revisar (salta revisar.js y actualizar.js) · --pruebas=<carpeta> (por defecto ../aprende-con-poli-pruebas)
               --no-esperar (no espera a que GitHub termine de publicar)
   Antes: escribir a mano la entrada «## X.Y.Z — AAAA-MM-DD» arriba en CHANGELOG.md (la herramienta le pone «(archivos vNN)»).
   Hace, en orden (y se detiene con un mensaje claro si algo falla):
     1. Sube la versión en los 3 lugares de la app: ?v= de index.html, VERSION de sw.js (+1) y APP_VER de js/actualiza.js.
     2. Revisa: revisar.js rápido con todos los capítulos y actualizar.js (los dos deben decir PASA).
     3. Commit con todo lo pendiente en la rama actual de la app y push.
     4. Pasa a pruebas los commits de esta rama que aún no están en el `main` de pruebas (cherry-pick -x), resolviendo los
        choques de siempre (index.html y sw.js: se queda con lo de pruebas y pone la versión nueva); otro choque → se detiene.
     5. Push al `main` de pruebas y espera a que GitHub termine de publicar la página (pages build and deployment).
   No pasa nada a producción: eso sigue siendo un Pull Request que une la dueña. */
const { execSync, spawnSync } = require('child_process');
const fs = require('fs'), path = require('path');
const APP = path.join(__dirname, '..', '..');
const args = process.argv.slice(2), opt = n => args.find(a => a.startsWith('--' + n));
const [ver, msg = ''] = args.filter(a => !a.startsWith('--'));
const PRU = path.resolve(APP, (opt('pruebas=') || '').split('=')[1] || '../aprende-con-poli-pruebas');
const sh = (c, cwd = APP) => execSync(c, { cwd, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim();
const paso = t => console.log(`\n▶ ${t}`);
const alto = t => { console.error(`\n✋ ${t}`); process.exit(1); };
const leer = f => fs.readFileSync(path.join(APP, f), 'utf8'), escribir = (f, s) => fs.writeFileSync(path.join(APP, f), s);
const COAUTOR = process.env.POLI_FIRMA || ''; // líneas finales del commit (por ejemplo Co-Authored-By y Claude-Session)

if (!/^\d+\.\d+\.\d+$/.test(ver || '')) alto('Falta la versión X.Y.Z. Ejemplo: node docs/pruebas-pantallas/publicar.js 3.6.16 "Arreglo del toque"');
if (!fs.existsSync(path.join(PRU, '.git'))) alto(`No encuentro el repositorio de pruebas en ${PRU} (usa --pruebas=<carpeta>)`);

/* versión de archivos dentro de index.html y sw.js de una carpeta */
const versionesDe = dir => ({ v: [...new Set((fs.readFileSync(path.join(dir, 'index.html'), 'utf8').match(/\?v=(\d+)/g) || []))], sw: (fs.readFileSync(path.join(dir, 'sw.js'), 'utf8').match(/const VERSION = 'v(\d+)'/) || [])[1] });
const ponerVersion = (dir, n) => {
  const ix = path.join(dir, 'index.html'), sw = path.join(dir, 'sw.js');
  fs.writeFileSync(ix, fs.readFileSync(ix, 'utf8').replace(/\?v=\d+/g, `?v=${n}`));
  fs.writeFileSync(sw, fs.readFileSync(sw, 'utf8').replace(/const VERSION = 'v\d+'/, `const VERSION = 'v${n}'`));
};

(async () => {
  /* 1. versión */
  paso('1 · Versión');
  const rama = sh('git rev-parse --abbrev-ref HEAD');
  if (rama === 'main') alto('Estás en main de la app: trabaja en una rama (la de la sesión).');
  const ant = versionesDe(APP);
  if (ant.v.length !== 1 || ant.v[0] !== `?v=${ant.sw}`) alto(`index.html (${ant.v.join(' ')}) y sw.js (v${ant.sw}) no coinciden: revísalos antes.`);
  // con el commit de pruebas más nuevo también: la versión nueva debe ser mayor que la de los dos
  sh('git fetch -q origin main', PRU);
  const swPru = (sh('git show origin/main:sw.js', PRU).match(/const VERSION = 'v(\d+)'/) || [])[1] || 0;
  // se calcula desde lo publicado (main de producción y de pruebas), así correrlo de nuevo da la misma versión
  sh('git fetch -q origin main');
  const swProd = (sh('git show origin/main:sw.js').match(/const VERSION = 'v(\d+)'/) || [])[1] || 0;
  const n = Math.max(+swProd, +swPru) + 1;
  let ch = leer('CHANGELOG.md');
  const cab = ch.match(/^## (\d+\.\d+\.\d+)[^\n]*/m);
  if (!cab || cab[1] !== ver) alto(`La primera entrada de CHANGELOG.md es «${cab ? cab[0] : '—'}». Escribe arriba «## ${ver} — ${new Date().toISOString().slice(0, 10)}» con lo que cambia.`);
  ch = ch.replace(cab[0], cab[0].replace(/\s*\(archivos v\d+[^)]*\)/, '') + ` (archivos v${n})`); escribir('CHANGELOG.md', ch);
  ponerVersion(APP, n);
  escribir('js/actualiza.js', leer('js/actualiza.js').replace(/const APP_VER = '[^']*'/, `const APP_VER = '${ver}'`));
  console.log(`  ${ver} · archivos v${n} (producción tiene v${swProd}, pruebas v${swPru})`);

  /* 2. revisión */
  if (!opt('sin-revisar')) {
    paso('2 · Revisión (revisar.js rápido, todos los capítulos, y actualizar.js)');
    for (const [script, a] of [['revisar.js', ['rapido', 'todos']], ['actualizar.js', []]]) {
      const r = spawnSync('node', [path.join(__dirname, script), ...a], { cwd: __dirname, encoding: 'utf8', timeout: 900000 });
      const salida = (r.stdout || '') + (r.stderr || '');
      // fallas ya anotadas como pendientes (fallas-conocidas.txt) no detienen; cualquier otra sí
      const conocidas = new Set(fs.readFileSync(path.join(__dirname, 'fallas-conocidas.txt'), 'utf8').split('\n').map(l => l.replace(/#.*/, '').trim().replace(/\s+/g, ' ')).filter(Boolean));
      const fallas = salida.split('\n').filter(l => l.startsWith('FALLA')), nuevas = fallas.filter(l => !conocidas.has(l.split(/\s+/).slice(1, 3).join(' ')));
      const resumen = salida.split('\n').filter(l => /^(NO PASA|PASA)|ERROR/.test(l));
      console.log('  ' + [...nuevas, ...resumen].slice(-8).join('\n  ') + (fallas.length > nuevas.length ? `\n  (${fallas.length - nuevas.length} fallas ya conocidas, en fallas-conocidas.txt)` : ''));
      const malo = script === 'revisar.js' ? nuevas.length > 0 || /ERROR|error de la app/.test(salida) || !resumen.length : r.status !== 0 || !/PASA/.test(salida) || /NO PASA/.test(salida);
      if (malo) alto(`${script} no pasa: arréglalo y vuelve a correr publicar.js (la versión ya quedó puesta; se vuelve a calcular igual).`);
    }
  } else paso('2 · Revisión saltada (--sin-revisar)');

  /* 3. commit y push de la app */
  paso(`3 · Commit y push en la rama ${rama} de la app`);
  sh('git add -A');
  const titulo = `${ver}: ${msg || 'publicar en pruebas'} (archivos v${n})`;
  if (sh('git status --porcelain')) {
    fs.writeFileSync(path.join(__dirname, '.msg'), titulo + (COAUTOR ? `\n\n${COAUTOR}` : ''));
    sh(`git commit -q -F "${path.join(__dirname, '.msg')}"`); fs.unlinkSync(path.join(__dirname, '.msg'));
  }
  sh(`git push -q -u origin ${rama}`);
  console.log('  ' + sh('git log --oneline -1'));

  /* 4. pasar a pruebas los commits de la rama que faltan */
  paso('4 · Pasar a pruebas');
  if (sh('git status --porcelain', PRU)) alto(`El repositorio de pruebas (${PRU}) tiene cambios sin guardar: revísalo antes.`);
  sh('git checkout -q main', PRU); sh('git merge -q --ff-only origin/main', PRU);
  sh(`git fetch -q "${APP}" ${rama}`, PRU);
  const enApp = sh(`git rev-list --reverse --no-merges origin/main..${rama}`).split('\n').filter(Boolean);
  const logPru = sh('git log -400 --format=%B%x00', PRU);
  const titulos = new Set(logPru.split('\0').map(b => b.trim().split('\n')[0]));
  const faltan = enApp.filter(c => !logPru.includes(`cherry picked from commit ${c}`) && !titulos.has(sh(`git log -1 --format=%s ${c}`)));
  if (!faltan.length) console.log('  (no hay commits nuevos que pasar)');
  for (const c of faltan) {
    const r = spawnSync('git', ['cherry-pick', '-x', c], { cwd: PRU, encoding: 'utf8' });
    if (r.status !== 0) {
      const choques = sh('git diff --name-only --diff-filter=U', PRU).split('\n').filter(Boolean);
      const raros = choques.filter(f => !['index.html', 'sw.js', 'CLAUDE.md'].includes(f));
      if (raros.length) { spawnSync('git', ['cherry-pick', '--abort'], { cwd: PRU }); alto(`Choque en ${raros.join(', ')} al pasar ${c.slice(0, 7)}: hay que resolverlo a mano.`); }
      sh('git checkout --ours index.html sw.js', PRU); // lo de pruebas (etiqueta 🧪, prefijo pruebas-poli-) se mantiene
      if (choques.includes('CLAUDE.md')) { sh('git checkout --ours CLAUDE.md', PRU); sh('git add CLAUDE.md', PRU); } // pruebas tiene el suyo, corto
      ponerVersion(PRU, n); sh('git add index.html sw.js', PRU);
      sh('git -c core.editor=true cherry-pick --continue', PRU);
    }
    console.log('  + ' + sh('git log --oneline -1', PRU));
  }
  // la versión de pruebas queda igual a la de la app (aunque no haya habido choque)
  const vp = versionesDe(PRU);
  if (vp.v.length !== 1 || vp.v[0] !== `?v=${n}` || vp.sw !== String(n)) {
    ponerVersion(PRU, n); sh('git add index.html sw.js', PRU);
    sh(`git commit -q -m "Pruebas: archivos v${n}"`, PRU);
  }
  const appVerPru = (fs.readFileSync(path.join(PRU, 'js/actualiza.js'), 'utf8').match(/const APP_VER = '([^']*)'/) || [])[1];
  if (appVerPru !== ver) alto(`En pruebas APP_VER quedó en ${appVerPru}, no en ${ver}: revisa js/actualiza.js de pruebas.`);
  if (!/pruebas-poli-/.test(fs.readFileSync(path.join(PRU, 'sw.js'), 'utf8'))) alto('El sw.js de pruebas perdió el prefijo pruebas-poli-: revisa antes de subir.');

  /* 5. subir y esperar a GitHub */
  paso('5 · Push al main de pruebas');
  sh('git push -q origin main', PRU);
  const sha = sh('git rev-parse HEAD', PRU);
  console.log(`  ${sha.slice(0, 7)} subido`);
  if (!opt('no-esperar')) {
    process.stdout.write('  esperando a GitHub Pages');
    const repo = (sh('git remote get-url origin', PRU).match(/github\.com[/:]([^/]+\/[^/.]+)/) || [])[1];
    let estado = '';
    for (let i = 0; i < 40 && !/completed/.test(estado); i++) {
      await new Promise(r => setTimeout(r, 15000)); process.stdout.write('.');
      try { estado = sh(`gh api "repos/${repo}/actions/runs?per_page=10" --jq '.workflow_runs[] | select(.head_sha=="${sha}") | .status + " " + (.conclusion // "")'`).split('\n')[0] || ''; } catch (e) { estado = 'sin acceso'; break; }
    }
    console.log(`\n  GitHub Pages: ${estado || 'no se vio terminar (revisar después)'}`);
  }
  console.log(`\n✅ Pruebas en ${ver} (archivos v${n}). La app de pruebas se actualiza sola al abrirla.`);
})().catch(e => alto(e.stderr || e.message));
