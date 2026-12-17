# 0034. El recorrido se mide con eventos de GoatCounter, separados por lo que se sabe de signals

## Contexto

El aviso pregunta cuánto sabe de signals quien juega (ADR 0033), y Damian quiere comparar cómo
recorren el juego los que saben y los que no: hasta dónde llega cada uno, dónde abandona y cuánto
tarda (2026-12-17). La respuesta se guardaba solo en el navegador.

El sitio publicado ya cuenta visitas con GoatCounter, por su píxel `/count` y sin cargar su script
(`libs/visitas.ts`): la página comparte origen con las demás project pages de `damiansire.github.io`,
y un script de terceros podría leer el `localStorage` de todas. Por eso Umami y Plausible, que se
cargan con su script, quedan afuera, y Google Analytics, además, obliga a un cartel de cookies.

## Decisión

1. **Mismo servicio, mismo píxel.** Los eventos van a GoatCounter con `e=true`. No hay cuenta, clave
   ni script nuevos, y cuenta solo el sitio publicado: el dev server, los forks y los navegadores
   automatizados no mandan nada (`HOST_PUBLICADO`, `navigator.webdriver`).
2. **La experiencia va en el nombre del evento**, porque los eventos de GoatCounter no llevan datos
   aparte: `<hito>/<experiencia>`, con `nada`, `oido`, `uso` o `experto`, y `sin-respuesta` si no
   hay ninguna guardada. En el panel se filtra por texto (`/experto`); la exportación CSV trae todo.
3. **Los eventos:**
   - `aviso/<exp>`: al contestar la pregunta, una vez.
   - `prologo/<exp>`, `manual/<exp>`: al empezar el prólogo y al llegar al manual de a bordo.
   - `capitulo-01/<exp>` … `capitulo-11/<exp>`: al entrar a cada capítulo del viaje.
   - `revelacion/<exp>`, `final/<exp>`: al ver esas cinemáticas.
4. **Un hito se cuenta cuando la partida guardada lo registra por primera vez**: se compara la
   partida de antes con la de después de cada guardado. Lo que ya estaba al cargar no se manda, así
   que volver otro día no lo cuenta de nuevo. No se dan por hechos los hitos salteados: quien saltea
   el prólogo, o entra por un link a un capítulo, no suma los de antes.
5. **Cuánto tarda va en el título del evento**, en tramos de minutos desde que se abrió la página en
   esa visita: `<2`, `2-5`, `5-15`, `15-30`, `30+`. Se ve en la exportación.
6. **Dónde abandona no tiene evento propio**: el último hito al que llegó cada uno sale del embudo
   (cuántos `capitulo-NN/experto` hay en cada capítulo). Un aviso al cerrar la pestaña se pierde
   demasiado seguido como para confiar en él.
7. **Nada personal.** Ni id propio, ni cookies, ni nada nuevo en el navegador: solo el nombre del
   hito, la experiencia y el tramo de minutos. La respuesta se mide; no cambia nada del juego.

## Consecuencias

- La lógica vive en `libs/estadisticas.ts` como funciones puras con tests (qué hitos son nuevos, el
  nombre del evento, el tramo); la vista integrada solo la llama al guardar la partida y al pasar el
  aviso.
- Quien borra la partida y vuelve a empezar cuenta sus hitos otra vez.
- Comparar más fino (un mismo jugador a través de los hitos) pediría un id por navegador; no se hace
  sin otra decisión.
- `SECURITY.md` dice qué sale del navegador: la ruta, el referente y ahora estos eventos.

## Después

Desde el 2026-12-18 el aviso ya no pregunta el nivel ([0037](./0037-el-aviso-ofrece-los-auriculares.md)):
solo llevan nivel los eventos de quienes contestaron antes.
