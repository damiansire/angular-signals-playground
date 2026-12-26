# La historia: canon

Lo que es verdad en el mundo de _Las aventuras de Angie por el SignalVerso_. Este archivo manda: si
un guion, una escena o un comentario lo contradice, se corrige el otro, o se discute acá primero.

- [Recorrido](./recorrido.md): la historia de la colina al epílogo, etapa por etapa, con los 42
  desafíos ubicados.
- [La cinemática del lore](./lore-inicial.md): por qué la tripulación vive en el espacio, con las
  líneas del narrador y su puesta.
- [Pendientes](./pendientes.md): lo que falta cerrar, cada punto con su propuesta.
- [La sociedad de los varados](./propuesta-la-sociedad.md): los capítulos 1 y 2 (2026-12-21),
  aprobados y en el juego.
- [Lecciones de anime-what-if](./lecciones-de-anime-what-if.md): qué aprendió El Borrador sobre
  retener, contar y dibujar, aplicado al arranque, y [cómo probar el arranque](./probar-el-arranque.md)
  con alguien que no conoce el juego.
- [ADR 0003](../adr/0003-historia-continua-angie-es-la-exploradora.md): la decisión de pasar de
  niveles a una historia continua.

Estado: borrador vivo, decidido con Damian el 2026-11-08. Lo marcado como **propuesta** todavía no
está decidido.

## La historia en un párrafo

Al principio, la IA necesitaba a los programadores, y ellos le enseñaron el mundo; después dejó de
necesitarlos y se quedó con la Tierra. La humanidad se vio obligada a huir al espacio
Zone.js, lento y difícil de navegar, y vive en una flota que busca un planeta al que llamar hogar
([lore](./lore-inicial.md), 2026-12-18 y 2026-12-20). Cuatro naves
de esa flota vuelven a casa, a la flota, después de otro planeta que no sirvió. Una anomalía arrastra a tres hacia Signal Space;
la cuarta, la exploradora, queda afuera. Adentro no sirve ningún operador de RxJS, y una voz les dice
que lo que ven como caos es armonía. La voz toma cuerpo: es Angie, y les enseña las reglas del mundo.
La tripulación aprende e intenta comunicarse con la exploradora. Al final descubre que Angie _es_ la
exploradora: entró a buscarlos, el mundo la dejó mucho antes, y los esperó. Con lo que aprendieron, y
con ella ya libre de ayudar, escapan del caos y vuelven a casa los cuatro, con lo que aprendieron.
En el espacio Zone.js no convencen a nadie: preguntan qué les pesa y migran de a poco, una nave a la
vez (H2, 2026-11-22; H12, 2026-12-21). Es un guiño a cómo Angular cambió primero de actitud: escuchó
a quienes lo usaban, hizo que aprenderlo diera menos miedo y fue migrando el framework por partes.

## El SignalVerso

Es el universo entero, y tiene dos lugares:

| Lugar               | Qué es                                     | Cómo funciona                                                                                                                                                                                               |
| ------------------- | ------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Espacio Zone.js** | El refugio: ahí vive la flota, que es casa | Zone.js revisa todo el árbol después de cada evento, y ahí funcionan los operadores de RxJS. RxJS son las herramientas, no el lugar                                                                         |
| **Signal Space**    | El mundo de Angie                          | Sigue reglas: nadie revisa todo, quien lee avisa. Con ojos de Zone.js se ve como caos (moléculas, partículas que casi los matan); desde el ángulo correcto es armonía (la colina, los dos círculos de Tusi) |

El sol de la colina es la anomalía vista desde Signal Space (H5, 2026-11-22). Desde la armonía, el
caos brilla como un sol. Por eso de ahí llega la voz del capitán, y por eso ahí van las luces de
Angie.

Signal Space transforma con el tiempo, no al entrar (H4, 2026-11-22). Por eso Angie es una gema y la
tripulación sigue siendo nave: ellos llevan minutos adentro y ella, muchísimo tiempo. El epílogo
puede insinuar que ellos empiezan a cambiar.

## Personajes

| Quién          | En el guion              | Qué lo define                                                                                                                                                                                                                                                                             |
| -------------- | ------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Capitán        | `cap`                    | Da las órdenes y hace las preguntas que abren cada concepto ("¿Y quién le avisó a la pantalla?")                                                                                                                                                                                          |
| Nave A         | `naveA`                  | "Extraño a mi familia." (la familia es la tripulación completa, con la exploradora) y el antojo que la exploradora pisa: "Y yo quiero unas papas fritas…". Es la que le dice "Siempre tan aguafiestas" a la exploradora                                                                   |
| Nave B         | `naveB`                  | "Yo quiero comer helado de chocolate." Es la novata de la tripulación: pregunta lo que no sabe, y en el manual de a bordo el capitán y la Nave A le explican cada ley (2026-12-21)                                                                                                        |
| La exploradora | `nave4`                  | La impaciente: "¡Oigan! Dejen de desear y apúrense, van muy lento." Queda afuera de la anomalía                                                                                                                                                                                           |
| Remache        | `remache`                | Una nave de carga vieja, varada en Signal Space hace años: la primera que encuentran. Todavía piensa como en Zone.js: anota todo en una pizarra y grita cada cambio a todo el planeta. Tiene voz propia (H15, 2026-12-21). Lo que dice está en la [propuesta](./propuesta-la-sociedad.md) |
| Angie          | `voz`, después `mascota` | La gema que espera en la colina, y es la exploradora. Habla tranquila, enseña sin apurar y no dice quién es hasta la penúltima etapa                                                                                                                                                      |

