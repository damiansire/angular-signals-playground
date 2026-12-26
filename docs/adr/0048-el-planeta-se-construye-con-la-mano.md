# 0048. El planeta se construye con la mano, y se paga con monedas

## Contexto

La base crecía sola con los desafíos ([ADR 0045](./0045-la-base-se-construye-con-los-desafios-y-el-viaje-cuesta.md)):
quien juega no elegía nada de cómo queda. Damian aprobó el 2026-12-26 construirla con la mano, en 2D y pagando
con monedas ([propuesta](../historia/propuesta-construir-el-planeta.md)). Con lo que había no sobraba ninguna
moneda para eso.

## Decisión

1. **La mano escribe cuatro signals:** el terreno, el camino, las casas y las semillas. Lo demás son
   `computed()` de la misma pantalla: el agua, los puentes, los pilotes, qué planta crece y el saldo. El código
   que se muestra es el que corre.
2. **Las herramientas llegan con los capítulos.** Con el 1, la tierra y las semillas. Con el 2, el camino y las
   casas, y recién ahí se ven los `computed()`.
3. **La obra terminada paga 2 por parte, y no 1.** Reemplaza lo que dice el punto 3 de la ADR 0045 sobre cuánto
   paga. Un tercio de lo que se gana es para los viajes, otro para el taller y otro para construir.
4. **Se paga lo que está en pie.** La partida guarda lo construido y nunca el saldo: borrar o deshacer devuelve
   las monedas enteras. Lo que aparece solo es gratis.
5. **Para construir no se fía.** El precio se ve antes de soltar, y si no alcanza, dice cuánto falta. Fiado se
   viaja, porque eso abre un capítulo.
6. **El suelo de las obras no se toca:** de −35° a 50°, donde también están Remache y la bandera. El resto del
   planeta es de quien juega.
7. **Se construye en una pantalla propia y se ve en todos lados:** en la base quieta, en el vuelo y de lejos. La
   nave sube con las montañas en vez de atravesarlas.

## Consecuencias

- La lógica está en `libs/`, pura y con tests: `lo-construido.ts` (qué se guarda y cuánto cuesta),
  `suelo-de-la-base.ts` (lo que aparece solo) y `construir.ts` (qué hace cada herramienta). La pantalla está en
  `integrada-vista/construir/`.
- `leerConstruido` descarta lo que ya no entra, y sus monedas vuelven solas. Una obra que un día necesite más
  lugar agranda `ZONA_DE_LAS_OBRAS`, y nadie pierde plata.
- Con tres obras, resolver todo da 62 monedas y se van 47: quedan 15 para construir. Con las once, 108, un tercio
  para cada cosa. `monedas-del-viaje.spec.ts` cuida que alcance. Una partida empezada gana lo que le falta.
- La primera carga suma 2 kB: lo que hace falta para leer la partida. La pantalla son 59 kB aparte (20 kB al
  bajarlos).
- La hora, el sol y las nubes de la maqueta no pasaron: en la base siempre es de noche.
- Construir desde el vuelo termina ese vuelo. Al volver, las naves salen otra vez de la base.
