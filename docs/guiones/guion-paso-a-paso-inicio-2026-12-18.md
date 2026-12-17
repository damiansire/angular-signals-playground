# Guion paso a paso: el inicio (del aviso de auriculares hasta que Angie se va al sol)

![Angie en cada momento del inicio](./angie-inicio-momentos-2026-12-18.jpg)

_La hoja de arriba muestra a Angie en 40 momentos del tramo, con su cara en cada uno. Son capturas del juego real, no dibujos aparte._

## Cómo se hizo

Leyendo el código, no jugando. Tres lectores se repartieron el aviso, la colina y la salida, y después lo comprobé contra capturas del juego andando. Las capturas se hicieron con un build congelado de **`af2d2f4`** (master del 2026-12-18), manejado con Playwright con clics reales y un screencast de CDP para los momentos rápidos. Lo que no pude confirmar va marcado _(no lo pude confirmar)_.

- **El tramo:** desde que se abre la página hasta que Angie se desarma y su luz entra al sol. Lo que viene después (en `af2d2f4`, el prólogo; en el árbol de trabajo de hoy, el lore inicial, que está en obra) queda afuera.
- **Los números de línea:** los textos dicen «342e539» cuando citan ese commit. Entre `342e539` y `af2d2f4` sólo cambió el final de la disolución en `inicio-angie.ts` (el viaje al sol), así que en ese archivo las líneas después de la 381 se corrieron unas decenas. Los demás archivos no cambiaron.
- **Los textos** salen de `node scripts/guion.mjs --desde colina --hasta colina`. Las cuatro líneas de la colina tienen voz grabada, y el aviso no tiene voz.

## Lo más importante que apareció

1. **Angie pone cara de susto justo cuando más tendría que verse tranquila.** Hay dos lugares, y los dos se ven en las capturas (momentos 13 y 23 a 28 de la hoja):
   - **«Continuar sin sonido»:** pierde la sonrisa y el rubor y queda con la boca en «o», porque esa salida no llama a `sonreir()` (`aviso-auriculares.component.ts:436-441`).
   - **Al tocar Entrar en la colina:** pasa de la boca triste con rubor a la «o» sin rubor, porque `vidaPropia` pasa a `false` y la boca y el rubor cuelgan de `mv--viva` (`mascota-viva.component.css:33-42`, `197-207`). Así presiente, oye al sol y le **responde con voz sin mover la boca**, y recién sonríe en «La hora ha llegado».

   El propio código dice que esa «o» se lee como asombro o susto (`mascota-viva.component.html:453`).

2. **Si pasas los globos con el teclado, la lamparita se queda flotando sola cuando Angie ya se fue.** Al usar Enter o Espacio, el botón invisible de la lamparita queda con `:focus-visible`. Se ve entonces un óvalo negro (el anillo de foco) alrededor de la lamparita durante toda la charla, y su halo dorado sigue prendido después de que ella se disuelve, en el cielo oscuro y hasta lo que viene después. La regla `.ini__angie:has(.ini__foco:is(:hover, :focus-visible)) .ini__aura::before` le gana a la que la apaga al salir (`inicio-angie.css:480` contra `:453`). Lo vi en las capturas: con el mouse no pasa, con el teclado sí.
3. **Con movimiento reducido, quien pasa el aviso no queda contado en las estadísticas.** Sólo `anochece` llama a `medicion.alPasarElAviso()` (`integrada-vista.component.ts:228-229`), y sin caída el aviso va directo a `llegar()`, que no lo emite (`aviso-auriculares.component.ts:594-597`, `721-727`). Además la prueba «izquierda, derecha, ¡listo!» suena con el aviso ya cerrado, encima de la colina, sin nada en pantalla.
4. **Si entras tocando el cielo o el pasto, Angie se queda mirando al frente durante toda la despedida, no al sol.** El toque de entrar también es un «impacto»: `alImpacto` le vuelve los ojos a (0, 0) a los 900 ms y no al reposo de sentada, y nada vuelve a llamar a `calmar` (`mascota-viva.component.ts:628-632`). Entrando por la lamparita o con «Haz click…» no pasa _(lo leí; no lo capturé)_.
5. **Tocar a Angie cuando ya está el llamado hace dos cosas a la vez:** dice su palabra (en la captura, «¡mis pies!») con la sacudida, y además arranca la despedida, porque el clic sube hasta `alClic` y abre la entrada (`342e539 inicio-angie.ts:829-835`).
6. **Hay un toque «muerto» en cada globo con voz.** El primer toque mientras la voz sigue sólo completa el globo (ya estaba escrito) y hace aparecer el triangulito. Recién el segundo pasa y corta la voz (`queHaceElToque`, `342e539 inicio-angie.ts:931-945`). Es a propósito, pero se puede leer como que no respondió.

## Cómo fluye el aprendizaje

- **No hay nada de signals en todo el tramo, y está bien que así sea:** es la presentación de Angie y del mundo. Lo único que se «aprende» es si tus auriculares están bien puestos (izquierda, derecha, los dos).
- **La primera decisión llega al toque:** tomar los auriculares o seguir sin sonido. Después, en la colina, lo único que se puede hacer es mover el mouse, tocarla o tocar para entrar. Desde Entrar hasta el sol son **5 toques de «pasar»** (presiente, el sol, la respuesta, la luz y decide) y unos 25 a 30 s sin ninguna elección.
- **Hay mucho «sólo mirar» seguido:** la caída del aviso (6,9 s), el alba (unos 2,6 s), la espera (hasta que tocas) y la disolución con el viaje al sol (3,3 s más el destello). La espera es libre y se puede jugar con Angie, así que no pesa. La caída y la disolución no se pueden saltear.
- **La charla con el sol adelanta el prólogo:** «Esto es demasiado caótico» y «Supongo que sí… / Desde su perspectiva…» vuelven a sonar casi iguales dentro del prólogo (`dentro-caotico`, `voz-supongo`). En la colina la primera la dice el sol por radio (con la voz del capitán) y la segunda Angie. En el prólogo, el capitán y «la voz», que es ella. ¿Es el eco buscado del bucle de Angie? Vale confirmarlo contra `docs/historia/`.
- **Continuidad:** Angie sale como estrella del aviso, cae en la piedra de su planeta, amanece, se despide y vuelve al sol como luz. No hay saltos ni teletransportes. Lo único que se corta es la cara: de sonrisa (aviso) a pena (colina), a «o» (charla) y a sonrisa (decide). La «o» es la que no parece buscada (punto 1).

## La hoja de Angie, momento por momento

| #     | Momento                                                                                    | Cara                                                                  |
| ----- | ------------------------------------------------------------------------------------------ | --------------------------------------------------------------------- |
| 1–4   | Aviso: llega, saluda, espera con los auriculares en alto, te los ofrece                    | sonrisa abierta con lengua y rubor; mira a los auriculares al ofrecer |
| 5–8   | Tomas los auriculares: vuelan a tus oídos, «Izquierda…», «…derecha», «¡Listo!» con saltito | sonríe (`mv--sonrie`), con la mano vacía en alto, volcada a cada lado |
| 9–12  | Se aplasta, salta, se enciende de rosa, se vuelve estrella y cae a su planeta              | sonrisa, encandilada                                                  |
| 13    | Variante «Continuar sin sonido»                                                            | **boca en «o», sin rubor**, con los auriculares grises en la mano     |
| 14–16 | Aterriza: sale de la luz sentada en la piedra, alba, espera                                | boca triste (raya), rubor, mira al sol                                |
| 17–21 | Ocurrencias: mira su lamparita, alrededor, lejos, balancea los pies, sigue al puntero      | igual, con cejas y mirada que cambian                                 |
| 22    | La tocas: «¡mis pies!»                                                                     | boca abierta y se aplasta                                             |
| 23–28 | Entrar, la radio del sol, presiente, oye al sol, responde, su luz viaja al sol             | **boca en «o», sin rubor**, mira al sol                               |
| 29    | Decide: «La hora ha llegado…»                                                              | sonrisa abierta y rubor                                               |
| 30–35 | Se prepara, cierra los ojos y levita, cristal, resplandor, llamas, sólo la cara            | ojos cerrados y sonrisa hasta apagarse                                |
| 36–40 | Tres cintas, suben, cruzan el cielo en arco, entran al sol y estalla el destello           | —                                                                     |

