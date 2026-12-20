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

## Falta decidir o hacer

- **Desde dónde se entra.**
- **Qué temas suenan:** hoy, los 12 de la colina, el manual, el arco I y la vuelta a casa. Los de más
  adelante tienen nombres que cuentan el final («Siempre fuiste tú»).
- Un botón para pausar el movimiento (WCAG 2.2.2); con movimiento reducido ya queda quieto.
- El huerto no se guarda: cada visita empieza el mismo día.
- Sin efectos de sonido (regar, masticar, la manzana).
