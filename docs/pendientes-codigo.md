# Pendientes del código

Mejoras de código, rendimiento y tooling que faltan hacer. Los de la historia están en
[historia/pendientes](./historia/pendientes.md).

Los ids (C1, C2…) sirven para nombrarlos en una sesión ("hagamos C3"). Cuando uno se cierra, se
marca y queda en una línea con la fecha y el commit.

Salieron el 2026-12-21 de contrastar el repo con cuatro artículos: [Code guidelines][guia],
[the Why-Files][porque], [Dumb and dumber][dumb] y [Performance][perf]. Las medidas son de ese día,
sobre el build de producción con cambios de otra sesión todavía sin commitear.

## Para hacer, en orden

- [ ] **C1. El lint falla con warnings.** Hoy `npm run lint` pasa aunque haya warnings, y AGENTS.md
      pide que no haya nuevos. Sumar `"maxWarnings": 0` a las opciones de `lint` en `angular.json`.
      `ng lint --max-warnings=0` ya da verde. Esfuerzo: chico.
- [ ] **C2. Las naves se pausan fuera de pantalla.** Con la hoja scrolleada y las naves fuera de
      vista siguen unas 640 escrituras de atributos por segundo, y DESIGN-CHECKLIST pide que ningún
      loop de dibujo corra fuera de vista. En `tripulacion.component.ts`, un `IntersectionObserver`
      que alimente `sincronizarVida`, y un spec que compruebe que escondidas no escriben. También lo
      gana la práctica del carrito. Esfuerzo: chico.
- [ ] **C3. GSAP sale del bundle inicial.** DESIGN-CHECKLIST dice que no lo trae, pero
      `integrada-vista.component.ts` importa `TripulacionComponent` de forma estática. Esfuerzo:
      chico a medio.
  - Cambio: pasar `LUZ_DE` y `NAVE_DEL_VIAJE` a un archivo sin GSAP, envolver `<app-tripulacion>` en
    `@defer` y consultarlo por referencia de template, no por clase.
  - Medido en una copia, sin probarlo en pantalla: de 746 a 660 kB, y de 198 a 170 kB de descarga
    estimada. No se vio una carga más rápida: se ganan bytes y lugar en el presupuesto.
  - Cuidado: el primer `hablar()` o `llegar()` se pierde si el chunk no llegó, así que hay que
    repetirlo al llegar, con un test. El placeholder reserva el alto para que nada salte.
- [ ] **C4. El presupuesto del bundle inicial frena de verdad.** Depende de C3. CI sólo falla al
      llegar a 1 MB, y el aviso subió seis veces desde el 2026-11-08. En `angular.json`: aviso en
      680 kB y error en 720 kB. Si C3 no se hace, error en 775 kB. Esfuerzo: chico.
- [ ] **C5. Un solo lugar busca el atributo `_ngcontent`.** Es un detalle interno de Angular, y la
      misma búsqueda está copiada en `inicio-angie.ts`, `integrada-vista.component.ts`,
      `lore-inicial.ts` y `prologo-anomalia.ts`. Si cambia, los estilos pueden romperse sin aviso.
      Un helper en `estampado-tardio.ts` que lo diga en su comentario, con un test contra un
      componente real. Esfuerzo: chico.

C3 y C5 tocan `integrada-vista.component.ts`: antes de empezar, mirar que ninguna otra sesión lo
tenga con cambios sin commitear.

## Para investigar antes de decidir

- [ ] **C6. La música decodificada no se libera.** `musica-grabada.ts` guarda cada loop mientras
      vive el contexto de audio: de 18 a 36 MB cada uno, unos 290 MB sumando los 13 momentos. Esa
      suma es una estimación: medir primero una partida larga real. Si se confirma, soltar cada loop
      después de su fade y conservar el actual y el precargado.
- [ ] **C7. El planeta y la pausa del fondo.** `planeta.component.ts` corre su `rAF` sin parar y no
      consulta la pausa (`pausa-del-fondo.ts`). Decidir si tiene que respetarla.

## Cuando se toque ese código

No ameritan un cambio propio:

- [ ] **C8. El audio del prólogo, en su archivo.** `initPrologoAnomalia` tiene 2.096 líneas. Sacar
      `abrirAudio`, `soltarAudio`, `grabarElZumbido` y lo que usan a `sonido-del-prologo.ts`, sin
      cambiar el orden de los nodos, que los tests leen.
- [ ] **C9. El minijuego de los operadores, fuera de la vista.** El estado de `huecoActual` y
      `disparando` pasa de `integrada-vista.component.ts` a una fábrica como `crearRadio()`. No tiene
      spec propio: escribirlo primero.
- [ ] **C10. Los nombres de las naves, una sola vez.** "Capitán", "Nave A" y "Nave B" se repiten en
      `integrada-vista.component.ts`, `cart-example.component.ts`, `cinematica.component.ts`,
      `prologo-anomalia.ts` y `taller.component.ts`. Pueden vivir al lado de `LUZ_DE`.
- [ ] **C11. Llamadas que no se leen solas.** `cortina` y `cercaDelPuntero` (`aviso-auriculares.ts`)
      reciben 7 parámetros posicionales; `paso(ms, fn, true)` (`mascota-viva.component.ts`) y
      `leerManual(…, 0, null, alTapar)` no dicen qué es cada valor. Pasar a un objeto con nombres.

## Revisado y descartado

Para no volver a discutirlo sin un motivo nuevo:

- **Renombrar las constantes en mayúsculas.** Son 136 archivos, y la guía de Google, a la que remite
  la de Angular, las pide así.
- **Quitar Tailwind.** Es un cambio de stack (CONTRIBUTING).
- **Stores por funcionalidad en lugar de inputs.** Casi no hay datos que pasen de componente en
  componente, y ya hay servicios acotados donde hacen falta. Se reabre si un segundo componente
  necesita leer y escribir la partida. Un store en los `providers` de una ruta no se destruye al
  salir, salvo con `withAutoCleanupInjectors()`.
- **Límites de líneas o de parámetros en el lint.** Marcan dibujos y datos que están bien.
- **Medir LCP o fps en CI.** El mismo build dio un LCP de 3,4 a 5,3 s: fallaría al azar.

[guia]: https://samples.selias.dev/blog/code-guidish
[porque]: https://samples.selias.dev/blog/code-guidish-why
[dumb]: https://samples.selias.dev/blog/dumb-and-dumber
[perf]: https://samples.selias.dev/blog/performance