`expresion` (el input de `mascota-viva`) queda en `neutral` todo el tramo. La cara la deciden las clases: `mv--viva` (vida propia: sonrisa o pena con rubor), `mv--sonrie`, `mv--pensativa` (sentada en la colina) y `mv--ojos-cerrados`. Sin ninguna de ellas se ve la «o». Las cinco expresiones de `expresiones.ts` (`nostalgia`, `guia`, etc.) recién se usan en el prólogo.

## La coreografía

### Parte 1 · El aviso de auriculares (de noche)

_Rutas cortas de esta parte: `aa.ts` = `aviso-auriculares/aviso-auriculares.ts`, `aa.cmp.ts/.html/.css` = `aviso-auriculares.component.*`, `mv.ts/.html/.css` = `mascota-viva.component.*`._

#### Reglas que valen para toda esta parte

- **Es una sola pantalla de noche** que tapa todo (`aa.cmp.css:3-21`, `z-index: 20`): degradé azul noche → lila abajo, dos cortinas de aurora (verde arriba, rosa más abajo) que se mecen lento (17 s y 23 s), ~70 estrellas que titilan (4 s, desfasadas), las más grandes con destello en cruz, una estrella fugaz cada 11 s (la primera a los 3 s), dos lomas en silueta abajo con un filo rosa, y un velo que oscurece los bordes. La colina de atrás existe pero está oculta (`visibility: hidden`) e inerte mientras el aviso está (`aa.cmp.ts:231-243`).
- **Mientras llega el bundle** (el aviso es `@defer (on immediate)`, `integrada-vista.component.html:436` en 342e539) se ve un telón liso del mismo color (`.ini__telon`, l. 447).
- **El «pulso» de la música de Angie es mudo.** Antes del primer toque no puede sonar nada; igual hay un tiempo cada 800 ms (`TIEMPO_MS`, `escuchar.ts:28`), el primero a los 0,8 s del montaje (`aa.cmp.ts:263`). En cada tiempo la aurora se aviva y se apaga (más fuerte en el primero de cada 4) y una estrella grande destella (tres en el primero del compás) (`aa.cmp.ts:290-308`).
- **Las constelaciones son la tripulación:** el capitán arriba al medio y las naves A y B a los lados, en puntos y líneas punteadas tenues. A los 3,2 s (el tiempo 3) el capitán se «enciende» solo: sus líneas se marcan y su nave se dibuja en luz por un momento (3,2 s). Después, una cada 9 tiempos (7,2 s), en ronda: nave A a los 10,4 s, nave B a los 17,6 s… (`aa.ts:317-332`, `aa.cmp.ts:377-410`). Con mouse, pasar el puntero cerca de una la enciende, y las estrellas que roza echan chispas blancas, doradas o rosas (`aa.cmp.ts:314-341`).
- **Globo de Angie:** crema lila, sin borde, con cola hacia su cabeza; entra entero con un pop (de 0,6 a 1 de escala, 0,34 s) y se escribe letra por letra a 38 ms cada una (`TECLA_MS`), empezando a los 0,2 s; entre los dos renglones hay una pausa de 0,5 s. El segundo renglón va en negrita y en rosa fuerte. **No tiene voz** (`aa.ts:394-398`).
- **Tocar en cualquier lado = tomar los auriculares** (`aa.cmp.ts:427-433`), salvo «Continuar sin sonido» (sigue en silencio) y «Empezar de cero». Sobre Angie no hay toque propio: tiene `pointer-events: none` (`aa.cmp.css:426-429`); no se la puede tocar ni arrastrar acá. Enter también sirve: el foco arranca en el botón invisible de los auriculares (`aa.cmp.ts:246-248`).
- **El cursor es una mano en toda la pantalla** (`cursor: pointer`, `aa.cmp.css:17`).

#### Cómo es Angie en esta parte (lo que no cambia)

- **Dónde:** al centro de la pantalla, debajo del globo y arriba de la pista. Su cuadro mide `min(620px, 76vw, 40vh)` de lado (`aa.cmp.css:381-390`); se corre 4,5 % a la izquierda para que la cola del globo, su cabeza y la pista queden en un eje. Detrás, un halo rosa redondo que respira (3,2 s); a sus pies, una sombra fría azul oscura.
- **Cuerpo:** la mascota de Angular (el escudo-gema rosa/magenta), parada de frente, `expresion` = `neutral` (el aviso no la pasa: valor por defecto, `mv.ts:152`). Sin lamparita (`[conLamparita]="false"`, `aa.cmp.html:340`).
- **Lo que sostiene:** sus auriculares, colgando del puño por la vincha, en el lugar de la lamparita (`mvEnLaMano`, `aa.cmp.html:344-448`; el slot está dentro del grupo `#foco`, `mv.html:182-230`). El brazo que los sostiene es el de la **izquierda de la pantalla**, alzado en diagonal hacia arriba y afuera desde el hombro, con el puño por encima de la altura de sus ojos. Los auriculares cuelgan del puño como una U invertida, 1,35 veces más grandes que puestos y girados 12° hacia afuera del cuerpo: las dos copas rosas (con «L» y «R») quedan a la izquierda de su cuerpo, entre la altura del hombro y la cadera (medido en el CSS: x −4…28 %, y 51…74 % de su cuadro, `aa.cmp.css:732`). Alrededor: un brillo cálido-rosa (opacidad 0,25), cuatro chispitas que se prenden de a una (ciclo 2,6 s) y, mientras espera, una nota musical amarilla que sube de una copa y, 3,2 s después, de la otra (ciclo 6,4 s) (`aa.cmp.css:450-524`). El otro brazo (derecha de la pantalla) cuelga al costado.
- **Cara mientras espera:** ojos abiertos (dos óvalos negros verticales con brillo blanco arriba), cejas magenta en reposo, **sonrisa abierta** (boca oscura con lengua rosa) y **rubor** en las dos mejillas: lo pone la clase `mv--viva` que da `[vidaPropia]="momento() === 'esperando'"` (`aa.cmp.html:339`, `mv.css:197-207`). Parpadea con un ciclo de 6,7 s con doble parpadeo al final (`mv.css:155-178`) y respira (3,4 s).
- **Vida propia (sólo en «esperando»):** se balancea sobre los pies (5,3 s), el brazo de los auriculares sube y baja 4° (2,9 s) y los auriculares se mecen a destiempo (−0,6 s), el otro brazo se mece (3,7 s) (`mv.css:105-153`). Con mouse, **lo sigue con los ojos y gira apenas la cara y el cuerpo hacia el puntero** (`mv.ts:636-655`, rama `vidaPropia`). Cada 1,6–4,2 s se le «ocurre» algo (`ocurrencias.ts`): la primera, a los 0,9 s, es siempre **saludar**; después, al azar sin repetir: mirar su idea (mira arriba a la izquierda, a los auriculares, cejas arriba, los sacude), mirar alrededor (izquierda y después arriba a la derecha), cambiar el peso, un saltito, estirarse con bostezo (`mv.ts:723-823`).
- **`ofrecer()`** (`mv.ts:344-354`): impulso, no pose: el brazo de los auriculares sube un poco más, los auriculares se balancean en el puño, las cejas suben, la cara y los ojos se van hacia la izquierda (hacia los auriculares) y el cuerpo se inclina un poco hacia ese lado, con un aplastón chico. Los resortes la devuelven sola en menos de un segundo _(la duración exacta del gesto no la pude confirmar: depende de los resortes)_.

---

##### 1. El aviso de auriculares

_Dónde:_ la noche descrita arriba, a pantalla completa. Angie al centro con sus auriculares en alto; arriba, el globo; abajo, la pista y la salida. Con partida guardada, además, «Empezar de cero» arriba a la izquierda (ver variante C).

