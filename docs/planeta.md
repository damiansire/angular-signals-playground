# El planeta de Angie

Una pantalla aparte, `/planeta`: Angie vive en su planetita mientras suena la música. Pedido
de Damian (2026-12-20): «escuchar la música mientras Angie camina alrededor del planeta y hace cosas»;
después, que tenga una casa y un huerto, plante, coma, se siente y disfrute de la vida; y que sea una
pantalla distinta, sin tocar la colina.

Se entra desde la primera pantalla, que es este mismo planeta: Angie pregunta si música para programar o
la aventura ([ADR 0040](./adr/0040-la-entrada-es-una-eleccion-en-el-planeta.md)). Viniendo de ahí el día
abre con ella camino a su rosa (`DESDE_LA_ELECCION`) y la música ya suena; escribiendo la dirección, abre
en la puerta de su casa y espera el botón. «← Volver» lleva a elegir de nuevo.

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

`/planeta?desde=comer` abre el día en ese momento, para revisarlo sin esperar la vuelta.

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

- La nube de la barra la prende y la apaga. Angie deja lo que hacía, se tapa con una hoja y corre a su
  casa por el camino más corto; la cámara se mete por su ventana (`ventana-con-lluvia.component.ts`).
- El día espera: la hora no avanza mientras llueve. Al parar sale, hay arcoíris (si es de día), el
  huerto creció una etapa y ella vuelve a lo que estaba haciendo. De noche, de la ventana va a la cama.
- **El crédito:** mientras suena ese tema, un cuadradito arriba a la derecha dice de quién es y lleva al
  video original. No se va con los controles.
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

`/planeta?llueve` abre ya lloviendo.

## Falta decidir o hacer

- **Qué temas suenan:** hoy, los 12 de la colina, el manual, el arco I y la vuelta a casa. Los de más
  adelante tienen nombres que cuentan el final («Siempre fuiste tú»).
- Un botón para pausar el movimiento (WCAG 2.2.2); con movimiento reducido ya queda quieto.
- El huerto no se guarda: cada visita empieza el mismo día.
- Sin efectos de sonido (regar, masticar, la manzana).
