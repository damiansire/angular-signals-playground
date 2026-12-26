# PROPUESTA aprobada en parte: el planeta base

**Estado: Damian aprobó tres puntos el 2026-12-23 y la primera parte está en el juego**
([ADR 0045](../adr/0045-la-base-se-construye-con-los-desafios-y-el-viaje-cuesta.md)): la base es el
planeta de Remache, si no alcanza se viaja fiado, y la línea de la Nave A en el capítulo 1. Hoy se ve la
base al cerrar los capítulos 1, 2 y 3. **Lo demás sigue siendo propuesta.** Una línea marcada
**candidata** no se graba ni entra a un guion sin el sí de Damian a ese texto. Mandan el
[README](./README.md) y el [recorrido](./recorrido.md).

Sale de una idea de Damian ([H18](./pendientes.md)): tomar un planeta como base, mejorarlo, viajar a
otros por materiales y crear una moneda con economía. Hay una maqueta para verla funcionar, en
`pruebas/planeta-base/index.html` (local, fuera de git).

## La idea en corto

1. **La base.** Angie los guía hasta un planeta vacío, parecido al suyo. Ahí está Remache.
2. **El viaje.** En cada capítulo salen a otro planeta.
3. **El recurso.** Traen una sola cosa, la que falta.
4. **La obra.** Con eso levantan algo en la base. Cada desafío resuelto es una parte, y la obra
   terminada paga: con esas monedas salen al planeta siguiente.
5. **El concepto.** La obra funciona como el concepto del capítulo. No lo decora: es el concepto.

Al final, las once obras están unidas por hilos punteados. **La base entera es un grafo de signals**, y
quien juega lo construyó.

## Cómo se junta con lo aprobado

| Lo que ya hay                                                               | Con la base                                                                | ¿Cambia?          |
| --------------------------------------------------------------------------- | -------------------------------------------------------------------------- | ----------------- |
| El planeta de Remache (cap. 1)                                              | Es la base. Arranca de arena y se pone verde con cada obra                 | El dibujo         |
| La moneda (cap. 1, H16)                                                     | La caja es la primera obra: la tesorería. Además paga los viajes           | Las cuentas       |
| La red de mercado (cap. 2)                                                  | «En el planeta vecino hay más varados» (`c2-vecino`) ya es el primer viaje | No                |
| El hogar (H14)                                                              | El hogar es la base                                                        | Se vuelve visible |
| Cómo llega la sociedad al hogar (H17)                                       | No se muda nadie: la flota viene a la base                                 | **Lo contesta**   |
| El taller ([ADR 0039](../adr/0039-las-monedas-y-el-taller-de-las-naves.md)) | Es el hangar de la base. Abre en los mismos momentos                       | Solo el lugar     |
| El planeta de Angie ([planeta](../planeta.md))                              | No es la base. Se parecen, y eso es una pista                              | Aparece al final  |
| El bucle                                                                    | Angie guía y mira. No carga, no construye y no paga                        | No                |

**Por qué la base no es el planeta de Angie.** Ella tiene ahí su casa y su rosa. Si los lleva, le
preguntan quién es, y no puede contestar hasta la revelación. Quien juega ya vio ese planeta en la
primera pantalla: el parecido le habla a esa persona y no a la tripulación.

## Capítulo por capítulo

Son **ocho viajes**, del 2 al 9. El 1 funda la base, en el 10 la tormenta viene sola y en el 11 no se trae
nada: se apaga algo. Los desafíos y las páginas no cambian en ninguno.

