'use strict';
/* =========================================================
   Actualizarse sola (dueña, 02-12-2026): al abrir, la app revisa por detrás si hay una versión nueva.
   - Si no hay (o no hay internet), sigue como si nada.
   - Si hay, se actualiza sola en un momento seguro: en la portada, el mapa o al entrar a una isla; nunca dentro de una
     lección, un juego, el Gran Desafío o el Repaso (espera a que el niño o la niña salga). Muestra «Actualizando Poli…»
     un momento (sin poder tocar nada), se recarga, vuelve a la misma pantalla y Poli dice una frase entretenida (sin la versión).
   - El progreso no se toca (está guardado aparte, en el aparato).
   - En el Rincón de adultos (Ayuda) se ve la versión y hay un botón «Buscar actualización».
   Cómo funciona: el service worker (sw.js) baja la versión nueva y toma el control (controllerchange); desde ese momento
   la próxima recarga ya abre la versión nueva.
   Al publicar una versión: subir APP_VER aquí (además de ?v= en index.html y VERSION en sw.js).
   ========================================================= */
const APP_VER = '3.17.3';
const APP_FILES = ((document.querySelector('script[src*="js/app.js"]') || {}).src || '').match(/v=(\d+)/)?.[1] || '';
let ACT_ESTILO = 'A'; // aviso: 'A' tarjeta blanca (elegida por la dueña, 02-12) · 'B' sin tarjeta, sobre violeta · 'C' tarjeta de color
const ACT = { reg: null, pend: false, yendo: false };
const ACTKEY = 'poli-actualizado';
/* lo que dice Poli después de actualizarse: algo entretenido, sorteado */
const ACT_FRASES = ['¡Tarán! Me acabo de poner al día. ¡Sigamos jugando!', '¡Listo! Fui a buscar cosas nuevas y ya volví.', '¡Me estrené! Tengo todo listo para jugar contigo.',
  '¡Ya está! Me cambié las pilas y tengo más energía.', '¡Volví! Estaba ordenando mis islas.', '¡Uf, qué rápido! Ya me puse al día. ¿Jugamos?'];
const actSeguro = () => ['welcome', 'map', 'island'].includes(cur.name) && !(typeof tourOn !== 'undefined' && (tourOn || (cur.name === 'map' && tourPend()))) && !document.querySelector('.modal');

/* el aviso: no deja tocar nada mientras está (se recarga enseguida) */
function actAviso(estilo = ACT_ESTILO) {
  const ov = document.createElement('div');
  ov.className = `actov act${estilo}`; ov.setAttribute('role', 'status');
  ov.innerHTML = `<div class="actc"><div class="actpoli">${POLI_SVG}</div><p>Actualizando Poli<span class="actdots"><i>.</i><i>.</i><i>.</i></span></p></div>`;
  $('#app').appendChild(ov);
  return ov;
}
function actAplicar() {
  if (!ACT.pend || ACT.yendo || !actSeguro()) return;
  ACT.yendo = true;
  try { sessionStorage.setItem(ACTKEY, JSON.stringify({ name: cur.name, id: cur.id || null })); } catch (e) { }
  actAviso(); sfx.pop();
  setTimeout(() => location.reload(), 1700);
}
/* buscar ahora (al abrir, al volver a la app y con el botón del Rincón de adultos) */
const actBuscar = () => ACT.reg ? ACT.reg.update().catch(() => { }) : Promise.resolve();

function actIniciar() {
  /* al recargar, el navegador no debe recordar el desplazamiento ni el zoom de antes (en Android la app quedaba agrandada y
     corrida, con la franja de Poli fuera de la pantalla; dueña, 02-12): siempre parte desde arriba */
  try { history.scrollRestoration = 'manual'; } catch (e) { }
  scrollTo(0, 0); document.scrollingElement && (document.scrollingElement.scrollTop = 0);
  /* después de recargar por una actualización: vuelve a la misma pantalla y Poli lo cuenta */
  let vuelta = null;
  try { vuelta = JSON.parse(sessionStorage.getItem(ACTKEY) || 'null'); sessionStorage.removeItem(ACTKEY); } catch (e) { }
  if (vuelta) setTimeout(() => {
    if (vuelta.name === 'island' && vuelta.id && FIG[vuelta.id] && root.cur) go('island', { id: vuelta.id });
    else if (vuelta.name === 'map' && root.cur && save.g && cur.name !== 'map') go('map');
    poli.cheer(pick(ACT_FRASES, 1)[0]); // sin la versión: no le dice nada a un niño (dueña, 02-12); la versión queda en la portada y en el Rincón
  }, 400);
  if (!('serviceWorker' in navigator) || !(location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1')) return;
  let primera = !navigator.serviceWorker.controller; // la primera vez que se abre, el service worker se instala: no es una actualización
  navigator.serviceWorker.addEventListener('controllerchange', () => { if (primera) { primera = false; return; } ACT.pend = true; actAplicar(); });
  navigator.serviceWorker.register('sw.js').then(r => { ACT.reg = r; actBuscar(); }).catch(() => { });
  document.addEventListener('visibilitychange', () => { if (!document.hidden) actBuscar(); }); // al volver a la app
}
/* cada vez que se cambia de pantalla, si hay una versión esperando y es un momento seguro, se aplica */
{ const goSinAct = go; go = function (name, params) { goSinAct(name, params); if (ACT.pend) setTimeout(actAplicar, 350); }; }
/* la versión, chica y tenue, en un rincón de la portada (dueña, 02-12) */
{ const vistaSinVer = viewWelcome; viewWelcome = function () { vistaSinVer(); const sc = $('#screen'); if (sc && !$('.vertag', sc)) sc.insertAdjacentHTML('beforeend', `<span class="vertag" aria-hidden="true">v${APP_VER}</span>`); }; }
/* alto de la app = alto real de la pantalla, medido con JavaScript (dueña, 02-12: en la app instalada en Android, después de
   recargarse por una actualización, la app quedaba más alta que el teléfono y la franja de Poli se cortaba abajo; 100dvh
   no siempre se recalcula bien al recargar). Se mide al abrir, unos instantes después (cuando Android termina de acomodar
   sus barras) y cada vez que cambia el tamaño o se gira el teléfono */
{ const ajustaAlto = () => { const h = Math.round(innerHeight); if (h > 200) document.documentElement.style.setProperty('--appH', h + 'px'); };
  ajustaAlto(); addEventListener('resize', ajustaAlto); addEventListener('orientationchange', () => setTimeout(ajustaAlto, 300)); addEventListener('pageshow', ajustaAlto);
  [150, 500, 1200, 2500].forEach(t => setTimeout(ajustaAlto, t)); }
