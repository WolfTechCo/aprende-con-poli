# Registro de cambios

Historial técnico de **Aprende con Poli** (antes *Mundo de Formas* y *Mundo de Formas y Números*).
Lo que ven los apoderados dentro de la app está en `js/novedades.js` (*Novedades*), escrito para quien la usa.

Formato de versión **X.Y.Z**: X = cambio grande (nueva materia o rediseño) · Y = capítulo o función nueva · Z = ajustes y arreglos.
La versión de los archivos (`?v=` en `index.html` y `VERSION` en `sw.js`) es un número interno aparte.

## 3.17.3 — 2026-12-26 (archivos v107)
- **Solo en pruebas:** tutorial del modo revisión, con capturas. Se abre solo la primera vez y queda en «¿Cómo se usa?».

## 3.17.2 — 2026-12-26 (archivos v106)
- **Solo en pruebas, modo revisión:** después de guardar se puede marcar otra cosa altiro, hay deshacer y rehacer, se envía solo lo nuevo y las enviadas se borran de una vez (ideas de la dueña y mejoras).

## 3.17.1 — 2026-12-26 (archivos v105)
- **Bus de lado:** la puerta va entre las dos ruedas (lo encontró la herramienta nueva).
- **Herramientas:** `armado.js` (piezas que se topan, pegadas o apenas unidas), letras medidas contra el fondo real y títulos repetidos (`revisar.js … normas`), y `revision-ver.js`.
- **Solo en pruebas, modo revisión:** se toca la etiqueta «🧪 ✏️», se marca lo que se ve mal y se escribe una frase.

## 3.17.0 — 2026-12-26 (archivos v104)
- **Bus en vista media:** la puerta va entre las dos ruedas y ya no las topa; los retrovisores son una sola pieza con su brazo, que nace de la carrocería.
- **El capítulo 3 se llama «Números hasta 1000»**, como la unidad 7 del libro SM (en las pestañas, «Hasta 1000»).
- **Ícono de «¿cm o m?»:** la misma regla, chica para «cm» y larga para «m».

## 3.16.1 — 2026-12-26 (archivos v103)
- El ícono de «Cuenta clips» muestra clips (antes, cubos).

## 3.16.0 — 2026-12-26 (archivos v102)
**Íconos de los juegos en Gel.**
- **Cada juego de cada isla tiene su ícono, y muestra lo que se hace ahí** (`icoJuego` en `js/objetos.js`): la figura con sus puntos en «Construye», la figura dentro de la lupa en «Caza», el tren de números, el sol y la luna… Antes eran planos y muchos llevaban solo un «?».
- El dibujo grande de cada isla (capítulos 3 a 6) es el mismo ícono Gel del resto de la app.
- La naranja de Peso ya no tiene el borde más grueso que las otras cosas.

## 3.15.0 — 2026-12-26 (archivos v101)
**Auto y bus con la perspectiva calculada** (comentarios de la dueña del 25-12).
- **`vistas.js` (nueva herramienta):** el vehículo se describe una vez como cuerpo 3D y cada pieza se apoya en esa superficie y se proyecta con la misma cámara. Escribe el dibujo al final de `js/objetos.js` (`VISTAS`), y lo usa `MG.veh`.
- **Vista media:** las dos ruedas de la derecha son paralelas y van metidas en la carrocería (antes parecían derrapar); el parachoques sigue la curva; el parabrisas es simétrico; los espejos nacen de la esquina con su brazo, y la franja es parte de la pintura.
- **Bus de lado:** puerta de dos hojas con vidrios y manillas. Los parachoques de los dos siguen el contorno.

## 3.14.0 — 2026-12-25 (archivos v100)
**Figuras, bloques, medallas y estrellas con el mismo estilo** (bloque 2).
- **Gel para cualquier color** (`gelHex` y `engel` en `js/app.js`): figuras de los capítulos 1 y 2, opciones, bloques de U, D y C y estrellas. Cada degradado tiene un nombre único: si el primero quedaba oculto, los demás salían sin color.
- **Cuerpos geométricos, trofeo y 9 medallas** dibujados (`icoGel`); las medallas eran emojis. «Mente brillante» es una ampolleta y «50 respuestas», una pesa.
- **Locomotora** amistosa, con la defensa pegada a la curva de la caldera. **Pincel** con el mango que se angosta y pintura en la punta.
- **Chinita, ranita y cuncuna** con la guía de la dueña: patas del otro lado más oscuras, el otro ojo de la ranita que se asoma y la cuncuna en onda. Probadas a 48 px y en silueta.
- **Auto y bus en vista media:** sin la rueda trasera del otro lado, que en la realidad tapa la carrocería.
- **Gorros de Poli:** ya no se cortan arriba.

## 3.13.0 — 2026-12-25 (archivos v99)
**Animales, íconos de las islas y lugares** (bloque 2; bases aprobadas por la dueña el 24-12).
- **Animales de lado con un solo ojo** (`MG.perfil`, `MG.bicho`): chinita, pez, dinosaurio, serpiente, cuncuna con patitas y la ranita de los saltos, que ya no es un círculo.
- **21 íconos de islas en Gel** (`icoGel` en `js/objetos.js`): también en Mis stickers y Mi avance. El mapa sigue con su versión blanca.
- **Niña y niño genéricos** en el medidor de estatura, con el diseño 2D nuevo.
- **Pasillo** con las puertas alineadas al mismo punto de fuga, **piscina** con la escalera en el borde, zanahoria más gruesa y relojes AM y PM centrados, con un sol de verdad.
- **Auto en vista media:** cada rueda tiene su sombra y ninguna se ve en el aire.
- **Herramienta nueva:** `velocidad.js` compara qué tan fluido es algo en 3D.

## 3.12.0 — 2026-12-24 (archivos v98)
**Auto y bus nuevos, y herramientas ordenadas** (respuestas de la dueña del 24-12, noche).
- **Auto y bus** (`MG.veh`): desde cero, con los ojos en el parabrisas y sonrisa simple. Vista media en Multiplicación y de lado en Medición y Peso (con la guía de la dueña: cara en el tercio de adelante, los dos ojos en el parabrisas y la boca en la parrilla). Las cuatro ruedas apoyan en el mismo piso.
- **«Construye»** termina con la misma pantalla final que los demás juegos; «Jugar otra vez» entrega la figura girada.
- **Herramientas:** `partida.js todos` juega los 6 capítulos completos (antes, en 1 y 2 solo las lecciones); `lamina-dibujos.js revisar` busca sola errores de dibujo; `cambios.js` muestra solo lo que cambió entre dos versiones; `repaso.js` junta tres. Las de bocetos ya construidos se archivaron.

## 3.11.2 — 2026-12-24 (archivos v97)
- **Patito:** el ojo de atrás se separa del borde de la cabeza.
- **Revisión nueva:** `node docs/pruebas-pantallas/lamina-dibujos.js ojos` avisa si un ojo toca o cruza el borde del cuerpo en cualquier dibujo de la app.

## 3.11.1 — 2026-12-24 (archivos v96)
**Plátano y aves con la base aprobada** (respuestas de la dueña del 24-12, noche).
- **Plátano** de Medición y Peso: grosor intermedio y el tallo nace del mismo cuerpo.
- **Aves** (`ave` en `js/multiplicacion.js`): patito en vista media, pollito y pájaro de frente. Un solo cuerpo y las alas nacen del hombro.
- **Reglas nuevas en `CLAUDE.md`:** lo que cobra vida es amistoso, qué vista usar y un color por significado en los botones.

## 3.11.0 — 2026-12-24 (archivos v95)
**Cosas de la vida real en Gel y cartel con la islita** (respuestas de la dueña del 24-12, página «Estilo de la app»).
- **`js/objetos.js` (nuevo):** los dibujos de `OBJ` y `OBJ3` rehechos en Gel. La figura que se enseña se ve exacta: de frente en 2D, en vista media en 3D.
- **Objetos cambiados porque no se entendían:** lápiz de punta → cometa de seis lados; bolsita de té → puzle de pirámide; pisapapeles → pirámide de vidrio; adorno → caja sorpresa; prisma de cristal → calendario de mesa. Los identificadores no cambian.
- **Bandera:** sale una distinta cada vez que se abre la app (Chile, Perú, Japón, Francia, Colombia o Alemania).
- **Cartel de arriba** (`ponCartel`): la islita y el título son un solo botón que vuelve a la isla, con fondo transparente. En las lecciones, la flecha es la primera parte del mismo cartel, y la islita sale de la fila de puntitos.

## 3.10.1 — 2026-12-24 (archivos v94)
**Un color por significado y menos cosas arriba** (respuestas de la dueña del 24-12, página «Estilo de la app»).
- **Botones:** morado = avanzar, blanco = secundario, rojo suave = borrar. Se quitaron `btn.green` y `btn.gold`: el verde queda para «correcto» y el dorado para premios.
- **Ventana de la casita:** el botón principal es «Seguir jugando».
- **«Adultos» en la portada:** fondo sólido y letra morada, igual que «Recorrido» (antes parecía deshabilitado).
- **Contador de estrellas:** no sale mientras se aprende o se juega (lecciones, juegos, Gran Desafío, Repaso, Taller). Queda en el mapa, en cada isla y en Mis premios.

## 3.10.0 — 2026-12-24 (archivos v93)
**Practicar mejor** (bloque 3; ideas de la dueña del 30-11, bocetos aprobados el 24-12).
- **Pantalla final común** (`finJuego`) en todos los capítulos: «Practicar lo que me costó» (solo si hubo errores: las mismas clases de pregunta, con otros datos), «Jugar otra vez» y «Volver a la isla». La estrella ya ganada no cambia. Sin el verde oscuro («desentona»).
- **Lecciones de Patrones que se tocan** (`stepPartes`): cada parte que se repite y cada torre que crece.
- **Formas distintas de responder:** tocar el dígito que vale (`vtoca`), encontrar la ficha que está mal (`pc_toca`, `pf_toca`) y poner cosas en cada plato (`ms_arma`): cada toque suma una, y Poli lo dice y las cuenta.
- `choice` acepta interacciones propias (`tap.monta`).