| Cap. | Viajan a                   | Traen             | Construyen                | Es                               | Desafíos |
| ---- | -------------------------- | ----------------- | ------------------------- | -------------------------------- | -------- |
| 1    | (ya están)                 | La caja           | La tesorería              | `signal()`                       | 7        |
| 2    | El planeta vecino          | Combustible       | El mercado                | `computed()`                     | 3        |
| 3    | El planeta coral           | Una lámpara       | La baliza                 | `effect()`                       | 3        |
| 4    | Los planetas gemelos       | Dos pesas iguales | La aduana                 | `equal`                          | 2        |
| 5    | El sector nuevo            | Cartas de rutas   | El puerto                 | `linkedSignal()`                 | 2        |
| 6    | El borde de la banda vieja | Un plato          | La escucha                | `resource()`                     | 3        |
| 7    | El planeta de los cables   | Cables            | El repetidor              | `input()`, `output()`, `model()` | 6        |
| 8    | El planeta de arena        | Vidrio            | El acueducto y el mirador | `toSignal()` y `viewChild()`     | 4        |
| 9    | La cumbre                  | Varillas          | La antena                 | `afterRenderEffect()`            | 2        |
| 10   | (la tormenta viene)        | Su último aviso   | El refugio                | `debounced()`                    | 3        |
| 11   | (la base)                  | Nada              | La pantalla               | Sin Zone.js                      | 1        |

### 1 · La moneda que avisa → la tesorería

- **Por qué es un `signal()`:** guarda un valor y avisa a quien lo leyó. `asReadonly()` es la vitrina:
  todos miran, escribe solo la tesorería.
- **Se reusa:** la cinemática entera, la caja ámbar de Remache y las 7 páginas.
- **Cambia:** nada obligatorio. Falta decir que ese planeta es la base:
  - **aprobada y en el juego** (`c1-base`), Nave A, después de `c1-sociedad`: «Este planeta puede ser la
    base.» Todavía no tiene voz grabada.

### 2 · La red de mercado → el mercado

- **Por qué es un `computed()`:** nadie escribe el total. Sale de otras cajas, se calcula cuando alguien
  lo mira y se guarda hasta que cambia una de ellas.
- **Se reusa:** los dos planetas, el trueque de combustible por repuestos (`c2-carga`), los precios, los
  peajes de la ruta A y B y las 3 páginas.
- **Cambia:** ninguna línea. El viaje, que hoy se dice, se ve.

### 3 · La baliza → la baliza

- **Por qué es un `effect()`:** corre una vez al crearse y repite cuando cambia algo que leyó. Con
  `onCleanup` apaga la anterior antes de repetir, y al destruirse.
- **Se reusa:** la baliza coral, la doble baliza, el rastro y los 3 desafíos. «Suena cuando cambia la caja»
  (`c3-baliza`) queda exacta: la caja es la tesorería.
- **Cambia:** ninguna línea.
- **En el juego desde el 2026-12-24:** destella cuando cambian las monedas
  ([ADR 0047](../adr/0047-en-el-viaje-a-los-planetas-gemelos-se-lleva-una-pesa.md)).

### 4 · Las coordenadas gemelas → la aduana

- **Por qué es `equal`:** compara lo que llega con lo que hay. Si es igual, el valor nuevo no entra y
  nadie se entera. Sin criterio propio usa `Object.is`: mira si es la misma caja, no qué tiene adentro.
- **Se reusa:** la balanza, las tarjetas `{3, 4}` y los 2 desafíos. Las coordenadas de `c4-coordenadas` son
  las de los planetas gemelos.
- **Cambia:** ninguna línea. La aduana se dibuja **pegada a una caja**: `equal` es una opción de esa caja,
  no una pieza suelta.
- **Falta la obra.** El viaje ya se vuela, y sus balanzas muestran el `equal` en el camino.

### 5 · El mapa de rutas → el puerto

- **Por qué es un `linkedSignal()`:** propone la primera ruta, se puede cambiar a mano y, si cambia la
  lista de rutas, vuelve a proponer. También puede conservar la elegida si sigue en la lista.
- **Se reusa:** el mapa plegado, la mano que pisa, el sector nuevo y los 2 desafíos.
- **Cambia:** ninguna línea.

### 6 · La transmisión → la escucha

- **Por qué es un `resource()`:** pregunta afuera y, mientras la respuesta viaja, dice en qué estado está.
  Si la pregunta cambia, la respuesta vieja se descarta.
