# Aprende con Poli — guía para trabajar en el proyecto

App web estática (HTML, CSS y JS puro, sin build) para niñas y niños de toda la educación básica (hoy, contenido de 2°), guiada por la mascota Poli.
Publicada con GitHub Pages desde `main`: https://wolftechco.github.io/aprende-con-poli/ · Contexto en `README.md`, historial en `CHANGELOG.md`.

## 1. Al empezar cada chat (en este orden)
| Repositorio | Qué guarda | Ambiente |
|---|---|---|
| `aprende-con-poli` (público) | La app final y estas reglas | **Producción**: su `main` |
| `aprende-con-poli-pruebas` (público) | La misma app con lo «solo de pruebas» | **Pruebas**: su `main`, con la etiqueta 🧪 |
| `poli-referencias` (**privado**) | El plan, los diseños y las investigaciones | — |

1. Conectar `poli-referencias` y leer su `CLAUDE.md`, `planes/PLAN.md` y **`planes/DECISIONES.md`** (lo ya decidido y lo que se probó y no funcionó). **Antes de dibujar o cambiar una pantalla, buscarla ahí** y en el `CHANGELOG`; al decidir algo, anotarlo el mismo día con su porqué.
2. En los tres repositorios: `git fetch origin`, ver las ramas por fecha y cuántos commits llevan por delante de `main`. **Lo real manda** sobre el plan; si no coincide, corregir el plan y avisar a la dueña.
3. Partir la rama desde `main`, o desde la rama de desarrollo si hay una por delante. Con dudas entre dos, preguntar.
4. Guardar y subir **seguido**: una sesión puede cortarse sin aviso. Actualizar el plan al terminar cada fase.

## 2. Cómo trabajamos con la dueña
- Explicar en simple, sin jerga. Todo en español de Chile.
- **Primero bocetos con capturas** (2 o 3 opciones y una recomendada) en lo que toca todos los capítulos, dibujos nuevos o el diseño. Después se construye. Con «modo plan» o «muéstrame primero», no se sube nada.
- **Planear cada pantalla por tamaño antes de construir.** Acostado: no todo en una línea (dibujo a un lado, respuestas al otro). De pie: no todo chico y espaciado. Si algo no cabe, proponer ideas antes de dejar que se deslice.
- **Lo nuevo va completo:** lección, juegos, Gran Desafío, stickers, Repaso, Mi avance y medallas, al nivel de lo ya hecho.
- **Juntar las decisiones en pocas páginas**, con botones para elegir. Lo que no necesita decisión se avanza solo.
- **Citar textual a la dueña.** Lo que encuentran las herramientas se dice aparte.
- Al empezar cada etapa, avisar qué modelo conviene.
- Pruebas se publica directo. Producción, con Pull Request; la dueña hace el Merge o lo pide.
- **Novedades:** una tarjeta por entrega, solo lo valioso para las familias. Mientras dure la entrega se actualiza la misma. `APPVER` sube a lo más una vez por entrega.

## 3. Cómo se habla
- Para **el niño o la niña en sí**, no para una edad fija: textos cortos que inviten a descubrir. Lo de adultos va aparte.
- El nombre se usa al saludar y al celebrar; no se repite dentro de una frase ni en pantallas seguidas. Niña o niño con `gx('campeona', 'campeón')`.
- **Poli no repite el título:** lee la pregunta y agrega una pista corta de cómo mirar (`PISTAS`), nunca la respuesta. En el Gran Desafío no hay pistas.
- **Una idea por pantalla** en lo difícil: título corto, dibujo antes que números y un color por parte. Ejemplo: «parte y suma» (tabla del 2).
- **Colores en lo que Poli nombra**, solo si hay partes que distinguir: el mismo en la pantalla y en la burbuja (`{1|día}`), con etiqueta cuando ayude.
- **Lo que Poli nombra se ilumina o salta** en la pantalla. Al equivocarse, la pista es corta y también se ve.
- Comparaciones con «que»: «¿La sandía pesa más o menos que 1 kg?».
- En las frases, «un» o «una» («un cubo más»); en los rótulos, el número («1 kg»).
- Nunca «número: número» en lo que dice Poli: la voz lo lee como hora.