## 3.9.3 — 2026-12-24 (archivos v92)
Pantallas pulidas (bloque 5, lo que no necesitaba decisión):
- **«Arma el patrón» y «Arma la secuencia»** (pendiente 2): sin el título repetido y con las fichas más grandes en todas las pantallas; en celular de pie, las seis casillas en una sola fila.
- **El recorrido ya no se pisa** con el saludo, las medallas y su confeti, ni con el aviso de actualización (`tourPend`): esperan a que termine.

## 3.9.2 — 2026-12-24 (archivos v91)
**Dibujos de toda la app, revisados en grande** (bloque 2 de la orden vigente). Se miraron unos 180 con `lamina-dibujos.js`, que ahora cubre todos los capítulos.
- **Capítulo 1:** la luna estaba a medio dibujar; tablero y caja de dulces.
- **Capítulo 2:** cubo mágico, regalo con su moño, pelota de playa, canica, rollo de papel, pila, cono de tránsito y barra de chocolate (la palabra se salía).
- **Patrones:** los brillos de la estrella y el rombo se salían de la figura; ícono de «Crea patrones».
- **Multiplicación:** peces, pollitos, dinosaurios, donas y macarrones caben en su plato; a las pelotas ya no les tapa la cara la caja; helados más grandes; pájaro, pollito y auto.
- **Medición:** la pluma parecía una vaina; hoja de la naranja cortada; cinta de tela; cara de la luna.

## 3.9.1 — 2026-12-24 (archivos v90)
**Revisión de los dibujos nuevos** (dueña: «que revises el diseño de los objetos nuevos y te des cuenta cuales están mal»). Mirados uno por uno en grande:
- **Cintas** de tela, con puntas en V y borde cosido (parecían barras); lo que sobra se aclara en su color, sin ensuciarse.
- **Reloj:** las agujas ya no tapan el 12 ni el 6, y la corta se ve aunque queden una sobre otra (12:00).
- **Línea punteada:** llega justo de punta a punta (`BORDE`); el lápiz se mide acostado.
- **Arreglos:** tronco del árbol, puerta del bus, almohada de la cama, cordones de la zapatilla, funda de la goma, punta del plátano, dorso de la mano, «cm» de la regla, texto de la huincha e ícono de «Problemas».
- Herramienta nueva `lamina-dibujos.js`.

## 3.9.0 — 2026-12-24 (archivos v89)
**Cierre de Medición** (dueña, 24-12: las cintas como cierre, «ya que ayuda a aplicar varios tópicos»).
- **Juego «Problemas»** (`g3`, `extra: true`) en Centímetros y metros: las mismas dos cintas en tres preguntas (cuál es más larga, cuánto más mide, cuánto miden juntas), «¿Quién tiene razón?» y estimar. Es **extra**: no suma estrella ni cambia las islas ya completas.
- **Gran Desafío:** la última pregunta siempre es de cintas (`CH[6].fin`).
- **Estimar** (`cm_aprox`) y **«¿Quién tiene razón?»** (`cm_razon`, 2 metros y 200 centímetros): se ve **solo lo que se mide**, con una línea punteada (`MO.cota`). La niña y el metro al lado no funcionaban (dueña, 02-12 y 24-12); `preguntas.js` ahora lo revisa y `MO.escena` parte sin ellos.
- **Horas hacia atrás** con un cuento (`ti_atras`); «¿Qué hora es…?» queda solo hacia adelante.
- Reglas perdidas devueltas al `CLAUDE.md` y registro `planes/DECISIONES.md` en `poli-referencias`.

## 3.8.1 — 2026-12-23 (archivos v88)
**Despertador con mejores proporciones** (dueña: el botón era «muy grande en comparación al resto»). Medido en relojes reales y animados: campanas grandes (de 23 a 35 % del ancho) y botón más chico (de 37 a 25 %), un término medio entre las opciones A y C. Los números quedan un poco más grandes.

## 3.8.0 — 2026-12-23 (archivos v87)
**Reloj de agujas** (pendiente 4; libro de Astoreca, p224-235; respuestas de la dueña del 23-12). La isla «El reloj digital» pasa a llamarse **«El reloj»** (mismo `id`, nada ganado se pierde).
- **Dibujo** `MD.ana`: despertador con la cara en el botón de la alarma (idea de la dueña), que se aprieta y hace sonar las campanas. Horario morado y minutero naranja, como los nombra Poli.
- **Lección:** aguja corta, aguja larga, en punto, y media (con la mitad pintada), los dos relojes con la misma hora y las partes del digital.
- **Preguntas:** `an_leer` (de agujas a digital), `an_pic` (elegir el reloj; uno trae las agujas cambiadas) y `an_pon` (poner las agujas tocando los números). Entran en «¿Qué hora es?», el Repaso y, a veces, «¿Qué hora es después?».
- `choice` acepta respuestas en varios pasos (`tap.pasos`).
- **Reglas del proyecto** ordenadas en `CLAUDE.md`.

## 3.7.2 — 2026-12-23 (archivos v86)
**Hacia una versión sólida:** se aplican en toda la app las normas ya aprobadas.
- **Capítulos 4 a 6 también llenan la pantalla:** «¡Lección completa!», filas de números y de dulces, «Se repite», relojes de las respuestas (AM y PM se leen de lejos) y bloques sueltos.
- **«¿Pesa más o menos que 1 kg?»** con los dibujos a escala (`PE.escala`): el bus ya no sale más chico que la harina.
- **Contraste de las letras** (WCAG 1.4.3): morado y verde de los botones un poco más oscuros, encabezados de centenas, decenas y unidades, juegos con candado, premios y tabla del 1000.
- **Nombres para lectores de pantalla** en las respuestas que son solo dibujo, las fichas y los casilleros vacíos.

## 3.7.1 — 2026-12-23 (archivos v85)
Respuestas de la dueña a «Mi avance y Repaso» (23-12).
- **Mi avance:** el % va grande junto al nombre (en tablet y PC, junto a la palabra). «Avanzando» y «¡Lo dominas!», más grandes y oscuros. La marca del Repaso pasa al dibujo de la tarjeta.
- **Elegir temas del Repaso sin salir de Mi avance:** después del candado, las mismas tarjetas se encienden y se apagan; cada pestaña dice cuántos entran; botones «Todos» o «Ninguno» y «Listo» (`cur.elige`, solo con `cur.ok`).
- **Rincón de adultos:** los temas del Repaso van ordenados por capítulo, en botones que se marcan.
- Mis stickers en celular bajo acostado ya no se pasa 1 px.

## 3.7.0 — 2026-12-23 (archivos v84)
**Normas de diseño, primera parte** (respuestas de la dueña a la página «Normas de diseño de Poli», 23-12).
- **Capítulos 1 a 3 en el escenario** (`STAGE_CH`): los mismos dibujos, del tamaño del espacio que hay, en los 9 tamaños. `curChapter()` ahora reconoce las figuras de los capítulos 1 a 3. La tabla del 1000 en celular acostado tiene casillas anchas.
- **«Siguiente» aparece cuando Poli termina** (`runSteps`, `hayVoz`): con voz y en pasos donde Poli explica. Sin voz, en pasos con acción, al volver a un paso visto o en una lección ya hecha, queda como siempre. Prueba: `siguiente.js`.
- **Poli da una pista** cuando iba a repetir el título (`PISTAS` y `vozQ`): lee la pregunta y dice cómo mirar. En el Gran Desafío no hay pistas.
- **Colores en las partes que Poli nombra:** `{1|día}` pinta esa parte en la burbuja con el color de la pantalla (`.nc1` a `.nc3`). En Fechas, con etiqueta de día, mes y año; en los cuentos de «¿A qué hora termina?», la hora y la duración.
- **Parte y suma en cuatro pasos** (tabla del 2), con las bicicletas de la lección.
- **Caras:** sin cara en las ruedas y en el eje de la balanza; el calendario la lleva sobre el nombre del mes; la cama, en la almohada; el canasto, en el cuadro de arriba; más grande en cuaderno, puerta, mochila, pluma y harina.
- **Tamaños mínimos:** zona de toque de 44 px en botones chicos (sin cambiar el dibujo) y letras de 12 px o más. Quedan fuera las 100 casillas de la tabla del 1000, que no caben, y los rótulos dentro de dibujos.

## 3.6.18 — 2026-12-23 (archivos v83)
- **El número 1** (pendiente 29): Poli dice «un cubo», «una hora», «un kilo», «a la una y media», «primero de mayo» y «veintiún cubos» (`vozTxt`, con las listas `UNO_EL` y `UNO_LA`); en las frases se escribe «un» o «una» y en los rótulos queda el número.
- **Textos corregidos**, encontrados por las herramientas nuevas: «Son la una y media» → «Es la una y media»; «Cuenta los gomas» → «las gomas»; «tiene tres doss» → «doses» (también treses y seises); «desde las 1» → «desde la 1».
- **Celular acostado, capítulos 1 y 2** (pendiente 11): las 11 lecciones que se pasaban unos píxeles ya caben; en «Dato curioso» la figura va más grande y al lado del texto.
- **Celular bajo de pie (360×640), capítulos 1 a 3:** más de 20 pantallas que se pasaban ya caben. Las tres tarjetas de una lección van una bajo otra, con el dibujo al lado del texto; «Caza en la vida real» y Mis stickers, más compactos.
- **«¿Qué mide más de 1 metro?»** con los dibujos a escala entre ellos (pendiente 24): el clip chico y el bus grande (`MO.escala`).
- **Lección de C, D y U:** «Toca cada parte» no cuenta una parte invisible.
- **Herramientas** (pendientes 17, 19, 20): aviso «se ve chico» en `revisar.js`; `partida.js` juega todas las lecciones y juegos de los 6 capítulos; `colores.js` (misma cosa, mismo color: 27.000 preguntas, pasa).
- **Herramientas** (pendiente 34): `normas.js` (tamaño de lo que se toca, letras chicas y contraste, según WCAG 2.2, Apple y Google), `lenguaje.js` (LanguageTool) y reglas nuevas en `voz.js`. `revisar.js` y `voz.js` más rápidos.