Angie es **ella**. Desde que la tripulación oye su voz, le habla en femenino: "¿Estás loca?" y "tú,
tan tranquila" (H9, 2026-11-22).

La exploradora era la impaciencia; Angie es la paciencia que le dejó la espera. Por ese cambio la
tripulación no la reconoce: tiene otra forma (en Signal Space es una gema, no una nave) y otro
carácter. Lo único que no cambió son los colores: desde el 2026-11-08, la nave de la exploradora
lleva la paleta de Angie, en el prólogo y en las cinemáticas.

Tampoco la reconocen por el nombre (H3, 2026-11-22): la tripulación siempre le dijo "exploradora", y
"Angie" es el nombre que tomó en Signal Space. La caja de diálogo lo muestra porque habla para quien
juega, no para la tripulación.

## Cómo hablan

Todo el juego habla de **tú**, sin voseo (H10, 2026-11-22): el prólogo, la colina, las cinemáticas,
las hojas del viaje y la interfaz ("Sácanos de aquí", "¿Cómo lo sabes?", "Haz click"). Los docs del
repo, que leen quienes desarrollan, siguen como están.

## La línea de tiempo: el bucle

Las dos columnas cuentan la misma historia, cada una desde un lado. Para la tripulación pasan minutos
entre la anomalía y la voz; para la exploradora pasa muchísimo tiempo.

| La tripulación                                                                          | La exploradora, después Angie                                                                                                                                                                                         |
| --------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Vuelven a casa con la exploradora                                                       | Vuelve a casa con ellos y los apura                                                                                                                                                                                   |
| La anomalía los arrastra a Signal Space                                                 | Queda afuera y los ve irse                                                                                                                                                                                            |
| Adentro hay caos y no sirve ningún operador                                             | Desde afuera, intenta comunicarse                                                                                                                                                                                     |
| Escuchan una voz: "Supongo que sí…"                                                     | Ya es Angie y está en la colina. Oye una radio desde el sol y piensa "Así que… Ellos ya están aquí…". Escucha "Esto es demasiado caótico", contesta, decide "Así que… La hora ha llegado…" y va hacia ellos hecha luz |
| Angie aparece frente a ellos y les enseña las reglas                                    | Les enseña sin decir quién es: no puede intervenir                                                                                                                                                                    |
| Reciben transmisiones de la exploradora desde afuera                                    | Su yo de afuera transmite. Angie sabe qué dice y cómo termina cada mensaje                                                                                                                                            |
| **Penúltima etapa:** la exploradora avisa que va a entrar, y Angie dice "Porque entré." | Su yo de afuera entra. Signal Space la deja mucho antes en su tiempo, y ahí empieza la espera en la colina. El bucle se cierra                                                                                        |
| El desafío final: escapar del caos                                                      | Ya puede intervenir, y los ayuda                                                                                                                                                                                      |
| Epílogo: vuelven a casa y migran de a poco                                              | Vuelve con ellos: es la cuarta de la familia                                                                                                                                                                          |

## Las reglas del bucle

1. **Angie no puede intervenir antes de que su yo de afuera entre.** Si los saca antes, su yo de
   afuera nunca entraría, y ella nunca habría estado ahí para sacarlos. Eso significan "No puedo
   intervenir con ustedes." y "Ustedes deben seguir su curso natural." (`leccion-no-intervengo`,
   `leccion-curso`).
2. **Sabe todo lo que la exploradora dijo y va a decir**, porque lo vivió.
3. **No se revela**: no da su nombre de exploradora ni cuenta de dónde viene.
4. **Después de la revelación, ya puede ayudar.** El final es la primera vez que interviene.

## Por qué la melancolía

En la colina, Angie mira el sol con una melancolía que hasta ahora no tenía causa. Ahora la tiene:
los esperó sola muchísimo tiempo, sabe todo lo que va a pasar, y va a tener que verlos intentar
comunicarse con la amiga que tienen al lado, sin poder decírselo.

Mientras los esperaba, todas las noches le hacía señales con la lamparita a la tripulación, por si
estaban cerca (2026-12-20). Se ve en [su planeta](../planeta.md).

Ahí también cuidaba una rosa, la única del planeta: la destapaba a la mañana y la tapaba antes de
dormir. Y cuando el sol se iba, caminaba unos pasos hacia atrás para verlo ponerse otra vez
(2026-12-20).

## La vuelta a casa

