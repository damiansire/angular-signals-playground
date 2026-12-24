# 0046. El viaje al planeta siguiente se vuela

## Contexto

Damian pidió el 2026-12-24 que pasar de un capítulo a otro se sienta como un juego y no como una
cinemática: manejar la nave de un planeta a otro, y también por la base. Probó una versión simple y dio el
sí a cómo se maneja ([propuesta](../historia/propuesta-volar-entre-planetas.md), con lo que se tomó de cada
referencia). Son dos tramos: de la base al planeta vecino (capítulo 2) y al planeta coral (capítulo 3).

La [ADR 0045](./0045-la-base-se-construye-con-los-desafios-y-el-viaje-cuesta.md) ya cobraba el viaje, con
un botón. La [ADR 0002](./0002-capa-de-juego-cinematicas-partida-y-sonido.md) pide no bloquear el avance.

## Decisión

1. **Se maneja al capitán, y las otras naves lo siguen.** Angie va adelante: ella guía y no hace el
   trabajo. Se vuela con flechas o WASD, o sosteniendo el mouse o el dedo hacia donde se quiere ir.
2. **No se puede perder.** Al soltar, la nave flota; cerca del suelo frena sola, y al llegar baja donde no
   hay nada parado.
3. **Cruzar el borde del cielo es despegar, y ahí se paga.** El precio está escrito en el borde. «Viajar»
   sigue abajo: cobra lo mismo y abre la cinemática.
4. **Volar reemplaza a la cinemática del capítulo**, con sus mismas líneas y sus mismas voces. Avanzan con
   el viaje: si la nave se queda flotando, la charla espera. El largo del camino sale de lo que dura esa
   charla en cada idioma.
5. **Siempre se puede saltear,** con «Saltar» o Esc. Con movimiento reducido, o con la vida de fondo en
   pausa, no hay vuelo: queda la base con su botón, como antes.
6. **Cada cosa que se mueve es una capa y solo cambia su `transform`.** El loop se duerme cuando nada se
   mueve, y el código carga con la base y no con la página.
7. **La nave se entrega cuando todo está armado.** Las piezas se montan de a una por cuadro, y los
   primeros cuadros se ensayan, detrás del dibujo quieto de la base.

## Consecuencias

- Está en `integrada-vista/vuelo/`: la física, el mundo, la cámara y la charla son funciones puras con
  tests; el componente las dibuja. `/vuelo/2` y `/vuelo/3` abren cada tramo sin jugar hasta ahí y sin
  tocar la partida.
- Sumar un tramo es una entrada en `lugares.ts` (qué hay parado en ese planeta), su precio en `PASAJES` y
  su cinemática. Hace falta además la obra del capítulo del que se sale, porque se despega desde la base.
- El vuelo son 69 kB aparte (21 kB al bajarlos). La primera carga queda igual.
- La cinemática de los capítulos 2 y 3 se sigue viendo con «Viajar», y al entrar por un enlace directo.