## 3.6.17 — 2026-12-02 (archivos v82)
**Textos y voz que calzan** (paquete 1 de los pendientes sin interacción de la dueña: 3 ampliado, 25 y 18). La dueña: «más que esa frase, hay que revisar que estén bien escritas y que sean concordantes con lo que se está haciendo o pidiendo».
- **Poli lee la pregunta que salió** en todas las lecciones (pendiente 25): las 30 que usaban una frase fija (`askStep`) pasan a `askStepV` (entrada corta + `q.voice`), que ahora vive en `js/patrones.js`. Diferencias reales que había: en Fechas Poli decía «¿Y una semana después?» cuando la pregunta era «una semana **antes**»; en el reloj decía «¿Qué hora es?» sin la hora de partida ni cuánto pasa; en el calendario, «¿Con qué medirías?» y la tabla del 5 no decía el número, el objeto ni la tabla.
- **Nada de «número: número» en lo que dice Poli** (regla del 02-12), corregido desde el origen en 15 frases (secuencias, tablas, sumas que se repiten, fósforos, media hora): ahora va con punto o con palabras («De 2 en 2 llegas al 8», «Comienza en 10 y suma 5, y queda así. 10, 15…»).
- **Bien escrito:** «La esfera tiene no tiene caras planas» → «La esfera no tiene caras planas»; «La regla es resta 5» → «restar 5»; «¿Cuántos gomas?» y «Cuenta los gomas» → «Cuántas / las gomas»; «La cinta… Si lo medimos» → «Si la medimos»; «la cereza, lo más liviana» → «lo más liviano»; «Un par de calcetines son 2» → «En un par hay 2 calcetines»; «El 18 de septiembre es Fiestas Patrias» → «es el día de las Fiestas Patrias»; «Abre 2 días: martes, jueves» → «martes y jueves»; «¿Cuál número es de la tabla?» → «¿Qué número…?».
- **Comparar con «que»** (regla del 02-12): «¿Más o menos que 1 metro?», respuestas «Más que 1 metro» y «Menos que 1 metro».
- **Sin números negativos** en las opciones de «¿Qué secuencia comienza en… y resta…?» (salía «14, 10, 6, 2, -2»).
- Herramienta `voz.js` (pendiente 18): también recorre las 41 lecciones y anota todo lo que dice Poli (también al tocar); avisa «número: número» escrito aunque `vozTxt` lo corrija; `node voz.js textos` guarda todo lo que se escribe y se dice en `capturas/textos.txt` para leerlo completo (así se hizo esta revisión).

## 3.6.16 — 2026-12-02 (archivos v81)
**Toques y Repaso** (paquete 2 de los pendientes sin interacción de la dueña; pendientes 8 y 12):
- **El toque que salta la espera de Poli ya no marca una respuesta de la pantalla siguiente** (pendiente 8). `afterSay` salta al apoyar el dedo y dibuja la pantalla nueva; el clic que llegaba al levantarlo caía sobre la respuesta de abajo (y con dos toques rápidos, el segundo elegía). Ahora, después de saltar, `tregua()` ignora los toques 0,4 s y el clic de ese mismo toque aunque el dedo quede apoyado (salvo la cabecera y la barra de Poli). Lo que se ve no cambia. Prueba nueva `docs/pruebas-pantallas/toques.js` (toque corto, dedo apoyado, dos toques rápidos): antes fallaba 2 de 3 rondas; ahora pasa siempre.
- **Repaso igual que los juegos** (pendiente 12 y más): usa `qArgs` (antes perdía `tap`, `reveal` y `hintFx`: el calendario y las fechas se respondían con botones en vez de tocar el día, y al acertar no se mostraba lo mismo), y cada pregunta lleva el diseño de su capítulo (`stage` y `data-ch`): las preguntas del capítulo 6 se pasaban hasta 173 px en celular bajo acostado. En pantallas de hasta 700 px de alto, el tema va en la misma línea que la barra de avance (`.repcab`). Prueba nueva `repaso-alto.js` (abre el Repaso 30 veces en 4 celulares): queda solo una pregunta del capítulo 2 (8 px), que es del pendiente 11 (capítulos 1 a 3 en celulares bajos, también en sus lecciones).
- Novedades: una línea más en «Además» (sin subir `APPVER`).

## 3.6.15 — 2026-12-02 (archivos v80; en pruebas pasó por v78 y la vuelta atrás a 3.6.12 en v79)
- **Poli vuelve a hablar al abrir, sin esperar un toque** (la dueña: «Eso es un problema, antes poli hablaba sin problemas en la bienvenida»). La 3.6.14 esperaba siempre el primer toque, pero en el celular de la dueña la voz sí funciona sin tocar (lo que se oía antes era la frase de «me puse al día»; el saludo de la portada nunca había tenido voz). Ahora `speak` intenta hablar al tiro siempre; si la página aún no se ha tocado y la voz no alcanzó a partir (`onstart`), lo dice con el primer toque. El saludo de la portada ya tiene voz; recién actualizada, solo se escribe y Poli dice la frase de la actualización completa.
- Probado con un navegador que deja hablar sin tocar y con uno que no (6 casos cada uno).

## 3.6.14 — 2026-12-02 (archivos v77)
- **Poli seguía mudo en la portada con la 3.6.13** (la dueña: «sigue siendo muda poli en la 3.6.13»). La 3.6.13 solo hablaba si lo último escrito era el saludo; al abrir la versión nueva, la app se recarga por la actualización y Poli escribe «¡Tarán! Me acabo de poner al día…», así que el toque no decía nada. Arreglo general en `speak` (`js/app.js`): todo lo que Poli diga antes del primer toque (en cualquier pantalla) queda guardado y lo dice con el primer toque, si ese toque no lo hizo decir otra cosa. La portada vuelve a llamar a `poli.say` normal.
- Pruebas: la herramienta Playwright cuenta como «toque» cada `page.evaluate`; para probar la voz antes del primer toque hay que leer lo dicho por la consola, no con `evaluate`.

## 3.6.13 — 2026-12-02 (archivos v76)
- **Poli habla en la portada:** el saludo de la franja solo se escribía (la dueña: «en la pantalla de bienvenida poli no habla el texto que sale en su franja»). El navegador no deja hablar a una página hasta que la tocan; ahora Poli lo dice al primer toque que se queda en la portada (el fondo, el nombre o «¡Genial!» de las novedades) y, al volver a la portada ya tocada, al tiro. Los botones que llevan a otra pantalla no lo disparan (ahí Poli dice lo suyo).

## 3.6.12 — 2026-12-02 (archivos v75)
- **Guardar respaldo en tablet Android:** salía «No se pudo abrir el menú» y se descargaba (lo encontró la dueña). Chrome en Android dice que puede compartir el archivo `.json`, pero luego lo rechaza. Ahora se comparte como texto (`.txt`, mismo contenido) y «Cargar respaldo» acepta `.json` y `.txt`.

## 3.6.11 — 2026-12-02 (archivos v74)
**Respaldo más seguro y fácil de pasar** (pedido de la dueña, 21-11 y 02-12; pendiente 27):
- **Guardar respaldo:** en celular y tablet abre el menú del aparato para enviarlo o guardarlo (WhatsApp, correo, Drive, «Guardar en Archivos»); en el computador, o si el menú falla, se descarga. El archivo lleva la versión de la app (`appVer`) y de dónde viene (`origen`); el de pruebas se llama `poli-pruebas-progreso-…`.
- **Cargar respaldo sin borrar a nadie** (`openMerge` en `js/adultos.js`): los jugadores del aparato se mantienen; los nuevos se agregan (se pueden desmarcar); si hay uno con el mismo nombre se comparan lado a lado (estrellas, temas, días de uso, última vez) y se elige: el del aparato, el del respaldo o los dos (el del respaldo con otro nombre). Viene marcado el de más avance. Máximo 6 jugadores. Aviso si el respaldo es de una versión más nueva o de la otra app.
- **Deshacer:** antes de cargar se guarda una copia (`…-antes-de-cargar` en el guardado del navegador) y aparece «Deshacer la carga»; después, un resumen de lo que pasó.
- La sección Respaldo, en dos partes (guardar y cargar), cada una con su botón e instrucciones; consejos de iPhone y Android solo en esos aparatos; la nota de pruebas y app final, solo en pruebas.
- Prueba nueva `docs/pruebas-pantallas/respaldo.js` (tablet y celular simulados: guardar, cargar, comparar, nombre repetido, los dos, deshacer, máximo 6): pasa. Novedades: una línea en «Además».

## 3.6.10 — 2026-12-02 (archivos v73)
Patrones: «Se repite» de la lección «Crea patrones» acostado quedaba más chico que antes (la regla nueva de la 3.6.9 era menor que la anterior); ahora crece, igual que el «Se repite» de «Arma el patrón». Revisión completa del capítulo 4: pasa.

## 3.6.9 — 2026-12-02 (archivos v72)
Capítulo 4 (Patrones), lo que encontró la dueña estudiando:
- **Subtítulos más grandes** en toda la unidad («Se repite…», «Número inicial y regla», «Creciente · suma 5», «Regla: suma 3»).
- **«Arma el patrón» y «Arma la secuencia»:** título, «Se repite», casillas y fichas más grandes (sobre todo en tablet y acostado).
- **«Se repite» de las lecciones y de «¿Qué fila sigue el patrón?»** más grande.
- **Acostado, las fichas de las respuestas más grandes** («¿Qué figura falta?» y las demás).
- **Voz:** «suma 5: 10, 15…» se leía «5 y 10 de la mañana»; `vozTxt` cambia «número: número» por «número. número».
- Para ajustar un solo capítulo: `#app` lleva `data-ch` (el capítulo en pantalla); las reglas nuevas usan `#app.stage[data-ch="4"]`.
- Revisión completa del capítulo 4 en 9 tamaños: pasa. `voz.js`: ok.

## 3.6.8 — 2026-12-02 (archivos v71)
**Se deshace el «Siguiente» que espera a Poli (3.6.6 y 3.6.7)**, a pedido de la dueña tras probarlo: el botón de las lecciones vuelve a ser como en producción (3.6.3 = 3.6.5): activo desde el comienzo en los pasos donde Poli explica, y en los pasos con acción, difuminado hasta hacerla. Vuelven a su versión de la 3.6.5 `js/app.js` (`runSteps`; se quitan `waitPoliThen`, `voiceOn` y `stepToken`), `css/style.css` y `docs/pruebas-pantallas/partida.js`; se quita `docs/pruebas-pantallas/boceto-siguiente.js` (las capturas quedan en el repositorio privado). Se rehará desde cero con otra solución.

