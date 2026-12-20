# 0035. El recorrido de cada visita se sigue por la sesión de GoatCounter

## Contexto

Con los hitos de la ADR 0034 se ve el embudo de cada grupo (cuántos de los que no saben signals
llegan a cada capítulo), pero no el recorrido de una persona: si alguien contestó «nada», qué hizo
después y dónde se fue. Damian quiere seguir ese flujo, y saber cuánto dura la visita, dónde se
traban, dónde piden ayuda y quién vuelve, para decidir qué cambiar (2026-12-17).

La exportación CSV de GoatCounter trae una columna `Session`: un id que GoatCounter arma en su
servidor con el sitio, el navegador y la IP, y guarda 8 horas en memoria. Sale solo con «Individual
pageviews» prendido en la configuración del sitio, que viene apagado.

## Decisión

1. **Una visita se sigue por la sesión de GoatCounter, no por un id propio.** En el navegador no se
   guarda nada nuevo: un identificador guardado para medir pide consentimiento en Europa aunque no
   sea una cookie, y volvería el cartel que la ADR 0034 evitó. A cambio, quien vuelve otro día es
   otra sesión, dos personas con la misma IP y el mismo navegador se juntan, y un celular que cambia
   de red se parte en dos.
2. **Eventos nuevos**, con la misma forma `<hito>/<experiencia>` y el mismo píxel. Las páginas se
   nombran `NN-P`: capítulo y página como las lee quien juega.
   - `pagina-NN-P`: al entrar por primera vez a una página del viaje. Solo cuenta ir más allá de la
     página más lejana a la que había llegado: volver atrás o retomar no la cuenta otra vez.
   - `resuelto-NN-P`: al resolver su desafío por primera vez. El título dice cuánto tardó desde que
     entró a la página en esta visita: `<30 s`, `30-60 s`, `1-2 min`, `2-5 min`, `5+ min`.
   - `pista-NN-P`: cada vez que se abre la pista de Angie en una página del viaje. La tarjeta avisa
     con un evento del DOM (`pista-abierta`) que la hoja escucha, como `sistema-establecido`. Desde
     [0043](./0043-angie-guia-cada-pagina-del-viaje.md) solo cuenta en las páginas que conservan la
     tarjeta; donde guía Angie, se cuenta `mostrame-NN-P` al tocar "Muéstrame".
   - `visible-02-min`, `05`, `10`, `20`, `40`: al cumplir esos minutos con la pestaña visible. El
     último que llega es cuánto duró la visita; no depende del aviso al cerrar, que se pierde.
   - `vuelve-<lugar>`: al abrir el sitio con una partida guardada. El lugar es el capítulo
     (`capitulo-03`), `prologo`, `viaje` o `cierre`.
3. **El recorrido se arma con `scripts/recorridos.mjs`** sobre la exportación: agrupa por sesión,
   ordena por hora, y dice dónde se va cada grupo y qué hizo cada visita paso a paso. La exportación
   y lo que sale del script son datos de visitantes reales: no entran al repo, que es público.
4. El reloj de minutos visibles arranca solo en el sitio publicado, como todo lo demás que se cuenta.

## Consecuencias

- La lógica nueva vive en `libs/estadisticas.ts` como funciones puras con tests; la vista la llama
  al cargar la partida, al guardarla y al abrir la pista.
- Un recorrido completo manda más de cien eventos, y GoatCounter los suma como páginas vistas: con
  mucho tráfico, hay que mirar el tope mensual del plan.
- El panel lista cada página por separado (`pagina-03-2/nada`); para leerlo entero conviene el
  script.
- Seguir a una persona a través de los días sigue pidiendo un id propio, y otra decisión.
