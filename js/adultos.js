'use strict';
/* =========================================================
   Rincón de adultos (entrega 2): un solo lugar para todo lo de los adultos.
   - Se entra con un candado: una multiplicación de las tablas del 6 al 9, distinta cada vez y sin repetir la anterior;
     3 intentos y vuelve a donde estaba. Protege de la niña o el niño, no de un adulto.
   - Sobrio y sin Poli: los avisos van escritos en la pantalla (#aMsg).
   - Tablet y PC: lista de secciones a la izquierda y el detalle a la derecha. Celular: lista → sección (‹ vuelve a la lista).
   - Secciones: Jugadores (crear, nombre, niña/niño, temas del Repaso, borrar) · Avance de todos · Novedades · Respaldo ·
     Instalar · Ayúdanos a mejorar · Recorridos.
   - cur: { ok, sec, edit (id del jugador abierto), add (formulario de jugador nuevo), from (a dónde vuelve) }
   ========================================================= */
const ASECS = [
  ['kids', '👪', 'Jugadores', 'Crear, nombre, temas del Repaso, borrar'],
  ['all', '📊', 'Avance de todos', 'Cómo va cada niño o niña'],
  ['news', '🔔', 'Novedades', 'Lo nuevo de la app'],
  ['backup', '💾', 'Respaldo', 'Guardar o cargar el progreso'],
  ['install', '📲', 'Instalar la app', 'Ícono en la pantalla y sin internet'],
  ['opinion', '⭐', 'Ayúdanos a mejorar', 'Opinión y reporte anónimo'],
  ['help', '🧭', 'Ayuda', 'Recorrido del mapa y guía de este rincón'],
];
/* «Instalar la app» no aparece si ya está instalada (dueña, 01-12: era redundante) */
const aSecs = () => ASECS.filter(s => s[0] !== 'install' || !appInstalled());
const aNarrow = () => innerWidth < 700;
/* ‹ en el Rincón: en celular, desde una sección vuelve a la lista; si no, a donde estaba (sin jugadores, a la portada) */
function adultBack() {
  if (cur.ok && cur.sec && aNarrow()) return ['adultos', { ok: true, from: cur.from }];
  const to = cur.from || 'map';
  return !root.cur && to !== 'welcome' ? ['welcome'] : [to];
}
/* trabajar con el progreso de cualquier jugador (no solo el que está jugando) */
function withProfile(id, fn) {
  if (id === root.cur) { const r = fn(save); persist(); return r; }
  const keep = save; save = loadProfile(id);
  try { const r = fn(save); root.profiles[id] = save; return r; } finally { save = keep; persist(); }
}
const peek = (id, fn) => { const keep = save; save = id === root.cur ? save : loadProfile(id); try { return fn(save); } finally { save = keep; } };
const nameTaken = (nm, except) => root.order.some(id => id !== except && root.profiles[id].name.toLowerCase() === nm.toLowerCase());
const aEsc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const aGo = (p = {}) => { const { from } = cur; go('adultos', { ok: true, from, ...p }); };
function aMsg(t, bad) { const m = $('#aMsg'); if (!m) return; m.textContent = t; m.className = 'amsg ' + (bad ? 'bad' : 'ok'); m.hidden = false; clearTimeout(aMsg.t); aMsg.t = setTimeout(() => { m.hidden = true; }, 4000); }
/* confirmación dentro de la app (sin confirm() del navegador) */
function aConfirm(text, yes, fn) {
  const m = document.createElement('div'); m.className = 'modal aconf';
  m.innerHTML = `<div class="acard" role="alertdialog" aria-label="Confirmar"><p>${text}</p><div class="agrow"><button class="btn sm danger" id="cYes">${yes}</button><button class="btn sm ghost" id="cNo">Cancelar</button></div></div>`;
  $('#app').append(m);
  $('#cNo', m).onclick = () => { sfx.pop(); m.remove(); };
  m.onclick = e => { if (e.target === m) m.remove(); };
  $('#cYes', m).onclick = () => { m.remove(); fn(); };
}