1. **Al llegar (sin tocar)** — _Se ve:_ la noche ya está; el globo hace pop (0,34 s) y desde los 0,2 s se escribe «Esto se escucha.» (14 letras, termina a los ~0,73 s). Debajo de Angie, en crema con sombra: «Haz click en ellos para activar el sonido» (en pantalla táctil: «Tócalos para activar el sonido», `aa.cmp.css:815-826`), y más abajo, chico y apagado, «Continuar sin sonido» (con hover se aclara y se subraya). _Pasa:_ el foco va al botón invisible sobre los auriculares, sin anillo (sólo aparece si se usa el teclado). A los 0,9 s Angie saluda; a los **1,23 s** empieza el segundo renglón, «¿Te presto mis auriculares?» (24 letras, termina a los ~2,14 s), y en ese instante Angie los ofrece (`aa.cmp.ts:265-268`). Después cada 6,4 s (a los 7,2 s, 13,6 s…) los vuelve a ofrecer (`aa.cmp.ts:281`). Pulso mudo, constelaciones, ocurrencias, fugaz: ver arriba. _Se oye:_ nada. _Dice:_ «Esto se escucha.» / «¿Te presto mis auriculares?»
   _Angie:_ centro, parada de frente; brazo izquierdo de la pantalla alzado con los auriculares colgando del puño (copas a la izquierda de su cuerpo, brillando, con notas y chispitas); el otro brazo colgando. Mira al frente (o al puntero si hay mouse). Cara: `expresion` neutral con sonrisa abierta y rubor (`mv--viva`), ojos abiertos, parpadea y respira, se balancea. A los 0,9 s, **saludo**: el brazo derecho de la pantalla sube al costado de la cabeza y saluda 5 veces (~1,3 s), cejas arriba, boca un poco más abierta, cara apenas a la derecha (`mv.ts:724-737`). A los 1,23 s, **ofrece** (todavía saludando con la otra mano): sube los auriculares, se mecen, cejas arriba, cara y ojos hacia ellos (izquierda).
2. **Pasar el puntero (o el foco) sobre los auriculares** _(no es un toque, pero cambia algo)_ — _Se ve:_ el brillo de los auriculares sube a 0,75 y crece 1,15 con rebote (`aa.cmp.css:458-461`). _Pasa:_ `tentar()` → Angie los ofrece, como mucho una vez cada 1,2 s (`aa.cmp.ts:416-421`).
   _Angie:_ igual que en «ofrece»: brazo arriba, auriculares balanceándose, cejas arriba, cara y ojos a la izquierda, hacia ellos; con mouse, después vuelve a mirar al puntero.
3. **Toque: tomar los auriculares** (clic o toque en cualquier lado, o Enter) — _Pasa:_ en el mismo toque se prende y se desbloquea el sonido (`aa.cmp.ts:447-457`); los auriculares desaparecen de su mano (0,12 s) y en el mismo cuadro **las dos copas vuelan desde su mano a los bordes de la pantalla**, cada una a su lado, en arco hacia arriba, creciendo y girando (0,52 s, con un poquito de rebote); al llegar, un anillo de luz dorado se abre donde aterrizan (`aa.cmp.ts:528-566`). Quedan a media altura, asomando apenas de cada borde, como si la pantalla fuera la cabeza de quien juega. La pista y «Continuar sin sonido» se desvanecen (0,2 s); el globo se queda. Las notas dejan de salir. _Se oye:_ la prueba, una cajita de música en re mayor (`aa.ts:26-45`): re y la en el oído izquierdo (0 s y 0,14 s). _Se ve, a los 0 s:_ donde estaba la pista aparece en dorado «Izquierda…»; la copa izquierda se aplasta como un parlante y le salen tres ondas hacia el centro.
   _Angie:_ en el centro, **mano vacía** (el brazo izquierdo de la pantalla queda alzado, el puño vacío: `mv.css:334-337`). Deja de balancearse y de mecer los brazos (`vidaPropia` pasa a `false`); sigue respirando y parpadeando. Cara: **sonríe con rubor** (`sonreir()` pone `mv--sonrie`, `aa.cmp.ts:454`, `mv.ts:388-394`) con cejas arriba. Al mismo tiempo se **inclina hacia la izquierda** (`inclinarse(-1)`: cuerpo volcado, cara a la izquierda, cejas arriba, `mv.ts:366-373`). Los ojos siguen al puntero si se mueve el mouse (sin girar la cara).
   - **A los 0,46 s (sin tocar)** — _Se oye:_ mi y si en el oído derecho. _Se ve:_ «…derecha»; la copa derecha golpea y echa ondas. _Angie:_ se inclina hacia la **derecha**, cara a la derecha, sonriendo.
   - **A los 0,98 s** — _Se oye:_ el acorde arpegiado en los dos oídos. _Se ve:_ «¡Listo!»; las dos copas golpean y echan ondas; el halo de Angie se enciende y crece (0,6 s). _Angie:_ da un **saltito** (`saltar(0.7)`) y cae con un aplastón, sonriendo.
   - **A los 1,46 s** — _Se ve:_ las copas se deslizan hacia afuera de los bordes y se desvanecen (0,36 s); el «¡Listo!» se borra. _Pasa:_ empieza **la caída** (toque 4, sin tocar).
4. **La caída (sin tocar; reloj propio desde 0 = fin de la prueba)** — `aa.ts:459-730`, `aa.cmp.ts:593-645`. Nada se puede tocar (`pointer-events: none`). Los bucles del aviso (titileo, aurora, respiración y parpadeo de Angie) se congelan en el cuadro en que estaban (`aa.cmp.ts:707-718`). Se precarga el tema de la colina.
   - **0–0,35 s:** el globo se desvanece y baja 30 px. **0–0,25 s:** Angie se aplasta sobre los pies (más ancha, más baja). _Se oye:_ golpe de aplastar (0 s) y de salto (0,25 s) (`sonido-de-la-caida.ts:35-44`).
     _Angie:_ centro, aplastada; cara sonriente con rubor, ojos abiertos (quietos: el parpadeo está congelado), mano vacía en alto.
   - **0,25–0,6 s:** salta hacia arriba (13 % del alto de la pantalla) estirándose; desde 0,42 s se va poniendo blanca (brillo hasta ×3,5); de 0,52 a 0,72 s se encoge a nada y de 0,64 a 0,72 s se desvanece. A los 0,56 s nace un destello rosa que se abre (hasta 0,95 s). _Se oye:_ el «luz» (0,52 s).
     _Angie:_ en el aire, estirada, encandilada, encogiéndose hacia su centro; después **ya no está: es la estrella**.
   - **0,6–1,7 s:** una estrella rosa con brillo en cruz que gira, con una cola de 18 luces, sube desde donde estaba Angie hacia arriba a la derecha (68 % del ancho, 16 % del alto). La cámara «mira hacia arriba»: la noche del aviso se desliza hacia abajo (0,7–2,1 s) y se apaga (1,3–2,1 s), y detrás aparece el espacio (0,3–0,7 s) con brumas violetas y verdes. _Se oye:_ un silbido que sube de la a re y sigue a la estrella de un oído al otro; desde 0,7 s una quinta grave del espacio; una chispa de nota cada 0,26 s desde 0,75 s.
   - **1,1–1,7 s:** aparece lejos el planetita de Angie (verde, con praderas, flores, matas, un lago, nubecitas y la loma con la misma piedra de la colina), abajo a la izquierda, y a la derecha un sol lejano (se apaga entre 3 y 3,7 s).
   - **1,7–4,3 s:** la estrella baja en curva hacia la piedra mientras la cámara se zambulle hacia la cima del planeta (el lado de noche gira). 3–4,1 s: entra el aire del planeta; 3,45–4,35 s: cinco nubes pasan creciendo hacia los bordes (_se oye_ un viento por nube, del lado por donde sale). A los 3,7 s la colina se vuelve a dibujar debajo, de noche y sin Angie (`anochece`); 3,9–4,2 s se va todo lo lejano.
   - **4,3 s, el choque:** la estrella toca la piedra. _Se oye:_ el choque, y después un acorde re-mi-la que crece con el sol y una cajita (la-re-mi) a 1,2 s del choque. _Pasa:_ el aviso desaparece en ese mismo cuadro (`display: none`) y le pasa a la colina dónde y qué tan grande era la luz (`aterriza`); desde acá la luz y la vuelta de Angie las dibuja la colina (`inicio-angie.ts`, `aterrizar`, 342e539 l. 1565: Angie sale de la luz **sentada en la piedra**, crece pasándose de tamaño y se asienta, y amanece en 2,2 s) — eso es la parte siguiente.
     _Angie (del aviso):_ no está.
   - **6,9 s (2,6 s después del choque):** el aviso se da por terminado (`[hidden]`), la colina vuelve a ser tocable y entra su título (`llego` → `revelar`), y el acorde de la mañana se va mientras entra el tema de la colina (`aa.cmp.ts:96`, `721-727`).

