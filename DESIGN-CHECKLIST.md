# DESIGN-CHECKLIST — vista integrada / journey

Checklist ACUMULADO de diseño. Regla: cada defecto visual que se detecta y
resuelve se agrega acá como ítem permanente, y cada revisión verifica TODOS los
ítems, no solo el síntoma más reciente. El porqué: la misma familia de defectos
("parece un modal") sobrevivió a 8 rondas de revisión porque cada ronda
auditaba solo lo último reportado.

**La molécula se borró (ADR 0021, 2026-11-12).** Las secciones de la barra única, el riel, el topbar
y el reposo de las paradas se fueron con ella. Los ítems que quedan de la card, los átomos, la
órbita y la guía describen una pantalla que ya no existe: no se verifican. Lo que vale de
ellos para las pantallas embebidas (sin costura, sin scroll anidado, legibilidad) se mide en la hoja
del viaje, que lleva la misma `.card--dissolve`.

**La construcción de Tusi se borró (2026-12-15).** Su gatillo nunca se llamaba: debajo de la colina
quedaban el canvas, el contador, el título, el HUD de velocidad y otra Angie, sin arrancar nunca.
`intro-tusi.ts` es hoy solo la pantalla de inicio (Entrar, su sonido y la visibilidad). Los ítems
que hablan de ese canvas, de su HUD o de su portada describen algo que ya no existe. También se fue
el modo interactivo de `app-code` (tokens tocables, `selectBy`): todo snippet es de solo lectura.

## Gramática de modal (la card debe sentirse parte de la escena, no una ventana)

- [ ] Sin scroll anidado dentro de la card/sub-nivel: el scroll es de la
      escena, no de una ventana interna. Excepción escrita: por debajo de 600 px, a una columna, un
      sub-nivel no entra en la altura de un celular y la card scrollea por dentro. Por encima de
      600 px la regla sigue entera.
- [ ] Toda card que scrollea por dentro (la excepción de arriba, o un sub-nivel que todavía no
      entra) avisa "más abajo" mientras queda contenido por ver: el corte seco a mitad de renglón se
      lee como roto. El aviso sigue el scroll de la card (scroll-driven), así que sin scroll no
      aparece. No va con máscara de fundido: una máscara en la card borra la mascota de la pista,
      que es su hija `position: fixed`. Y la pausa de la vida de fondo no lo termina (no se mueve
      solo). Medir el `::after` de `.subbody`: visible con la card arriba si scrollea, apagado si no.
      Y medir DÓNDE cae: el sticky se ancla dentro del padding de la card, así que con `bottom`
      positivo flotaba 50 a 110 px por encima del corte, tapando código, botones y lecturas en 15 de
      27 capturas. Va en el borde real (descuenta `--pad-abajo`), sobre el renglón que igual ya
      está cortado, y su rango de scroll no cuenta el padding, así no anuncia "más abajo" cuando
      abajo solo queda aire. Medirlo con una sonda real que copie su sticky: a ~9 px del borde.
- [ ] Sin backdrop/vignette que oscurezca el fondo detrás de la card.
- [ ] Sin bordes duros de recuadro flotante: continuidad de fondo y color con
      la escena.
- [ ] Componentes embebidos (`createComponent`) sin costura: sin fondo propio
      distinto, sin scroll propio, no deben "parecer un iframe".

## Composición

- [ ] Tamaños consistentes entre niveles y sub-niveles.
- [ ] Espacio horizontal aprovechado; sin margen superior sin overlay.

## Color y afordancia (que el clima no tape, que el vacío no confunda)

- [ ] Toda zona grande que ESPERA una interacción para llenarse dice qué esperar
      mientras está vacía. Un área que ocupa media escena sin contenido se lee
      como espacio muerto y el primerizo pasa de largo (caso: el árbol del DOM en
      html-to-tree, que solo crece al clickear). El hint se va con el contenido.
- [ ] Un `<button>` nuevo con estilo PROPIO no queda comido por la regla global
      `.subhost button:not([class*='bg-'])` (0-2-1), que le encaja pastilla
      oscura #3a352d, `border-radius: 999px` y `width: fit-content` a todo botón
      sin clase Tailwind. Caso: las piezas de código de `repair-challenge`
      salieron como manchones oscuros con el código ilegible. Ganarle con
      especificidad desde el CSS del propio átomo (tres clases, p.ej.
      `.rc .rc__pieces .rc__piece`), no con `!important`. Segundo caso: las
      estrellas de `app-rating` (7/2) salían como cinco pastillas oscuras iguales,
      sin leerse el puntaje, y la fila desbordaba su caja hasta pisar la espina.
- [ ] Las reglas que remapean clases de Tailwind por substring (`[class*='bg-gray-50']`) no
      atrapan a sus vecinas de nombre: `bg-gray-500` contiene `bg-gray-50`, y el botón gris
      "multiplier + 1" de 8/2 quedaba con texto blanco sobre transparente. Para un tono exacto,
      palabra entera (`[class~='bg-gray-50']`). Y un remapeo pensado para fondo claro no aplica
      adentro de una caja oscura: el ink de los grises dejaba "CLICKS" de 7/1 a 1.5:1 sobre
      `bg-gray-800` (ahí vuelve el gris de Tailwind con `revert-layer`).
- [ ] La armonización de `.subhost` también alcanza a lo que el sub-nivel crea DESPUÉS de montado
      (un `@if` que abre un click, una fila nueva): el motor lo estampa con un vigía
      (`estampado-tardio.ts`). Sin eso el tercer "Valor:" de 3/1 salía con el gris crudo de
      Tailwind y "Pionera…" de 6/1 a 3:1. Medir clickeando los botones de cada demo y contando
      los elementos de la card sin el atributo de encapsulación: cero.
- [ ] Los controles de la barra de la pantalla de inicio (sonido, pausa) se leen sobre el cielo y
      sobre el pasto: fondo casi opaco y sin `backdrop-filter`. Con el fondo al 50% la pastilla
      quedaba gris sobre gris (~2:1). Mirarla en captura a 1440, 820 y 500.

## Operable sin mouse y sin trampas de foco

Origen: review de los niveles 0 y 1 del 2026-07-25. Las 12 cards viven
pre-montadas y el intro se apaga con `opacity`, así que "no se ve" y "no se
puede alcanzar" son dos cosas distintas y hay que chequear las dos.

- [ ] Cero controles invisibles pero tabulables: nada oculto solo con
      `opacity: 0` queda en el tab-order. Lo que se apaga va con `inert` (o
      `visibility: hidden`). Medir contando focusables cuya cadena de ancestros
      tenga opacidad 0, no a ojo.
- [ ] Todo lo que responde al click responde también al teclado, con rol y
      nombre accesible. Un `<g>` de SVG con listener no es un botón: necesita
      `role`, `tabindex`, `aria-label`, handler de Enter/Espacio y anillo de
      foco visible (en SVG el `outline` va sobre el grupo, porque el motor
      escribe `stroke` inline y le ganaría a la regla CSS).
- [ ] Focusable ⇒ hace algo. Nada de blancos muertos con `role="button"` que
      al activarse no producen efecto, ni focusables anidados (contenedor y
      contenido ambos tabulables) que duplican las paradas de tabulación.
- [ ] Ninguna regla del recorrido apaga el foco de lo embebido. Los rings de
      Tailwind son `box-shadow`: un `box-shadow: none` genérico sobre la card
      también los borra. Tabular hasta un botón embebido y mirar el anillo.
- [ ] Todo anillo de foco llega a 3:1 contra lo que tiene alrededor. Los acentos claros (ámbar,
      verde) sobre el crema no llegan: el anillo va doble, `var(--focus-ink)` en el `outline` (el
      contraste) y el acento en un `box-shadow` por dentro (la identidad).
- [ ] (2026-11-12) `.boton-tinta` lleva ese anillo doble: `--focus-ink` por fuera y el acento de
      la etapa (`--acento-etapa`) por dentro. Defecto resuelto: su foco era
      `var(--glow, #f2c27a)`, y `--glow` se fue con la card de la molécula, así que quedaba el ámbar
      solo, 1,6:1 contra la hoja, en los 15 botones de las pantallas. Al retirar una variable,
      buscar quién la sigue leyendo con su valor de respaldo. Tabular hasta un botón de una pantalla
      (7/3, "Resaltar") y mirar la captura ampliada, antes y después.
- [ ] (2026-11-12) El skip-link deja el foco en el contenido de la página en la que está. Defecto
      resuelto: con `<base href>`, `href="#main-content"` apunta a la raíz del sitio, así que el
      primer Tab + Enter en `/practica/carrito` (o en `/?nivel=…`) llevaba a `/#main-content` y
      recargaba la app. Ahora el click se cancela y el foco va al contenedor, sin anillo (es una
      posición, no un control); el Tab siguiente cae en el primer control de adentro. Probado con
      Tab y Enter reales por CDP: misma URL, sin recarga, foco en `#main-content`.
- [ ] (2026-11-12) Un átomo con `role="button"` se escucha por su evento, no por el `(click)` del
      host. Defecto resuelto: en 3/1 las cajas Count1 y Count2 se enlazaban con `(click)` sobre
      `<app-variable-box>`; el Enter de la caja emite `clickEvent`, que nadie escuchaba, y la única
      acción de la pantalla no se podía hacer con teclado. Con spec (mouse y Enter).
- [ ] El aviso de auriculares es un diálogo modal también para el teclado: mientras está arriba, lo
      que tapa en `.tusi__overlay` (la colina: lamparita, sonido, pausa, "Entrar") va `inert`, y se
      suelta recién cuando la cámara llega a la colina. Defecto resuelto (2026-11-11): Tab salía de
      la invitación a la lamparita y a las fichas de la colina, invisibles detrás del aviso. Tabular
      con teclas reales: con el aviso el ciclo son las opciones del menú de inicio (con partida,
      "Continuar" primero), el parlante de la esquina y el skip-link; en la colina vuelve a la lamparita.

- [ ] (2026-11-13) El skip-link se ve cuando toma el foco, también sobre la hoja del viaje y sobre
      una cinemática. Defecto resuelto: iba en `z-index: 50`, debajo de la hoja (70) y de la
      cinemática (80), y Shift+Tab desde la hoja dejaba el foco en algo tapado. Ahora va en 90.
      Probado con Shift+Tab real en 1/1: `elementFromPoint` en su centro devuelve el link.
- [ ] (2026-11-13) Un átomo con `role="button"` responde a Enter y al espacio. Defecto resuelto:
      `app-variable-box` solo escuchaba `keyup.enter`, y en 3/1 el espacio no hacía nada. El
      `keydown` del espacio se cancela para que no desplace la página. Con spec.

## Trabajo de fondo (lo que corre cuando no lo estás mirando)

- [ ] Ningún timer, effect ni fetch de un sub-nivel corre mientras su capítulo
      no está activo. La vista integrada no desmonta el concepto vecino
      (ventana de montaje de ±1): marca `inert` la card que no se ve, así que
      el cleanup por `DestroyRef`/`ngOnDestroy` no se dispara y un
      `setInterval` sigue latiendo. Lo reproduce un salto de rueda desde un
      sub-nivel al concepto vecino: ese sub-nivel queda montado e inerte. El
      guard es `host.closest('[inert]')`, y un contador frenado cuenta los
      ticks que pasaron el guard (`filter` + `scan`), no el índice del
      `interval`: al volver sigue desde donde quedó en vez de cobrar de golpe
      el tiempo inerte (8/2, 2026-09-29). Verificar midiendo (contar logs o
      ticks durante N segundos parado en otro nivel), no leyendo el código.
- [ ] Lo que queda tapado no se pinta. Desde 2026-11-12 (ADR 0021) es la colina la que queda
      debajo: mientras una cinemática o la hoja de una etapa ocupan la pantalla, `.intro` lleva
      `intro--fuera` (animaciones en pausa), queda `inert` y su canvas deja de pedir cuadros; vuelve
      al cerrarse. El prólogo no la tapa: vive adentro. Verificar con una cinemática abierta:
      `getComputedStyle` de un loop de la colina en `paused` y cero rAF del canvas en un segundo.
      Contar con `.intro.getAnimations({subtree: true})` las infinitas en `running` (cero), no
      mirar un loop suelto: la pausa de `.intro.intro--fuera *` no llega a los pseudo-elementos
      (el halo del sol, el aura de la idea) ni a otro componente. Defecto resuelto (2026-11-12):
      al retomar una partida, el aviso de auriculares se quedaba en `retomando` adentro de la colina
      y sus 120 loops (estrellas, llamado) latían toda la sesión debajo de la hoja; lo frenaba su
      propio `:host-context(.intro.intro--fuera)`, que no alcanza cuando se retoma en el prólogo
      (vive adentro de la colina y no la tapa). Ahora el aviso se oculta (`listo`) cuando termina la
      transición de `.tusi__overlay.gone`. Verificar retomando en un punto del prólogo con un click
      real: el aviso `hidden` y cero infinitas `running` en su `getAnimations({subtree: true})`.
      Antes (2026-11-10) era la molécula debajo de la intro: debajo de la colina, los electrones y las Angie de las
      cards obligaban a rasterizar de nuevo, en cada cuadro, una capa del tamaño de la pantalla
      (~2000 tiles en 2,5 s; ahora ~300). Verificar contando `RasterTask` por capa en un trace de
      `disabled-by-default-cc.debug` con la colina quieta. (2026-11-10) Lo mismo con la landing
      de Tusi: mientras la colina la tapa (`.tusi__overlay` sin `.gone`), su canvas, título y HUD
      van en `visibility: hidden`. Seguían en capas propias, ~30 MB de memoria de video a 3440 px
      que le faltaban al zoom desde el ojo.
- [ ] (2026-11-13) Con el manual de a bordo o el árbol de Signal Space abiertos, el prólogo de
      atrás no se dibuja. Defecto resuelto: la pantalla de la nave lo tapa entero (`.prologo__tele`,
      negro opaco), y el motor seguía corriendo `dibujar` en cada cuadro con el reloj clavado, unas
      228 escrituras de atributos del SVG por cuadro durante todo lo que se tarda en leer. La tele
      avisa cuándo el negro terminó de subir y cuándo está por irse (`alTapar`), y entre los dos
      avisos el motor no pide cuadros y Angie no se mueve sola. Mientras el negro sube o se va, la
      escena sigue viva, porque ahí todavía se ve. No descansa hasta que el zumbido terminó su fundido
      (lo mueve el mismo loop), y con el árbol el zumbido sigue sonando igual, sin cuadros. Medir con
      un `MutationObserver` de atributos sobre `.prologo__escena` y input real: cero con la página
      abierta (a los ~1,3 s en el manual), y más de cero en la misma muestra en que la opacidad de
      `.prologo__tele` baja de 1. Medido a 1440×900 en el manual y en el árbol, y en el árbol con
      movimiento reducido, donde al seguir llega la cinemática del capítulo 1.
- [ ] Consola limpia mientras se recorre: un `console.log` didáctico solo
      aparece cuando el usuario está en el sub-nivel que lo enseña.
- [ ] Ningún loop de dibujo (rAF de canvas) corre sin algo que mover: parado en
      pausa, antes de entrar o fuera de vista, contar `requestAnimationFrame`
      durante un segundo y esperar cero (review de animaciones, 2026-09-24).
      En el aviso de auriculares Angie tiene vida propia (un gesto cada 1,6–4,2 s) y vuelve a
      ofrecer los auriculares cada 6,4 s (`ofrecer`): sus muelles casi no llegan a asentarse, y esos
      cuadros son sus gestos, no un loop vacío (antes, con sonido, bailaba sin parar; 2026-12-18).
- [ ] (2026-12-23) Las naves de la tripulación tampoco laten fuera de vista: con la hoja del viaje o
      la práctica scrolleadas seguían unas 640 escrituras de atributos por segundo. Medir con un
      `MutationObserver` de atributos sobre `app-tripulacion`, scrolleando con la rueda: cero afuera, y
      vuelven a flotar al volver. Con spec.
- [ ] Toda animación infinita sobre algo en opacidad 0 queda pausada. Verificar
      con `getComputedStyle(el).animationPlayState`, no leyendo la regla: un
      shorthand `animation` más específico resetea el play-state y le gana.
- [ ] `prefers-reduced-motion` se prueba cambiándolo EN VIVO, no solo al cargar:
      el CSS reacciona solo, el SMIL y los canvas no.
- [ ] (2026-11-12) El bloque de `prefers-reduced-motion` nombra también las reglas más
      específicas que vuelven a declarar `transition`: una regla de estado le gana por especificidad
      a la lista del bloque, aunque el bloque esté después. Defecto resuelto: en 0/1,
      `.htt-arboles--comparando .htt-arbol-caja` (0,2,0) le ganaba a `.htt-arbol-caja` (0,1,0), y al
      comparar los dos árboles se deslizaban con resorte con el movimiento reducido. Arreglado en
      el CSS; falta medirlo en pantalla (`getComputedStyle(caja).transitionDuration` con la
      comparación abierta y el movimiento reducido).
- [ ] La vida de fondo se pausa desde el botón de la colina, junto al sonido (WCAG 2.2.2; el del
      topbar se fue con la molécula, ADR 0021), y la pausa se recuerda (`signals-pausa`). Pausar NO es congelar: `animation-play-state: paused` deja una entrada que
      todavía no arrancó en su primer cuadro, invisible (con la pausa puesta la bitácora quedaba
      afuera de la pantalla y el recorrido, inerte detrás). Los loops se frenan con velocidad 0 y lo
      que tiene fin salta a su estado final, también lo que arranca después; prólogo, cinemáticas y
      bitácora no son fondo. Nunca `pause()`/`play()` de la API: le sacan al CSS el control de
      `animation-play-state` (la pestaña oculta deja de congelar) y `play()` revive como animación
      suelta un loop que el CSS ya canceló. Con la pausa puesta: abrir la bitácora, ver una
      cinemática, entrar a un sub-nivel y contar las `getAnimations()` infinitas que siguen
      corriendo (cero). Después: pausar en el nivel 0, bajar al 3, reanudar y contar halos latiendo
      fuera de la parada actual (cero). La vida por timer de un demo (el latido de 3/1) también
      para: lo que apaga reduced-motion lo apaga la pausa. Lo que ES la lección no es vida y sigue
      con la pausa puesta (el cronómetro de 8/2 es el stream convertido a signal): solo se frena
      fuera de vista.

- [ ] (2026-11-13) Lo que se apaga con `prefers-reduced-motion` desde un timer mira la preferencia
      en cada vuelta, no una vez al nacer. Defecto resuelto: el latido de 3/1 la leía en el
      constructor, y prenderla con la pantalla abierta no lo frenaba. Con spec.
- [ ] (2026-11-13) Mismo defecto de especificidad que en 0/1, en el aviso de auriculares: las notas
      se prendían con `:host(:not(…)) .aa__nota`, que le ganaba al bloque de movimiento reducido.
      Las notas ya no existen (2026-12-19); la regla sigue valiendo para cualquier animación que se
      prenda con una regla de estado.

## Legibilidad del contenido embebido

