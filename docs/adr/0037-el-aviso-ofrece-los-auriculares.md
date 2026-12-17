# 0037. El aviso ofrece los auriculares, y la pregunta de nivel va después

## Contexto

El aviso de auriculares es la pantalla que consigue el toque sin el cual el navegador no deja sonar
la página (Chrome, Safari, Opera). Hasta el 2026-12-18 era un cartel: Angie con los auriculares
puestos y lentes de sol, «Oye… Mira que esta página tendrá sonido… Busca tus auriculares» y «Haz click
en cualquier lado para continuar», con el sonido como una ficha aparte arriba a la derecha. Con la
pregunta de nivel ([0033](./0033-el-aviso-pregunta-cuanto-se-sabe-de-signals.md)), elegir el nivel
era ese toque. Damian pidió rediseñarla con libertad total y eligió, entre tres direcciones, que Angie
le ofrezca sus auriculares a quien juega.

## Decisión

1. **Angie ofrece sus auriculares.** Los sostiene en alto por la vincha, donde suele tener la
   lamparita (`mvEnLaMano` en `app-mascota-viva`), y se mecen con su brazo; cada dos compases los
   vuelve a alzar (`ofrecer`). Dice «Oye… aquí todo suena» y «¿Te pones mis auriculares?».
2. **Ponérselos es el toque que deja sonar.** Tocar en cualquier lado (o Enter en la invitación «Haz
   click para ponértelos», «Toca para ponértelos» en una pantalla táctil) prende el sonido y lo
   desbloquea dentro del mismo toque. Las dos copas vuelan de su mano a los bordes de la pantalla,
   como si la pantalla fuera la cabeza de quien juega, y la prueba suena de un oído al otro.
3. **«Sin sonido» es la otra respuesta**, un botón chico debajo de la invitación: sigue callado y
   Angie se queda con los auriculares, apagados. Reemplaza a la ficha de sonido de arriba.
4. **La invitación dice qué hace, así que tocar en cualquier lado prende el sonido aunque antes se
   hubiera apagado.** Quien lo apagó encuentra el foco en «Sin sonido»: Enter lo deja apagado.
5. **La pregunta de nivel va después de los auriculares** (reemplaza el punto 1 de 0033): sigue siendo
   obligatoria, una sola vez y sin cambiar nada del juego, pero ya no es el toque que deja sonar. Llega
   en su propio paso, en el lugar del título, y elegir el nivel sigue a la colina (o adonde quedó la
   partida). Antes, el toque que dejaba sonar y la pregunta estaban en la misma pantalla.

## Consecuencias

- La primera pantalla es la misma con o sin la pregunta pendiente: la variante sin pregunta ya no
  tiene otra composición.
- Quien no contestó toca dos veces antes de la colina: los auriculares y el nivel.
- La captura de `docs/preview` elige «Sin sonido» por su lugar en la pantalla: un toque en cualquier
  lado ahora prende el sonido. La de `docs/tarjeta-social` sigue entrando con un toque cualquiera.
