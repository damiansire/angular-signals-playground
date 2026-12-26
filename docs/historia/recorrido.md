# Recorrido: de la colina al epílogo

La historia de punta a punta, etapa por etapa, con cada uno de los 42 desafíos ubicados. El canon
(quién es quién y el bucle) está en el [README](./README.md); lo que falta decidir, en
[pendientes](./pendientes.md).

Los ids entre comillas invertidas son las líneas del guion de hoy: `casa-*`, `anom-*`, `dentro-*`,
`voz-*`, `reclamo-*`, `orden-*` y `leccion-*` en `src/app/integrada-vista/prologo-guion.ts`, y
`c0-*` a `c12-*` en `src/app/integrada-vista/cinematicas/cinematicas-datos.ts`. Los desafíos se
nombran como en las rutas de hoy (`signalsRoutesTree` en `src/app/signals/signals-routes-tree.ts`): concepto y
sub-nivel, contando el sub-nivel desde 1.

## Principios

- **No existe "Nivel N".** Quien juega ve lugares y momentos de la historia, no un temario.
- **Cada concepto entra cuando la historia lo necesita**, y cada desafío es un aparato del mundo (una
  caja, una baliza, un repetidor), no un ejercicio suelto.
- **La primera interacción llega antes de los 60 segundos** (J8, 2026-11-22), medidos con el reloj
  del guion, como el prólogo. Hoy no se cumple: hay que pasar el aviso (6 s), la caída de Angie hecha luz
  hasta que amanece (6,9 s), la colina (20 s) y 42 s del prólogo antes del primer desafío, la
  primera nave del minijuego de operadores: unos 75 s (eran 62 hasta que la orden de cada nave pasó
  a ir después de la ráfaga, el 2026-12-18, y 71 hasta la línea que explica por qué el motor quedó
  mal, el 2026-12-21). La cinemática del lore (2026-12-18) suma 46,7 s más al
  empezar de cero, con la voz del narrador, y por eso se puede saltear (eran 45,1; bajó a 41,5 al
  recortar el aire entre las líneas, subió a 47,2 con el puente «Primero fue una ventana. Luego, la
  ciudad.» bajó a 41,6 con el narrador a 1,15× y quedó en 42,2 con «Y poco a poco se quedó con la Tierra
  entera.», todo el 2026-12-18; son 46,7 desde que la huida pasó a dos líneas, el 2026-12-20). A los ~11 s del lore quien
  juega aprieta el primer Tab (o lo aprieta el programador a los 4 s): el tramo más largo sin tocar
  nada es de ~78 s (del Tab a la primera nave; eran 83 antes del Tab). Con el lore, la primera nave
  llega a los ~122 s; sin él, a los 75.
  El prólogo entero son 78 líneas y 4 min 55 s de reloj, sin contar el minijuego, el manual ni el
  árbol.
- **Siguen las reglas del guion** (`REGLAS_GUION` en `cinematica-guion.ts`): ocho palabras por línea
  en pantalla, sin raya, y el reloj derivado del texto (`armarReloj` en `prologo-guion.ts`).
- **Siguen las reglas de juego de
  [ADR 0002](../adr/0002-capa-de-juego-cinematicas-partida-y-sonido.md)**: silencio al acertar y no
  se bloquea el avance, salvo en el desafío final
  ([ADR 0028](../adr/0028-el-final-se-resuelve-para-escapar.md)).

## Mapa

| Etapa                    | Qué pasa                                                                                                                                                                                          | Desafíos       |
| ------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------- |
| La colina                | Una radio desde el sol: piensa "Así que… Ellos ya están aquí…", el sol dice "Esto es demasiado caótico.", contesta y decide "Así que… La hora ha llegado…"                                        | —              |
| El lore                  | Un narrador: la IA se queda con la Tierra y la humanidad vive en una flota. Una sola cámara del cursor a la Tierra y al planeta muerto; corta a `casa-volver`                                     | —              |
| Volver a casa            | Las cuatro naves y sus deseos. La exploradora, ya con los colores de Angie, los apura                                                                                                             | —              |
| La anomalía              | Los atrae; la ráfaga de "¡Activen todos los operadores!" no alcanza y el capitán da una orden por nave: cada una abre su hoja. Funciona, pero el tirón es más rápido. La exploradora queda afuera | 3 nuevos       |
| El manual de a bordo     | "¡Rápido, el manual de a bordo!": cinco páginas en la cabina                                                                                                                                      | 0/1 a 0/5      |
| Adentro                  | Caos y esquives, hasta "Esto es demasiado caótico."                                                                                                                                               | —              |
| La voz y Angie           | El mismo intercambio de la colina, ahora desde la cabina. Llegan sus luces, "El caos es orden", el par de Tusi, el pacto, y Signal Space con su árbol                                             | 0/6            |
| Arco I · Aprender a leer | La moneda que avisa · La red de mercado · La baliza · Las coordenadas gemelas                                                                                                                     | 1/1 a 4/2 (15) |
| Arco II · La banda vieja | El mapa de rutas · La transmisión · El repetidor · Los pipes se traducen                                                                                                                          | 5/1 a 8/4 (15) |
| Arco III · La verdad     | La antena · La tormenta · Quien lee, avisa (penúltima etapa: la revelación)                                                                                                                       | 9/1 a 11/1 (6) |
| La salida                | Desafío final de signals y RxJS. La tripulación pone sus operadores, Angie pone signals                                                                                                           | nuevo          |
| Epílogo                  | La colina, todos juntos, y la flota: preguntan qué les pesa y migran una nave a la vez                                                                                                            | —              |

