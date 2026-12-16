# 0032. La música de fondo es grabada, con una radio para cambiar de emisora

## Contexto

Desde [0002](./0002-capa-de-juego-cinematicas-partida-y-sonido.md) todo lo que suena se sintetiza, y
[0022](./0022-el-prologo-habla-con-voces-grabadas.md) le abrió una excepción a las voces. La música
de la colina y la del manual eran acordes sintetizados, y el viaje por los once capítulos, donde
quien juega pasa más tiempo leyendo y resolviendo, no tenía música. Damian le pidió a Claude que se
hiciera cargo de la banda sonora (2026-12-17), a partir de la música hecha con Lyria para otro
proyecto suyo, que le gustó.

## Decisión

1. **La música de fondo es grabada.** Se genera antes con Lyria (`scripts/musica.mjs`), como las
   voces: Pages es estático y ninguna clave llega al navegador. Damian elige de oído entre varias
   tomas por momento; Claude no oye.
2. **Música en toda la historia, un tema por momento** (Damian, 2026-12-17: «yo me esperaba que
   hubiera música de fondo acorde a todo lo que sucedía»): la colina (que vuelve en el epílogo), la
   despedida de Angie, el prólogo por tramos (volver a casa, la anomalía con su minijuego, el caos de
   adentro, la voz y la lección de Angie), el manual de a bordo, un tema por arco del viaje (I, II y
   III), la revelación y la salida. La cinemática de cada capítulo ya lleva el tema de su arco, que
   sigue sin corte en su hoja. El prólogo avisa cada línea que dice (`alDecirLinea`) y la música
   cambia de tramo por el prefijo de esa línea, sin tocar el reloj del prólogo.
3. **Los golpes musicales también son grabados** (Damian, 2026-12-17: lo sintetizado se cambia por
   Lyria): el título y el cierre de cada cinemática, Angie volviéndose luz y el acorde final del
   prólogo son los primeros segundos de una toma de Lyria (`scripts/musica-golpe.mjs`). Un golpe que
   llega tarde no suena: se precargan apenas arranca cualquier música. Los efectos (el zumbido y los
   golpes de la anomalía, la radio del sol, los toques de las cinemáticas, los blips) siguen
   sintetizados: Lyria hace música, no efectos.
4. **Bucles sin costura.** `scripts/musica-bucle.mjs` corta cada toma en frases enteras de cuatro
   compases del tempo real, hornea un fundido del final al comienzo y deja un segundo de margen a
   cada lado, así la vuelta suena igual aunque el decodificador de mp3 corra las muestras. Todas se
   masterizan a -20 LUFS y cada momento pone su volumen, debajo de las voces.
5. **Una radio para cambiar de emisora.** Cada momento tiene tres emisoras: la primera es la que
   eligió Damian y suena por defecto; las otras son las tomas que casi ganan. Un botón en la barra
   de cada escena, al lado del sonido, pasa a la siguiente con un fundido, dice qué suena y la
   elección se guarda por momento (`signals-emisoras`). Una ficha fija en una esquina tapaba
   botones de varias escenas y desaparecía en la pantalla completa del prólogo. La primera vez que
   suena el manual, un globo dice para qué es. Con el sonido apagado la radio no se muestra.
6. **Nada depende de la música.** Sin el archivo, la escena sigue en silencio; con el sonido apagado
   no se baja nada, y si se prende tarde la música entra ahí (reglas 2 y 4 de `sonido.md`). Las
   emisoras que nadie elige no se bajan.

## Consecuencias

- La regla 1 de `docs/sonido.md` suma otra excepción: la música de fondo y sus golpes. Los efectos
  siguen sintetizados.
- El repositorio suma unos 36 MB de mp3 en `public/musica/` (tres emisoras por momento; los golpes,
  una sola). Cada visita baja solo lo que suena. Cambiar un tema es generar tomas,
  elegir y correr `scripts/musica-emisoras.mjs`, que reescribe `musica-emisoras.ts` (generado).
- El cómo, paso a paso: [`docs/musica.md`](../musica.md).
