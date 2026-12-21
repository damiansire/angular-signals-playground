# Propuesta: la sociedad de los varados (capítulos 1 y 2)

**Estado: propuesta.** Están decididos el destino (H14: la sociedad es el hogar), Remache con voz propia (H15) y una sola moneda (H16), y está aprobado el texto entero de los capítulos 1 y 2 (las dos cinemáticas y sus diez páginas), todo el 2026-12-21; lo demás no es canon todavía: el [README](./README.md) y el
[recorrido](./recorrido.md) siguen mandando hasta que Damian apruebe cada pieza. Las líneas son
borradores: cada una se le muestra con su texto exacto antes de entrar a un guion.

Origen: idea de Damian del 2026-12-21. La tripulación sigue explorando con la guía de Angie, encuentra
un planeta con una nave estrellada y decide ayudarla. Angie les cuenta que hay muchos varados en este
espacio, y la tripulación decide entender el mundo fundando una sociedad: primero una moneda, con un
dinero inicial por nave, y después una red de mercado entre planetas, con precios y dinero de flota.
La meta de fondo es construir la sociedad interplanetaria y traer después a todos sus amigos. Son
naves que recién llegan a un espacio desconocido y solo conocían Zone.js.

El punto abierto tiene id en [pendientes](./pendientes.md): H17. H14, H15, H16 y J9 se cerraron el 2026-12-21.

## Cómo encaja en el canon

- **Los varados ya tienen explicación.** Si la anomalía arrastró a la tripulación, arrastró a otros
  antes. Angie lo sabe porque estuvo sola ahí muchísimo tiempo.
- **"Traer a todos sus amigos" cierra el lore.** El lore dice que la flota busca "un planeta al que
  llamar hogar"; la sociedad que fundan es ese hogar (H14, decidido el 2026-12-21).
- **Angie guía sin intervenir.** Por el bucle no puede intervenir: ellos construyen y ella les dice
  qué probar. Es la guía continua de J9, ahora con historia.
- **La moneda de la historia es la del juego** (H16, decidido el 2026-12-21). La que se gana en cada desafío
  ([ADR 0039](../adr/0039-las-monedas-y-el-taller-de-las-naves.md)) es la que funda la sociedad, y
  su saldo ya es un `computed()`: el capítulo 2 lo enseña con algo que quien juega tiene.
- **Una pista nueva.** La nave varada vio durante años una lucecita que hacía señales de noche: la
  lamparita de Angie ([su planeta](../planeta.md)). "¿Eras tú?" Angie esquiva: "Muchas luces se ven
  de noche." No revela nada y suma a las pistas sembradas. Va al abrir la cinemática 2.

## Remache, la nave varada (H15, decidido el 2026-12-21)

Una nave de carga vieja, estrellada hace años, que todavía piensa como en Zone.js: anota todo en una
pizarra y grita cada cambio a todo el planeta. En cada página, **lo roto es la costumbre de Remache y
el arreglo es signals**: cada desafío tiene un "antes" con cara.

Tiene voz propia, distinta de la de la tripulación y de Angie. Se elige de oído y se genera
cuando su texto esté aprobado, porque generar gasta crédito ([voces](../voces.md)).

## Capítulo 1 · La moneda que avisa

**En el juego desde el 2026-12-21**, con el texto aprobado y con voz, salvo las líneas de Remache,
que esperan la suya (H15) y mientras tanto van con blips. La línea "Mira" de 1/3
quedó con nueve palabras, una más que el techo de una línea: está tal cual se aprobó, y la versión
de ocho es decisión de Damian.

El objeto de apertura sigue siendo la caja ámbar: ahora es la alcancía. En la cinemática está caída
al lado de Remache en su planeta, sube como alcancía cuando el capitán pide una moneda y la primera
moneda cae adentro con "Empiecen por guardar un número".

### Cinemática

**Aprobada por Damian tal cual el 2026-12-21.** Reemplaza las siete líneas de hoy, de `c1-caja` a
`c1-como-leer`. Falta su puesta (Remache y el planeta se dibujan) y la voz de cada línea.