/* ---------- candado ---------- */
let gatePrev = '';
function adultGate() {
  let a, b; do { a = rnd(6, 9); b = rnd(6, 9); } while (`${a}x${b}` === gatePrev || `${b}x${a}` === gatePrev); gatePrev = `${a}x${b}`;
  frame(`<div class="agate"><div class="acard"><span class="alock">${ICO.lock}</span><h2>Solo para adultos</h2>
    <p>Para entrar, resuelve:</p><p class="aq">${a} × ${b} = ?</p>
    <div class="agrow"><input id="ag" type="text" inputmode="numeric" maxlength="3" autocomplete="off" aria-label="Respuesta"><button class="btn sm" id="ago">Entrar</button></div>
    <p class="anote" id="amsg" aria-live="polite"></p></div></div>`, 'fill');
  let tries = 0;
  const tryIt = () => {
    if (+$('#ag').value.trim() === a * b) { sfx.ok(); return cur.elige ? go('avance', { ch: cur.elige, elige: true, ok: true }) : go('adultos', { ...cur, ok: true }); } // (elige: temas del Repaso, dentro de Mi avance)
    sfx.bad(); tries++; $('#ag').value = '';
    $('#amsg').textContent = tries >= 3 ? 'Esta parte es para adultos.' : 'No es correcto. Intenta otra vez.';
    if (tries >= 3) { $('#ago').disabled = true; setTimeout(() => { if (cur.name === 'adultos' && !cur.ok) { const t = adultBack(); go(t[0], t[1] || {}); } }, 1300); }
  };
  $('#ago').onclick = tryIt;
  $('#ag').onkeydown = e => { if (e.key === 'Enter') tryIt(); };
  setTimeout(() => $('#ag')?.focus(), 50);
}