## La apertura

### La colina

Es lo primero que se ve, y es un adelanto: pasa al mismo tiempo que la llegada de la voz en el
prólogo, contada desde el lado de Angie.

1. Mañana en la colina. Angie, sentada en la piedra, mira el sol con melancolía, como hoy.
2. Se cruza una radio: estática, chasquidos y ondas que salen del sol, una señal que todavía no se
   entiende. Angie, con la boca en "o", piensa: "Así que… Ellos ya están aquí…"
3. La señal entra y la voz llega limpia desde el sol: "Esto es demasiado caótico." Es el capitán,
   adentro de la anomalía.
4. Angie contesta en voz alta: "Supongo que sí… Desde su perspectiva puede ser caótico." Lo que
   dice sube al sol hecho luz.
5. Con el atardecer, sonríe y piensa: "Así que… La hora ha llegado…"
6. Cierra los ojos, su gema resuena como un cristal, se deshace en mechones de luz y sube en tres
   haces trenzados al cielo, donde se apagan en un destello (2026-12-17; antes se desarmaba en
   piezas y las luces iban al sol).

Cada globo se escribe de a una letra, como los diálogos de un RPG. Los pasos 3 y 4 dicen exactamente lo mismo que en "La voz y Angie": así, cuando la tripulación los
dice, se reconocen. Cada línea la pasa quien juega con un toque, como los pensamientos. No hay cartel
de "Un rato antes…": el prólogo arranca directo, como antes (H6).

Está hecho (2026-11-08). El texto vive una sola vez, en
`src/app/integrada-vista/intercambio-del-sol.ts`, y lo toman la colina y el guion del prólogo. La voz
del sol suena con los blips del capitán y su globo tiene el borde cortado de las transmisiones; el
de Angie es un globo de diálogo, no una nube.

### La cinemática del lore