_Para seguir:_ tocar en cualquier lado (o Enter). Todo lo demás pasa solo.

---

##### Variante A. «Continuar sin sonido»

_Dónde:_ lo mismo que el paso 1.

1. **Toque en «Continuar sin sonido»** — _Pasa:_ el sonido queda apagado (`sonido().alternar(false)`, `aa.cmp.ts:436-441`) y la caída **arranca en el acto**, sin prueba. _Se ve:_ las copas de los auriculares se apagan a gris en 0,3 s (saturación 0,2, brillo 0,75) y desaparecen el brillo, las chispitas y las notas (`aa.cmp.css:488-494`). Los auriculares **no vuelan**: se quedan en su mano. Después, la misma caída del toque 4 (con los auriculares grises en la mano mientras se aplasta y salta, y se vuelven luz con ella). _Se oye:_ nada (la salida de audio da `null` con el sonido apagado: `sonido.ts:490`, `335`).
   _Angie:_ centro, brazo izquierdo de la pantalla alzado **con los auriculares grises colgando**. Deja de balancearse. Cara: como `vidaPropia` pasa a `false` y nadie llama a `sonreir()`, **pierde la sonrisa y el rubor y aparece la boca en «o»** (`mv.css:197-207`): cara de sorpresa, ojos abiertos. Así se aplasta, salta y se vuelve luz.

---

##### Variante B. Movimiento reducido (`prefers-reduced-motion: reduce`)

_Dónde:_ la misma noche, pero quieta: sin titileo, sin aurora que se mece, sin fugaz, sin halo que respira, sin chispitas ni notas; el globo aparece entero ya escrito (`aa.cmp.css:863-883`). No hay latido del cielo, ni constelaciones que se enciendan, ni chispas bajo el puntero (`sinMovimiento()` en `aa.cmp.ts:291`, `315`, `378`).

1. **Al llegar** — _Se ve:_ todo de una, quieto. _Angie:_ centro, parada, auriculares en alto en el puño (brillo fijo a 0,25, o a 0,75 con foco/hover), **sonrisa y rubor** (sigue con `mv--viva`). No respira, no parpadea (`mv.css:241-252`), no se balancea, no sigue al puntero, no saluda ni hace ocurrencias, y **no ofrece** (`ofrecer` sale sin hacer nada, `mv.ts:345`).
2. **Toque (tomar)** — _Pasa:_ se prende el sonido, suena la prueba (izquierda, derecha, los dos: el audio dura ~1,5 s) pero **el aviso desaparece en el acto** (`probar` → `caer` → `llegar`, `aa.cmp.ts:499-502`, `594-597`): no hay copas en los bordes, ni textos de lado, ni caída. La colina queda a la vista y entra su título; la prueba se oye sobre la colina. _Angie (del aviso):_ ya no se ve.
3. **Toque en «Continuar sin sonido»** — igual que el 2, sin la prueba y en silencio.

---

##### Variante C. Con partida guardada (retoma)

_Dónde:_ el mismo aviso, más un botón «Empezar de cero» arriba a la izquierda (píldora oscura con borde crema y flecha de vuelta dorada, `aa.cmp.html:301-314`). Aparece cuando lo guardado no vuelve a la colina (`retomaDespuesDelAviso`, 342e539 `integrada-vista.component.ts:235`; `retomar.ts:34-41`).

1. **Toque en «Empezar de cero»** — _Se ve:_ pasa a rojo con «¿Borrar todo?» durante 4 s (`CONFIRMACION_DE_BORRADO_MS`). No toma los auriculares. **Segundo toque** dentro de los 4 s: borra la partida y recarga la página sin query (342e539 l. 1112-1131).
2. **Toque (tomar)** — _Pasa:_ se prende y desbloquea el sonido, **sin prueba** (ADR 0015). Los auriculares desaparecen de su mano **sin volar a ningún lado** (`aa--dados`, pero no se llama a `ponerseLosAuriculares`). La pantalla de inicio entera se desvanece con el aviso encima y la historia sigue donde quedó (`aa.cmp.ts:464-474`). _Angie:_ centro, mano vacía en alto, sonrisa y rubor (`sonreir`), quieta (sin vida propia), mientras se desvanece.
3. **Toque en «Continuar sin sonido»** — igual, en silencio, con los auriculares grises en la mano y boca en «o».

---

### Parte 2 · La colina, la despedida y el viaje al sol

_Las medidas en px son para una ventana de 1920 × 1080 (ahí `--u` = 1). Izquierda y derecha, siempre desde quien mira la pantalla._

#### Reglas que valen para toda esta parte

- **Dónde está Angie todo el tiempo.** Está sentada en la piedra gris del centro de la colina y nunca se mueve de ahí: no camina, no se para y no cambia de lugar. La caja `.ini__angie` mide `min(430·u, 64cqw, 44cqh)`, y a 1920×1080 son 430 px: va de x ≈ 737 a 1167 y de y ≈ 432 a 862, con los pies en el centro horizontal (`inicio-angie.css:285-294`). La caja está girada **≈ 2,16°** en el sentido del reloj, que es la pendiente de la cima por 0,45 (`ubicar`, 342e539 `inicio-angie.ts:879-885`). La piedra comparte esa caja y queda debajo (`z-index 0`).
- **Su cuerpo sentado** (`sentarse(true)` al montar, 342e539 `inicio-angie.ts:887` → `mascota-viva.component.ts:442-463`). Es la postura `sentada`, sin bajada: el cuerpo sube 6 u. del dibujo (`SENTADA_EN_LA_PIEDRA`) y la sombra pasa a la piedra (−140). Las piernas cuelgan del borde, un 22 % más cortas para que sólo asomen las pantorrillas. Su reposo es `{ mirarX: 13, mirarY: -10, cara: 10, giro: 3, pena: 1 }` (`mascota-viva.component.ts:92-97`):
  - **la mirada:** las pupilas van arriba a la derecha, hacia el sol;
  - **la cara:** corrida 10 u. a la derecha (tres cuartos hacia el sol);
  - **el cuerpo:** inclinado 3° desde los pies;
  - **los ojos:** `pena = 1` baja los párpados hasta la mitad (recorte `#parpados`) y sube las cejas por dentro (cejaL −7°, cejaR +6°), así que la cara queda melancólica;
  - **el brillo de los ojos:** con más de media sentada se pone `mv--pensativa` (`:901`), y eso esconde el brillo de arriba del ojo y deja el de abajo (`.mv__brillo-pena`).
- **Sus brazos.** El brazo con la lamparita es el de la **izquierda** de la pantalla y apunta arriba a la izquierda. La bombilla está prendida y sus rayos laten (`mv-rayos`, 2,2 s, `mascota-viva.component.css:180-195`). El otro brazo cuelga a la **derecha**, junto al cuerpo. Nunca tiene la mano en el mentón.
- **Detrás de la lamparita** hay un halo dorado de la escena (`.ini__aura::before`) que late cada 2,4 s (`inicio-angie.css:458-479`). Encima de la lamparita va el botón invisible `#ini-foco` («Entrar»).
- **Sus inputs en la colina** (`integrada-vista.component.html:245`): sólo `[vidaPropia]="angieEsperando()"`. `expresion` nunca se toca, así que queda `neutral` (`data-expresion="neutral"`); `conLamparita` vale `true` y `caraAlPuntero` vale `false`.
- **Con vida propia** (`mv--viva`, mientras espera):
  - respira (`mv-respira`, 3,4 s);
  - se mece ±1,4° (`mv-balancea`, 5,3 s);
  - el brazo de la lamparita sube y baja 4° (`mv-alza`, 2,9 s), y la lamparita se bambolea +4°/−5° a destiempo;
  - el otro brazo se mece +3°/−5° (`mv-cuelga`, 3,7 s);
  - **los pies cuelgan y van y vienen ±7°, a destiempo** (`mv-colgada`, 2,6 s; `mascota-viva.component.css:44-68`, `87-153`);
  - parpadea con dos cierres seguidos cerca del final de un ciclo de 6,7 s (`:155-178`).
  - **Su boca es `.mv__boca-pena`**, una raya casi recta con las puntas apenas caídas, **con rubor** (`.mv__rubor`) en las mejillas (`:30-42`, `:197-207`).