/* ---------- secciones ---------- */
function kidRow(id) {
  const p = root.profiles[id], open = cur.edit === id, nm = aEsc(p.name);
  const { st, learned, off } = peek(id, s => ({ st: totalStars(), learned: TOPICS.filter(T => T.learned()), off: new Set(s.repasoOff || []) }));
  return `<div class="krow ${open ? 'open' : ''}" data-id="${id}"><div class="khead"><span class="kav" style="--k:${kidColor(p.name)}">${nm[0] || '?'}</span><b>${nm}${id === root.cur ? ' <em>jugando</em>' : ''}</b>
      <span class="kg">${p.g === 'o' ? '👦 Niño' : p.g === 'a' ? '👧 Niña' : ''}</span><span class="kst">★ ${st}</span><button class="btn sm ghost" data-ed="${id}">${open ? 'Listo' : 'Editar'}</button></div>
    ${open ? `<div class="kedit">
      <div class="krowf"><label>Nombre <input class="kname" value="${nm}" maxlength="14" autocomplete="off"></label><button class="btn sm ghost" data-ren>Cambiar</button></div>
      <div class="kseg" role="group" aria-label="Niña o niño"><button data-g="a" class="${p.g === 'a' ? 'on' : ''}">👧 Niña</button><button data-g="o" class="${p.g === 'o' ? 'on' : ''}">👦 Niño</button></div>
      <p class="klbl">Temas del Repaso del día <small>(solo los ya aprendidos)</small></p>
      <div class="kreps">${Object.keys(CH).map(k => `<div class="kgr"><b>${k} · ${CH[k].nm}</b><div>${TOPICS.filter(T => T.ch === +k).map(T => { const L = learned.includes(T); return `<label class="${L ? '' : 'dis'}"><input type="checkbox" data-t="${T.id}" ${L && !off.has(T.id) ? 'checked' : ''} ${L ? '' : 'disabled'}><span>${T.name}</span></label>`; }).join('')}</div></div>`).join('')}</div>
      <div class="kfoot"><button class="btn sm danger" data-del>🗑️ Borrar a ${nm}</button></div></div>` : ''}</div>`;
}
const SECBODY = {
  kids: () => `<h3>Jugadores <small>${root.order.length} de ${MAXPROFILES}</small></h3>
    ${root.order.length ? '' : '<p>Aún no hay jugadores. Crea el primero.</p>'}${root.order.map(kidRow).join('')}
    ${cur.add ? `<div class="krow open knew"><div class="kedit"><div class="krowf"><label>Nombre <input class="kname" id="nName" maxlength="14" autocomplete="off" placeholder="Nombre"></label></div>
      <div class="kseg" role="group" aria-label="Niña o niño"><button data-ng="a">👧 Niña</button><button data-ng="o">👦 Niño</button></div>
      <div class="kfoot"><button class="btn sm ghost" id="nCancel">Cancelar</button><button class="btn sm green" id="nOk">Crear jugador</button></div></div></div>`
      : root.order.length < MAXPROFILES ? '<button class="btn sm green addk" id="bNew">+ Nuevo jugador</button>' : '<p class="anote">Máximo 6 jugadores en este dispositivo.</p>'}`,
  all: () => `<h3>Avance de todos</h3>${root.order.length ? root.order.map(id => peek(id, s => {
    const sts = Object.values(s.stats || {}), last = Math.max(0, ...sts.map(x => x.last || 0)), t = s.today && s.today.d === dayKey() ? s.today : null;
    const rows = TOPICS.filter(T => T.learned()).map(T => { const st = s.stats?.[T.id], p = pctOf(st);
      return `<div class="arow2"><span>${T.name}</span>${st ? `<span class="abar"><i style="width:${Math.max(4, p)}%;background:${p >= 70 ? 'var(--good)' : '#ff8a3d'}"></i></span><b>${p} %</b><small>${st.n} resp. · ${ago(st.last)}</small>` : '<small class="anone">sin práctica aún</small>'}</div>`; }).join('');
    return `<div class="allkid"><div class="khead"><span class="kav" style="--k:${kidColor(s.name)}">${aEsc(s.name)[0]}</span><b>${aEsc(s.name)}</b><span class="kst">★ ${totalStars()} de ${maxStars()}</span></div>
      <p class="asum2">Último uso: <b>${ago(last)}</b> · Hoy: <b>${t ? `${t.n} respuestas, ${Math.round(100 * t.ok / t.n)} % a la primera` : 'sin práctica'}</b> · Racha: <b>${streakInfo().cur} ${streakInfo().cur === 1 ? 'día' : 'días'}</b> · Medallas: <b>${medalsEarned().length} de ${MEDALS.length}</b></p>
      ${rows || '<p class="anote">Aún no aprende ningún tema.</p>'}</div>`;
  })).join('') + '<p class="anote">El porcentaje considera las últimas 20 respuestas de cada tema, a la primera (juegos, Repaso y desafíos). Bajo 70 % sale en naranjo: el Repaso del día le da más preguntas de ese tema.</p>' : '<p>Aún no hay jugadores.</p>'}`,
  /* novedades a la vista (dueña, 01-12: antes era un texto y un botón para ir a otra pantalla) */
  news: () => { try { localStorage.setItem(NEWSKEY, APPVER); } catch (e) { }
    return `<h3>Novedades</h3>${NEWS.map((n, i) => `<div class="ncard ${i ? '' : 'top'}"><div class="nhead"><span class="ndate">${fmtDate(n.date)}</span>${i ? '' : '<span class="nnew">Lo más nuevo</span>'}</div>${newsItems(n.items)}</div>`).join('')}
    <p class="anote">Aprende con Poli es gratis, sin publicidad y sin cuentas. El progreso se queda en este dispositivo.</p>`; },
  backup: () => { let undo = null; try { undo = JSON.parse(localStorage.getItem(UNDO_KEY) || 'null'); } catch (e) { }
    const L = lastLoad, li = (t, a) => a.length ? `<li>${t}: <b>${aEsc(a.join(', '))}</b></li>` : '';
    const share = canShareFile(new File(['{}'], 'r.txt', { type: 'text/plain' })), ios = /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1), android = /Android/i.test(navigator.userAgent);
    return `<h3>Respaldo del progreso</h3><p>Sirve para pasar el progreso de todos los jugadores a otro aparato, o para tener una copia por si se borran los datos del navegador.</p>
    <div class="bkgrid">
    <div class="bkbox"><h4>1 · Guardar respaldo</h4>
      <p>Crea un archivo con el progreso de todos los jugadores de este aparato.</p>
      <p>${share ? 'Se abre el menú del aparato para <b>enviarlo o guardarlo</b> donde quieras: WhatsApp, correo, Drive o «Guardar en Archivos».' : 'Se descarga a la carpeta <b>Descargas</b> de este aparato. Desde ahí lo puedes enviar por correo o subir a Drive.'}</p>
      ${ios ? '<p class="bktip">En iPhone, para cargarlo después en otro iPhone, elige <b>«Guardar en Archivos»</b> o envíalo y guárdalo en Archivos al recibirlo.</p>' : ''}
      <button class="btn sm green" id="bSave" ${root.order.length ? '' : 'disabled'}>Guardar respaldo</button></div>
    <div class="bkbox"><h4>2 · Cargar respaldo</h4>
      <p>En el aparato que recibe, toca el botón y elige el archivo. <b>No se borra a nadie:</b> se agregan o actualizan jugadores, y tú eliges con cuál quedarte si hay uno repetido.</p>
      <p>El progreso queda guardado <b>dentro de la app</b> (lo ves en «Jugadores» y en la portada). Después puedes borrar el archivo.</p>
      ${ios ? '<p class="bktip">En iPhone: el archivo debe estar en la app <b>Archivos</b> (si te llegó por WhatsApp o correo, ábrelo, toca compartir y «Guardar en Archivos»). Carga el respaldo en el mismo lugar donde juega el niño o la niña: el ícono de la pantalla de inicio y Safari guardan por separado.</p>' : android ? '<p class="bktip">En Android: elige el archivo desde Descargas o desde lo que bajaste de WhatsApp o del correo.</p>' : ''}
      <button class="btn sm ghost" id="bLoad">Cargar respaldo</button><input type="file" id="fLoad" accept=".json,.txt,application/json,text/plain" hidden></div>
    </div>
    ${IS_PRUEBAS ? '<p class="anote">La app final y la de pruebas 🧪 guardan el progreso por separado; un respaldo de una se puede cargar en la otra.</p>' : ''}
    ${L ? `<div class="bksum"><b>Lo que pasó al cargar:</b><ul>${li('Se agregó', L.added)}${li('Se actualizó con el respaldo', L.updated)}${li('Se agregó con otro nombre', L.renamed)}${li('Se mantuvo sin cambios', L.kept)}</ul></div>` : ''}
    ${undo ? `<div class="pbtns"><button class="btn sm ghost" id="bUndo">↩️ Deshacer la carga del ${aEsc(new Date(undo.t).toLocaleDateString('es-CL'))}</button></div>` : ''}`; },
  install: () => { const installed = matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
    return `<h3>Instalar la app</h3>${installed ? '<p><b>✓ La app ya está instalada en este dispositivo.</b> Funciona sin internet.</p>'
      : `${installPrompt ? '<div class="pbtns"><button class="btn sm gold" id="bInst">Instalar app</button></div>' : ''}${INSTALL_STEPS}<p class="anote">También se puede seguir usando desde el link.</p>`}`; },
  opinion: () => `<h3>Ayúdanos a mejorar</h3><p>¿Te gusta Aprende con Poli? Cuéntanos qué tanto la recomendarías. El reporte <b>no lleva nombres</b> y nada se envía solo: tú decides si lo compartes.</p>
    <div class="rate" id="rate" role="slider" tabindex="0" aria-label="Recomendación de 0,5 a 5 estrellas" aria-valuemin="0.5" aria-valuemax="5" aria-valuenow="0">${[1, 2, 3, 4, 5].map(i => `<span class="rs" data-i="${i}"><i class="rbg">★</i><i class="rfg">★</i></span>`).join('')}<b id="rval"></b></div>
    <textarea id="fbText" maxlength="300" rows="2" placeholder="¿Quieres contarnos algo más? (opcional)" aria-label="Comentario opcional"></textarea>
    <p class="fbhint">Esto es lo que se compartiría:</p><textarea id="fbRep" readonly rows="6" aria-label="Reporte que se compartiría"></textarea>
    <div class="pbtns">${FEEDBACK_MAIL ? '<button class="btn sm gold" id="bFbMail">Enviar por correo</button>' : ''}<button class="btn sm green" id="bFbCopy">Copiar reporte</button><button class="btn sm ghost" id="bFbFile">Guardar archivo</button></div>`,
  /* ayuda (antes «Recorridos»): el recorrido del mapa y una guía corta de este rincón, que no tiene recorrido (es sobrio) */
  help: () => `<h3>Ayuda</h3><div class="splitrow"><p><b>Versión ${typeof APP_VER !== 'undefined' ? APP_VER : ''}</b>${typeof APP_FILES !== 'undefined' && APP_FILES ? ` <small>(archivos v${APP_FILES})</small>` : ''}<br><small id="actMsg">La app se actualiza sola cuando hay una versión nueva.</small></p><button class="btn sm ghost" id="bAct">🔄 Buscar actualización</button></div>
    <div class="splitrow"><p><b>Recorrido del mapa:</b> Poli muestra los capítulos, las islas, el menú «+» y las estrellas.</p><button class="btn sm ghost" id="bTourMap" ${root.cur ? '' : 'disabled'}>🧭 Ver recorrido</button></div>
    <h3>Qué hay en este rincón</h3><ul class="aguide">${aSecs().filter(x => x[0] !== 'help').map(([, e, t, d]) => `<li><span class="ae">${e}</span><span><b>${t}</b><small>${d}</small></span></li>`).join('')}</ul>
    <p class="anote">El rincón tiene candado para que solo entren adultos. Nada de lo que hay aquí sale del dispositivo.</p>`,
};