## 4. Cómo se ve
- **Todo cabe sin deslizar**, salvo el mapa en celular, el Rincón de adultos y las novedades. **Y llena bien el espacio:** sin vacíos grandes, con textos proporcionales. Todos los capítulos usan el escenario (`STAGE_CH`, unidades `cqw` y `cqh`).
- **Tamaños mínimos** en lo que usan los niños: 44 px para lo que se toca (puede ser un borde invisible) y 12 px para las letras. Excepción: las 100 casillas de la tabla del 1000 y los rótulos dentro de dibujos.
- **Contraste** de las letras: 4,5 a 1, o 3 a 1 si son grandes.
- **Dibujos propios en Gel 3D:** lindos, redondeados, una sola silueta unida, con relieve, colores vivos y mucha variedad del mundo. Es la base, no una camisa de fuerza. Si se sale de ella, explicar por qué. Cada cosa se reconoce al tiro, con sus proporciones reales: nada de formas genéricas con cara. Molde: `docs/pruebas-pantallas/boceto-gel.js`.
- **Caras en los objetos: depende del contenido y el diseño; deben aportar.** Los animales siempre llevan. **Lo que cobra vida es amistoso:** ojos grandes y tranquilos y sonrisa simple; sin dientes ni cejas de enojo (24-12). En lo demás, la cara queda si tiene un lugar natural, se alcanza a ver en celular y no sobra al lado de otras caras.
- **Se muestra solo lo que se pregunta:** el dibujo tiene que coincidir con la pregunta. Al medir algo, va esa cosa sola, con una línea punteada en lo que se mide (`MO.cota`); si se agrega algo, tiene que ayudar a responder. Ejemplo (02-12 y 24-12): la niña y el metro al lado de la puerta no funcionaron, porque eran tres medidas distintas para una sola pregunta.
- **Vistas:** media (tres cuartos) para casi todo, de lado lo que se mide, de frente las figuras planas. Animales de lado, un solo ojo; con pico no va boca; las alas y los brazos nacen del cuerpo; cada línea tiene un porqué. **Vehículos:** los ojos van en el parabrisas y las cuatro ruedas apoyan en el mismo piso. En vista media, el frente ocupa la mitad del dibujo. De lado (guía de la dueña, 24-12), la cara va en el tercio de adelante, con los dos ojos (el lejano al 70 %) y la boca en la parrilla, y se prueba a 48 px.
- **La misma cosa, del mismo color** en la pregunta y en la respuesta. Lo que se compara va **a escala**.
- **Botones:** morado = avanzar, blanco = secundario, rojo suave = borrar. El verde es solo «correcto» y el dorado solo premios.
- Usar los diseños que ya existen antes de inventar otro: marco verde que se dibuja despacio en lo encontrado, botones con ícono y texto, la flecha es un paso atrás y la islita vuelve a la isla.
- **Antes de mostrar un dibujo, mirarlo en grande** (`node docs/pruebas-pantallas/lamina-dibujos.js`; con `revisar` busca errores sola) y revisar: ¿se reconoce al tiro?, ¿proporciones reales?, ¿piezas sueltas o encimadas?, ¿algo tapa números o la cara?, ¿se corta?, ¿la línea mide justo la cosa? Lo que falle se corrige antes, no lo encuentra la dueña.
- **Orden para dibujar:** 1) la silueta del cuerpo, con las proporciones del objeto real; 2) cada parte por separado; 3) armar, sin que se topen; 4) al final las uniones (una sola silueta donde se tocan), la luz y los detalles. Después, `lamina-dibujos.js mirar`.
- **3D real:** solo donde el movimiento enseñe, y cuando la app esté normada.

## 5. Cómo funciona
- Ejercicios al azar, sin repetir en la sesión (`freshQ`), con una sola respuesta correcta.
- No cortar a Poli: avanzar con `afterSay`. En las lecciones, «Siguiente» aparece cuando Poli termina.
- **Lo ganado nunca se pierde.** La clave `poligonos-magicos-v1` no cambia nunca. Renombrar, unir o eliminar una isla exige un paso en `MIGRATIONS`.
- Caras, aristas y vértices salen de `stats(id)`.
- **Privacidad:** hoy nada sale del aparato, sin analítica y con CSP `'self'`; los datos externos se limpian (`cleanName`, `cleanProfile`). No es una promesa fija, pero antes de que algo salga se cumple toda la lista del pendiente 36b del plan.
- Dependencias: con equilibrio y guardadas dentro de la app.

## 6. Probar
- Orden: **tablet → celular → PC**, de pie y acostado. Correr las herramientas **y mirar las láminas**, también cada efecto en todos sus estados.
- `revisar.js rapido todos` para ir probando; `completo todos normas` para cerrar. Según lo que cambie: `partida.js`, `voz.js`, `lenguaje.js`, `preguntas.js`, `colores.js`, `siguiente.js`, `actualizar.js`. Detalle en `docs/pruebas-pantallas/LEEME.md`.
- Cada error que se escape se agrega como regla a una herramienta. **La caja de herramientas se mantiene ordenada:** mejorar, juntar o archivar las que ya no se usan, y crear nuevas cuando la app crezca.
- Antes de mostrar una versión: `cambios.js` (solo lo que cambió) y `partida.js todos`.

## 7. Publicar
1. Escribir la versión arriba en `CHANGELOG.md` y correr `node docs/pruebas-pantallas/publicar.js X.Y.Z "qué cambia"`: sube la versión en los tres lugares, revisa y publica en pruebas.
2. Un archivo JS nuevo va en `index.html` y en `FILES` de `sw.js`, **también a mano en pruebas** (al pasar, esos dos archivos conservan lo de pruebas).
3. Si cambian secciones o botones, subir `TOURVER` (`js/recorrido.js`).
4. Las imágenes de terceros son solo para estudio: nunca en los repositorios públicos.

## 8. Archivos
- `js/app.js`: base (guardado y perfiles, navegación, Poli, voz, mapa, portada) y capítulos 1–2.
- `js/numeros.js`: capítulo 3 · `js/patrones.js` y `js/patrones-crear.js`: capítulo 4 · `js/multiplicacion.js`: capítulo 5 · `js/objetos.js`: cosas de la vida real de los capítulos 1 y 2 · `js/medicion.js`, `js/medicion-dibujos.js` y `js/peso.js`: capítulo 6 · `js/premios.js`: Mis premios y stickers · `js/medallas.js`: racha y medallas · `js/guardarropa.js`: ropa de Poli · `js/diploma.js`
- `js/repaso.js`: Repaso, Mi avance, respaldo y `cleanProfile` · `js/adultos.js`: Rincón de adultos · `js/opinion.js`: reporte de uso y opinión · `js/novedades.js` · `js/recorrido.js` · `js/actualiza.js`: se actualiza sola en un momento seguro · `js/mira.js`: pieza «Mira aquí».
- `css/style.css`: estilos; las reglas por tamaño de pantalla están al final.