- **Se reusa:** la primera transmisión de la exploradora entera, los dos paquetes cruzados y los 3
  desafíos. El [recorrido](./recorrido.md) ya dice que eligen una ruta hacia el borde de la banda.
- **Cambia:** ninguna línea. Es el pico del viaje: la obra se levanta **después** de escucharla.

### 7 · El repetidor → el repetidor

- **Por qué es un componente:** `input()` recibe por un borde, `output()` avisa por el otro y con `model()`
  escriben los dos lados. Los formularios (7/4 a 7/6) son su tablero.
- **Se reusa:** el mástil de dos platos, la frecuencia 142 y los 6 desafíos.
- **Cambia:** ninguna línea. Con 6 partes, es la obra que más se ve crecer después de la tesorería.

### 8 · Los pipes se traducen → el acueducto y el mirador

- **Por qué es `toSignal()`:** el agua corre por el caño (el stream) y el tanque tiene siempre un nivel que
  se lee (el signal). `toObservable()` es la canilla del tanque hacia otro caño.
- **Por qué es `viewChild()`:** el mirador encuentra una pieza que ya está en pie. Antes de que exista, no
  ve nada.
- **Se reusa:** los caños de la esclusa, el puente, la pantalla que aparece y los 4 desafíos.
- **Cambia:** ninguna línea. **Son dos obras porque el capítulo enseña dos cosas**, y es el que más dibujo
  nuevo pide. El viaje trae vidrio y no caños: los caños ya son de ellos (`c8-pipes`).

### 9 · La antena → la antena

- **Por qué es `afterRenderEffect()`:** se mide cuando la pantalla ya está pintada. Antes, mide lo viejo o
  mide cero.
- **Se reusa:** el boceto, la regla en cero, los oídos apilados y los 2 desafíos.
- **Cambia:** ninguna línea.

### 10 · La tormenta → el refugio

- **Por qué es `debounced()`:** llegan mil avisos, espera a que la ráfaga pare y deja pasar solo el último.
- **Se reusa:** la ráfaga, «¡sector ocho!», «Ella todavía no terminó de hablar.» y los 3 desafíos. Son tres
  formas del mismo refugio: con RxJS, a mano y la que trae Angular.
- **Cambia:** ninguna línea.

### 11 · Quien lee, avisa → la pantalla

- **Por qué es zoneless:** hasta acá Remache le grita cada cambio a todo el planeta (H15). Al apagar esa
  bocina, se entera solo quien lee. Es una obra que **saca** algo.
- **Se reusa:** el árbol completo, que ahora es la base vista de lejos, y el desafío de 7 nodos a 1.
- **Cambia:** ninguna línea obligatoria. Remache hoy no está en esta cinemática, y su historia se cierra
  acá:
  - **candidata**, Remache, antes de `c11-comprobar`: «¿Y si dejo de gritar?»

## La economía

**La moneda paga los viajes, y cada viaje abre un concepto.** Es tu idea tal cual. Le agrego una sola
cosa: si no alcanza, **te fían**. Con una traba de verdad, quien ya sabe `computed()` y viene por
`resource()` se queda afuera, y los enlaces directos a una página dejan de servir.

1. **Cada desafío resuelto paga una moneda** y levanta una parte de la obra. Son 36.
2. **La obra terminada paga sus partes otra vez:** ya la usan los vecinos. Son otras 36.
3. **Salir a otro planeta cuesta monedas**, y el viaje abre el capítulo siguiente. Los ocho cuestan 36.
4. **El hangar cuesta 36**, con los precios de hoy. Resolver todo alcanza justo para todo.
5. **Si no alcanza, viajas fiado.** El contador dice «Debes 3» en punteado, y lo próximo que ganas lo
   paga. Nunca se cierra una puerta.
6. **Lo que se saltea queda en punteado** y no paga. Se puede volver a construirlo.

Con todo resuelto y sin comprar nada en el hangar, el saldo no se queda corto nunca:

| Capítulo          | 1   | 2   | 3   | 4   | 5   | 6   | 7   | 8   | 9   | 10  | 11  |
| ----------------- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| El viaje cuesta   | —   | 3   | 4   | 4   | 4   | 5   | 5   | 5   | 6   | —   | —   |
| El capítulo paga  | 14  | 6   | 6   | 4   | 4   | 6   | 12  | 8   | 4   | 6   | 2   |
| Queda al cerrarlo | 14  | 17  | 19  | 19  | 19  | 20  | 27  | 30  | 28  | 34  | 36  |

En la maqueta se ve con «¿Y si lo salta?»: salteando del 2 al 4, el viaje del 5 sale fiado.

**Va a cambiar cuando se pueda construir con la mano** (aprobado el 2026-12-26): la obra terminada pagará el
doble que hoy, y lo que se gana de más es para eso. La cuenta está en
[su propuesta](./propuesta-construir-el-planeta.md#lo-que-cuesta).

| Decisión vigente                                                                                    | ¿Aguanta?                                                                                   |
| --------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------- |
| [ADR 0002](../adr/0002-capa-de-juego-cinematicas-partida-y-sonido.md): no se bloquea                | Sí. Lo fiado y lo punteado son la «deuda visible» que ya pide                               |
| ADR 0002: silencio al acertar                                                                       | Sí. Se cobra todo junto al cerrar el capítulo, no en cada acierto                           |
| [ADR 0039](../adr/0039-las-monedas-y-el-taller-de-las-naves.md): una moneda por desafío, y nada más | **No. Se reemplaza:** también paga la obra terminada, y el viaje cobra                      |
| ADR 0039: las nueve piezas cuestan 36                                                               | Sí, con los mismos precios                                                                  |
| ADR 0039: «Después: la base es la flota»                                                            | **No. Se reemplaza:** la base es el planeta. Migrar la flota queda para después del epílogo |

**Los otros dos caminos:**

- **Viajar gratis.** La moneda queda solo para el hangar, como hoy. No cambia ninguna regla, pero la
  moneda no abre nada, que es lo que pediste.
- **Una puerta de verdad.** Sin monedas no se viaja. Rompe la regla de no bloquear y los enlaces directos.

**Se guardan solo los viajes pagados** (corregido al hacerlo). Lo construido sale de los desafíos
resueltos. Los viajes no pueden salir de los capítulos vistos: una partida de antes encontraría una deuda
por viajes que fueron gratis. Entrar por un enlace directo no cobra.

## La revelación y el final

- **La revelación:** cuando Angie dice «Llegué antes que ustedes. Mucho antes.» (`r-antes`), la cámara
  muestra **su planeta al lado de la base**. Se parecen. Nadie lo comenta. No pide líneas nuevas.
- **El final:** el motor de salida arranca desde la base. «Quedan enlaces punteados» (`c12-punteados`) ya
  describe las obras salteadas.
- **El epílogo:** la colina y la flota quedan igual, con sus 15 líneas.
- **El cierre del narrador:** «encontró un hogar mejor que el que tenía» se dice sobre la base, con las
  naves llegando de a una. Es la respuesta a H17.

## Lo que cuesta

**Líneas:** la del capítulo 1, que ya entró, y a lo sumo una más, la candidata del 11. Cada una lleva su voz en español y en inglés.

Aparte, y con base o sin ella, a los capítulos 3 a 11 les faltan las líneas de Angie (J9): 26 páginas por 3
momentos, **78 líneas**. Conviene decidir la base antes de escribirlas, así ya la nombran.

**Una sola vez, para todos los capítulos:**

- El suelo de la base, sacado del planeta de Angie (hoy el suelo y sus cosas están en un mismo dibujo).
- Una escena de ida y vuelta, la misma para los ocho viajes: cambian el planeta y lo que traen. Se pasa
  con un toque.
- La pantalla de la base al cerrar un capítulo.
- Las cuentas: qué está construido, cuánto se ganó y cuánto costó viajar. Funciones puras y con tests.

**Por capítulo:**

| Cap. | Dibujo nuevo                                                       | Tamaño  |
| ---- | ------------------------------------------------------------------ | ------- |
| 1    | La caja, en siete partes                                           | Mediano |
| 2    | El mercado, parado en el suelo (hoy son planetas que flotan)       | Mediano |
| 3    | Un planeta y una lámpara. La baliza ya se para sola                | Chico   |
| 4    | Dos planetas y las pesas. La balanza, pegada a una caja            | Chico   |
| 5    | Tres planetas chicos y las cartas                                  | Chico   |
| 6    | Un planeta y el plato. El orden con la transmisión se cuida a mano | Mediano |
| 7    | Un planeta, los cables y seis partes                               | Mediano |
| 8    | Un planeta, el tanque con su nivel y el mirador                    | Grande  |
| 9    | Un planeta y las varillas                                          | Chico   |
| 10   | El refugio entero, que hoy no existe                               | Mediano |
| 11   | La base vista de lejos, con los hilos encendidos                   | Mediano |

Los once objetos del mundo ya existen (`objetos-del-mundo.ts`), pero sus palos son de tinta oscura y se
pierden contra el cielo de noche. Hay que aclararlos.

## En qué orden

1. **Hecho (2026-12-23). La base al cerrar los capítulos 1 y 2**, con sus monedas. Sin viajes, sin líneas y sin voces. Ya se juega y ya dice si
   la idea gusta.
2. **Hecho (2026-12-24). El viaje al planeta vecino, y también al planeta coral.** Los vuela quien juega
   ([ADR 0046](../adr/0046-el-viaje-al-planeta-siguiente-se-vuela.md)).
3. **Los capítulos 3 y 4**, junto con sus líneas de J9. Hechos (2026-12-24): la baliza y el viaje a los
   planetas gemelos. Faltan la aduana y las líneas. El arco I queda completo, con el hangar.
4. **El arco II**, del 5 al 8.
5. **El arco III**, la revelación y el último cuadro.

Cada paso se puede publicar solo. Si se frena en el 3, el juego queda entero.

## Lo que solo decide Damian

Las preguntas 1 y 2, y la línea del capítulo 1, ya tienen su sí (2026-12-23). La 3, también (2026-12-26).
Faltan las otras.

| #   | Pregunta                                          | Recomiendo                                                                                        |
| --- | ------------------------------------------------- | ------------------------------------------------------------------------------------------------- |
| 1   | ¿Qué planeta es la base?                          | El de Remache, dibujado como el de Angie                                                          |
| 2   | ¿La moneda abre conceptos?                        | Sí: paga el viaje que los abre. Si no alcanza, te fían                                            |
| 3   | ¿En qué se gastan las monedas?                    | Un tercio en viajes, otro en el hangar y otro en [construir](./propuesta-construir-el-planeta.md) |
| 4   | ¿Se ve el planeta de Angie en la revelación?      | Sí, sin que nadie lo diga                                                                         |
| 5   | ¿La base es el hogar al que llega la flota? (H17) | Sí. No se muda nadie                                                                              |
| 6   | ¿Entran las dos líneas candidatas?                | La del capítulo 1, sí. La de Remache, al llegar al 11                                             |

## Dudas técnicas

- **La bocina de Remache.** El árbol de Signal Space ya muestra, antes del capítulo 1, que ahí nadie revisa
  todo. La bocina tiene que leerse como **costumbre de Remache**, traída de casa, y no como ley de este
  mundo. Además, Zone.js no dice qué cambió: avisa que algo pudo cambiar, y se revisa todo.
- **La aduana** es la metáfora más frágil: dibujada suelta, parece que `equal` fuera una pieza aparte.
- **`debounced()`** es experimental en Angular 22. Si cambia, el refugio sigue valiendo con RxJS y a mano.
- **La limpieza** se enseña en 3/2, 3/3 y 9/2. La base no arregla esa repetición.