## 3.6.7 — 2026-12-02 (archivos v70)
«Siguiente» que espera a Poli: **opción A** elegida por la dueña (bocetos en `docs/pruebas-pantallas/boceto-siguiente.js`). Mientras Poli habla, el botón se ve **difuminado, igual que en los pasos con acción** (lo que la app ya usa en todos los capítulos); al activarse, el movimiento suave de siempre. Se quitan el relleno morado (el filtro del difuminado lo dejaba gris, no se veía) y el saltito extra de la 3.6.6.

## 3.6.6 — 2026-12-01 (archivos v69)
**En las lecciones, «Siguiente» espera a que Poli termine de hablar** (dueña, 01-12; `waitPoliThen` en `runSteps`, `js/app.js`), en todos los capítulos:
- Solo **con voz**: el botón parte gris, se va llenando de morado mientras Poli habla y se activa con un saltito al terminar.
- **Sin voz** (o si se apaga mientras habla) queda activo al tiro: el niño decide cuándo terminó de leer.
- En una **lección ya completada** queda libre desde el comienzo (repasar no obliga a esperar).
- Los pasos con acción (tocar, contar, responder) siguen esperando la acción, como antes.
- `partida.js` espera a que «Siguiente» se active.

## 3.6.5 — 2026-12-01 (archivos v68)
Peso, lo que vio la dueña en la tablet:
- **Textos de la balanza que se leen:** el «1 kg» de las pesas va oscuro y más grande (antes gris sobre gris); la harina con su «1 kg» grande en una banda roja más alta; la etiqueta del azúcar más grande.
- **Balanza más grande** en pantallas de pie (`--H:48cqh`, antes 40).
- **Media naranja de verdad:** la mitad redonda abajo y el corte con sus gajos arriba (antes, muy plana, parecía una rodaja).

## 3.6.4 — 2026-12-01 (archivos v67)
Peso, detalle de la dueña: en «más pesado y más liviano» (lección y preguntas de 3 cosas) la mochila se veía más grande que el bus. Las cosas «a escala» se comparaban por su lado más largo (el bus, largo y bajito, quedaba petiso); ahora se comparan por su **superficie** (`escala` en `js/peso.js`): la cereza chica, la mochila mediana y el bus el más grande.

## 3.6.3 — 2026-12-01 (archivos v66)
Ajustes del peso tras probar la dueña:
- **Lección, paso 3** (más pesado y más liviano): las tres cosas en las tarjetas de siempre (en columna en celular de pie, en fila acostado), a escala. Antes iban chicas y abajo, con etiquetas sueltas.
- **Lección, paso 6** (estimar): la mochila en la balanza con 3 paquetes de harina: «pesa lo mismo que 3 paquetes: más o menos 3 kg; ¿30 kg? ¡serían 30 paquetes!». Antes no se entendía.
- **¿Más o menos que 1 kg?:** la pregunta nombra la cosa («¿La sandía pesa más o menos que 1 kg?») y compara con «que» (antes «de 1 kg»); respuestas «Más que 1 kg» y «Menos que 1 kg». En la lección, Poli lee la pregunta completa.
- **Tamaños en la balanza y en las manos:** cada cosa cabe en una caja de ancho y alto según su tamaño (antes solo por el ancho: la harina y la piña quedaban chicas al lado de las pesas).
- **Mismo color:** la pelota o el dulce de la balanza y de la tarjeta salen del mismo color (antes el color se sorteaba en cada dibujo).
- **«¿Cuál pesa más?»:** tarjetas altas, una al lado de la otra.
- **Manos nuevas, vistas de lado:** la palma estirada hacia arriba con la cosa encima, el pulgar arriba y el puño de la manga afuera; la flecha va sobre la mano que baja.

## 3.6.2 — 2026-12-01 (archivos v65)
Portada en **tablet de pie** (dueña: se veía muy chica): Poli, título, línea, banderín y tarjetas de los niños crecen según el alto de la pantalla (`@media (min-width:600px) and (min-height:900px) and (orientation:portrait)` al final de `css/style.css`). En PC y tablet acostada, las tarjetas de los niños un poco más grandes. Revisión general en 12 tamaños: pasa.

## 3.6.1 — 2026-12-01 (archivos v64)
**Portada con menos colores** (dueña, 01-12: «¿Quién va a jugar?» se notaba poco, casi todo blanco y celeste). Elegida la opción **A2 con las figuras de colores** (bocetos en `docs/pruebas-pantallas/boceto-portada.js`):
- Bajo el título, **una sola línea** blanca y suave, «Matemáticas de 2° básico» (antes: cinta amarilla y cinta blanca «Formas, números, medición y más»).
- **«¿Quién va a jugar?» en un banderín morado** con las puntas cortadas, justo encima de las tarjetas (`.home p.who`).
- Las figuras alrededor de Poli siguen de colores. Revisión general en 9 tamaños: pasa.

## 3.6.0 — 2026-12-01 (archivos v63)
**Isla 7 «El peso»** en el capítulo 6 (pedido de la dueña, con el libro de Astoreca 2° básico p256-263 como referencia de método; boceto aprobado: `docs/pruebas-pantallas/boceto-peso.js`). Archivo nuevo `js/peso.js`, cargado después de `js/medicion.js`.
- **Lección:** las dos manos (la que baja tiene lo más pesado), la balanza que se inclina, más pesado y más liviano, el kilogramo (paquete de harina, 1 kg), la balanza equilibrada (se tocan las pesas para contarlas) y estimar («30 kg sería demasiado»).
- **6 tipos de pregunta:** `pe_mira` (¿cuál pesa más o menos? con manos o balanza), `pe_fila` (el más pesado o liviano entre 3, a escala; también naranja entera, mitad y gajo), `pe_kg` (¿más o menos de 1 kg?, junto a la harina), `pe_estima` (2 opciones que difieren 10 veces), `pe_balanza` (contar pesas de 1 kg) y `pe_con` (¿balanza, regla, huincha o reloj?). Solo se comparan cosas de **clases de peso** distintas, para que haya una sola respuesta.
- **Dibujos Gel nuevos:** balanza de dos platillos, pesa de 1 kg con asa (elegida A), manos (una silueta con su manga), harina, sandía, piña, mochila, pluma, saco de azúcar, media naranja y gajo; se reúsan frutas y juguetes del capítulo 5 y cosas de cm y m.
- Juegos «¿Cuál pesa más?» y «¿Cuántos kilos?», Gran Desafío (+5 tipos), Repaso, Mi avance y stickers. Quien ya jugaba ve la isla con «¡Nuevo!»; el Gran Desafío ganado sigue abierto. Medallas: marca `c6b` en `keepEarned` (quien tenía todo conserva «Mente brillante» y el rango).
- Novedades: la tarjeta de la entrega 5 suma el peso (sin subir `APPVER`: una tarjeta por entrega).

## 3.5.9 — 2026-12-02 (archivos v62)
Después de actualizarse, Poli ya no dice la versión (no tiene sentido para un niño; dueña, 02-12): dice una frase entretenida sorteada (`ACT_FRASES` en js/actualiza.js). La versión sigue en el rincón de la portada y en el Rincón de adultos. Solo pruebas.

## 3.5.8 — 2026-12-02 (archivos v61)
Segundo arreglo del descuadre al actualizarse (solo pruebas). La captura de la dueña mostró que **no era zoom**: la página estaba a su tamaño normal, pero la app quedaba **más alta que el teléfono** (la franja de Poli cortada abajo) en la app instalada en Android, después de recargarse. Ahora el alto de la app se mide con JavaScript (`--appH` = `innerHeight`, en js/actualiza.js) al abrir, a los 0,15 / 0,5 / 1,2 / 2,5 s y al cambiar el tamaño o girar, en vez de confiar solo en `100dvh`. No se reproduce en el emulador: confirmar en el celular.

## 3.5.7 — 2026-12-02 (archivos v60)
Arreglo que encontró la dueña (solo pruebas): **después de actualizarse, en la app instalada (Android) la portada quedaba agrandada**, con la mitad de la franja de Poli fuera de la pantalla, y el zoom con los dedos la movía.
- **Causa (probable, no se reproduce en el emulador):** la app dejaba hacer zoom con los dedos y, al recargar, Android recuerda el zoom y el desplazamiento de antes.
- **Arreglo:** sin zoom con los dedos ni doble toque dentro de la app (`maximum-scale=1, user-scalable=no` en `index.html` y `touch-action:pan-x pan-y` en `body`; la lupa de accesibilidad del sistema sigue funcionando); al recargar no se recuerda el desplazamiento (`history.scrollRestoration = 'manual'`) y se parte desde arriba.
- «¿Quién va a jugar?» un poco más chico en celular acostado (la portada se pasaba 1 px).
- Pendiente aparte: el Repaso en celular bajo acostado se pasa 9 px con algunas preguntas (al azar; 1 de 5 pasadas).

## 3.5.6 — 2026-12-02 (archivos v59)
Portada (dueña, solo pruebas): «¿Quién va a jugar?» ya no sale en negro: blanco con sombra violeta, como los títulos de la portada (`.home p.who`).

## 3.5.5 — 2026-12-02 (archivos v58)
Pedidos de la dueña (solo pruebas): la **versión en la portada**, chica y tenue en el rincón de abajo a la derecha (`.vertag`); el aviso «Actualizando Poli…» con **tarjeta blanca** (`ACT_ESTILO = 'A'`). Sirve también para ver la actualización automática en el celular (de la 3.5.4 a la 3.5.5).

## 3.5.4 — 2026-12-02 (archivos v57)
**La app se actualiza sola** (pedido de la dueña; solo pruebas). Archivo nuevo `js/actualiza.js`.
- Al abrir y al volver a la app, revisa por detrás si hay una versión nueva; si no hay (o no hay internet), sigue como si nada.
- Si hay, se aplica en un momento seguro: portada, mapa o al entrar a una isla; nunca dentro de una lección, un juego, el Gran Desafío o el Repaso (espera a que se salga). Aviso «Actualizando Poli…» de 1,7 s sin poder tocar nada (estilos A tarjeta blanca, B sobre violeta, C tarjeta de color; armado el B, `ACT_ESTILO`), recarga, vuelve a la misma pantalla y Poli dice «¡Me actualicé! Ahora tengo la versión X».
- Rincón de adultos, Ayuda: se ve la versión (`APP_VER` y los archivos `v`) y hay un botón «Buscar actualización».
- Probado con dos versiones servidas en el computador: primera vez sin aviso; sin versión nueva, nada; versión nueva en mitad de una lección, espera; al entrar a la isla, aviso, recarga y vuelve a la isla con la versión nueva.
- Regla nueva en `CLAUDE.md` («Publicar una versión», punto 1): subir también `APP_VER`.