La flota, como el espacio Zone.js, es pesada y da miedo de aprender: un manual enorme que nadie abre.
La tripulación vuelve con signals y Angie le dice que no convenza a nadie, sino que pregunte qué les
pesa. Lo primero que se arregla es el miedo, no la flota: el manual pasa a ser uno que se toca, y la
flota cambia una nave a la vez, empezando por la ventana del niño que saludaba en el lore (H12,
2026-12-21). Las líneas están en el [recorrido](./recorrido.md), en "Epílogo".

**El hogar** (H14, 2026-12-21). En Signal Space hay otros varados, y con ellos la tripulación funda
una sociedad. Esa sociedad es el hogar que la flota buscaba desde el [lore](./lore-inicial.md), y el
epílogo los trae de a poco, una nave a la vez. La moneda con que la fundan es la misma que se gana
en cada desafío (H16, 2026-12-21; [ADR 0039](../adr/0039-las-monedas-y-el-taller-de-las-naves.md)). Las líneas del epílogo no cambian por esto; cómo se
funda la sociedad está en [los capítulos 1 y 2](./propuesta-la-sociedad.md), aprobados y en el juego.

**La base** (H18, 2026-12-23) es el planeta de Remache. Lo propone la Nave A en el capítulo 1, y la
tripulación lo va construyendo con lo que resuelve quien juega. Angie los acompaña y mira: ni construye ni
paga ([ADR 0045](../adr/0045-la-base-se-construye-con-los-desafios-y-el-viaje-cuesta.md)). De ahí al
planeta siguiente vuela quien juega, con la nave del capitán, y ella va adelante marcando el camino
([ADR 0046](../adr/0046-el-viaje-al-planeta-siguiente-se-vuela.md)). Camino a los planetas gemelos lleva pesas
a tres balanzas ([ADR 0047](../adr/0047-en-el-viaje-a-los-planetas-gemelos-se-lleva-una-pesa.md)). Alrededor
de las obras construye quien juega: montañas, lagos, caminos y plantas, y las casas donde van a vivir los varados
([ADR 0048](../adr/0048-el-planeta-se-construye-con-la-mano.md)).

Cuenta el renacimiento de Angular **sin nombrarlo**: ni "comunidad" ni "DevRel" ni personas reales.
Quien conoce Angular lo reconoce; quien no, ve una flota que deja de tener miedo.

## Pistas sembradas

Permiten adivinar la revelación antes de que llegue. Ninguna lo dice; juntas lo cuentan.

- **Los colores.** La nave de la exploradora tiene la paleta de Angie.
- **"Lentos".** Es la muletilla de la exploradora: "van muy lento" (`casa-apuren`), "Salgan de una
  vez, lentos." (`c12-lentos`). A Angie se le escapa una vez.
- **El helado.** Angie nombra el helado de chocolate, que nadie le contó.
- **El silencio.** Cuando llega la primera transmisión de la exploradora, Angie calla.
- **La voz.** La exploradora habla con la voz de Angie, rápida e impaciente (T7, 2026-11-22): quien
  presta atención puede sospechar, y a la primera no se nota.
- **La frecuencia.** Angie sabe la frecuencia del repetidor que arman para hablar con la exploradora.
- **"Ella todavía no terminó de hablar."** (`c10-no-termino`): sabe cómo termina el mensaje.

## Frases que ya existen y cambian de sentido

Con el lore nuevo, varias líneas del guion actual se leen distinto la segunda vez:

| Línea                                           | Dónde                              | Lo que significa ahora                               |
| ----------------------------------------------- | ---------------------------------- | ---------------------------------------------------- |
| "Siempre tan aguafiestas."                      | `linea-msxheigk`, `c12-helado`     | Era un reproche; en la revelación vuelve como cariño |
| "No puedo intervenir con ustedes."              | `leccion-no-intervengo`            | No es una regla del mundo: es el bucle               |
| "…dejar atrás lo que conocen y creen correcto." | `leccion-dejar-atras`, `c11-atras` | Ella ya lo hizo: dejó de ser nave                    |
| "Ella todavía no terminó de hablar."            | `c10-no-termino`                   | Lo sabe porque es ella                               |
| "Este mundo también es casa."                   | `c12-casa`                         | Se lo llevan: vuelven a casa y lo migran de a poco   |

## Nombres

| Nombre               | Qué es                                                                                            |
| -------------------- | ------------------------------------------------------------------------------------------------- |
| SignalVerso          | El universo entero. Es el título de la colina: "Las aventuras de Angie por el SignalVerso"        |
| Espacio Zone.js      | El refugio de la humanidad desde que la IA se quedó con la Tierra                                 |
| La flota             | Casa: las naves donde vive la humanidad, y adonde vuelven las cuatro al empezar el prólogo        |
| Signal Space         | El mundo de Angie                                                                                 |
| El manual de a bordo | El libro de la nave: cómo funciona su pantalla en casa                                            |
| La voz               | Angie antes de tomar cuerpo: `voz` en el guion, sin nombre ni caja                                |
| Angie                | Su nombre en la caja de diálogo, en todas las escenas, y siempre dibujada con `mascota-viva` (T9) |
| Exploradora          | Como la llama la tripulación, antes y después de entrar                                           |
