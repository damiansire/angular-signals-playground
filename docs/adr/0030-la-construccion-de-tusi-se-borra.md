# 0030. La construcción de Tusi se borra; la pantalla de inicio es solo la colina

## Contexto

El [0002](./0002-capa-de-juego-cinematicas-partida-y-sonido.md) dejó la intro "par de Tusi" sin
rediseñar: un canvas que se construía solo, línea por línea, con una nota por choque, un contador
(«1 de 8 líneas»), el título, «Esta página es scrolleable» y un HUD de sonido, pausa y velocidad.
Después la colina pasó a ser la pantalla de inicio, por encima de todo eso, y al entrar sigue el
prólogo y después el viaje. La vista dejó de llamar al gatillo que arrancaba la construcción
(`alEntrar` ignoraba `startBuild`), así que nunca volvió a construirse ni a sonar: quedaba debajo de
la colina, con sus botones inertes toda la sesión, y asomaba un instante cuando la colina se fundía
(DESIGN-CHECKLIST, 2026-11-22: «la portada del par de Tusi congelada»).

## Decisión

1. **Se borra la construcción**: el canvas, el contador, el título, la frase del scroll, el HUD, la
   Angie del globo, sus notas y la narración. `intro-tusi.ts` queda como la pantalla de inicio:
   Entrar, su interruptor de sonido y la visibilidad que le avisa la vista.
2. **`tusi-math.ts` se queda con la geometría que usa el prólogo** (los diámetros por bisección y el
   punto sobre su diámetro), que es donde los círculos de Tusi siguen dibujándose.
3. Reemplaza la línea del 0002 que decía que la intro no se rediseña.

## Consecuencias

- La pantalla de inicio no pide cuadros sola: lo que anima es la colina, con CSS.
- El módulo y sus clases conservan el nombre `tusi` para no mover el CSS de la colina; el
  comentario del módulo lo explica.
