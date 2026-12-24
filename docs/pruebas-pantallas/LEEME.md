# Pruebas de pantallas y preguntas (Playwright)

Scripts para revisar la app en muchos tamaños de pantalla. No se cargan en la app. Usan un servidor local en el puerto 8766
y `require('playwright')` (ya instalado en el ambiente de Claude Code). **El servidor se enciende solo** (`servidor.js`); si en
el puerto ya hay uno de otra carpeta (por ejemplo, de la app de pruebas), la herramienta se detiene y avisa.

## `publicar.js`: publicar en pruebas con un solo comando
```
node docs/pruebas-pantallas/publicar.js 3.6.16 "qué cambia"      # antes: escribir «## 3.6.16 — fecha» arriba en CHANGELOG.md
```
Sube la versión en los 3 lugares (`?v=`, `VERSION`, `APP_VER`), corre `revisar.js rapido todos` y `actualizar.js` (si alguno no pasa,
se detiene), hace commit y push en la rama de la app, pasa a `main` de pruebas los commits que faltan (resuelve solo los choques de
`index.html` y `sw.js`, manteniendo lo de pruebas), sube y espera a que GitHub termine de publicar. Opciones: `--sin-revisar`,
`--no-esperar`, `--pruebas=<carpeta>`. Firma de los commits: variable `POLI_FIRMA`. No toca producción (eso sigue siendo un Pull Request).

## `revisar.js`: la revisión principal (rápida, en paralelo, dice «pasa / no pasa»)
```
node revisar.js [modo] [capítulos] [tamaños]
node revisar.js                     # rápido: tablet de pie, celular de pie y acostado · capítulo 5 (≈ 30 s)
node revisar.js completo todos      # 9 tamaños · portada, mapa, premios, adultos y los 5 capítulos (≈ 6 min)
node revisar.js tabV,celH 3,4       # solo esos tamaños y capítulos
```
- **Modos:** `rapido` (tabV, celV, celH) para ir probando; `completo` (9 tamaños) para cerrar cada fase. Tamaños: tabV, tabH, celV, celH,
  bajoV, bajoH1, bajoH2, pc, celV2 (además tabV2, tabV3, pcL).
- **Capítulos:** `5`, `3,4,5`, `todos`, `general` (portada, mapa, premios, medallas, ropa, álbum, Repaso, adultos).
- **Recorre** por capítulo: mapa, Mis stickers, Mi avance, islas, cada paso de cada lección, la primera pantalla de cada juego,
  cada tipo de pregunta y el Gran Desafío. **Cada tipo de pregunta se captura dentro de un juego real** de su isla (con escenario,
  cabecera y barra de avance), no en un marco armado aparte; si ningún juego la usa con opciones, se dibuja como antes y da un aviso.
- **FALLA** (hay que arreglar): error de la app; algo se pasa de la pantalla (salvo donde se permite deslizar: mapa en celular,
  adultos, novedades); un dibujo o texto se sale de su tarjeta o botón; algo queda **cortado** por su caja o **tapado** por otra
  cosa (por ejemplo el «¡Nuevo!» bajo la cabecera).
- **Aviso** (mirar): preguntas que usan menos del 70 % del alto; respuestas que no se ven parejas con el contenido (regla de la dueña:
  casi iguales, o el contenido un poco más grande); lecciones bajo 55 %; pantallas que **empeoraron** 15 puntos o más respecto
  de la pasada anterior (`capturas/ultima.json`; las preguntas salen al azar, por eso solo se avisan bajas grandes).
  «se ve chico»: el dibujo podría crecer ×1,6 o más con el espacio que sobra (30 % del alto o más).
- **Deja** capturas en `capturas/<tamaño>/`, una **lámina por tamaño** (`capturas/lamina-<tamaño>.jpg`) para mirar todo de una vez,
  y el informe en `capturas/informe.txt`. Revisa varios tamaños a la vez (uno por procesador, hasta 4 en el ambiente de Claude Code).
- **Para mejorarla:** las reglas están en `juzgar()` y `recortes()` (revisar.js) y la medida de ocupación en `metrica.js`. Cuando
  aparezca un error que la revisión no vio (como las bicicletas fuera de su tarjeta), agregar la regla que lo detecta.