- [ ] Texto que hay que LEER (valores de demo, resultados, aclaraciones) cumple
      contraste AA sobre el wash del nivel: 4.5:1 normal, 3:1 para ≥24px.
      Ojo con el remapeo de `[class*="text-blue-"]`/`text-indigo-` al acento del
      nivel en `.subhost`: una clase que en aislado contrasta bien puede quedar
      en ámbar sobre crema una vez embebida. Medir, no mirar. Vale también para el chrome
      "tenue a propósito": la pregunta del topbar estaba en 2.7:1 (y contestada, en 3.3:1).
      Tenue es relativo al título, no por debajo de AA. Con la card disuelta el fondo es la
      ESCENA, no el papel: medir contra el píxel real (#c3bdb1 en el peor caso). Los rótulos del
      desafío ("Desafío · toca el código", "desfasado") daban 4.7:1 contra el token y 2 a 3.9:1
      contra la escena; el borde del verbo del desafío, 1.1:1.
- [ ] Gate de contraste sobre el píxel compuesto: en los 42 sub-niveles a 1440 y 375, cada texto
      de la card activa contra la escena real, capturando con el texto y sin él (texto
      transparente, animaciones pausadas): fondo = mediana sin texto, texto = el píxel que más se
      separa (p97). Pasa con 0 textos por debajo de 3:1; lo que queda entre 3 y 4.5 es deuda de
      AA anotada. Un rectángulo sin tinta (el espacio del corte de renglón) no se mide, y nada se
      captura con el overlay de error del dev server a la vista: un error de compilación a mitad
      de un barrido tapó 2/1 y 2/2 con un panel negro. Las lecturas teñidas (contadores, el valor
      elegido, "sí"/"no") van con la TINTA del acento (`--tinta`, el mismo tono oscurecido), no
      con el acento: el acento claro sobre una escena de su mismo tono daba 1.4-2:1 ("Ground" de
      5/1). Un chip con fondo propio (`bg-*-100`) se queda con su color, y adentro de una caja
      oscura va el acento claro. Lo apagado a propósito (pestaña no elegida, botón deshabilitado,
      bandera apagada) se apaga sin bajar de 3:1: `opacity` 0.75 y 0.65, no 0.5 y 0.4.
      Se mide también DESPUÉS de manejar cada demo (clickear sus botones y los del desafío): en
      reposo no aparecen el resaltado de 7/3 (blanco sobre ámbar, 2.2:1), la línea vieja del
      desafío (opacity 0.36, 1.8:1) ni el "Leyendo…" de 0/1. No cuenta lo que la card scrolleó
      debajo del topbar. Y una tinta no se confunde con un significado: la de effect iba casi del
      rojo del error y un "(vacío)" neutro se leía como error; va hacia ladrillo, con menos croma.
- [ ] Texto de un SVG que escala con el ancho: medir su tamaño renderizado, no solo su color.
      El diagrama de 0/3 (viewBox de 1000) a 375 px dejaba sus rótulos en 4 px, y ningún color
      los hacía legibles. Si el SVG no entra, se cambia de forma, no de tamaño: por debajo de 720
      px de CONTENEDOR (container query, no media query: embebido, cada ancho de pantalla le deja
      otro ancho) 0/3 muestra el mismo pipeline en vertical, con los rótulos en HTML. Medir el
      tamaño REAL del rótulo más chico en los dos lados del corte (11 px o más): en el SVG es
      `font-size` × ancho renderizado / viewBox, no el alto de su caja (que da de más). Y el alto
      que suma la versión vertical: con filas de 2.6rem, a 768 px la card pasaba a scrollear. La
      respuesta del demo (la palabra del costo) va al lado del vertical y no abajo, donde en un
      teléfono bajo quedaba fuera de la vista; y el vertical se vuelve a dibujar al cambiar, como
      el SVG: si el angosto pierde el movimiento, perdió lo que enseña. Que la animación exista
      (`getAnimations()`) no prueba que interpole: pausarla, adelantarla a mano y leer el valor a
      mitad de camino. El arco declaraba solo `from { clip-path: inset(…) }`, terminaba en `none`
      (que no interpola con `inset()`) y aparecía de golpe.
- [ ] Cada ESTADO de un demo se mide, no solo el de arranque: 0/3 arranca en "caro", y las
      palabras "barato" y "medio" (2.6-2.9:1) y los rótulos salteados (1.6:1) solo aparecen al
      elegir otro cambio.
- [ ] Grupos de opciones con estado elegido visible Y anunciado
      (`aria-pressed`), no solo un cambio que hay que adivinar.
- [ ] Errores de entrada avisados: si el demo descarta lo que escribiste, lo
      dice. Nada de fallar en silencio.
- [ ] Bloques de CÓDIGO no se estiran al ancho completo de la card. A ~1100px
      con el texto ocupando un quinto se leen como banners, no como opciones
      clickeables: acotar al ancho del contenido (caso: las piezas de
      `repair-challenge`, capadas a `34rem`).
- [ ] Un enunciado en PRESENTE no sobrevive al cambio de estado que lo
      contradice. Si el texto dice "el log quedó clavado" y el usuario ya
      reparó el sistema, pasa a leerse como reporte histórico (atenuado, con el
      eyebrow en "resuelto"), no como afirmación vigente.
- [ ] (2026-11-12) El placeholder de un campo llega a 4,5:1 contra el campo. Defecto resuelto: en
      la hoja del viaje era `#8a8069` sobre `#fffdf7` (3,85:1), y por especificidad le ganaba al
      arreglo que ya tenía `.lab input::placeholder`. Ahora es el mismo `#6f6753` (5,5:1), con
      `opacity: 1`. Medido en 10/1 con `getComputedStyle(input, '::placeholder')` y mirado ampliado.
- [ ] (2026-11-12) Los cortes de ancho y de alto no dejan hueco entre dos enteros: con el zoom del
      navegador el viewport mide fracciones de px, y entre `max-width: 760px` y `min-width: 761px`
      (o entre 500 y 501 de alto) no aplicaba ni el viaje angosto ni el ancho. El lado ancho va en
      `760.02px` y `500.02px`; el umbral escrito en este checklist (hasta 760, angosto) no se movió.

- [ ] (2026-11-13) Los cuatro grupos de opciones que quedaban sin `aria-pressed` lo llevan: el envío
      de 5/1 y 5/2 y el usuario de 6/1 y 6/2. El elegido se mostraba solo por color.
- [ ] (2026-12-21) El clima del planeta (sol, nieve, lluvia) es un grupo de opciones: cada botón
      lleva `aria-pressed`, y el sol está puesto cuando no cae nada. Antes lluvia y nieve mostraban
      el puesto solo por color.

## Vistas y estado

- [ ] (2026-11-12) La barra de direcciones dice la página que se está viendo, no la primera de la
      etapa. Defecto resuelto: al pasar de página dentro de una etapa se guardaba la partida pero no
      se escribía la barra, y como el link le gana a la partida, recargar en la página 2 volvía a
      la 1. Con spec (la barra y la partida dicen lo mismo) y probado con recarga real por CDP en 4/2.
- [ ] URL sync bidireccional: navegar actualiza la URL Y pegar una URL
      restaura el estado (nivel y sub-nivel). Testear ambas direcciones.
- [ ] Retomar al recargar (ADR 0005 y 0015), probado con input real: con un punto del prólogo, el
      toque del aviso arranca en esa línea sin pasar por la colina; con el comienzo visto, sigue el
      viaje donde quedó; sin partida, o con una que arrancaría del principio, el aviso lleva a la
      colina como la primera vez. Entre el aviso y la historia no se ve la colina de día: el aviso
      sigue a la vista mientras la pantalla de inicio se desvanece. La landing del arranque no pisa
      el punto del prólogo: la vista la reporta antes de que se entre.
- [ ] Un bucle que avanza un índice no lo hace adentro de una llamada con `?.`: sin quien escuche,
      el argumento no se evalúa y el bucle no termina. Pasó con `alPasarPunto` y colgaba el prólogo
      abierto desde la bitácora (y a Karma, que se desconectaba sin nombrar el spec).
- [ ] El HUD del prólogo son íconos de 44 px (pausa, sonido, pantalla completa, todos juntos arriba
      a la derecha; el último, empezar de cero) con su nombre en `aria-label` y `title`, que cambia con el estado. No hay "Saltar
      intro" ni "Velocidad": el prólogo es el comienzo de la historia, no una intro que se saltea.
- [ ] (2026-12-21, pedido de Damian) El prólogo se adelanta línea por línea, con `»` o con la flecha
      derecha. Corre el reloj rápido (`ADELANTO_MS`) hasta que empieza la línea siguiente, nunca
      salta: con un salto, las naves y las moléculas cambiaban de lugar de un cuadro al otro. Corta
      la voz, y una línea pasada de largo no suena. Se frena en el minijuego, el manual y el árbol, y
      ahí el botón se va. Todos los botones del juego (pausa, sonido, radio, pantalla completa, `»` e
      ir al inicio) van en UNA barra, arriba a la derecha: junto a la caja, que cambia de ancho con
      cada frase, un botón se movía y a 3396 px quedaba a más de 1000 px de ella. En el hueco de una
      nave, `»` deja su lugar vacío (`visibility: hidden`, sin hit-test: la barra solo recibe el toque
      en sus botones) y ahí está el «saltar este arreglo» de la nave abierta.
- [ ] (2026-12-21, pedido de Damian) La cámara entra a la nave y sale de ella como un zoom: se anima
      desde `nave-abierta.ts` con la escala creciendo por el mismo factor en cada instante. Una
      transición CSS entre dos matrices mueve la escala en
      línea recta (lenta y de golpe al final: era el salto) y además le ganaría a la animación. La
      salida disuelve el cielo y la escena abierta en el último tramo del zoom, no después. En un
      ancho, la nave queda en el medio del alto y la orden del capitán va arriba como título, sin
      caja; en el estante, la pieza puesta deja una copia tenue y su nombre baja a la pieza del
      caño. Medido en vivo: la escala va de 0,10 a 1 sin saltos en la entrada y en la salida.
      Defecto resuelto (2026-12-21, pedido de Damian): el zoom giraba alrededor del único punto
      quieto, y con la nave de la historia abajo ese punto quedaba abajo: la nave crecía abajo y
      recién al final subía al medio. Ahora el paneo va adelantado (`fotosDelVuelo`, con spec): al
      entrar llega al medio mientras la nave todavía es chica, y al salir se va recién al final.
      Medido a 1920×1055: a los 300 ms el centro de la nave ya está en el medio del alto.
- [ ] (2026-12-21, pedido de Damian) En la nave abierta el caño nunca se queda vacío: después de la
      primera corrida sigue mandando valores (`FLUJO_MS`) por la pieza puesta, así cambiar de pieza
      cambia algo que se está viendo. Se corta con otra pieza o al salir (cada valor abandonado se
      borra, no queda clavado en el caño), con movimiento reducido (leído en cada vuelta) y con la
      pestaña oculta, donde las animaciones se frenan y los valores se apilarían.
- [ ] Con el manual abierto en el prólogo, la fila de arriba es solo del HUD (pausa, sonido,
      pantalla completa, ir al inicio), por encima de la pantalla del libro. El libro, sus marcas
      y "1 de 5" van debajo del título de la ley, adentro de la página: en la fila del HUD se
      chocaban con los íconos.
- [ ] "Empezar de cero" está en la colina, en el final y, con partida
      guardada, en el aviso de auriculares (la colina ya no se ve), y pide un segundo toque que
      caduca. En el aviso es una ficha arriba a la izquierda, en espejo con "Sonido" y de su mismo
      alto (40 px; con la vuelta más chica quedaba 2 px más baja), y su "¿seguro?" es corto,
      "¿Borrar todo?": el de la colina medía ~250 px y a 375 se montaba sobre "Sonido". Medido contra
      sonido, título, invitación y Angie, con hit-test en el centro, a 360×640, 375×812, 500×900,
      750×342, 820×1180, 1024×768, 1440×900 y 1920×1080. Tocarla, con puntero o con Enter, no
      continúa el aviso. Su globo en la colina es corto: el largo tapaba el título a 1024×768, y el
      del "¿seguro?" se ve sin apuntar. Borrar recarga SIN la query.
- [ ] El capítulo es un nombre, no una posición (ADR 0006): `?nivel=` y la cinemática usan
      `CAPITULO_DE_CONCEPTO`; la partida y la vista, la posición. Signals es
      el capítulo 1 en la posición 0. `?nivel=0` se ignora y manda lo guardado. Un cambio que
      mezcla los dos abre la cinemática o el link de al lado.
- [ ] Los specs que montan la vista limpian la partida antes y después: la vista guarda el punto
      apenas el recorrido se mueve, y cada test le dejaba su lugar al siguiente.
- [ ] Probar en la ruta ancha Y en el embed angosto: un fix de layout
      (`whitespace-nowrap`, etc.) debe verificarse en los dos contextos.
- [ ] Ningún bloque de código se aprieta por debajo de ~27 columnas: por debajo de 1200 px la fila
      demo|código envuelve si al código no le quedan 15rem, y por debajo de 600 px todo va en una
      columna. La base del código es 15rem y no `auto`: con `auto` la fila envuelve apenas un
      renglón largo no entra y baja el código en sub-niveles que andaban bien (a 820 px la card
      pasaba a scrollear en 33/40). El demo entra al cálculo con 12rem o su mínimo real: con base 0,
      un demo `min-w-0` (el árbol de 0/1) contaba como nada y quedaba en 60 px al lado del código.
      Cortando por palabra, el ancho mínimo del código es su token más largo: por debajo de 600 px
      va con `min-width: 0` o se sale de la card. `overflow-wrap: anywhere` en un flex-item colapsa su ancho mínimo
      a un carácter: en angosto el código corta por palabra. La continuación de un renglón largo se
      sangra desde la sangría propia del renglón (`--sangria`, que pone app-code), no desde una fija,
      y la sangría va en espacios duros: con espacios comunes el navegador corta justo después de
      ellos y deja un renglón vacío arriba del código. El texto del renglón va por binding, nunca
      interpolado entre etiquetas (el espacio del template se volvía un espacio común delante de
      la sangría), y con puntos de corte (`<wbr>` después de `.`, `(` y `=`, en
      `libs/cortes-de-codigo.ts`): sin ellos se partía a mitad de un identificador
      ("textCont|ent", "'#|count'").
      Un identificador de 24 letras o más (el `provideZoneChangeDetection()` de 11/1) no entra
      entero en la columna angosta y se partía igual: ese se corta en las jorobas del camelCase.
      Medirlo con un `Range` carácter por carácter en los 42 sub-niveles: ningún salto de renglón
      cae entre dos caracteres de un mismo token, salvo en una joroba.
      Todo código embebido con `overflow-x: auto`
      (el `<pre>` de 0/4, el `<code>` de los botones de 0/2) envuelve en vez de scrollear: su scroll
      horizontal es invisible (el recorrido oculta las barras) y la línea clave se cortaba sin que
      nada lo avisara. El código con renglones INTERACTIVOS (cada token es un blanco, el árbol de
      0/1) no envuelve a propósito: su ancho mínimo es el renglón entero y la fila lo baja entero.
      Medir `scrollWidth > clientWidth` de todo lo que tenga overflow dentro de la card, no solo
      contra la card (los `sr-only` son falsos positivos).
      Medir el ancho del renglón de código en los 42 sub-niveles a 1001, 820, 600, 500 y 375 px, y
      el `scrollHeight` de la card antes y después (un arreglo de ancho no puede empujar
      sub-niveles fuera de la pantalla: correr el contenido para despejar la espina sacaba el
      desafío de 8/2 de la vista a 820 px).
- [ ] Por debajo de 600 px nada embebido es más ancho que la card: la card recorta, así que lo que
      se sale queda cortado ("multiplie", "(TOOBSERVABL") y ni el documento ni `overflowX` lo ven.
      Cajas de ancho fijo de Tailwind (`w-80` es 320 px) y filas flex que no envolvían. Medir el
      `getBoundingClientRect` de cada elemento contra el de la card (la mascota de la pista flota
      fija a propósito y no cuenta). Una fila que envuelve separa con `gap`, no con `space-x-*`:
      el margen del segundo botón lo dejaba corrido 16 px en su renglón nuevo (3/2 y 3/3).
- [ ] Ninguna columna de la grilla queda reservada para algo que ya no vive ahí. La de
      instrucciones (14rem más el hueco) quedó vacía cuando la pista de la mascota pasó a flotar
      fija, y seguía ocupando un tercio del ancho a 820 px y haciendo saltar la x del contenido
      entre sub-niveles en escritorio (130 px contra 357 a 381 a 1440). La grilla va en una sola
      columna en todos los anchos y todos los sub-niveles despejan la espina igual. Medir la x donde
      arranca el contenido en los 40: tiene que ser la misma. Y no alcanza con el contenedor: se
      mide lo VISIBLE. El `justify-around` de la fila demo|código repartía el sobrante y el demo
      arrancaba 100-170 px a la derecha del desafío en 29 de 40 (dos ejes en una columna). La
      primera cosa visible del demo arranca en el eje del desafío; solo se aparta lo que va
      centrado adentro de su propio widget (hasta ~50 px, el texto centrado de 7/1). Un contenedor
      desvanecido (borde transparente) no cuenta como visible al medir, y su padding tampoco corre
      el contenido: `.profile-container` de 2/1 lo metía 20-40 px adentro.

- [ ] (2026-11-13) El cierre del viaje (la revelación, el final y el último cuadro) no deja un link
      en la barra. Defecto resuelto: la barra seguía diciendo la última página (`?nivel=11&sub-nivel=1`)
      y, como el link le gana a la partida, recargar en el último cuadro volvía a esa página y
      reescribía la partida: se perdía el fin. Con spec y probado con recarga real: sigue en el
      último cuadro, con "Empezar de cero".

## Lo que se toca: resortes, circuito y golpes

- [ ] Lo que responde al puntero son muelles de `libs/muelle.ts` en UN reloj compartido. Con todo
      quieto, cero `requestAnimationFrame`: se cuenta en reposo y otra vez después de asentarse.
- [ ] (2026-11-12) Un botón que se hunde en su sombra lleva la sombra en la misma transición que
      el desplazamiento. Defecto resuelto: en las fichas del manual (`.prologo__manual-boton`,
      `.pm-mostrar`, `.pm-atras`) la lista de `transition` no nombraba `box-shadow`: el botón bajaba
      en 0,2 s y la sombra cambiaba en un cuadro. Arreglado en el CSS; falta mirarlo cuadro a cuadro.
- [ ] Un toque suma velocidad, no fija una pose: doce clics seguidos terminan en
      `translate(0, 0) rotate(0) scale(1, 1)`, nada queda a medio camino.
- [ ] Apretar y arrastrar estira y no selecciona texto (`user-select: none` y `getSelection()` vacío);
      soltar no dispara el click del botón que se arrastró.
- [ ] (2026-12-21) Ninguna pantalla del juego selecciona texto: el `user-select: none` vive en el
      `:host` de `integrada-vista` y lo hereda todo lo que se monta adentro; los campos donde se
      escribe siguen seleccionando. Defecto resuelto: cada pantalla lo ponía en su propia hoja
      (colina, lore, prólogo, manual) y la cinemática y el viaje quedaron sin él: un doble clic en el
      7 de la caja o en la línea de la nave seleccionaba, y Opera abría encima su globo de
      buscar/traducir. Se prueba con input real (doble y triple clic, arrastre) en una cinemática y en
      una página, con `getSelection()` vacío, y escribiendo y seleccionando en un campo de nivel 7.
- [ ] Todo golpe pasa por el evento `impacto-vivo`: el del fondo, el de un nodo y el aterrizaje de la
      mascota sacuden lo mismo. La cámara del motor sigue siendo la única dueña del `transform` de la
      escena: la sacudida es un grupo propio.
- [ ] `app-circuito` cuenta la verdad del grafo: sus valores salen de signals reales del demo. Un pulso
      viaja solo por un enlace vivo y el consumidor reacciona cuando llega; un enlace `vivo: false` se
      ve suelto y no lleva nada. Escribir el mismo valor no manda pulso; leer tampoco.
- [ ] Un nodo con `accion` es un `<button>` con nombre accesible, y anda con Enter. Sin `accion` no es
      focusable.
- [ ] Un nodo se mide con `offset*`, no con `getBoundingClientRect`: el warp del sub-nivel lo distorsiona.
- [ ] Un computed de demo no se lee para mostrarlo si el sub-nivel enseña que es perezoso: la pantalla
      toma la cuenta de corridas recién al leer.
- [ ] La card de `.card` no scrollea a 860 px con el demo USADO, no solo al abrirlo: los historiales
      tienen tope, y dos paneles van en un renglón.
- [ ] Una regla de la armonización pesa más de lo que parece: las de `integrada-vista` llevan el
      atributo de encapsulación en cada parte. Para ganarle se mira la lista real de reglas que
      aplican, no se adivina.
- [ ] El click en el fondo se prueba con input real y contando `impacto-vivo`. `closest()` sube hasta
      la raíz: un `[tabindex]` en la lista de "lo interactivo" atrapaba a `#main-content`
      (`tabindex="-1"`) y el fondo entero quedó muerto, sin que nada fallara.
- [ ] Nada que el motor apague por `inert` puede vivir en un elemento que la intro o el prólogo también
      liberan: esos destapan a todos los hermanos. Va un nivel adentro. Se comprueba con Tab a 375 px,
      con el prólogo corriendo.
- [ ] Un identificador en un nodo no se parte (`WritableSi|gnal`): la columna mide lo que mide su nodo.
      Y el demo no baja de 19rem al lado del código: se barre de 640 a 1001 px, no solo en los extremos.
- [ ] Un nodo que no es redondo no gira su órbita: como elipse rígida le pisa el texto y al vecino.
- [ ] Un rebote no cambia ningún estado, así que su palabra es la información: tiene región viva para el
      lector de pantalla y, con movimiento reducido, aparece sin moverse.
- [ ] Lo vivo de una card pre-montada o apagada (`[inert]`) queda en pausa: órbitas y respiración de la
      mascota no suman animaciones infinitas sobre lo que no se ve.
- [ ] Agrandar la mascota del mapa corre el globo a la izquierda, contra el nombre de los átomos de
      abajo. Se mide texto contra texto en las 12 paradas, a 1440×860 y 1280×720.

## Cierre del sub-nivel (el desafío manipulable, los 42)

Los 42 sub-niveles terminan con el mismo gesto: un bloque de código con una
parte que se mueve, las lecturas del sistema y el verbo que lo acciona. Con esa
cantidad, la uniformidad no se sostiene con buena voluntad: la forma está fijada
en `SHAPE` (`libs/manipulable-challenge.ts`) y la verifica `malformed()` en cada
posición de la perilla. Estos ítems son los defectos que YA aparecieron.

- [ ] El subrayado de la perilla marca el TOKEN, no el ancho del bloque: a
      ancho completo se lee como una línea divisoria debajo del código, no como
      algo tocable.
- [ ] La sangría va aparte del cuerpo del renglón, y el texto por binding de
      propiedad: con interpolación entre etiquetas el formateador mueve los
      saltos de línea y con `white-space: pre` se ven como sangría fantasma.
- [ ] Un renglón vacío del bloque conserva su alto: `display:flex` lo colapsa a
      cero y el mismo desafío se ve con distinto aire que el de al lado.
- [ ] `role="status"` va en un ENVOLTORIO, nunca en el `<ul>` de las lecturas:
      puesto en la lista le pisa el `role=list` y sus `<li>` quedan huérfanos
      (lo detecta axe-core en los specs).
- [ ] Una línea que no existe en esa variante NO es una línea apagada: se saca
      del arreglo, no se marca `dead`. Si no, quedan cierres muertos y renglones
      vacíos de relleno.
- [ ] El bloque no desborda: máximo `SHAPE.maxCodeCols` columnas. Medir el
      `scrollWidth` del bloque contra su `clientWidth`, no el de cada renglón
      (son contenedores flex y siempre reportan el ancho del padre).

- [ ] Una corrida sin evidencia suficiente se pinta NEUTRA, nunca roja: el umbral de acciones sale
      de la solución de cada desafío (`accionesParaSaber`). Con el código correcto y una sola
      vuelta, 3/3 mostraba "1 vivo, 1 esperado" en rojo.
- [ ] Al fallar (código roto con evidencia) la mascota dice "Esa no era. Mira la lectura." y nada
      más; al acertar, silencio. La mascota de la pista es `app-mascota-viva` (sin `<img>`, ya no
      pelea con `.card--dissolve .subhost img`), mide 1,35rem y no recibe el puntero.
- [ ] Los sub-niveles de ancho completo no quedan debajo de la espina vertical: medido a 1280,
      1440 y 1920 px con `getBoundingClientRect` (espina contra eyebrow y bloque de código). Entre
      601 y 1199 px la espina se achica y esos bloques se corren solo lo que falte; por debajo de
      600 la espina se guarda. Despejarla angostando el contenido es la solución cara: correr la
      card entera apretaba todos los demos, y correr los bloques lo que ocupaba la espina grande
      sacó de la vista el desafío de 8/2 a 820 px. Medido contra controles Y texto a 1001, 820 y
      768 px, con el `scrollHeight` de la card antes y después.

- [ ] (2026-11-18) Un formulario de una pantalla no reserva un renglón de error por campo si eso
      deja su botón contra el desafío: en 7/6 el botón quedaba a 4 px. El error comparte fila con lo
      que ya está debajo del campo (los atajos del canal, el botón de enviar).
- [ ] (2026-11-18) Lo que el sistema rechaza se ve en el aparato y dura lo que tarda en leerse: en
      7/6 una sacudida de 320 ms no alcanzaba para notar que `submit()` retuvo el envío. Ahora la vía
      dice "retenida", y el pulso que falla vuelve a la antena en lugar de desaparecer.

- [ ] (2026-12-20) La lectura es la que da Angular con ESE código, no la que conviene al desafío: 1/4
      mostraba 0 donde da `NaN`; 1/5, "valor 0" donde queda un texto; 7/2, cambios "perdidos" que el
      padre sí recibe (lo que falla es leerlos en el hijo antes del render), y 8/3, 3 filas vistas
      donde la copia hecha al construir da 0. Lo cuida `desafios-contra-angular.spec.ts`.

## Lo que la app HACE, no lo que dice

- [ ] Ningún contador de pendientes que apure ("te faltan N") en un recorrido
      que se presenta como exploración: nombrar la deuda ("N sin establecer"),
      y contar lo que se entendió, no hasta dónde se scrolleó.
- [ ] Ningún panel de lista abre como un rectángulo vacío: sin estado vacío se
      lee como espacio muerto o como algo roto.
- [ ] Presupuesto de prosa por pantalla (`npm run gate:prosa`): lo que hoy es
      párrafo tiene que poder verse en la demo. Si el texto explica lo que el
      dibujo ya muestra, sobra el texto.

## Pantalla de inicio (Angie en la colina)

Origen: 2026-11-08, cuando el selector de modo noche/día pasó a ser una sola escena de día que al
entrar desarma a Angie en luz y se hace noche, la costura con el prólogo.

- [ ] Angie pisa la cima en todos los anchos: el paisaje se ancla abajo (`xMidYMax slice`) y ella
      se ubica con la misma unidad (`--u`, contra el contenedor). Mirar los pies sobre el pasto en
      1920, 1440, 1280, 820, 500 y 375, y medir con `getBoundingClientRect` sol, kicker, título,
      Entrar, Angie y barra de abajo entre sí y contra el borde: cero solapes y nada afuera. El
      átomo-sol pisaba "Signals" a 1024 px; en vertical va a la esquina, más chico, y el texto baja.
- [ ] Debajo de la pantalla de inicio no vive nada: `.tusi` tiene un solo hijo, el overlay. Antes
      de entrar, Tab pasaba por cinco botones tapados de la construcción de Tusi, que se borró
      (2026-12-15). Contar los tabulables: saltar, Entrar y los dos interruptores, nada más; con la música sonando, también la radio (2026-12-17).
- [ ] (2026-12-15) Lo que la colina deja al irse es el prólogo, no una portada vieja. Defecto
      resuelto: el gatillo de la construcción de Tusi no se llamaba nunca, así que su canvas, su
      contador («1 de 8 líneas»), el título, «Esta página es scrolleable» y su HUD asomaban un
      instante al fundirse la colina y quedaban inertes toda la sesión. Se borraron. Verificar
      entrando con click real: colina, Angie se desarma en luz, noche y naves, sin nada en el medio.
- [ ] La noche cae en dos tiempos, como cae de verdad: primero un atardecer dorado y rosado, después
      todo se apaga hacia el azul con la colina como silueta, y las estrellas se prenden de a una.
      Ni un fundido parejo de negro (pasaba por un gris sucio) ni una cortina que baja (dejaba una
      franja gris, como niebla, y la colina desaparecía de golpe): dos capas que multiplican, que
      oscurecen sin lavar. El negro del prólogo entra recién detrás del destello final. Se revisa
      grabando la salida cuadro a cuadro (input real por CDP), no con capturas sueltas del panel,
      que no alcanzan la animación a mitad de camino.
- [ ] La disolución escala con Angie: el vaivén y el grosor de los haces salen de su ancho, y en una
      pantalla baja igual suben (`hacesDeLuz` nunca baja de 1,6 anchos). Grabarlo a 1280 y a 390.
- [ ] Lo que la salida crea a mano (las luces) lleva el atributo de encapsulación del componente:
      sin él el CSS no lo alcanza.
- [ ] Con movimiento reducido Entrar pasa directo, sin desarme ni luces, y en la escena no queda
      ninguna animación infinita.
- [ ] (2026-12-17) Angie se DISUELVE en haces de luz, no se desarma: nada de fragmentos ni de manos
      o pies flotando sueltos. Seis fases en 1,4 s (`FASES_DE_LA_DISOLUCION`), con un solo reloj
      para el cuerpo y la luz: (1) cierra los ojos y sube 6 px; (2) RESONANCIA: la gema se vuelve
      cristal rosa intenso (`.mv__cristal`, recortado a su silueta), con 24 facetas en tres tonos
      (`gema.ts`), un núcleo de luz dorada, aristas de oro, un aura cálida detrás con rayos tenues y
      chispas; la placa de la cara pierde su borde oscuro y brazos y piernas siguen ahí, apenas más
      suaves; (3) DISOLUCIÓN: la gema se estira (`scaleY` hasta 1,15) y se va mientras de su
      contorno crecen mechones de luz (`mechonesDe`, `caminoDeMechon`: angostos en la raíz,
      ondulando en S, delante y detrás), se desprenden motas rosas y doradas, la luz de la lamparita
      viaja al centro y la cara se va ÚLTIMA, nítida y sonriendo; los tres haces nacen recién cuando
      ella se va; (4) solo quedan las tres cintas trenzadas, con chispas; (5) viajan al sol
      (desde el 2026-12-18, ver abajo); (6) el sol se las traga y destella, y detrás entra el negro
      del prólogo. La noche cae con ella, desde la primera fase. Cintas,
      mechones y aura son trazos y degradés, sin `blur` ni `drop-shadow` (cada filtro toma una capa
      propia). La referencia es la ilustración de Damian del 2026-12-17 (resonancia en cristal,
      disolución en mechones): comparar con ella al tocar esto. Defectos resueltos: (1) los ojos no
      se cerraban: el cuerpo que la colina le pasa a `initInicioAngie` no reenviaba `cerrarOjos`;
      (2) la lamparita movida al centro pasaba por DETRÁS de la gema (el brazo se dibuja atrás) y
      desaparecía de golpe: ahora se enciende en la mano y lo que viaja al centro es su luz, en la
      capa de luces; (3) el cristal pastel, con una faceta por lado, se leía como una caja pálida y
      no como piedra: rosa intenso, dos facetas por lado y luz dorada adentro; (4) los mechones con
      la raíz redonda se veían como gotas pegadas al borde, con una sola curva como cuernos, y
      cortos como lenguas: raíz fina, curva en S, largos; (5) los rayos llenos se leían como
      palitos: son tenues y se van antes de la disolución; (6) los haces de neón nacían sobre la
      cara: nacen cuando ella se va; (7) las líneas de faceta que se juntan abajo hacían rayas: van
      finas y tenues. Revisar grabando video con input real (Playwright `recordVideo`) y sacando
      cuadros cada 40 ms: las capturas sueltas tardan ~300 ms y saltean las tres primeras fases.
- [ ] (2026-12-19) La disolución no tiene quiebres de un cuadro al siguiente. Revisarla cuadro a
      cuadro: Playwright con `page.clock` (rAF y `performance.now` falsos), y las animaciones
      WAAPI/CSS pausadas y llevadas al mismo tiempo en cada paso. Así cada cuadro es el instante que
      dice su etiqueta; un video real pierde los cuadros que importan. Medir la cola y la cabeza de
      la trenza (`getBBox` de sus trazos) y no sólo mirarlas. Grabado a 1280, 390, 1663×875 y
      3396×1355. Defectos resueltos: (1) a los 900 ms toda la trenza saltaba 14 px hacia arriba en
      un solo cuadro (20 px en el ultrawide): la cola quedaba clavada en su centro hasta terminar de
      nacer y alcanzaba la subida de golpe. Ahora crece desde donde va a estar ya nacida (test:
      la velocidad de la cola y de la cabeza cambia poco de un cuadro al siguiente). (2) Al empezar,
      el brazo con la lámpara en alto y el abrazo se fundían en el lugar: diez cuadros con dos pares
      de brazos, dos lámparas y ojos abiertos sobre cerrados. Ahora es el ítem de `silencio` de las
      cinemáticas, más abajo. (3) La luz de la lámpara nacía en el aire, donde había estado el brazo
      en alto: se medía la lámpara escondida y antes del abrazo. Ahora sale del foco de la lámpara
      abrazada, medida al partir. (4) Con un fundido CSS en el abrazo, la opacidad que escribe la
      disolución llegaba tarde y las manos quedaban sobre la piedra cuando el cuerpo ya no estaba:
      una vez que el abrazo entró, la disolución le saca la transición.
- [ ] (2026-12-18) La luz de Angie VUELVE AL SOL, como en la versión de las piezas: no sube derecho
      a un destello en el cielo vacío. El cuerpo sigue en 1,4 s; después, `VIAJE_AL_SOL_MS` (2,2 s)
      en el mismo reloj: la trenza se junta en un manojo (toma impulso), gira más rápido, sale por un
      arco alto (`ejeHaciaElSol`: sube derecho, cruza el cielo por debajo del 12 % de arriba y baja al
      sol de arriba, como un cometa), se estira con la velocidad y se encoge al entrar; el sol late
      con un anillo y chispas cuando llega la cabeza, se traga la cola última, y el destello sale del
      sol. En el camino deja polvo de luz que cae, despierta las estrellas que roza (se agrandan con
      brillo rosa y chispas doradas) y enciende desde adentro la nube que cruce (una copia sobre la
      noche: debajo, el `multiply` la apagaba). Grabado con input real a 1280, 1663×875, 3396×1355,
      3440×1300 y 390. Defectos resueltos: (1) en 0,2 s subían y se iban sin que se viera adónde;
      (2) apuntando derecho al sol, a 1280 el sol queda a medio cuerpo de la trenza y se veía
      flotando un segundo al lado, sin viajar: el manojo y el arco alto le dan recorrido; (3) con el
      techo del arco al 2 % la trenza se cortaba contra el borde de arriba en el ultrawide. A 390 el
      sol queda casi encima de Angie: sube, espera un instante junto al sol y entra.
- [ ] (2026-12-18) El momento clave de la colina va de cerca (lecciones L6): desde «Así que… La
      hora ha llegado…» la escena entera se acerca despacio a la cara de Angie (`.ini--de-cerca`,
      `scale` 1,28 en 4,5 s, con origen en su cara) y se abre en el impulso, antes de volverse luz
      (`.ini--se-abre`, 0,6 s). La disolución mide la pantalla para llevar la luz al sol, así que
      espera a que la cámara termine de abrirse (`camaraAbierta`) antes de medir: medida con la
      escena a 1,28, la trenza nacía corrida y apuntaba a un sol que no estaba ahí. `.tusi` recorta
      lo que crece. Con movimiento reducido no hay acercamiento. Grabado con clicks reales a
      1663×875 y 3396×1355: el sol sigue adentro en el primer plano y la luz llega a él. Sin probar
      en Opera Neon con poca memoria de video.
- [ ] Manos y pies se van antes que la gema, y la gema antes que la cara, en todo instante
      (`cuerpoQueSeDisuelve`, tests): si la gema se fuera primero, quedarían flotando solos.
- [ ] Al disolverse no queda nada en el piso: la sombra de contacto se apaga mientras sube, o
      quedaba en el pasto como una mancha oscura durante toda la noche.
- [ ] Entrar es un objeto de la escena, no un botón encima: la lamparita de Angie (un `<button>`
      transparente sobre el dibujo, con nombre "Entrar") y abajo solo el llamado, que es su
      `<label>` (el texto de hoy está en el ítem siguiente). Una píldora oscura bajo el título se
      leía como un hueco y una magenta seguía siendo una caja. El halo de la idea va DETRÁS del
      dibujo: delante, en `screen` sobre el cielo claro, no se notaba. Medir el llamado en un
      renglón a 375 px y sin tocar los pies de Angie ni los interruptores.
- [ ] Se entra tocando en cualquier lugar de la escena, no solo la lamparita: apuntarle a un foco
      chico era un examen de puntería. Arrastrar a Angie (más de 8 px entre bajar y soltar) no
      entra, ni tocar un control. El llamado dice "Haz click para iniciar las aventuras", sin
      nombrar la idea, y tiene vida: un cursor hace click al empezar cada vuelta de 2,6 s, la frase
      se mueve en ola detrás (causa y reacción) y la chispa del final salta cuando la ola llega.
      Defecto resuelto: "Tocá para entrar" solo parpadeaba en opacidad y se leía apagado. Llega
      después del título (no antes: competía con la entrada de las letras).
- [ ] En una pantalla táctil (`(hover: none) and (pointer: coarse)`) no hay click ni cursor: el
      aviso y la colina dicen "Toca…" y el cursor deja lugar a un punto que late con los mismos
      anillos. Las dos frases están en el DOM y el CSS muestra una; cada una con su texto para el
      lector. Probarlo con touch emulado por CDP (`setTouchEmulationEnabled`) y un tap real: el
      ancho de 375 solo no cambia el puntero.
- [ ] Sonido y pausa son dos fichas de ícono arriba a la izquierda, con su texto en un globo al
      pasar o enfocar. Abajo, al lado del llamado, eran dos píldoras oscuras que competían con él.
      Probarlas con click REAL y comprobar con `elementFromPoint` en el centro de cada ficha que
      nada invisible encima se come el click.
- [ ] En vertical las fichas van en fila: en columna, con una partida guardada ("Empezar de cero"
      es la tercera), bajaban hasta 160 px y la última tapaba la "L" del título, que a 390×664
      empieza en 115. Medir con una partida sembrada y el aviso tocado: sin ella hay dos fichas y
      el choque no aparece. Medido letra por letra contra cada ficha a 390×664, 360×640 y
      768×1024; a 750×342, 1024×700 y 1440×900, en columna como antes.
- [ ] El título es el de la historia ("Las aventuras de Angie por el SignalVerso") y la bajada dice
      qué es. Medir título, bajada, sol y fichas sin solapes en los mismos seis anchos, y el
      título en dos renglones. Va en Baloo 2 (800 el título, 600 la bajada): redonda y gruesa,
      de dibujo animado; la Archivo, recta, era la de un cartel. Entra cuando se va el aviso
      (`ini--revelada`, que pone `revelar()`), no al cargar: detrás del aviso nadie lo veía. Las
      letras caen y rebotan de a una, de punta a punta (`letrasDelTitulo` numera sin reiniciar en
      el segundo renglón); la bajada llega después, de a una palabra que sube y se aclara; y
      "SignalVerso" se mece cada tanto, lo único del título que sigue vivo. El lector lee la frase
      entera (`sr-only`); las letras van `aria-hidden`. Con movimiento reducido están quietas y a
      la vista.
- [ ] El sol es un sol dibujado y vivo: cuerpo con degradé y brillo que respira, corona que late,
      rayos alternados largo/corto que crecen desde su base (no desde el centro: se despegaban) en
      una ola que da la vuelta, y todo gira despacio. Defecto resuelto: el átomo con anillos de
      órbita y dos puntos de color se leía raro, y los rayos de un degradé cónico que giraban en
      90 s parecían pintados. En vertical, las puntas de los rayos no salen de la pantalla.
- [ ] Angie tiene vida propia mientras espera (`vidaPropia`; parada, porque sentada hace solo lo
      tranquilo, ver el paseo más abajo): se balancea, los brazos y la lamparita
      se mecen a destiempo, y cada 1.6-4.2 s se le ocurre algo (saluda, mira la idea, mira al sol,
      cambia el peso, saltito, se estira), sin repetir. Solo respirar y parpadear se leía como un
      dibujo quieto. Comprobar con una hoja de cuadros (cada 110-250 ms): el saludo va al costado de
      la cabeza, contra el cielo (encima quedaba rosa sobre rosa), y la lamparita no se le viene
      encima de la cara. Con la pausa de fondo, con movimiento reducido o al entrar, no hace nada:
      cero animaciones infinitas y el brazo en `rotate(0)`. Agendar el próximo gesto no puede
      borrar los pasos del que corre: el brazo del saludo quedaba trabado arriba.
- [ ] (2026-12-18, ADR 0038) La cara de Angie la decide SU EXPRESIÓN, nunca la pose ni la vida
      propia: sentada, parada, esperando o hablando, la misma expresión se ve igual. Son las cinco de
      `expresiones.ts` y ninguna más: neutral (sonrisa chica cerrada, ojos abiertos), nostalgia
      (párpados apenas caídos, media sonrisa, el brillo del ojo abajo), silencio (ojos cerrados y la
      lamparita abrazada al pecho), no intervenir (cejas de empatía, boca chica preocupada, palmas
      abiertas) y guía (la sonrisa ancha con lengua y rubor, la lamparita en alto). La escena la
      elige con `expresar`, `expresarUnRato` y `darCaras`; en el inicio, momento por momento, está
      en `CARAS_DE_LA_COLINA`, `CARAS_DE_LA_ESPERA` y en el aviso. Lo que la arruinaría: una cara
      atada a una clase de pose (`mv--pensativa`, `mv--viva`). Defectos resueltos: (1) con «Continuar
      sin sonido» y toda la charla con el sol quedaba con la boca en «o» y sin rubor, que se lee como
      susto: al apagarse la vida propia la cara caía a la «o» por defecto (la «o» se borró); (2) al
      tocar Entrar el silencio duraba 240 ms, hasta la radio, y se leía como un tic: la radio la
      despierta a los 900 ms. Revisar con la hoja de 40 momentos
      (`docs/guiones/angie-inicio-momentos-2026-12-18-direccion.jpg`), sacada con input real.
- [ ] Abrazada en silencio en la colina, la entrada y su halo bajan con la lamparita al pecho
      (`.ini__angie:has(.mv--abraza)`), más chicos: medido a 390×844, 1920×1080 y
      3396×1355, el centro de `.ini__foco` cae sobre la lamparita abrazada (±1 px). Defecto resuelto: el halo dorado quedaba
      brillando en el aire donde estaba la mano.
- [ ] Angie YA ESTÁ sentada en la piedra del CENTRO cuando aparece la colina: no camina hasta
      ella (desde el 2026-11-23 la colina aparece de noche sin ella y Angie vuelve de la luz que cae,
      ya sentada en la piedra; la caminata se sacó; `sentarse(deUna)` asienta los muelles sin animar la bajada, así no
      se ve que recién llega). Sentada es de frente (`mv--pensativa`), mirando al sol
      (`MIRA_AL_SOL`), con los brazos al costado y las piernas colgando del borde, balanceándose a
      destiempo. La cara no es de la pose (ADR 0038): espera en silencio, que aguanta aunque se mueva
      el mouse (lo sigue con la cara, no la abre), y cada gesto suyo trae la
      suya (ver el ítem de la expresión, arriba).
      NADA de mano en el mentón: le tapaba la cara (se sacó `mv__menton`). Lo que la
      arruinaría: sentada flotando o parada delante de la piedra (la piedra es paisaje,
      `.ini__piedra`, con la misma caja que Angie y en el centro, con la inclinación que tiene ella
      sentada, debajo del atardecer para que se tiña con la colina; el cuerpo queda casi a altura
      de parada (`SENTADA_EN_LA_PIEDRA`), las piernas se acortan (`COLGADA_ALARGA`) para que se
      vean las pantorrillas con piedra debajo de los pies, y la sombra de contacto sube a la
      piedra y se achica); halo corrido (la entrada y el halo siguen a la lamparita,
      `translate: 24% -4%`); pensativa muerta (respira, mira lejos, balancea los pies, sigue al
      mouse con la cara; nada de saltito, estirarse, saludar ni cambiar el peso). La nube del
      pensamiento se desinclina (`--inclina`): torcida se leía como error. Va con
      `translate`/`rotate` sueltos, porque la despedida anima el `transform` del mismo elemento.
      Un cambio de tamaño la reacomoda en la piedra. Medir a Angie sentada y a la piedra contra
      sol, fichas, título y llamado en los seis anchos: cero solapes y nada afuera. Las piezas
      apagadas miden 0,0: filtrarlas antes de armar la caja de Angie.
- [ ] La respuesta de Angie no se apaga donde la dijo: al tocar, el globo se condensa en un punto
      y de ahí nace UNA luz (`subirLuz`, la de la despedida, más grande: `ini__luz--mensaje`) que
      sube al sol, y el sol late al recibirla. Se lee como un mensaje que se manda. Defecto
      resuelto: el globo entero cruzando el cielo se veía raro, un cartel volando. Sin movimiento,
      no viaja.
- [ ] No se entra mientras la portada todavía está entrando: el click se frena en captura hasta
      que el llamado termina su animación (`animationend` de `.ini__llamado`). Un toque a mitad de
      la bajada cortaba la portada sin terminar de leerla. Sin movimiento, se puede de entrada.
- [ ] Angie lo piensa en dos tiempos, en la misma nube: "Así que… Ellos ya están aquí…" (lo
      presiente, con la radio, `T.presentir`) y, después de hablar con el sol y con el atardecer
      empezando, "Así que… La hora ha llegado…" (lo decide, con nostalgia: una despedida serena). Cada pensamiento lo pasa QUIEN MIRA con un click (o Enter/Espacio en
      `document`), no un reloj; `T.presentir`/`T.pensar` son solo lo mínimo que tarda en entrar la
      nube. Un triangulito que late abajo a la derecha de la nube (como en un diálogo de juego)
      aparece cuando el toque ya pasa y dice "tocá para seguir". Sonido y pausa no pasan el
      pensamiento. Por eso el overlay NO va `inert` durante la salida (inerte, el toque no
      llegaba); volver a entrar lo cierra `picked`. La música va por fases (`planDeFase`): el fondo
      sigue y cada pensamiento suena hasta el click siguiente. Las dos frases ocupan la misma celda y cruzan opacidad:
      la nube toma el ancho de la más larga y no salta al cambiar, y los puntos de la segunda
      empiezan recién cuando ella aparece. La nube va corrida a la izquierda (`-62%`; a 800 px
      la frase larga se salía 11 px) y un poco arriba (`-14%`; con Angie sentada la esquina
      rozaba los rayos de la lamparita, 53-77 px² contra `.ini__foco` de 1280 a 1920). Primero salen las burbujas del rastro, de la más chica a la más
      grande, y después la nube, así se lee que el pensamiento sale de ella. Los puntos aparecen de
      a uno y la nube se va antes de que tome impulso: nunca se desarma con el globo encima. Va
      dentro de `.ini__angie` (sigue su asomo) y arriba de la cabeza, donde ya no está el título.
      Las burbujas del rastro tienen un mínimo en px: con el porcentaje solo, a 1024 px medían 8 y
      12 px y no se leían como rastro. Medir nube y burbujas contra sol, fichas, lamparita y
      llamado en los seis anchos y en 800×737 (cero solapes, a 8 px o más del borde), con cuadros
      encadenados tras un click real. Con movimiento reducido no aparece.
- [ ] (2026-11-09) El toque prende una radio, no un diálogo: estática, chasquidos y silbidos de
      dial (`ruido-de-radio.ts`, plan con semilla) y anillos punteados que salen del sol y
      tiemblan (`ini--radio`). Recién a los `T.sintonizar` entra el primer pensamiento. Con la voz
      del sol la estática se apaga y los anillos salen enteros y sin temblor; cuando Angie contesta, se
      desvanecen. Los anillos van DEBAJO del globo del sol: encima, uno le cruzaba la frase.
      (2026-11-10) Cada anillo SUENA al salir (`sonidoDeOnda`, `tocarOnda`): un tono que cae, con
      temblor mientras hay interferencia y limpio y más suave con la voz del sol; con la respuesta
      de Angie, ya no. Va pegado al anillo (`animationstart` del `ini-radio`,
      no un reloj aparte), así no se desfasa. Defecto resuelto (Damian): las ondas salían mudas.
      (2026-12-18) Defecto resuelto (Damian): los anillos iban en bucle y su pip tapaba a Angie.
      Ahora salen en dos rachas de cuatro, al prender la radio y con la voz del sol (otro nombre de
      keyframe, `ini-radio-mensaje`, para que vuelvan a arrancar), y no suenan con `ini--piensa`.
      Medido con `animationstart` y un click real: 4 anillos, el pensamiento después del cuarto,
      ninguno mientras piensa, 4 con el mensaje, ninguno con la respuesta.
      (2026-12-19) Y la radio entera se apaga cuando entra `ini--piensa`: a un cuarto (el 18) se seguía
      oyendo debajo de «Así que… Ellos ya están aquí…». `Radio` ya no tiene `bajar`.
- [ ] (2026-11-09) Los cuatro globos se escriben de a una letra, como los diálogos de un RPG
      (`TECLA_MS`, que es también `--tecla` en el CSS y lo que espera cada globo antes del toque,
      `loQueTardaEnEscribirse`). El globo entra entero y las letras lo llenan: no cambia de tamaño
      mientras se escribe. Las palabras no se parten al bajar de renglón. Los puntos esperan a que
      termine la frase; el triangulito de "tocá para seguir", a que el toque pase (la frase y su
      voz grabada, `loQueDuraDicho`, en `--sigue`), y los blips de voz duran
      lo mismo que la escritura. Al irse, las letras esperan a que el globo se encoja.
- [ ] (2026-11-10) El toque sobre un diálogo que se escribe (los globos de la colina y las líneas
      de las cinemáticas) hace lo de un RPG (`queHaceElToque`): a medio escribir lo COMPLETA en el
      acto (`ini--escrito`, `cine__linea--escrita`: letras, puntos y triangulito saltan a su lugar y
      se cortan los blips; una voz grabada de la colina sigue hasta el final), y recién escrito lo
      PASA. Pasar antes de que termine una voz la corta: no se encima con la siguiente. Después de completar, el toque siguiente
      espera `RESPIRO_MS` (350) para pasar. Anti-patrones (Damian, con muchos clics): todo toque
      pasaba, y una ráfaga se llevaba dos diálogos juntos sin leer ninguno; en la colina el toque a
      medio escribir quedaba guardado y el globo se iba solo al terminar de escribirse. Probado con
      una ráfaga real cada 60-90 ms: un diálogo por vez, cada uno entero unos 400 ms.
- [ ] (2026-12-18, ADR 0038) En la despedida la cara sigue a la charla: silencio al entrar, neutral
      cuando la despierta la radio, nostalgia al presentir, no intervenir al oír al sol, nostalgia al
      responder, silencio mientras su luz viaja y nostalgia en "La hora ha llegado". Reemplaza a la
      «o» de "Ellos ya están aquí" y a la sonrisa de la decisión (`sonreir()` se borró).
- [ ] (2026-12-18) Al tocar Entrar la lamparita deja de ser un botón: queda `inert` como los
      ajustes, así suelta el foco. Defecto resuelto: pasando los globos con Enter, el anillo de foco
      rodeaba la lamparita toda la charla y, con el halo (`:focus-visible` le ganaba al apagado de
      `ini--saliendo`), quedaba flotando solo en el cielo oscuro cuando ella ya se había ido.
- [ ] (2026-11-08) Después del presentimiento, el sol habla y Angie le contesta: "Esto es demasiado
      caótico." y "Supongo que sí… Desde su perspectiva puede ser caótico.". Es el mismo texto que
      la línea `voz-supongo` del prólogo, y sale de un solo archivo (`intercambio-del-sol.ts`):
      el bucle se nota porque las dos puntas dicen lo mismo, letra por letra. La voz del sol va
      en un globo con borde punteado, en cursiva y con la cola hacia el sol (no tiene cuerpo, es
      la anomalía); la de Angie, en un globo de diálogo con cola hacia su cabeza, en la misma
      celda que la nube (no es un pensamiento, lo dice en voz alta). Cada globo espera un toque,
      con el mismo triangulito que la nube, y suena con el timbre de quien habla (`hablar`).
      Los dos van con `text-wrap: balance`: sin eso, a 390 la última palabra quedaba sola en su
      renglón, y el globo de Angie se salía del ancho hasta que su máximo pasó a `92cqw`. Para
      quien no ve la pantalla, lo dicho va a una región `aria-live` aparte. Medido a 390×844,
      500×900, 800×737, 820×1180, 1280×720, 1440×900 y 1920×1080: nada afuera; los únicos
      cruces son la cola contra el sol y el globo sobre la caja de Angie, igual que la nube.

- [ ] (2026-12-21) La Navidad del planeta (`docs/planeta.md`): la elección y `/music` la deciden igual
      (`NAVIDAD`, una vez por visita); si una sola la tuviera, la casa cambiaría en el corte entre las dos.
      Mirar el gorro contra el globo de «¿Qué hacemos hoy?» en ancho y en celular (sube con
      `aa--navidad`). Defectos resueltos: (1) cada luz titilaba con `opacity` y se volvía una capa: con
      el centenar de la ventana eran 321 capas; titila con `fill-opacity`. Contar las capas con
      `LayerTree` de CDP después de sumar algo que se anima dentro de un SVG. (2) Los focos de la casa
      colgaban sobre su número: van sobre la sombra del alero, más chicos. (3) La nieve del alero y del
      cantero, hecha con `T` encadenadas, se iba en picos: sale de `nieveEnElBorde`, que no se pasa de
      sus puntos. (4) La escarcha tapaba las cortinas y las manos: empieza en el borde del vidrio.
      Las capas fuera de pantalla se recortaron: con 2000 MB de video el cierre de la ventana en
      3396×1355 no pierde cuadros y con el límite normal sí; queda pendiente (`docs/planeta.md`).
- [x] (2026-12-21) La ventana de la lluvia y de la nieve abre y cierra sin pedazos de menos a 3396×1355
      y a 1663×875. Defecto resuelto: al cerrarse faltaban por unos cuadros el cielo, el techo o la
      ventana (5 a 14 de ~70 en cada cierre, 1 a 3 al abrir). Era memoria de video, que tocaba el tope
      de 512 MB: (1) el `clip-path` animado del círculo se dibujaba como una máscara del tamaño del
      círculo más grande, 110 MB; ahora el círculo es una caja redonda (`.vl__circulo`) cuyo radio anima
      `--vl-radio`, y lo de adentro (`.vl__todo`) tiene capa propia: sin ella la caja agrandaba la capa
      de la pared al tamaño del círculo y se volvía a dibujar en cada cuadro. (2) El cielo gris y el
      velo gris cambian de opacidad cuadro a cuadro mientras se nubla y se despeja: con la opacidad
      dibujada adentro, eran dos pantallas enteras redibujadas en cada cuadro; van con
      `will-change: opacity`, y lo mismo la lluvia. (3) El arcoíris esperaba su segundo y pico a
      opacidad 0 y se dibujaba igual (25 MB): está oculto hasta que empieza a verse. Medido en Edge sin
      pantalla, tres vueltas alternadas: de 7, 9 y 7 (lluvia) y 5, 7 y 14 (nieve) cuadros rotos por
      cierre a 0 en las 24 grabaciones; el pico de memoria, de ~510 a ~375 MB. Contar cuadros rotos
      con `destellos.py` de la skill `zoom-extremo-web` y mirar las hojas. Queda: con la PC cargada
      (`--gpu 256` o `320`) el cierre con lluvia todavía pierde 1 a 3 cuadros, en el primero (la pared
      se redibuja una vez al arrancar el cierre; ya pasaba antes, y no es el recorte que aparece: con
      un radio que recorta siempre pasa igual) y cerca del final (una franja de cielo). Descartado:
      la caja redonda sin capa propia (agranda la capa de la pared); `pointer-events: none` en la
      caja (no cambia sus límites).
- [ ] Antes que nada, la elección en el planeta de Angie (`app-aviso-auriculares`, ADR 0040, 2026-12-21;
      reemplaza a la pantalla donde solo ofrecía los auriculares, ADR 0037): ella parada donde el día se
      encuentra con la noche, con los auriculares en una mano y la lamparita en la otra
      (`lamparitaALaDerecha`), y un título a cada lado, en el cielo del suyo: son los botones, sin caja.
      En pantallas de menos de 3:2 el planeta sube y los títulos van sobre él, cada uno con su cielo de
      fondo. El globo, escrito de a una letra, es el nombre del diálogo y no tiene voz: antes del toque no
      puede sonar nada. Al mirar un lado (puntero sobre el título o lo que tiene en la mano, o el foco) su
      cielo avanza, lo que sale de esa mano se mueve y ella lo ofrece. El foco llega a la primera opción del menú
      para Enter (`aa--sin-anillo` sigue diciendo que con el foco de la carga no se mira ningún lado). Al elegir la música, el
      último cuadro de acá y el primero de `/music` son el mismo: filmarlo en ancho y en celular después
      de tocar cualquiera de las dos. Defectos resueltos: (1) el borde de la noche como propiedad heredada
      volvía a calcular el estilo de toda la escena y el barrido iba a 25 cuadros por segundo: va en las
      tres capas que la usan (`inherits: false`); (2) la noche con máscara arriba del día eran 174 MB de
      capas a 3440×1300, y con 192 MB de memoria de video faltaban pedazos, hasta el cuerpo de Angie: la
      noche es el fondo y el día va encima, el sol, la mañana y el giro del planeta viajan como números
      (`--llega`, `--giro`) y no como `opacity` y `transform`, y el cielo se aquieta al elegir
      (74 MB en reposo, unos 60 en el cambio; con `--force-gpu-mem-available-mb=192`, sin cuadros vacíos;
      con 128 falta una franja un instante al tocar); (3) al saludar, la lamparita en alto le tapaba la
      cara: con ella en esa mano el saludo es chico; (4) en un celular el globo saltaba al suelo nuevo
      mientras el planeta bajaba: `--suelo` y `--lado` viajan y todo lo que cuelga de ellos va junto;
      (5) los destellos de los auriculares giraban alrededor de otro punto y caían lejos, sobre el título.
      Medido a 375×553, 390×844, 768×1024, 844×390, 1024×768, 1280×720, 1280×800, 1920×1008 y 3440×1355.
      Elegir prende el sonido y lo desbloquea DENTRO del toque. En la aventura el planeta gira hacia la
      noche y ella queda en neutral (guía al
      saludar, al ofrecer, en el «¡Listo!» y al encenderse; silencio al volverse estrella: ADR 0038). Ella no
      lleva auriculares (2026-12-21, pedido de Damian): las dos copas entran desde afuera de los bordes
      (`ponerseLosAuriculares`), aterrizan con un anillo de luz y quedan un poco pasadas del borde, a
      media altura: la pantalla es la cabeza de quien juega. La prueba suena de un oído al otro
      (`planDeLaPrueba`): la copa que suena golpea y suelta ondas hacia el medio, el globo dice el lado,
      Angie se vuelca hacia él y en el acorde salta y se enciende el halo; al terminar, las copas salen
      por los bordes y sigue la caída. Con el parlante apagado no desbloquea nada
      (`aa--mudo`) y ella queda con cara de guía. El globo y
      los títulos se van al elegir: ya están contestados. Con movimiento reducido no hay giro, y
      la música abre el planeta de una. Verificar con un click real (CDP) que el `AudioContext` queda
      `running`.
      Después Angie SE VUELVE LUZ y CAE EN SU PLANETITA (2026-11-23, `cuadroDeLaCaida`; reemplaza
      la cámara que se alejaba desde su ojo, que a Damian le parecía rara): se aplasta sobre los
      pies, salta y estalla en una estrella rosa con cola; la cámara sube detrás de ella, la noche
      del aviso baja con un borde suave y se abre el espacio con el planetita lejos y su sol; la
      estrella hace un arco y cae mientras la cámara baja a la cima del planeta, pareja en escala;
      entra en su aire, cruza unas nubes (2026-12-19: la cámara frena ahí y son siete, más de 1,6 s
      en pantalla; con 0,9 s «duran muy poco») y debajo está la colina, de noche, a su tamaño real (no se
      escala nunca: el que se escala es el planeta, un SVG chico). La estrella cae sobre la piedra
      (la del planeta es la MISMA de la colina, `piedra-de-la-colina.ts`, y termina justo encima
      de ella). En el cuadro del choque el aviso deja de dibujarse y la luz que se abre sobre la piedra
      ya es de la colina: nace donde estaba la estrella y de su tamaño (el aviso se lo pasa en
      `aterriza`), Angie vuelve de esa luz sentada en la piedra (crece de 0,25
      a 1,12 y se asienta) y amanece: la noche se levanta, las estrellas se apagan y sale el sol
      (`aterrizar`, `ALBA_MS`). El título de la colina entra cuando ya es de día (`llego`). Es la
      llegada de Angie al SignalVerso, mucho antes que la tripulación: el principio de su espera
      en la colina. Lo que NO puede pasar: la colina agrandada (era lo que pedía cientos de MB de
      memoria de video); un cuadro de la colina de día antes de que llegue Angie; Angie entera un
      cuadro antes de volver de la luz; la estrella fuera de la pantalla en algún momento del
      vuelo; la piedra del planeta corrida de la de la colina al llegar; un borde duro donde la
      noche se separa del espacio (se leía como una cortina); el planeta iluminado que pasa a una
      colina mucho más oscura detrás de las nubes (el aire del planeta termina en el color de la
      noche de la colina); la estrella que se achica o se corre al volverse la luz del choque; el
      título antes de que salga el sol. Defectos viejos que
      siguen valiendo: un
      rectángulo que se achica se leía como una ventana; nubes oscuras sobre la cara, como humo
      de explosión. Los cuadros pausados NO muestran los rectángulos, porque pausar le da tiempo
      a pintar: grabar en tiempo real con screencast por CDP (Edge headless, click real) y mirar
      la hoja de cuadros. Verificado así a 1440×900 y 390×844. Ojo: un click por `ref`
      de la herramienta hace scroll del overlay (`overflow: hidden` igual scrollea): no es un bug,
      repetir con click por coordenada. En el acorde final, golpe y ondas usan otra animación: con
      el mismo nombre, las del lado que ya había sonado no volvían a salir. Va diferido (`@defer`,
      con un telón liso del mismo color de placeholder). El bloque va centrado de verdad: el renglón
      del lado que suena comparte lugar con el botón (grid apilado) en vez de sumar un renglón vacío
      abajo. Colores: un velo de noche oscurece bordes y alba (el rosado de abajo competía con Angie);
      el globo es crema con el segundo renglón en el rosa de ella. La vincha que sostiene es lila
      clara: la oscura de cuando la tenía puesta se perdía contra la noche.
- [ ] Mientras espera, Angie PRESTA (2026-12-18; antes ESCUCHABA y bailaba con los auriculares
      puestos): con vida propia, mira alrededor, mira lo que tiene en la mano, saluda, y cada 6,4 s
      (`TIEMPOS_ENTRE_OFRECER` tiempos de `TIEMPO_MS`) alza los auriculares hacia quien mira, con las
      cejas arriba (`ofrecer`), y se mecen colgados del puño. (2026-12-19) Defecto resuelto: las dos
      notas que se escapaban de las copas, chicas y amarillas, se leían como «dos pelotitas que vuelan
      alrededor» (Damian); se sacaron, y la música se ve en la aurora y las estrellas. El primer tiempo llega con el timer, no al
      montar: si la vista se destruye enseguida, no queda un cuadro pedido al motor (lo vigila el
      contrato de teardown).
- [ ] (2026-12-17) La música de Angie se ve en el cielo del aviso: dos cortinas de aurora
      (`CORTINAS_DE_LA_AURORA`, verde arriba y rosa más abajo), que se mecen lentas en una sola capa y
      se encienden en cada tiempo (más en el primero del compás), y en cada tiempo destella una de las
      estrellas grandes (tres en el primero, `destellosDelTiempo`). Con el mouse, las estrellas por donde pasa el
      cursor chispean (`estrellasQueSeEncienden`, cada una descansa 1,4 s) y Angie lo sigue con los
      ojos (sin lentes de sol desde el 2026-12-18, se ven). Defectos resueltos: (1) el aviso se leía sobrio: todo el color en una isla chica en el
      medio y la mitad de arriba era noche plana; (2) con el violeta de arriba de la cortina fuerte, el
      cielo debajo de la aurora quedaba más oscuro y se leía como una sierra: la cortina es casi
      transparente arriba y brilla en su borde de abajo; (3) a 390 px el dibujo se aplastaba cinco
      veces y la aurora era una montaña oscura detrás de Angie: la cortina mide al menos 1200 px y una
      pantalla angosta ve su medio; (4) la cara a ±12 corría los lentes 5 px y no se veía que mirara:
      a ±30 los lentes se corren ~40 px de un lado al otro, promediado en un compás. Lo que NO puede
      pasar: un desenfoque que se redibuja en cada cuadro (se mueve la cortina entera, el dibujo es
      fijo), `mix-blend-mode` en la aurora, chispas en una pantalla táctil, pulso o chispas con
      movimiento reducido (cero animaciones corriendo, medido). Medido a 390×844, 1280×600, 1600×900,
      3396×1355 y 3440×1300; la caída sigue igual (la aurora se va con la noche y al final no queda
      ninguna infinita corriendo). Falta medirlo en Opera Neon con poca memoria de video.
- [ ] (2026-12-17) En el cielo del aviso vuela la tripulación que Angie espera, en constelaciones
      (`CONSTELACIONES`): dos del lado de la noche, la capitana y la Nave A (2026-12-21: la Nave B, la
      recién llegada, se sacó porque abajo a la derecha cargaba el lado de la aventura), con la capitana más cerca de ella,
      subiendo hacia la derecha como en el prólogo. La exploradora NO está: es Angie, y verla arriba adelantaría la
      revelación. Cada una es la silueta de su nave (`SILUETA_DE_NAVE`, la misma del prólogo) en pocas
      estrellas con trazos punteados tenues, y su calco es una estrella del color de su nombre
      (`VOZ_DE_NAVE`). Por turno, una cada 9 tiempos (7,2 s) y la primera a los ~3 s
      (`constelacionDelTiempo`), y también cuando el mouse pasa cerca, la constelación se enciende y la
      nave aparece dibujada en luz unos 3 s. Defectos resueltos: (1) solo con estrellas y líneas no se
      leía como nave (era un polígono): el dibujo en luz es lo que la nombra, y sin ese turno solo un
      mouse la encontraba. Van medidas desde los pies de Angie (`eleccion.ts`),
      así que guardan su distancia al globo y al camino en cualquier pantalla, y su nave se ve siempre,
      más tenue que cuando le toca.
- [ ] (2026-12-21, «quedó demasiado cargado», Damian) Cada título tiene su zona de lectura: los adornos
      no compiten en el lugar donde va el texto. El pentagrama va al 30 % y lleva tres notas (una junto a
      la mano y dos arriba del título, no once por todo el cielo); los halos de los planetitas, al 7 %;
      las naves en reposo, tenues. (Los títulos de cada lado se volvieron un menú el
      mismo día: ver el ítem del menú de inicio.) Las dos bajadas van en el mismo crema, como opciones del mismo rango:
      la de la música llega a ~3,1–3,2:1 de promedio sobre el píxel compuesto (texto grande, 3:1; sin
      la sombra era 2,6). El CSS del aviso roza su presupuesto: el aviso de tamaño quedó en 19,5 kB y el
      error sigue en 20; antes de subirlo, buscar qué sobra. El día es más cálido y la noche más profunda, con un ocaso más angosto, así que la
      pantalla se parte sola en dos mundos. Al mirar un lado, el otro baja (título al 55 %; canción,
      camino o naves al 35 %), en los grupos de adentro del SVG y nunca en un SVG entero, que sería
      una capa del tamaño del cielo mientras se desvanece. El globo es más chico y
      va más cerca del gorro. Medido a 1920×1055, 1280×800, 3396×1355 y 390×844, en reposo y mirando
      cada lado.
- [ ] (2026-12-21, Damian) La elección es un menú de juego en el cielo de la noche: «Continuar» (solo
      con partida), «Nueva partida» y, aparte y más chica, «Escuchar música»; sin sonido es el parlante
      de la esquina (`aria-pressed`). Una estrella marca la opción del cursor y es el indicador de foco:
      el puntero y las flechas mueven cursor y foco juntos, así Enter elige lo que se ve marcado. Con
      partida, «Nueva partida» dice que borra y pregunta otra vez («¿Borrar tu partida?»), sin seguir la
      historia. Defectos resueltos: (1) con `overflow: hidden`, el aviso y `.ini` se desplazaban hasta
      584 px al darle foco a un botón cerca del borde (lo hidden igual scrollea): los dos van con
      `overflow: clip`, y el menú se ancla por su borde izquierdo con un ancho en que «¿Borrar tu
      partida?» entra; (2) la partida llega un instante después del primer cuadro y suma «Continuar»
      arriba: el foco quedaba en «Nueva partida», la estrella en «Continuar» y las flechas no se movían.
      El cursor es la opción y no el renglón, y hasta que alguien toca el menú el foco vuelve a la
      primera; (3) «Continuar» se montaba sobre el camino de planetitas a 16:9 y a 16:10: va debajo del
      camino, más a la derecha en 16:10; (4) sin ancho propio, los títulos partían renglón. En las
      pantallas de menos de 3:2 va en un recuadro de noche opaco (sin `backdrop-filter`) bajo Angie.
      Medido con teclas y clicks reales a 375×553, 390×844, 844×390, 900×1000, 1024×768, 1280×800,
      1663×875, 1920×1008 y 3396×1355, con y sin partida y en la confirmación: menú adentro, sin
      cruces con el globo, Angie ni el parlante, nada desplazado.
- [ ] (2026-12-21, Damian) El link al repositorio es una ficha de ícono abajo a la derecha, gemela
      del parlante (`app-enlace-al-codigo`), y se va con el menú al elegir. Es un componente aparte
      porque el CSS del aviso ya estaba en su presupuesto (21 kB). Defectos resueltos: (1) en un celular
      bajo con partida (375×667) o acostado (812×375) el menú llega al borde de abajo y la ficha lo
      pisaba: en vertical por debajo de 760 px de alto, y en cualquier pantalla por debajo de 480,
      va debajo del parlante; (2) al elegir quedaba en opacidad 0 pero tabulable durante la caída:
      va `inert` (con spec). Medido a 360×760 (el borde: 19 px del menú, también en «¿Borrar
      tu partida?»), 375×553, 375×667, 390×844, 812×375, 844×390, 854×480, 900×1000, 1024×768,
      1280×720, 1663×875, 1920×1055 y 3396×1355: cero cruces con `getBoundingClientRect()`.
- [ ] (2026-12-17) El aviso preguntaba una sola vez "¿Qué tanto sabes de signals?" con cuatro
      niveles (ADR 0033). Se quitó el 2026-12-18 (ADR 0037, Damian): tomados los auriculares, la
      pantalla pasa sola a la colina. Que no vuelva: sin respuesta guardada, ningún nivel en pantalla
      (con spec). La respuesta de antes solo se lee para los eventos del recorrido.
- [ ] La colina tiene su música (`musica-de-la-colina.ts`): melancólica, en re menor como la
      despedida, una vuelta de cuatro acordes que termina suspendida y vuelve a empezar. Cada vuelta
      se agenda en el reloj del audio pegada a la anterior (un timer atrasado no abre huecos), y al
      entrar se funde con la de la despedida. Si se eligió sin sonido espera callada y suena cuando
      lo prenden en la colina.
- [ ] Después de que las luces de Angie suben a las estrellas arranca SIEMPRE el prólogo de las
      naves, aunque ya se haya visto: es la continuación de esa escena. Quien ya lo vio lo salta
      con su botón.
- [ ] Ninguna capa que lee lo de atrás (`mix-blend-mode`, `backdrop-filter`) queda prendida en el
      aviso ni en la colina mientras no hace falta. Las capas del atardecer multiplican recién con
      `ini--atardecer` / `ini--noche` (y la penumbra, mientras la colina espera de noche y amanece,
      con `ini--de-noche`; al terminar el amanecer deja de multiplicar), y la ficha "Sonido" del aviso es casi opaca y sin
      desenfoque. Defecto resuelto (2026-11-10, Opera Neon en Windows): aunque estuvieran en
      opacidad 0, hacían que el navegador dibujara a pedazos lo animado de encima. Se borraban
      letras de la ola del llamado, el cuerpo de Angie, el sol y las fichas, y el aviso se cortaba
      al aparecer. En Chromium no se ve: se revisa en Opera Neon con capturas seguidas (cada
      ~0,4 s), porque el corte dura un cuadro y una captura suelta no lo agarra.
- [ ] La colina entra en la memoria de video de una PC cargada: quieta y en un monitor ultrawide
      (3440×1300), sus tiles suman del orden de 150 MB, todos a escala ≤ 3. Defecto resuelto
      (2026-11-10, Opera Neon en Windows, fijo y no de un cuadro): faltaban el cuerpo de Angie,
      letras del título y del llamado, y quedaban rectángulos pálidos. La cámara que sale del ojo
      agranda la escena cientos de veces, y el navegador dibuja lo que anima (juncos, nubes, Angie,
      el halo del sol) a la escala más grande que alcanzó, y no la baja mientras siga animando:
      quedaban capas a ×40 y la colina pedía 650–750 MB. Al llegar, los loops de la escena se
      redibujan una vez más, ya a escala 1 (ver "El zoom desde el ojo no destella"). Durante el
      viaje se redibujan cada vez que la escala baja √2 (antes a la mitad): con la del ojo todo el viaje, la colina
      entraba en pantalla a ×955, se pasaba el límite y el zoom quedaba a medio dibujar; quietos
      todo el viaje, se redibujaban en cada cuadro y pestañeaba en blanco. Contar cuadros lavados
      del screencast del zoom (0–1 por corrida) contra la versión anterior. Se reproduce sin la PC de Damian: una
      Opera aparte (Playwright, `executablePath` y perfil propio) con
      `--force-gpu-mem-available-mb=128`. Se mide con un trace `disabled-by-default-cc.debug`: el
      `LayerTreeHostImpl:snapshot` trae `gpu_memory_usage` y `contents_scale` de cada tile.
      **El zoom desde el ojo ya no existe (2026-11-23).** Lo reemplazó la caída de la estrella (ver el
      aviso de auriculares, arriba). Los cinco ítems que siguen sobre el zoom quedan como historia y no se
      verifican; lo que vale de ellos para la caída está en «La caída de la estrella no destella», debajo.

- [ ] (2026-11-10) El círculo del aviso se cierra en el MEDIO de la pantalla: la cámara lleva el ojo
      de Angie al medio mientras el aviso se cierra y lo devuelve a su lugar a medida que se aleja,
      parejo en escala (`corridaDeLaCamara`: a la mitad del viaje en escala, a la mitad del camino).
      El aviso se achica alrededor de su propio medio, puesto sobre el ojo. Defecto resuelto
      (Damian, monitor ultrawide): Angie queda a un costado y el aviso se iba achicando hacia allá,
      "se va corriendo para el costado". Con el ojo en el medio la profundidad también baja
      (×936 → ×522 a 3440×1300): las esquinas quedan más cerca.
- [ ] (2026-11-10) El arranque del zoom desde el ojo no se ve a rayas con poca memoria de video.
      Defecto resuelto (Damian, Opera Neon con YouTube abierto): en los primeros cuadros de la cara
      gigante quedaban franjas y rectángulos sin dibujar, por donde asomaban las lomas. Tres causas
      y sus arreglos: (1) lo que la gema tapa se pintaba igual: el cielo y las lomas pedían 250 MB a
      ×500–×900 detrás de la cara; mientras la gema cubre la pantalla (`laGemaTapaLaPantalla`: las
      cuatro esquinas, con margen ×1,15, adentro de sus piezas; la gema es convexa) lo que está
      detrás de Angie va con `visibility: hidden`; (2) lo que no anima se redibujaba en cada cuadro a
      la escala nueva: la escena va con `will-change: transform`, que el navegador dibuja una vez y
      solo achica, y a cada mitad de escala se le saca un cuadro para que vuelva a la escala del
      momento (no la baja sola y la memoria crecía ×4 por mitad); (3) la landing de abajo seguía en
      capas propias bajo la colina (ver "Trabajo de fondo"). Probado y descartado: pausar todos los
      loops del viaje (todo en una capa que se redibuja en cada cuadro: cuadros enteros en blanco);
      `will-change` todo el viaje sin soltarlo (520 MB a los 2 s); soltarlo para siempre a la
      primera mitad (desaparecía la cabeza dos cuadros); una deriva de la cámara durante el cierre
      (más cuadros a medio dibujar). Medido con screencast en Opera aparte a 3440×1300: con
      `--force-gpu-mem-available-mb=256`, picos blancos 30 (antes) → 7, y el tramo ojo → cara
      entero; con la memoria normal, 0 picos y todos los cuadros enteros hasta la colina.
- [ ] (2026-11-11) El zoom desde el ojo no destella: ningún cuadro con la pantalla vacía (solo el
      fondo, sin Angie ni la colina) al alejarse ni al llegar. Defecto resuelto (Damian, "sigue
      habiendo algún parpadeo, particularmente cuando salís del zoom"): a 3440×1300, un cuadro
      vacío en cada mitad de escala (5–7 por corrida con la memoria normal, 8–9 con 256 MB), los
      más visibles con la colina a la vista y al llegar. Causa: los loops se frenaban (velocidad 0)
      en el mismo cuadro en que la escena soltaba su capa; el navegador se entera de que pararon
      recién al mostrar ese cuadro y los vuelve a dibujar sin esperar. Arreglo, por pasos
      (`siguientePaso`): `frenar` (velocidad 0 con `will-change: transform` en cada loop, que
      mantiene su escala), `medir` (se saca esa fijación y la de la escena: se redibujan a la escala
      del cuadro, y el navegador espera a tenerlos listos) y `soltar`. Con la colina a la vista
      (×32; desde el 2026-11-11, todo el viaje) los loops van quietos y sin capa hasta llegar: `commitStyles` fija la
      pose, se les saca el efecto y al llegar se les devuelve, sin salto. Probado y descartado: no
      frenarlos (la colina a medio dibujar más de un segundo con poca memoria), reiniciarlos con
      pause()/play() (no bajan de escala: la colina sin dibujar aun después de llegar; además
      pause()/play() le sacan al CSS el control de `animation-play-state`), frenarlos en otro cuadro
      que la escena, redibujar cada ×1,41, `translateZ(0)` en la escena, y quietos desde el
      principio o desde ×128 (cuadros vacíos mientras se cierra el aviso con poca memoria). Medido
      con screencast por CDP (Edge headless, click real) y un detector de cuadros sueltos (distinto
      del anterior y del siguiente, que se parecen entre sí): 3440×1300 con la memoria normal 0–1
      por corrida (antes 5–7), con `--force-gpu-mem-available-mb=256` 2 (antes 8–9), y 0 a
      1440×900 y 390×844. Al llegar, los 77 loops vuelven a velocidad 1 y la escena queda sin estilos.
- [ ] (2026-11-11) El zoom desde el ojo no destella con poca memoria de video: a 3440×1300 con
      `--force-gpu-mem-available-mb=256`, ningún cuadro con solo el fondo de `.ini` (#e9f3e6, el
      "flash blanco"). Defecto resuelto (Damian, "un pequeño flash blanco durante el zoom"): 2–6 por
      corrida, cada uno justo después de un redibujado de la escena. Causa: la memoria de tiles no
      alcanzaba para redibujar la capa de la escena, y el navegador la muestra igual, sin tiles, con
      su color de fondo. La llenaban (1) las piezas animadas de Angie, ~10 capas que a ×100–×500
      cubren cada una la pantalla, porque los loops se aquietaban recién a ×32; (2) los pulsos de
      pseudo-elementos (el aura de la idea, el halo del sol): `commitStyles` tira con un
      pseudo-elemento, así que seguían animando con capa propia y obligaban a componer aparte todo lo
      de encima (Angie, el título a pantalla entera); (3) la escena dibujada hasta 2× más grande de lo
      que se ve (4× los píxeles) antes de cada redibujado. Arreglo: los loops quietos desde el primer
      cuadro del viaje (todavía bajo el aviso: el cambio de pose no se ve); los pulsos de
      pseudo-elementos apagados con `data-quieto` (`animation-name: none`, en `intro-tusi.css`), que
      al llegar arrancan de cero, su pose base, sin salto; y redibujado cada √2 (2× los píxeles). A
      mitad del viaje las capas grandes son la escena y la raíz, nada más (`LayerTree`). Probado y
      descartado: `translateZ(0)` para conservar la capa de la escena (7–8 destellos); sostener la
      pose del pseudo con una animación terminada (`fill: forwards` también pide capa); cada arreglo
      solo (loops quietos con los pseudo animando: 3; pseudo apagados con loops desde ×32: 4; √2 con
      los loops animando: 7). Medido con screencast por CDP (Edge headless, click real) y el detector
      de cuadros sueltos: con 256 MB, 0 en 8 corridas (antes 2–6); con la memoria normal, 0 a
      3440×1300, 1440×900 y 390×844. Con 128 MB sigue destellando en cada redibujado: la escena sola
      ya no entra.
- [ ] (2026-11-14) El zoom desde el ojo no destella tampoco con 128 MB de memoria de video, y el
      aviso arranca a moverse apenas se toca. A 3440×1300 con `--force-gpu-mem-available-mb=128`:
      ningún cuadro en blanco ni con el fondo de `.ini`, ninguna franja sin dibujar. Reemplaza el
      mecanismo de los tres ítems de arriba (ya no hay `frenar`/`medir`/`soltar` ni se saca y se
      pone `will-change` en la colina). Defecto resuelto (Damian: "arreglalo y asegurate que quede
      perfecto"): 10–14 destellos y hasta 37 cuadros vacíos por corrida. Cinco causas, medidas con
      trazas del compositor:
      (1) La capa era la colina misma, agrandada cientos de veces: el navegador le dibujaba por
      adelantado lo que rodea a la pantalla hasta llenar el tope (109 MB de 128, 190 de 256), y cada
      redibujado la creaba de nuevo cuando la vieja todavía no había devuelto su memoria. Ahora la
      colina se dibuja por ESCALONES (`escalaDeDibujo`, `tocaRedibujar`) y lo que falta lo pone, de
      ∛2 a 1, su contenedor de más afuera que recorta (`capaDeLaCamara`, hoy
      `app-integrada-vista`), que es la capa: mide lo que la pantalla, se dibuja una vez a ∛2 (1,6×
      los píxeles) y el navegador solo la achica. Tiene que ser el de más afuera: con otro recorte
      por encima la capa entera se redibujaba en casi todos los cuadros (620 mosaicos en 1,5 s
      contra 232). Y la capa nunca agranda lo dibujado más allá de la escala a la que nació: ahí el
      navegador sí la redibuja, en cada cuadro.
      (2) El paisaje de la colina seguía dibujándose debajo del aviso: es un SVG y solo se
      ocultaban los hijos HTML. Mientras el aviso espera y se cierra, todo lo que tapa va con
      `visibility: hidden` (en reposo, de 116 MB a 44).
      (3) El aviso al cerrarse eran tres capas a pantalla entera, partidas por las setenta
      estrellas animadas: sus loops quedan quietos y lleva `will-change` (`alivianarElAviso`), y su
      Angie, que sigue con sus muelles, va en capa propia (redibujaba franjas del ancho de la
      pantalla en cada cuadro).
      (4) El aviso y la colina no se dibujan a la vez al arrancar: mientras el aviso se cierra,
      detrás hay solo el negro del ojo, liso. La colina aparece 200 ms antes de que arranque la
      cámara (`LA_COLINA_APARECE_MS`), y cuando la cámara arranca el aviso, ya de menos de 12 px,
      deja de dibujarse. Con los dos y la cámara en marcha, la colina entera se redibujaba cada tres
      cuadros.
      (5) Al llegar, los loops despiertan tres cuadros después de sacar la cámara
      (`CUADROS_DE_ESPERA`).
      Además el reloj del viaje no salta con un tirón (`TIRON_MS`): antes, armar la capa tardaba un
      cuarto de segundo con el aviso quieto y después aparecía ya achicado; ahora el tirón del
      arranque es de 17–50 ms y el de armar la colina (150 ms) cae con el aviso hecho un punto.
      Mientras la cámara está adentro del ojo, el fondo de la página es su negro: si falta memoria
      un cuadro, lo que falta sale negro y no blanco (probado con 64 MB). Probado y descartado: un
      primer escalón más largo agrandando la capa (se redibuja en cada cuadro); escalones de √2 (2×
      los píxeles: cada escalón pedía 126 MB); sacarle la capa al aviso al arrancar la cámara
      (ráfaga de redibujados); ocultar el aviso recién al asomar la cara o al llegar a cero (choca
      con la cámara y con el primer escalón); la colina debajo del aviso desde el primer cuadro
      (con 128 MB el aviso destella mientras se cierra). Medido con `grabar-zoom.mjs` y
      `destellos.py` de la skill `zoom-extremo-web`, en tandas alternadas con la versión anterior
      (la carga de la PC cambia los números): 128 MB, 0 destellos en 6 corridas (antes 10–14); 256 MB
      y memoria normal, 0; 1440×900, 1280×640 y 390×844, 0. Con memoria normal, 329–340 cuadros en
      5,7 s y 4–10 salteados. Al llegar: los 77 loops a velocidad 1, sin estilos en línea en la
      colina, en `app-integrada-vista` ni en `html`, nada oculto ni inerte. La colina quieta sigue
      pidiendo unos 150 MB a 3440 px: con 128 MB le pueden faltar pedazos EN REPOSO, que es otro
      defecto.
- [ ] (2026-11-23) La caída de la estrella no destella: a 3440×1300 con la memoria normal, con
      `--force-gpu-mem-available-mb=256` y con 128, a 1440×900, 1280×640 y 390×844, ningún cuadro
      con franjas del fondo de la página ni con la colina de día. Defectos resueltos al hacerla:
      (1) Con 128 MB, 17 destellos: franjas claras abajo mientras Angie salta y la noche se va, y
      la colina un cuadro de día al cruzar las nubes. Causas: la noche que se desliza tenía capa
      propia encima del espacio (dos capas a pantalla entera más la de lo que va arriba); la Angie
      del aviso volvía a arrancar sus loops al cambiar de momento, después de aquietarlos, y con
      ellos su capa partía el resto en tres (se aquietan otra vez los primeros cuadros,
      `CUADROS_QUE_SE_AQUIETA`); la colina aparecía con sus loops andando y cada uno le daba capa a
      todo lo de encima, la noche que multiplica entre ellos (quedan quietos de noche y en el
      amanecer, `ini--de-noche`); y el amanecer eran transiciones y animaciones del
      compositor (la noche, las estrellas, el sol, la vuelta de Angie), cada una con su capa, en el
      mismo cuadro en que despertaban los loops: 127 MB de 128. Ahora todo va cuadro a cuadro en
      una sola capa: el pico es 62 MB y 0 destellos en dos corridas con 128 MB.
      (2) Al empezar a subir la cámara, una franja gris clara arriba: el borde suave de la noche
      entraba de golpe con el 40 % del alto y dejaba ver el espacio todavía a medio aparecer sobre
      el fondo claro de la página. El borde crece con lo que la noche bajó, y el espacio ya es
      opaco antes de que la noche se mueva.
      (3) Un salto de brillo detrás de las nubes: el planeta todavía iluminado y la colina de noche
      mucho más oscura. El aire del planeta termina en el color de la penumbra de la colina.
      Probado y descartado: el brillo (`filter`) en la vuelta de Angie (una capa más en el choque;
      la luz del choque ya es ese brillo). Tirones, en tandas alternadas con la versión anterior a
      1440×900 (Edge sin pantalla): el peor de 200–400 ms contra 500–617 de la cámara del ojo. Al
      llegar, los 76 loops a velocidad 1, nada oculto ni inerte, sin estilos en línea. Sin
      movimiento no hay caída: la colina de día con su título. Con partida guardada el aviso sigue
      directo a la historia, como antes.
      (4) Con la PC cargada (otra sesión con dos Edge de Playwright, 70 % de CPU), de 6 a 13
      destellos con 128 MB en el primer medio segundo del amanecer, franjas del fondo abajo,
      contra 0 de la cámara del ojo en tandas alternadas. Causa: la noche de la colina multiplica,
      y eso le da capa propia a la colina y otra al aviso que está encima, las dos a pantalla
      entera; el aviso seguía dibujando la luz del choque durante el primer medio segundo del
      amanecer; y el amanecer redibuja la colina en cada cuadro. Tres capas a pantalla entera más el redibujado
      no entraban. Además los loops de la Angie de la colina viven en otro componente y
      `.ini--de-noche *` no los alcanza: 35 capas al aterrizar. Ahora el aviso se va
      (`display: none`) en el cuadro del choque, la luz del choque la dibuja la colina en su capa,
      el cielo empieza tres cuadros después, y los loops de la mascota se aquietan por script de
      noche y despiertan tres cuadros después del amanecer. Medido con 128 MB: 0 destellos en dos
      corridas, sin avisos de memoria; con carga artificial al 100 % de CPU, 0 y 5 contra 0 y 3 de
      la cámara del ojo, y esos 5 son falsos positivos (nubes rápidas con cuadros salteados, sin
      franjas). Una medición suelta no sirve: con la misma versión, 0 destellos con la PC tranquila
      y 10 con la otra sesión corriendo.
      (5) A 3396×1355 (la ventana de Damian) y a 3440×1300 con 128 MB, un destello suelto mientras
      Angie salta: la noche de la colina multiplicaba desde el primer toque, con la colina todavía
      oculta bajo el aviso, y eso solo ya daba tres capas a pantalla entera. La noche se prende
      ahora en el cuadro en que la colina vuelve a dibujarse bajo las nubes (`anochece`): una sola
      capa mientras Angie salta, y 0 destellos en cuatro corridas, dos con la PC cargada.

- [ ] (2026-11-22) El triangulito «tocá para seguir» de cada globo aparece cuando el toque pasa, no
      cuando se terminó de escribir: con voz grabada el toque espera también a la voz, y el
      triangulito invitaba a un toque que sólo completaba y cortaba la voz. Medido con el opacity de
      `::after` cada 40 ms: el primer pensamiento lo muestra a los 3,57 s (antes, 2,19 s).
- [ ] (2026-11-22) Las fichas de sonido y pausa de la colina no reciben toques cuando se apagan al
      salir (`pointer-events: none`) ni el foco (`inert`): un toque en esa esquina silenciaba sin
      que se viera nada, y Tab caía en ellas invisibles.

- [ ] (2026-12-21) El inicio entero en Opera Neon (build de producción, 3440×1300, aparte y sin
      ventana): la colina corre a 120–165 cuadros por segundo y ningún tramo se traba seguido. Quedan
      cuadros largos sueltos, medidos en ocho corridas: 60–195 ms en el primer toque (el navegador abre
      la salida de audio, y sólo deja hacerlo ahí), 60–97 ms al armar el lore mientras Angie piensa,
      100–330 ms en el corte de la colina al lore, con el destello sostenido, y 190–376 ms en el
      parpadeo a negro de «dejó de necesitarlos» (la espera es de Windows al presentar el cuadro, con
      la página ociosa). Probado y descartado: apagar antes de abrir las escenas del lore que no se
      ven (la mitad del dibujo) no bajó el corte en corridas alternadas.

## Overlays que tapan el recorrido (prólogo, modales a pantalla completa)

Del design-review del prólogo (2026-07-26): tres de los defectos más graves no
eran de dibujo sino de que el recorrido seguía vivo por debajo del velo.

- [ ] Mientras un overlay cubre la pantalla, lo de atrás va `inert`. No alcanza
      con taparlo: un chrome invisible (opacidad 0 pero `pointer-events` activos)
      se come los clicks del overlay, y en tablet llegó a tapar el botón para
      entrar.
- [ ] Un handler de teclado colgado del overlay NO se dispara: el foco nunca
      está ahí. Va en `document`, y filtrando por overlay visible. Síntoma: la
      tecla "no hace nada" y encima scrollea lo de atrás.
- [ ] Mostrar y terminar no pueden ocurrir en el mismo turno. Si el overlay
      puede autocancelarse (movimiento reducido, falta de una capacidad),
      destapar después de decidir: si no, queda el velo puesto sobre
      una escena terminada, con los controles muertos y la app bloqueada.
- [ ] Todo estado visual que el motor togglea por clase tiene que existir en el
      CSS. El motor marcaba `claro` y `oculto` sobre el botón de saltar y
      ninguna de las dos estaba escrita: el HUD quedaba en 1,2:1 sobre el fondo
      claro del final.
- [ ] Los colores que cambian con el estado van por CUSTOM PROPERTIES, no por
      reglas que se pisen. Con una regla por estado la cascada decide, y decide
      mal; con variables hay una sola regla por propiedad y el estado solo
      cambia el valor.
- [ ] Nada de `!important` en un control: le gana también a su propio `:hover` y
      lo deja sin ninguna señal al pasarle el mouse.
- [ ] El overlay se queda con las teclas y gestos de desplazamiento (flechas,
      AvPág, Inicio/Fin, rueda, arrastre) y el motor ignora eventos ya
      consumidos (`defaultPrevented`). El `inert` de los hermanos no alcanza al
      scroller que los contiene: probar con una flecha abajo REAL que la
      cinemática siga en pantalla.
- [ ] Con la pestaña oculta el overlay se pausa (audio incluido) y al volver se
      reanuda solo si la pausa no la puso la persona.
- [ ] Si el texto es el contenido de un beat, verificar que no se pise consigo
      mismo. Las etiquetas de operadores salían de a cinco y se leían
      "mergeMapetryrror": ilegible equivale a no haberlo dibujado.

Del prólogo reconstruido en SVG (2026-11-08):

- [ ] Los planos de fondo (cielo, interior, papel) se pintan MÁS ALLÁ del viewBox: con `meet`
      la escena entera cabe y el sobrante muestra escena, no franjas. Revisado a 16:9, 4:3 y
      768×1024 en vertical.
- [ ] El rumbo de un personaje sale de su pose del GUION, nunca de la pintada. Con el balanceo
      y los muelles adentro, una nave quieta en la ronda se inclinaba 30° por respirar; y el
      vaivén de la exploradora daba vuelta su `mira` y la hacía volar marcha atrás.
- [ ] Lo plano de un objeto que escala se desvanece antes de que la escala lo delate: en el
      salto, los anillos punteados de la anomalía a ×5 se leían como rectángulos volando.
- [ ] La trayectoria de un personaje no cruza un hito del fondo: la exploradora pasaba por
      encima del planeta de casa. Se mueve el hito, no se le recorta el camino.
- [ ] Quién habla va en una caja HTML con su nombre y el punto del color de su antena; la voz
      sin cuerpo va arriba, dorada y sin caja; el grito de todos, al centro. Nada de texto
      dentro del SVG.
- [ ] En la caja la frase corta sola, por su ancho: un `\n` a mano más el corte automático dejaba
      renglones de una palabra ("Rápido." solo, "inalcanzable" solo). Solo la voz y el grito, sin
      caja, declaran sus cortes; `malformado()` rechaza un `\n` en la caja.
- [ ] Cada frase de la caja entra en UN renglón: la caja ocupa el ancho de la escena (tenía tope de
      860 px y con dos cajas lado a lado "¡Oigan! Dejen de desear…" se partía) y ninguna línea pasa
      de 75 columnas (`renglonesLargos()`). Una frase más larga se parte en dos líneas con "…".
      Medido a 2000×840 con la caja más larga del guion y con dos cajas a la vez.
- [ ] La caja es casi opaca (96%; 97% sobre el papel del final): al 78% las líneas de la anomalía
      y las moléculas cruzaban la frase. Sin `backdrop-filter`, que la escena no usa.
- [ ] Angie habla con su rosa (#ff8ac9, el de la exploradora: es ella; #c2185b sobre papel). En
      amarillo su nombre se confundía con el del capitán.
- [ ] Un operador nombrado en la charla (`switchMap`) se ve como código: va entre comillas
      invertidas en el guion y el motor lo escribe en un `<code>` estampado con el atributo de
      encapsulación. Sin estampar, el `<code>` salía sin color.
- [ ] Angie nace del choque como el componente real (`app-mascota-viva`), no como un dibujo:
      es la misma que la colina y la misma que recibe en la construcción de Tusi.
- [ ] (2026-12-21) Angie VUELVE de la luz en que se fue de la colina: es su disolución al revés
      (`nacimiento-de-angie.ts`, con las formas de `haces-de-luz.ts` y el dibujo de
      `angie-en-luz.ts`, los mismos de la colina). Las órbitas de cada átomo se desenrollan, cada
      partícula se estira en un hilo de su color y va a su lugar en uno de los tres haces (el átomo
      rosa da dos, el dorado uno), la trenza baja girando cada vez más rápido y se cierra en un punto
      en el choque, con un destello chico. De ahí vuelve la cara primero, con los ojos cerrados,
      después la gema de cristal, brazos y piernas, el rosa y, al final, la lamparita en el pecho,
      cuya luz es la onda que empuja a las naves. Abre los ojos 200 ms antes de «Esas moléculas casi
      nos matan» y mira al capitán, que le preguntó quién es. Defectos resueltos al hacerla: (1) el
      destello blanco que tapaba la escena entera tapaba la cara que volvía: ahora es un punto;
      (2) la trenza, del tamaño de la colina, salía por arriba de la pantalla; (3) las llamas
      llegaban antes que la cara y se leía un anillo de fuego vacío; (4) la onda nacía chica y gruesa
      y se leía como un disco detrás de ella; (5) Nave B cruzaba por detrás de ella justo al abrir
      los ojos: la ronda espera a que despierte y la que va al otro lado pasa por arriba. Mirar
      `?prologo=reclamo-loco` en escritorio, celular y 3396×1355.
- [ ] Toda reacción pasa por `impacto(x, y, fuerza)`: toques, la bola del grito, el choque.
      Tocar una nave la sacude y vuelve a reposo; tocar el cielo deja chispas; tocar nunca
      pausa ni termina.
- [ ] `?prologo=<id de línea>` arranca el prólogo en esa línea, solo en dev. Lo lee el módulo
      de la vista al cargar: la sincronía de la URL lo borra antes de que el prólogo arranque.
- [ ] El prólogo carga diferido, recién al bajar de la colina: en el bundle inicial pasaba el
      presupuesto por 21 kB. Si el pedazo no llega, se sigue como si se hubiera saltado: nunca
      queda la noche sin construcción.

- [ ] (2026-11-13) Lo que tapa la escena entera sin verse lleva `pointer-events: none`. Defecto
      resuelto: el destello (`r` 1300, opacidad 0) se quedaba con todos los toques, así que tocar
      una nave caía siempre en el cielo y las naves no se quejaban nunca. Probado con un click real
      sobre el casco: `elementFromPoint` devuelve la nave y sale su queja. Con spec.

Del minijuego de operadores (2026-11-08):

- [ ] Cada orden del capitán ("¡Dupliquen la velocidad!", "Nave A, mídela en tu panel.", "¡Filtra
      el agua!…") detiene el reloj del guion al final de su línea (`ESPERA_HUECOS`, de `abre` de cada
      hueco) y abre la hoja de esa nave: el código con su hueco y el desafío manipulable de siempre,
      con su perilla, su lectura y su barrido (`malformed`, `solutionFor`). La orden queda en la caja
      mientras se juega. Las naves siguen vivas mientras tanto: el reloj se detiene, los resortes no.
      (2026-12-18) Antes las tres hojas iban seguidas bajo "¡Activen todos los operadores de RxJS,
      rápido!", que gritaba apuro sobre un ejercicio de a uno, y ningún operador tenía un porqué en
      la historia; ahora la ráfaga de esa orden va primero, no alcanza, y entre hoja y hoja la
      tripulación dice lo que nota.
- [ ] (2026-12-21) Se juega ADENTRO de la nave que lo pide, sin hoja, sin marco y sin tarjetas: la
      cámara entra desde donde la nave vuela en la historia (`getScreenCTM` de su dibujo), se corre la
      puerta del casco y vuelve al mismo lugar. Defecto resuelto: la hoja de papel decía la meta
      cuatro veces (título, franja, meta y orden) y había que leerla para imaginarse el motor; y el
      primer rediseño, un panel oscuro con bisel, cajas punteadas y tarjetas con íconos, Damian lo
      devolvió con "parece demasiado IA, bordes gruesos y cosas raras". Antes de dibujar un panel:
      ¿qué objeto de la escena puede ser esto?
- [ ] Al arreglar un hueco, la nave DISPARA su operador: un proyectil SVG con el nombre en el
      color de su nave (`VOZ_DE_NAVE`, el de su nombre en la caja; con la luz de la antena, Nave A
      salía rosa) y borde oscuro, como los de la ráfaga. Con `palabra()` el texto salía
      oscuro sobre el espacio y no se leía. El disparo no suena: acertar es en silencio. Mientras
      dispara, el velo y la nave abierta se apartan (`prologo--disparo`, `na-sale`): tapado, ese
      aviso del acierto pasaba detrás.
- [ ] La meta es un objeto: el reloj del motor, con la zona donde tiene que llegar la aguja en verde.
      Al lado del caño no hay carteles: lo que pasó se ve en lo que viaja, en la aguja y en la llama.
- [ ] Los huecos se arreglan con `map`, `tap` y `filter`, uno por nave: los tres más simples, con
      un encargo que se dice en una frase (duplicar la velocidad, verla en el panel, sacar el agua).
      Con `scan` y `throttleTime` el primerizo no tenía de dónde sacar qué hacían.
- [ ] Cada operador es UN objeto con su propia silueta, que dice qué hace sin leer: `map` esconde el
      valor mientras lo cambia, `tap` lo deja ver entero, `filter` lo frena y lo junta en el frasco.
      Está en el caño o en el estante, y vuela de uno al otro: su lugar vacío es el único "en uso".
      Al lado va qué hace, en dos renglones: el prólogo es antes de aprender nada, y elegir entre
      tres nombres era adivinar.
- [ ] Lo que sale de cada operador se calcula (`loQueSale`) y se compara con RxJS de verdad en
      `operadores-del-prologo.spec.ts`: el dibujo no puede decir algo que RxJS no haga. `undefined`
      no viaja: no hay nada que mandar.
- [ ] (2026-12-18) Cada nave abre ya corrida una vez con el operador equivocado: se ve la falla real
      antes de tocar nada. La ayuda de la otra nave sale solo con corridas de quien juega, en la caja
      de diálogo y en el lugar de la orden: dos cajas a la vez quedaban una sobre otra.
- [ ] Con movimiento reducido la nave aparece abierta, sin cámara ni viaje (ADR 0013), y la aguja
      en verde se ve igual un segundo antes de salir. El acierto no dispara: el nombre aparece y se
      apaga al lado de la nave.
- [ ] Tres encuadres (`plano.ts`): escritorio, teléfono acostado (la cámara más cerca, o las letras
      quedaban de 8 px) y de pie (la cola de la nave, con el código en dos renglones y los nombres
      bajo el estante). Medido jugando con puntero real a 3396×1355, 1440×810, 1280×640, 820×1180,
      390×844, 844×390 y 667×375: sin solapes entre el estante y la caja de diálogo.
- [ ] Con la cámara adentro, la escena de la historia no se pinta (`na-tapa`): en una pantalla
      ultrawide es lo más caro que hay, y detrás de la nave no la ve nadie.
- [ ] Para clickear una pieza en una prueba, puntero en coordenadas: la nave respira, y un `click()`
      que espera que el elemento esté quieto no llega nunca.
- [ ] La Nave B pide `c === 'combustible'`: dice qué pasa, no qué se descarta. Con `nafta` y
      `c !== 'agua'` había que leer una negación para entender el filtro.
- [ ] En el prólogo Angie todavía no puede intervenir: el desafío va con `[ayuda]="false"` y no
      muestra su pista. La ayuda la da OTRA nave, solo con la corrida ya rota, y dice qué hizo el
      operador elegido, nunca cuál es el bueno (lo verifica `operadores-del-prologo.spec.ts`).
- [ ] La nave abierta es su propio componente diferido (`hoja-del-hueco/`): dibujo y CSS fuera del
      bundle inicial, que con ellos adentro pasaba el presupuesto de 740 kB. Va sin encapsular, porque
      la escena se dibuja nodo por nodo, y todas sus clases e `id` empiezan con `na-`.
- [ ] Los datos del minijuego viajan con el prólogo diferido (el motor se los pasa a la vista),
      no en el bundle inicial: importados desde la vista lo pasaban de 740 kB.
- [ ] Al medir o clickear, los selectores van dentro de `.prologo__operadores`: los sub-niveles
      ocultos del recorrido también tienen `.ms__knob`, y el click caía en uno invisible.

**El comienzo en el celular** (2026-11-10, ADR 0012):

- [ ] El prólogo se juega a cualquier ancho y con movimiento reducido (ADR 0013). Abajo de 700 px
      se salteaba, y con él el minijuego, el manual y el árbol: en el iPhone la Introducción no
      estaba.
- [ ] Los rótulos dibujados en el SVG tienen piso en pantalla (`letraConPiso`): 12 px el del
      disparo, 15 el del acierto. Con `meet`, a 390 px la escena queda a 0.24 y 19 unidades eran
      4.6 px. Agrandado, el nombre se apaga antes (`opacidadDelRotulo`) y nunca hay dos a la vez:
      con el tamaño de escritorio se pisaban. En escritorio el piso no alcanza: medido 19/4 a
      1440×900 y 1024×700.
- [ ] A 390 px la caja de diálogo parte la frase en dos renglones, abajo y sin tapar la escena: "un
      renglón" vale desde el ancho de escritorio.
- [ ] El libro de leyes, a 760 px de ancho o menos, o 500 de alto o menos, scrollea: la página no
      entra. Arranca debajo del HUD (`top: 4.25rem`, sin padding): con padding arriba, la ley pasaba
      por detrás de los botones. Sin el vidrio `::after`: en un scroller se iba con el contenido y
      dejaba una franja negra a mitad de página. "más abajo ↓" va sticky en el borde de abajo, sobre
      el renglón ya cortado, y se apaga al final (scroll-driven; sin soporte, no aparece). Medido
      con input real en WebKit y Edge a 390×664 (el alto real de Safari en el iPhone, no 844) y
      750×342: el minijuego, las cinco páginas y el árbol hasta "Seguir la historia", sin desborde
      horizontal. A 1440×900 y 1024×700 el libro no cambia.
- [ ] En vertical la cámara toma la altura entera de la escena y solo el ancho que piden las naves
      que están en el cuadro y la anomalía con 200 unidades a cada lado (`encuadreVertical`, entre
      900 y 1600 de ancho): con la escena entera, a 390×664 todo pasaba en una franja de 220 px. Se
      desliza (no corta) y la nave que se va no la arrastra: siguiéndola, se abría de golpe antes
      del final. Con solo el punto del centro, la anomalía quedaba pegada al borde y las bolas
      salían por la mitad. Apaisada no cambia: `0 0 1600 900` medido a 1440×900 y 750×342. Revisado
      a 390×664 en 13 líneas, del regreso a casa a la figura final, con el título entero.
- [ ] Con movimiento reducido el comienzo se juega quieto (ADR 0013): el reloj salta de parada en
      parada (`saltoQuieto`) y los muelles no avanzan. Medido con input real a 1440×900 y 390×664
      desde la colina: el minijuego, las cinco páginas y el árbol, y después la cinemática quieta
      del capítulo 1.

- [ ] (2026-11-13) Todo lo que scrollea por dentro del prólogo está en la lista de `alDesplazar`:
      el manual y la hoja del minijuego. Defecto resuelto: la hoja no estaba, y el prólogo le
      cancelaba la rueda y el dedo. A 390×664 no entra (692 de alto en 453), el botón de probar
      quedaba fuera de la vista y solo se podía saltar. Probado con rueda real: baja de 0 a 239.
      Con spec. Además cada hueco nuevo abre arriba: bajada en uno, el siguiente abría sin título.

**El manual de a bordo** (0/1 a 0/5, pantallas enteras en el prólogo):

- [ ] Las pantallas se ven como en la molécula: la hoja lleva `card--dissolve` y las reglas
      globales de `src/styles.css` van con `:is(.card, .prologo__manual).card--dissolve`. Sin eso,
      unos 45 selectores no llegaban: botones claros en vez de la pastilla oscura, y "handler
      completo" a 2.76:1. NO sumar `.card`: trae opacidad 0, escala y alto de la molécula.
- [ ] Un solo borde izquierdo: el corrimiento de 1.5rem es para la espina de la molécula, y en la
      hoja se anula.
- [ ] La hoja scrollea por dentro y se mueve con todo: rueda y dedo nativos (el prólogo corta su
      propagación ahí adentro, porque la rueda del recorrido está en un ancestro y en el borde movía
      la molécula), y ↑/↓, AvPág, Inicio, Fin y espacio a mano. Antes, solo arrastrando la barra.
- [ ] Sin barra de sistema. En el viaje, "más abajo" en el pie, que se apaga al final (sus keyframes
      son propios: Angular renombra los de cada hoja de estilo). El libro de leyes no lo tiene: entra
      entero.
- [ ] Adentro del manual el espacio desplaza, no pausa: pausaba la historia, y al cerrar el manual
      quedaba congelada hasta tocar Continuar.
- [ ] ←/→ pasan de página (en `document`: un botón de la pantalla que se rehace deja el foco en el
      `body`). Escape NO cierra: el libro es parte de la historia, no un cartel encima, y se sigue
      hasta la última página. Al dejarlo, el foco vuelve a Pausa, no al `body`.
- [ ] Angie no da pistas en el prólogo: el manual provee `AYUDA_DE_ANGIE` en `false`, porque los
      desafíos vienen adentro de cada pantalla y no se les puede pasar `[ayuda]`.
- [ ] En la primera página no hay "← Anterior": apagado igual se leía como un camino que todavía
      no se había abierto. Suelto desde la bitácora sí hay uno, "← Bitácora": vuelve a ella, y la
      última página dice "Volver a la bitácora".
- [ ] Medido a 1440×900, 1280×640 y 1024×700 con input real: sin choques con el HUD, sin desborde
      horizontal, pie siempre visible, nada sin estampar, la caja de diálogo escondida, y al cerrar
      sigue "Debería ser imposible…".
- [ ] Se abre suelto desde la bitácora ("Manual de a bordo", siempre a la vista): la misma hoja en
      un `ng-template`, afuera del escenario y en el z 70 de la bitácora. En la historia sigue
      adentro del prólogo, porque la pantalla completa es la del prólogo. El escenario queda
      `inert`, y al volver se prende antes de devolverle el foco a "Bitácora", que se reabre.
- [ ] Las teclas de leer las atiende la vista (`pasoEnElManual`, función pura), no el motor del
      prólogo: suelto, el motor no está, y sin `preventDefault` ↓ movía la molécula de atrás.
- [x] (2026-12-21) Un hilo que une dos columnas (el selector y su nodo, en la ley 2) no cruza texto
      ni a los vecinos de su destino: sale hacia el costado hasta pasar el borde del bloque de código,
      corre por debajo del árbol y sube al nodo. Con un selector corto, salía en diagonal por encima
      del renglón de abajo. Lo que viaja por el hilo va por encima de él (el SVG que dibuja va
      `position: relative`, después del hilo): si no, su propia línea lo tachaba. Se mide sobre el
      layout (`offsetLeft`), no con `getBoundingClientRect`: las columnas entran creciendo, y medido
      a mitad de la entrada el hilo quedaba corrido. Mirarlo a 1663×875, 3396×1355 y 390×844.
- [x] (2026-12-21) La tripulación habla sobre el libro (`manual__charla`) sin mover nada: la caja va en
      un contenedor sticky de alto cero al pie de la hoja, sobre las estrellas de abajo, y no alarga la
      página (scroll 0 medido a 1280×720, 1663×875 y 3396×1355). Habla recién con la pantalla ya
      crecida: dicha junto con "Leer", la primera línea quedaba sobre el borde de la portada. En el
      celular tapa la página mientras habla (por eso se va a los 2,6 s de la última línea) y va por
      encima de "más abajo", que la tapaba. El retrato va sobre el violeta de la pantalla, no sobre el
      marrón del papel del viaje.
- [ ] La hoja es una columna flex con el cuerpo estirado: en una página corta el pie flotaba a
      mitad de la hoja, con media hoja vacía debajo.
- [ ] Cada página lee igual (`app-pagina-del-manual`, en `signals/level-0-introduction/manual/`):
      la ley suelta sobre el cielo, la nave en su carril y su pantalla con el código y lo que
      dibuja (ADR 0018; antes, la consola iba abajo). Antes el código
      quedaba chico arriba a la izquierda con un hueco al lado, "Leer el HTML" flotaba sin contexto,
      el desafío quedaba abajo de una raya y la mitad de abajo de la hoja, vacía.
- [ ] La página del manual es UNA pieza, siempre (las seis leyes, la 6 en Signal Space): ya no hay
      forma de tres tarjetas ni input `integrada`, y con ella se fueron `[demo]`, `[desafio]`,
      `.pm-mesa` y el marco de papel de la escena. Anti-patrón: volver a traer una demo o un
      desafío de perilla al lado de la escena. La escena de la nave es
      el escenario y su pantalla muestra los números, una sola vez, al lado del código, sobre el
      mismo vidrio (`#1c1434`, texto `#f2ecff`). Antes, la demo
      en papel repetía los números del panel y el desafío usaba otro código (`badge`, `total`): tres
      tarjetas sueltas. El desafío es el paso 2 de la misma consola, sobre el mismo código: el hueco
      del handler se toca ahí, y completarlo no arregla el panel hasta la próxima corrida.
- [ ] Los dos pasos del globo de la nave dicen dónde se está: el que toca, en dorado; el hecho, en verde
      y tachado (la raya entra como tinta; la consigna viene proyectada de cada página, por eso
      `::ng-deep` acotado al host).
      Cuando "Mostrame" se va, el globo se achica (48 px a 1440×900) y está bien así: va anclado
      abajo, así que la cola y la nave no se mueven, y reservarle el alto dejaba un hueco vacío bajo
      los dos pasos tachados (decidido el 2026-11-13). Lo de guardar el alto valía cuando los pasos
      iban en una fila; en el globo va `min-height: 0`.
- [ ] Las seis leyes van sin franja abajo (`enPantalla` + `portada`, ADR 0016 y 0018): la consola
      está ADENTRO de la pantalla de la nave (en la 1, tres columnas: código, árbol, lo que se dibuja;
      en las otras, el código con "correr" y lo que la lámina dibuja en `render`), y la nave va en su
      carril a la izquierda, en su propio SVG (`--pm-nave-*`). Con el árbol abajo, junto al código,
      quedaba lejos de lo que dibuja. Cada cosa tiene su lugar: la ley suelta sobre el cielo, arriba
      (ver el ítem que sigue), los pasos y "Mostrame" en un globo de la
      nave que salta al cambiar de paso, "Bitácora" como pestaña sobre el borde de abajo de la
      pantalla y "Siguiente" en el carril de la nave (ver abajo). Cada una abre con una portada
      (su dibujo, la ley grande y "Leer"; en la 1, el árbol armado que crece desde la raíz); "Leer"
      achica la portada, agranda la pantalla hasta la demo y la nave salta.
- [ ] (2026-11-11) La ley 1 en la pantalla de la nave se ve como la 3, no como un modal. Defecto
      resuelto (Damian): un recuadro con borde y fondo propio encerraba la ley, el código, el árbol y
      el render, y se leía como una ventana aparte. Anti-patrones que se sacaron, y que no vuelven:
      la ley como barra de título adentro de la pantalla (con su raya debajo); una pantalla sin haz
      que la una con la nave; cajas dentro de la caja (código y árbol con borde y fondo propios
      sobre el vidrio); una sombra larga que la levanta del cielo; un marco distinto al que proyectaba
      la nave en las otras leyes. Ahora la ley, lo que dice la nave y las marcas van sobre el cielo
      en su propia fila (`.pm` en grilla, la ventanilla en `subgrid` por detrás, así el cielo llega
      hasta arriba); la pantalla lleva el marco que dibujaba `pintarPantalla`, como sombra (como borde
      ocupaba 14 px y a 1440 las tres columnas ya no entraban); y la escena traza el haz de la
      nariz al borde de la pantalla (`trazoDelHaz`, función pura) cada vez que cambia una de las
      dos, también en la portada. Sin haz si la pantalla no queda adelante de la nariz (en el
      celular va abajo), y se apaga cuando la nave sale volando. Baja (800 de alto o menos), la nave
      va más abajo (`--pm-nave-arriba` 50%): al 44%, a 1280×640 el globo tapaba "Manual de a bordo".
      En la portada la ventanilla también ocupa las dos filas: si no, abajo quedaba una franja sin
      cielo. Medido con input real (tags, cierre, "Siguiente página" hasta la ley 2) a 3440×1300,
      1440×900, 1366×768, 1280×640 y 390×844: sin desborde horizontal, globo, "Siguiente" y nave sin
      tocar la ley ni la pantalla, y sin scroll salvo en el celular (la excepción de siempre).
- [ ] (2026-11-11, ADR 0018) Las leyes 2 a 6 van como la 1: la ley sobre el cielo, la nave en su
      carril con el globo y "Siguiente", y la pantalla unida por el haz, con el código y "correr" a la
      izquierda y lo que dibuja la lámina a la derecha (`render`). Pedido de Damian: "aplicalo a todas
      las leyes", con portada. Anti-patrones que se sacaron de las cinco, y que no vuelven: la consola
      como franja de abajo, separada de la pantalla que la dibuja; la pantalla pintada adentro de la
      lámina, que el recorte del cielo cortaba según la ventanilla; el código en una caja con borde
      sobre otra caja. Cada una abre con una portada que dibuja su pantalla (instrumentos, pipeline,
      panel con el lugar viejo, cerca con la anomalía afuera, caja con sus hilos). Defectos resueltos
      en la pasada: (1) la portada medía 52rem y con un título de dos renglones a 1440 la pantalla
      llegaba al borde y le cortaba el planeta: ahora mide dos renglones del título, con piso de 24rem
      (sin piso, a 390 las marcas se partían); (2) a 1280×640 la portada de dos renglones se pasaba 10
      px de alto: el dibujo también se achica por el alto (`40vh`); (3) a 390 el hueco de la 5 y la 6
      se partía con lugar de sobra (`setTimeout(() =>` y la llave sola abajo, `let total =` y `0;`):
      los márgenes negativos del botón le restan a su ancho propio. El renglón del hueco mide su texto
      (`min-width: max-content`); `nowrap` no alcanza, Edge igual corta en el `<wbr>`; (4) a 390 las
      marcas partidas en la portada quedaban torcidas, alineadas a la izquierda bajo la ley centrada
      (también en la ley 1): van centradas; (5) los rótulos del panel de la portada de la 4 sumaban
      palabras al gate de prosa: van como datos (`filasDePortada`), como el árbol de la 5. Medido con
      input real (portada, "Leer", correr, arreglar y correr hasta la página cumplida; la 6 desde la
      bitácora) a 3440×1300, 1440×900, 1280×640 y 390×844: las cinco cumplen, sin desborde
      horizontal, el haz de la nariz a la pantalla salvo en el celular, globo y "Siguiente" sin tocar la
      ley ni la pantalla, y sin scroll salvo en el celular.
- [ ] (2026-11-11) La pantalla de la nave no cambia de ancho al arreglar ni al correr: el código
      lleva un molde invisible y sin alto con la versión más larga de lo que cambia (`masLargo`,
      función pura en `libs/cortes-de-codigo`): la propiedad de la 3, los dos renglones que faltan
      en la 4, la API de la 5, la declaración y la escritura de la 6, y el selector con `// null` de
      la 2. Defecto resuelto: a 1440 la pantalla pasaba de 623 a 810 px en la 3 y de 701 a 878 en la
      4 al arreglar, se recentraba y el haz saltaba con ella. Medido con input real en la demo,
      después de correr y resuelta, a 3440×1300, 1440×900 y 1280×640: el mismo rectángulo en los
      tres estados en las cinco leyes. A 390 solo cambia el alto (la 4 suma dos renglones).
- [ ] (2026-12-21) La pantalla de la nave es un holograma, no un recuadro: sin marco, la proyección
      (`.pm-pantalla`) ocupa todo el lado libre del cielo y cada ley mide su letra contra ella
      (`cqi`/`cqh`, con lo que mide su demo en `em`), y lo que se muestra (`.pm-holo`, el
      `data-pantalla` al que apunta el haz) flota en el medio. Defecto resuelto (Damian): el recuadro
      medía lo que su contenido y la letra se medía contra la ventana (`min(1.1vw, 2.3vh)`): a
      2000×1040 la demo quedaba en un rectángulo chico en el medio y sobraban dos tercios del cielo
      (código de la ley 6 en 22 px; ahora en 33). Anti-patrones que no vuelven: el marco violeta
      con su contorno de tinta; la letra medida contra la ventana en vez de contra el lugar que le
      queda; un resplandor que corta en línea recta (un degradé anclado en un borde dibujaba una
      raya vertical en el cielo); el haz que termina de golpe contra un borde invisible (ahora se
      desvanece al llegar, con un degradé que sigue la nariz y el borde); una elipse oscura que deja
      las esquinas del contenido sin cubrir (las estelas de la ley 3 tachaban "composite"). Excepción
      escrita al "sin backdrop": detrás del contenido va una penumbra al 55 %, pareja bajo todo lo que
      se lee y difuminada solo hacia afuera (`clamp(7rem, 9vw, 16rem)`); no oscurece la escena,
      reemplaza al vidrio opaco y hace legible el código sobre las estrellas. Al 70 %, o con 7rem fijos
      a 3396 de ancho, se volvía a leer como un rectángulo. Ese difuminado sale de la caja: la
      ventanilla lo recorta (`overflow: clip`), si no a 1280×640 la hoja scrolleaba 11 a 14 px. En el
      celular (hasta 760) la letra no cambia: la proyección va debajo de la nave y la demo se parte.
      Medido con "Leer" real en las seis leyes a 3396×1355, 2000×1040, 1920×1055, 1663×875, 1440×900
      y 1280×640: sin scroll, el holograma adentro de la proyección, sin tocar la ley ni el globo, y
      sin errores; y la 6 resuelta de punta a punta a 3396×1355 (2/7, "Seguir").
- [ ] (2026-12-21) Lo que acompaña a la demo crece con ella: el globo de la nave mide su letra contra
      el carril (`min(4.8cqw, 4.8cqh)`, de 1rem a 1.7rem) y "Anterior" contra la proyección; adentro
      de los dos todo va en `em` (pasos, números, "Mostrame", la cola), así crecen enteros. Defecto
      resuelto (Damian): en `rem`, a 3396×1355 el globo quedaba en 16 px y "Anterior" también, al lado
      de una demo en 48 a 54. Ahora el globo va en 26 px; por el alto del carril, en una pantalla
      baja se queda en 16 y no sube hasta la ley. Medido en las seis leyes en los seis tamaños del
      ítem de arriba: el globo no toca la ley ni el holograma, no sale por arriba y no hay scroll.
- [ ] (2026-11-11) Revisión de Damian sobre la ley 1 y la 3, defectos resueltos: (1) el globo de la
      nave quedaba a la izquierda y lejos de ella, medido contra la ventanilla: ahora el carril tiene
      la caja de la nave y es su contenedor (`container-type: size`), y el globo va centrado sobre
      ella con la cola a ~10 px de la antena (`min(22.5cqw, 41.4cqh)`: la nave se dibuja centrada y
      limitada por el ancho), centrado con márgenes y no con `translate`, que es el de la salida;
      (2) los renglones marcados del código se pegaban en un bloque, con la raya del costado como una
      comilla al principio y un vacío al final: la marca abraza solo el código (`fit-content`) y un
      borde transparente separa una de la otra sin cambiar el alto; (3) lo cumplido no se tachaba;
      (4) "Mové el `</article>`" no se podía mover: ahora se arrastra (con captura del puntero y
      `touch-action: none`), con la raya dorada donde caería, y también se toca o se mueve con las
      flechas. Tiene tres lugares (`HijosAdentro`): pegado, después del título (solo el párrafo cae)
      y arreglado; el panel de la pantalla abraza a los hijos que le quedan; (5) la barra fina arriba
      de la pantalla (el brillo del vidrio) se leía como una barra de progreso: se sacó; (6) en la
      3, la pantalla seguía mostrando la corrida anterior (`transform`, "barato") con otra propiedad en
      el código: al cambiarla vuelve a quieta, con la propiedad nueva y "¿?" hasta correrla
      (`enElCodigo`); el costo va en una etiqueta, porque suelto al lado de style se leía como de
      style; y la propiedad achica la letra si no entra (`textContent` pisaba "DOM"; medido: 17 px de
      aire). Probado con input real a 1600×900 y 1280×760: arrastre a los tres lugares, los dos pasos
      tachados, globo pegado a la nave, la 3 con las cuatro propiedades.
- [ ] (2026-11-12) En la ley 1, mover `</article>` se compara en dos árboles: el de antes arriba y
      el de después abajo, con los nodos que cambian de padre (y sus ramas, la que pierden y la que
      ganan) en el acento ámbar, en los dos. Pedido de Damian: "el mover articulo esta medio raro…
      que haya un antes y despues". Hasta la primera mudanza hay un solo árbol, centrado en la
      columna; al mover el cierre se parte desde el medio. Arrastrando, el de abajo muestra adónde
      caería antes de soltarlo (`arbolesAComparar`, `moverCierre`, `cambianDePadre`: funciones
      puras). Lado a lado no entraban con el código y el render a 1440: van apilados, bajos (piso
      de 42) y la columna mide siempre lo mismo, así la pantalla no cambia de tamaño al partirse
      (medido: el mismo rectángulo antes y después a 1440×900 y 1280×640). El halo de lo que cambia
      va POR FUERA del nodo: adentro tapaba el color de `h3` y el borde rojo de lo que quedó fuera
      de su panel. Defectos resueltos en la pasada: (1) con el teclado, la segunda flecha no movía
      nada: el botón del cierre se vuelve a crear en otro renglón y perdía el foco; ahora se lo
      devuelve (`afterNextRender`); (2) arrastrando, la mano seguía señalando el lugar vacío de
      donde salió el cierre: se aparta sin sacar "Mostrame" (sacarlo hacía saltar el globo);
      (3) los rótulos en `em` quedaban en 8 px a 390: piso de 11 px. Arrastrar no selecciona texto
      (`user-select: none` mientras dura). Medido con input real (mouse, dedo y flechas por CDP, y
      "Mostrame") a 3440×1300, 1440×900, 1366×768, 1280×640 y 390×844: sin desborde horizontal,
      sin nodos encimados, selección vacía durante el arrastre, letra de los nodos de 11,2 px o
      más, y sin scroll salvo en el celular, donde los árboles quedan debajo del código.
- [ ] (2026-11-12) En la ley 1, que `</article>` se arrastra se dice: debajo de "Mové el
      `</article>`", en el globo de la nave, una pista chica en cursiva y tinta suave (#6f6280 sobre
      el crema, 5:1; 13 px a 1440 y en el celular) que se pliega cuando se lo arrastra o se lo mueve
      con las flechas. Pedido de Damian: tocarlo lo llevaba solo a su lugar, y que se arrastraba
      manteniendo el click no se adivinaba. Con puntero dice el click y las flechas; con el dedo
      (`pointer: coarse`), "mantené apretado". Va en renglones fijos: el globo tiene el ancho de la
      nave y cortaba en "o / usá". No tapa el código ni los árboles. Medido con input real a 1440×900
      (mouse) y 390×844 (dedo): a la vista en el paso 2, alto 0 después de arrastrar.
- [ ] Un absoluto dentro de una grilla NO lleva `grid-row`/`grid-column`: su caja pasa a ser esa
      celda. El globo de la nave tenía `grid-row: 2` (su lugar en el celular) y con la nave al
      costado caía debajo de ella, con la cola apuntando al vacío.
- [ ] Las tres columnas entran lado a lado a 1366×768 y la pantalla es del ancho de lo que muestra
      (`fit-content`): a 1366 la letra de `min(1.3vw, 2.6vh)` mandaba el render abajo del árbol por
      unos píxeles, y a 3440 la pantalla estirada dejaba medio vidrio vacío. Medido con
      `getBoundingClientRect` a 375, 1366, 1920 y 3440: sin scroll horizontal y nada encimado.
- [ ] "Siguiente" en la pantalla de la nave es de la nave: vidrio verde translúcido debajo de ella,
      centrado en el carril y con tope de ancho (a 3440 era una barra finita de 500 px), con brillo
      que lo cruza, halo que late y flechas que corren hacia adelante. Tocarlo hace despegar a la
      nave (se echa atrás, llama a fondo, sale por la derecha POR DELANTE de la pantalla) y recién
      ahí pasa la hoja; la página siguiente la trae desde la izquierda (`VueloDeLaNave`). El globo se
      va con ella: quedaba hablando solo en el carril vacío. Sin loops con `prefers-reduced-motion`.
- [ ] Si la nave sube de capa (`.esc-nave` en `z-index: 2` para volar sobre la pantalla), todo lo
      que se toca en el carril sube también: su caja de SVG tapaba "Mostrame" del globo y el clic no
      llegaba. Medido con input real por CDP, no con `.click()`.
- [ ] La llama a fondo se estira desde la boca del motor (`translate(-68 0) scale(…)` a mano): con
      `transformOrigin` de GSAP el origen sale de la caja de la llama, que chisporrotea, y a 3.4× la
      llama quedaba despegada de la nave.
- [ ] La mano se vuelve a medir cuando termina de entrar la demo: se medía con la pantalla todavía
      creciendo desde la portada, el marco no cambiaba de tamaño, el observador no avisaba y
      señalaba un hueco al lado de `<main>`.
- [ ] El escenario llena la ventanilla con `xMidYMid slice` sobre un cielo más grande que la lámina
      (`CIELO_DEL_ESCENARIO`, centrado en la nave, su pantalla y el lápiz), y la ventanilla nunca es
      más apaisada que 3.5:1 (`28.5cqi` de alto mínimo): a 1280×640 quedaba en 4.6:1 y el recorte le
      cortaba el borde de arriba a la pantalla. A 1100 px de ancho o más y 800 o menos de alto, la
      consola va al costado: apiladas no entraban, y `increment()` quedaba debajo del pie. Ahí la
      escena se lleva la parte más ancha: más angosta que 1.3:1, el recorte le cortaba el fuego.
- [ ] (2026-11-11, ADR 0018) La lámina ya no dibuja la pantalla: lo de la pantalla va en el
      `render` de la página, que lo encuadra entero a cualquier ancho. Con eso se fueron
      `cieloAngosto` y el cielo pintado de 520: el recorte del cielo solo puede cortar cielo.
      Anti-patrón: volver a dibujar algo que hay que leer (un número, un nodo, la cerca) en el SVG
      del cielo, donde `slice` lo recorta según la ventanilla.
- [ ] El subrayado del hueco no toma la sangría: va como espacio del botón, no del texto.
- [ ] La ley 5 en el escenario: la cerca de Zone.js rodea la app de la pantalla (el árbol y su
      lectura, en `render`), no a la nave; la llamada entra a la cerca por arriba. La anomalía va
      AFUERA de la cerca, a la izquierda, y el punto que pasa por afuera viaja por debajo de la cerca
      hasta ella y sube. El árbol se achica para dejarle a la pantalla un
      renglón de lectura, `total` y `N/7` revisados: el valor solo se ve ahí, en rojo con "!"
      cuando quedó viejo, y cambia cuando el barrido enciende el árbol, no antes (sin movimiento,
      al toque). Antes la demo en papel tenía su propio árbol y su propio total, y el desafío
      parcheaba con otro código. A 600 px "correr" va al lado del código (debajo, solo bajo
      480 px): debajo, la consola pasaba 10 px el pie, "correr" quedaba tapado por "Anterior" y al
      bajar el HUD pisaba "LEY 5". La caja de la nave incluye la antena: el choque con la anomalía
      se mide contra cada forma de la nave, no contra esa caja.
- [ ] La ley 2 en el escenario: la pantalla de la nave es el DOM, una sola vez, con tres
      instrumentos rotulados con el selector que los busca (`h1`, `#count`, `#status`). La consola
      tiene las tres líneas, y el hueco es el selector de la del título (`'#titulo'`, `h1`,
      `.titulo`). Cada línea sale de la nariz como una ficha con su selector y va al instrumento de
      ese rótulo; la que no encuentra nodo busca por la pantalla, se vuelve `null` y cae debajo, a la
      derecha, donde queda hasta la próxima corrida, y su renglón dice `// null`. En el medio, a
      390 px la ficha caída pisaba la leyenda. Antes el desafío usaba otro código
      (`<h2 class='titulo'>`) y no se entendía, la caja de nodos en papel se achicaba después de los
      clicks y la nave era una lámina al costado. La mano señala el selector, no la punta del
      renglón, y el paso 2 nombra el selector que dio `null`: con "Cambiá el querySelector." el paso
      no entraba en la fila de "Mostrame" a 600 px, y la consola bajaba un renglón más. A 600×800 la
      hoja baja 48 px (la ley 4, 121), con "correr" a la vista desde el arranque.
- [ ] La ley 3 en el escenario: la pantalla de la nave ES el pipeline, en vertical (DOM, style,
      layout, paint, composite) con las capas caras marcadas. Antes la demo en papel lo dibujaba
      dos veces (el SVG ancho y el vertical en HTML) y la lámina repetía el costo en barras de 16
      ms. Cada corrida dibuja su flujo pieza por pieza, con el pulso en la punta
      (`recorridoDelFlujo`, función pura): caro baja derecho por todas, color salta layout y
      transform salta las dos caras por el carril de la izquierda; las salteadas quedan huecas y
      grises desde el arranque, sin tachar (tachado es "cumplido" en el globo). La palabra del costo aparece cuando el flujo llega, y recién ahí cambia el
      vuelo (a los tirones y la nave trabada, o de corrido). El hueco es la propiedad y rota de la
      más cara a la más barata (`left`, `textContent`, `color`, `transform`): la mano alterna el
      hueco y "correr" para que se vean las cuatro, y se resuelve recién al correr `transform`.
      Rótulos de 13.5 unidades o más. Las estelas del viaje van en el cielo, el pipeline en la
      pantalla (`render`). Las cajas de
      texto no se tocan (`getBoundingClientRect` entre todos los rótulos de la pantalla): con
      filas cada 34 unidades "capas caras" pisaba a layout y a paint, y "barato" quedaba pegado a
      "style"; la fila de DOM baja hasta despegarse del brillo del vidrio.
- [ ] La ley 1 en el escenario: la consola dibuja el HTML a mano, sin `app-code` ni `app-tree`.
      Cada tag que abre es un botón dorado que revela su pieza; tocado, blanco, y su renglón se
      marca (una pastilla lila que abraza solo su código; en rojo si lo que abre quedó fuera de su
      panel; destella dorado al marcarse). Un cierre suelto se marca con su elemento (`estadoDelRenglon`). (2026-11-11)
      Al lado del código va el ÁRBOL DE NODOS, de arriba hacia abajo, con el color de cada pieza de
      la pantalla: la pantalla es como se dibuja, el árbol es como se lee. Defecto resuelto
      (Damian): sin él, "el HTML es un árbol" no se veía como árbol. Se ve lo tocado y, punteados,
      sus ancestros (sin nada tocado, la raíz): el árbol entero de entrada delataba el bug. Con el
      bug, `h3` y `p` cuelgan de `main` en rojo; al mover el cierre se mudan bajo `article` con su
      rama. El lienzo mide lo de la versión más ancha (5 hojas): con el suyo, al arreglar todo
      cambiaba de escala. Alto fijo en `em` (el del código) y ancho por su proporción: estirado a
      lo ancho, el árbol quedaba chico en un vidrio vacío, y con `aspect-ratio` sin alto se iba a
      una fila propia de 1868×752. Los paneles oscuros llevan borde lila: `main` no se veía.
      El bug es `<article></article>` cerrado enseguida, con `<h3>` y `<p>` sangrados adentro: al
      revelarlos aparecen donde los pone la sangría y CAEN al fondo del marco, el panel queda en una
      tira vacía, lo caído va rodeado en rojo y la nave se preocupa. Los lugares punteados de los
      hijos van ENCIMA del marco de `<main>`: debajo, el marco los tapaba apenas aparecía y el panel
      chico no mostraba lo que había perdido. El hueco `</article>` no se delata en el paso 1 (es un
      cierre más); en el paso 2 va dorado y, movido, verde: el título y el párrafo suben a su panel y
      recién ahí la nave festeja. El código no se envuelve (la sangría va en `ch`) y va a renglón
      1.4: son 10 renglones arreglado, contra 3 de la ley 5. A pantalla entera entra sin scroll a
      1440×900, 1366×768 y 1280×640: la ventanilla cede el renglón que suma el arreglo. Con el
      árbol, suelto a 390×844 baja 50 px con "más abajo" (la excepción del celular). Antes el desafío era "parsear" un `<div>` adentro de un `<p>`, con otro código: no se
      entendía.
- [ ] La ley 6 en el escenario (Signal Space): la pantalla de la nave es el árbol de la ley 5 y,
      arriba, la lectura "revisados N/7"; la caja ámbar del valor tiene un hilo hasta cada `<p>`
      que lo lee. El hueco es la declaración (`let total = 0;` ↔ `const total = signal(0);`) y la
      escritura la sigue (`total++;` ↔ `total.update((t) => t + 1);`): con `let` se barre el árbol
      entero, los siete quedan en rosa y la lectura en rojo; con el signal el aviso corre solo por
      los dos hilos, se encienden los dos `<p>` en verde y el resto se apaga. La cuenta cambia
      cuando el aviso llega o el barrido termina, no antes (sin movimiento, al toque): al toque,
      decía 2/7 con el árbol todavía en rosa. La lectura va ARRIBA
      del árbol: abajo la cruzaban los hilos, que entran a los nodos desde abajo. La caja va debajo
      del árbol, entre sus dos lectores y dentro de la pantalla: entre la nave y la pantalla quedaba
      en el cielo, y el haz la cruzaba. Antes la demo en
      papel tenía su propio árbol de pastillas con "count.set(1)" y "Reiniciar", y el desafío era
      un sistema de perilla aparte (`SIGNAL_NOTIFY_SYSTEM`): tres tarjetas que a 390 scrolleaban.
      Medido con input real en la historia
      a 1440×900 y suelto a 1440×900 (con movimiento reducido), 1280×640 y 390×844: entra sin
      scroll, "Mostrame" la resuelve, y "Seguir" vuelve a "Guarden esa pregunta.".
- [ ] La ley va a la izquierda también entre 700 y 1099: la regla de la grilla la centraba.
- [ ] Integrada, medido con input real a 1920×1080, 1440×900, 1366×768 (entra sin scroll),
      1280×640 (consola al costado) y 1024×700, y a 600×800: sin desborde horizontal, sin choques
      entre título, HUD, cabeza, leyenda, nave, pantalla, "Mostrame" y pie, la nave y su pantalla
      adentro de la ventanilla, y "Mostrame" hasta los dos pasos hechos.
- [ ] La escena REACCIONA a la demo, no la ilustra: el árbol se arma con cada tag tocado, el paquete
      viaja al instrumento que nombra la línea, el paisaje va a los tirones con el cambio caro, el
      lápiz se saltea el lugar que el handler olvida (en el panel de la ley 4, el lugar viejo va en
      rojo con "!", un "Sí" al día en verde y el resto neutro: un múltiplo que se cumple se ve sin
      leer), el barrido de Zone.js no ve lo que pasa por
      afuera de la cerca. Y el desafío resuelto hace saltar a la nave.
- [ ] La página sabe su número, su ley y lo que dice la nave por un token (`PAGINA_DEL_MANUAL`) que
      la vista pasa al montarla: la misma pantalla en la molécula no lo recibe y no muestra la
      cabeza del manual.
- [ ] GSAP vive solo en los chunks diferidos de las páginas: el bundle inicial no lo trae. Defecto
      resuelto (2026-12-23): la vista importaba `TripulacionComponent` de forma estática y lo traía
      (85 kB). Lo que la vista necesita de la tripulación sin dibujarla (quién es cada una, su color)
      sale de `quien-del-viaje.ts`.
- [ ] Lo que llega en su propio chunk no mueve la página: su lugar tiene el alto desde antes. Las naves
      van adentro de `app-lugar-de-la-tripulacion`, y no en su lugar: recién montadas, su svg mide
      150 px por un cuadro y empujaba el título y la demo. Verificar demorando el chunk 1,5 s y
      contando los `layout-shift` (cero de la tripulación, en escritorio y a 390×844). Y lo que se le
      pidió antes de llegar se repite al llegar: entran volando y titila la antena de quien habla.
- [ ] Nada que GSAP anime tiene su posición en el atributo `transform`: GSAP lo pisa. Las cejas de
      la nave, envueltas en su propio `<g>`; sin eso quedaban debajo de los ojos y la cara, triste.
- [ ] La hoja del manual no selecciona texto (`user-select: none`): clickear varias veces un tag
      del código lo pintaba de azul. La escena tampoco, para poder pinchar a la nave.
- [ ] Clicks rápidos sobre un tag alternan: `app-code` lee la selección de su signal, no del objeto
      que le pasa el template. Con tres clicks seguidos la vista no se rehacía, los tres decían
      'Select' y el árbol duplicaba el nodo (NG0955).
- [ ] Tocar un tag marca el ELEMENTO entero, como una sola marca: `<h2> Introduction </h2>` es un
      nodo con su texto, y marcar solo la apertura lo leía como tres cosas. El texto y el cierre
      también son blanco del toque; solo la apertura es parada de teclado.
- [ ] El ancho máximo de 64rem de las pantallas en la molécula se anula en la hoja: con él, a 2000 px
      la página quedaba en una franja angosta. El CSS del manual vive en `manual-de-a-bordo.css`.
- [ ] En cada escena, nada importante detrás de la nave: el planeta va arriba a la izquierda, el
      lápiz descansa adentro del cuadro y el rótulo "zone" cuelga de la cerca. Con movimiento
      reducido cada escena queda en el momento que explica, sin bucles.
- [ ] Afuera del prólogo, detrás del manual suelto va el negro opaco de la tele apagada: con un
      velo, el mapa se leía a través y "11 sin establecer" se pisaba con la cabecera. En el viaje
      (desde 2026-11-11) va el papel crema de las cinemáticas, también opaco.
- [ ] Pasar de página se ve: la página nueva entra deslizándose, con su título, desde el lado al
      que se va. La hoja de papel que giraba desde el lomo, sobre una hoja sin papel, era un
      destello blanco a pantalla entera. Sin animación con movimiento reducido.
- [ ] Suelto, medido a 1280×640, 1024×700 y 600×800 con input real: rueda, teclas y los botones;
      la molécula no se mueve mientras está abierto, y sí al volver a la bitácora.
- [ ] Con las escenas, medido con input real en la historia a 1440×900 y 1280×640, suelto a
      1024×700 y 600×800, y suelto a 1440×900 con movimiento reducido: sin solapes con el HUD y sin desborde horizontal en las cinco páginas.

**El libro de leyes integrado a la pantalla** (el manual y Signal Space, `prologo__manual--libro`):

- [ ] El libro es la pantalla de la nave, ENTERA (como la tele del viaje a Japón): no un modal
      encima de la historia. Al "¡Rápido, el manual de a bordo!" la cámara se acerca a la escena y
      todo queda negro; la pantalla se prende como una tele vieja (un punto, una raya de luz que
      se abre, el fogonazo que se asienta) y adentro la página es el mundo: el cielo y la nave de
      borde a borde, la ley arriba sobre ese cielo, y la pantalla de la nave con el código y lo que
      dibuja (ADR 0018; antes, la consola como franja de abajo). El vidrio se
      ve desde adentro: esquinas redondeadas y un reflejo que casi no se nota. Después de la última
      página la pantalla se apaga (raya, punto) y la historia sigue con "Debería ser imposible…".
      Anti-patrones: un velo o un desenfoque sobre el prólogo, una tarjeta con marco alrededor de la
      página, una × o Escape que sale, scroll o "más abajo", botones encima del código, la cabeza
      del libro en la fila del HUD, y un corte de cielo entre el prólogo y la página. Excepción
      escrita: en el celular la página no entra y scrollea con "más abajo" (ver "El comienzo en el
      celular"). La hoja del viaje habla distinto (ADR 0010): ver "El viaje".
- [ ] (2026-11-10) Con lugar (más de 760 de ancho y 500 de alto), la escena de la página llega hasta
      arriba de todo y la ley flota sobre su cielo, debajo de la barra del juego (`--pm-arriba`, que
      pone el libro). Defecto resuelto (Damian): la barra y la ley iban en una franja propia encima
      de la escena, con un degradé oscuro que le bajaba encima: el título cortaba la pantalla de la
      nave y lo que saltaba al tocar quedaba debajo de la franja. La ley no recibe toques salvo sus
      botones. Medido a 2000×800 y 3440×1300: la pantalla de la nave entra entera. En el celular la
      ley sigue en su lugar, arriba de la escena.
- [ ] (2026-11-11) La ley no se pega a la barra: la barra termina a 1rem + 44 px y `--pm-arriba` le
      suma `clamp(1.5rem, 5vh, 3.25rem)`. Defecto resuelto (Damian): a 4.25rem la ley quedaba a 8 px
      de los íconos y se leía como parte de la barra. En el celular, 0.9rem de respiro bajo la franja.
      Ancha y baja (consola al costado), la ley va en la columna de la consola, arriba, en un
      renglón: flotando sobre el cielo, a 2000×780 el título pisaba la pantalla de la nave, y en la
      columna con dos renglones 1280×640 desbordaba 115 px. En el escenario el planeta va a la
      derecha de la pantalla (x 432): arriba a la izquierda le cruzaba el título. Medido con input
      real en la historia a 1920×1080, 2000×780, 1440×900, 1366×768, 1280×1000, 1280×640 y
      1024×768: sin scroll, sin desborde horizontal, título lejos del HUD y de la pantalla.
- [ ] La tele se prende cuando la página ya está montada (`montarDiferido` avisa), y la primera
      página se pide al abrir el prólogo: prendida antes, el fogonazo pasaba mientras la página
      cargaba y se trababa un segundo. Si la página no llega en 4 s, se prende igual.
- [ ] La tele recorta (`clip-path`), no achica: con `scale(0, …)` la nave de la ley 1 medía su
      matriz al nacer y no tenía inversa (`NaveDelManual.mirar` tiraba). El blanco es la imagen
      sobreexpuesta (`brightness`): pasando a blanco con `invert`, el medio era un velo gris.
- [ ] "Anterior" y "Siguiente" nunca van sobre el código ni en una franja aparte: "Anterior" como
      pestaña sobre el borde de abajo de la pantalla, "Siguiente" debajo de la nave (ADR 0016; antes,
      en la fila de los pasos de la consola, con el `pie` del token `PAGINA_DEL_MANUAL`). Son cartelitos de papel: le ganan a la pastilla oscura global por
      especificidad. (2026-11-11, ADR 0014) "Siguiente" llega recién con la página cumplida, verde,
      en el lugar de "Mostrame", con un salto y dos latidos; la flecha → tampoco pasa antes, y una
      página cumplida queda cumplida al volver. Defecto resuelto (Damian): siempre a la vista, en su
      propia fila al pie, se pasaba sin hacer nada y la fila existía solo para él. Medido con input
      real: sin cumplir no está ni la flecha pasa; cumplida aparece; volviendo con ← sigue.
- [ ] Medido con input real en la historia a 1440×900 y suelto a 390×844: las páginas integradas
      entran enteras, sin scroll, sin choque con el HUD y sin botón encima del código; Escape no
      cierra; "← Bitácora" vuelve. En el celular, ver "El comienzo en el celular".
- [ ] La mano guía señala lo próximo que hay que tocar y amaga el toque hasta que alguien lo toca
      (cada página dice qué con `guia`, un selector). Antes "Clickeá un tag" no decía cuál y nadie
      empezaba. Entra 1,2 s después de la ley para no robarle la mirada.
- [ ] "▶ Mostrame" toca por quien no se anima, con la misma mano y un click real en el objetivo,
      hasta que la página no señala nada nuevo (tope de 16 toques). Al terminar la mano se va y el
      botón desaparece. Con movimiento reducido la mano aparece quieta en su lugar, sin amague.
- [ ] El dedo cae en el borde derecho del objetivo, a 60 % del alto (`puntaDeLaMano`): en el centro
      tapaba el valor de las pastillas anchas, y arriba parecía señalar el renglón de abajo.
- [ ] Si la página re-mide mientras la mano entra, el viaje nuevo lleva escala y opacidad: sin
      ellas cortaba la entrada y la mano quedaba invisible.
- [ ] A 600 px o menos la vista integrada topa todo lo montado con `max-width: 100%`: la caja de la
      mano mide lo que el guante, porque adentro de una caja de 0 el guante también medía 0.
- [ ] "Mostrame" y los botones del pie le ganan a la pastilla oscura global de los botones de las
      pantallas (especificidad 0,4,1): con `.pm .pm-paso .pm-mostrar` y los selectores del libro.
- [ ] El árbol va `position: absolute` en su recuadro: con su alto natural en el flujo, el mínimo de
      la grilla crecía y la hoja desbordaba 12 px a 1366×768.
- [ ] El nodo aparece con el toque, no al final: el árbol es SVG armado por Angular. Con ECharts
      (canvas en un chunk con `@defer (on idle)`) la escena animada no dejaba al navegador ocioso y
      el árbol llegaba tarde y todo junto.
- [ ] Ningún conector cruza a otro: un nodo por fila en el orden del código y la profundidad como
      sangría (el árbol del inspector). El árbol espejado de arriba hacia abajo invertía a los
      hermanos (article antes que section) y enredaba los conectores. Cada conector sale del final
      del elemento en su renglón, no del tag: si no, tachaba el texto recién marcado.
- [ ] El árbol se centra en su recuadro y su lienzo no cambia de tamaño al revelar nodos: se mide
      con el árbol completo, así un nodo nuevo no corre a los demás.
- [ ] Los nodos con rótulo largo de la ley 5 son píldoras que crecen con el texto: "section" en
      un círculo de radio 15 se leía "ectio".
- [ ] Medido con input real a 1920×1080, 1366×768 (entra sin scroll), 1024×768 y 480×900 (scroll
      con "más abajo"), suelto a 1440×900 y con movimiento reducido: la mano a la vista y
      "Mostrame" hasta el final en las cinco páginas.

- [ ] (2026-11-13) Baja (720 de alto o menos), la ley va sobre la columna de la pantalla y no
      comparte columna con el globo de la nave. Defecto resuelto, el mismo que el ítem del 2026-11-11
      daba por cerrado bajando la nave: el globo crece hacia arriba desde ella, y con tres renglones
      o con la pista llegaba igual a "Manual de a bordo" y a la bajada (a 1280×640 en las leyes 1 a
      4; también a 1024×600, 1366×640 y 2000×700). Correr la nave no alcanza porque el alto del globo
      cambia con cada página; en columnas distintas no se pueden tocar. Medido con input real en las
      cinco leyes a 1280×640 y 1024×600, y en la 1 a 1100×640, 1366×640 y 2000×700: el globo no pisa
      la ley, la pantalla ni la barra del juego, y el título va en un renglón. A 1440×900, 2000×780
      y 3440×1300 la ley sigue donde estaba.
- [ ] (2026-11-13) La portada entra entera en una pantalla baja. Defecto resuelto: la de la ley 1
      (la más alta, con su árbol) scrolleaba 21 px a 1280×640, 19 a 2000×780, 35 a 1024×600 y 52 a
      2000×700, y con la rueda subía el vidrio y aparecía una franja negra abajo. Con 820 de alto o
      menos la portada lleva menos aire abajo (ahí no cuelga la pestaña "Anterior") y arriba, y el
      árbol del dibujo se limita también por el alto, como las otras portadas. Medido en las cinco
      portadas a 1280×640 y 1024×600, y en la 1 a 1100×640, 1366×640, 2000×700, 2000×780 y 2000×800:
      `scrollHeight` igual a `clientHeight`. A 1440×900 mide lo mismo que antes.
- [ ] (2026-11-13) La pista de cómo se arrastra `</article>` se lee entera con el globo angosto.
      Defecto resuelto: sus renglones no se partían y el globo los recortaba: "Mantené el click y
      arrastı" a 1280 de ancho, y a 1024 se perdía "y arrastrá" entero, que es lo que la pista viene
      a decir. Cada renglón va en trozos que no se parten por dentro: si no entra, baja el trozo
      entero ("Mantené el click / y arrastrá, / o usá ↑ ↓."). Medido a 1280×640 y 1024×600: ningún
      trozo se sale de su caja. A 1440×900 sigue en dos renglones.

- [ ] (2026-11-13) La llama de la nave queda pegada a la boca del motor, chisporroteando y a fondo.
      Defecto resuelto: se dibuja desde la boca (x = 0) hacia atrás, así que la boca es el borde
      derecho de su caja, y el chisporroteo escalaba desde el izquierdo, la punta: el hueco iba de
      -3 a 16 px en ralentí y hasta 61 a fondo. Medido cuadro a cuadro a 1440×900, contra el origen
      de la tobera: entre -0,4 y 0 px en ralentí (120 cuadros) y entre -1 y 0 saliendo volando, con
      la llama de 229 px.
- [ ] (2026-11-13) La mano guía espera su 1,2 s aunque la página vuelva a medir. Defecto resuelto:
      al terminar de entrar la demo la página re-mide, y ese segundo viaje reemplazaba la entrada
      demorada: la mano aparecía a medio segundo de la ley. Ahora recuerda hasta cuándo espera y
      sigue esperando lo que le falta. Medido tras un click real en "Leer": la ley empieza a verse a
      los 0,50 s y la mano a los 1,67 s. "Mostrame" la trae en el acto, también si estaba esperando.

**El árbol de Signal Space** (el viejo 0/6, la misma hoja con una sola página):

- [ ] La historia se frena en "Miren el árbol." y sigue con "Guarden esa pregunta." al tocar
      "Seguir". Retomar desde `leccion-guarden` no la vuelve a abrir.
- [ ] La hoja dice "Signal Space" y la ley 6 (sigue a las cinco del manual), no "Manual de a
      bordo". Con una sola página no hay marcas, ni "1 de 1", ni "← Anterior".
- [ ] La lámina reacciona a la corrida: con el signal, el aviso viaja solo por los hilos de los dos
      nodos que leen; con `let`, el árbol entero se pinta, como en casa, y la nave se preocupa. Es
      la ley 6 en una sola pieza, como las cinco del manual (ver "La ley 6 en el escenario").
- [ ] Un desafío resuelto en una hoja del prólogo no se anota en la molécula: el motor solo cuenta
      el `sistema-establecido` que sale de una card. Antes caía en el concepto que hubiera en
      pantalla, y Signal Space marcaba Signals 1/1.

- [ ] (2026-11-13) La hoja del árbol dice "Signal Space" debajo de la ley, en la portada y en la
      demo. Defecto resuelto: el nombre del libro iba adentro de las marcas, que con una sola página
      no se pintan. Sigue sin marcas y sin "1 de 1".

**El viaje** (cada capítulo después del prólogo: su cinemática y sus pantallas en la hoja, ADR 0007):

- [ ] Al terminar el prólogo, visto o salteado, arranca la cinemática del capítulo 1 sin pasar por
      la molécula. Escape la saltea y abre la hoja.
- [ ] La hoja dice el nombre de la etapa ("La moneda que avisa"), no "Nivel 1"; cada página lleva
      el título de su pantalla y el pie dice "Seguir el viaje" en la última.
- [ ] (2026-11-11) La hoja del viaje es una escena de la cinemática que la abrió, no una pantalla
      suelta (`viaje-cine.css`): el papel crema, la barra oscura arriba con "Capítulo N · nombre",
      la tripulación del prólogo en su cielo con el objeto de la etapa, el título en serif con su
      trazo a mano en el acento, y la caja de diálogo abajo. Sin tarjeta: el ejercicio va sobre el
      papel. Antes era una tarjeta blanca sobre negro, y el viaje parecía otra aplicación.
- [ ] El desafío (`app-manipulable-system`) es un aparato del mundo: trazo de tinta, papel claro y
      la sombra dura de las cinemáticas. En dos columnas, el código a la izquierda y la lectura con
      su botón a la derecha: a lo ancho y apilado dejaba la mitad derecha vacía y era lo que más
      empujaba la hoja.
- [ ] El código (`app-code`) es la pantalla de la nave: tinta cálida, trazo y sombra dura, tres
      luces con el tono de las tres naves en vez de los semáforos de un editor, y el renglón activo
      con una marca del acento de la etapa que entra con rebote. Nada de filas azul marino ni verde
      lleno: se leía como otra aplicación pegada en el papel.
- [ ] Los campos de texto de la hoja llevan trazo de tinta, papel claro y sombra dura, y el foco en
      el acento de la etapa. El título de la pantalla no se repite debajo del de la hoja: se oculta
      desde el CSS global, porque con el estampado de la vista un título dibujado tarde quedaba
      afuera.
- [ ] Ningún aparato viejo queda en la hoja: la caja de una variable es la caja naranja del signal
      (su valor salta al cambiar), las dependencias son una ficha de papel con su nombre en tinta
      sobre el borde, y el historial son renglones que entran con un salto (los últimos cuatro: con
      todos crecía con cada click). Sin paneles `bg-gray-800` ni botones azules de Tailwind. El
      contador hijo del capítulo 7 (`app-counter-input`) seguía en gris azulado y salía así en la
      captura del README: es un aparato con la tinta de la pantalla del código.
- [ ] (2026-11-12) Los botones de las pantallas son `.boton-tinta` (global en `styles.css`): tinta
      cálida, trazo, sombra dura y se hunde al tocarlo. Ninguna pantalla trae `bg-gray-800` de
      Tailwind; antes dependían de que la hoja los repintara, y fuera de ella eran grises. La
      etiqueta no se parte en dos renglones: si no entra, se parte la fila (`flex-wrap`), como
      "Lista internacional" del capítulo 5.
- [ ] Cada página del viaje tiene su línea al llegar y otra al resolver (`guion-del-viaje.ts`, con
      spec: las 35 páginas, las reglas del guion y dos naves distintas por página, porque es una
      charla). Las naves miran lo que se toca, una se entera con un respingo, festejan lo resuelto
      y se van volando antes de pasar de página; tocarlas las sacude, como en el prólogo.
- [ ] (2026-12-21, J9, ADR 0043) Donde guía Angie, la página habla sola: la llegada, Angie dice qué
      tocar y la mano lo señala, al tocarlo todo dice qué mirar, después alguien trae el desafío y
      al resolverlo la tripulación dice lo que entendió. Se prueba entera con "Muéstrame" en las
      diez páginas de los capítulos 1 y 2, a lo ancho y en un celular: cada línea en la barra, en orden, y
      sin tarjeta de pista. Tocar a Angie repite su última línea (las palabras entran de nuevo).
      La mano se mide adentro del cuerpo de la hoja, así baja con lo que señala al scrollear.
- [ ] En un celular "Muéstrame" flota sobre la consola, a la derecha y arriba de "más abajo": a
      la altura de la consola lo pisaba (390 px).
- [ ] Angie y Remache hablan con su cara en la caja de diálogo, no con la de una nave; Angie en
      itálica, como en las cinemáticas, y Remache en su verde viejo.
- [ ] Una pieza que se dibuja más grande que el lienzo de la cinemática (16:9) se corta en seco
      donde el lienzo es más angosto que la pantalla: el planeta de Remache tocaba el borde derecho
      a 1440 × 900. Todo lo de la escena entra en su `viewBox` de 1600 × 900.
- [ ] Nombre y retrato dicen la misma nave: el color de cada voz es el tono de su casco
      (`VOZ_DE_NAVE`), igual en el viaje, las cinemáticas y la práctica. Nave A, violeta, hablaba
      en rosa en el viaje (la luz de su antena) y en celeste en las cinemáticas.
- [ ] La tripulación es vida de fondo: con `.fondo-en-pausa` o movimiento reducido no flota, no
      chisporrotea, no parpadea y el objeto de la etapa no flota, y lo sigue EN VIVO (un
      `MutationObserver` en las clases de los ancestros y el `change` del media query). Medido
      comparando el SVG entre dos instantes: quieto con la pausa, vivo al sacarla, quieto al volver.
- [ ] A 1024 el pie no se sale: los costados del pie son `minmax(max-content, 1fr)`. Con
      `minmax(0, 1fr)` la caja de diálogo de 60rem los dejaba en cero y "Siguiente página" se salía
      135 px (`scrollWidth` de la hoja contra su `clientWidth`).
- [ ] Con el celular acostado (alto ≤ 500 y ancho ≥ 600) la consola va en UNA fila de 84 px:
      Angie en la punta izquierda, "Anterior", el diálogo y "Siguiente". En dos filas se comía 140
      de 342 px. Su alto es el mínimo de la barra de diálogo: con menos, crecía igual y le pisaba
      8 px a la hoja. Medido a 750×342: la hoja termina en el píxel donde empieza la consola.
- [ ] En un celular la molécula lejana del cielo va más cerrada (`abre: 0.6`): entera tocaba la
      nariz del capitán y el objeto. Medido a 375: 9 px al capitán y 12 px al objeto.
- [ ] La pista de Angie de escritorio (arriba de la barra de diálogo) va en un media query de
      escritorio: con el encapsulado emulado cada selector compuesto suma un atributo, y la regla de
      escritorio le ganaba a la del celular aunque viniera antes.
- [ ] La pista de Angie se ve: arranca invisible y la revela la entrada del sub-nivel (`.warp`), que
      en la hoja no corre, y en el viaje no aparecía nunca. Aparece cuando la página ya asentó:
      mientras entra deslizándose es el bloque contenedor de su `fixed`, y flotaba en el medio.
- [ ] La hoja entra sin scroll a 1440×900 en las 35 páginas, medido con input real página por
      página (`scrollHeight - clientHeight` de la hoja y el borde de abajo de la pantalla contra el
      de arriba de la barra de diálogo). El título y la tripulación comparten una franja: con las
      naves en una franja propia arriba del título, 4 de cada 5 páginas pedían scroll. Lo que más
      empujaba: el desafío apilado, el historial de tarjetas altas y el código de doce renglones.
      "Seguir el viaje" en la última página lleva a la cinemática del capítulo siguiente.
- [ ] (2026-11-11) También a 1366×768 (una notebook): de 820 de alto para abajo la tripulación
      no pasa de 25rem, el código va a 0,82rem y se aprietan el aire del desafío y los títulos de
      los historiales; sin eso, los capítulos 2, 3 y 8 se pasaban por 20 a 40 px. Las naves no bajan
      de 400 px de ancho: debajo cambian a la disposición angosta, que es más alta. En un celular
      vertical las naves van arriba del título, a lo ancho: lado a lado se dibujaban encima de él.
      Acostado siguen al costado.
- [ ] La pista de Angie (`app-concept-card`, fija en la esquina) va por encima del pie de la hoja:
      a `bottom: 1rem` tapaba "Seguir el viaje" y el click caía en la card. Medirlo con
      `elementFromPoint` en el centro del botón.
- [ ] En un celular (hasta 760 px de ancho o 500 de alto) el pie es una consola fija abajo, AFUERA
      de lo que scrollea: "Anterior", la pista de Angie chica en el medio y "Siguiente". La hoja
      termina donde empieza la consola, así que nada de la página queda nunca debajo. Antes, a
      390×664, los carteles sticky flotaban sobre el desafío ("cambiar el valor" asomaba debajo de
      "Anterior" y el toque se lo llevaba el cartel) y la mascota pisaba la caja punteada aun al
      final. Con la pista abierta, su globo va arriba de la consola, a lo ancho. Medido con input
      real a 390×664, 360×640, 480×900 y 750×342, capítulos 1 y 10: en cada posición del scroll,
      `elementFromPoint` en el centro de cada control visible, y la consola y la pista contra todos
      los controles y contra la caja del desafío. A 1440×900 y 1024×700, igual que antes.
- [ ] La molécula no existe (ADR 0019): la colina no baja con la rueda, AvPág ni las flechas
      (`scrollTop` del escenario en 0), y `?nivel=4&sub-nivel=2` abre esa página en la hoja y la
      barra de direcciones la sigue al pasar de página. Lo que queda de ella se oculta con
      `visibility`: con `display: none` el SVG medía 0 y la cámara volvía a dibujarse con NaN.
- [ ] Recargar sigue en la misma página, sin repetir el comienzo ni la cinemática. La hoja del
      viaje no tiene "Cerrar" y Escape no la cierra: es una sola historia (ADR 0008).
- [ ] Entrar nunca abre la molécula: una partida que quedó en ella (`recorrido`, `construccion`)
      carga en la colina, sin `?nivel=` en la barra, y entrar sigue el viaje; sin el comienzo visto,
      lo arranca. Antes, una partida de antes del viaje iba directo a la molécula y parecía que la
      introducción se había borrado.
- [ ] Después del capítulo 11 va la revelación, después el final, y al terminar la historia queda
      en su último cuadro, con "Empezar de cero" arriba en lugar de "Saltar" y sin el ▸. Recargar
      vuelve a ese cuadro, sin repetir la revelación.

- [ ] (2026-11-22) Lo que termina debajo de una transición no se oculta antes de que lo tape lo que
      sigue. Defecto resuelto: el prólogo se ocultaba de golpe y el iris de la cinemática 1 se abría
      sobre la portada del par de Tusi congelada («Se está formando algo · 1 de 8 líneas»). Ahora su
      último cuadro (la escena, el título y Angie, sin diálogo ni controles) queda de fondo del
      viaje. Probado con `grabar-zoom.mjs` desde `?prologo=frase-angulo` con un punto guardado del
      prólogo: el iris se abre sobre los círculos y, al saltar la cinemática, se cierra sobre ellos.
      Si el prólogo estaba en pantalla completa, al terminar sale de ella: lo que sigue vive afuera
      del prólogo y no se pintaba.
- [ ] (2026-11-22) Retomar el prólogo no repite lo que ya pasó: en el primer cuadro después de
      recargar, los efectos de una sola vez y la línea anterior se marcan como dichos sin sonar.
- [x] (2026-12-21) Lo de adentro de la anomalía son partículas y no pelotas: centro incandescente, halo
      que late y una estela que es el tramo recién corrido (ninguna en la punta de la cuerda). En el
      caos cada una tiene su tamaño y el orden las iguala. Defectos resueltos: el degradado corrido con
      un punto de brillo se leía como plástico; la estela en punta, como un cono de papel (ahora se apaga
      antes de cada borde); el borde más oscuro que el halo, como un LED; y verde fundiéndose en dorado
      daba oliva (cada una se quema a blanco y se prende con la luz de Angie). Sobre el papel del final
      el halo se va y la forma la da un contorno.
- [x] (2026-12-21) Cuando la nave B dice que `switchMap` no funciona, ya se la vio tirar tres: cada uno
      pega en una partícula, rebota y cae apagado, y la partícula sigue igual. Van en azul hielo (en
      menta pasaban por una partícula más) y con el nombre debajo (arriba lo tapaba el capitán).
- [x] (2026-12-21) Lo que apunta a algo que se mueve elige su blanco, no un instante fijo: una línea
      nueva en el guion corre el reloj, y el primer `switchMap` salía por el borde de arriba. Lo prueba
      `prologo-escena.spec.ts` con 60 relojes.

## Cinemáticas de capítulo (que se sienta un juego, no un video)

Lista escrita de lo que "que se sienta como la cinemática de un RPG" significa acá. Cada ítem es
verificable con `/cine/<n>?cuadro=<beat>` (fotograma congelado) o `/cine/<n>` (reproducción).

- [ ] Se sabe QUIÉN habla sin leer: retrato, nombre y timbre de voz por personaje. El prólogo no
      lo mostraba y era la fricción número uno de un jugador nuevo.
- [ ] (2026-12-17) Angie dice cada línea con su cara (`caras-de-angie.ts`, en el prólogo y en los
      retratos): `guia` (sonrisa y la lamparita levantada y encendida) al explicar cómo funciona el
      mundo, `nostalgia` (mirada baja, media sonrisa) en las pistas del bucle, `silencio` (ojos
      cerrados, abraza la lamparita) mientras transmite la exploradora, `no_intervenir` (cejas de
      empatía, boca triste, palmas abiertas) cuando dice que no puede intervenir; el resto, neutral.
      Al cambiar, el cuerpo da un rebote de 3 px en 180 ms y lo que entra o sale (ojos, boca, el
      abrazo, el halo) se funde en 180 ms; cejas, mirada y brazos viajan en sus resortes. Salvo
      el silencio (2026-12-20): los brazos del abrazo toman el lugar de los otros justo donde están y
      llevan la lamparita al pecho por afuera de la gema, sin fundidos (`abrazo.ts`): siempre hay una
      lamparita y un par de brazos. Los ojos se cierran y se abren de a un par por vez. Con una
      cara puesta no hace gestos propios (taparían lo que dice). Defectos resueltos: (1) en `guia`
      la lamparita subía detrás de la cabeza y no se veía: el brazo sube 16°, no 38°; (2) en
      `silencio` la lamparita abrazada era chica y quedaba entre las piernas: va al 64 % y más arriba,
      debajo de la boca. El abrazo se dibuja aparte, delante del cuerpo: el brazo de la lamparita va
      detrás de la gema y girado hacia el pecho quedaba tapado. Mirar las cinco en el prólogo, en
      grande, y un id viejo en el mapa lo caza su test.
- [ ] (2026-11-11) Las naves son las del prólogo y el viaje (`nave-del-prologo.ts`), dibujadas una
      vez en los símbolos `#cine-nave*` con la paleta de cada una: la flecha vieja hacía que la
      historia tuviera dos tripulaciones. El retrato encuadra el CUERPO de la nave (`viewBox` del
      retrato apretado, el símbolo a escala 1:1): con el `viewBox` entero, llama incluida, la nave
      quedaba chiquita en el círculo. Lo que pinta una escena con el color de una nave sigue a su
      casco (la mano de Nave B del 5 es salmón, no lavanda).
- [ ] (2026-11-11) Las escenas pasan en el cielo del prólogo (`--cielo`: el degradado, las dos
      nebulosas y estrellas en mosaicos de tamaños primos entre sí, pintadas una vez) y la barra
      dice el nombre de la etapa, no "Capítulo N". De noche, todo trazo SUELTO (hilos, cables,
      bocetos, etiquetas que flotan) va claro; la tinta oscura queda solo de contorno de algo
      relleno. El título lleva sombra dura de noche: es del mismo crema que las cajas, y donde una
      pasaba por detrás la letra se borraba (el 4, "¿Cambió…"). Las moléculas lejanas van a media
      opacidad: enteras brillaban más que el héroe. Revisar las 12 en `?cuadro=fin` y la tarjeta
      del título a ~1,8 s de `/cine/<n>`.
- [ ] Una línea en pantalla por vez y nunca más de ocho palabras (lo verifica
      `cinematica-guion.spec.ts`). El texto va en la caja de diálogo, NUNCA dentro de la escena.
      La caja del prólogo de las naves escala con el ancho Y con el alto (`min(2.1vw, 4.2vh)`): a
      1440 la frase quedaba en 22 px y se leía chica, y medida solo por el ancho, en una ventana
      ancha y baja la caja de tres renglones tapaba las naves.
- [ ] Cada beat cambia algo visible que la línea que lo dispara nombra. Un beat que no se ve es
      un beat que no existe; uno que no se corresponde con la línea es ruido.
- [ ] Coreografía: primero el entorno, después el héroe, después los personajes, al final el
      texto. La tarjeta del capítulo y el héroe se turnan el centro, no lo comparten.
- [ ] Entradas con resorte (`--resorte-*`), salidas más cortas que las entradas. Nada salta.
- [ ] Las entradas son TRANSICIONES entre estados, así con movimiento reducido el fotograma final
      es el mismo (mismo destino, sin viaje). `?cuadro=fin` tiene que verse completo.
- [ ] Loops solo en el foco de la escena y pocos (dosis de un tercio). Si todo se mueve, nada
      llama la atención.
- [ ] Performance: cero `requestAnimationFrame` y cero JS de animación (el reloj solo cambia
      clases con `setTimeout`); sin `filter`, `backdrop-filter` ni `mix-blend-mode`; solo se
      animan `transform`, `opacity`, `stroke-dashoffset`, `offset-distance` y `clip-path`; lo que
      se mueve es HTML (lo compone la GPU), lo que se dibuja es SVG.
- [ ] Con la pestaña oculta la cinemática se congela (reloj, animaciones y voces) y al volver
      sigue donde estaba.
- [ ] Saltable siempre (Esc o "Saltar") y avanzable como un RPG (Enter, espacio, → o el botón).
      Mientras corre, el recorrido de atrás no recibe teclas, rueda ni foco.
- [ ] Se juega cada vez que se llega a la parada del capítulo, aunque ya se haya visto (ADR
      0004): una vez por partida parecía un bug, porque nada decía que ya se había gastado. Salir
      de un sub-nivel al átomo del mismo capítulo no es llegar; un deep-link a un sub-nivel no se
      interrumpe; se vuelve a ver desde la bitácora.
- [ ] Como se abre sola, la pausa de la vida de fondo también la alcanza: con la pausa puesta
      se cuenta en modo quieto (el de reduced-motion), el diálogo sigue y hay cero animaciones
      corriendo en la escena.
- [ ] Las escenas se cargan diferidas (un chunk por capítulo): el bundle inicial no paga por
      trece escenas.
- [ ] Ningún actor pisa a otro ni sale del lienzo: medido con `getBoundingClientRect` en
      `?cuadro=fin` contra TODOS los `.k-actor`, no contra uno.
- [ ] El final se personaliza con la partida: solo se encienden los capítulos establecidos
      (clases `e-<n>`), la deuda queda punteada y visible.
- [ ] Dos cinemáticas seguidas (la revelación y el final) son dos instancias: la segunda se abre
      después del render que sacó a la primera. Abierta en el mismo tick, el `@if` reusaba la
      instancia desvanecida y el final corría invisible (opacidad 0) con las clases de la
      revelación. Verificar que `app-cinematica` tenga opacidad 1 y el título del final.
- [ ] Una View Transition abortada (Escape mientras abre, otra encima) no deja
      `InvalidStateError` sin manejar en la consola: medir con un listener de
      `unhandledrejection` y saltear con Escape real.
- [ ] La exploradora lleva la paleta de Angie porque es ella (ADR 0003): en el prólogo, casco,
      aletas, franja, antena y una cabina del tono de su cara (los ojos se leen por el trazo y la
      pupila); en las cinemáticas, nombre, retrato, flecha, transmisiones, la ventana, la onda y
      los paquetes del capítulo 6, y la fuente, la banda, las gotas y la ficha del 10. Lo que es del
      concepto no cambia: la molécula menta y el giro de carga del 6 son del resource, y la
      anomalía del prólogo sigue ámbar y menta. Antes la exploradora y la molécula del 6 eran del
      mismo verde. Al recolorear se cuida el PESO, no el número: el rosa al mismo alfa que el verde
      pesaba más, y el halo del 6 bajó de 0.3 a 0.22. Los dígitos blancos de los paquetes daban
      2.1:1 sobre el verde; con la faceta con luz de Angie como brillo, 3.2:1 en el peor punto. Un
      recolor busca también los comentarios que nombran el color ("un punto verde"). Mirar
      `?prologo=casa-apuren`, `/cine/6?cuadro=dos-paquetes` y `/cine/10?cuadro=rafaga`, y medir
      el nombre en las dos cajas (8:1).

- [ ] (2026-11-13) La regla que atenúa lo lejano alcanza también a `--lejos`. Defecto resuelto: la
      capa lejana del capítulo 6 se llama `cine-e6__capa--lejos` y `[class*='__lejos']` no la
      tocaba: sus moléculas iban con la crema entera. Medido en `/cine/6?cuadro=fin`: opacidad 0,5.

- [ ] (2026-11-22) Un beat no pasa de una cinemática a otra: cada una enciende sólo los de su
      apertura y sus líneas. Defecto resuelto: el final (12) comparte escena con la revelación (13)
      y su exploradora y el «ir hacia la salida» del final incompleto colgaban de `nave4-entra`, que
      sólo se enciende en la revelación. En el final salían tres naves, y en el incompleto la
      tripulación terminaba de espaldas a la salida. Mirar `/cine/12?cuadro=salida-iris` y
      `?cuadro=regreso`, con `completo=0` y sin él, y `/cine/13?cuadro=nave4-entra` en las dos.
- [ ] (2026-11-22) Las ondas de la transmisión (`.k-transmision`) son círculos: sus anillos van
      `inset: 0` y sin alto se aplastaban en una raya. Se ven en vivo, no con `?cuadro=`.
- [ ] (2026-11-22) La caja de diálogo nombra a Angie «Angie», como en el prólogo, no «Mascota».
- [ ] (2026-11-22) En el final, la exploradora entra con la flota (`b-naves`), no antes: con la
      tarjeta del título ya estaba sola en escena.
- [ ] (2026-11-22) Pasar con ▸ antes de que termine una voz la corta: `hablar` no corta la grabación
      anterior, y las dos sonaban encimadas.
- [ ] (2026-11-22) Angie es `app-mascota-viva` en todos lados: escenas de las cinemáticas, retrato
      de la caja de diálogo, pista del desafío e intro de Tusi. Defecto resuelto: ahí seguía el
      `angular-mascot-idea.svg` quieto, otro dibujo que la colina y el prólogo. Donde es decorativa
      lleva `pointer-events: none`: el componente se arrastra, y un toque sobre el retrato podía moverla.
      Buscar `angular-mascot-idea` en `src/` tiene que dar vacío.
- [ ] (2026-11-22) La fusión del prólogo usa los colores de la luz de la colina (`COLORES_DE_LUZ`
      de `inicio-angie.ts`): las bolas se tiñen de rosa y oro a medida que se juntan y los átomos ya
      nacen así. Era naranja y verde agua, y Angie salía de un choque que no tenía sus colores.
      Mirar `?prologo=voz-supongo` y `?prologo=reclamo-loco`.

- [ ] (2026-12-20) La lamparita de Angie no cambia de lugar sin que se vea el viaje, y en la espera de
      la colina no se mueve del pecho: se mira con una hoja de cuadros a 14 por segundo del aterrizaje
      al título y del «Así que… Ellos ya están aquí…». Defecto resuelto: saltaba cuatro veces en cuatro
      segundos entre la mano en alto y el pecho.
- [ ] (2026-12-20) Una luz que viaja va en arco y su cola es el camino que hizo, más fina cuanto más
      vieja (`estela-de-luz.ts`). Defecto resuelto: la respuesta de Angie iba al sol en línea recta con
      una barra de punta cortada detrás.
- [ ] (2026-12-21) Lo que da vueltas para siempre en una escena es HTML con su SVG chico, nunca un
      nodo adentro del SVG grande del fondo: un loop ahí repinta el fondo entero en cada cuadro.
      Defecto resuelto en el epílogo: el saludo del niño y las ondas de su ventana vivían en el SVG
      del arca (cientos de nodos), y los aros del sol y las nubes en el del paisaje. Buscar
      `animation` en cada escena y mirar dónde vive el elemento.
- [ ] (2026-12-21) Lo que va con un personaje se mueve con él. Defecto resuelto: en "Vamos. Sin
      apuro." las naves subían y quedaban encima del helado y las papas, que seguían en su lugar;
      ahora suben juntos. Medir los choques en `?cuadro=fin` y también en el cuadro de cada beat que
      mueve algo.
- [ ] (2026-12-21) Una escena que no pasa en el cielo del prólogo (la colina del epílogo) pinta su
      fondo más allá del 16:9 (`overflow: visible` en su SVG): si no, a 3396×1355 quedaban bandas
      de noche a los costados de un atardecer.
- [ ] (2026-12-21) La cámara de una escena de capítulo es UNA transición de `transform` sobre el mundo
      entero (`.k-mundo`), encendida por un beat y apagada por otro, y con movimiento reducido no se
      mueve (`@media (prefers-reduced-motion: reduce)`, no `.cine--quieta`: los fotogramas congelados
      sí la muestran). Se mide con `grabar-zoom.mjs` a 3396×1355 con memoria normal, `--gpu 256` y
      `--gpu 128`, y `destellos.py --desde --hasta` sobre el tramo del acercamiento: el epílogo da 0.
      Lo que se ve de cerca se mira de cerca: el brazo del niño, un trazo pelado, de lejos saludaba y
      de cerca era un palito; ahora tiene mano.
- [ ] (2026-12-21) La cámara no arranca en el mismo cuadro que la línea que la dispara: cambiar la
      línea del diálogo cuesta un cuadro largo (~120 ms a 3396×1355, sin script: lo mide un
      `long-animation-frame`), y la cámara que arrancaba ahí daba un tirón de 150 a 230 ms. Arranca
      300 ms después (`transition-delay`). Se mide con los cuadros de `requestAnimationFrame` de la
      página, no con el screencast: con la ventana tapada, Windows deja de dibujarla y la medición
      sale vacía. Descartado: `will-change: transform` en el mundo (no cambia nada).
- [ ] (2026-12-21) Un personaje que sale en más de un lugar se dibuja una sola vez. El niño de la
      flota es `dibujarNene` (`lore-dibujo.ts`) en el arca del lore, en la ventana del epílogo y en su
      retrato del diálogo. Defecto resuelto: eran tres copias de una bola marrón con un palito, y de
      cerca no se leía como un nene. Las puntas del pelo no caen sobre las orejas: así parecían
      auriculares, que Angie ya no usa.

## La cinemática del lore (`lore-inicial/`, 2026-12-18)

Una película con narrador entre la colina y el prólogo ([lore-inicial](./docs/historia/lore-inicial.md)).
Es un motor como el del prólogo (rAF y un solo reloj), no una cinemática de capítulo: la cámara viaja
del cursor a la Tierra y eso no se hace cambiando clases.

- [ ] Corta al prólogo sin costura: el último cuadro es el primero del prólogo. Las naves terminan en
      las posiciones que el prólogo calcula (`posicionesDelPrologo`, con test) y el cielo, las piedras,
      las sombras de adelante y la flota lejana salen de `espacio-de-afuera.ts`, el mismo módulo que
      dibuja el prólogo. Se oculta recién cuando el prólogo ya está pintado debajo.
- [ ] El alejamiento no pone escalas de miles en un `transform`: cada dibujo anidado (cuarto,
      edificio, planeta) recibe su propia matriz calculada en JS, y el que queda de menos de unos
      píxeles se oculta.
- [ ] Movimiento reducido o pausa de la vida de fondo: un cuadro quieto por línea, sin viaje, y el
      último es el del prólogo. Pestaña oculta: se congela y calla.
- [ ] Saltable siempre («Saltar», con el foco al abrir, o Escape). Se queda con las flechas, AvPág,
      Inicio/Fin, la rueda y el arrastre mientras está en pantalla; el espacio sobre «Saltar» es del
      botón.
- [ ] Al terminar devuelve el `inert` de lo de atrás a como estaba, no a `false`: el prólogo que
      sigue duerme a sus hermanos, y soltar todo despertaba al recorrido debajo del prólogo.
- [ ] (2026-12-18) El arca se leía como un submarino: un casco largo con ojos de buey. Resuelto con
      alas solares, un anillo de hábitat, una antena parabólica y luces de navegación.
- [ ] (2026-12-18) Las luces que llegan a las ventanas del arca eran rayas largas cruzando todo y se
      leían como lluvia: ahora son trazos cortos que aterrizan cada uno en su ventana.
- [ ] (2026-12-18) Los planetas de paso (lava, hielo) volvían a entrar en el último cuadro al
      girar la cámara hacia casa, y el prólogo no los tiene: se apagan al darse vuelta las naves.
- [ ] (2026-12-18) Al pasar del edificio a la Tierra, la fachada se veía como un rectángulo oscuro
      sobre el planeta: el edificio se desvanece antes (de 740 a 320 px de ancho) y las ciudades
      entran a la vez.
- [ ] (2026-12-18) El primer cuadro tenía el cursor apagado (parpadeaba): ahora queda fijo mientras
      el destello de la colina se encoge hasta ser él, y mientras la mano escribe.
- [ ] (2026-12-20) Cada toma muestra lo que el narrador nombra cuando termina de nombrarlo, medido en la
      voz grabada y no en el largo de la línea: en «una ventana» hay una sola en pantalla (también en
      ultrawide y en vertical), y en «la ciudad» están los edificios. Con test sobre la cámara. Defecto
      resuelto: en «ventana» ya se veía la fachada entera y en «ciudad», el planeta.
- [ ] (2026-12-20) Cuando una línea del narrador cambia, su toma se vuelve a mirar entera: con la huida
      más larga, las luces salían tarde, sus estelas eran rectas y en «lento y difícil de navegar» no
      se veía nada de eso. Las que huyen no saltan ni atraviesan una piedra (test en `lore-huida`).
- [ ] (2026-12-20) Lo que se le pide a quien juega se dice con palabras y con la tecla, y la tecla se
      hunde sola. Una tecla gris al lado del código se leía como parte del dibujo.
- [ ] (2026-12-20) El cuarto se mira de cerca: el escudo del buzo es una estampa (sin contorno, con los
      pliegues por encima), la mano tiene dedos que teclean de a uno, el café se ve en la taza y el
      póster es el que mandó Damian (`poster-del-cuarto.ts`).
- [ ] (2026-12-20) Lo que queda tapado o mide pocos píxeles no se dibuja en el alejamiento: ni el
      planeta detrás de la noche de la ciudad ni el cuarto adentro de su ventana.
- [ ] (2026-12-19) La luz de Angie pasa de la colina al lore sin soltarse: el lore abre en el pico
      del destello del sol (`despedir({ hastaElPico })`, medido en el reloj de la animación y no con
      un temporizador) y su luz nace donde está la de la colina, del mismo tamaño, color
      (`lore-destello-de-la-colina`) y brillo (`luzQueSeVa`, que multiplica la opacidad de la colina
      que se funde), y de ahí viaja al cursor (`luzQueNace`, con test) mientras se levanta la noche
      sobre el cuarto. La noche de la colina termina de caer cuando la trenza llega al sol y el sol se
      funde en el destello antes del traspaso: el lore no dibuja ni el cielo ni el sol. Defecto
      resuelto (Damian: «como si pasáramos de Angular a HTML»): el destello de la colina se apagaba a
      negro, ~100 ms después el lore prendía el suyo en el centro con radio 1400 y en dos cuadros la
      pantalla pasaba de casi negro a un velo gris parejo que se leía como una página sin estilo. Se
      revisa midiendo en el instante del corte (`MutationObserver` sobre el `hidden` del lore) la luz
      y las 70 estrellas de la colina contra las del lore, y grabando el brillo de la luz cuadro a
      cuadro: después del pico solo puede bajar. A 390, 1280, 1663×875, 3396×1355 y 3440×1440
      coinciden al píxel. Lo que cada defecto enseñó, para no repetirlo:
      (1) La colina no se desvanece (`.gone`) hasta que el lore la tapa (`alEntrar` devuelve
      `lore.abierto`): fundida al entrar, en los cuadros que el lore tardaba se veía el gris liso que
      hay debajo, que era también parte del velo original.
      (2) El lore se arma oculto durante la despedida, en un momento quieto (`momentoQuieto`, o antes
      si llega el destello), y en el pico solo se muestra (`abrirCuando`). Armarlo en el corte
      bloqueaba la página: el destello quedaba congelado hasta ~0,75 s en pantalla grande. Oculto no
      escucha teclas ni corre su reloj.
      (3) La luz y las estrellas se miden al mostrarse, no al armarse: el reloj de las animaciones de
      la página va detrás del compositor, y medidas antes el lore las heredaba más brillantes.
      (4) El destello se congela en su cresta (`luz.pause()`), y con `hastaElPico` cada tramo lleva
      su propia curva para que la cresta caiga justo en su offset, sin pendiente: congelado en la
      bajada, el atraso del reloj de la página se veía como un rebrote en el corte (+30 de brillo
      medio; en la cresta, +6 a +8 sin GPU).
      (5) Las estrellas heredadas son un punto blanco sin halo: un halo propio las hacía más grandes y
      brillantes que el `box-shadow` de la colina, que casi no se ve.
      Con un temporizador en vez del reloj de la animación, a 3440 sin GPU el lore entraba antes de
      que el destello creciera. Sin probar con GPU de verdad: el rebrote que queda es del desfase de
      un Chromium sin ventana (cuadros de 50 a 280 ms) y debería ser menor en la PC de Damian.
- [ ] (2026-12-18) Frenadas frente al planeta muerto, las naves seguían con la llama a fondo: en
      reposo la llama se achica.
- [ ] (2026-12-18) El reflejo del vidrio de la ventana, a ×10, eran dos bandas diagonales sobre el
      cuarto: más fino y casi transparente.
- [ ] Revisado a 1600×900, 3440×1440 (la pantalla de Damian) y 390×844: el narrador se lee sobre
      todo el recorrido (sombra abajo) y en vertical la cámara se acerca hasta ×1,5.
- [ ] (2026-12-18) El primer Tab es de quien juega (lecciones L2, L3): la sugerencia gris espera Tab,
      un clic o un toque (`puedeAceptar`), con la tecla «Tab» del editor al lado (en pantalla táctil,
      un anillo de toque), y a los 4 s la acepta el programador: nunca traba (ADR 0002). Mientras
      espera, la película se queda en `espera` y el tiempo va a `retenido`, que mantiene vivo el
      cuarto (cursor, halo, la carita que mira la sugerencia y a quien juega). Con movimiento
      reducido también espera y acepta. Probado con Tab, clic y toque reales.
- [ ] (2026-12-18) Las caras del cuarto se leen (L6): la cámara entra hasta la IA para la sugerencia,
      la sonrisa y el corte (la cara, un quinto del alto o más, con test) y se abre a la silla
      vacía antes de salir por la ventana. Defecto resuelto: en el primer plano, las fichas de los
      temas que todavía volaban hacia la IA eran tan grandes como su cara y la tapaban; ahora toda la
      lluvia de fichas entra antes de que la cámara se acerque (test: ninguna ficha en vuelo entre
      `espera` y `vacia`). En vertical la cara es un 18 % del ancho (el plano es apaisado).
- [ ] (2026-12-18) Del cuarto a la Tierra hay un paso en el medio («Primero fue una ventana. Luego,
      la ciudad.», elegida por Damian). Defecto resuelto: la fachada se veía menos de un segundo, ya
      fría, y en ~0,5 s la cámara pasaba a la Tierra; el salto de un cuarto al planeta quedaba sin
      contar. Ahora la cámara se frena frente a la fachada (`fachada`), cada ventana se enfría a la
      vista con un chasquido (uno de cada cinco, cada vez más seguidos), la persona se va y queda la
      carita de la IA; con «Luego» se aleja a la ciudad (`ciudad`, el 58 % de la línea, donde arranca
      «Luego» en la toma) y recién después a la Tierra. El cuarto se oculta antes de ser un punto: de
      10 px, quieto sobre la ciudad, era un cuadrado suelto. Movimiento reducido: la fachada casi fría,
      la ciudad fría y la Tierra con la grilla, un cuadro cada uno. Revisado a 1663×875 y 390×844.
- [ ] (2026-12-19) El programador se lee como una persona, no como formas: de espaldas en tres
      cuartos, con pelo despeinado y nuca, los auriculares puestos (vincha y copa sobre la oreja, en el
      ámbar de la gente), la capucha bajada, un escudo de Angular en la espalda, el brazo con codo y
      puño, y el borde frío del monitor. Defecto resuelto (Damian: «se ve extraña la persona»): la
      cabeza era un óvalo liso, los auriculares alrededor del cuello se leían como un collar y el brazo
      era un tubo recto. Lo que NO puede pasar: cian en la persona (es el color de la IA), mechones
      que se lean como orejas, el interior de la capucha como un agujero negro. Revisado a 3396×1355 y
      390×844.
- [ ] (2026-12-18) La tristeza del planeta muerto dura lo que su causa (L17): las cuatro giran a casa
      todavía tristes y el prólogo abre igual (antenas y cejas bajas); las levanta la línea del
      capitán, él primero (`tristezaDelRegreso`). Defecto resuelto: se levantaba sola al girar, 1,5 s
      antes del corte, y el prólogo abría con caras tranquilas. Solo si la película se vio entera.

## La práctica (`/practica/carrito`)

- [ ] (2026-11-11) La práctica pasa en el mundo de las cinemáticas: papel crema, barra arriba,
      caja de diálogo fija abajo, la tripulación cargando su bodega (el objeto `carrito`) y los
      aparatos con trazo de tinta y sombra dura. La charla también se deriva: `momentoDelCarrito`
      (función pura con spec) compara lo que se ve antes y después, y las naves dicen qué se derivó
      solo: una cantidad, el cupón, el envío gratis (con festejo), perderlo y vaciar.
- [ ] Medido a 1440×900, 1024×768 y 375×812, arriba, a mitad y al fondo del scroll: sin desborde,
      todo control entre la barra y la caja de diálogo recibe su click (`elementFromPoint`), y al
      fondo no queda ninguno debajo de la caja. La molécula lejana no toca ni las naves ni la
      bodega, y cada toque de un botón hace reaccionar a las naves y a la bodega (click real).
- [ ] (2026-11-12) La flecha del código a su parte del carrito se dibuja siempre que las dos
      columnas quedan lado a lado. Defecto resuelto: el CSS apila en 720 px y el TS preguntaba por
      760, así que entre 721 y 759 las columnas iban lado a lado y la flecha no salía. Ahora el TS
      mira dónde quedó cada columna (`getBoundingClientRect`), no un ancho copiado. Medido con el
      mouse real a 740×900 (dos columnas, hay flecha) y a 700×900 (una columna, no hay).

- [ ] (2026-11-13) Cada fragmento del código dibuja su flecha con las dos columnas lado a lado,
      también `envioGratis`, cuya parte (el Reto) está arriba del código, en su misma columna: la
      flecha sube por el pasillo y le entra por la izquierda. Defecto resuelto (regresión del
      2026-11-12): decidir por geometría con una sola condición descartaba esa flecha en cualquier
      ancho. El trazo es una función pura con spec (`trazoDelEnlace`). Medido con el mouse real: las
      cuatro flechas a 1440, 740 y 721 de ancho, ninguna a 720 ni a 700.
- [x] (2026-12-22) El código que se lee, corrido tal cual, da lo que muestra el carrito: al subtotal le
      faltaba el `?? 0` y con un producto sin tocar daba `NaN`. Lo cuida un spec que ejecuta ese texto.
- [x] (2026-12-22) Cada toque se anuncia una vez y no cinco: la cantidad que cambió, lo que falta para el
      envío y la línea de la tripulación. El resumen se lee, no interrumpe. La barra nunca informa un
      valor mayor que su máximo, y «Reto» pasa 4,5:1 en sus dos fondos.

## Sonido (tiene que andar en cualquier PC)

- [ ] Un solo `AudioContext` en toda la app (`libs/sonido.ts`), creado recién con un gesto.
- [ ] Nada depende de que suene: sin Web Audio, con el contexto cerrado o con el almacenamiento
      bloqueado, todo sigue en silencio y sin errores en la consola.
- [ ] Nada de `speechSynthesis`: las voces de los personajes son blips sintetizados. El ritmo de
      un diálogo no puede cambiar según qué voces tenga instaladas la máquina.
- [ ] Un solo interruptor de sonido: silenciar en la intro, el prólogo o una cinemática silencia
      en todos (preferencia `signals-sonido`). El prólogo ya no tiene botón de voces aparte:
      apagar el sonido calla también a los personajes.
- [ ] Silencio al acertar: ningún sonido de "¡bien!" al establecer un sistema.
- [ ] La música de la despedida de Angie (`integrada-vista/musica-del-presentimiento.ts`) arranca
      con el toque, no antes: el contexto se abre con ese gesto. Sale por `sonido().salida()`:
      silenciada no se agenda, y silenciar a mitad de camino la baja a cero. Se corta al
      desmontar (`apagar`). El plan es una función pura con test: un acorde por pensamiento, la
      cajita baja con el primero y sube con el segundo, y si un pensamiento dura poco toca menos
      notas en vez de pisar el siguiente. Verificarla contando por CDP los osciladores agendados
      tras un click real: contexto `running` y cada entrada en el tiempo del plan.
- [ ] (2026-11-13) El aviso de auriculares arranca con la preferencia guardada. Defecto resuelto:
      arrancaba siempre con el sonido prendido y, al seguir, escribía ese estado: quien lo había
      apagado lo encontraba prendido en la visita siguiente. Desde el 2026-12-18 (ADR 0037) la elección es
      explícita en cada visita: tomar los auriculares lo prende, porque es lo que la pantalla dice, y
      "Continuar sin sonido" lo deja apagado sin desbloquear nada. Con spec.

## La radio y la música grabada (ADR 0032)

- [x] (2026-12-17) La radio vive en la barra de cada escena, al lado del sonido: fichas de la colina,
      HUD del prólogo (manual), barra oscura de la hoja del viaje y barra de arriba de la cinemática
      final y del último cuadro. Defecto resuelto: fija abajo a la izquierda (z 90) tapaba
      «← Anterior» de la hoja (22-27 px a 1440, 1024 y 375; a 375 el toque caía en la radio), la
      pista de Angie a 750×342, «Haz click…» de la colina a 375 y, con su aviso, el «más abajo ↓» del
      manual a 375. Medido con `tmp/musica/medir-radio.mjs`: una sola radio visible por escena y
      ningún choque con un vecino que se vea, en la colina, el manual, la página 1 y 2 de la hoja, la
      cinemática final y el último cuadro, a 1440×900, 375×812 y 750×342.
- [x] (2026-12-17) Una sola radio a la vista: en el último cuadro suena el tema de la colina, pero la
      ficha de la colina no se muestra (`!enElFin()`); va la de la cinemática.
- [x] (2026-12-17) Con el prólogo en pantalla completa la radio se ve y se toca: vive adentro del HUD,
      que está adentro de `document.fullscreenElement`.
- [x] (2026-12-17) El aviso «Haz click / Toca la radio…» espera a que se vea la hoja del manual, dice
      «Haz click» con mouse y «Toca» con touch, no cambia de texto mientras se desvanece y se gasta
      solo si estuvo en pantalla con la pestaña visible hasta el final, o si se tocó la radio. En el
      celular se parte en dos renglones en vez de salirse de la pantalla.
- [x] (2026-12-17) Cambiar de emisora se anuncia: el `aria-label` y el `title` dicen qué suena
      («Suena 2 de 3: Huida synthwave») y una región `aria-live` lo lee al cambiar.
- [x] (2026-12-17) Tocar la radio no hace otra cosa: en la cinemática final no pasa la línea (medido
      contra una corrida sin tocar) y en la colina no entra.
- [x] (2026-12-17) Con el sonido apagado no hay radio en ninguna escena, y al prenderlo vuelve.
- [x] (2026-12-17) En todo el prólogo (casa, anomalía, manual, caos, voz, lección) la radio va en su
      HUD, y en la cinemática de cada capítulo en su barra, junto a «Saltar»: una sola radio visible
      y sin choques a 1440×900 y 375×812 (`tmp/musica/medir-radio.mjs … prologo`).
- [x] (2026-12-17) Un golpe musical que llega tarde no suena, así que se precargan apenas arranca
      cualquier música: medido en la despedida, el golpe de la luz entra en su momento y después el
      tramo de casa del prólogo.
- [x] (2026-12-17) Los efectos grabados (ADR 0036) suenan en su momento y, si la grabación no está
      lista, suena el sintetizado: nunca tarde ni mudo. El zumbido del prólogo y el viento de la caída
      empiezan sintetizados y pasan a la grabación apenas llega (medido: el viento a los 1,7 s de
      empezar la caída, el zumbido antes de la anomalía). Un archivo roto no se pide en cada cuadro:
      espera 10 s.
- [x] (2026-12-20) En el planeta, el sol de los tres atardeceres se ve entero a 1663×875, 3396×1355 y
      390×844. Defecto resuelto: con la piedra a 58° del manzano, al caminar hacia atrás la copa subía
      y tapaba el sol en 16:9; ahora está a 68°.
- [x] (2026-12-20) Cada volcán echa su propio humo: negro solo el que tiene hollín, y blanco al barrerlo.
      Defecto resuelto: el `$first` del `@for` de adentro tapaba al de afuera y la cafetera humeaba negro.

## El taller de las naves (ADR 0039)

- [x] (2026-12-20) Lo que adorna un grid va fuera del flujo: el cielo ocupaba una celda y la tercera
      nave caía a otra fila.
- [x] (2026-12-20) La antena es de tinta y sobre el cielo de las cinemáticas desaparecía: el molinete
      y la estrella quedaban flotando. El cielo del taller es más claro.
- [x] (2026-12-20) Qué hacer con la pieza elegida está siempre a la vista, aunque los estantes no
      entren: a 390×844 y a 1366×650 el código quedaba debajo del corte, sin aviso. Ahora entra todo.
- [x] (2026-12-20) La letra y las piezas crecen con el alto: a 3396×1355 era un estante chico en una
      pared enorme.
- [x] (2026-12-20) En el último cuadro, a 390 px, los tres botones de la barra van en un renglón.

## El cursor del lore y la casita del prólogo (2026-12-21, ADR 0042)

- [x] (2026-12-21) El lore tiene su propio puntero: una chispa ámbar con borde oscuro, que se lee
      sobre la noche y sobre el cuarto iluminado (mirada la imagen a 3×, en los dos fondos). Mientras
      la sugerencia espera a quien juega, el puntero suma dos anillos: el clic es lo que la película
      pide. «Saltar» conserva su mano. En pantalla táctil no hay puntero y no cambia nada.
- [x] (2026-12-21) El botón de arriba a la derecha del prólogo es una casita de 44 px, en el mismo
      círculo que sus vecinos: lleva al inicio sin borrar y ahí aparece «Continuar». Antes era una
      flecha de vuelta que borraba la partida, y se leía como «repetir». Probado con clic real: la
      partida guardada queda igual y el menú ofrece «Continuar».

## El menú de inicio, menos cargado (2026-12-21, pedido de Damian)

- [x] (2026-12-21) Angie lleva una sola cosa por mano: sin el foco, y con los auriculares puestos bajo
      el gorro. Antes sostenía el foco, los auriculares y llevaba el gorro. Los auriculares salen
      volando desde sus orejas al elegir la aventura.
- [x] (2026-12-21) Los dos mundos esperan atenuados (velo, no filtro: no suma una capa del tamaño de
      la pantalla) y solo se enciende el lado de la opción apuntada o enfocada. Mirado con el
      puntero sobre «Continuar» y sobre «Escuchar música».
- [x] (2026-12-21) La estrella del cursor ya no toca la primera letra: el item le reserva su ancho y un
      hueco. «Escuchar música» lleva su nota con notas que suben, con las dos líneas alineadas; con
      movimiento reducido queda quieta.
- [x] (2026-12-21, Damian) Los íconos van en una columna y los títulos en otra: la nota de «Escuchar
      música» ocupa la columna de la estrella (es más ancha y sobresale a la izquierda) y su título
      empieza donde empiezan los demás. Antes iba entre la estrella y las palabras, con un relleno
      propio que corría su texto 54 unidades a la derecha. Mirado a 3396×1355, 1920×1055, 1211×908 y
      390×844: misma x de texto en reposo y la nota sin pegarse a la «E».
- [x] (2026-12-21) «Adelantar» pasa al principio de la barra del juego, antes de la pausa.
- [x] (2026-12-21, Damian: «un efecto bonito al mover el hover entre estas dos opciones») Hay una sola
      estrella para el menú: vuela de una opción a la otra con su cola de cometa y gira al llegar, un
      brillo se desliza detrás de la opción, y en «Escuchar música» se mete en sus notas. Se mide desde
      la estrella de cada ítem, que queda invisible, así sigue a cualquier tamaño y a «¿Borrar tu
      partida?». Un nombre de clase nuevo se busca antes en el CSS: `.aa__estela` ya eran las estrellas
      de las constelaciones, y la cola las habría apagado. Mirado con el puntero y con las flechas a
      3396×1355, 1663×875 y 390×844, con partida y en la confirmación; con movimiento reducido prendido
      en vivo no vuela ni gira.

## Lo que se le pide a Angie en su planeta (2026-12-21, pedido de Damian)

- [x] (2026-12-21) Lo que lleva puesto o en la mano se va con ella cuando se vuelve luz: el gorro, la
      bufanda y el paraguas quedaban flotando en el cielo. Y las manos con las que sostiene algo sentada
      (`.mv__abrazo`): `angieEnLuz` sólo las apaga en su modo abrazo. Mirado en una tira de cuadros del
      ascenso desde la mesa, donde come sentada.
- [x] (2026-12-21) Un `@keyframes` nuevo no repite el nombre de otro del mismo archivo: `pl-salpica` ya
      era el de los salpicones de la lluvia, y el charco tomaba el suyo. Antes de sumar uno, buscar
      `@keyframes <nombre>` en el CSS.
- [x] (2026-12-21) El texto para lectores de pantalla dentro de un ícono en grilla va con
      `position: absolute`: una regla compartida (`li > *`) le dio `position: relative`, ocupó una fila
      de la grilla y el ícono del «ahora» quedaba alto. Medido con `getBoundingClientRect`.
- [x] (2026-12-21) Lo que se dibuja en las unidades de Angie (1080 por lado) se piensa en pantalla: en
      el planeta mide unos 270 px, así que una gota de radio 10 quedaba de 2 px. Y sobre el cielo gris de
      la lluvia el celeste no se ve: las gotas del charco son blancas con borde azul.
- [x] (2026-12-21) Lo que cuelga de su mano (`mvEnLaMano`) se dibuja detrás de la gema: el palo del
      paraguas subía por detrás de su cabeza y la tela parecía flotar. Sube por el costado, donde se ve.
- [x] (2026-12-21) Al pasar CSS a un componente hijo, las reglas del padre que lo alcanzaban dejan de
      hacerlo (encapsulación): los íconos del panel quedaron negros y grandes hasta pasar su regla.
- [x] (2026-12-21) El sorbo de la taza mueve las manos y no el dibujo entero: los hombros quedan quietos,
      los brazos se doblan (`d` animado), la taza se inclina desde el borde y le tapa la boca. Antes subía
      todo en bloque y se leía como una taza que flota.
- [x] (2026-12-22) Un botón con `aria-pressed` no cambia de nombre: los del clima decían «Stop the rain,
      apretado». El nombre es la cosa (Sun, Snow, Rain) y el tooltip, la acción.
- [ ] Mirar en la PC de Damian, con pantalla, el paso de la ventana al planeta cuando sale por un pedido:
      en Chromium sin pantalla, a 1663×875, un cuadro del zoom salió partido (la familia del pendiente de
      la ventana con lluvia de `docs/planeta.md`), y a 3396×1355 todo corre en cámara lenta.

## Revisión general hasta el capítulo 2 (2026-12-23, pedido de Damian)

Mirado a 3396×1355, 1920×1055, 1663×875 y 390×844: el prólogo, el manual, el árbol, las 15 cinemáticas
y las 36 páginas. Las diez páginas de los capítulos 1 y 2, jugadas enteras con «Muéstrame» y con el
desafío resuelto.

- [x] La letra crece con la ventana en toda la app: el `rem` va de 16 px (hasta 1663×875) a 24 px
      (3396×1355), en `src/styles.css`. Con la letra fija, en la pantalla ancha una página del viaje era
      una isla chica arriba y media pantalla vacía abajo. Un tamaño nuevo va en `rem`, no en `px`: lo que
      quedó en `px` (barra del juego, barras de cine, retratos, radio) se veía enano al lado del resto.
- [x] Lo que se esconde corriéndolo fuera de la pantalla se corre en `rem`, no en `px`: con la letra más
      grande, «Saltar al contenido» asomaba como una tira naranja arriba a la izquierda.
- [x] Un botón que vive en la barra del juego se dibuja en la barra. «Saltar este arreglo» se ubicaba a
      mano desde la hoja del hueco y, cuando la barra sumó íconos, quedó encima de «Pantalla completa»:
      tocarla salteaba el acertijo. Probado con clic real a 1663×875 y 390×844.
- [x] Angie no da por tocada una página que todavía no cargó. Con la red lenta decía «toca», «terminaste»
      y el desafío sobre una hoja vacía, y «Muéstrame» no aparecía nunca. Reproducido demorando los
      archivos 9 segundos.
- [x] «Muéstrame» no tapa la página: en escritorio va arriba de Angie y en el teléfono dentro de la
      consola, al lado de lo que ella dice. Antes tapaba el código o la tarjeta del desafío.
- [x] La demo, el código y el desafío comparten los dos bordes, y entre la demo y el desafío hay siempre
      el mismo aire (20 px a 1663×875). La página 2/2 se pasaba 52 px de la pantalla a 1663×875; ahora
      entra.
- [x] La acción del desafío es una pastilla de tinta, como los demás botones que hacen algo. Era un
      recuadro fino que se leía como una etiqueta.
- [x] Un cable sin dueño no se dibuja: en «Qué es un signal» colgaban seis cables sueltos antes de
      envolver nada. El cable nace con el signal y se engancha desde abajo.
- [x] El candado va en su etiqueta redonda, afuera de la esquina: encima del valor, no se leía ninguno.
- [x] «Perezoso y memoizado» muestra su código, y la línea del `computed` se prende solo cuando de verdad
      contó. Era la única página de los dos capítulos sin código.
- [x] Una antena de tinta oscura no se ve contra la noche: su luz quedaba flotando arriba de la nave. Va
      en claro sobre su tinta, en las naves del prólogo, en Remache y en la nave del manual. Falta lo
      mismo en los objetos de los capítulos 7 y 9 (el repetidor y la antena).
- [x] «Seguir» del manual se mide desde la aleta de la nave: a 74% fijo, a 3396×1355 la tapaba.
- [x] El cielo de las cinemáticas no se lee como una grilla: cada mosaico lleva varias estrellas.
- [x] Lo que recorre un trazo mide el trazo en cada cuadro: en «El DOM está vivo», con la máquina cargada,
      la corrida empezaba antes de que el hilo estuviera dibujado, tiraba un error y el valor no llegaba.
- [x] Lo que borra la partida no lo confirma un doble clic ni un Enter apretado: la segunda respuesta vale
      recién 600 ms después de la pregunta, y Escape la cancela. Antes, un doble clic en «Nueva partida»
      borraba todo sin que se llegara a leer. Probado con clics reales.
- [x] La mano señala el final de las palabras y no el del botón. Un renglón de código es un botón del ancho
      de la columna: la mano quedaba apuntando a la nada. Se mide con `cajaDeLoQueDice`.
- [x] En el teléfono, lo que dice la tripulación ocupa el lugar del título del manual, no se para encima del
      código. Y al tocar, el dibujo que contesta se trae a la vista: quedaba debajo del borde.
- [x] «más abajo ↓» se apaga antes de llegar al final: quedaba a medio apagar encima de «Anterior».
- [x] Lo que dice alguien sobre un error se calla cuando el error ya está arreglado: la frase quedaba en
      cola y salía con todo resuelto.
- [x] El foco no se pierde cuando se va la pantalla que lo tenía (el aviso, la colina, la película del
      lore): pasa a la que sigue. El aro se ve solo si se venía usando el teclado.
- [x] El título del minijuego se centra entre la aleta y la cabina: centrado en la pantalla, pisaba la
      aleta. Mirado en los tres huecos a 3396×1355, 1663×875 y 1280×640.
- [x] La loma del planeta de Angie nace del borde sin escalón, y el pasto y la piedra se paran sobre ella.
      Antes era un gajo pegado, con una línea del borde cruzándola.
- [x] El halo de Angie no recibe toques: tocar el cielo a su lado le hacía cosquillas.
- [x] Los números del manual van en JetBrains Mono: el cero de la otra letra se leía «o».
- [x] El pensamiento de la despedida entra en el teléfono: con la cámara cerca se cortaba en los dos lados.
- [ ] La silueta de la colina, mirada de cerca a 3396×1355, se nota hecha de tramos rectos a la derecha.
- [x] En una pantalla vertical las cinemáticas llenan la escena: una cámara encuadra a quien habla o lo que
      cambia, línea por línea ([ADR 0044](./docs/adr/0044-en-vertical-una-camara-sigue-la-cinematica.md)).
      Con la escena de 16:9 entera quedaban dos bandas vacías y las naves medían 24 px. Miradas las 15,
      línea por línea, a 390×844, y una parte a 360×640 y 820×1180. En apaisado no cambió ningún píxel.
- [x] Un dibujo que llega al borde del lienzo sigue de largo: con la cámara, los planetas de los capítulos 1
      y 2 terminaban en un corte recto.
- [x] Un CSS con `transform` sobre un `<g transform>` de SVG borra su lugar. En el capítulo 2, los dos varados
      saltaban fuera de su planeta justo cuando Remache los nombra, también en escritorio. Se anima
      `translate`, y se buscó lo mismo en las 15 escenas.
- [x] La mano de «Muéstrame» no tapa la palabra que toca ni la del botón de al lado: elige desde dónde
      entrar según las letras que hay alrededor (`apoyoDeLaMano`). Medido en las diez páginas de los
      capítulos 1 y 2, a 390×844 y 1663×875: a lo sumo roza una letra.

## La base (ADR 0045)

- [x] (2026-12-23) Con dos obras, las naves vuelan sobre la bandera y no al costado: ahí tapaban el cartel
      del mercado. Miradas a 1663×875, 3396×1355 y 390×844.
- [x] (2026-12-23) Entre una pantalla de noche y otra no aparece la hoja crema de abajo: al irse la base
      queda su cielo (`telon`) hasta que abre la cinemática.
- [x] (2026-12-23) Lo que está dibujado en el SVG y lo que es HTML encima se van juntos: Remache bajaba más
      rápido que el suelo que pisa. Los dos usan el alto de la ventana (`--baja`).
- [x] (2026-12-23) En el teléfono las dos placas de código van escalonadas: lado a lado se pisaban. Y la
      bandera entra entera con una sola obra.
- [x] (2026-12-23) El número de la tesorería llega con su caja: aparecía escrito en el aire. Sin caja ni
      ventana va claro, porque atrás tiene la noche.
- [x] (2026-12-23) Una parte salteada es punteada entera: la manivela conservaba su violeta.
- [x] (2026-12-23) En la barra del teléfono una deuda es «-3»: «Debes 3» partía el título en tres renglones.
- [x] (2026-12-24) Con tres obras la base entra entera en 390×844 y en 844×390: la tesorería y la baliza se cortaban
      a los costados y los códigos se pisaban. Todo se achica junto, y las placas van en dos filas (teléfono) o el
      mercado queda sin código (acostado).
- [x] (2026-12-24) Cada obra que lee la tesorería tiene su hilo, y la moneda corre por todos: con uno solo, la baliza
      parecía encenderse porque sí.

## Construir el planeta (ADR 0048)

- [x] (2026-12-26) Lo construido se dibuja con las mismas funciones en los tres lugares donde se ve: la pantalla de
      construir, la base quieta y el vuelo. La línea del suelo cambiaba de grosor donde empezaba lo construido. Se
      mira ampliado el borde donde se juntan.
- [x] (2026-12-26) Entre dos pedazos del suelo no se ve la costura: cada uno mide píxeles enteros y pisa un poco al
      de al lado. Mirarlo girando, no solo quieto.
- [x] (2026-12-26) La nieve, la roca y la arena se afinan hacia los bordes: terminaban en un corte recto. En una
      cuesta empinada se miden a través de ella, o quedan en un hilo.
- [x] (2026-12-26) El suelo baja hasta lo más ancho del planeta: en una pantalla alta se veía el cielo por las dos
      esquinas de abajo.
- [x] (2026-12-26) Con el dedo no hay un botón que quede encendido después de tocarlo: el `:hover` va dentro de
      `@media (hover: hover)`.
- [x] (2026-12-26) El precio va arriba de la mano, y más arriba si es un dedo: lo tapaba.
- [x] (2026-12-26) El cartel de lo que apareció solo va debajo de eso, en el suelo. Si no hay lugar (el teléfono
      acostado) va al cielo: tapaba el puente del que hablaba. Con el teclado, sale debajo de la mano del teclado.
- [x] (2026-12-26) Las monedas que se devuelven están en el acto. Las que se ganan se cuentan de a una; al deshacer,
      el número quedaba atrasado.
- [x] (2026-12-26) Al volver de construir, la base ya está en su lugar: giraba otra vez desde el principio, y con el
      movimiento reducido el verde se fundía.
- [x] (2026-12-26) Al volver tampoco se caen otra vez los edificios ni cambian sus números: la caída es solo de cuando
      se construyen. Mirar los primeros 300 ms cuadro por cuadro: la foto del final no lo muestra.
- [x] (2026-12-26) Con el mouse no queda un anillo de foco alrededor del botón por el que se entró: el foco vuelve a él
      solo si se salió con el teclado, y si no, al título. `:focus-visible` no alcanza para saberlo, porque sigue
      encendido después de un foco puesto por código.
- [x] (2026-12-26) Un cartel no sobrevive a lo que cuenta: al deshacer el puente, «Este puente no lo puso nadie» se
      va con él.
- [x] (2026-12-26) Un cartel sale por lo que acaba de pasar, no por lo que ya había: «la casa se enteró» salía al
      plantar, porque la casa estaba sobre el agua desde que se levantó.
- [x] (2026-12-26) Lo construido no se pinta donde van los edificios: al lado de una loma, la franja de suelo tapaba
      el pie de la baliza en la base quieta. Mirar ampliado el edificio de cada punta.
- [x] (2026-12-26) Lo que se mide por el camino corto del anillo se da vuelta después de medio planeta: un lago muy
      largo se quedaba sin arena en las orillas. Medir desde el medio.
- [x] (2026-12-26) Un arrastre no encima el mismo sonido: al borrar un camino sonaban 62 «pff», hasta 13 a la vez. Contar
      los `AudioBufferSourceNode` que arrancan en cada gesto; una captura no lo muestra.
- [x] (2026-12-26) Tocar entre los pilotes de una casa le suma un piso: decía que ahí no entraba otra.
- [x] (2026-12-26) La nave no atraviesa las montañas, la sombra cae sobre el suelo que hay y el pasto sube con él.
- [x] (2026-12-26) Un loop propio que casi no para usa su reloj (`crearMotor`) y no el compartido: en el compartido,
      cada mascota dormida atrás de la pantalla se volvía a escribir en cada cuadro (2500 atributos por segundo).
      Medir con un `MutationObserver` de atributos fuera de la pantalla: cero.
- [x] (2026-12-26) El primer gesto cae donde se toca aunque la pantalla recién se abra: usaba la cámara de antes de
      medir la ventana.

## El vuelo entre planetas (ADR 0046)

- [x] (2026-12-24) El planeta al que se llega tiene sus cosas, con la tinta y el volumen de las obras de la
      base: la primera versión tenía figuras lisas y parecía de otro juego.
- [x] (2026-12-24) La nave no aterriza sobre lo que está parado en el planeta, y Angie espera al lado o
      flotando más arriba. Probado llegando desde −90° a 90°, a tres velocidades. Angie elige su lugar una
      sola vez: al buscarlo mientras las naves frenaban, les pasaba por encima.
- [x] (2026-12-24) Un planeta lejano es un dibujo aparte, con tinta gruesa y sin detalles: el de cerca,
      achicado, era ruido. Sus loops se frenan mientras está lejos.
- [x] (2026-12-24) El horizonte no corta al planeta lejano: un pedazo verde detrás del suelo no se leía como
      la base. Sólo se pone cuando se vuela hacia el otro lado.
- [x] (2026-12-24) El cielo toma el color del planeta al bajar (violeta en el 2, coral en el 3). Antes la
      llegada era la misma noche de siempre.
- [x] (2026-12-24) La antena y las patas del platillo van claras sobre su tinta: oscuras se perdían contra
      la noche.
- [x] (2026-12-24) Con el teléfono acostado no hay lugar arriba de las naves, y la pista de cómo moverse va
      abajo: las tapaba.
- [x] (2026-12-24) Angie no queda detrás de la caja de diálogo: se corre a donde se la ve, esté la caja abajo
      (escritorio) o arriba (teléfono). Pasaba al subir derecho en vez de seguir las luces.
- [x] (2026-12-24) Las pausas de armar la escena pasan antes de entregar la nave, detrás del dibujo quieto.
      Lo que se pinta de ensayo no se ve: quedaban fantasmas del texto y de la pista en el cielo.
- [x] (2026-12-24) Las clases de estado van en la hoja que cambia y no en la raíz: en la raíz, cada una
      recalculaba el dibujo entero y frenaba el teléfono.
- [x] (2026-12-24) Lo que se ensaya detrás del dibujo quieto se guarda en su lugar **antes** de entregar la nave. El
      loop duerme hasta que alguien vuela, y una balanza quedaba dibujada encima de la base. En `/vuelo/4` no se
      veía: apareció cerrando el capítulo de verdad.

### Las balanzas y los gemelos (ADR 0047)

- [x] (2026-12-24) La pesa que da la respuesta de la charla se engancha siguiendo a Angie, aunque se corte la curva.
      La otra queda a un costado: estaban tan juntas que se enganchaba la equivocada, o ninguna.
- [x] (2026-12-24) La cámara encuadra la balanza mientras contesta, dentro de lo que deja libre la caja de diálogo:
      en el teléfono acostado le tapaba el código.
- [x] (2026-12-24) Una balanza va delante de los planetas lejanos, y el planeta al que se baja, delante de ella: la
      base, de lejos, le tapaba un platillo.
- [x] (2026-12-24) Los gemelos se ven siempre de a dos, también en vertical: el segundo quedaba afuera y era un
      planeta más.
- [x] (2026-12-24) Se aterriza bien en los dos: demasiado juntos, el de al lado frenaba la bajada.
- [x] (2026-12-24) El hilo del que cuelgan los platillos es claro: con la tinta de siempre se perdía contra la noche,
      y las pesas parecían flotar.
- [x] (2026-12-24) El halo punteado pide que la enganchen y se apaga al colgarla: si seguía, parecía que faltaba algo.
- [x] (2026-12-24) Las balanzas se ubican según cuánto dura la charla, no en un punto fijo: en inglés dura menos, la
      última quedaba fuera del camino y el viaje no arrancaba. Un viaje nuevo se vuela también en inglés.
- [x] (2026-12-24) Una balanza que no está en pantalla no se dibuja: costaban un 8 % de cada cuadro en el celular.