function viewAdultos() {
  if (!cur.ok) return adultGate();
  const narrow = aNarrow(), sec = aSecs().some(s => s[0] === cur.sec) ? cur.sec : narrow ? '' : 'kids';
  const nav = `<nav class="anav">${aSecs().map(([k, e, t, s]) => `<button class="${k === sec ? 'on' : ''}" data-sec="${k}"><span class="ae">${e}</span><span class="at"><b>${t}</b>${narrow ? `<small>${s}</small>` : ''}</span>${narrow ? '<span class="chev">›</span>' : ''}</button>`).join('')}</nav>`;
  const el = frame(`<div class="adult ${narrow ? 'narrow' : ''} ${narrow && sec ? 'detail' : ''}">${narrow && sec ? '' : nav}${sec ? `<section class="apanel" id="ap-${sec}">${SECBODY[sec]()}</section>` : ''}</div>
    <p class="amsg" id="aMsg" role="status" hidden></p>`, 'fill');
  if (narrow && sec) $('#title').textContent = aSecs().find(s => s[0] === sec)[2];
  $('#btnBack').hidden = false;
  $$('[data-sec]', el).forEach(b => b.onclick = () => aGo({ sec: b.dataset.sec }));
  // la campana de novedades también está aquí (como en la portada)
  $('#barSlot2').innerHTML = '';
  ({ kids: wireKids, backup: wireBackup, opinion: wireOpinion,
    install: () => { if ($('#bInst')) $('#bInst').onclick = () => askInstall(() => aGo({ sec: appInstalled() ? 'kids' : 'install' })); },
    help: () => { if ($('#bTourMap')) $('#bTourMap').onclick = () => { sfx.pop(); startMapTour(() => go('map')); };
      /* buscar actualización: si hay, se aplica aquí mismo (el Rincón es un momento seguro); si no, avisa que está al día */
      if ($('#bAct')) $('#bAct').onclick = () => { sfx.pop(); const m = $('#actMsg'), b = $('#bAct'); b.disabled = true; m.textContent = 'Buscando…';
        if (typeof actBuscar !== 'function' || !navigator.onLine) { m.textContent = 'Sin internet: se buscará la próxima vez.'; b.disabled = false; return; }
        actBuscar().then(() => setTimeout(() => { if (!m.isConnected) return;
          const r = ACT.reg, nueva = ACT.pend || (r && (r.installing || r.waiting));
          if (nueva) { m.textContent = 'Hay una versión nueva: se instala ahora.'; ACT.pend = true; ACT.yendo = false; setTimeout(() => { if (ACT.yendo) return; ACT.yendo = true; try { sessionStorage.setItem(ACTKEY, JSON.stringify({ name: 'map' })); } catch (e) { } actAviso(); setTimeout(() => location.reload(), 1700); }, 1500); }
          else { m.textContent = `Estás al día: versión ${APP_VER}.`; b.disabled = false; } }, 1200)); }; } }[sec] || (() => { }))(el);
  if (cur.msg) aMsg(cur.msg), delete cur.msg;
  if (cur.edit) setTimeout(() => $(`.krow[data-id="${cur.edit}"]`)?.scrollIntoView({ block: 'nearest' }), 30);
}

