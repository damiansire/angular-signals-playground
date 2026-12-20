# 0043. Angie guía cada página del viaje

## Contexto

Desde [0010](./0010-la-hoja-del-viaje-habla-como-el-libro-de-leyes.md) la explicación de cada página
del viaje (Concepto, Qué hacer, Qué observar) estaba en la tarjeta de `app-concept-card`, cerrada
hasta que alguien tocaba a la mascota. Quien no la tocaba no sabía qué hacer, y quien la abría leía
un párrafo. Damian aprobó el 2026-12-21 que Angie guíe en cada página (J9, en la
[propuesta](../historia/propuesta-la-sociedad.md#angie-guía-en-cada-página-j9)), con las líneas del
capítulo 1 aprobadas palabra por palabra.

## Decisión

1. **Angie habla sola, en la barra de diálogo.** Cada página tiene, además de la llegada y la
   resuelta, tres momentos (`guion-del-viaje.ts`): `toca` (Angie dice qué tocar, cuando la página
   asentó), `mira` (qué mirar, cuando se tocó todo lo que pedía) y `desafio` (alguien trae el
   desafío, al terminar `mira` o al tocar el desafío). Qué se dice después lo decide una función
   pura, `siguienteDeLaGuia` (`guia-del-viaje.ts`); la hoja lo dice y lo cronometra con la voz
   grabada o con el tiempo de leerlo.
2. **La mano del manual señala qué tocar** ([0009](./0009-el-manual-se-integra-a-la-escena-y-guia-con-la-mano.md)).
   La página dice su objetivo con `guiarConLaMano` (un selector adentro de ella, por el token
   `GUIA_DE_LA_PAGINA`), y la hoja mueve la mano mientras Angie lo pide. "▶ Muéstrame" toca cada
   objetivo con la misma mano y un click real, con la lógica de `guia.logica.ts`. Un campo de texto
   que la mano toca sin puntero detrás se llena solo (1/5 escribe el 10 del capitán).
3. **Tocar a Angie repite su última línea.** Angie queda en el rincón donde flotaba la tarjeta; si
   todavía no habló, dice ya lo que iba a decir.
4. **La tarjeta deja de ser el camino.** Una página con las líneas de Angie no lleva
   `app-concept-card`. Las que todavía no las tienen (del capítulo 2 en adelante) la conservan hasta
   que se aprueben las suyas.

Reemplaza el punto 4 de 0010 ("la pista de Angie aparece en la hoja") en las páginas que Angie
guía. Cambia el evento `pista-NN-P` de [0035](./0035-el-recorrido-de-cada-visita-se-sigue-por-la-sesion-de-goatcounter.md):
cuenta solo en las páginas que conservan la tarjeta, y se suma `mostrame-NN-P`, que cuenta cada vez
que alguien toca "Muéstrame".

## Consecuencias

- Una página nueva que guía Angie tiene que decir su objetivo con `guiarConLaMano`, y un selector
  distinto en cada paso: "Muéstrame" se para cuando la página señala lo mismo dos veces.
- Las líneas de Angie también necesitan voz: hasta generarla van con sus blips.
- `gate:prosa` baja: el texto de la tarjeta sale de la pantalla y las líneas van en la barra.
- El panel de GoatCounter separa `pista-NN-P` de `mostrame-NN-P`: los dos no se suman, miden cosas
  distintas.