## 3.5.3 — 2026-12-02 (archivos v56)
**En producción** (pedido de la dueña): reúne la 3.5.0 a la 3.5.3, «Medición que se ve».
- «Mira aquí»: el marco aparece **mientras** Poli dice qué tocar (antes del «tócalo»), y acepta el toque recién cuando Poli termina (`esperaPoli`, js/mira.js: a diferencia de `afterSay`, tocar la pantalla no la adelanta). Un toque apurado no hace nada y Poli no se corta. Antes el marco aparecía después y se sentía la espera, sobre todo en el reloj.
- Revisión completa del capítulo 6 (9 tamaños): PASA; `actualizar.js` y `voz.js` ok.

## 3.5.2 — 2026-12-02 (archivos v55)
Arreglo de «Mira aquí» que encontró la dueña al probar (solo pruebas).
- **Parecía avanzar solo:** desde la 3.5.1 Poli decía cada frase **antes** de que apareciera el marco, pero esas frases eran la respuesta al toque («Del 0 al 1 hay 1 centímetro. Toca el que sigue»), así que sonaban como si ya se hubiera tocado. Ahora cada parte tiene `say` (qué tocar, antes) y `ok` (la respuesta, después del toque); lo siguiente espera a que Poli termine la respuesta. Textos reescritos en fechas, reloj (2 pasos), cuánto pasa (2 pasos) y cm y m.
- Sin la espera doble al comenzar (antes, sin voz, el primer marco tardaba unos 7 s): la primera instrucción va en la primera parte.
- El toque que adelanta a Poli no marca el marco que aparece debajo del dedo (0,35 s de resguardo).
- Revisión completa de toda la app (9 tamaños, 4.104 pantallas): las 69 fallas son de los capítulos 1 a 3 y «Mis stickers» del capítulo 2 en celulares bajos o acostados, y **ya estaban en producción** (comparado con `main`); el capítulo 6 pasa. `preguntas.js`, `voz.js` y `actualizar.js` ok.

## 3.5.1 — 2026-12-02 (archivos v54)
Ajustes de la dueña tras jugar «Medición que se ve» (solo pruebas).
- **Dibujos elegidos** (boceto `docs/pruebas-pantallas/boceto-medicion-2.js`): niña o niño **D**, una figura entera con cabeza de tamaño intermedio (según quien juega, `gx`); goma blanca de lado redondo con funda de papel fina; plátano curvo; lápiz en perspectiva; **cama** de dos piezas unidas (marco de madera y ropa de cama, sin piezas encimadas). Lápiz de medir de lado, con caras del hexágono y la goma de un lado. **Chocolate:** papel delgado y liso, y el envoltorio no se alarga en las barras largas (se ven más cuadritos).
- **cm y m, Aprende:** paso 4 con el **medidor de pared** (`MO.medidor`): el metro en rojo y tu altura en verde (1 m 20 cm); paso 5 con el cuaderno sobre la regla y su largo (28 cm) y la **puerta con una huincha** y la llave «2 metros (200 centímetros)» (`MO.huinchaPuerta`), sin niño.
- **«¿Con qué medirías…?»:** el dibujo solo, sin regla ni niño (`MO_MODO = 'C'`; así lo hace SM: jirafa, avión, zapatilla). **«¿Qué mide más / menos de 1 metro?»:** sin la comparación de arriba; las respuestas con dibujo grandes (de pie, una debajo de otra).
- **Medir con objetos:** cada dibujo con su etiqueta debajo y la conclusión aparte (`mlab`, `mconc`), en vez de una línea con «·»; en la pregunta de la lección Poli lee el enunciado completo (`askStepV`).
- **Reloj:** en la lección Poli lee la pregunta de AM/PM con su contexto («Poli entra al colegio a las 8:00»); sin el texto final que no aportaba.
- **«Mira aquí»:** el marco verde se cierra completo (`stroke-dasharray:101`, sin `vector-effect`); el marco aparece cuando Poli termina de decir qué tocar (`afterSay`); puede quedar dentro de una caja (`dentro: '.scr'`, la pantalla del reloj); en «cuánto pasa» se ajusta al borde del reloj (`.cbd`). Fechas: la fecha en palabras tiene su lugar desde el comienzo (nada salta) y aparece despacio.
- Revisión completa del capítulo 6 en 9 tamaños: PASA (se arregló un desborde de 6 px en celular bajo acostado); `preguntas.js`, `voz.js` y `actualizar.js` ok.

## 3.5.0 — 2026-12-01 (archivos v53)
**Medición que se ve** (prioridad de la dueña, 01-12; pendientes 8 a 12, 14 y 48). Publicado solo en pruebas.
- **Dibujos nuevos** (`js/medicion-dibujos.js`, `MO`): cuaderno, goma, clip, mano, hoja, cuchara, zapato, plátano; puerta, bus, cama, árbol, pizarra, patio, cancha, pasillo y piscina, más una niña o niño de 1 m 20 y un metro de referencia. Estilo Gel con la forma de cada cosa; los seres vivos en una sola silueta (`uni`: un contorno y los colores recortados adentro). Cada dibujo sabe su medida real (`real`, `dim`).
- **cm y m con la cosa dibujada** (opción A de 3): en «¿Con qué medirías…?» lo chico aparece sobre una regla justa (10, 15, 20 o 30 cm; de pie si es alto) y lo grande junto a ti y al metro, a escala (`MO.escena`); los lugares llevan a la persona adentro. En «¿Qué mide más / menos de 1 metro?» arriba va el metro junto a ti y cada respuesta lleva su dibujo (`.opt.mpic`). Las opciones B (lupa) y C (sola) quedan en `MO_MODO`.
- **Pieza «Mira aquí»** (`js/mira.js`, `miraAqui`): resalta una parte con un aro que late y una burbuja; al tocarla queda el marco verde que se dibuja despacio y sigue la siguiente. Estilos A (elegido), B (foco) y C (manito) en `MIRA_ESTILO`. Los marcos siguen al dibujo si este se mueve.
- **Lecciones que se tocan:** fechas (día, mes y año de la fecha corta), reloj (la hora y los minutos; 00 en punto y 30 y media; hora y minutos en `tspan` `.chh`/`.cmm`), cuánto pasa (relojes en fila con «+ media hora» en cada salto; 9 → 10 → 11 sumando «1 hora», «2 horas»), cm y m (tocar cada espacio de 1 centímetro en la regla, `ruler({ seg })`; palabras completas; el metro junto a ti; lo chico en cm y lo grande en m).
- **Medir con objetos en los dos sentidos:** «con algo más grande salen menos» (`unidadQ`, 4 pares de unidades, objetos al azar y las dos unidades dibujadas juntas con `MD.unitPair`); la lección muestra los dos sentidos con objetos que cambian.
- **Chocolate nuevo:** tableta con cuadritos en relieve, mordida, papel plateado y envoltorio abierto con franja dorada.
- Novedades: una línea más en la tarjeta de la entrega 5 (sin subir `APPVER`). Revisión completa del capítulo 6 en 9 tamaños: PASA (0 fallas); `preguntas.js`, `voz.js` y `actualizar.js` ok.

## 3.4.13 — 2026-12-01 (archivos v52)
Rincón de adultos más directo (pedido de la dueña).
- **Novedades:** se ven directo en la sección (tarjetas por fecha), sin un texto y un botón para ir a otra pantalla.
- **Instalar la app:** si ya está instalada, la sección no aparece (`aSecs`, `appInstalled`). Si no lo está, la portada muestra el botón **«📲 Instalar»** junto a «Recorrido» y «Adultos»: en Android abre la instalación del navegador y en iPhone muestra los pasos (`askInstall`, `INSTALL_STEPS`). En celular va solo con su ícono, para que quepan los botones de la barra. Cuando la app queda instalada, el botón se va.
- **«Recorridos» pasa a llamarse «Ayuda»:** botón para ver el recorrido del mapa y una guía corta de las secciones del Rincón (el Rincón no tiene recorrido: es sobrio y cada sección se explica sola).
- Los pasos para instalar incluyen el computador (Chrome o Edge). Probado también en PC (1366 y 1920 px).
- Arreglo: en tablet, un texto largo ensanchaba el panel del Rincón y se cortaba a la derecha (`.apanel{min-width:0}`).

## 3.4.12 — 2026-12-01 (archivos v50)
Preparación para que la usen otras familias del curso.
- **Correo para reportes y opiniones:** `FEEDBACK_MAIL = 'wolftechco.apps@gmail.com'` (cuenta neutra del proyecto, sirve aunque la app cambie de nombre). En el Rincón de adultos, «Ayúdanos a mejorar» ahora muestra «Enviar por correo» (abre el correo del adulto con el reporte anónimo escrito; nada se envía solo).
- **Bienvenida:** la línea bajo el título decía «Mundo de Formas y Números», el nombre antiguo. Ahora dice «Formas, números, medición y más».
- Revisado el recorrido de una familia nueva (bienvenida, nombre, niña o niño, los 12 pasos del recorrido, mapa, primera lección y Rincón de adultos) en celular de pie y acostado y en tablet: sin errores.

## 3.4.11 — 2026-12-01 (archivos v49)
**Cada símbolo con un solo significado** (dueña, opción A): la flecha es «un paso atrás» y la islita es «volver a la isla». En los juegos de una isla (preguntas de los capítulos 3 a 6, y Construye, Caza y Pinta de los capítulos 1 y 2) no se retrocede, así que el botón de arriba ahora es la islita (`render`, clase `isle` en `#btnBack`), en vez de una flecha que llevaba a la isla. En «Aprende» siguen la flecha y la islita junto a los puntitos. El Gran Desafío, el Taller y las demás pantallas mantienen la flecha (vuelven a la pantalla anterior). Revisión en 4 tamaños de todos los capítulos: sin fallas nuevas.

