# Pendientes: lo que falta cerrar

Todo lo que la historia continua todavía no decidió, cada punto con una propuesta. El canon está en
el [README](./README.md) y el recorrido, en [recorrido](./recorrido.md).

Cuando un punto se cierra, la decisión pasa al canon o al recorrido, y acá queda la línea con la
fecha y adónde fue. Los ids (H1, J1…) sirven para nombrarlos en una sesión ("cerramos H3").

## Historia

- **H13. La IA en el epílogo.** En el lore la IA se queda con la Tierra; en el Angular de hoy es una
  ayuda más. **Propuesta:** en la flota vuelve la carita cian del lore, esta vez preguntando. Cambia
  el sentido del comienzo, por eso se decide aparte del epílogo (2026-12-21).
- **H17. Cómo traen a la sociedad al hogar** (2026-12-21). Está decidido adónde llegan (H14), pero
  no cómo: el epílogo aprobado no menciona a los varados ni la mudanza, y "una nave a la vez" se
  usa para migrar a signals y para trasladar naves al hogar sin que nada lo explique. Para después.
  Está en la [propuesta](./propuesta-la-sociedad.md#pendiente-cómo-traen-a-la-sociedad-al-hogar-h17).
- **H18. Un planeta como base** (idea de Damian, 2026-12-23, aprobada en parte). En sus palabras: «que
  tomen un planeta como base para mejorarlo y viajen a otro para conseguir materiales y creen una moneda
  con economía». La base es el planeta de
  Remache, si no alcanza se viaja fiado, y la Nave A lo dice en el capítulo 1 (`c1-base`). Está en el
  juego al cerrar los capítulos 1, 2 y 3
  ([ADR 0045](../adr/0045-la-base-se-construye-con-los-desafios-y-el-viaje-cuesta.md)). Desde el
  2026-12-24 los viajes a los capítulos 2, 3 y 4 los vuela quien juega
  ([ADR 0046](../adr/0046-el-viaje-al-planeta-siguiente-se-vuela.md) y
  [0047](../adr/0047-en-el-viaje-a-los-planetas-gemelos-se-lleva-una-pesa.md)). Falta, en este orden, según la
  [propuesta](./propuesta-el-planeta-base.md):
  - Grabar la voz de `c1-base`, en español y en inglés: hoy suena con blips. Gasta crédito.
  - Las obras de los capítulos 4 a 11, y las tres preguntas que le quedan a Damian. La que sigue es la
    aduana, porque de ahí se despega al capítulo 5. Qué se maneja en cada viaje está
    [propuesto](./propuesta-volar-entre-planetas.md#los-otros-capítulos), sin su sí todavía.
  - Que quien juega construya el planeta con la mano, en 2D y pagando con monedas. Tiene su sí (2026-12-26) y
    una maqueta; lo que falta para jugarlo está en la
    [propuesta](./propuesta-construir-el-planeta.md#para-llevarlo-al-juego).

## Decidido, falta en el código

Lo decidido que todavía no está hecho:

- **H12** (2026-12-21). La mejora de la flota, y elegir de oído la voz del niño entre sus cuatro
  muestras. Las dos escenas del epílogo ya están en el juego, con voz.
- **J3 y J4.** El desafío final, como lo describe el recorrido en "La salida".
- **J6.** La heladería de la colina.
- **J9** (2026-12-21). Angie guía las diez páginas de los capítulos 1 y 2 desde el 2026-12-21
  ([ADR 0043](../adr/0043-angie-guia-cada-pagina-del-viaje.md)). Faltan las líneas de Angie de los
  capítulos 3 a 11, que se escriben con cada capítulo: hasta entonces esas páginas conservan su
  tarjeta.
- **Capítulos 1 y 2 de la sociedad** (2026-12-21). Las dos cinemáticas y las páginas 1/1 a 2/3
  están en el juego con el texto aprobado y con voz, también las 13 de Remache (`es-419-tutor-3`,
  elegida por Claude a pedido de Damian el 2026-12-21, sin muestras: falta que la escuche).

## Arreglos de docs

Textos que estaban desactualizados y no dependían de la historia nueva. Cerrados el 2026-11-08:

- **A1.** "Quien vuelve no ve el prólogo": el README ya dice que el prólogo sigue siempre a la
  colina y se saltea con "Saltar intro →", y el comentario de `libs/partida.ts` dice para qué
  sirve hoy el prólogo guardado: la bitácora ofrece volver a verlo. ADR 0002 queda como se
  escribió, porque entonces era cierto; el cambio está en las consecuencias de ADR 0003.
- **A2.** "37 desafíos": el checklist dice 40, también donde decía 35. ADR 0002 sigue diciendo 37,
  que eran los de entonces.
- **A3.** [ADR 0001](../adr/0001-computed-vs-linked-signal-vs-resource.md) nombraba
  `level-4-computed`, una carpeta que no existió nunca: ahora dice `level-2-computed-signals`, con
  una fe de erratas al pie.
- **A4.** El ítem de la lamparita en `DESIGN-CHECKLIST.md` ya no cita el llamado viejo.
- **A5.** Los dos comentarios quedaron al día: el del símbolo de la nave en
  `cinematica.component.html` explica que es la flecha del prólogo viejo, y el de los electrones
  de `molecule-engine.ts` dice que la Introducción tiene 6.

## Cerrados

- **J9. Angie guía en cada página** (2026-12-21). Angie dice qué tocar y qué mirar en la barra de
  diálogo sin que haya que tocarla, la mano del manual señala qué tocar, y tocar a Angie repite su
  última línea. Está en la [propuesta](./propuesta-la-sociedad.md#angie-guía-en-cada-página-j9).
- **H16. Una sola moneda** (2026-12-21). La moneda que funda la sociedad es la que se gana en cada
  desafío. Está en el canon, en "La vuelta a casa", y en
  [ADR 0039](../adr/0039-las-monedas-y-el-taller-de-las-naves.md).
- **H15. Remache** (2026-12-21). La nave varada se llama Remache y tiene voz propia. Está en el
  canon, en "Personajes"; lo que dice sigue en la [propuesta](./propuesta-la-sociedad.md).
- **H14. El destino de la sociedad** (2026-12-21). La sociedad que la tripulación funda con los
  varados es el hogar que buscaba la flota, y el epílogo los trae de a poco, una nave a la vez. Está
  en el canon, en "La vuelta a casa"; cómo se funda, en los capítulos 1 y 2, sigue en la
  [propuesta](./propuesta-la-sociedad.md).
- **H12. Cómo se cuenta la vuelta a casa** (2026-12-21). En dos escenas: la colina, todos juntos, y
  la flota, donde no convencen a nadie sino que preguntan qué les pesa y migran una nave a la vez.
  Las 15 líneas las aprobó Damian. Está en el canon, en "La vuelta a casa", y en el recorrido, en
  "Epílogo".
- **La huida del lore** (2026-12-20). «Entonces la humanidad se vio obligada a huir / al espacio
  Zone.js, un espacio lento y difícil de navegar.» Está en el canon y en el juego, con voz.
- **H2. La familia** (2026-11-22). La familia es la tripulación completa, con la exploradora, y al
  final vuelven a casa y migran todo de a poco, como el equipo de Angular con signals. Está en el
  canon y en el epílogo del recorrido; cómo se cuenta la vuelta quedó como H12.
- **H8. El guion de la revelación** (2026-11-22). La versión B: de tú, y con "¿Cuánto tiempo?" y "Lo
  suficiente para dejar de apurarlos.". Está en el recorrido, en "La revelación", y en el juego, con
  voz.
- **J2. Escribir el operador** (2026-11-22). No se suma: el hueco se completa tocando.
- **T7. Cómo suenan Angie y la exploradora** (2026-11-22). La exploradora habla con la voz de Angie,
  rápida e impaciente (`scripts/voces.json`). Está en el canon, en "Pistas sembradas".
- **T10. La foto del README** (2026-11-22). Se regenera con `node docs/preview/capturar.mjs`, con
  el servidor local corriendo. Desde el 2026-12-21 son dos animaciones y tres fotos, en `docs/preview/`.
- **H9 y H10. Tú y femenino** (2026-11-22). El juego entero habla de tú, y en el prólogo el capitán
  le dice "¿Estás loca?" y "tan tranquila". Las 18 líneas que cambiaron tienen voz nueva.
- **T8. Los colores de la fusión** (2026-11-22). Las bolas y los átomos del choque usan
  `COLORES_DE_LUZ`, los de la luz de la colina.
- **T9. Angie viva en todos lados** (2026-11-22). `mascota-viva` reemplaza a
  `angular-mascot-idea.svg` en las cinemáticas, el retrato del diálogo, la pista del desafío y la
  intro de Tusi.
- **H3. El nombre** (2026-11-22). La tripulación le dijo siempre "exploradora", y "Angie" es el
  nombre que tomó en Signal Space. Está en el canon.
- **H4. Por qué es una gema** (2026-11-22). Signal Space transforma con el tiempo, no al entrar. Está
  en el canon y en el epílogo del recorrido.
- **H5. El sol** (2026-11-22). El sol de la colina es la anomalía vista desde Signal Space. Está en
  el canon.
- **H9. El género** (2026-11-22). Desde que oyen su voz, le hablan en femenino. Está en el canon y
  en el juego.
- **H10. El registro** (2026-11-22). Todo el juego habla de tú, sin voseo. Está en el canon, en "Cómo
  hablan", y en el juego.
- **J3. ¿El final exige resolverlo?** (2026-11-22). Sí, y Angie ayuda más con cada intento.
  [ADR 0028](../adr/0028-el-final-se-resuelve-para-escapar.md).
- **J4. El desafío final concreto** (2026-11-22). El motor de salida, con seis huecos. Está en el
  recorrido, en "La salida".
- **J5. Los desafíos que se repiten** (2026-11-22). Se revisan al rehacer cada etapa. Está en el
  recorrido, en "Los 42 desafíos".
- **J6. El carrito** (2026-11-22). Pasa a ser la heladería de la colina, para después del final.
  Está en el recorrido.
- **J7. La bitácora y volver a ver** (2026-11-22). Cuando vuelva, es el cuaderno de leyes por etapa.
  Está en el recorrido, en "El manual de a bordo".
- **J8. La duración de la apertura** (2026-11-22). La primera interacción, antes de los 60 s. Está
  en los principios del recorrido; hoy son unos 61 s.
- **M1. Las aperturas desparejas** (2026-11-22). Toda etapa abre con su objeto de mundo, y hoy las
  doce cinemáticas ya lo muestran a los 3 s. Está en el recorrido, en "El cuerpo".
- **T1, T2, T3, T4, T6 y T13** (2026-11-22). Cómo se construye la historia nueva: el motor de
  animación, el scope, una etapa por vez, la partida, el gate de prosa y el formato de las
  pantallas. Están en el recorrido, en "Cómo se construye".
- **T8. La fusión del prólogo** (2026-11-22). Los colores de las luces de la colina. Está en el
  recorrido, en "La voz y Angie", y en el juego.
- **T9. Tres nombres para Angie** (2026-11-22). "Angie" y `mascota-viva` en todos lados. Está en el
  canon, en "Nombres", y en el juego.
- **H1. El deseo cortado** (2026-11-09). Eran papas fritas: "Y yo quiero unas papas fritas…"
  (`casa-unas`) se dice entero, con su globo de papas como el del helado, y la exploradora igual
  la pisa. El epílogo las sirve junto al helado de chocolate. Está en el canon y en el recorrido.
- **H6. El salto atrás** (2026-11-08). Sin marca: el prólogo arranca directo después de la colina,
  sin cartel de "Un rato antes…". Está en el recorrido, en "La colina".
- **H7. El intercambio con el sol** (2026-11-08). "Esto es demasiado caótico." y "Supongo que sí…
  Desde su perspectiva puede ser caótico." en la colina y en la cabina, sin "Así que caótico…". En
  el prólogo es la línea `voz-supongo`, que reemplaza a `voz-asi-que` y `voz-perspectiva`. Está
  en el recorrido.
- **H11. El orden de la colina** (2026-11-09). Primero la radio y el presentimiento ("Así que…
  Ellos ya están aquí…"), después el sol y la respuesta, y al final la decisión, sonriendo: "Así
  que… La hora ha llegado…" (antes "Entonces…", y el sol hablaba primero). Está en el recorrido.
- **J1. El minijuego de operadores** (2026-11-08). Tres huecos, uno por nave: `map`, `tap` y
  `filter` (2026-11-09; antes `map`, `scan` y `throttleTime`). Está en el recorrido, en "La anomalía y el minijuego de operadores".
- **J2. Completar el hueco** (2026-11-08). Se elige entre tres operadores con la perilla de
  `ManipulableChallenge`, como en los demás desafíos. Teclear quedó como pendiente aparte.
- **T14. Las páginas del manual en una sola pieza** (2026-11-09). Damian pidió que la demo, la
  escena de la nave y el desafío no se lean como tres cosas sueltas. Las seis leyes (las cinco del
  manual y la de Signal Space) son una sola pieza: la nave es el escenario y su pantalla muestra los
  números una sola vez (en la 3, el pipeline; en la 1 y la 6, el árbol), y abajo va su consola con
  los dos pasos, probar y arreglar, sobre el mismo código. En la 1, el desafío de "parsear" pasó a
  un `</article>` fuera de lugar; en la 6, el hueco es la declaración (`let` o `signal`). Sin la
  forma de tres tarjetas ni el input `integrada` en `app-pagina-del-manual`, sin
  `introduction-systems.ts` (sus seis sistemas de perilla), sin `app-tree` ni
  `posicionesEnElDocumento`, y el barrido cuenta 34.