- **Sin vida propia** (desde el toque de Entrar): siguen sólo la respiración, el parpadeo y los rayos de la lamparita. Se cortan el mecerse, los brazos y **los pies colgando**. **La boca pasa a la «o»** (`.mv__boca-o`) y el rubor desaparece: esas dos piezas dependen de `mv--viva` (ver «Cosas raras»).
- **Pensar y hablar.** Ella no mueve la boca al hablar: la colina no tiene ningún sincronismo labial. Lo que piensa sale en una **nube** (`.ini__burbuja`): primero aparecen dos burbujitas, a 0 y 120 ms, y la nube a los 240 ms, con un pop elástico de 0,34 s. La nube va arriba de su cabeza, centrada cerca de x ≈ 1004, y se endereza contra la inclinación (`rotate: -inclina`). Lo que dice en voz alta sale en un **globo con pico** (`.ini__dice`), en el mismo lugar. La voz del sol sale en un globo de **borde punteado marrón, en itálica**, abajo a la izquierda del sol, con el pico hacia el sol (`inicio-angie.css:915-1006`).
- **Cómo se escribe un globo.** De a una letra, cada 38 ms (`TECLA_MS`): el globo entra entero y el texto lo va llenando. Las letras arrancan a los 160 ms en el globo del sol y en el suyo, y a los 420 ms en la nube. En la nube, los puntos «…» van de a uno, 200, 450 y 700 ms después de la última letra.
- **Cuándo pasa un toque** (`pensamiento`, 342e539 `inicio-angie.ts:915-958`; `toque-de-dialogo.ts`). Cada globo tiene un tiempo `ms`, que es el mayor entre lo que tarda en escribirse y **lo que dura su voz grabada + 400 ms**:
  - un toque **antes** de `ms` lo **completa** (`ini--escrito`): todo salta a como queda escrito, aparece el triangulito y la voz grabada **no** se corta;
  - el toque siguiente, si llega a 350 ms o más del anterior, **pasa**, y si la voz no terminó, la corta (`sonido().callar()`);
  - un toque **después** de `ms` pasa directo;
  - **el triangulito magenta** que late («toca para seguir») aparece recién a `ms` (`--sigue`).
  - Vale un clic en cualquier lugar de la escena (menos los botones de `.ini__ajustes`), y también **Enter** o **Espacio** en todo el documento.

  Tiempos de cada globo, calculados con los textos y los `ms` de `voces-grabadas.ts`:

  | Globo            | Letras | Se termina de escribir a los | `ms` (pasa / triangulito) |
  | ---------------- | ------ | ---------------------------- | ------------------------- |
  | Presiente (nube) | 23     | ≈ 1,26 s                     | **3568 ms** (voz 3168)    |
  | El sol           | 22     | ≈ 1,0 s                      | **3509 ms** (voz 3109)    |
  | Responde (globo) | 47     | ≈ 1,9 s                      | **6058 ms** (voz 5658)    |
  | Decide (nube)    | 22     | ≈ 1,22 s                     | **4597 ms** (voz 4197)    |

- **La música.** Mientras espera, suena «colina» (`tocarColina`), que arranca con `revelar`. Al tocar Entrar, «colina» se apaga en 2,4 s y entra «despedida». Al volverse luz suena el golpe `luz` y «despedida» se apaga en 5 s (`HASTA_LA_NOCHE`). La radio de la esquina (`.ini__emisora`) puede cambiar de emisora mientras espera.
- **Con movimiento reducido** no hay caída, ni alba, ni radio, ni pensamientos. `despedir` corta después de `ini--saliendo` (342e539 `inicio-angie.ts:1047`) y se entra al prólogo directo. Esta parte describe la versión con movimiento.

---

##### 1. El aterrizaje y el alba (sin tocar)

_Dónde:_ la colina de noche, todavía debajo del aviso. Angie no está, y tampoco el sol.

1. **Antes (lo dispara el aviso, a los 3,7 s de su caída)** — _Pasa:_ `anochecer()` pone `ini--de-noche` (342e539 `inicio-angie.ts:1538`). La penumbra multiplica de una, sin transición, y las estrellas quedan quietas, a escala 1. `.ini__sol` y `.ini__angie` tienen `opacity 0` (`inicio-angie.css:201-221`). Todos los loops de la colina, los de Angie incluidos, quedan congelados (`aquietarLoops`).
   _Angie:_ invisible (`opacity 0`), ya sentada en la piedra en su pose de reposo, congelada. Toda la colina es `inert`, porque el aviso la deja así hasta `llegar`.
2. **Aterriza (a los 4,3 s de la caída del aviso; el aviso pasa a `display:none` en ese mismo cuadro)** — _Se ve:_ sobre la piedra se abre una luz rosa y blanca: un círculo radial que nace del tamaño de la estrella, crece y se apaga en 520 ms (`luzDelChoque`, 342e539 `:1578`). Desde la piedra sale una onda rosa con 10 chispas rosas y 6 blancas, y el pasto se sacude (`emitirImpacto` con fuerza 0,9, `:1652`). _Pasa:_ Angie sale de la luz, cuadro a cuadro, en 650 ms (`VUELVE_MS`). Su opacidad llega a 1 a los ~160 ms, y su escala (`scale` en línea sobre `.ini__angie`, desde `50% 85%`) va de 0,25 a 1,12 a los ~290 ms y vuelve a 1 a los 650 ms. A los tres cuadros arranca el **alba** (2,2 s, `ALBA_MS`): la penumbra se va, las estrellas se apagan en el primer 60 % y el sol sube desde 45 % más abajo mientras se prende. _Se oye:_ el sonido del choque y del amanecer es del aviso (`sonido-de-la-caida.ts`), fuera de esta parte.
   _Angie:_ sentada en la piedra, de frente, con los ojos arriba a la derecha y los párpados a media asta. Tiene la boca de pena con rubor y la lamparita prendida a la izquierda. **Está inmóvil**: durante el alba sus loops se vuelven a congelar en los 12 primeros cuadros (`:1589`) y `.ini--de-noche *` les saca la animación. No reacciona al golpe ni al puntero, porque sigue `inert`.
3. **El alba termina (≈ 2,25 s después del aterrizaje)** — _Pasa:_ sale `ini--de-noche` (`:1622`) y, tres cuadros después, todos los loops se despiertan. Las nubes derivan, los juncos se mecen, el sol gira, late y estira sus rayos en ola, y el halo de la lamparita late.
   _Angie:_ **empieza a vivir.** Respira, se mece, mueve los brazos y la lamparita, y los pies cuelgan y van y vienen. Sigue sentada mirando al sol.
4. **Llega (≈ 2,6 s después del aterrizaje: `EL_TITULO_ENTRA_MS = CHOQUE_MS + ALBA_MS + 400`)** — _Pasa:_ el aviso emite `llego` y se pone `[hidden]`. La colina deja de ser `inert` y `revelar()` pone `ini--revelada` (342e539 `:1659`). El título entra de a una letra: caen girando y rebotan, desde los 1,1 s y cada 55 ms. Son 35 letras y la última se asienta a los ~3,6 s. «SignalVerso» va en magenta y después se mece cada 5 s. La bajada «Una introducción interactiva a los Signals» sube de a una palabra desde los 3,1 s. El llamado «Haz click para iniciar las aventuras» (en pantalla táctil, «Toca para iniciar las aventuras») sube a los 3,9 s, en 0,6 s. Tiene un cursor que hace clic, una ola de letras y una chispa ✦. _Se oye:_ el tema «colina» (`tocarColina`).
   _Angie:_ igual que en el 3. Desde acá **puede ocurrírsele algo** (ver paso 2) y, con mouse, **sigue al puntero**.

