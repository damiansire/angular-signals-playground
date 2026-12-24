# Volar de un planeta al otro

**Estado: en el juego desde el 2026-12-24, para los capítulos 2 y 3**
([ADR 0046](../adr/0046-el-viaje-al-planeta-siguiente-se-vuela.md)) **y 4**
([ADR 0047](../adr/0047-en-el-viaje-a-los-planetas-gemelos-se-lleva-una-pesa.md)). Damian probó cómo se maneja y
dio el sí. Los capítulos 5 a 11, al final, son una propuesta sin su sí.

Pedido de Damian del 2026-12-24: que pasar de un capítulo a otro se sienta como un juego y no como una
cinemática. Se escribió antes de programar, como pidió. De las referencias se toman ideas, no dibujos.

Alcance: se empezó por dos tramos, de la base al planeta vecino (capítulo 2) y de la base al planeta coral
(capítulo 3). Después se sumó el de los planetas gemelos (capítulo 4). Los demás quedan como están.

## Por qué hoy se siente cinemática

1. **La única acción es un botón.** «Viajar» mueve las naves solas, con la cámara quieta.
2. **El viaje no se ve.** La base se hunde, se abre un iris y la tripulación ya flota en un cuadro con
   los dos planetas. Se cuenta, no se recorre.
3. **La mano maneja el texto y no la nave.** Son ocho líneas con reloj, y tocar pasa a la que sigue.
4. **Nada contesta a dónde estás.** Acercarse a un lugar no cambia nada, porque no hay cómo acercarse.
5. **El marco es de película:** barras negras, tarjeta con el título y un botón para seguir.
6. **Se paga apretando,** no yéndose.

## Qué se toma de cada referencia

Lo que se ve en pantalla, de Interface In Game:

| Referencia                      | Qué se toma                                                                                                                                              |
| ------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Lovers in a Dangerous Spacetime | La nave en el centro y el mundo se mueve. La charla va en una caja chica con retrato y no frena el juego. Las teclas se enseñan pegadas a quien las usa. |
| No Man's Sky                    | El destino se marca en el mundo, con su nombre al lado, y no en un panel.                                                                                |
| FTL                             | El precio va siempre al lado de su moneda y de lo que compra. El camino se ve punteado hasta donde podés ir.                                             |
| A Short Hike                    | Sin tablero fijo. El cartel de cada cosa aparece cuando estás cerca.                                                                                     |
| Gris                            | Figura chica en un plano abierto y casi nada encima. El color del lugar al que llegás tiñe el cielo.                                                     |

Cómo se mueve, de gameplay:

| Referencia         | Qué se toma                                                                                                                  |
| ------------------ | ---------------------------------------------------------------------------------------------------------------------------- |
| Star Fox 64        | Hablan mientras volás: el retrato entra y sale en un borde y la mano sigue en la nave. La nave se inclina hacia donde va.    |
| Super Mario Galaxy | Planetas chicos y redondos: «arriba» es lejos del planeta y la cámara gira con vos. El lugar que sigue ya se ve en el cielo. |
| Outer Wilds        | El planeta crece a medida que te acercás, y cerca del suelo la nave frena sola: llegar nunca es un choque.                   |
| Alto's Odyssey     | Un solo dedo. La cámara deja ver lo que viene y se aleja con la velocidad. Las luces dibujan el camino.                      |

## Cómo se juega

1. **En la base.** Terminada la obra, la nave es tuya. Flechas, WASD o apretar y sostener hacia donde
   querés ir. Sostener «derecha» da la vuelta al planeta. Al soltar, la nave frena y flota.
2. **El peaje.** Más arriba aparece el borde del cielo con el nombre del destino y su precio. Cruzarlo es
   despegar, y ahí se paga. «Viajar» sigue abajo y hace lo de hoy.
3. **El viaje.** Angie va adelante por un camino de luces. Pasar por una luz la prende y empuja un poco.
   Las líneas del capítulo suenan con sus voces de siempre. Avanzan con el viaje: si te quedás flotando,
   la charla espera.
4. **La llegada.** El planeta crece, la nave frena sola y bajar hasta el suelo abre el capítulo.

Se saltea con «Saltar» o Esc. Con movimiento reducido, o con la vida de fondo en pausa, queda la base con
su botón y la cinemática.

## Lo que decide el código

- **El viaje dura lo que dura la charla.** El largo sale de las voces de cada capítulo y de cada idioma,
  así a toda velocidad entran todas las líneas.
- **Nada se dibuja de nuevo.** Cada cosa que se mueve es una capa y solo cambia su `transform`. El loop se
  duerme cuando la nave flota quieta.
- **Los planetas son discos de color liso.** No guardan imagen, así que no ocupan memoria de video por
  más grandes que sean.

## Los otros capítulos

**El 4 ya está hecho; del 5 al 11 es una propuesta sin el sí de Damian.** Todos se vuelan igual; cambia una
cosa, y esa cosa es el concepto. Antes de cada viaje hay que levantar en la base la obra del capítulo anterior.

| Cap. | Viaje a                    | Qué se maneja, y cómo muestra el concepto                                                                                                                   |
| ---- | -------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 4 ✔  | Los planetas gemelos       | Llevás una pesa a cada balanza del camino: si es igual a la que está, no se enciende nada; si es distinta, avisa a todos (`equal`).                         |
| 5    | El sector nuevo            | Angie propone un camino de luces y, si te desviás, el camino pasa a ser el tuyo; al cambiar el mapa, vuelve a proponer (`linkedSignal()`).                  |
| 6    | El borde de la banda vieja | Apuntás el plato con la nave y la pregunta tarda en volver; si apuntás a otro lado antes, la respuesta vieja se descarta (`resource()`).                    |
| 7    | El planeta de los cables   | Llevás la punta de un cable: por un borde la otra nave te copia, por el otro te avisa, y con el doble se mueven las dos (`input()`, `output()`, `model()`). |
| 8    | El planeta de arena        | Bajás por un caño con la corriente a favor y salís al tanque: el agua pasa, el nivel queda y se lee cuando quieras (`toSignal()`).                          |
| 9    | La cumbre                  | Volás alrededor de la cumbre con la regla: mientras se está dibujando marca cero, y mide bien cuando terminó (`afterRenderEffect()`).                       |
| 10   | (la tormenta viene)        | La tormenta te sacude y cada movimiento reinicia la espera; recién cuando soltás y la nave queda quieta, el refugio recibe el último aviso (`debounced()`). |
| 11   | (la base)                  | Volás bajo por tu base: con la bocina de Remache todo se revisa cada vez que tocás algo; la apagás, y se enciende solo lo que lee eso (sin Zone.js).        |