| Quién   | Línea                                       |
| ------- | ------------------------------------------- |
| Nave B  | Ahí abajo. Una nave estrellada.             |
| Remache | ¡Al fin alguien! Llevo años varada.         |
| Capitán | ¿Hay más como tú?                           |
| Angie   | Muchos. Varados a lo largo de este espacio. |
| Nave A  | Si nos juntamos… somos una sociedad.        |
| Capitán | Y una sociedad necesita una moneda.         |
| Angie   | Empiecen por guardar un número.             |

### Páginas

| Página               | Qué pasa                                                                                                                                                                                                             | Desafío (lo roto → el arreglo)                                       |
| -------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------- |
| 1/1 Variables        | La pizarra de Remache. Los tipos son lo que guarda la sociedad: monedas (Number), nombre de nave (String), ¿vuela? (Boolean), ficha (Object), carga (Array). `const` es el nombre, que no cambia; `let`, las monedas | `let monedas`: le pagan y nadie se entera → `signal`                 |
| 1/2 Qué es un signal | Pasan los valores de la pizarra a alcancías que avisan                                                                                                                                                               | El tablero de la plaza mostraba una copia → lee `monedas()`          |
| 1/3 Tipos            | Tres cajas: la billetera de cada nave (Writable), lo que ve el vecino (solo lectura) y el total de la sociedad (computed)                                                                                            | Nave B intenta escribir el total → se escribe la billetera           |
| 1/4 Getter           | `monedas` es la alcancía; `monedas()`, lo que tiene adentro                                                                                                                                                          | `monedas * 2` → `monedas() * 2`                                      |
| 1/5 set              | **El dinero inicial.** El capitán: "Cada nave arranca con 10."                                                                                                                                                       | `set(monedas + 1)` → `set(monedas() + 1)`                            |
| 1/6 update           | El primer pago: Remache arregla un motor y cobra 3                                                                                                                                                                   | `set(3)`: "¡Me borraste los ahorros!" → `update((m) => m + 3)`       |
| 1/7 asReadonly       | **La falsificación:** Nave B se da 1000 monedas sola                                                                                                                                                                 | Solo la tesorería del capitán escribe; el resto lee → `asReadonly()` |

### Las líneas de cada página

**Aprobadas por Damian tal cual el 2026-12-21.** Cada página tiene cinco momentos: la llegada (el
problema), Angie dice qué tocar y qué mirar (J9), el desafío (la costumbre vieja, lo roto) y la
resuelta (lo que entendieron). ♻ marca un texto que ya existe con voz grabada; las otras 30 líneas
necesitan voz nueva. Remache habla en femenino, como en la cinemática ("Llevo años varada"). La
pista de la lamparita no va en este capítulo: abre la cinemática 2.

**1/1 · Variables: la pizarra de Remache**

| Momento  | Quién   | Línea                                    |
| -------- | ------- | ---------------------------------------- |
| Llegada  | Remache | Mi pizarra. Ahí anoto todo lo mío.       |
| Toca     | Angie   | Elige qué guardar. Después, un valor.    |
| Mira     | Angie   | El nombre no cambia. Las monedas, sí.    |
| Desafío  | Remache | Me pagaron uno. ¿Por qué nadie aplaudió? |
| Resuelta | Capitán | En una caja que avisa, todos se enteran. |

**1/2 · Qué es un signal: de la pizarra a las alcancías**

| Momento  | Quién   | Línea                                  |
| -------- | ------- | -------------------------------------- |
| Llegada  | Nave A  | Pasemos la pizarra a cajas que avisen. |
| Toca     | Angie   | Toca cada valor. Guárdalo en una caja. |
| Mira     | Angie   | Número, texto o lista: todo entra.     |
| Desafío  | Remache | Mi tablero copia el número. ¿Está mal? |
| Resuelta | Nave B  | ¡El tablero se enteró solo!            |