function wireKids(el) {
  $$('[data-ed]', el).forEach(b => b.onclick = () => aGo({ sec: 'kids', edit: cur.edit === b.dataset.ed ? null : b.dataset.ed }));
  const row = $('.krow.open[data-id]', el);
  if (row) {
    const id = row.dataset.id;
    $('[data-ren]', row).onclick = () => {
      const nm = cleanName($('.kname', row).value);
      if (!nm) return sfx.bad(), aMsg('Escribe un nombre.', true);
      if (nameTaken(nm, id)) return sfx.bad(), aMsg('Ya hay otro jugador con ese nombre.', true);
      withProfile(id, s => { s.name = nm; }); sfx.ok(); aGo({ sec: 'kids', edit: id, msg: `Listo, ahora se llama ${nm}.` });
    };
    $('.kname', row).onkeydown = e => { if (e.key === 'Enter') $('[data-ren]', row).click(); };
    $$('[data-g]', row).forEach(b => b.onclick = () => { withProfile(id, s => { s.g = b.dataset.g; }); sfx.pop(); aGo({ sec: 'kids', edit: id }); });
    $$('input[data-t]', row).forEach(cb => cb.onchange = () => {
      withProfile(id, s => { const off = new Set(s.repasoOff || []); cb.checked ? off.delete(cb.dataset.t) : off.add(cb.dataset.t); s.repasoOff = [...off]; }); sfx.pop();
    });
    $('[data-del]', row).onclick = () => aConfirm(`¿Borrar a <b>${aEsc(root.profiles[id].name)}</b> y todo su progreso? Solo se puede recuperar con un respaldo.`, '🗑️ Sí, borrar', () => {
      const nm = root.profiles[id].name, was = id === root.cur; deleteProfile(id); sfx.pop();
      aGo({ sec: 'kids', msg: `Se borró a ${nm}.`, ...(was ? { from: 'welcome' } : {}) }); // si era quien jugaba, al salir va a la portada
    });
  }
  if ($('#bNew', el)) $('#bNew', el).onclick = () => aGo({ sec: 'kids', add: true });
  if (cur.add) {
    let g = '';
    $$('[data-ng]', el).forEach(b => b.onclick = () => { g = b.dataset.ng; sfx.pop(); $$('[data-ng]', el).forEach(x => x.classList.toggle('on', x === b)); });
    $('#nCancel', el).onclick = () => aGo({ sec: 'kids' });
    const make = () => {
      const nm = cleanName($('#nName', el).value);
      if (!nm) return sfx.bad(), aMsg('Escribe el nombre del jugador.', true);
      if (nameTaken(nm)) return sfx.bad(), aMsg('Ya hay un jugador con ese nombre.', true);
      if (!g) return sfx.bad(), aMsg('Elige si es niña o niño.', true);
      const id = newPid(); root.profiles[id] = { ...NEWSAVE(), name: nm, g }; root.order.push(id);
      if (!root.cur) { root.cur = id; save = loadProfile(id); }
      persist(); sfx.win(); aGo({ sec: 'kids', msg: `¡Listo! ${nm} ya puede jugar: toca su tarjeta en la portada.` });
    };
    $('#nOk', el).onclick = make;
    $('#nName', el).onkeydown = e => { if (e.key === 'Enter') make(); };
    setTimeout(() => $('#nName', el)?.focus(), 50);
  }
}
/* lo que pasó en la última carga (se muestra en la sección hasta salir del Rincón) */
let lastLoad = null;
function wireBackup(el) {
  /* guardar (dueña, 02-12: un solo botón, bien explicado): en celular y tablet abre el menú para compartir (WhatsApp, correo, Drive,
     «Guardar en Archivos»); en el computador, o si el menú falla, se descarga a Descargas */
  $('#bSave', el).onclick = () => { sfx.pop(); const f = backupFile(), sf = shareCopy(f);
    if (!canShareFile(sf)) { downloadBackup(f); aMsg('Listo. El archivo quedó en Descargas.'); return; }
    shareBackup(sf).then(() => aMsg('Listo, respaldo guardado.')).catch(e => { if (e && e.name === 'AbortError') return; downloadBackup(f); aMsg('No se pudo abrir el menú: el archivo quedó en Descargas.'); }); };
  $('#bLoad', el).onclick = () => $('#fLoad', el).click();
  $('#fLoad', el).onchange = async e => {
    const f = e.target.files[0]; e.target.value = ''; if (!f) return;
    let obj, data;
    try { if (f.size > 200000) throw 0; obj = JSON.parse(await f.text()); data = restoreFrom(obj); }
    catch (err) { sfx.bad(); aMsg('Ese archivo no es un respaldo de la app.', true); return; }
    openMerge(data, obj);
  };
  if ($('#bUndo', el)) $('#bUndo', el).onclick = () => aConfirm('¿Volver los jugadores de este dispositivo a como estaban antes de la última carga?', '↩️ Sí, deshacer', () => {
    try {
      const u = JSON.parse(localStorage.getItem(UNDO_KEY)); if (!u || !u.root || !u.root.profiles) throw 0;
      root = { profiles: u.root.profiles, order: u.root.order.filter(id => u.root.profiles[id]), cur: u.root.cur };
      if (!root.profiles[root.cur]) root.cur = root.order[0] || null;
      save = root.cur ? loadProfile(root.cur) : NEWSAVE(); persist(); localStorage.removeItem(UNDO_KEY); lastLoad = null; sfx.pop();
      aGo({ sec: 'backup', msg: 'Listo: todo quedó como antes de cargar.' });
    } catch (err) { aMsg('No se pudo deshacer.', true); }
  });
}
/* cargar un respaldo: compara cada jugador del archivo con los de este dispositivo y deja elegir. Nadie se borra.
   - si no está: se agrega (se puede desmarcar);
   - si hay uno con el mismo nombre: se muestran los dos lado a lado y se elige: el de este dispositivo, el del respaldo o los
     dos (el del respaldo con otro nombre). Viene marcado el de más avance;
   - máximo MAXPROFILES jugadores; antes de cargar se guarda una copia para deshacer */