## 3.4.10 — 2026-11-30 (archivos v48)
**Islita para volver a la isla desde «Aprende»** (dueña, 30-11; pendiente del 23-11): al inicio de los puntitos de avance de cada lección de isla va una isla Gel (palmera frondosa en un círculo de mar, `isleSvg` en `js/app.js`) que lleva directo a la isla. La flecha de arriba sigue retrocediendo un paso. En las lecciones de inicio de capítulo no aparece (vuelven al mapa). El botón tiene el alto de un puntito y el dibujo sobresale, así la fila no crece. Revisión en 6 tamaños (capítulos 1 a 6): las mismas fallas de antes en celulares chicos de los capítulos 1 a 3, ninguna nueva. «Otra vez» queda para la revisión de la app por fases.

## 3.4.9 — 2026-11-30 (archivos v47)
**Regla de avance B** (dueña, 30-11): en cada isla los juegos se abren al hacer «Aprende» (`gameLocked`, tarjeta con candado y aviso de Poli); la isla siguiente se abre al ganar **1 juego** de la anterior (`prevDone`; las lecciones de inicio solo piden hacerlas). **Lo abierto nunca se cierra:** `save.open` guarda las islas que ya estuvieron abiertas y, para quien ya jugaba, se arma la primera vez con la regla antigua (`knowOpen`). `cleanProfile` acepta `open`. Línea nueva en la tarjeta de Novedades de esta entrega (sin subir `APPVER`).

## 3.4.8 — 2026-11-30 (archivos v46)
**Novedades por entrega, no por versión** (pedido de la dueña): las 5 tarjetas de 3.3.0 a 3.4.4 (Medición, crear patrones, fichas Gel, «¡Nuevo!» en el mapa, calendario que se toca) quedan en **una sola** tarjeta del 30-11, con los arreglos chicos en una línea «Además». Se corrige la fecha de Medición (decía 01-12, una fecha futura). La tarjeta conserva `v: '3.4.4'` y `APPVER` no sube: quien ya vio la ventana no la vuelve a ver. Regla nueva en `CLAUDE.md` (Forma de trabajo · Novedades).

## 3.4.7 — 2026-11-30 (archivos v45)
- **Serpiente con contorno suave:** la cabeza se veía hecha de líneas rectas (el contorno eran tramos cortos). Ahora es una curva continua (Catmull-Rom a Bézier), con más puntos en la cola y la cabeza, la nariz redonda, el brillo curvo y la onda más suave (sin puntas en el lado de adentro de las curvas).

## 3.4.6 — 2026-11-30 (archivos v44)
Tercera ronda de la dueña.
- **Serpiente sin lengua suelta:** la boca ya está en la cara; la lengua fuera de la boca se veía como una pieza aparte.
- **Lección de los 12 meses:** al mostrar el mes actual, los demás quedan en gris para enfocarlo (`monthsStrip`, opción `dim`); la pausa baja de 2,6 a 1,7 segundos.

## 3.4.5 — 2026-11-30 (archivos v43)
Segunda ronda de la dueña tras probar la 3.4.4 en el celular.
- **Lo encontrado se marca con un marco verde que se dibuja despacio** (como el aro rojo), en vez de un cuadro verde que aparecía de golpe: días del calendario, el número que faltaba y el mes en la lista (`.gfr`).
- **Lección de los 12 meses con pausa:** primero «un año tiene 12 meses» y, un momento después, el marco del mes actual.
- Nombres de los meses centrados en su casilla.
- **Serpiente de una sola pieza:** el contorno sigue el cuerpo ondulado, desde la cola en punta hasta la cabeza más ancha (se calcula punto a punto).
- **Dino de una sola silueta:** cabeza, cuello, lomo, cola y patas con el mismo contorno.

## 3.4.4 — 2026-11-30 (archivos v42)
Ajustes que encontró la dueña al probar en el celular (lista completa y análisis en `poli-referencias`, `planes/entrega-5/ajustes-30-11.md`).
- **Responder tocando el dibujo:** `choice` acepta `tap` (la respuesta se toca en el dibujo), `reveal` (al acertar, la respuesta aparece en el dibujo) y `hintFx` (al equivocarse, se ilumina dónde mirar). `qArgs(q)` lo pasa desde quizGame, Repaso, askStep y las herramientas.
- **Medición:** «el segundo viernes», «una semana después», «ayer y mañana» se responden tocando el calendario; «meses antes y después» tocando la lista de meses, que ahora muestra número y nombre (3 columnas de pie). En «¿Qué número falta?» el número aparece en verde en el calendario. Las preguntas del día de la semana iluminan la columna como pista. Lección del calendario: se tocan los 12 meses en orden y termina en el mes actual.
- **Reloj:** la hora ya no se sale de la pantalla del reloj con AM o PM (dos cifras más chicas); botón «+ media hora» alineado con el contador («0 minutos» al partir); la hora se ilumina como pista; pistas más cortas en «¿Cuánto tiempo pasa?».
- **Voz:** `vozTxt` (en `speak`) traduce lo escrito a cómo se dice: AM/PM («a eme», «pe eme»), 9:00 y 9:30, $ (pesos), cm, m, NO. Herramienta nueva `docs/pruebas-pantallas/voz.js`.
- **Patrones:** las torres de «patrones que crecen» ya no se salen por los lados en celular (alto según la proporción del dibujo, `--ar`). En «patrón combinado», Poli decía una cuenta falsa («21 más 6 es 19»): ahora dice la resta que toca.
- **Repetidas:** `freshQ` reconoce una pregunta repetida por lo que se lee y no por el adorno (los relojes cambiaban de color y orejas y «¿Cuánto duró?» se repetía).
- **Dibujos con su forma real:** serpiente (cabeza, cola en punta y manchas), chocolate (tableta y envoltorio), tren con locomotora; en el capítulo 5, pez con aletas y dino de lado.
- `revisar.js` detecta dibujos que se salen de la pantalla por los lados y la hora fuera del reloj.

## 3.4.3 — 2026-11-29 (archivos v41)
**Islas nuevas marcadas en el mapa** (opción A, elegida por la dueña): lo ganado nunca se pierde y lo nuevo se ve.
- `save.isles` (islas que el niño ya conocía) se arma la primera vez que abre el mapa (`knowIsles`, `js/app.js`): un jugador nuevo conoce todas; uno que ya jugaba, todas menos las de la 3.4.0 (`ISLES_340`). Toda isla que se agregue después sale con la cinta **«¡Nuevo!»** para quienes ya jugaban, hasta que hagan su lección. Poli lo avisa en el mapa.
- **Gran Desafío:** uno ya jugado **no se vuelve a cerrar** ni pierde estrellas; si el capítulo creció desde la última vez (`save.chalN`), dice «¡Nuevo!» porque trae preguntas nuevas.
- `cleanProfile` acepta `isles` y `chalN` en los respaldos.

## 3.4.2 — 2026-11-29 (archivos v40)
Capítulo 4, parte 2 de 2 del formato nuevo: **dibujos Gel 3D** (aprobados por la dueña con capturas).
- Fichas de colores y figuras (`tokSvg`, piezas de `MG.KIT`): volumen, contorno del mismo color, brillo y carita; las figuras mantienen su silueta exacta. Las usan las 5 islas del capítulo.
- Torres de cubos gel con carita en el cubo de arriba.
- Lección de inicio: dibujos propios (collar, polera a rayas, baldosas, semana) en vez de emojis.
- Revisión completa del capítulo 4 en 9 tamaños: solo el «¡Nuevo!» cortado 5 px que ya venía de antes.

## 3.4.1 — 2026-11-29 (archivos v39)
Capítulo 4, parte 1 de 2 del formato nuevo: **escenario** encendido (`STAGE_CH = [4, 5, 6]`).
- Fichas, torres de cubos, secuencias de números, fósforos, el monedero y el juego «arma» crecen con el espacio de cada pantalla (reglas `@container` al final de `css/style.css`, solo dentro de `#app.stage`).
- Las respuestas de varias fichas («¿qué parte se repite?») van en columna en el celular de pie; arreglado un alto fijo antiguo que estiraba las fichas acostado.
- Revisión completa del capítulo 4 en 9 tamaños y de los capítulos 5 y 6: solo queda el «¡Nuevo!» cortado 5 px que ya venía de antes.
- Parte 2 pendiente: fichas en estilo Gel (con lámina de bocetos antes).

## 3.4.0 — 2026-11-29 (archivos v38)
Capítulo 4: **crear patrones** (temario de la prueba del 2-12: identificar, crear y continuar), en `js/patrones-crear.js`.
- Dos islas nuevas al final del capítulo 4: **Crea patrones** (figuras y colores) y **Crea secuencias** (números), con lección, 2 juegos, sticker, Repaso, Mi avance y entrada al Gran Desafío (el desafío del capítulo sortea 8 de sus 15 tipos).
- **Juego nuevo «arma»** (`buildRound`, `buildGame`): el niño arma el patrón o la secuencia tocando fichas o números en orden, con lo que se repite o el número inicial y la regla a la vista.
- 10 tipos de pregunta nuevos según SM Savia 2° básico U4 (p126-137, Cuaderno p44): ¿qué fila sigue el patrón?, ¿qué fila tiene un error?, ¿cuántas veces se repite?, comienza en… y suma…, ¿cuál es la regla?, ¿qué número está mal? (bingo), patrón combinado, creciente o decreciente, el monedero y los fósforos (3, 6, 9…). `preguntas.js`: 3000 por tipo, ok.
- Mismo formato que el resto del capítulo 4 (fichas planas, sin escenario); el paso del capítulo 4 al escenario y a fichas Gel queda pendiente.
- Medallas: marca `c4b` para conservar «Mente brillante» y el rango más alto a quien tenía todo.

