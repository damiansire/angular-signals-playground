# 0045. La base se construye con los desafíos, y viajar cuesta monedas

## Contexto

Damian propuso el 2026-12-23 que la tripulación tome un planeta como base, lo mejore y viaje a otros,
con una moneda que abra los conceptos ([propuesta](../historia/propuesta-el-planeta-base.md)). Aprobó
tres puntos: la base es el planeta de Remache; si las monedas no alcanzan, se viaja fiado; y la Nave A
dice en el capítulo 1 «Este planeta puede ser la base.» Esta es la primera parte: los capítulos 1 y 2.

La [ADR 0039](./0039-las-monedas-y-el-taller-de-las-naves.md) decía «una moneda por desafío resuelto,
y nada más». La [ADR 0002](./0002-capa-de-juego-cinematicas-partida-y-sonido.md) pide silencio al
acertar y no bloquear el avance.

## Decisión

1. **Al cerrar un capítulo con obra se pasa por la base.** Cada desafío resuelto es una parte de la
   obra; lo salteado queda en punteado. Un capítulo sin obra sigue derecho a lo que viene, como antes.
2. **La obra funciona como su concepto**, con los signals de la pantalla: la tesorería es `monedas`, un
   `signal()`, y el mercado es `alcanza`, un `computed()` que la lee.
3. **La obra terminada paga sus partes otra vez, y salir al planeta siguiente cuesta.** Reemplaza el
   punto 1 de la ADR 0039. Solo cobra un viaje que sale de la base, con el precio en el botón. (Desde el
   2026-12-26 paga 2 por parte, para poder construir con la mano:
   [ADR 0048](./0048-el-planeta-se-construye-con-la-mano.md).)
4. **Si no alcanza, se viaja fiado.** El saldo queda en negativo, se lee «Debes 3» y lo próximo que se
   gana lo paga. Ninguna puerta se cierra, y un enlace directo no cobra.
5. **Los viajes pagados se guardan** (`viajes`, en la partida). Derivarlos de las cinemáticas vistas,
   como decía la propuesta, le cobraba a una partida de antes viajes que fueron gratis.
6. **En la base nadie habla y nada suena a premio.** Las monedas se cuentan ahí, todas juntas.

## Consecuencias

- `libs/la-base.ts` tiene las obras, los precios y las cuentas, puras y con tests. Sumar un capítulo es
  una entrada en `OBRAS`, su precio en `PASAJES`, su dibujo y su ángulo en `base/base-escena.ts`.
- Con dos obras, resolver todo da 46 monedas y los gastos son 43. Con las once de la propuesta, 72 y 72.
  `monedas-del-viaje.spec.ts` cuida que resolver todo siempre alcance.
- Quien ya había cerrado el capítulo 1 o 2 encuentra las monedas de sus obras y ninguna deuda.
- La base que la ADR 0039 dejaba para después era la flota. Ahora es el planeta; migrar la flota queda
  para el epílogo.
