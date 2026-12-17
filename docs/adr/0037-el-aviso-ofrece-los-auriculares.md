# 0037. Angie presta sus auriculares, y el aviso ya no pregunta el nivel

## Contexto

El aviso de auriculares es la pantalla que consigue el toque sin el cual el navegador no deja sonar
la página (Chrome, Safari, Opera). Hasta el 2026-12-18 era un cartel: Angie con los auriculares
puestos y lentes de sol, «Oye… Mira que esta página tendrá sonido… Busca tus auriculares» y «Haz click
en cualquier lado para continuar», con el sonido como una ficha aparte arriba a la derecha. Con la
pregunta de nivel ([0033](./0033-el-aviso-pregunta-cuanto-se-sabe-de-signals.md)), elegir el nivel
era ese toque. Damian pidió rediseñarla con libertad total, que sea atractiva y creativa porque es la
pantalla de entrada, y eligió, entre tres direcciones, que Angie le ofrezca sus auriculares a quien
juega.

## Decisión

1. **Angie presta sus auriculares.** Los sostiene en alto por la vincha, donde suele tener la
   lamparita (`mvEnLaMano` en `app-mascota-viva`), y se mecen con su brazo, con un brillo y destellos
   alrededor. En un globo de diálogo, el mismo de la colina, dice «Ey, el sonido es una parte
   importante de la experiencia…» y, cuando los alza (`ofrecer`), «Te presto mis auriculares.»
   (Damian, 2026-12-18). El globo no tiene voz: antes del toque no puede sonar nada.
2. **«Tomar auriculares» es el toque que deja sonar**, y tocar en cualquier lado hace lo mismo. Prende
   el sonido y lo desbloquea dentro del mismo toque. Las dos copas vuelan de su mano a los bordes de
   la pantalla, como si la pantalla fuera la cabeza de quien juega, aterrizan con un anillo de luz, y
   la prueba suena de un oído al otro.
3. **No hay opción para entrar sin sonido en el aviso** (Damian, 2026-12-18): el sonido se apaga
   después con los botones de sonido de la colina y del viaje, que son el mismo interruptor.
4. **El aviso ya no pregunta el nivel** (Damian, 2026-12-18; reemplaza a 0033): tomados los
   auriculares, la pantalla pasa sola a la colina. La respuesta que alguien dio antes se sigue
   leyendo para los eventos del recorrido (`experienciaGuardada`, ADR 0034); quien llega ahora no
   tiene nivel.

## Consecuencias

- La primera pantalla es una sola, con o sin partida guardada; con partida, el toque sigue directo
  donde quedó (ADR 0015), sin la prueba.
- Quien había apagado el sonido lo encuentra prendido al tomar los auriculares: la pantalla dice que
  el toque es para eso.
- Las capturas de `docs/preview` y `docs/tarjeta-social` pasan el aviso con un toque cualquiera y ya
  no siembran la respuesta de nivel.
- Medir por nivel (ADR 0034) queda solo para quienes contestaron antes del 2026-12-18.