## 3.3.0 — 2026-12-01 (archivos v37)
Entrega 5: **capítulo 6 «Medición»** (prueba del colegio del 2-12), en `js/medicion.js`, con el mismo motor de los capítulos 3 a 5 y el escenario (`STAGE_CH`).
- **Contenido:** Bases Curriculares 2° básico OA 17 (calendario), OA 18 (horas y medias horas en reloj digital) y OA 19 (longitud con unidades no estandarizadas, cm y m); orden y forma de preguntar de SM Savia 2° básico, Unidad 5 (con peso mayor que los OA, decisión de la dueña). Peso y crear patrones quedan para después.
- **Islas:** inicio «¿Qué es medir?» y 6 islas (El calendario, Fechas y semanas, El reloj digital, ¿Cuánto tiempo pasa?, Medir con objetos, Centímetros y metros), cada una con lección para tocar y 2 juegos, más el Gran Desafío. Stickers, Repaso y Mi avance por isla.
- **36 tipos de pregunta**, al azar y con una sola respuesta correcta (`preguntas.js`, 3000 por tipo); los juegos sacan 5 de su bolsa sin repetir tipo seguido. Calendarios reales (la semana parte el lunes), AM y PM junto a «de la mañana / de la tarde o noche».
- **Dibujos Gel 3D** (piezas compartidas desde el capítulo 5 en `MG.KIT`): calendario, reloj digital con orejitas que cambian, regla, 8 objetos para medir, clips, gomas, cubos, huellas, semana, horario, saltos de 1 metro, sol y luna. Calendario, reloj y regla llevan números y rayas planos para leerlos exactos.
- **Medallas:** `keepEarned` revisa cada capítulo nuevo (`NEWMARK`, marcas `c5` y `c6`): quien tenía todo conserva «Mente brillante» y el rango más alto.
- `revisar.js` y `preguntas.js` incluyen el capítulo 6.

## 3.2.0 — 2026-11-22 (archivos v36)
Entrega 3.1, fase 2: figuras nuevas del capítulo 5 en estilo **Gel 3D** (kawaii, elegido por la dueña; regla de figuras en `CLAUDE.md`).
- **Dibujos Gel 3D** (`js/multiplicacion.js`, bloque `MG`; molde y capturas en `docs/pruebas-pantallas/boceto-gel.js` y `figuras.js`): degradado de volumen, contorno del mismo color más oscuro, brillos, ojos grandes con dos brillos, mejillas y sombra en el suelo. 19 cosas de todo el mundo que se sortean (frutilla, manzana, cereza, naranja, cupcake, dona, macarón, helado, dulce, sushi, autito, pelota, patito, osito, dinosaurio, pollito, pez, chinita, crayón), cada una con su recipiente gel y una tarjeta de color pastel que no se pierde en el cielo. Bicicletas, sobres de láminas, filas (ahora dulces con carita) y cuentos (dibujos propios en vez de emojis) con el mismo estilo.
- **Textos:** «en cada bandeja / caja / tina…» (campo `c1` del tema) en vez de «en cada uno»; la lección de inicio sortea la cosa (antes siempre sopaipillas); las filas hablan de dulces.
- **Movimiento suave** (`css/style.css`, bloque «figuras Gel 3D»): saltito al aparecer, rebote al tocar un grupo y cada cosa se ilumina al contar en la lección; respeta «reducir movimiento».
- **Medidas:** los dibujos informan `--vw/--vh` en la escala de los platos de antes (`K104`), así las pantallas ya probadas calzan. Revisión completa del capítulo 5 en 9 tamaños: sin desbordes (solo queda el «¡Nuevo!» cortado, ya conocido). Preguntas (una sola correcta) y partida completa: sin cambios.
- Sin cambios en el guardado (`SAVEVER` sigue en 2) ni en el recorrido.

## 3.1.1 — 2026-11-22 (archivos v35)
Entrega 3.1, fase 1: el capítulo 5 aprovecha mejor el espacio de la pantalla.
- **Escenario del capítulo 5** (`STAGE_CH = [5]` en `js/app.js`, bloque «Escenario» al final de `css/style.css`): la zona de juego mide su espacio (`container-type:size`) y dibujos y respuestas crecen con él. Preguntas con 86–96 % del alto útil (antes 36 % en celular de pie y 46 % acostado) y lecciones con 76–84 %, sin deslizar, medido en 8 tamaños.
- **Distribución:** de pie, pregunta arriba, dibujo al centro y respuestas grandes abajo; acostado (celular, tablet y PC), dibujo y respuestas forman un grupo centrado con separación fija (opción B3).
- **Dibujos:** bicicletas y platos quedan dentro de sus tarjetas en todos los tamaños; en Mi avance las pestañas de capítulos ya no se tapan.
- **Herramienta de revisión** (`docs/pruebas-pantallas/revisar.js`): paralela, todos los capítulos, pasa / no pasa y láminas de capturas; la medición avisa si algo se sale.
- Sin cambios en el guardado (`SAVEVER` sigue en 2). Sin novedades para familias ni cambio de recorrido.

## 3.1.0 — 2026-11-21 (archivos v34)
Entrega 3: capítulo 5 de Multiplicación y barra de capítulos que crece. Método de referencia: texto de 2° básico de una editorial (páginas no incluidas en el repositorio); ejercicios, textos y dibujos son propios.
- **Capítulo 5: Multiplicación** (`js/multiplicacion.js`): lección de inicio «¿Qué es multiplicar?» (contar de a grupos → suma de iguales → «veces» → signo «·», que Poli lee «por»), 4 islas con lección y 2 juegos (Sumas que se repiten · ¿Es multiplicación? · La tabla del 2 con «parte y suma» · Las tablas del 5 y del 10) y Gran Desafío (`challengeMul`). Se enchufa al motor del capítulo 3 (islas tipo `num`, `NQ`, `NUMLESSON`, `NUMGAME`, `quizGame`). Los 4 temas entran a `TOPICS` y `N_TOPIC` (Repaso y Mi avance). Reglas: en los dibujos el primer número son las veces y nunca se ofrece la multiplicación dada vuelta como respuesta incorrecta; en las tablas se pregunta por el resultado; números hasta 100. Probado con 54.000 preguntas: siempre una sola correcta y opciones distintas. Estrellas 82 → 98 y stickers 30 → 36.
- **Barra de capítulos (opción B + A):** ícono por capítulo (`CH[k].ico`, nombre en `CH[k].nm`); el elegido muestra su nombre; si no caben, los demás quedan como ícono (`.compact`) y, si aun así no caben, la fila se desliza con el siguiente asomándose (`.slide`, `fitChapRow`). Los íconos se mueven de vez en cuando, «¡Nuevo!» (`NEWCH`) hasta que entra a la lección de inicio y Poli dice el nombre del capítulo al tocarlo. Igual en el mapa, Mis stickers y Mi avance.
- **Lo ganado no se pierde:** `medalsEarned` suma las medallas ya anunciadas (`save.badges`); `keepEarned` (una vez por jugador, marca `c5`) conserva «Mente brillante» y el rango más alto a quien ya los tenía. Los niveles de medallas quedan para la entrega 4. `cleanProfile` acepta el desafío de todos los capítulos.
- **Recorrido:** `TOURVER` 4 (la fila de capítulos cambió).
- Sin cambios en el guardado (`SAVEVER` sigue en 2).

## 3.0.0 — 2026-11-21 (archivos v33)
Entrega 2: estructura nueva (decisiones y diseño en `PLAN.md`, sección 4). Respaldo de la app antes de este cambio: rama `respaldo-2.4.1`.
- **Mapa y entrada (3a):** un solo menú «+» en todos los tamaños (se quitó la segunda fila `.mbtns`); arriba a la izquierda la **casita** (`askHome`: ventana suave «¿Cambiamos de jugador?» o «¿Volvemos a la portada?») y el «+» (Repaso · Mis premios · Mi avance · Adultos, este último aparte y gris). El contador de estrellas es un botón con «›» que se mueve cada tanto y lleva a Mis premios. En celular de pie el título dice «Mapa». Portada sin la tarjeta «Agregar» y con «🔒 Adultos» junto a «Recorrido». Al abrir: con un solo jugador va directo a su mapa (`boot`).
- **Mis premios (3b, `js/premios.js`):** 4 tarjetas que flotan cada una a su ritmo y rebotan al tocarlas, sobre un fondo de formas en movimiento (`prizeBg`); el dibujo se ajusta al alto con `container-type:size`. Detalles: **Mis stickers** con pestañas de capítulos y su resumen (`chapTabs`), **Mis medallas** (racha arriba; al tocar, Poli dice cómo se gana) y **Ropa de Poli**. `js/medallas.js`, `js/guardarropa.js` y `js/diploma.js` vienen de `integrada-2.8.6` (se quitaron sus secciones viejas de Mi avance). Poli celebra en el mapa, una sola vez y con confeti, las medallas nuevas (al actualizar: todas las que ya tenía).
- **Mi avance (3c):** sin candado y solo del jugador actual. Camino de 5 piedras por tema con una estrella que camina; estados 🔒 🌱 💪 🚀 🏆 👋 (`levelOf`), bajo 70 % en naranjo («¡Vamos a practicar!»), nunca rojo. Pestañas de capítulos con mini camino y 💪. Línea para la familia con las respuestas de hoy (`save.today`). Frases de Poli al entrar y al tocar un tema (`TOPIC_SAYS`). «🔒 Elegir temas del Repaso» abre el Rincón en el jugador.
- **Rincón de adultos (3d, `js/adultos.js`, reemplaza `viewParent`):** candado con tablas del 6 al 9, distinta cada vez y sin repetir la anterior, 3 intentos. Sobrio y sin Poli (avisos escritos). Tablet y PC: secciones a la izquierda; celular: lista → sección. Secciones: Jugadores (crear hasta 6, nombre, niña/niño, temas del Repaso, borrar con confirmación dentro de la app, sin `confirm()`), Avance de todos, Novedades, Respaldo (confirmación dentro de la app), Instalar, Ayúdanos a mejorar y Recorridos. Crear jugadores solo aquí (en la portada solo la primera vez).
- **Guardado:** `SAVEVER` 2. Paso 1 → 2 en `MIGRATIONS`: agrega `badges: []` y `acc: ''`; no se renombra nada. `today` ({ d, n, ok }) se guarda en `track()`. Los tres pasan por `cleanProfile`. La clave `poligonos-magicos-v1` no cambia.
- **Recorrido:** `TOURVER` 3, con pasos nuevos para la casita y las estrellas; el «+» se abre en todos los tamaños. Se quitó el recorrido de Ajustes (el Rincón es sin Poli).
- **App final y ambiente de pruebas separados:** viven en la misma dirección base (wolftechco.github.io), así que compartían el progreso y cada una borraba los archivos sin internet de la otra. Ahora `KEY` acepta `self.POLI_KEY` (solo lo define pruebas, en un archivo que no pasa a la final) y el service worker solo borra sus propias versiones (`/^poli-v\d+$/`).
- **Unidades 1 a 3 en celular acostado (pendiente 4 de la entrega 1.1):** las preguntas de números («Valor del dígito», «Elige la suma», Gran Desafío) ocupaban ~40 % del alto; ahora el número y las opciones crecen con el alto. En 667 × 375 y 740 × 360 la lección de cuerpos 3D, la caza y la suma por columnas ya no se pasan (antes 7-12 px). Los títulos ya no repiten la pregunta: «Valor del dígito», «Elige la suma», «Forma el número» y «Cuenta los bloques».

