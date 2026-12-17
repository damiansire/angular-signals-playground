# 0037. Angie ofrece sus auriculares, y el aviso ya no pregunta el nivel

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

1. **Habla solo Angie** (Damian, 2026-12-18, después de una crítica de la pantalla: no se decidía si
   pedía el personaje o el sistema, y repetía los auriculares tres veces). Sostiene sus auriculares
   en alto por la vincha, donde suele tener la lamparita (`mvEnLaMano` en `app-mascota-viva`), y se
   mecen con su brazo. En un globo de diálogo corto, en su voz, dice «Esto se escucha.» y, cuando
   los alza y los mira (`ofrecer`), «¿Te presto mis auriculares?». El globo no tiene voz: antes del
   toque no puede sonar nada.
2. **Los auriculares son el botón.** No hay un botón aparte con otro dibujo de ellos: un blanco
   invisible sobre los de su mano, que brillan al pasarles el puntero o el foco, y tocar en cualquier
   lado hace lo mismo. Debajo, una sola indicación dice qué pasa al tocar: «Haz click en ellos para
   activar el sonido» («Tócalos…» en una pantalla táctil). Prende el sonido y lo desbloquea dentro
   del mismo toque; las dos copas vuelan de su mano a los bordes de la pantalla, como si la pantalla
   fuera la cabeza de quien juega, aterrizan con un anillo de luz, y la prueba suena de un oído al
   otro.
3. **«Continuar sin sonido» es la salida**, chica y callada debajo de la indicación: sigue sin
   desbloquear nada y Angie se queda con los auriculares apagados.
4. **El aviso ya no pregunta el nivel** (Damian, 2026-12-18; reemplaza a 0033): tomados los
   auriculares, la pantalla pasa sola a la colina. La respuesta que alguien dio antes se sigue
   leyendo para los eventos del recorrido (`experienciaGuardada`, ADR 0034); quien llega ahora no
   tiene nivel.

## Consecuencias

- La primera pantalla es una sola, con o sin partida guardada; con partida, el toque sigue directo
  donde quedó (ADR 0015), sin la prueba.
- Quien había apagado el sonido lo encuentra prendido si toma los auriculares: la pantalla dice que
  el toque es para eso, y «Continuar sin sonido» está al lado.
- Las capturas de `docs/preview` y `docs/tarjeta-social` pasan el aviso con un toque cualquiera y ya
  no siembran la respuesta de nivel.
- Medir por nivel (ADR 0034) queda solo para quienes contestaron antes del 2026-12-18.