**1/3 · Tipos: la billetera, lo que ve el vecino y el total de la sociedad**

| Momento  | Quién   | Línea                                             |
| -------- | ------- | ------------------------------------------------- |
| Llegada  | Capitán | ¿Todas las cajas se pueden escribir?              |
| Toca     | Angie   | Toca cada caja. Mira cómo nace.                   |
| Mira     | Angie   | Solo la billetera se escribe. Las otras, se leen. |
| Desafío  | Nave B  | Voy a escribir el total de todos.                 |
| Resuelta | Nave A  | El total no se escribe. Se calcula.               |

**1/4 · Getter: contar lo que hay adentro**

| Momento  | Quién   | Línea                                               |
| -------- | ------- | --------------------------------------------------- |
| Llegada  | Remache | ¿Y cómo cuento lo que hay adentro?                  |
| Toca     | Angie   | Llama a la caja: abre y cierra paréntesis.          |
| Mira     | Angie   | Sin paréntesis, tienes la caja. Con ellos, monedas. |
| Desafío  | Remache | Quiero el doble, pero me sale cualquier cosa.       |
| Resuelta | Nave B  | ♻ Con paréntesis. Así sabe quién la lee.            |

**1/5 · set: el dinero inicial**

| Momento  | Quién   | Línea                                       |
| -------- | ------- | ------------------------------------------- |
| Llegada  | Capitán | Cada nave arranca con 10.                   |
| Toca     | Angie   | Escribe cuánto. Toca set en cada billetera. |
| Mira     | Angie   | Mira: la billetera toma justo ese número.   |
| Desafío  | Remache | Le sumo uno y se rompe.                     |
| Resuelta | Capitán | ♻ Con set cambia, y todos se enteran.       |

**1/6 · update: el primer pago**

| Momento  | Quién   | Línea                               |
| -------- | ------- | ----------------------------------- |
| Llegada  | Remache | Arreglé tu motor. Son tres monedas. |
| Toca     | Angie   | Toca cobrar varias veces.           |
| Mira     | Angie   | Cada cobro parte de lo que había.   |
| Desafío  | Nave A  | ¡Me borraste los ahorros!           |
| Resuelta | Nave A  | ♻ update parte del valor de antes.  |

**1/7 · asReadonly: la falsificación**

| Momento  | Quién   | Línea                                           |
| -------- | ------- | ----------------------------------------------- |
| Llegada  | Nave B  | Me di mil monedas. ¿Soy rica?                   |
| Toca     | Angie   | Suma desde la tesorería. Después, desde afuera. |
| Mira     | Angie   | Afuera se lee. Solo la tesorería escribe.       |
| Desafío  | Capitán | ♻ Que la lean todos. Que la escriba uno.        |
| Resuelta | Nave B  | ♻ asReadonly: se mira, no se toca.              |

## Capítulo 2 · La red de mercado

**En el juego desde el 2026-12-21**, con el texto aprobado y con voz, salvo las de Remache, como el
capítulo 1. Las seis líneas ♻ conservan su voz grabada.

La molécula punteada pasa a ser la red: planetas unidos por líneas punteadas. En la cinemática,
Remache le pregunta a Angie por una lucecita que titila a lo lejos y el cielo se llena de luces; en
el planeta vecino se prenden los varados, cada planeta muestra lo suyo (combustible allá, repuestos
acá) con su precio, y el total de la flota es un nodo punteado que se completa solo desde las tres
billeteras y se apaga cuando nadie lo mira. En el cielo del viaje, la molécula es ahora de planetas.

### Cinemática

**Aprobada por Damian tal cual el 2026-12-21**, con la pista de la lamparita. Reemplaza las siete
líneas de hoy, de `c2-a-mano` a `c2-nadie-lee`.