## 2.4.1 — 2026-11-21 (archivos v25)
Ajustes visuales pedidos por la dueña al probar la entrega 1 (ver `PLAN.md`, sección 3.1). Sin novedades para familias.
- **Presentación de la isla:** la clase `.hero` es de la portada (ancho fijo y `aspect-ratio:1`) y también se aplicaba a `.hub .hero`: la figura y su texto quedaban angostos, pegados a la izquierda (43 px fuera del centro en celular vertical) y con un hueco en medio. Ahora `.hub .hero{width:auto;aspect-ratio:auto}`. En vertical (≤820 px) la figura queda centrada y ocupa el alto sobrante (`grid-template-rows:1fr auto`); en tablet vertical es más grande; en **celular acostado** la figura va a la izquierda y su texto (título y recuadros) a su lado, con lo que no hay que deslizar (la isla de Unidad, decena y centena ya no se pasa 29-38 px). Vale para las islas de figuras 2D, 3D, números y patrones.
- **Pantalla de felicitaciones** (juego, lección, Repaso y desafío; en celular acostado): formato **B** elegido por la dueña, con la estrella a la izquierda y el título y el mensaje a su lado en dos líneas (antes se repartían por todo el ancho). En el desafío, las 3 estrellas quedan juntas a la izquierda.
- **Patrones que crecen:** las filas de la torre se ajustan a la torre más alta (`towerSvg`, mínimo 5; antes siempre 11), así los cubos salen más grandes; en celular acostado la torre y las opciones van juntas en el centro (no en extremos opuestos) y en la lección la torre comparte el alto con el título.

## 2.4.0 — 2026-11-21 (archivos v24)
- **Reporte de uso y opinión** (`js/opinion.js`, sección "Ayúdanos a mejorar" en Ajustes): estrellas de 0,5 a 5 (mitad izquierda = media estrella; también con teclado) y comentario opcional de hasta 300 caracteres. Arma un reporte anónimo ("Perfil 1", "Perfil 2"…, código al azar por dispositivo) con estrellas ganadas, temas, días de uso, respuestas y % a la primera. El adulto lo ve completo y lo comparte con "Copiar reporte" o "Guardar archivo". Nada sale solo: la CSP no cambia. Para recibirlo por correo, escribir el correo del proyecto en `FEEDBACK_MAIL` (`js/opinion.js`): aparece "Enviar por correo".
- `save.days`: días en que practicó (últimos 90), se guarda en `track()` y se limpia en `cleanProfile`.
- **Saludo según el momento** en el mapa (buenos días / tardes / noches, una vez por visita) y, si hace más de 3 días que no practica, invita al Repaso.
- **Mejor voz en español**: `pickVoice` puntúa acento y calidad (natural/neural/online/Google) y evita las voces básicas.
- Recorrido de Ajustes: paso nuevo para "Ayúdanos a mejorar" (`TOURVER_AJ` 2). `TOURVER` 2: cambian botones del mapa y la portada.
- **Capítulo 4: Patrones** (`js/patrones.js`): lección de inicio ("¿Qué es un patrón?"), 3 islas (colores, figuras, patrones que crecen con torres de cubos), cada una con lección y 2 juegos, y Gran Desafío (`challengePat`). Se enchufa al motor del capítulo 3 (islas tipo `num`, `NQ`, `NUMLESSON`, `NUMGAME`, `quizGame`); preguntas al azar con `freshQ` y siempre con una sola respuesta correcta (probado con 24.000 preguntas). Los 3 temas entran al Repaso del día y a Mi avance (`TOPICS`, `N_TOPIC`). `islandNum` usa `F.ch` para recordar el capítulo.
- **Botones más claros:** la portada muestra una **campana** 🔔 para Novedades (antes una estrella ✨); el menú del mapa en celular es un **"+"** dorado (antes 4 puntitos de colores); el mapa tiene **botón de volver a la portada** (`backTarget`); Ajustes dice solo "Recorrido".
- **Ajustes y secciones de adultos:** botones más chicos y formato "texto + botón" cuando cabe (Novedades, Respaldo, Instalar); nombre, "Cambiar" y "🗑️ Borrar" en una sola fila; "Desbloquear" más chico y en la misma fila que su texto. Clases `.split` / `.splitrow` / `.stack` (no usar `.col`: ya existe y pone en columna).
- **Pantallas:** en celular las pestañas de capítulos caben en una fila (el número va en `<span class="cn">` y se oculta); en celulares bajos (360×640) la isla se compacta para que la última tarjeta no quede bajo Poli. En celular horizontal bajo (667×375, 740×360, 844×390) las preguntas de patrones llevan la fila de fichas arriba y las opciones abajo en una sola fila, y el Repaso compacta su etiqueta y barra de avance, para que todo quepa sin deslizar.
- **Capítulo 4 en celular acostado:** fichas, opciones y torres de cubos más grandes para llenar el espacio (antes quedaban chicas y con vacío arriba y abajo); las lecciones de patrones van centradas (fichas arriba, título abajo); los títulos de los juegos ya no repiten la pregunta ("Sigue el patrón", "Las torres crecen", "Completa las torres"); los íconos de las islas llenan su cuadro como los de las otras unidades y la tarjeta del juego 1 tiene su propio ícono (`F.ico` en `islandNum`). Las torres toman su ancho de `--n`.
- **Botón "+" del mapa:** del mismo tamaño que los otros botones, dorado con relieve, borde blanco y brillo, con el signo más chico (antes era plano y su signo más grande que el resto).
- **Textos:** el saludo del mapa dice el nombre una sola vez ("¡Buenos días, Ana! Sigamos con la isla…") y las lecciones de cada isla ya no repiten "¡Hola, nombre!" al empezar; el nombre se usa al saludar y al celebrar.

## 2.3.1 — 2026-10-30 (archivos v23)
- Recorrido en celular: en los pasos de Repaso, Álbum, Mi avance y Ajustes se abre el menú de los 4 puntitos y se ilumina la opción de la que habla Poli; se cierra al pasar al paso del sonido.

## 2.3.0 — 2026-10-30 (archivos v22)
- **Novedades:** ventana que aparece una vez por dispositivo al actualizarse, con lo nuevo de la versión; historial en la portada (botón ✨ junto al volumen) y en Ajustes. Quien instala por primera vez no la ve. `js/novedades.js`.
- **Recorrido con Poli** (`js/recorrido.js`): 10 pasos sobre un mapa de muestra que no se guarda (`demoMode`); se avanza tocando la varita; "Saltar". Aparece la primera vez que se entra al mapa y se repite desde la portada ("🧭 Recorrido con Poli"), también sin perfiles. `TOURVER` permite volver a mostrarlo cuando cambie la estructura.
- **Recorrido de Ajustes** (para adultos), con su botón y versión propia (`TOURVER_AJ`).
- **Portada:** tarjetas de niños en una fila con flechas ‹ › cuando no caben (hasta 6), sin deslizar la portada.
- **Botones de símbolo:** al pasar el mouse se levantan y muestran su nombre; en pantallas táctiles, mantener presionado muestra el nombre y Poli lo dice, sin activar el botón. El volumen indica "Silenciar" / "Activar sonido".
- **Ajustes:** la multiplicación permite 3 intentos (con otra multiplicación) antes de volver al mapa.
- **Mi avance:** texto del pie más grande.

## 2.2.1 — 2026-10-30 (v21)
- Mi avance: casilla "entra al Repaso" en cada tema, bloqueada hasta resolver una multiplicación; sale de Ajustes.

## 2.2.0 — 2026-10-29 (v20)
- Tren de números: colores al azar y Poli nombra el color real del vagón que toca.
- Todo cabe en pantalla sin deslizar (12 tamaños medidos); celular horizontal reorganizado.
- Al acertar se espera a que Poli termine de hablar (`afterSay`); tocar la pantalla salta la espera.
- Mapa: Repaso, Álbum, Mi avance y Ajustes como botones (tablet/notebook) o botón de 4 puntitos (celular). Taller libre como isla del capítulo 1.
- Panel de apoderado dividido en **Mi avance** (sin clave) y **Ajustes** (con clave).

## 2.1.0 — 2026-10-29 (v18–v19)
- Perfiles por niño o niña (hasta 6), pregunta niña/niño y textos adaptados; el progreso anterior pasa al primer perfil.
- "Volver" en las lecciones lleva al paso anterior.

## 2.0.0 — 2026-10-29 (v16–v17)
- Nuevo nombre **Aprende con Poli** (repositorio `aprende-con-poli`) y portada con Poli grande.
- App instalable (manifest, íconos) y sin internet (service worker); letra incluida (sin Google Fonts); CSP.
- Respaldo del progreso (guardar/cargar, con validación) y guardado versionado (`MIGRATIONS`).

## 1.4.0 — 2026-10-29 (v15)
- Repaso del día y panel de apoderado (aciertos por tema, temas del repaso); limpieza del nombre.

## 1.3.0 — 2026-10-29 (v13–v14)
- Isla "Sumas de C, D y U" con botón de Ayuda; ejercicios al azar en todas las secciones sin repetir en la sesión.

## 1.2.0 — 2026-10-29 (v12)
- Capítulo 3: Números (unidad, decena y centena, valor posicional, tabla del 1000, secuencias), método Singapur. Nombre "Mundo de Formas y Números".

## 1.1.0 — 2026-10-28
- Capítulo 2: Figuras 2D y 3D (cuerpos en 3D que se giran y se pintan), versión para celular y publicación en GitHub Pages.

## 1.0.0 — 2026-10-28
- *Mundo de Formas*: Capítulo 1, Polígonos.