_Para seguir:_ esperar. Hasta que termina de entrar el llamado (≈ 4,5 s después de `ini--revelada`) **no se puede entrar**: el clic en la lamparita, en el llamado o en cualquier lugar se traga en captura (`frenarEntrada`, 342e539 `:844-850`). Los toques sí dejan su rastro y hacen reaccionar a Angie.

##### 2. La espera en la colina (sin tocar, o tocando sin entrar)

_Dónde:_ la colina de día. El título está arriba al centro, el sol arriba a la derecha (centro ≈ (1560, 290)) y Angie sentada en la piedra del centro. Arriba a la izquierda están las fichas de sonido, pausa, radio y, si hay partida guardada, «Empezar de cero». Abajo al centro está el llamado.

1. **Al llegar (sin tocar)** — _Se ve:_ cada tanto a Angie se le ocurre algo (`ocurrirse`, `mascota-viva.component.ts:704-720`). Sentada, elige al azar entre 4 gestos, con pesos `mirarIdea 2 · mirarAlrededor 2 · mirarLejos 3 · balancearPies 3` (`ocurrencias.ts:25`). Nunca repite el anterior. Entre un gesto y otro hay de 1,6 a 4,2 s. La primera llega de 0 a 1,5 s después de que la colina deja de ser `inert`. Ninguno la levanta de la piedra.
   - _Angie · mirarIdea_ (1,7 s; `:739-753`): ojos arriba a la izquierda, hacia su lamparita (−14, −11), cara −10 y cejas arriba (−10). A los 650 ms sube más las cejas (−20), abre la boca (`boca` 0,7, estira la raya), sacude la lamparita y hace un aplastoncito. A los 1,5 s vuelve al reposo.
   - _Angie · mirarAlrededor_ (2 s; `:755-768`): mira a la izquierda y un poco abajo (−14, 3), con la cara a la izquierda (−14). A los 850 ms gira a la derecha y arriba, hacia el sol (14, −9), con la cara a la derecha (14) y las cejas un poco arriba (−6).
   - _Angie · mirarLejos_ (2,8 s; `:804-813`): mira más lejos todavía, arriba a la derecha (14, −11). La cara gira a 16 y levanta las cejas (−8); a los 1,5 s las baja.
   - _Angie · balancearPies_ (2,8 s; `:815-822`): sobre el vaivén de CSS, los pies se balancean más fuerte (±9), alternando cada 430 ms, seis veces.
2. **Mover el mouse (sin tocar)** — _Pasa:_ con vida propia, los ojos van hacia el puntero (hasta 14 u. en x y 11 en y). La cara gira hasta ±14 y el cuerpo hasta ±2° (`seguirConLaMirada`, `:636-655`). Se queda mirándolo hasta el próximo gesto, que termina con `calmar` y la devuelve al sol.
   _Angie:_ sentada, con la cara y los ojos hacia el puntero.
3. **Tocar el cielo o el pasto (sin entrar todavía)** — _Se ve:_ donde se toca quedan chispas doradas (cielo) o una onda verde y chispas verdes (pasto), y el golpe sacude la escena (`alTocar`, 342e539 `:806-823`). _Pasa:_ Angie se sacude según la distancia, gira la mirada hacia el golpe y **900 ms después los ojos vuelven a (0, 0)**, al frente, no al sol (`mascota-viva.component.ts:606-634`).
   _Angie:_ se tambalea sobre la piedra, de resortes, y mira el golpe; después queda mirando al frente hasta el próximo gesto.
4. **Tocar a Angie** — _Se ve:_ sobre ella sale una palabra en bordó según dónde se la toca: «¡idea!» en la lamparita, «¡ay!» arriba, «¡jaja!» o «¡cosquillas!» en la panza, «¡mis pies!» abajo. Si se insiste, «¡basta!» y después «me mareo…» con ojos en espiral. También salen chispas (`tocar`, `:554-594`). _Pasa:_ se sacude entera de resortes: gira, se aplasta, los brazos saltan, la boca se abre y las cejas suben. **Después de que entró el llamado, ese mismo toque además entra** (ver «Cosas raras»).
5. **Arrastrarla** (más de 6 px) — _Pasa:_ se estira hacia el puntero sin despegarse, con los brazos abiertos, la boca abierta y las cejas arriba. Al soltar cae y rebota en la piedra (`alArrastrar`/`alSoltar`, `:493-552`). Un arrastre de más de 8 px no cuenta como entrar (342e539 `inicio-angie.ts:829-835`).

_Para seguir:_ tocar en cualquier lugar (o Enter/Espacio sobre `#ini-foco`, que es el botón «Entrar» encima de la lamparita y al que llega Tab).

##### 3. La despedida (desde el toque de Entrar hasta que su luz entra al sol)

_Dónde:_ la misma colina. Angie sentada en la piedra y el sol arriba a la derecha.

1. **Toque 1: entrar** — _Se ve:_
   - el título sube 14 px y se apaga (0,28 s), y lo mismo pasa con las fichas y el llamado, que además quedan `inert`;
   - la lamparita **se enciende**: un destello blanco y amarillo delante del dibujo crece ×2,4 y se apaga en 0,5 s (`ini-prende`), mientras el halo de atrás se apaga (0,5 s, con 0,2 s de demora);
   - de la lamparita salen una onda dorada y 12 chispas (342e539 `:1051-1061`).

   _Pasa:_ `angieEsperando` pasa a `false`, Angie pierde la vida propia y `aquietarse` la devuelve al reposo sentada. _Se oye:_ «colina» se va en 2,4 s y entra «despedida».
   _Angie:_ sentada y **quieta**: los pies dejan de colgar y de ir y venir, y dejan de mecerse el cuerpo y los brazos. Siguen la respiración y el parpadeo. Los ojos vuelven arriba a la derecha (al sol) y los párpados quedan a media asta. **La boca cambia de la raya melancólica a la «o»** y el rubor se va. La lamparita sigue prendida en la mano izquierda. No piensa ni habla.

2. **Sin tocar · la radio (a los 0,24 s)** — _Pasa:_ `ini--radio` (342e539 `:1066`). Del sol salen **4 anillos punteados** que tiemblan (interferencia), cada 0,6 s, y cada uno crece ×4,6 en 2,4 s mientras se afina. _Se oye:_ la estática y los silbidos de la radio (`tocarRadio`), más un pitido que cae con cada anillo, con interferencia.
   _Angie:_ igual que en el 1: sentada, quieta, con la boca en «o», mirando al sol. No reacciona a la radio con el cuerpo.
3. **Sin tocar · presiente (a los 2,24 s)** — _Pasa:_ `ini--piensa`. Arriba de su cabeza salen las dos burbujitas y la nube, que se escribe: «Así que… Ellos ya están aquí», y los «…» van de a uno. A los 3,57 s aparece el triangulito. _Se oye:_ la radio baja al 25 % y suena **la voz grabada de Angie** (`colina-presiente`, 3,2 s). Los anillos ya no pitan mientras piensa. _Dice:_ «Así que… Ellos ya están aquí…»
   _Angie:_ **piensa** (es la nube, no habla). Pose igual: sentada, boca en «o», ojos al sol, lamparita prendida en la izquierda.
4. **Toque 2: pasa el pensamiento** — _Pasa:_ la nube y las burbujas se encogen y se van (0,16 y 0,2 s). Aparece `ini--oye`: la estática se apaga en 0,5 s y los anillos **vuelven a salir, ahora lisos** (4 más, la señal limpia). Abajo a la izquierda del sol salta el globo punteado, que se escribe en itálica. _Se oye:_ un pitido limpio con cada anillo y **la voz del capitán** (`dentro-caotico`, grabada). _Dice (el sol):_ «Esto es demasiado caótico.»
   _Angie:_ escucha **sin moverse**: sentada, boca en «o», ojos al sol (ya miraba hacia allá).