## Normas y lenguaje (pendiente 34): revisar contra reglas que ya existen, no solo contra errores ya vistos
```
node revisar.js rapido todos normas     # además de lo de siempre: tamaño de lo que se toca, letras chicas y contraste (≈ 1 min y medio)
node lenguaje.js                        # todo lo que se escribe y se dice, por el corrector LanguageTool (≈ 40 s)
node voz.js                             # lo que la voz leería mal + reglas de lenguaje (≈ 25 s)
```
- `normas.js`: las reglas, cada una con la norma que la pide (WCAG 2.2, Apple, Google). Deja el resumen en `capturas/normas.txt`, una línea por
  cosa con su peor caso y en cuántas pantallas sale. Es información para decidir: no hace fallar la revisión. Usa axe-core.
- `lenguaje.js`: ortografía, género y número. Necesita Java y Maven. Al salir una palabra correcta que no conoce, agregarla a `BIEN`.
- `voz.js` avisa además «1 + palabra» que sonaría «uno» (agregar la palabra a `UNO_EL` o `UNO_LA` de `js/app.js`), «son la una» y palabras repetidas.
- De dónde sale cada regla, con fuentes: repositorio privado, `referencias/normas/normas.md`.
- axe-core y LanguageTool se bajan solos la primera vez a `capturas/normas` (no se suben).

## Otros
- `actualizar.js`: control de actualización. Simula a un niño que ya jugaba (todo lo de antes ganado) y a uno nuevo, y revisa que
  no se pierdan estrellas, stickers, medallas ni rango, que las islas nuevas digan «¡Nuevo!», que el Gran Desafío ganado siga abierto
  y que el respaldo conserve lo nuevo. Correrlo antes de publicar cualquier versión que agregue, renombre, una o elimine islas.
- `partida.js [capítulo]`: juega un capítulo de punta a punta (por defecto el 5): la lección de inicio, **la lección de cada isla**
  y sus juegos, y el Gran Desafío. Sabe hacer todos los pasos propios (tocar cubitos, dígitos, días, meses, regla y pesas; armar
  patrones y números; buscar en la tabla). Cada isla va en su pestaña, todas a la vez (≈ 1 min). En los capítulos 1 y 2 juega solo
  las lecciones. Dice `false` en lo que no se pudo terminar y deja la captura `capturas/partida-pegada-*.jpg`.
- `temas-repaso.js`: elegir temas del Repaso dentro de Mi avance (candado, encender, apagar, volver).
- `siguiente.js`: comprueba cuándo aparece «Siguiente», con una voz de mentira.
- `colores.js`: avisa si la misma cosa sale de un color en el dibujo de la pregunta y de otro en la tarjeta de respuesta (≈ 10 s).
- `repaso-alto.js`: recorre el Repaso en celulares bajos y acostados y avisa si algo se pasa.
- `preguntas.js`: genera miles de preguntas al azar por tipo y comprueba que haya una sola respuesta correcta, opciones distintas,
  números de 1 a 100 y que no aparezca la multiplicación dada vuelta como respuesta incorrecta (capítulo 5).
- `figuras.js` + `boceto-kawaii.js` (estilo `K`, el elegido) y `boceto-figuras.js` (estilos A, B y C de la primera propuesta): capturas de la app con figuras nuevas del capítulo 5, antes de construir. Ejemplo: `node figuras.js tabV,celV,celH hoy,K ms_tot:fruti,m2_bike`. Guarda en `./propuesta-figuras`.
- `proponer.js` + `boceto-3-1.css`: capturas de la app contra un boceto de estilos (así se compararon las opciones A, B, B2 y B3 de la
  entrega 3.1). Sirve de molde para proponer cambios con capturas antes de construir. Guarda en `./propuesta`.
- Las carpetas `capturas` y `propuesta` no se suben (están en `.gitignore`).

- `lamina-dibujos.js ojos`: revisa que ningún ojo toque ni cruce el borde del cuerpo. Correrla cada vez que se cambie un dibujo con cara.
