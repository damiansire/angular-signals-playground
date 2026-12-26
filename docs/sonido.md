# Sonido y música: requisitos

Lo que tiene que cumplir todo lo que suena en la app. Sirve para la revisión de sonido que vamos a
hacer más adelante: cada requisito dice dónde vive, así se puede comprobar de oído y en el código.

La plomería (un solo contexto, nada tira) la decidió el
[ADR 0002](./adr/0002-capa-de-juego-cinematicas-partida-y-sonido.md), cuando todo era sintetizado. Acá van los requisitos de
**qué** suena y **cómo se tiene que sentir**.

## Reglas para toda la app

1. **Lo grabado manda: voces, música de fondo y efectos; lo sintetizado queda de respaldo**, sin archivos ni red (`libs/sonido.ts`).
   Las voces de Gemini (prólogo, cinemáticas, hojas del viaje, colina y lore) se bajan como mp3 ([`voces.md`](./voces.md),
   [ADR 0022](./adr/0022-el-prologo-habla-con-voces-grabadas.md)); sin ellas, la línea habla con blips, salvo el viaje, los
   pensamientos y el narrador, que quedan callados. La música de fondo está grabada con Lyria ([`musica.md`](./musica.md),
   [ADR 0032](./adr/0032-la-musica-de-fondo-es-grabada.md)); sin ella, la escena queda en silencio. Los efectos son grabaciones CC0 ([`efectos.md`](./efectos.md),
   [ADR 0036](./adr/0036-los-efectos-de-sonido-son-grabados-cc0.md)); si la grabación no está lista, suena el sintetizado de antes.
   Los del planeta de Angie se generaron con Lyria y no tienen sintetizado: si no llegaron, esa vez no suenan.
2. **Nada depende de que suene.** Sin Web Audio, con el sonido apagado o si el audio se rompe, todo
   sigue igual y en silencio.
3. **Un solo interruptor.** Apagar el sonido en cualquier botón lo apaga en todos, y la preferencia
   se guarda (`signals-sonido`). Debajo hay otro, solo para los efectos (2026-12-21, Damian:
   «agrega una opcion para desactivar efectos de sonido»): apagados, siguen la música y las voces.
   Está al lado del sonido en la colina y en la barra del prólogo, y en la radio de `/music`; se
   guarda aparte (`signals-efectos`). Los efectos salen por su propio bus (`salidaDeEfectos()`), así
   que un bucle que ya suena (el zumbido del prólogo, la estática de la colina, el viento de la caída)
   se calla con el botón. La prueba de los auriculares no es un efecto: sigue sonando.
4. **Si se prende tarde, la música entra ahí.** Una música que estaba esperando sin sonido empieza
   cuando lo prenden. Un efecto que ya pasó no se dispara tarde.
5. **Pestaña oculta, silencio.** El audio se congela y vuelve con la pestaña. La excepción es la
   radio de `/music` (2026-12-21, Damian: «se corta el audio al cambiar de pestaña»): ahí la
   música es lo que se vino a buscar, así que mientras suena sigue sonando desde otra pestaña
   (`seguirConLaPestanaOculta`). Si se la pausa, vuelve a la regla.
6. **Silencio al acertar** (ADR 0002): resolver algo no suena a premio.
7. **Un mismo mundo, una misma tonalidad.** La colina, la despedida y el prólogo están en re menor:
   pasar de una escena a la otra no se oye como un corte.
8. **Nada sostenido que canse.** Un sonido de tensión (zumbido, estática) es para un momento corto.
   Donde quien mira se queda un rato (leyendo, esperando, jugando) va música, y la música no se
   repite idéntica de forma que se note.
9. **Entradas y salidas con fundido.** Ningún sonido sostenido entra ni se va de golpe: chasquea y
   sobresalta.