5. **Toque 3: le contesta** — _Pasa:_ aparece `ini--responde`. Los anillos se apagan en 0,8 s y el globo del sol se encoge. **Arriba de su cabeza sale su globo de diálogo** (fondo crema, borde verde oscuro y pico hacia ella), en dos renglones. A los 6,06 s aparece el triangulito. _Se oye:_ **Angie con su voz grabada** (`voz-supongo`, 5,7 s). _Dice:_ «Supongo que sí… / Desde su perspectiva puede ser caótico.»
   _Angie:_ **habla**, pero con la boca quieta en «o» y sin ningún gesto. Sentada, mirando al sol.
6. **Toque 4: manda la respuesta al sol** — _Se ve:_ el globo se condensa en su centro: se achica a escala 0,04, se carga de brillo con un resplandor rosa y se apaga (380 ms). A los ~0,2 s nace ahí **una luz rosa grande** (`ini__luz--mensaje`): el núcleo se hincha y respira 340 ms, y después sube **en línea recta hacia el sol** en 1,5 s, con una estela que crece. El sol late (×1,18) y deja una onda dorada y 8 chispas (`enviarAlSol`, 342e539 `:994-1027`). Son unos 2 s en total, y los toques de ese rato no hacen nada.
   _Angie:_ sin cambios. Sentada, boca en «o», mirando al sol.
7. **Sin tocar · decide (cuando la luz llegó al sol)** — _Pasa:_ sale `ini--responde` y entran `ini--atardecer`, `ini--piensa` y `ini--piensa-2`. La luz se vuelve dorada: el ocaso multiplica, con un degradé violeta-rosa-naranja, en 1,2 s. **La nube vuelve a salir** con las burbujitas y se escribe la segunda frase; a los 4,6 s aparece el triangulito. _Se oye:_ **la voz grabada de Angie** (`colina-decide`, 4,2 s). _Dice:_ «Así que… La hora ha llegado…»
   _Angie:_ **sonríe**. `sonreir()` (342e539 `:1104` → `mascota-viva.component.ts:388-394`) pone `mv--sonrie`: aparece la sonrisa abierta, con la lengua, y **vuelve el rubor**; la «o» se va. Los resortes dan un saltito de boca (+10) y las cejas suben de golpe (−140 de velocidad) y se asientan. Sigue sentada, con los ojos al sol, los párpados a media asta y la lamparita prendida. Piensa (nube).
8. **Toque 5: pasa la decisión. Se vuelve luz** (de acá al prólogo no hay más toques) — _Pasa:_
   - **0 ms:** la nube se va. _Se oye:_ el golpe musical `luz`, y «despedida» se apaga en 5 s.
   - **220 ms · anticipación:** `.ini__angie` se aplasta y se estira, como quien toma impulso: `scale(1,1)` → `(1,08, 0,86)` a los 45 % → `(0,94, 1,1)`, en 380 ms con `ease-out` (342e539 `:1114-1122`).
     _Angie:_ se agacha y se estira, sonriendo y mirando al sol.
   - **600 ms · empieza la disolución** (reloj de 1400 ms, `DISOLUCION_MS`; la fase entre paréntesis es la fracción de ese reloj):
     - **0 ms:** **cierra los ojos** (`mv--ojos-cerrados`: dos arcos tranquilos que entran en 180 ms). La sonrisa sigue. Entra `ini--noche`: la penumbra multiplica y oscurece en 3 s, y las estrellas se prenden de a una desde 1 s después, con un destello al nacer. El estirón de la anticipación se relaja en 210 ms.
       _Angie:_ **ojos cerrados, sonriendo**, flotando.
     - **0–210 ms (0–0,15):** **levita 6 px** (`translateY(-6px)` sobre `app-mascota-viva`, origen `50% 70%`).
     - **210–420 ms (0,15–0,30) · resuena:**
       - la gema se vuelve **cristal rosado pálido** (`.mv__cristal`, con facetas);
       - detrás aparece un **resplandor** con chispitas que titilan y **rayos finos** que giran (opacidad 0,22);
       - las aristas de la gema se encienden en dorado;
       - brazos y piernas bajan al 85 %;
       - los bordes oscuros de la placa de la cara se aclaran al 25 %.

       _Angie:_ sentada, translúcida y brillante. Sigue con ojos cerrados y sonrisa.

     - **490 ms (0,35) · se disuelve:**
       - la luz de la lamparita sale volando a su centro: un punto dorado, en 280 ms (`absorber`, 342e539 `:1382`, `:1429`); la lamparita se enciende y se apaga, y la sombra de la piedra se va;
       - de los bordes de la gema crecen **16 mechones de luz** como llamas (rosa, durazno y magenta), unos delante y otros detrás, entre los 462 y los 770 ms;
       - **los brazos y las piernas se apagan** entre los 504 y los 672 ms, y **la gema** entre los 518 y los 770 ms;
       - el cuerpo se estira hacia arriba hasta ×1,15;
       - a los 560 ms y a los 658 ms le saltan motas rosas y doradas de los bordes.

       _Angie:_ ya sin brazos ni piernas, envuelta en llamas de luz.

     - **700–870 ms (0,5–0,62) · se va la cara:** la cara es lo último que se apaga, **todavía sonriendo con los ojos cerrados** (`.mv__placa` y `.mv__rasgos`). Los mechones se sueltan y suben (700–1008 ms). Desde su centro nacen **tres cintas de luz trenzadas**, magenta, dorada y rosa (700–896 ms).
       _Angie:_ sólo queda su cara flotando entre llamas, y después nada.
     - **840–1120 ms (0,6–0,8):** las cintas suben despacio, juntas y girando, y en sus puntas saltan chispas (868 y 1008 ms).
     - **1120–2880 ms (0,8 en adelante) · el viaje al sol** (`VIAJE_AL_SOL_MS = 2200`, `inicio-angie.ts:393`; `ejeHaciaElSol`, `:721`): las tres cintas se juntan y **cruzan el cielo en arco hasta el sol**, con el techo del arco al 12 % del alto. La penumbra de la noche las acompaña: el ocaso se vuelve noche con estrellas. Al pasar, encienden de rosa las nubes que cruzan (con 6 chispas blancas por nube), despiertan las estrellas del camino (cada una crece ×4 con un brillo rosa y 3 chispas doradas) y dejan polvo de estrellas cada 80 ms (`:1488-1615`).
     - **2880 ms · el sol las recibe** (`recibir`, `:1632`): el sol late ×1,22 y deja una onda dorada y 10 chispas.
     - **3320 ms · destello en el sol** (`destellar`, `:1670`): entra `ini--oscuro`. **En el sol** se abre un destello blanco y rosa. El negro tapa el cielo y la colina, y el sol se apaga.
     - **Al terminar el destello:** se resuelve la promesa de `despedir`, `intro-tusi` llama a `alEntrar` y la colina se va con `.gone`. En `af2d2f4` lo que sigue es el prólogo.

   _Angie:_ no queda nada de ella. La piedra sigue en la colina, ya negra. Si pasaste los globos con el teclado, la lamparita se queda flotando donde estaba, con su halo y el anillo de foco (ver «Lo más importante», punto 2).

_Para seguir:_ sólo tocar (o Enter/Espacio) para pasar cada globo. No hay nada que elegir.

---

## Qué aprendes en cada paso

| Paso                     | Qué es nuevo                                                                                         | Qué te toca hacer                                                           |
| ------------------------ | ---------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------- |
| 1. El aviso (esperando)  | Que la página tiene sonido; conoces a Angie (y, sin saberlo, a la tripulación en las constelaciones) | Nada: mirar, o pasar el mouse por el cielo                                  |
| 1. Tomar los auriculares | Si tus auriculares están bien puestos (izquierda / derecha / los dos)                                | Un toque en cualquier lado (o Enter)                                        |
| 1. La caída              | Nada nuevo: Angie llega a su planeta y a la colina                                                   | Mirar                                                                       |
| A. Sin sonido            | Nada nuevo                                                                                           | Tocar «Continuar sin sonido»                                                |
| C. Retoma                | Nada nuevo                                                                                           | Tocar para seguir, o «Empezar de cero» dos veces                            |
| 1. Aterrizaje y alba     | Nada: Angie llega a su colina y amanece                                                              | Mirar                                                                       |
| 2. La espera             | Nada: el título del juego y Angie esperando                                                          | Mirar; si quieres, tocarla, arrastrarla o mover el mouse; tocar para entrar |
| 3. La despedida          | Nada de signals todavía: lo que presiente Angie y la charla con el sol, que se repite en el prólogo  | Tocar (o Enter) para pasar cada globo; el final pasa solo                   |

