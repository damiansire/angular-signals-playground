# 0047. En el viaje a los planetas gemelos se lleva una pesa

## Contexto

La [ADR 0046](./0046-el-viaje-al-planeta-siguiente-se-vuela.md) hizo volar los viajes a los capítulos 2 y 3.
Damian aprobó el 2026-12-24 seguir con el del capítulo 4, como estaba en la
[propuesta](../historia/propuesta-volar-entre-planetas.md): se lleva una pesa a la balanza; si es igual a la
que está, nadie se entera, y si es distinta, avisa a todos. Se despega desde la base, así que antes hacía
falta la obra del capítulo 3.

## Decisión

1. **La baliza se suma a la base.** Es un `effect()` de verdad que lee las monedas: destella cuando cambian,
   y antes de repetir apaga el destello anterior.
2. **Cada viaje nuevo cambia una sola cosa, y esa cosa es el concepto.** Lo demás se maneja igual que en los
   otros.
3. **En el camino hay tres balanzas, una por cada cosa que dice la charla:** el mismo número no avisa; una
   copia de las coordenadas avisa, porque es otro objeto; y con un `equal` propio la copia ya no avisa.
4. **Cada balanza es un `signal()` con su `equal`,** y las dos balizas que tiene al lado son `effect()` que lo
   leen. Lo que se enciende es lo que Angular avisa; nada está actuado.
5. **La pesa que da la respuesta de la charla está en el camino.** Seguir a Angie alcanza para engancharla. En
   la primera y en la última hay otra, a un costado, con un valor distinto: hay que ir a buscarla, y avisa.
6. **No hace falta ninguna pesa.** Se engancha al pasar cerca, pesa un poco y la balanza la toma sola. Después
   vuelve a su lugar para probar otra vez. Pasar de largo también llega.
7. **Los planetas gemelos son dos, iguales,** y se aterriza en cualquiera.

## Consecuencias

- `vuelo/balanzas.ts` tiene las balanzas, dónde va cada pesa y cómo se acarrea: funciones puras con tests, que
  recorren el camino en pantalla ancha y vertical. `balanza.component.ts` tiene los signals.
- El camino dura lo que dura la charla, y en inglés es más corto: cada balanza va en la curva más cercana a su
  línea, no en un punto fijo.
- Con tres obras la base no entra en un teléfono al tamaño de antes. Se achica entera (`ANCHO_DE_TRES`), y al
  despegar la cámara devuelve ese tamaño (`acerca`). Con el teléfono acostado, la placa del mercado muestra
  solo el nombre: su tablero ya dice lo mismo que el código.
- Con tres obras, resolver todo da 49 monedas y los gastos son 47.
- El vuelo pasa de 70 a 88 kB aparte (26 kB al bajarlos). La primera carga queda igual.
- La aduana, la obra del capítulo 4, todavía no está en la base. Hace falta para volar al capítulo 5.
