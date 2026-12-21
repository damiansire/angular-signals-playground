# El planeta de Angie

Una pantalla aparte, `/music`: Angie vive en su planetita mientras suena la música. Pedido
de Damian (2026-12-20): «escuchar la música mientras Angie camina alrededor del planeta y hace cosas»;
después, que tenga una casa y un huerto, plante, coma, se siente y disfrute de la vida; y que sea una
pantalla distinta, sin tocar la colina.

Se entra desde la primera pantalla, que es este mismo planeta: Angie pregunta si música para programar o
la aventura ([ADR 0040](./adr/0040-la-entrada-es-una-eleccion-en-el-planeta.md)). Viniendo de ahí el día
abre con ella camino a su rosa (`DESDE_LA_ELECCION`) y la música ya suena; escribiendo la dirección, abre
en la puerta de su casa y espera el botón. «← Back» lleva a elegir de nuevo.

La pantalla está en inglés, aunque el resto del juego hable castellano (pedido de Damian, 2026-12-21):
los botones, el título y `lang="en"` mientras está abierta. Los nombres de las canciones son suyos
(`NOMBRES_EN` en `planeta.component.ts`), porque el catálogo de la música lo comparte con el juego.

Es lo que hacía mientras esperaba a la tripulación. De noche le hace señales con la lamparita, por si
está cerca: Damian lo aprobó el 2026-12-20 y está en el [canon](./historia/README.md).

## Cómo funciona

Una vuelta al planeta es un día (unos tres minutos y medio): caminar es lo que mueve el sol. La lógica
está en `integrada-vista/planeta/rutina.ts`, sin DOM y con tests; `planeta.component.ts` la dibuja.

| Lugar        | Qué hace                                                                    | `?desde=`                      |
| ------------ | --------------------------------------------------------------------------- | ------------------------------ |
| La casa      | Sale a la mañana y vuelve a dormir                                          | `salir`, `dormir`              |
| La rosa      | Le saca la campana de vidrio a la mañana y se la pone antes de dormir       | `destapar`, `arropar`          |
| Los volcanes | Barre el hollín de uno y hace el café en otro; el tercero duerme            | `deshollinar`, `desayunar`     |
| El huerto    | Cosecha lo maduro, planta lo vacío y riega lo que crece, que crece de noche | `cosechar`, `plantar`, `regar` |
| La mesa      | Come lo último que cosechó                                                  | `comer`                        |
| El árbol     | Duerme la siesta hasta que le cae una manzana                               | `siesta`                       |
| La piedra    | Escucha la radio mirando el atardecer                                       | `escuchar`                     |
| El banquito  | Camina unos pasos hacia atrás, el sol vuelve a subir y lo mira de nuevo     | `atardecer`                    |
| El mirador   | Mira el cielo y hace señales con la lamparita                               | `mirar`                        |

`/music?desde=comer` abre el día en ese momento, para revisarlo sin esperar la vuelta.

## Los guiños a El principito

Aprobados por Damian el 2026-12-20. El planeta le recordó al del libro, y ya funcionaba igual: caminar
mueve el sol, y ella está sola y espera.

- **Los atardeceres.** Ve ponerse el sol tres veces: desde la piedra, desde el banquito y desde unos pasos
  más atrás, con el banquito a cuestas. Es lo único que hace volver la hora (`atardecer` en `rutina.ts`).
  La piedra está a 68° del árbol para que la copa no tape el sol en 16:9.
- **La rosa.** Hay una sola, con espinas. Es lo primero que visita a la mañana y lo último a la noche.
- **Los tres volcanes.** Dos activos y uno dormido, con una flor. Amanecen con hollín.
- **El número de la casa, 46610.** En hexadecimal es B612, y es el número del asteroide real (46610)
  Bésixdouze. No se explica en la pantalla.

**Son ideas con dibujo propio.** El libro sigue protegido en Estados Unidos y en Francia, y este repo es
público: no van frases suyas, ni ilustraciones calcadas, ni su nombre en la pantalla. Tampoco el zorro, el
principito ni otro visitante: la soledad de Angie sostiene la revelación.

Queda como idea el brote de baobab: un yuyo que aparece en el huerto y arranca antes de regar.

## La lluvia

Pedido de Damian (2026-12-20): un botón para hacer llover; cuando empieza, Angie entra a su casa y mira
caer la lluvia por la ventana con una taza de café, con «Tokyo Rain Lofi» de fondo.

