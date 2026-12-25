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
  patrones y números; buscar en la tabla). Cada isla va en su pestaña, todas a la vez (≈ 1 min). En los capítulos 1 y 2 también construye, pinta y encuentra. **`partida.js todos`** juega los 6 capítulos y resume uno por línea. Dice `false` en lo que no se pudo terminar y deja la captura `capturas/partida-pegada-*.jpg`.
- `repaso.js [alto|capturas|temas]`: todo lo del Repaso: si algo se pasa en celulares bajos, capturas para mirarlo y elegir temas.
- `siguiente.js`: comprueba cuándo aparece «Siguiente», con una voz de mentira.
- `colores.js`: avisa si la misma cosa sale de un color en el dibujo de la pregunta y de otro en la tarjeta de respuesta (≈ 10 s).
- `preguntas.js`: genera miles de preguntas al azar por tipo y comprueba que haya una sola respuesta correcta, opciones distintas,
  números de 1 a 100 y que no aparezca la multiplicación dada vuelta como respuesta incorrecta (capítulo 5).
- Las carpetas `capturas` y `propuesta` no se suben (están en `.gitignore`).

- `vistas.js [app]`: calcula el auto y el bus en vista media desde un cuerpo 3D (ruedas, parachoques, parabrisas y espejos con la misma perspectiva). Con `app` lo escribe al final de `js/objetos.js`. Para otro vehículo u otro ángulo, se agrega ahí; no se retoca a mano.
- `lamina-dibujos.js mirar [grupo]`: **el armado de los cuerpos** (`armado.js`, ≈ 4 s): piezas que se topan, pegadas o apenas unidas. Deja en `capturas/mirar-*.png` solo
  lo marcado, con un aro, la silueta y el dibujo a 48 px. Marca dónde mirar, no decide: lo revisado y correcto se anota en `BIEN`.
- `fondo.js`: letras contra el fondo real (nubes y sol incluidos) y títulos repetidos, en toda la app (≈ 1 min).
- `revision-ver.js <archivo>`: muestra las notas del **modo revisión** de la app de pruebas (`js/pruebas-revision.js`): rearma la pantalla exacta y pone el aro.
- `lamina-dibujos.js revisar`: busca sola los errores de dibujo (≈ 3 s): ojos que cruzan el borde, dibujos cortados, piezas sueltas y bordes de
  distinto grosor. Correrla cada vez que se cambie un dibujo. Lo que es suelto a propósito se anota en `SUELTAS`.
- `cambios.js [versión] [capítulos]`: **antes y después**. Muestra solo las pantallas y los dibujos que cambiaron entre dos versiones (≈ 12 s para
  todo), con el azar fijo → `capturas/cambios.jpg` y `capturas/cambios-dibujos.jpg`. Sin nada compara con lo último subido; `v3.10.0`, con esa versión.
- `velocidad.js <selector> <carpeta>`: compara qué tan fluido y pesado es algo en 3D (cuadros, peor pausa, imagen que se repinta). Correrla antes
  de llevar 3D a la app. Reglas aprendidas: repintar solo la cara, 30 cuadros por segundo, pausa al escribir y fuera de la vista.
- **Mantener esta caja ordenada** (dueña, 24-12: «Siempre hay que estar mejorando las herramientas, fusionando/eliminando herramientas si aplica»):
  las de bocetos ya construidos se guardan en el repositorio privado, `planes/herramientas-antiguas/`.
