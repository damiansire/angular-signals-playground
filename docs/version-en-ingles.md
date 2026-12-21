# Versión en inglés: evaluación

Evaluación del 2026-12-21. Todavía no hay nada implementado. El pedido: una versión en inglés con
la misma calidad y el mismo rendimiento que la de hoy, compilada aparte, para que la app no elija el
idioma mientras corre.

## Decisión de arquitectura

Se usa la traducción en la compilación de Angular (`@angular/localize` con `"localize": true`): se
compila una vez y después se escribe cada traducción adentro del código, así que salen dos sitios:

- `/angular-signals-playground/`: español, el idioma de origen, con `subPath: ''`.
- `/angular-signals-playground/en/`: inglés.

No se carga ningún diccionario en el navegador, ninguna función elige el texto y cada versión pesa
lo mismo que hoy. El idioma se elige con un link y, opcionalmente, con un script mínimo en
`index.html` que manda a `/en/` según `navigator.language` en la primera visita. El progreso en
`localStorage` se comparte porque es el mismo origen.

**`$localize` en todos lados, también en los guiones**, con el `id` de cada línea como id de la
traducción (`` $localize`:@@casa-volver:…` ``). Así quién habla, el orden y los tiempos siguen en un
solo archivo, y la traducción es solo texto. Se descartó copiar cada guion a un `.en.ts`: es más
cómodo para leer, pero duplica la estructura, y las dos copias terminan separándose.

`i18nMissingTranslation: "error"`: el build falla si un texto no tiene su versión en inglés.

## Qué hay que traducir (medido el 2026-12-21)

| Qué                                                                 | Cuánto                                                                          |
| ------------------------------------------------------------------- | ------------------------------------------------------------------------------- |
| Texto visible                                                       | unos 800 textos en unos 150 archivos, entre 5.000 y 6.000 palabras              |
| Guiones con voz (prólogo, cinemáticas, viaje, manual, lore, colina) | la mitad de esas palabras, 351 líneas                                           |
| Voces grabadas                                                      | 351 mp3 (7,2 MB), hay que generarlos de nuevo en inglés                         |
| Código que se muestra en los desafíos                               | tiene comentarios en español (p. ej. `// nadie lo apaga`)                       |
| Lo que se ve al compartir un link                                   | `src/index.html`, `scripts/paginas-compartibles.mjs` y 3 tarjetas JPG con texto |

Dónde está la mayor parte: `integrada-vista/cinematicas/cinematicas-datos.ts`, `guion-del-viaje.ts`,
`prologo-guion.ts`, `prologo-anomalia.ts`, `lore-inicial/`, `guion-del-manual.ts`,
`operadores-del-prologo.ts`, `integrada-vista.component.html`, `signals/level-*/` (tarjetas
`concept`/`action`/`observe` y demos), `signals/signals-routes-tree.ts`, `libs/manipulable-challenge.ts`,
`components-draw/mascota-viva`, `practice/cart`. Los `escena-NN.component.ts` de las cinemáticas
casi no tienen texto: su diálogo está en `cinematicas-datos.ts`.

Hoy no hay nada preparado: ningún `i18n` ni `$localize`, y `<html lang="es">` está fijo.

## Lo que ya ayuda

- **Los tiempos salen solos.** Cada reloj usa la duración de su mp3 según el índice generado
  `voces-grabadas.ts`. Con un índice por idioma (cambiado en la compilación, p. ej. con
  `fileReplacements` en la configuración `en`), el inglés queda sincronizado sin tocar coreografía.
- **Los anchos se calculan con el largo del texto** (fichas del manual en `escena-vivo`,
  `escena-arbol` y `escena-costo`), y hay controles que avisan si una línea no entra
  (`MAX_COLUMNAS_CAJA` en `prologo-guion.ts`, `SHAPE.maxCodeCols` en `manipulable-challenge.ts`).
  Tienen que correr también contra el inglés.
- **`npm run escenas`** puede sacar las capturas de las dos versiones para revisar globos y cortes.

## Lo que cuesta

1. **Calidad de la traducción.** Hay humor y voz de personaje. Claude hace el primer borrador, pero
   los diálogos los revisa Damian antes de grabar voces. 51 líneas de `cinematicas-datos.ts` tienen
   el salto de línea puesto a mano para el globo, y hay que repensarlo en inglés.
2. **Voces.** Unos 351 pedidos de Gemini TTS: entran en el cupo de un día de las 4 claves, pero ese
   cupo se comparte con `japanise-game` (ver `docs/voces.md`). Hay que elegir voz o estilo en inglés
   por personaje en `scripts/voces.json`, adaptar `scripts/voces.mjs` para que lea los textos en
   inglés y escriba su propio índice, y escucharlas. **Gasta crédito real: no se genera sin el OK de
   Damian.** El estilo de grupo que hoy pide decir en inglés las palabras de programación deja de
   hacer falta en la versión en inglés.
3. **Mantener las dos iguales.** Cada texto nuevo o cambiado lleva su versión en inglés y, si tiene
   voz, una voz nueva. El build obliga a que exista la traducción, no a que esté buena.
4. **GitHub Pages.** Solo usa el `404.html` de la raíz: hace falta que los links directos a
   `/en/...` anden igual (p. ej. que el 404 detecte el prefijo `/en/` y redirija a ese index).
   `play.html` y `music.html` necesitan su versión en inglés con tarjetas propias
   (`docs/tarjeta-social/`). `public/` (40 MB de música y efectos) se copiaría dentro de `/en/`: el
   tamaño no es un problema para Pages, pero se sube dos veces.
5. **Tests.** 44 de 151 specs revisan texto. Siguen pasando porque corren en el idioma de origen,
   pero el setup de los tests tiene que cargar `@angular/localize/init`. `scripts/guion.mjs` y
   `gate:prosa` leen las fuentes en español y no deberían romperse, pero hay que confirmarlo.

## Esfuerzo aproximado

| Paso                                                                                                 | Tiempo                               |
| ---------------------------------------------------------------------------------------------------- | ------------------------------------ |
| Base: localize, `angular.json`, deploy, 404, páginas para compartir, selector de idioma, `voces.mjs` | 1–2 días                             |
| Marcar los ~800 textos, en commits chicos por área (scopes de `AGENTS.md`)                           | 2–3 días                             |
| Borrador de traducción de Claude, más la revisión de los diálogos por Damian                         | lo de la revisión es lo que más pesa |
| Voces en inglés y escucharlas                                                                        | 1 día de cupo, más la escucha        |
| Revisión visual de las dos versiones con `npm run escenas`                                           | 1–2 días                             |

En total, una o dos semanas de trabajo, y desde ahí cada cambio de texto se hace dos veces.

## Orden sugerido

1. Base sin traducir nada: `@angular/localize`, configuración `en` con traducciones vacías o en
   español, deploy con las dos carpetas, 404, selector. Probar que `/en/` anda en Pages.
2. Marcar texto por área, de a un commit por área, con la versión en español intacta (los tests y
   el gate tienen que seguir verdes en cada paso).
3. Traducir: primero la interfaz y las páginas, después los guiones para que Damian los revise.
4. Voces en inglés, con el OK de Damian para gastar crédito.
5. Tarjetas para compartir en inglés, capturas con `npm run escenas` de las dos versiones y pasada
   de `DESIGN-CHECKLIST.md`.