- El botón de la nube, abajo a la izquierda (Damian, 2026-12-21), la prende y la apaga. Angie deja lo que
  hacía, se tapa con una hoja y corre a su casa por el camino más corto; la cámara hace zoom hacia su
  ventana (`ventana-con-lluvia.component.ts`): se acerca todo el mundo, la ventana no viene hacia vos.
- El día espera: la hora no avanza mientras llueve. Al parar sale, hay arcoíris (si es de día), el
  huerto creció una etapa y ella vuelve a lo que estaba haciendo. De noche, de la ventana va a la cama.
- **El crédito:** mientras suena ese tema, un cuadradito debajo del reproductor, que está en la barra de
  arriba en el medio (con una lista para elegir canción), dice de quién es y lleva al video original. No se
  va con los controles.
- **El sol** está quieto, chico, arriba a la derecha: no cruza el cielo. Se apaga con la noche y las nubes.
- **El tema está afuera del repositorio.** Es «Tokyo Rain Lofi», de RainZen Lofi
  ([el video](https://www.youtube.com/watch?v=DvfSPb8VWC4)), 3 horas en un bucket de Cloudflare R2 de
  Damian (`angular-signals-playground-audio/rain.webm`); la dirección está en `LLUVIA`
  (`planeta.component.ts`). Suena a medida que baja (`tocarEnLinea`), desde el minuto 3:00, y no se
  repite mientras llueve. Ya trae la lluvia de fondo, por eso no hay otra encima.
  - Si no llega, llueve con el lo-fi del manual y sin el crédito.
  - El bucket solo acepta `https://damiansire.github.io` (su política CORS): en local suena el del
    manual. `http://localhost:4200` se sacó el 2026-12-21, antes de publicar; para probar el tema en
    local hay que volver a sumarlo.
  - La dirección `r2.dev` tiene un límite de uso. Con muchas visitas conviene un dominio propio.
  - No encontramos un permiso escrito del autor: «no copyright» está solo entre las palabras de
    búsqueda del video (mirado el 2026-12-20). Conviene pedírselo.

`/music?llueve` abre ya lloviendo.

## La Navidad

Pedido de Damian (2026-12-21): «es Navidad, así que esto tiene que tener su versión navideña».

- **Cuándo:** del 1 de diciembre al 6 de enero, con el calendario de quien juega (`navidad.ts`).
  `?navidad` la trae en cualquier fecha y `?navidad=no` la saca. Se decide una vez al cargar, para que
  la elección y el planeta muestren lo mismo.
- **Qué cambia:** Angie lleva gorro, en la elección y en su planeta (se le apaga cuando se vuelve luz,
  camino a la colina). La casa tiene luces en el alero, que de noche brillan, y coronas en la puerta y
  en las ventanas. En su ventana, el marco es la corona, con moño y luces, y su idea corona el
  arbolito. Hay luces bajo el techo, flores de Pascua en el cantero y chocolate con malvaviscos y un
  bastón de caramelo en la taza.
- **La nieve:** en Navidad hay un copo al lado de la nube. Angie corre a la cafetera, la levanta entera
  de su volcán y se la lleva a casa contenta; cuando sale el sol la vuelve a dejar en su lugar. La
  nieve nunca aparece de golpe: se acumula de a poco (`--cuaje`, unos 80 s, con arranque suave) en el techo
  y en el planeta, y en su ventana, en el marco, las persianas y el cantero, con escarcha en el vidrio. Suena «Christmas Lo-fi» (`nieve-b`, Lyria, elegida por
  Damian el 2026-12-21), marcada en la lista; en Navidad la radio suma al final
  las tres de la nieve. Al parar no hay arcoíris. Se puede pasar de la lluvia a la nieve sin que pare.
- **La lluvia no cambia:** su tema, su crédito y su arcoíris son los de siempre.
- Las capturas del README salen con `?navidad=no`: duran todo el año.

`/music?nieva&navidad` abre ya nevando. En Navidad, quien llega eligiendo «Escuchar música» la
encuentra ya nevando (pedido de Damian, 2026-12-21): Angie corre a casa y la cámara se acerca a su
ventana. `?llueve` lo cambia por lluvia. La dirección era `/planeta`, y esa sigue llevando acá con su
query.

## Lo que se le pide

Pedido de Damian (2026-12-21): botones a la derecha para que Angie haga cosas «como experimentación»
(ponerse un suéter y salir por más café, dar la vuelta al planeta, intentar patinar); después, que los
pedidos se encadenen como en Los Sims, que con lluvia salga con paraguas y que pueda ascender como luz.

- **Los botones** van en una columna a la derecha, en el medio de la altura; al apoyarse encima, el botón
  se estira hacia la izquierda con su nombre. Cada clima tiene los suyos (`ANTOJOS`, en
  `pedidos-de-angie.component.ts`):

  | Pedido                | Sol | Lluvia | Nieve | Qué hace                                                         |
  | --------------------- | --- | ------ | ----- | ---------------------------------------------------------------- |
  | More coffee           | sí  | sí     | sí    | Corre a su volcán; con nieve recalienta la cafetera que se llevó |
  | Run around the planet | sí  |        | sí    | Una vuelta entera corriendo                                      |
  | Stroll in the rain    |     | sí     |       | La misma vuelta caminando bajo el paraguas (más de un minuto)    |
  | Dance                 | sí  | sí     | sí    | Baila al pulso de la radio donde está                            |
  | Jump in a puddle      |     | sí     |       | Salta tres veces en un charco que salpica                        |
  | Try skating           |     |        | sí    | Se desliza hasta los volcanes y, a la vuelta, se cae y se ríe    |
  | Build a snowman       |     |        | sí    | Lo arma contra la pared de su casa; se derrite con la nieve      |
  | Rise as light         | sí  | sí     | sí    | Se vuelve luz como en la colina y baja un poco más allá          |

  «Rise as light» tiene su botón aparte, abajo a la derecha, frente al clima.

- **La fila** (como la de Los Sims) va arriba a la izquierda, bajo «Back»: primero lo que está haciendo y
  después lo que espera, hasta cuatro; cada uno se saca con un toque. Se queda a la vista cuando los
  controles se van. Al cambiar el clima se van de la fila los que no van con el nuevo; la lluvia que empieza
  con sol la vacía, porque corre a su casa.
- **Cuándo:** si camina, deja el camino; si hace algo tranquilo (comer, la siesta, la radio, el atardecer,
  mirar el cielo), lo deja y después lo empieza de nuevo; lo demás lo termina. Con su banquito a cuestas
  espera a sentarse. Nada de esto gasta hora del día, igual que la lluvia.
- **Desde la ventana** sale abrigada: con nieve, una bufanda (no un suéter: no tiene torso, y le taparía la
  cara); con lluvia, un paraguas amarillo. Hace todo lo de la fila sin volver a entrar y después vuelve a
  la ventana.
- La lógica está en `rutina.ts` (`antojar`, `cola`, `quitar`), con tests; la pantalla, en
  `planeta.component.ts`. El ascenso usa `angieEnLuz` y `cuerpoQueSeDisuelve`, los de la colina.

## Falta decidir o hacer

- **Qué temas suenan:** hoy, los 12 de la colina, el manual, el arco I y la vuelta a casa. Los de más
  adelante tienen nombres que cuentan el final («Siempre fuiste tú»).
- Un botón para pausar el movimiento (WCAG 2.2.2); con movimiento reducido ya queda quieto.
- El huerto no se guarda: cada visita empieza el mismo día.
- Sin efectos de sonido (regar, masticar, la manzana, el charco, el ascenso).
- Más pedidos, si gustan estos: una guerra de bolas de nieve, un ángel en la nieve, regar con la lluvia,
  pescar en el estanque, remontar un barrilete con viento.
- Con movimiento reducido no hay pedidos: el planeta es una foto quieta.
- **Con la PC cargada, al cerrarse la ventana con lluvia en una pantalla ultra ancha todavía pueden
  faltar pedazos uno o dos cuadros.** Con la memoria normal ya no (2026-12-21, `DESIGN-CHECKLIST.md`):
  se sacó la máscara del círculo y los redibujados de cada cuadro. Con `--gpu 256` pierde 1 a 3: la pared
  se redibuja una vez al arrancar el cierre (ya pasaba antes) y las dos cortinas de lluvia ocupan 143 MB.
  Falta mirarlo en Opera Neon: sin pantalla no toma el tamaño de la ventana.
