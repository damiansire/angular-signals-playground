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

## De los capítulos 3 a 11

Salieron de la revisión general del 2026-12-22. Esperan a que Damian retome esos capítulos, porque
cambian lo que enseña una página o cómo se juega. Rutas desde `src/app/signals/`.

- [ ] **C12. 9/1 muestra un código que mide una sola vez.** En
      `level-9-after-render-effect/sub-levels/1-after-render-effect/`, la demo lee `this.text()` dentro de la
      fase `read` y el código que se muestra no. Corrido en Angular: sin esa línea, 1 corrida y el ancho
      queda en 7,1 px; con ella, 2 corridas y 165,9 px. Tampoco «se actualiza tras cada render».
      Cambio: sumar `this.text(); // re-mide al cambiar` al código y decir «El ancho en píxeles se mide
      del elemento ya renderizado cada vez que cambia el texto». Esfuerzo: chico.
- [ ] **C13. 7/6 borra lo que se escribe mientras transmite.** En `6-signal-submit`, los campos se
      pueden editar durante el envío. Reproducido en el navegador: enviar «hola» por alfa y, antes de
      que llegue, pasar a eco y escribir otro mensaje; llega «hola» y `reset()` borra el segundo.
      Cambio: `[readonly]="transmision().submitting()"` en `#trs-canal` y `#trs-mensaje`. Esfuerzo:
      chico.
- [ ] **C14. 7/6 dice que `submit()` retiene lo no verificado.** Por defecto no lo hace:
      `ignoreValidators` vale `'pending'`, como enseña el desafío de la misma página. Leído en
      `@angular/forms` 22. Cambio: «`'none'` retiene lo no verificado». Esfuerzo: chico.
- [ ] **C15. 7/4 muestra un formulario sin su `required`.** En `4-signal-forms`, al código le falta
      `required(t.correo)`, que la demo tiene. `email()` acepta el vacío, así que con lo que se lee el
      formulario arrancaría válido, y en pantalla arranca en `false`. Cambio: sumar la línea.
      Esfuerzo: chico.
- [ ] **C16. El desafío del 11 cuenta 7 nodos que Angular 22 no revisa.** `zoneless-systems.ts` los
      da con solo `provideZoneChangeDetection()`, pero desde la 22 los componentes son `OnPush` por
      defecto. Medido con zone.js 0.16, 7 nodos y uno que lee: con Zone.js y el default, 1; con Zone.js
      y `Eager`, 7; sin Zone.js, 1 en los dos casos. `desafios-contra-angular.spec.ts` saltea esa
      posición, y es la única. Cambio: mostrar `changeDetection: ChangeDetectionStrategy.Eager` en el
      código, comparar también esa posición y sacar la excepción del README. Esfuerzo: medio.
- [ ] **C17. Tres detalles del código que se muestra.** Leídos contra los tipos de Angular 22.
      Esfuerzo: chico.
  - `1-input-output`: `output()` no es un signal, es un `OutputEmitterRef`. Decir «`input()` es un
    signal; `output()` avisa al padre».
  - `5-signal-rules`: le pasa un número a `includes`. Envolverlo en `String(…)`, como la demo.
  - `level-6-resource/sub-levels/3-http-resource`: `withFetch()` está deprecado en la 22. Sacarlo.
- [ ] **C18. Contraste de dos botones del capítulo 8.** Blanco sobre `bg-teal-600` da 3,74:1 (axe) en
      `1-view-child` y `3-view-children`. Cambio: `bg-teal-700 hover:bg-teal-800`. Esfuerzo: chico.
- [ ] **C19. La caja de variable, un `<button>` de verdad.** `components-atom/variable-box` es un
      `div` con `role="button"` y cuatro manejadores para imitar el teclado. Sólo la usa la página 3/1.
      Cambio: `<button type="button">` con su CSS, y el spec por click. Esfuerzo: chico.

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