| Quién   | Línea                                          |
| ------- | ---------------------------------------------- |
| Remache | Tu lucecita… ¿eras tú, de noche?               |
| Angie   | Muchas luces se ven de noche.                  |
| Remache | En el planeta vecino hay más varados.          |
| Nave A  | Ellos tienen combustible. Nosotros, repuestos. |
| Capitán | Entonces cada cosa necesita un precio.         |
| Nave B  | ¿Y cuánto tiene la flota entera?               |
| Angie   | Nadie lo anota. Se entera por otro.            |
| Angie   | Fíjense qué pasa si nadie lo mira.             |

Las dos primeras son la pista de la lamparita. Las dos últimas de Angie siguen la idea de las de hoy
(`c2-por-otro`, `c2-nadie-lee`): la última deja preparada la 2/3.

### Páginas

| Página                     | Qué pasa                                                                                                               | Desafío                                                           |
| -------------------------- | ---------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------- |
| 2/1 computed               | El precio con flete, y el total de la flota como suma de las billeteras (reemplaza la demo de Name y Surname)          | `let conFlete` queda viejo cuando cambia el precio → `computed`   |
| 2/2 Dependencias dinámicas | El envío va por el planeta A o por el B, y el precio lee solo el peaje de la ruta elegida. Remache lee los dos siempre | Subir el peaje de la ruta que no se usa no recalcula              |
| 2/3 Perezoso y memoizado   | Contar la carga de toda la red es caro. Remache recuenta todo cada vez que alguien pregunta: es Zone.js puro           | `computed`: cuenta cuando alguien mira el tablero, y una sola vez |

El código de los desafíos conserva su forma y solo cambian los nombres (`total` → `monedas`), así
que `signals/desafios-contra-angular.spec.ts` sigue valiendo.

### Las líneas de cada página

**Aprobadas por Damian tal cual el 2026-12-21.** Los mismos cinco momentos que en el capítulo 1.
Las seis marcadas con ♻ son las llegadas y resueltas de hoy, que ya encajaban con el mercado y
conservan su voz grabada; las otras nueve, y las ocho de la cinemática, necesitan voz nueva.

**2/1 · computed: el precio con flete y el total de la flota**

| Momento  | Quién   | Línea                                      |
| -------- | ------- | ------------------------------------------ |
| Llegada  | Nave A  | ♻ Mi suma depende de otras cajas.          |
| Toca     | Angie   | Cambia una billetera. Mira el total.       |
| Mira     | Angie   | Nadie suma a mano. El total se entera.     |
| Desafío  | Remache | Anoté el precio con flete. Ya cambió.      |
| Resuelta | Capitán | ♻ Cambió una caja. La suma se rehízo sola. |

**2/2 · Dependencias dinámicas: la ruta decide qué peaje se lee**

| Momento  | Quién   | Línea                                      |
| -------- | ------- | ------------------------------------------ |
| Llegada  | Nave B  | ♻ Según el camino, lee unas cajas u otras. |
| Toca     | Angie   | Elige la ruta. Sube el otro peaje.         |
| Mira     | Angie   | Ese peaje no cuenta: no pasas por ahí.     |
| Desafío  | Remache | Yo leo los dos peajes. Por si acaso.       |
| Resuelta | Nave A  | ♻ Escucha solo lo que leyó la última vez.  |

**2/3 · Perezoso y memoizado: contar la carga de la red**

| Momento  | Quién   | Línea                                         |
| -------- | ------- | --------------------------------------------- |
| Llegada  | Capitán | ♻ ¿Calcula aunque nadie la mire?              |
| Toca     | Angie   | Carga mercadería. Después, mira el tablero.   |
| Mira     | Angie   | Cuenta cuando miras. Y solo una vez.          |
| Desafío  | Remache | Cada vez que preguntan, recuento toda la red. |
| Resuelta | Nave B  | ♻ No. Calcula al leerla, y una sola vez.      |

## Angie guía en cada página (J9)

**Aprobado por Damian el 2026-12-21.** Vale para todo el viaje, no solo para la sociedad. En el
juego desde el 2026-12-21 en las siete páginas del capítulo 1
([ADR 0043](../adr/0043-angie-guia-cada-pagina-del-viaje.md)); el botón dice "Muéstrame", de tú,
como el del manual (H10).

