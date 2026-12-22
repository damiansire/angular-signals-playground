# 0044. En vertical, una cámara sigue la cinemática

## Contexto

Las cinemáticas están dibujadas en un lienzo de 1600×900. En un teléfono vertical el lienzo entraba
entero: una franja de 220 px de alto entre dos bandas vacías, con naves de 24 px. Damian pidió el
2026-12-23 sacar esas bandas. Rehacer las 15 escenas en vertical duplicaba cada dibujo y cada cambio.

## Decisión

1. **La escena es una sola y una cámara la recorre.** En una pantalla vertical (`esVertical`, en
   `cinematicas/camara.ts`) el lienzo se agranda y se corre hasta que el plano de la línea llena la
   escena. En apaisado no hay cámara: la composición es la de siempre.
2. **Los planos son datos.** `cinematicas/planos.ts` dice, por capítulo, qué rectángulo del lienzo se
   ve con cada línea, por el `id` de la línea o por su beat. Una línea sin plano se queda en el
   anterior. El plano entra siempre entero; lo que sobra de pantalla muestra más escena.
3. **La cámara se mueve con `transform`** en una capa propia, y con movimiento reducido salta de un
   plano al otro.

## Consecuencias

- Una línea o un beat nuevos piden mirar si hace falta un plano. `camara.spec.ts` falla si un plano
  nombra algo que ya no existe o si deja las naves chicas.
- Lo que toca el borde del lienzo tiene que seguir más allá (`overflow: visible`): la cámara puede
  mostrar lo que hay afuera.
- El título del capítulo queda fuera de la cámara, centrado en la pantalla.