function openMerge(data, obj) {
  persist();
  const dev = root.order.map(id => ({ id, p: root.profiles[id] })), low = n => String(n).toLowerCase();
  const rows = data.map((d, i) => { const m = dev.find(x => low(x.p.name) === low(d.name)), sb = kidSummary(d);
    if (!m) return { i, d, sb };
    const sd = kidSummary(m.p), pick = sb.stars > sd.stars || (sb.stars === sd.stars && sb.last > sd.last) ? 'bak' : 'dev';
    return { i, d, sb, m, sd, pick }; });
  const kept = dev.filter(x => !rows.some(r => r.m && r.m.id === x.id));
  const col = (t, x) => `<div class="mcol"><small>${t}</small><b>★ ${x.stars}</b><span>${x.learned} ${x.learned === 1 ? 'tema' : 'temas'} · ${x.days} ${x.days === 1 ? 'día' : 'días'}</span><span>Jugó: ${ago(x.last)}</span></div>`;
  const kid = (n, tag) => `<div class="mkh"><span class="kav" style="--k:${kidColor(n)}">${aEsc(n)[0]}</span><b>${aEsc(n)}</b>${tag}</div>`;
  const newer = obj && obj.appVer && typeof APP_VER === 'string' && verNewer(obj.appVer, APP_VER);
  const from = obj && obj.origen === 'pruebas' && !IS_PRUEBAS ? 'Este respaldo viene de la app de pruebas.' : obj && obj.origen === 'app' && IS_PRUEBAS ? 'Este respaldo viene de la app final (no de pruebas).' : '';
  const m = document.createElement('div'); m.className = 'modal aconf amerge';
  m.innerHTML = `<div class="acard" role="dialog" aria-label="Cargar respaldo"><h3>Cargar respaldo</h3>
    ${newer ? `<p class="mwarn">⚠️ Este respaldo se hizo con una versión más nueva de la app (${aEsc(obj.appVer)}); esta es la ${aEsc(APP_VER)}. Conviene actualizar la app antes. Si cargas igual, se guarda solo lo que esta versión conoce.</p>` : ''}
    ${from ? `<p class="anote">${from}</p>` : ''}
    ${rows.map(r => r.m ? `<div class="mk dup">${kid(r.d.name, '<span class="mtag">Ya está en este dispositivo</span>')}
        <div class="mcmp">${col('En este dispositivo', r.sd)}${col('En el respaldo', r.sb)}</div>
        <div class="mopts"><label><input type="radio" name="c${r.i}" value="dev" ${r.pick === 'dev' ? 'checked' : ''}> Quedarme con el de este dispositivo</label>
        <label><input type="radio" name="c${r.i}" value="bak" ${r.pick === 'bak' ? 'checked' : ''}> Usar el del respaldo</label>
        <label><input type="radio" name="c${r.i}" value="both"> Quedarme con los dos (el del respaldo con otro nombre)</label>
        <input class="mren" data-i="${r.i}" maxlength="14" value="${aEsc((r.d.name + ' 2').slice(0, 14))}" aria-label="Nombre para el del respaldo" hidden></div></div>`
      : `<div class="mk">${kid(r.d.name, '<span class="mtag new">Nuevo</span>')}<div class="mcmp">${col('En el respaldo', r.sb)}</div>
        <label class="mopts"><input type="checkbox" data-add="${r.i}" checked> Agregar a este dispositivo</label></div>`).join('')}
    ${kept.length ? `<p class="anote">Se mantienen sin cambios: <b>${aEsc(kept.map(x => x.p.name).join(', '))}</b></p>` : ''}
    <p class="mwarn" id="mErr" hidden></p>
    <div class="agrow"><button class="btn sm green" id="mOk">Cargar</button><button class="btn sm ghost" id="mNo">Cancelar</button></div></div>`;
  $('#app').append(m);
  const choice = r => (m.querySelector(`input[name="c${r.i}"]:checked`) || {}).value;
  const check = () => {
    rows.filter(r => r.m).forEach(r => { m.querySelector(`.mren[data-i="${r.i}"]`).hidden = choice(r) !== 'both'; });
    const names = dev.map(x => low(x.p.name)); let err = '', total = dev.length;
    for (const r of rows) {
      if (!r.m) { if (m.querySelector(`[data-add="${r.i}"]`).checked) { total++; names.push(low(r.d.name)); } continue; }
      if (choice(r) !== 'both') continue;
      total++; const nn = cleanName(m.querySelector(`.mren[data-i="${r.i}"]`).value);
      if (!nn) err ||= `Escribe otro nombre para ${r.d.name} del respaldo.`;
      else if (names.includes(low(nn))) err ||= `Ya hay alguien que se llama ${nn}: elige otro nombre.`;
      names.push(low(nn));
    }
    if (total > MAXPROFILES) err ||= `Quedarían ${total} jugadores y el máximo es ${MAXPROFILES}. Desmarca alguno nuevo o no te quedes con los dos.`;
    $('#mErr', m).hidden = !err; $('#mErr', m).textContent = err; $('#mOk', m).disabled = !!err; return !err;
  };
  m.addEventListener('input', check); m.addEventListener('change', check); check();
  $('#mNo', m).onclick = () => { sfx.pop(); m.remove(); };
  $('#mOk', m).onclick = () => {
    if (!check()) return;
    try { localStorage.setItem(UNDO_KEY, JSON.stringify({ t: Date.now(), root: { ver: 2, ...root } })); } catch (e) { } // copia para deshacer
    const L = { added: [], updated: [], renamed: [], kept: kept.map(x => x.p.name) };
    for (const r of rows) {
      if (!r.m) { if (m.querySelector(`[data-add="${r.i}"]`).checked) { const id = newPid() + r.i; root.profiles[id] = r.d; root.order.push(id); L.added.push(r.d.name); } continue; }
      const c = choice(r);
      if (c === 'bak') { root.profiles[r.m.id] = r.d; L.updated.push(r.d.name); }
      else if (c === 'both') { const nn = cleanName(m.querySelector(`.mren[data-i="${r.i}"]`).value), id = newPid() + r.i; root.profiles[id] = { ...r.d, name: nn }; root.order.push(id); L.renamed.push(`${nn} (${r.d.name} del respaldo)`); L.kept.push(r.m.p.name); }
      else L.kept.push(r.m.p.name);
    }
    if (!root.profiles[root.cur]) root.cur = root.order[0] || null;
    save = root.cur ? loadProfile(root.cur) : NEWSAVE(); persist(); // el que juega se vuelve a leer: si se actualizó, trae lo del respaldo
    lastLoad = L; m.remove(); sfx.win();
    aGo({ sec: 'backup', msg: '¡Progreso cargado!' });
  };
}
function wireOpinion(el) {
  setupFeedback(el);
  $('#bFbCopy', el).addEventListener('click', () => aMsg('Listo, se copió el reporte. Ya puedes pegarlo donde quieras.'));
  $('#bFbFile', el).addEventListener('click', () => aMsg('Listo, se guardó el archivo del reporte.'));
}