Hoy la explicación de cada página (Concepto, Qué hacer, Qué observar) está escondida en la tarjeta
de `app-concept-card` y solo se abre tocando a Angie. La propuesta: Angie habla sola, en la misma
barra de diálogo que la tripulación, siguiendo lo que hace quien juega.

1. **Al llegar:** la tripulación plantea el problema, como hoy, y Angie dice qué tocar en una línea
   corta ("Elige un tipo. Después, un valor.").
2. **Cuando lo toca:** Angie dice qué mirar ("Mira: el valor llega a las tres cajas.").
3. **El desafío:** Angie lo presenta; al resolverlo, la tripulación dice lo que entendió, como hoy.

La mano guía del manual ([ADR 0009](../adr/0009-el-manual-se-integra-a-la-escena-y-guia-con-la-mano.md),
`guia.logica.ts`) señala qué tocar también en el viaje, con su "▶ Mostrame". La tarjeta deja de ser
el camino principal: tocar a Angie repite su última línea. Cada línea va en ocho palabras o menos,
así que `gate:prosa` baja en lugar de subir. El evento `pista-NN-P`
([ADR 0035](../adr/0035-el-recorrido-de-cada-visita-se-sigue-por-la-sesion-de-goatcounter.md))
pierde sentido y pasaría a contar cuándo alguien usa "Mostrame".

## Pendiente: cómo traen a la sociedad al hogar (H17)

Anotado el 2026-12-21, **para después**. Sin propuesta ni líneas todavía.

Está decidido adónde llegan (H14): la sociedad es el hogar que buscaba la flota, y el epílogo la trae
"de a poco, una nave a la vez". Falta cómo:

- **El epílogo aprobado no la nombra.** Sus dos escenas (la colina y la flota) no mencionan a los
  varados ni la mudanza. En la colina el capitán dice "Allá nos esperan. Volvamos a casa.", y en la
  flota empiezan por migrar la ventana del niño a signals. El cierre del narrador ya la da por hecha
  ("la flota llegando al hogar que fundaron").
- **"Una nave a la vez" tiene dos sentidos.** Migrar cada nave a signals (epílogo y "La mejora de la
  flota") y trasladar cada nave al hogar (H14) se funden sin que nada lo explique. Hay que decidir si
  son el mismo gesto o dos.
- **No está dicho quién se mueve.** Si la flota vuelve a Signal Space, o si la sociedad sale a
  buscarla. Tampoco qué hace cada varado más allá de Remache.
- **Depende del capítulo 2.** Su cinemática y sus páginas siguen sin aprobar, y las etapas 3 y 4 del
  arco I quedan para después.

Cuando se retome, se le muestra a Damian el texto exacto de cada línea antes de que entre a un guion.

## Lo que cuesta

- Las 14 líneas de las cinemáticas 1 y 2 y las 20 del viaje se rehacen. Todas tienen voz grabada:
  vuelven a los blips hasta regenerarlas, y regenerar gasta crédito (se pide antes).
- Las 10 demos se re-tematizan: hoy son genéricas (Name y Surname, ShowCount, un formulario).
- Las líneas nuevas de Angie (unas tres por página) también necesitan voz.
- Las etapas 3 y 4 del arco I (la baliza, las coordenadas gemelas) quedan para después, siguiendo el
  hilo de la sociedad.

## Orden de aprobación

1. ~~Las decisiones H14, H15 y H16~~: cerradas el 2026-12-21.
2. ~~La cinemática 1, línea por línea~~: aprobada tal cual el 2026-12-21.
3. ~~Las páginas 1/1 a 1/7~~: aprobadas tal cual el 2026-12-21.
4. ~~La cinemática 2 y las páginas 2/1 a 2/3~~: aprobadas tal cual el 2026-12-21.

Recién con el texto aprobado se toca el código y se generan las voces. Los capítulos 1 y 2 ya están
en el código, y sus voces también (generadas el 2026-12-21), menos las de Remache.
