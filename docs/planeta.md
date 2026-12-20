# El planeta de Angie

Maqueta de una pantalla aparte, `/planeta`: Angie vive en su planetita mientras suena la música. Pedido
de Damian (2026-12-20): «escuchar la música mientras Angie camina alrededor del planeta y hace cosas»;
después, que tenga una casa y un huerto, plante, coma, se siente y disfrute de la vida; y que sea una
pantalla distinta, sin tocar la colina. Nada del juego enlaza a ella todavía.

Es lo que hacía mientras esperaba a la tripulación. De noche le hace señales con la lamparita, por si
está cerca: Damian lo aprobó el 2026-12-20 y está en el [canon](./historia/README.md).

## Cómo funciona

Una vuelta al planeta es un día (unos dos minutos y medio): caminar es lo que mueve el sol. La lógica
está en `integrada-vista/planeta/rutina.ts`, sin DOM y con tests; `planeta.component.ts` la dibuja.

| Lugar      | Qué hace                                                                    | `?desde=`                      |
| ---------- | --------------------------------------------------------------------------- | ------------------------------ |
| La casa    | Sale a la mañana y vuelve a dormir                                          | `salir`, `dormir`              |
| El huerto  | Cosecha lo maduro, planta lo vacío y riega lo que crece, que crece de noche | `cosechar`, `plantar`, `regar` |
| La mesa    | Come lo último que cosechó                                                  | `comer`                        |
| El árbol   | Duerme la siesta hasta que le cae una manzana                               | `siesta`                       |
| La piedra  | Escucha la radio mirando el atardecer                                       | `escuchar`                     |
| El mirador | Mira el cielo y hace señales con la lamparita                               | `mirar`                        |

`/planeta?desde=comer` abre el día en ese momento, para revisarlo sin esperar la vuelta.

## La lluvia

Pedido de Damian (2026-12-20): un botón para hacer llover; cuando empieza, Angie entra a su casa y mira
caer la lluvia por la ventana con una taza de café, con «Tokyo Rain Lofi» de fondo.

- La nube de la barra la prende y la apaga. Angie deja lo que hacía, se tapa con una hoja y corre a su
  casa por el camino más corto; la cámara se mete por su ventana (`ventana-con-lluvia.component.ts`).
- El día espera: la hora no avanza mientras llueve. Al parar sale, hay arcoíris (si es de día), el
  huerto creció una etapa y ella vuelve a lo que estaba haciendo. De noche, de la ventana va a la cama.
- **El crédito:** mientras suena ese tema, un cuadradito arriba a la derecha dice de quién es y lleva al
  video original. No se va con los controles.
- **El tema no se publica.** Es [este video](https://www.youtube.com/watch?v=DvfSPb8VWC4) de RainZen Lofi.
  «No copyright» aparece solo entre sus palabras de búsqueda: ni el video ni el canal dan permiso de
  uso y la licencia figura vacía (mirado el 2026-12-20), y el crédito no lo reemplaza. Lo que el autor
  sí permite es insertar el video. Este repo es público: el archivo vive solo en la PC de Damian, en `public/musica/local/lluvia.mp3`, que git ignora. En el sitio
  publicado llueve con el lo-fi del manual. Ya trae la lluvia de fondo, por eso no hay otra encima.
  Es el tramo 3:00 a 5:25 del original (una canción entera entre dos silencios), hecho así:

  ```bash
  ffmpeg -ss 180 -t 145 -i tema.webm -ss 180 -t 2 -i tema.webm \
    -filter_complex "[0][1]acrossfade=d=1:c1=qsin:c2=qsin[o]" -map "[o]" -b:a 160k lluvia.mp3
  ```

`/planeta?llueve` abre ya lloviendo.

## Falta decidir o hacer

- **Desde dónde se entra.**
- **Qué temas suenan:** hoy, los 12 de la colina, el manual, el arco I y la vuelta a casa. Los de más
  adelante tienen nombres que cuentan el final («Siempre fuiste tú»).
- Un botón para pausar el movimiento (WCAG 2.2.2); con movimiento reducido ya queda quieto.
- El huerto no se guarda: cada visita empieza el mismo día.
- Un tema de lluvia que se pueda publicar: hacerlo con Lyria o conseguir el permiso del actual.
- Sin efectos de sonido (regar, masticar, la manzana).