## Cosas raras

### En el aviso

**Comprobadas (leí las dos puntas):**

1. **Sin sonido, Angie pone cara de susto.** «Continuar sin sonido» pasa a `cayendo` sin llamar a `sonreir()` (`aa.cmp.ts:436-441`); al dejar `vidaPropia`, la clase `mv--viva` se va y con ella la sonrisa y el rubor, y vuelve la boca en «o» por defecto (`mv.css:197-207`). Justo cuando se queda con sus auriculares apagados, cambia de golpe a la «o», que el propio código describe como asombro (`mv.html:453`).
2. **En movimiento reducido (y si la caída no se puede medir) nunca se emite `anochece`**, y es ese evento el que cuenta el paso del aviso en las estadísticas (`anochecerLaColina` → `medicion.alPasarElAviso()`, `integrada-vista.component.ts:228-229`). `llegar()` no lo emite (`aa.cmp.ts:721-727`). Quien juega con movimiento reducido no queda contado como que pasó el aviso (salvo al retomar, que lo cuenta aparte).
3. **En movimiento reducido la prueba de auriculares suena con el aviso ya cerrado**: `probar()` toca la prueba y enseguida `caer()` → `llegar()` (`aa.cmp.ts:495-502`); «Izquierda… derecha… ¡Listo!» se oyen sobre la colina sin nada que los muestre.
4. **Al retomar, los auriculares se esfuman de su mano sin volar** (`aa--dados` sin `ponerseLosAuriculares`, `aa.cmp.ts:452-456`, `aa.cmp.css:497-499`).
5. **«Sin desbloquear nada» no es literal.** El comentario de `seguirSinSonido` (`aa.cmp.ts:435`) y el ADR 0037 dicen que la salida no desbloquea nada, pero `sonido.ts` escucha `pointerdown`/`keydown`/`click`/`touchend` en captura en todo el documento y desbloquea el contexto con cualquier gesto (`sonido.ts:228`, `388`, `396-398`). No se oye nada porque la salida está a volumen 0, pero el contexto de audio sí se crea y se reanuda.
6. **El saludo y el ofrecer se pisan:** la primera ocurrencia (saludo, 0,9 s → ~2,2 s, `mv.ts:45`, `713-716`) coincide con el ofrecer de los 1,23 s (`aa.cmp.ts:265-268`): saluda con una mano mientras alza los auriculares con la otra.
7. **Comentarios viejos:** el botón ya no se llama «Tomar auriculares» (su `aria-label` es «Ponerte los auriculares de Angie y activar el sonido», `aa.cmp.html:457`), pero así lo nombran `aa.cmp.ts:413` y `aa.cmp.css:449`.

**Sospechas (no las pude confirmar sin correrlo):**

8. **El brillo «de hover» estaría prendido desde la carga.** El foco se pone por código en `.aa__tomar` al montar (`aa.cmp.ts:248`), y la clase `aa--sin-anillo` existe porque su anillo `:focus-visible` se veía al cargar. Pero la regla del brillo fuerte (`:host(:has(.aa__tomar:hover, .aa__tomar:focus-visible)) .aa__brillo-mano`, `aa.cmp.css:458-461`) también usa `:focus-visible` y nadie la apaga: el brillo de 0,75 ×1,15 estaría siempre, y el hover no cambiaría nada.
9. **Ofrecería dos veces al empezar.** Ese mismo `focus()` dispara `(focus)="tentar()"` → `ofrecer()` al montar (si el evento de foco se emite), antes de que el globo diga «¿Te presto…?»; y a los 1,23 s ofrece otra vez.
10. **Puede caer con los ojos a medio cerrar.** Al empezar la caída se congelan los bucles infinitos en el cuadro en que estaban, también el parpadeo de Angie (`aa.cmp.ts:707-718`, `mv.css:155-178`): ~6 % del ciclo de 6,7 s está en medio de un parpadeo.

### En la colina

**Comprobadas (leí las dos puntas):**

1. **Al tocar Entrar, a Angie le cambia la boca a la «o» de asombro y pierde el rubor justo antes de pensar, y queda así hasta que sonríe.** `despedida` pone `angieEsperando` en `false` (`integrada-vista.component.ts:906`) y el host pierde `mv--viva`. Sin `mv--viva`, `.mv__boca-pena` y `.mv__rubor` se esconden y `.mv__boca-o` se ve (`mascota-viva.component.css:33-42`, `197-207`). El propio comentario del HTML dice que la «o» «sola es asombro» (`mascota-viva.component.html:453-454`), y el de `REPOSO` dice que la «o» se leía como susto. Durante el presentimiento, la voz del sol y su respuesta, Angie tiene esa cara.
2. **Si se entra tocando el cielo o el pasto, Angie queda mirando al frente, y no al sol, durante toda la despedida.** El `pointerdown` de entrar todavía no tiene `yendose` y emite un impacto (342e539 `inicio-angie.ts:806-823`). `alImpacto` mueve la mirada al golpe y, 900 ms después, pone `mirarX/Y.destino = 0` (`mascota-viva.component.ts:628-632`), no el reposo sentada (13, −10). Nada vuelve a llamar a `calmar`: `sonreir` y `cerrarOjos` no la llaman. Entrando por la lamparita no pasa.
3. **Tocar a Angie después de que entró el llamado hace dos cosas a la vez: dice su palabra («¡jaja!», «¡ay!»…) con su sacudida y arranca la despedida.** El `pointerup` del lienzo llama a `tocar` (`mascota-viva.component.ts:522-551`), y el `click` sube a `alClic`, que hace `entrada.click()` porque la mascota no es `button, a, label, input` (342e539 `inicio-angie.ts:829-835`). La palabra queda flotando mientras se prende la idea.
4. **El halo de la lamparita puede quedar encendido toda la despedida.** `.ini__angie:has(.ini__foco:is(:hover, :focus-visible)) .ini__aura::before` (especificidad 0,4,1) le gana a `.ini--saliendo .ini__aura::before { opacity: 0 }` (0,2,1) (`inicio-angie.css:453-457` contra `:480-484`). Si se entra con el mouse quieto sobre la lamparita, o con el teclado (`:focus-visible`), el halo dorado sigue grande y brillando mientras ella piensa, y aún después de que la lamparita se apaga al disolverse. **Lo vi en las capturas** pasando los globos con Enter: un óvalo negro (el anillo de foco) rodea la lamparita toda la charla, y la lamparita con su halo queda flotando sola cuando ella ya se disolvió. Con el mouse no pasa.
5. **La primera vez que tocas para pasar un globo, mientras su voz sigue, no pasa nada visible.** El texto ya está escrito (la nube termina a los ~1,3 s), pero `ms` espera la voz grabada (hasta 6 s en la respuesta). Ese toque sólo «completa» (`ini--escrito`), que hace aparecer el triangulito y los puntos, y hace falta un segundo toque, que corta la voz (`queHaceElToque`, 342e539 `inicio-angie.ts:931-945`). Es a propósito (`--sigue`), pero un clic «muerto» se puede leer como que no respondió.

**Sospechas:**

6. El comentario `/* Al salir la lamparita se va volando */` (`inicio-angie.css:452`) ya no es cierto: la lamparita no vuela, se apaga en su mano durante la disolución, y lo que vuela a su centro es su luz.
7. Angie habla (respuesta) sin mover la boca: no hay ningún sincronismo labial en la colina, y la «o» queda fija mientras suena su voz de 5,7 s (se ve en la captura 27). No sé si es a propósito.
