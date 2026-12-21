# 0040. La entrada es una elección en el planeta de Angie: música o aventura

## Contexto

La pantalla `/planeta`, donde Angie vive su día mientras suena la música, estaba hecha desde el
2026-12-20 y nada enlazaba a ella: Damian mismo no encontró por dónde entrar (2026-12-21). La primera
pantalla, la de los auriculares ([0037](./0037-el-aviso-ofrece-los-auriculares.md)), existe para
conseguir el toque que deja sonar la página. Damian propuso usarla para elegir: música para programar
o la aventura, «al fin y al cabo es el mismo planeta».

## Decisión

1. **Un solo planeta con dos mitades.** Angie está parada donde el día se encuentra con la noche. De los
   auriculares, en una mano, sale un pentagrama hacia el día; de la lamparita, en la otra, un camino de
   11 planetitas, uno por capítulo, hacia la noche. Dice «Este es mi planeta.» y «¿Qué hacemos hoy?».
2. **Se elige en un menú de juego, y con lo que tiene en las manos también** (Damian, 2026-12-21; antes
   eran dos títulos, uno en el cielo de cada lado, y un desplegable «Más opciones»). En el cielo de la
   noche, una lista que recorre un cursor (una estrella) con el puntero o las flechas: «Continuar», solo
   con partida guardada; «Nueva partida», y aparte, más chica, «Escuchar música». Mirar una opción trae
   adelante su lado del planeta. Con partida, «Nueva partida» avisa que la borra y pregunta otra vez
   con palabras: es el borrado de la vista, que ya no es un botón suelto. Jugar sin sonido es un
   parlante en la esquina. Tocar en cualquier otro lado no elige.
3. **Es el planeta de `/planeta`, no una copia.** Los dos dibujan `app-mundo` con la misma geometría, y
   ella está en un lugar de su recorrido (`DESDE_LA_ELECCION`, entre el mirador y la rosa). Al elegir la
   música se va la noche, ella salta a su tamaño y la pantalla del planeta abre en ese mismo cuadro, con
   ella ya caminando y la música sonando.
4. **Que viene de elegir viaja en `info` de la navegación**, no en la dirección ni en el historial:
   recargar `/planeta` la abre en silencio, porque ya no hubo un toque.
5. **La aventura es la de antes.** El planeta gira hacia la noche mientras se prueban los auriculares, y
   ella se hace luz y cae en la colina. Con una partida guardada, «Continuar» va
   directo donde quedó, sin la prueba ([0015](./0015-con-partida-el-aviso-sigue-directo-donde-quedo.md)).

Reemplaza de 0037 el globo, la indicación y que tocar en cualquier lado tome los auriculares. Sigue
valiendo que habla solo Angie, que el toque prende el sonido y que no se pregunta el nivel.

Desde el 2026-12-21 (pedido de Damian) Angie no lleva auriculares y no vuelan copas a los bordes: la
prueba se oye de un oído al otro y el lado lo dicen el globo y Angie, que se inclina hacia él.

## Consecuencias

- «← Volver», en el planeta, lleva a elegir de nuevo.
- Si cambia la geometría de `planeta.component.css`, cambia también `aviso-auriculares.component.css`:
  comparten el dibujo, no las medidas. `eleccion.spec.ts` cuida el lugar, la hora y el cielo.
- Elegir la música no cuenta como pasar el aviso en los eventos del recorrido
  ([0034](./0034-el-recorrido-se-mide-con-eventos-de-goatcounter.md)): esos miden la historia.
