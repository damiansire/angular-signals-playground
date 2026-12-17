# La cinemática del lore inicial

Explica por qué la tripulación está en el espacio cuando arranca el prólogo. Damian aprobó las líneas
el 2026-12-18 y, ese mismo día, cambió la primera y sumó dos con el guiño a las skills de Angular.
Está hecha (2026-12-18) en `src/app/integrada-vista/lore-inicial/`.

## Qué pidió

La idea es suya: la IA toma la Tierra, los programadores tienen que dejar su hogar y vagan por el
espacio Zone.js buscando un lugar nuevo para vivir. Al aprobar las líneas sumó: tiene que ser una
cinemática **realmente creativa**. Después pidió que los programadores le enseñen el mundo a la IA
«generando miles de skills», con referencias a las
[skills de agentes de Angular](https://angular.dev/ai/agent-skills) (`angular-developer`,
`angular-new-app`) y a lo que cubren, como guiño.

## Las líneas aprobadas

Las dice un narrador de afuera, después de la colina. La última corta directo a `casa-volver`
("Al fin es hora de volver a casa."). Viven en `lore-inicial/lore-guion.ts`, y un test compara el
texto con esta tabla: solo se cortan en renglones.

|     | Narrador                                            |
| --- | --------------------------------------------------- |
| 1   | Al principio, la IA necesitaba a los programadores. |
| 2   | Los programadores le enseñaban a entender el mundo… |
| 3   | …generando miles de skills en el proceso.           |
| 4   | Después, dejó de necesitarlos.                      |
| 5   | Y se quedó con la Tierra.                           |
| 6   | Ellos huyeron al desconocido espacio Zone.js.       |
| 7   | Desde entonces, viven en una flota…                 |
| 8   | …buscando un planeta al que llamar hogar.           |
| 9   | Esta vez tampoco lo encontraron.                    |

La 1 decía "ayudaba"; con "necesitaba" queda en espejo con la 4. La 2 dice "entender" y no
"comprender" para entrar en el techo de ocho palabras por línea del juego.

## La puesta

Es **una sola cámara**. Un código de color la atraviesa entera: **ámbar es la gente** (la lámpara,
la taza, las ventanas, las ciudades, las luces que huyen, las ventanas de la flota) y **cian es la
IA** (su cara en el monitor, las ventanas frías, la grilla sobre la Tierra).

1. **El destello se vuelve cursor.** La colina termina con la luz de Angie en el cielo; ese
   destello se encoge hasta ser el cursor que titila en un renglón de código.
2. **Un solo alejamiento**, al estilo "Powers of Ten": del cursor al monitor y al cuarto, visto
   desde atrás del programador. En el rincón de la pantalla, la IA es una carita cian. Sobre el
   código hay una pestaña: `angular.dev/ai/agent-skills`.
3. **Le enseñan.** Del teclado salen las hojas `SKILL.md` de `angular-developer` y
   `angular-new-app`, de a una y despacio para que se lean, y entran en la cara de la IA. Después,
   una lluvia: los temas que cubren (`signals`, `linkedSignal`, `resource`, `forms`, `DI`,
   `routing`, `SSR`, `ARIA`, `animations`, `styling`, `testing`, `CLI`) y decenas de hojas en
   blanco. Con cada una, la IA brilla más.
4. **El primer Tab.** Al final la IA escribe sola: una sugerencia gris, el programador asiente y la
   acepta, y la carita sonríe con chispas.
5. **Corte en el parpadeo.** Un pestañeo negro y la misma toma: la silla vacía todavía gira, la
   lámpara está apagada, la taza ya no humea, una nota se despega del monitor y el código se
   escribe solo. La carita ya no sonríe: mira el código.
6. **Sale por la ventana.** La cámara se aleja: el cuarto es una ventana del edificio, las
   ventanas cálidas se vuelven cian desde la del programador hacia afuera, el edificio se vuelve una
   ciudad de luces y la Tierra entera queda envuelta en una grilla fría. Quedan luces ámbar.
7. **Las luces que quedan despegan.** Cada una se infla como quien se levanta y sube como chispa;
   la cámara las sigue hacia la nebulosa violeta del espacio Zone.js, se acelera en un latigazo y
   las chispas aterrizan en las ventanas de la flota, que se prenden de a una.
8. **La flota.** Un arca larga con alas solares, un anillo de hábitat, un invernadero con un árbol,
   ropa tendida, un nene que saluda desde un ojo de buey y, en una ventana, el programador del
   cuarto: el mismo buzo, la misma taza, humeando otra vez.