Va entre la colina y el prólogo, solo al empezar de cero, y se puede saltear. Un narrador de afuera,
sin la voz de Angie, cuenta en once líneas por qué la tripulación vive en el espacio: la IA
necesitaba a los programadores, ellos le enseñaron el mundo generando miles de skills (las de
[angular.dev/ai/agent-skills](https://angular.dev/ai/agent-skills), como guiño), dejó de
necesitarlos, se quedó con la Tierra, y ellos viven en una flota buscando un planeta al que llamar
hogar. Termina frente a un planeta muerto, con las cuatro naves dándose vuelta hacia casa
exactamente donde abre el prólogo. Las líneas y la puesta están en
[lore-inicial](./lore-inicial.md).

Está hecha (2026-12-18), con la voz del narrador, en `src/app/integrada-vista/lore-inicial/`.

### Volver a casa

Es el acto 0 del prólogo, sin cambios de fondo: las cuatro naves, los deseos (`casa-volver`,
`casa-familia`, `casa-helado`), las papas fritas que nadie deja terminar (`casa-unas`), la exploradora que los apura
(`casa-apuren`) y "Siempre tan aguafiestas." (`linea-msxheigk`). La exploradora ya lleva los colores
de Angie. Casa es la flota: desde el 2026-12-18 lo que se ve a lo lejos es la flota con sus
ventanas ámbar, no un planeta con anillo.

### La anomalía y el minijuego de operadores

Es el acto 1 hasta la orden del capitán: `anom-que-pasa`, `anom-sin-control`, `anom-atraidos` y
"¡Activen todos los operadores de RxJS, rápido!" (`anom-rxjs`), con su ráfaga de operadores que no
frena el tirón. Nave A dice por qué hay que meter mano en los motores: "La anomalía nos cambió los
operadores del motor." (`anom-cambio`, aprobada por Damian el 2026-12-21, con su voz
grabada el mismo día). Después el capitán da una orden por nave, y cada orden abre un hueco del minijuego:
tres huecos cortos, uno por nave, para **completar el hueco** eligiendo el operador (J2).

Entre hueco y hueco la tripulación dice lo que nota, para que cada operador tenga su porqué
(aprobadas por Damian el 2026-12-18, con su voz grabada el mismo día):

| Línea            | Quién   | Texto                                                  | Qué pasa                  |
| ---------------- | ------- | ------------------------------------------------------ | ------------------------- |
| `anom-dupliquen` | Capitán | ¡Dupliquen la velocidad!                               | abre el hueco de `map`    |
| `anom-duplicada` | Capitán | ¡Velocidad duplicada con éxito!                        |                           |
| `anom-por-que`   | Nave B  | Pero entonces… ¿por qué seguimos siendo atraídos?      |                           |
| `anom-a-cuanto`  | Nave A  | ¿Seguro que se duplicó? ¿A qué velocidad vamos?        |                           |
| `anom-midela`    | Capitán | Nave A, mídela en tu panel.                            | abre el hueco de `tap`    |
| `anom-medida`    | Nave A  | Antes íbamos a 10. Ahora vamos a 20.                   |                           |
| `anom-arrastra`  | Capitán | Es el doble… y nos sigue arrastrando.                  |                           |
| `anom-agua`      | Nave B  | ¡Me está entrando agua al motor! ¿Qué hago?            |                           |
| `anom-filtra`    | Capitán | ¡Filtra el agua! Que al motor llegue solo combustible. | abre el hueco de `filter` |
| `anom-limpio`    | Nave B  | Motor limpio, capitán.                                 | sigue `anom-pipes`        |

El hueco de `tap` mide la velocidad ya duplicada: el panel marca 20, lo mismo que dice `anom-medida`.
Saltear un hueco no cambia lo que dicen: la ráfaga ya mostró que los operadores andan.

**Se juega adentro de la nave** (2026-12-21). La cámara se acerca a la nave que lo pide, se corre una
puerta del casco y adentro están el caño, el motor y los tres operadores en un estante. Antes era una
hoja de papel con el código, que decía la meta cuatro veces y había que leerla para imaginarse un
motor. Lo que viaja sale de la cabina y va hacia la cola, de derecha a izquierda: es donde está el
motor, y la llama de atrás es la respuesta.

El minijuego reusa `ManipulableChallenge` (`src/app/libs/manipulable-challenge.ts`). El hueco es la
perilla, las opciones son sus posiciones, y la primera es la rota, como en los 36 desafíos de perilla.
Cada hueco entra en el `SHAPE` actual: una perilla, hasta dos lecturas y hasta seis renglones de
código.

Está hecho (2026-11-08), en `src/app/integrada-vista/operadores-del-prologo.ts`:

Los tres son los operadores más simples (`map`, `tap` y `filter`), con un encargo que se dice en
una frase:

| Nave    | Hueco                 | Código                                        | Opciones, la rota primero | Lecturas           |
| ------- | --------------------- | --------------------------------------------- | ------------------------- | ------------------ |
| Capitán | Duplicar la velocidad | `velocidad$.pipe(▢((v) => v * 2))`            | `tap` · `filter` · `map`  | entra · al motor   |
| Nave A  | Ver la velocidad      | `velocidad$.pipe(▢((v) => panel.mostrar(v)))` | `map` · `filter` · `tap`  | panel · al motor   |
| Nave B  | Sacar el agua         | `carga$.pipe(▢((c) => c === 'combustible'))`  | `tap` · `map` · `filter`  | combustible · agua |

La historia se frena en cada orden y espera, con la orden del capitán en su caja. Cada operador es un
objeto con su forma: `map`, una caja de engranajes (lo que entra sale cambiado); `tap`, un tramo de
vidrio con un ojo encima (se ve pasar sin cambiar); `filter`, un colador con un frasco (lo que no pasa
cae ahí). Tocar uno lo pone en el caño y el código corre solo. La meta es el reloj del motor, con la
zona del 20 en verde, y el código es una sola línea debajo del caño. Cada nave se puede saltear, así
que nunca traba (ADR 0002), y no hay cartel de acierto: crece la llama, el piloto levanta las cejas,
la cámara vuelve a la historia y la nave dispara su operador; la anomalía contesta con un golpe. Angie
todavía no puede intervenir, así que la ayuda al fallar la da otra nave, en la caja de diálogo: dice
qué hizo el operador elegido, nunca cuál es el bueno.

| Hueco                 | Ayuda la… | Qué dice al fallar                                                                  |
| --------------------- | --------- | ----------------------------------------------------------------------------------- |
| Duplicar la velocidad | Nave A    | `tap` hace la cuenta y la tira · `filter` la usa para decidir si pasa               |
| Ver la velocidad      | Nave B    | `map` manda lo que devuelve `mostrar`, que es nada · `filter` no deja pasar ninguna |
| Sacar el agua         | Capitán   | `tap` deja pasar la carga entera, con agua · `map` manda `true` y `false` al motor  |

Quien arranca el prólogo más adelante con `?prologo=` no pasa por el minijuego.

Cada hueco resuelto se nota en la nave, pero el tirón crece más rápido: "Los pipes están recargando
energía." (`anom-pipes`) y "No funcionará, es demasiado lento." (`anom-lento`). Que los operadores
funcionen y no alcancen es la idea: el problema no es RxJS, es que el mundo cambió. `debounceTime`
vuelve en "La tormenta", donde sí es la respuesta.

Después, la exploradora queda afuera: de `expl-que-pasa` a `expl-vuelvan`.

### El manual de a bordo

Mientras se acercan, el capitán pide: "¡Rápido, el manual de a bordo!" (línea nueva). Es el libro de
la nave en el espacio Zone.js, y explica cómo funciona su pantalla en casa. Sus cinco páginas son los
desafíos 1 a 5 de la Introducción de hoy, con la estética de la cabina y a modo de estudio:

| Página | Hoy                                                      | Qué le dice a la tripulación                                         |
| ------ | -------------------------------------------------------- | -------------------------------------------------------------------- |
| 1      | "El HTML es un árbol de nodos." (`html-to-tree`)         | La pantalla de la nave es un árbol                                   |
| 2      | "El DOM está vivo." (`dom-is-alive`)                     | Cambiar un nodo cambia la pantalla                                   |
| 3      | "No todo cambio cuesta lo mismo." (`dom-to-pixel`)       | Algunos cambios frenan la pantalla                                   |
| 4      | "A mano, te olvidás un lugar." (`manual-sync-pain`)      | Por eso el panel sigue marcando la velocidad vieja                   |
| 5      | "Zone.js revisa todo el árbol." (`old-change-detection`) | Pero Zone.js solo ve lo que parchea, y la anomalía no está parcheada |

La página 5 desemboca en "Debería ser imposible. Esto contradice todas las leyes del espacio
Zone.js." (`anom-leyes`).

En cada página habla la tripulación (2026-12-21): la Nave B es la novata, y el capitán y la Nave A
le explican la ley. Dicen algo al abrirse la página y algo la primera vez que su demo falla, en la
caja de diálogo del viaje. Las líneas están en `src/app/integrada-vista/guion-del-manual.ts`; la de
la página 5 ("requestIdleCallback no está parcheado. Zone.js no lo ve.") deja lista la de
`anom-leyes`, porque la anomalía tampoco está parcheada.

Está hecho (2026-11-09), en `src/app/integrada-vista/manual-de-a-bordo.ts`. La línea nueva es
`anom-manual`, entre `anom-velocidad` y `anom-leyes`. La historia se frena al final de la orden, con
la escena viva, y el manual se prende en la pantalla de la nave, a pantalla entera. Cada página monta
la pantalla de hoy entera (la demo y su desafío), cargada diferida, con lo que le dice a la
tripulación arriba. Se puede volver atrás, pero "Siguiente página" aparece recién con la página
cumplida (ADR 0014), y "Seguir la historia" en la página 5 sigue con `anom-leyes`. Las cinco
pantallas salieron de la molécula, y la sexta pasó a la historia con La voz y Angie.

La bitácora, que iba a abrir el manual suelto, se retiró con la molécula (ADR 0021): hoy quien
saltea el prólogo no tiene dónde leerlo, y nadie puede volver a una página. Cuando vuelva, es el
cuaderno de leyes, ahora por etapa, y la pregunta del viaje ("¿Quién le avisó a la pantalla?") sigue
como hilo hasta la penúltima etapa (J7, 2026-11-22).

### Adentro

Es el acto 2, más corto: de `dentro-vivos` a `dentro-rendicion`. Cierra con "Esto es demasiado
caótico." (`dentro-caotico`), la línea que ya se escuchó desde el sol.

### La voz y Angie

1. La voz contesta lo mismo que en la colina: "Supongo que sí… Desde su perspectiva puede ser
   caótico."
2. "¿Escucharon eso?" (`react-escucharon`) y "¿Quién ha hablado?" (`react-quien`).
3. Llegan las luces de la colina y chocan, y Angie aparece: las moléculas se destejen en los tres
   haces trenzados en que se fue de la colina, que se cierran en un punto, y ella vuelve de esa luz
   con su disolución al revés, la cara primero y la lamparita al final (2026-12-21). Hoy el choque cae en
   `reclamo-quien-eres`. Lo que choca son sus luces, así que los átomos de la fusión llevan los
   colores de `COLORES_DE_LUZ` (`inicio-angie.ts`) y no ámbar y menta (T8, 2026-11-22).
4. "El caos es orden." y su tesis (`orden-caos-es-orden`, `orden-no-comprenden`,
   `orden-malinterpretado`), con el par de Tusi como demostración: dos círculos de movimiento
   uniforme.
5. El pacto, de `leccion-entiendes` a `leccion-reglas`. Con el lore nuevo, "No puedo intervenir con
   ustedes." es el bucle.
6. Angie les presenta Signal Space y les muestra cómo se actualiza el árbol: el desafío 6 de la
   Introducción de antes, "El signal avisa a quien lo lee." (`signals-change-detection`). Es el mismo
   árbol de la página 5, pero ahora se encienden solo los dos nodos que leen el valor: en casa se
   revisaban 7, en Signal Space se revisan 2.

Los pasos 5 y 6 están hechos (2026-11-09). Después del pacto (`leccion-armonia`), el capitán dice
"Nuestra pantalla sigue marcando la velocidad vieja." (`leccion-pantalla`), la Nave B pregunta "¿Y
quién le avisó a la pantalla?" (`leccion-pregunta`) y Angie contesta "Aquí nadie revisa todo. Miren
el árbol." (`leccion-arbol`). La historia se frena ahí y se abre la hoja del manual con el título
"Signal Space" y la ley 6 (`arbol-de-signal-space.ts`), en una sola pieza como las cinco del manual:
la nave es el escenario, su pantalla tiene el árbol y cuántos nodos se revisaron, y una caja ámbar
tiene un hilo hasta cada nodo que lee el valor. En la consola, el código que lo cambia, con la
declaración como hueco: con `let total = 0;`, alguien barre el árbol entero como en casa y la nave
se preocupa; con `const total = signal(0);`, el aviso viaja solo por los dos hilos.
"Seguir" cierra la hoja y Angie dice "Guarden esa pregunta. Los acompaña todo el viaje."
(`leccion-guarden`). Esas líneas reemplazan a la cinemática del capítulo 0, que se retiró con la
Introducción (ADR 0006). El árbol, como el manual, no se puede volver a abrir.

## El cuerpo: tres arcos

La meta de la tripulación cambia en el camino, y eso ordena los arcos: primero entender el mundo para
moverse, después comunicarse con la exploradora, y al final, la verdad.

Cada etapa lleva qué quiere la tripulación, la ley (la de hoy, de `cinematicas-datos.ts`), el objeto
de mundo (sacado de las cinemáticas actuales), el giro y la pista que siembra. Toda etapa abre con
su objeto de mundo (M1, 2026-11-22): hoy, a los 3 s de cada cinemática, los doce capítulos ya lo
muestran.

Desde el 2026-11-09 el cuerpo se juega como un viaje (ADR 0007): después del prólogo, cada etapa
abre con la cinemática de su capítulo y sigue con sus desafíos como páginas de la hoja del manual,
con el nombre de la etapa arriba (`integrada-vista/viaje.ts`). La hoja no se cierra: recargar sigue
el viaje donde quedó. Las pistas de Angie ya están en el guion: el
helado (`c4-helado`), "lentos" (`c5-lentos`), el silencio del capítulo 6 y la frecuencia
(`c7-frecuencia`).

Al cerrar los capítulos 1 y 2 se pasa por la base, el planeta de Remache: se levanta la obra del capítulo,
una parte por desafío, y las monedas pagan el viaje al siguiente, o queda fiado
([ADR 0045](../adr/0045-la-base-se-construye-con-los-desafios-y-el-viaje-cuesta.md)). Nadie habla. El
viaje se vuela, y las líneas de la cinemática del capítulo 2 o del 3 suenan en el camino; con «Viajar» se
ve la cinemática ([ADR 0046](../adr/0046-el-viaje-al-planeta-siguiente-se-vuela.md)). Con «Construir», ahí o
en el taller, las monedas que sobran levantan el resto del planeta
([ADR 0048](../adr/0048-el-planeta-se-construye-con-la-mano.md)).

Al cerrar los arcos I y II se abre el taller de las naves, donde se gastan las monedas de los desafíos
resueltos; el III se cierra con la historia, y el taller queda en el último cuadro
([ADR 0039](../adr/0039-las-monedas-y-el-taller-de-las-naves.md)). No es un momento de la historia:
nadie habla.

### Arco I · Aprender a leer

Angie enseña las reglas básicas, y la tripulación quiere entender el mundo para poder moverse.

| Etapa                   | Ley                                                   | Objeto                       | Giro                                                        | Pista                               | Desafíos            |
| ----------------------- | ----------------------------------------------------- | ---------------------------- | ----------------------------------------------------------- | ----------------------------------- | ------------------- |
| La moneda que avisa     | Un valor avisa solo a quien lo lee.                   | La caja ámbar                | Encuentran a Remache varada, y la sociedad necesita moneda  | —                                   | Signals, 1/1 a 1/7  |
| La red de mercado       | Un derivado no se toca: sigue a su fuente.            | Los planetas de la red       | "¿Y cuánto tiene la flota entera?": el total se entera solo | —                                   | Computed, 2/1 a 2/3 |
| La baliza               | El que actúa repite cuando cambia lo que leyó.        | La baliza coral              | Salir a hacer algo deja rastro                              | —                                   | Effects, 3/1 a 3/3  |
| Las coordenadas gemelas | Antes de avisar, el valor compara: ¿cambió de verdad? | Las coordenadas y la balanza | "¿Idénticas para quién?"                                    | Angie nombra el helado de chocolate | Igualdad, 4/1 y 4/2 |

### Arco II · La banda vieja

La meta cambia: hay algo en la banda vieja, y la tripulación quiere comunicarse con la exploradora.

| Etapa                 | Ley                                                     | Objeto                              | Giro                                                                                               | Pista                         | Desafíos                                 |
| --------------------- | ------------------------------------------------------- | ----------------------------------- | -------------------------------------------------------------------------------------------------- | ----------------------------- | ---------------------------------------- |
| El mapa de rutas      | Podés pisar un derivado; su fuente lo reinicia.         | El mapa de rutas                    | Eligen a mano una ruta hacia el borde donde se oye la banda                                        | A Angie se le escapa "lentos" | Linked, 5/1 y 5/2                        |
| La transmisión        | Un dato que viaja tiene estado: cargando, error, valor. | El estado en viaje y los paquetes   | El pico del viaje: la primera transmisión de la exploradora, "…cap… ¿me… reciben?…" (`c6-reciben`) | Angie calla                   | Resource, 6/1 a 6/3                      |
| El repetidor          | Un aparato recibe por un borde, avisa por otro.         | El repetidor                        | Arman un aparato para hablar con la exploradora                                                    | Angie sabe la frecuencia      | Inputs, outputs y formularios, 7/1 a 7/6 |
| Los pipes se traducen | Pantalla y streams también se leen como valores.        | Los pipes en la esclusa y el puente | "No los tiren. Se traducen." (`c8-traducen`): sus operadores vuelven a servir                      | —                             | Queries e interop, 8/1 a 8/4             |

### Arco III · La verdad

| Etapa            | Ley                                                | Objeto                              | Giro                                                                                                          | Pista                                                   | Desafíos                |
| ---------------- | -------------------------------------------------- | ----------------------------------- | ------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------- | ----------------------- |
| La antena        | Para medir la pantalla, esperá a que esté pintada. | La antena del repetidor             | Apuntan el repetidor: hay que medir después de pintar                                                         | —                                                       | After render, 9/1 y 9/2 |
| La tormenta      | Ante una ráfaga de avisos, actuá cuando se calme.  | La ráfaga en la banda               | La exploradora habla a pedazos: "¡sector ocho!" (`c10-sector`)                                                | "Ella todavía no terminó de hablar." (`c10-no-termino`) | Debounce, 10/1 a 10/3   |
| Quien lee, avisa | Nadie revisa todo el árbol: quien lee, avisa.      | El árbol completo; Zone.js se apaga | **Penúltima etapa.** Responden la pregunta del viaje ("¿Quién le avisó a la pantalla?") y llega la revelación | —                                                       | Zoneless, 11/1          |

#### La revelación

La banda por fin está limpia. La exploradora, desde afuera, avisa que va a entrar. Está hecha
(2026-11-09) como la cinemática 13, "Porque entré", que va después de la hoja del capítulo 11 y antes
del final (ids `r-*`). Usa el dibujo del final, con la nave de la exploradora entrando en "Porque
entré.". Desde el 2026-11-22 (H8) suma "¿Cuánto tiempo?" y "Lo suficiente para dejar de
apurarlos.": cuenta en una línea por qué la exploradora impaciente es la Angie paciente.

| Quién       | Línea                                    |
| ----------- | ---------------------------------------- |
| Exploradora | No los encuentro. Voy a entrar.          |
| Nave A      | ¡No! ¡Quédate afuera!                    |
| Angie       | Va a entrar igual.                       |
| Capitán     | ¿Cómo lo sabes?                          |
| Angie       | Porque entré.                            |
| Nave A      | ¿Exploradora?                            |
| Angie       | Llegué antes que ustedes. Mucho antes.   |
| Nave B      | ¿Cuánto tiempo?                          |
| Angie       | Lo suficiente para dejar de apurarlos.   |
| Angie       | No podía decirlo. Ella tenía que entrar. |
| Nave A      | Siempre tan aguafiestas.                 |

## La salida

Todavía no hay desafío: después de la revelación va directo el final, que ya cuenta la salida desde
el otro lado. La exploradora ya entró, así que el final no la tiene transmitiendo desde afuera:
Angie dice "Ahora sí puedo intervenir." (`c12-intervenir`), el capitán junta "Sus signals y
nuestros operadores." (`c12-juntos`) y, con todo establecido, Angie les dice "Salgan de una vez,
lentos." (`c12-lentos`).

Lo que falta es el desafío final: un sistema que mezcla signals y RxJS, para completar con varios huecos. La
tripulación pone lo suyo (operadores) y Angie lo suyo (signals): "Nada de lo suyo sobra" (`c8-reves`)
deja de ser consejo y pasa a ser la salida. Angie, ya libre, interviene por primera vez: "Ahora sí
puedo intervenir." (línea nueva).

Toma de 6/2 (`rxResource`), de 8/2 (`toSignal`, `toObservable` y `untracked`) y de 10/1
(`debounceTime` con `switchMap`), y vuelven los operadores del minijuego: los que al principio no
alcanzaban, ahora funcionan traducidos a signals (J4, 2026-11-22).

### El desafío final: el motor de salida

Hay que resolverlo para escapar, y Angie ayuda un poco más con cada intento, así nunca es un muro
([ADR 0028](../adr/0028-el-final-se-resuelve-para-escapar.md)). Es un solo sistema, el motor que los
saca, con seis huecos: tres de la tripulación y tres de Angie.

```ts
const rumbo = toSignal(toObservable(viento).pipe(debounceTime(400), switchMap(calcularRumbo)));
const empuje = rxResource({
  params: () => rumbo(),
  stream: ({ params }) =>
    carga$.pipe(
      filter((c) => c === 'combustible'),
      map(() => params.velocidad * 2),
      tap((v) => panel.mostrar(v)),
    ),
});
effect(() => motor.empujar(empuje.value(), untracked(escudo)));
```

| Hueco               | De quién | Opciones, la rota primero                        | Qué pasa con la rota                                       | Viene de  |
| ------------------- | -------- | ------------------------------------------------ | ---------------------------------------------------------- | --------- |
| `filter`            | Nave B   | `tap` · `map` · `filter`                         | El agua llega al motor                                     | Minijuego |
| `map`               | Capitán  | `tap` · `filter` · `map`                         | Al motor le llega la carga, no el empuje                   | Minijuego |
| `tap`               | Nave A   | `map` · `filter` · `tap`                         | El panel se ve, pero al motor no le llega nada             | Minijuego |
| `toSignal(`         | Angie    | `.subscribe((r) => (rumbo = r))` · `toSignal(`   | El rumbo queda en una variable y el empuje nunca se entera | 8/2       |
| `rxResource({`      | Angie    | `effect` con `subscribe` a mano · `rxResource({` | Cada rumbo nuevo deja otra suscripción viva                | 6/2       |
| `untracked(escudo)` | Angie    | `escudo()` · `untracked(escudo)`                 | Cada cambio del escudo dispara un empuje de más            | 8/2       |

- **Los huecos de la tripulación van primero** y son los del minijuego, en el mismo orden de
  opciones: los reconocen, y esta vez el motor responde.
- **`debounceTime` y `switchMap` ya están escritos**, de La tormenta: el viento sopla a ráfagas y el
  rumbo se calcula cuando se calma.
- **Dos lecturas:** la distancia al borde, que baja con cada hueco sano, y los avisos de más, que
  suben con cada pieza rota. El último hueco sano abre la salida, sin cartel.
- **La ayuda de Angie**, por intento fallido: qué hizo la pieza elegida, después el renglón, y al
  final solo dos opciones en ese hueco.

Es un `ManipulableChallenge` con seis perillas, así que la regla se prueba como función pura con el
barrido de los demás desafíos.

## Epílogo

Dos escenas, aprobadas por Damian el 2026-12-21 (H12): la colina y la flota. Cuentan sin nombrarlo
cómo cambió Angular: primero la actitud, después la API ([canon](./README.md), "La vuelta a casa").
Están en el juego desde el 2026-12-21, después del final y en sus dos ramas
([ADR 0041](../adr/0041-el-epilogo-va-en-las-dos-ramas-del-final.md)): son las cinemáticas 14 y 15, y
la flota queda como el último cuadro. Tienen voz desde el mismo día; la del niño es provisoria
([voces](../voces.md)).

### La colina, todos juntos

**Ley:** Lo que se entiende, se lleva a casa.

La colina otra vez, ahora con todos. Angie ya no mira el sol con melancolía. Puede insinuar que la
tripulación empieza a cambiar, porque Signal Space transforma con el tiempo (H4).

| Quién   | Línea                                     |
| ------- | ----------------------------------------- |
| Nave B  | Helado de chocolate. Lo prometido.        |
| Nave A  | ¿Y mis papas fritas?                      |
| Angie   | Esta vez nadie te interrumpe.             |
| Capitán | Allá nos esperan. Volvamos a casa.        |
| Nave B  | ¿Y si en casa no entienden signals?       |
| Angie   | Ustedes tampoco entendían. Y aprendieron. |
| Angie   | Vamos. Sin apuro.                         |

La exploradora es la que pisó las papas fritas (`casa-unas`) y los apuraba (`casa-apuren`): acá
cierra las dos cosas.

### La flota

**Ley:** Un cambio se adopta cuando deja de dar miedo.

Vuelven a casa los cuatro, la familia completa (H2). La flota es pesada y lejana: un manual enorme
que nadie abre y un puente de mando a puertas cerradas.

| Quién            | Línea                                     |
| ---------------- | ----------------------------------------- |
| Capitán          | Traemos signals. ¿Cómo los convencemos?   |
| Angie            | No los convenzan. Pregunten qué les pesa. |
| Niño de la flota | El manual. Me da miedo abrirlo.           |
| Nave B           | A mí también me daba miedo.               |
| Nave A           | Entonces, uno que se pueda tocar.         |
| Capitán          | ¿Cambiamos toda la flota hoy?             |
| Angie            | Una nave a la vez.                        |
| Capitán          | Empecemos por la tuya.                    |

- **El niño** es el que saluda desde un ojo de buey en el [lore](./lore-inicial.md). Es el único
  personaje nuevo y necesita una voz propia.
- **Nave B** puede decir lo del miedo porque es la novata a la que le explicaron el manual.
- **"Empecemos por la tuya"** se lo dice al niño: su ventana es la primera que pasa a signals, y ahí
  empieza la mejora de la flota.

### El cierre del narrador

Aprobado por Damian el 2026-12-21 (versión A): así termina la historia. Lo dice el narrador del
[lore](./lore-inicial.md), la voz que la abrió, sobre el último cuadro, con la flota llegando al
hogar que fundaron (H14). No nombra a Angie: el narrador no la conoce, y quien jugó ya sabe quién es
"una amiga".

| #   | Narrador                                  |
| --- | ----------------------------------------- |
| 1   | Al final, la humanidad dejó atrás         |
| 2   | aquello sobre lo que se había construido. |
| 3   | Y en ese mundo que parecía caos           |
| 4   | encontró un hogar mejor que el que tenía. |
| 5   | No lo encontró por ser más rápida.        |
| 6   | Lo encontró porque alguien la esperó.     |
| 7   | Porque una amiga esperó toda una vida     |
| 8   | a los suyos, sin apurarlos.               |
| 9   | Eso nunca lo tuvo la IA.                  |
| 10  | Eso era la familia.                       |

- **"Eso nunca lo tuvo la IA."** cierra el círculo con el lore, donde la IA dejó de necesitarlos.
- **"Sin apurarlos"** retoma a la exploradora que se volvió paciente ("Lo suficiente para dejar de
  apurarlos.").
- **"No por ser más rápida"** contesta los "lentos" de la exploradora: no ganaron por velocidad.
- Falta en el juego y falta su voz (la del narrador del lore).

### La mejora de la flota

Después del epílogo, la flota se migra por partes. Cada mejora es un desafío chico, de migrar algo a
signals: la base mejora usando lo aprendido. No se paga con monedas, que alcanzan justo para las
piezas de las naves ([ADR 0039](../adr/0039-las-monedas-y-el-taller-de-las-naves.md)). Lo que se
puede migrar sale de cómo cambió Angular:

| En Angular                        | En la flota                                                         |
| --------------------------------- | ------------------------------------------------------------------- |
| Las conversaciones que dan PRs    | Un tablero con pedidos de la flota, y quien juega elige cuál va     |
| angular.dev                       | El manual pasa a ser hojas que se tocan                             |
| La mascota                        | La flota dibuja su emblema entre todos (bocetos inventados)         |
| Standalone, signals e hidratación | Naves que se sueltan del armazón, ventanas que se encienden si leen |
| Una comunidad de muchos países    | Saludos por radio en varios idiomas                                 |

## Después del final: la heladería de la colina

`/practica/carrito` pasa a ser "la heladería de la colina" (J6, 2026-11-22): un juego para después
del final, con la misma lógica de `cart.model.ts` y los productos del epílogo (el helado de
chocolate, las papas fritas).

## Los 42 desafíos

| Etapa                   | Desafíos de hoy                                                                                                                                                                                                   |
| ----------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| El manual de a bordo    | 0/1 El HTML es un árbol de nodos. · 0/2 El DOM está vivo. · 0/3 No todo cambio cuesta lo mismo. · 0/4 A mano, te olvidás un lugar. · 0/5 Zone.js revisa todo el árbol.                                            |
| La voz y Angie          | 0/6 El signal avisa a quien lo lee.                                                                                                                                                                               |
| La moneda que avisa     | 1/1 Variables (repaso pre-signals) · 1/2 Qué es un signal · 1/3 Tipos de signal · 1/4 Leer un signal: el getter () · 1/5 Writable Signal · 1/6 Update Signal · 1/7 Read-only signals: asReadonly()                |
| La red de mercado       | 2/1 Computed signals · 2/2 Dependencias dinámicas · 2/3 Perezoso y memoizado                                                                                                                                      |
| La baliza               | 3/1 Dependencias del effect · 3/2 Intervalo filtrado · 3/3 Limpieza con onCleanup                                                                                                                                 |
| Las coordenadas gemelas | 4/1 Igualdad por defecto (Object.is) · 4/2 Función equal custom                                                                                                                                                   |
| El mapa de rutas        | 5/1 linkedSignal: reinicio con la fuente · 5/2 linkedSignal: preservar si sigue válida                                                                                                                            |
| La transmisión          | 6/1 resource(): loader con Promise · 6/2 rxResource(): stream de RxJS · 6/3 httpResource(): pedir por URL                                                                                                         |
| El repetidor            | 7/1 input() y output() basados en signals · 7/2 model(): binding two-way con [(value)] · 7/3 input.required() y transform · 7/4 Formularios con signals · 7/5 Reglas que reaccionan · 7/6 Transmitir con submit() |
| Los pipes se traducen   | 8/1 viewChild() como signal · 8/2 toSignal() · toObservable() · untracked() · 8/3 viewChildren() como signal · 8/4 contentChild() y contentChildren()                                                             |
| La antena               | 9/1 afterRenderEffect(): medir el DOM · 9/2 effect((onCleanup) => …)                                                                                                                                              |
| La tormenta             | 10/1 Debounce con RxJS · 10/2 Debounce a mano (effect + onCleanup) · 10/3 debounced() nativo                                                                                                                      |
| Quien lee, avisa        | 11/1 Change detection sin Zone.js                                                                                                                                                                                 |

Son 6 + 15 + 15 + 6 = 42. Las cinco leyes del manual y la de Signal Space llevan el desafío adentro
de su página, sobre el mismo código que la demo; los otros 36 son de perilla (`*-systems.ts`).

Algunos se pisan o encajarían mejor en otro lado: 1/1 (variables, antes de signals) podría ir al
manual de a bordo; 3/2, 3/3 y 9/2 enseñan tres veces la limpieza de un efecto; 10/1 a 10/3 son tres
formas del mismo debounce, y la de RxJS ya vive en el final. Se revisan al rehacer cada etapa, sin
perder ninguna ley (J5, 2026-11-22).

## Lo que se reusa y lo que se rehace

| Se reusa                                                                      | Por qué                                                                  |
| ----------------------------------------------------------------------------- | ------------------------------------------------------------------------ |
| `libs/manipulable-challenge.ts`, los 11 `*-systems.ts` y su barrido de los 36 | Son la lógica de cada desafío, ya probada como función pura              |
| `libs/cd-tree.ts`                                                             | El árbol de las páginas 5 y 6 y de Quien lee, avisa                      |
| `libs/partida.ts`                                                             | El guardado, con una versión nueva                                       |
| `libs/sonido.ts`, `libs/resorte.ts`, `libs/muelle.ts`, `libs/rastros.ts`      | El sonido, los resortes, el reloj de muelles y los rastros de los toques |
| `armarReloj` (`prologo-guion.ts`) y `REGLAS_GUION` (`cinematica-guion.ts`)    | El reloj derivado del texto y las reglas del guion                       |
| Las naves del prólogo, la colina, el aviso, `mascota-viva` y el par de Tusi   | Ya son la estética nueva                                                 |
| La ley de cada capítulo                                                       | Son las reglas que Angie promete enseñar                                 |

| Se rehace                                    | Por qué                                                                                                 |
| -------------------------------------------- | ------------------------------------------------------------------------------------------------------- |
| `molecule-engine.ts` (el recorrido molécula) | Era la UI de los niveles. Hecho: se borró ([ADR 0021](../adr/0021-el-motor-de-la-molecula-se-borra.md)) |
| Las 42 pantallas de los desafíos             | Pasan a ser aparatos del mundo                                                                          |
| `cinematicas/escenas/`                       | Las cinemáticas por capítulo pasan a ser etapas                                                         |
| La bitácora, `/cine/<n>` y la URL `?nivel=`  | Están atadas a los números de capítulo                                                                  |

## Cómo se construye

Decidido el 2026-11-22:

- **Una etapa por vez (T3).** La historia nueva crece al lado del recorrido actual, y cada etapa
  nueva retira lo que reemplaza, para que cada cambio se lea como un diff (`CONTRIBUTING.md`). Así
  se hicieron el manual de a bordo, que sacó 0/1 a 0/5 de la molécula, y el árbol de Signal Space,
  que sacó 0/6 y con él la Introducción.
- **Las pantallas pasan al formato del manual (T13)**: qué hacer, la demo, la escena de la nave y el
  desafío, en una sola pieza, una etapa por vez, como la Introducción.
- **La partida migra (T4).** Cada etapa que retire sub-niveles suma su migración en `MIGRACIONES`
  (`libs/partida.ts`), como las versiones 2 y 3.
- **El gate de prosa sigue a las pantallas (T6).** Si una pantalla se muda, la raíz del escaneo de
  `scripts/prose-budget.mjs` se mueve con ella, para que no mida cero sin avisar.
- **Carpeta nueva, scope nuevo (T2).** Si la historia vive en una carpeta nueva, su fila y su scope
  se suman a la tabla de `AGENTS.md` en el mismo cambio.
- **El motor de animación es el del repo (T1).** El prólogo y las cinemáticas usan el método de
  `/animacion-vectorial` (causa y reacción, planos, luz, resortes, un solo impacto) con CSS, Web
  Animations, `libs/resorte.ts`, `libs/muelle.ts`, `libs/rastros.ts` y `emitirImpacto`. GSAP queda
  donde ya está (las láminas del manual y la del árbol); sumarlo al prólogo o a las cinemáticas
  sería un cambio de stack y pediría su ADR.
