# PROPUESTA aprobada, sin hacer: construir el planeta con la mano

**Estado: Damian aprobó esto el 2026-12-26. Nada está en el juego todavía.**

- **Es en 2D**, para que no consuma tanto: sigue la idea 1, «Dibujarlo». La miniatura 3D queda descartada.
- **Construir cuesta monedas**, con [estos precios](#lo-que-cuesta).
- **Las monedas salen de la obra terminada**, que va a pagar el doble que hoy.

Lo que falta para jugarlo está en [Para llevarlo al juego](#para-llevarlo-al-juego).

Sale de un pedido suyo: poder construir «nuestro planeta», con tres juegos como inspiración y sin copiarlos.
Acá «nuestro planeta» es [la base](./propuesta-el-planeta-base.md) (H18), que hoy crece sola con los
desafíos: quien juega no elige nada de cómo queda.

Hay tres maquetas que se juegan, en `pruebas/construir-el-planeta/index.html` (local, fuera de git). Su código
está en la rama local `worktree-construir-el-planeta`, en `maquetas/construir-el-planeta/`, y se arma con
`node maquetas/construir-el-planeta/construir.mjs`.

## Lo que encontramos

**Construir puede enseñar signals sin una sola explicación.** Quien juega escribe unas pocas cosas con la mano
y el resto aparece solo, porque sale de ellas:

| La mano escribe (`signal()`) | Aparece solo (`computed()`)                                    |
| ---------------------------- | -------------------------------------------------------------- |
| El terreno                   | El agua, donde el suelo baja del nivel                         |
| El camino                    | El puente, donde el camino cruza el agua                       |
| Las casas                    | Los pilotes, donde la casa queda en el aire                    |
| Las semillas                 | Qué planta crece: depende de si cayó en la orilla o en lo alto |
| La hora                      | Las ventanas encendidas                                        |

Si se cava un lago debajo de un camino viejo, el puente aparece igual. Es la frase que ya estaba escrita: «la
base entera es un grafo de signals».

## Las tres ideas

|                       | 1. Dibujarlo                                                   | 2. La miniatura                                                                       | 3. Rodarlo                                          |
| --------------------- | -------------------------------------------------------------- | ------------------------------------------------------------------------------------- | --------------------------------------------------- |
| Gesto                 | Arrastrar sobre el borde del planeta                           | Lo mismo, en un planeta 3D, y bajar a caminarlo                                       | Empujar una bola que junta cosas                    |
| De la referencia toma | La casa que se arma sola y el puente que nadie pone (`tc_lnx`) | La maqueta desenfocada, el pasto y la hora (`gin1910410`); bajar a caminar (`tc_lnx`) | La bola que crece con lo que se le pega (`cevozby`) |
| Enseña                | `signal()` y `computed()`, con el grafo a la vista             | Podría enseñar lo mismo, pero esta maqueta no usa signals                             | Nada por sí sola                                    |
| Estilo                | El del juego                                                   | Otro: volumen, luz y sombra                                                           | El del juego                                        |
| Placa de video        | 11 W                                                           | 53 W                                                                                  | Sin medir                                           |
| Peso comprimido       | 24 kB                                                          | 159 kB                                                                                | 18 kB                                               |
| Lo que cuesta         | Pasar el dibujo a la base de hoy                               | Sumar `three` y rehacer en 3D todo lo que ya está dibujado                            | Una línea de historia nueva                         |

Los watts son lo que cada una suma al equipo en reposo (31 W), en la PC de Damian a 3396×1355: la mediana de
tres vueltas alternadas en Edge sin ventana.

**La 1 y la 3 ya se conectan:** el planeta que sale de rodar se abre en «Dibujarlo» para seguirlo.

## Recomendación

**La 1, en la base.** Es la que enseña, usa el estilo que ya hay y no suma dependencias. Las obras de los
desafíos quedan como están; lo que se construye con la mano es el lugar donde se paran: el suelo, los caminos,
las casas de los varados y las plantas. Las herramientas llegan con los capítulos: la tierra con el 1
(`signal()`) y el camino con el 2 (`computed()`), que es cuando el puente aparece solo.

- **La 3** sirve después, como la forma de traer materiales de un viaje.
- **La 2** queda descartada: es 3D.

## Lo que cuesta

Está puesto en la maqueta 1, con las monedas y los viajes de verdad.

| Se paga                                | Monedas              | Sale gratis, porque aparece solo |
| -------------------------------------- | -------------------- | -------------------------------- |
| Una casa                               | 1, y 1 más por piso  | Los pilotes                      |
| Un camino                              | 1 cada 30 pasos      | Los puentes                      |
| Cinco semillas                         | 1                    | Qué planta sale                  |
| Mover la tierra: una montaña o un lago | De 2 a 4, por tamaño | El agua                          |

- **Se paga lo que está en pie.** Borrar o deshacer devuelve las monedas enteras, así que nadie pierde por
  probar. No hay una lista de compras: `saldo` es un `computed()` de lo ganado y de lo construido.
- **Para construir no se fía.** El precio se ve antes de soltar, y si no alcanza, el dibujo dice cuánto
  falta. Fiado se viaja, porque eso abre un capítulo; una casa puede esperar.
- **Lo que ya estaba es un regalo:** ni se cobra ni se devuelve.

**Hoy no sobra ninguna moneda para esto.** Con las once obras se ganan 72, y se van 36 en los viajes y 36 en
el hangar. Cobrar por construir sin sumar monedas obligaría a elegir entre el planeta y las naves, y rompería
lo que cuida `monedas-del-viaje.spec.ts`: que resolver todo alcance para todo.

**Por eso la obra terminada va a pagar el doble que hoy:** 2 por parte en vez de 1. Se ganan 108, un tercio
para los viajes, otro para el hangar y otro para construir. Con las tres obras que ya están en el juego se
ganan 62 y se van 47, así que ya hay 15 para construir. Una partida empezada no pierde nada, porque lo ganado
se calcula de los desafíos. Se descartó sacarlas del hangar: quien quisiera las nueve piezas no construiría.

La maqueta no tiene el hangar, así que ahí se pueden gastar en construir las 72 que quedan después de viajar.

## Para llevarlo al juego

1. **La cuenta.** `pagoDeLasObras`, en `libs/la-base.ts`, paga 2 por parte. Va junto con construir, no antes:
   sola, esa moneda no tendría en qué gastarse. `monedas-del-viaje.spec.ts` suma los 36 de construir.
2. **La partida** guarda lo construido (terreno, camino, casas y semillas), nunca el saldo.
3. **La base** se dibuja hoy con un suelo liso y las obras en ángulos fijos. Hay que darle el suelo que se
   mueve y cuidar que no se construya encima de una obra.
4. **El dedo, el inglés y el sonido**, que las maquetas no tienen.
5. **Un ADR** que cambia lo que el
   [0045](../adr/0045-la-base-se-construye-con-los-desafios-y-el-viaje-cuesta.md) dice de cuánto paga una obra.

## Lo que solo decide Damian

| #   | Pregunta                                                    | Recomiendo                                                                             |
| --- | ----------------------------------------------------------- | -------------------------------------------------------------------------------------- |
| 1   | ¿Se suma después la 3, para traer materiales de los viajes? | Decidirlo con la 1 ya en el juego                                                      |
| 2   | Si se suma, ¿quién empuja la bola?                          | La nave del capitán. En la maqueta empuja Angie, y el canon dice que ella no construye |

## Lo que las maquetas no tienen

- Sonido, ni textos en inglés.
- Celular: se hicieron para mouse y teclado.
- La partida del juego, el hangar y las obras de los desafíos.