10. **La voz siempre arriba de la música** (2026-12-18, [«La voz sobre la música»](#la-voz-sobre-la-música)):
    mientras suena una voz grabada, la música se agacha 11 dB y vuelve despacio cuando termina.

## Por momento

| Momento                     | Qué suena                                                                                                                | Requisitos                                                                                                          | Dónde                                            |
| --------------------------- | ------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------ |
| La colina, esperando        | El tema de Angie, grabado: canción de cuna en re menor con cajita de música                                              | Melancólica; Angie la escucha en sus auriculares; vuelve en el último cuadro                                        | `musica-de-la-colina.ts`, `musica-de-fondo.ts`   |
| La caída de Angie           | Aplasta, salto, estrella, chispas, viento de las nubes y choque, grabados (2026-12-17); amanecer y silbido, sintetizados | Ver abajo                                                                                                           | `aviso-auriculares/sonido-de-la-caida.ts`        |
| La lamparita                | Radio: estática, chasquidos y el silbido del dial, grabados (2026-12-17)                                                 | Va antes de hablar, para que el comienzo respire; se apaga cuando Angie empieza a pensar                            | `ruido-de-radio.ts`                              |
| Las ondas del sol           | Un tono grabado que cae por anillo (2026-12-17)                                                                          | Dos rachas de cuatro, sin bucle: ver abajo                                                                          | `ruido-de-radio.ts`                              |
| La despedida de Angie       | Un tema grabado (2026-12-17): tranquilo, con algo que se viene; y un golpe al volverse luz                               | Sigue igual a través de los dos pensamientos (los pasa quien mira); al volverse luz, el golpe sube y el tema se va  | `musica-del-presentimiento.ts`                   |
| La cinemática del lore      | `colina-c` grabado; al girar hacia casa, el tema de casa. Los golpes, grabados                                           | Ver abajo                                                                                                           | `lore-inicial/lore-inicial.ts`                   |
| El prólogo                  | Un tema grabado por tramo y, encima, el zumbido, tirones, vuelta, pop, disparos, salto, bala y choque, grabados          | El zumbido crece al acercarse la anomalía; el acorde final es un golpe musical; cada golpe suena una sola vez       | `prologo-anomalia.ts`, `musica-de-fondo.ts`      |
| El manual de a bordo        | Música para estudiar (2026-11-11), grabada desde el 2026-12-17                                                           | Ver abajo                                                                                                           | `musica-del-manual.ts`                           |
| Las hojas del viaje         | Un tema grabado por arco (2026-12-17): I, II y III                                                                       | Debajo de las voces; empieza en la cinemática del capítulo y sigue de una hoja a la otra del mismo arco             | `musica-de-fondo.ts`                             |
| La revelación y la salida   | Un tema grabado para cada una (2026-12-17)                                                                               | La revelación sale del tema de Angie; al quedar el último cuadro, vuelve el tema de la colina                       | `musica-de-fondo.ts`                             |
| El taller de las naves      | Sigue el tema que venía sonando; probar suena `toque` y comprar, `pop` (2026-12-20)                                      | Sin sonido de premio: las monedas se cuentan calladas (ADR 0039)                                                    | `taller/taller.component.ts`                     |
| La base                     | Sigue el tema que venía sonando; viajar suena `toque` (2026-12-23)                                                       | Sin sonido de premio: la obra se levanta y las monedas se cuentan calladas (ADR 0045)                               | `base/base.component.ts`                         |
| Construir el planeta        | Sigue el tema; `amasa` la tierra, `charco` cuando entra el agua, `pop` una casa, `pff` al borrar (2026-12-26)            | Suena lo que hace la mano, nunca un premio; lo que no alcanza, un `chasquido` grave (ADR 0048)                      | `construir/construir.component.ts`               |
| El vuelo entre planetas     | Sigue el tema; las voces del capítulo, `aterriza` al posarse y, camino al 4, `onda` o `chasquido` (2026-12-24)           | Las mismas líneas y voces de la cinemática; esperan si la nave flota, y ninguna se corta (ADR 0046)                 | `vuelo/vuelo.component.ts`                       |
| La radio                    | Cambia la emisora del momento (2026-12-17)                                                                               | Ver abajo                                                                                                           | `radio/radio.ts`                                 |
| Las voces grabadas          | La voz de Gemini de cada personaje (2026-11-12, español neutro)                                                          | Reemplaza a los blips donde hay grabación; si no llegó o no entra en la ventana, blips; la línea dura lo que su voz | `libs/sonido.ts`, `voces-grabadas.ts`            |
| Las voces de los personajes | Blips con un timbre por personaje                                                                                        | Se distingue quién habla sin leer; la misma frase suena siempre igual; nunca sigue hablando cuando el texto se fue  | `libs/sonido.ts` (`PERFILES`, `planDeBlips`)     |
| Las cinemáticas             | El tema de su arco; toque, beats y transmisión grabados; título y cierre, golpes musicales                               | Todo grabado desde el 2026-12-17                                                                                    | `cinematica.component.ts`, `efectos-grabados.ts` |

## El manual de a bordo

Pedido de Damian (2026-11-11): mientras se lee el manual, seguir con el sonido de la atracción "es
cansador"; tiene que haber otra música, "compatible con el estudio".

- [x] Con el manual abierto, el zumbido de la anomalía se va con un fundido (1,2 s) y vuelve igual
      al cerrarlo.
- [x] Suena una música propia mientras el manual está abierto, en el prólogo. Se apaga con un
      fundido al dejar la hoja. (Suelto, desde la bitácora, ya no se abre: se retiró con ADR 0021.)
- [x] Es música para estudiar, sin una melodía que se pegue: desde el 2026-12-17, un lo-fi muy suave
      grabado (`manual-b`), elegido de oído por Damian.
- [x] Cambia de ánimo sin cambiar de mundo: fa mayor, vecina del re menor del resto.
- [x] Más baja que la música de la colina.
- [ ] **A revisar de oído:** que se pueda leer un rato largo sin que moleste, y que el paso del
      zumbido a la música (y de vuelta) se sienta natural.
- [x] Es solo del manual de a bordo (decidido con Damian el 2026-11-11): las hojas de las etapas
      del viaje y el árbol de Signal Space no la llevan.

## La banda sonora grabada y la radio

Pedido de Damian (2026-12-17): que Claude se haga cargo de la música, como la que hizo con Lyria para
otro proyecto. Eligió de oído un tema por momento, y propuso que el resto quede en una radio dentro de
la partida, para que quien juega cambie la música de ese momento y se le explique la primera vez.

- [x] Un tema por momento: colina (y el epílogo), manual, un tema por arco del viaje y la salida.
- [x] Bucles sin costura, en frases enteras de cuatro compases, masterizados parejos y debajo de las
      voces.
- [x] La radio pasa a la emisora siguiente del momento con un fundido y la recuerda por momento; la
      primera emisora es la que eligió Damian.
- [x] La primera vez que suena el manual, un globo junto a la radio dice para qué es, y no vuelve.
- [x] Con el sonido apagado la radio no se ve y no se baja ninguna música.
- [x] (2026-12-17) Música en toda la historia: Damian esperaba «música de fondo acorde a todo lo que
      sucedía». Suman la despedida, los cinco tramos del prólogo, la revelación y el tema del arco debajo
      de cada cinemática, elegidos de oído.
- [x] (2026-12-17) «Todo lo que teníamos antes que era sintetizado, la música y sonidos, cámbialos»:
      la música y sus golpes (título y cierre de las cinemáticas, volverse luz, el acorde final) son
      grabados. Los efectos, también: Lyria hace música y no efectos, así que son grabaciones CC0
      (Kenney y BigSoundBank), elegidas de oído por Damian dentro de la escena real (ADR 0036).
- [ ] **A revisar de oído:** el volumen de cada momento contra las voces, y que no se note la vuelta
      de cada bucle (la de `colina-a` es la más difícil: piano libre, sin pulso marcado).

## La caída de Angie

Pedido de Damian (2026-12-17): después del toque en el aviso de auriculares, el tramo en que la
estrella se mete entre las nubes y viaja al planeta no tenía ningún sonido. Eligió de oído una
maqueta tramo por tramo, todo sintetizado.

- [x] Cada tramo suena: el salto (un «bup» al aplastarse y un tono que sube), el paso a estrella
      (arpegio de cajita, el timbre de la prueba, y un brillo), el vuelo (quinta abierta re-la y el
      silbido de la estrella que sube y cae con ella, con chispitas), las nubes (un soplo por nube,
      del lado por donde se va), el choque (golpe grave y campana re-la-re) y el amanecer (acorde
      re-mi-la que crece con el sol, y tres notas de cajita).
- [x] Sincronizado con el reloj de la caída, no con el del audio: cada golpe suena una sola vez
      cuando el reloj pasa por su momento, y lo que dura sigue al cuadro que se dibuja. Si un cuadro
      tarda, el sonido espera con el dibujo.
- [x] En las notas que comparten la prueba (re mayor) y la colina (re menor): re, mi, sol y la.
- [x] Empalma con el tema de la colina: la música se baja al empezar la caída, y el acorde del
      amanecer se va en el mismo tiempo en que ella entra (`ENTRA_UN_MOMENTO`).
- [x] Con el sonido apagado no suena nada ni se baja la música; con movimiento reducido no hay
      caída, y tampoco su sonido.
- [x] (2026-12-19) «Las nubes duran muy poco tiempo, me gustaría que te metieras más ahí»: la
      cámara frena al entrar en las nubes (`vueloDeLaCaida`, hasta el 40 % de su paso) y son siete en
      vez de cinco; se ven más de 1,6 s en vez de 0,9 (con test), y la caída dura 4,9 s en vez de 4,3.
      El sonido sigue al mismo reloj del vuelo: el viento de las nubes dura lo que ellas.
- [ ] **A revisar de oído:** el volumen de cada tramo contra la prueba y contra el tema de la
      colina, y el viento de las nubes, que quedó sutil como en la maqueta.

## Las ondas del sol

Pedido de Damian (2026-12-18): las ondas, con su sonido, un poco al comienzo; después habla Angie, y
cuando llega el mensaje de ellos vuelven, como una transmisión. «Lo importante es que cuando Angie
hable, el pip en loop de fondo se calle para que no la opaque».

- [x] Dos rachas de cuatro anillos, cada uno con su tono: una al prender la radio, antes de que
      Angie piense (`T.sintonizar` cubre los cuatro), y otra con el mensaje del sol. Nunca en bucle.
- [x] Mientras Angie piensa o contesta, ningún anillo suena.
- [x] (2026-12-19) La radio entera (estática, chasquidos y dial) se apaga con un fundido de 0,8 s
      cuando Angie empieza a pensar. El 2026-12-18 («bajala») bajaba a un cuarto, y se seguía oyendo
      durante «Así que… Ellos ya están aquí…» («se sigue escuchando el sonido de radio difusa»). La
      radio ya no tiene nivel intermedio: sólo se apaga (con test).
- [ ] **A revisar de oído:** si la voz del sol, sin estática antes, todavía se siente como una
      transmisión que llega.

## Los pensamientos de la colina

Pedido de Damian (2026-11-12): en el sitio publicado, partes sin voz, por ejemplo "Así que… Ellos
ya están aquí".

- [x] Los dos pensamientos de Angie en la colina suenan con su voz grabada (grupo `colina` de
      [`voces.md`](./voces.md)), dichos para adentro.
- [x] Sin la grabación quedan callados, como antes: nada de blips en un pensamiento.
- [ ] **Quedan sin voz a propósito:** el "¡Ahhhh!" de toda la tripulación en el prólogo
      (`anom-grito`, blips) y la práctica del carrito, que no tiene sonido.

## La cinemática del lore

Pedido de Damian (2026-12-18): una cinemática del lore «realmente creativa» entre la colina y el
prólogo ([lore-inicial](./historia/lore-inicial.md)).

- [x] Debajo suena `colina-c` («Orquesta del atardecer»): agridulce, en re menor como la colina y el
      prólogo, y ya grabada, así que no gasta crédito. Entra con un fundido mientras se va la de la
      despedida.
- [x] Cuando las cuatro giran hacia casa entra el tema de casa (`casa`) con el cruce de siempre, y
      sigue sin corte en `casa-volver`: el prólogo pide el mismo momento y no lo reinicia. Saltear la
      cinemática hace lo mismo.
- [x] Cada golpe suena una vez, cuando el reloj lo cruza, y uno que ya pasó (retomar, saltar) no
      suena tarde.
- [x] (2026-12-19) Defecto resuelto (Damian: «un sonido horrible de fondo, como de viento», de «Desde
      entonces, viven en una flota…» a «Esta vez tampoco lo encontraron»): el latigazo hacia la flota
      tocaba entero el bucle de viento de las nubes (10 s, a volumen pleno). Ahora es un soplido de
      0,7 s. Regla para toda la app: un efecto grabado para sostenerse (`zumbido`, `estatica`,
      `viento`, `EFECTOS_SOSTENIDOS`) tocado como golpe siempre se corta con un fundido (0,8 s si la
      escena no dice cuánto; con test).
- [x] Pestaña oculta: se congela y calla; vuelve al volver.
- [x] (2026-12-21) La radio de `/music` sigue sonando con la pestaña oculta; el juego no.
- [x] (2026-12-18) El narrador habla con su voz grabada (`es-419-csagent-9`, elegida de oído por
      Damian; [`voces.md`](./voces.md)). Usa `decirGrabada`, sin blips: un narrador en blips sonaría
      a otro personaje.
- [ ] **A revisar de oído:** las once líneas del narrador dentro de la cinemática, sobre todo cómo
      dice «Zone.js» y «skills».
- [ ] **A revisar de oído:** si `colina-c` es la música del lore o hace falta una propia, y el
      volumen de los golpes contra la música.

## Angie vuelve de la luz, en el prólogo

Cambio del 2026-12-21: Angie ya no aparece de golpe en el choque, vuelve de la luz en que se fue de
la colina. Los golpes siguen siendo los que Damian eligió de oído; cambia cuándo suenan.

- [x] Cuando la trenza de luz se cierra en un punto suena `brillo`, el de la estrella de la caída.
- [x] El `choque` suena cuando se prende su lamparita y la onda empuja a las naves, no antes.
- [ ] **A revisar de oído:** que `brillo` se oiga debajo de «¿Quién eres?» y que el golpe, un segundo
      después, no se sienta tarde.
- [x] (2026-12-21, Damian: «saca el efecto de sonido como a lata cuando agarra la taza») En la ventana
      de `/music`, Angie toma de la taza sin sonido: el `sorbo` de Lyria sonaba a lata. Sigue sonando
      en el desayuno del planeta.

## El vuelo entre planetas

Pedido (2026-12-24, Damian): que las líneas del capítulo suenen mientras se vuela, con el mismo texto y las
mismas voces, sin gastar crédito.

- [x] (2026-12-24) Suenan todas y en orden en los dos tramos, a toda velocidad y despacio: el camino dura lo
      que dura la charla. Se comprobó que cargan y cuándo empiezan, no de oído.
- [x] (2026-12-24) Volar no suena: un motor de fondo taparía las voces.
- [x] (2026-12-24) Camino al capítulo 4, la balanza contesta con un efecto que ya existía: `onda` cuando avisa a
      todos y `chasquido` cuando la pesa es igual y nadie se entera. Es respuesta, no premio.
- [ ] **A revisar de oído:** que `aterriza` no tape el final de la última línea, y que `onda` y `chasquido` no
      tapen la línea que suena mientras la balanza contesta.

## La voz sobre la música

Pedido (2026-12-18, con el sí de Damian a las propuestas de
[lecciones de anime-what-if](./historia/lecciones-de-anime-what-if.md), L11): que la voz quede
siempre 15 dB o más arriba de la música, y que la música se agache cuando alguien habla, con el
perfil de charla de El Borrador (D-236: release de ~900 ms, para que no bombee en las pausas).

- [x] (2026-12-18) **Medido con ebur128.** La música está masterizada a −20,5 LUFS y suena a 0,22–0,32
      (−30 a −33,6); las voces grabadas van de −26,4 LUFS (los pensamientos de la colina) a −14 (el
      prólogo), con +0,8 dB de `VOLUMEN_GRABADA`. Sin agachar, el narrador del lore quedaba ~8,5 dB
      sobre `colina-c`, y la colina, ~5: por debajo de los 15 que pide L11.
- [x] (2026-12-18) **La música tiene su bus** (`salidaDeMusica()` en `libs/sonido.ts`): la de fondo, la
      de la colina, la del manual y la del lore. Los golpes musicales y los efectos siguen en la
      salida común: no se agachan.
- [x] (2026-12-18) **Cada voz grabada la agacha −11 dB** (entra en 120 ms, vuelve en ~900 ms desde que
      termina la voz). Con eso, la voz más baja (la colina) queda ~16 dB arriba de la música, el
      narrador ~19 y el prólogo 21 o más. Entre dos líneas seguidas casi no sube.
- [ ] **A oír, Damian:** la colina con su radio y sus pensamientos, el lore entero y el acto «casa»
      del prólogo. Si en el prólogo la música desaparece de más (sus voces son las más fuertes),
      el agache puede ser por voz en vez de fijo.

## Para la revisión

Al revisar el sonido, por cada momento de la tabla: escucharlo entero con sonido, apagarlo y
prenderlo a mitad de camino, ocultar la pestaña y volver, y quedarse en él más tiempo del que
dura su bucle. Lo que falle se anota acá, con fecha, junto al requisito que rompe.
