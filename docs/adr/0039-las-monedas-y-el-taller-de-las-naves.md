# 0039. Las monedas y el taller de las naves

## Contexto

Damian quiere que el juego premie el avance: ganar monedas y gastarlas en customizar las naves y
mejorar la base (2026-12-20). Él mismo avisó del riesgo: «pierde de vista lo importante». Lo
importante es aprender signals, y el juego ya tiene reglas que un sistema de premios puede romper:
silencio al acertar y no bloquear el avance
([ADR 0002](./0002-capa-de-juego-cinematicas-partida-y-sonido.md)).

## Decisión

1. **Una moneda por desafío resuelto, y nada más.** (Desde el 2026-12-23 también paga la obra terminada,
   y viajar cuesta: [ADR 0045](./0045-la-base-se-construye-con-los-desafios-y-el-viaje-cuesta.md).) Las 36 páginas del viaje dan una cada una, la
   primera vez. Se puede saltear igual, pero saltear no paga. No hay tiempos, rachas ni castigos.
2. **Lo ganado no se guarda: se deriva.** `ganadas` sale de `establecidos`, y la partida guarda solo
   lo comprado y lo puesto. El saldo es ganadas menos gastadas, un `computed()`, y el taller lo muestra
   con sus valores en vivo: comprar cambia lo gastado y el saldo, y lo ganado no se recalcula.
3. **Sigue el silencio al acertar.** Resolver no muestra ninguna moneda. Se cuentan juntas al cerrar
   el capítulo: en la barra del siguiente o en el taller.
4. **El taller se ofrece al cerrar cada arco**, nunca en medio de un capítulo. El arco III se cierra
   con la historia: entre su última página y la revelación no se mete nada, y el taller queda en el
   último cuadro.
5. **Nueve piezas, para las tres naves.** Tres estelas, tres calcomanías y tres antenas. Comprada una
   vez, va en cualquiera de las tres. Todas juntas cuestan 36: resolver todo alcanza justo para todo.
   Cualquiera se puede probar antes de comprarla.
6. **El casco no se cambia y la exploradora no se toca.** El color del casco dice quién habla, y los
   de la exploradora son la pista de que es Angie ([canon](../historia/README.md)).

## Consecuencias

- `libs/piezas.ts` y `libs/compras.ts` son la lógica, pura y con tests;
  `components-draw/tripulacion/piezas-de-nave.ts`, el dibujo, que se pide solo si alguna nave lleva
  una pieza; `hangar.ts`, lo que lleva puesto cada nave. `dibujarNave` lo lee, así que las piezas se
  ven en las hojas, las cinemáticas, los retratos y la práctica.
- La partida sigue en la versión 4: los campos nuevos que faltan se leen vacíos, y quien ya había
  resuelto desafíos encuentra sus monedas.
- En el último cuadro de la historia no se ven naves: lo comprado ahí se ve en el taller y en la
  práctica.
- «Empezar de cero» borra también las piezas, así que en el prólogo no se ven.
- Comprar cuenta un evento, `compra-<pieza>`, con la forma de la
  [ADR 0035](./0035-el-recorrido-de-cada-visita-se-sigue-por-la-sesion-de-goatcounter.md).

## Después, si funciona

La base es el planeta de Remache y ya empezó
([ADR 0045](./0045-la-base-se-construye-con-los-desafios-y-el-viaje-cuesta.md)). La flota, que se migra
de Zone.js a signals por partes, queda para después. Más adelante, una nave propia para
quien juega. Las dos tocan la historia y se deciden con Damian antes.

La moneda ya entró a la historia (H16, 2026-12-21): es la que la tripulación usa para fundar la
sociedad de los varados ([propuesta](../historia/propuesta-la-sociedad.md)). Las reglas de arriba no
cambian: se gana una por desafío y sigue el silencio al acertar.