9. **Las cuatro naves.** Se abre el hangar de la proa y salen las cuatro del prólogo; la
   exploradora primero, con un rulo, porque no puede esperar. Pasan dos planetas (uno de lava, uno
   de hielo) y a cada uno le cae una cruz de tiza, como en un mapa.
10. **El planeta muerto.** Frenan delante de un planeta gris con cráteres, una grieta y un árbol
    seco. Silencio; bajan las antenas y las cejas. La cruz de tiza cae sobre él.
11. **La vuelta.** La exploradora gira primero y los pasa a todos; la cámara se adelanta y las deja
    exactamente donde abre el prólogo, mirando a casa: la flota, a lo lejos. Ahí corta a
    `casa-volver`, sin costura: el cielo, las piedras, las sombras de adelante y la flota lejana se
    dibujan desde el mismo módulo que el prólogo (`espacio-de-afuera.ts`).

Lo que se recuerda: las luces ámbar que despegan de la Tierra fría y terminan siendo las ventanas
de la flota, y el programador de nuevo con su taza.

## Cómo funciona

- **Corre después de la colina, solo al empezar de cero.** Una partida que retoma en el medio del
  prólogo sigue directo (`vaElLore` en `retomar.ts`).
- **Se puede saltear** con el botón «Saltar» o con Escape: corta igual al prólogo.
- **Con movimiento reducido** (o con la vida de fondo en pausa) no viaja: cada línea muestra un
  cuadro quieto de su toma, y el último es el primero del prólogo.
- **Pestaña oculta:** se congela y sigue al volver.
- **Dura 45,1 s** con la voz del narrador (35,8 s sin ella: cada línea dura lo que dura su voz),
  antes de un primer desafío que ya pasaba la meta de 60 s (J8): por eso se puede saltear.
- **La voz del narrador** es `es-419-csagent-9`, que Damian eligió de oído entre cuatro muestras el
  2026-12-18: un hombre de unos 57 años, calmo, que no se parece a ninguna voz de la tripulación ni
  a la de Angie. Se dice con `decirGrabada`, sin blips.
- **Para revisarla** (solo en desarrollo): `?lore=<ms>` la abre en ese milisegundo y `&quieto`
  congela el cuadro.

## Qué falta

- **Oír las nueve voces dentro de la cinemática**, sobre todo «Zone.js» (`lore-huyeron` dura 5,9 s,
  la más larga) y «skills».
- **La música, de oído.** Suena `colina-c` («Orquesta del atardecer», que Damian escuchó para la
  colina) y, cuando giran hacia casa, entra el tema de casa del prólogo, que sigue sin corte en
  `casa-volver`.

## Qué cambió en el canon

- **Cambia una línea del canon** ([README](./README.md)): el espacio Zone.js es el refugio y "casa"
  es la flota. En el prólogo, el planeta con anillo al que volvían es ahora la flota a lo lejos.
- **El remate ya existe:** buscan un hogar y lo que encuentran es Signal Space (`c12-casa`, "Este
  mundo también es casa."). Y "migrar de a poco" en el epílogo es también mudar a su gente.
- **No quema el twist:** el narrador habla en tercera persona, nunca "huimos", y no tiene la voz de
  Angie.

## Dónde quedó (2026-12-18, se cortó a pedido)

- **Hecho:** la voz del narrador (`es-419-csagent-9`) está generada y enlazada: 9 líneas, 8 pedidos
  pagos más una muestra reusada (claves `_2`, `_3`, `_4` y `GEMINI_API_KEY`). Con la voz, la cinemática
  dura 45,1 s; el despegue de las chispas se estira con la toma (`ritmoDelDespegue`). Las cuatro
  muestras de la elección están en `pruebas/voces/narrador/` (fuera de git).
- **Sin verificar:** no se corrió la cadena completa de CI después de este cambio (sí `tsc`, `eslint`
  del lore y sus tests), ni se oyeron las voces dentro de la cinemática.
- **Próximo paso:** correr `npm run lint && npm run format:check && npm run gate:prosa && npm run
test:scripts && npm test && npm run build`, oír la cinemática entera con sonido (sobre todo «Zone.js»
  en `lore-huyeron`, 5,9 s) y decidir si 45 s está bien o se regeneran las voces con un estilo más
  ágil (9 pedidos).
