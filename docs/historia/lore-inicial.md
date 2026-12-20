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

|     | Narrador                                                   |
| --- | ---------------------------------------------------------- |
| 1   | Al principio, la IA necesitaba a los programadores.        |
| 2   | Los programadores le enseñaban a entender el mundo…        |
| 3   | …generando miles de skills en el proceso.                  |
| 4   | Después, dejó de necesitarlos.                             |
| 5   | Primero fue una ventana. Luego, la ciudad.                 |
| 6   | Y poco a poco se quedó con la Tierra entera.               |
| 7   | Entonces la humanidad se vio obligada a huir               |
| 8   | al espacio Zone.js, un espacio lento y difícil de navegar. |
| 9   | Desde entonces, viven en una flota…                        |
| 10  | …buscando un planeta al que llamar hogar.                  |
| 11  | Esta vez tampoco lo encontraron.                           |

La 7 y la 8 son una sola frase de Damian, aprobada el 2026-12-20 (antes: «Ellos huyeron al desconocido
espacio Zone.js.»): va en dos líneas para que entre en pantalla, y la 8 también pasa el techo de
palabras. Desde entonces huye la humanidad, no sólo los programadores.

La 6 la escribió Damian el 2026-12-18 (antes: «Y se quedó con la Tierra.»). Tiene 10 palabras, dos
más que el techo del juego, y él eligió dejarla así antes que partirla: el test la permite por
nombre. La 5 la eligió Damian el mismo día entre dos propuestas, para que el salto del cuarto a la Tierra
tuviera un paso en el medio: ventana, ciudad, Tierra. La 1 decía "ayudaba"; con "necesitaba" queda
en espejo con la 4. La 2 dice "entender" y no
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
4. **El primer Tab, de quien juega** (desde el 2026-12-18). Cuando la lluvia de hojas ya entró, la
   cámara se acerca a la carita hasta que la cara mide un quinto del alto. La IA escribe sola: una
   sugerencia gris, y encima un cartel con la tecla que se hunde sola: «Presiona Tab para completar
   el código» (en pantalla táctil, «Toca la pantalla para completar el código»; 2026-12-20: la tecla
   sola no decía que era para quien juega), y la carita mira de la sugerencia a quien juega. La película espera: Tab, un clic o un toque la
   aceptan, y si nadie hace nada, a los 4 s la acepta el programador (nunca traba). La carita
   sonríe con chispas.
5. **Corte en el parpadeo.** Un pestañeo negro y la misma toma, todavía de cerca: la carita ya no
   sonríe, mira el código, que se escribe solo. La cámara se abre y se ve el resto: la silla vacía
   todavía gira, la lámpara está apagada, la taza ya no humea y una nota se despega del monitor.
6. **Primero fue una ventana.** La cámara sale por la ventana y se frena frente a ella: es la única
   en pantalla, y su luz fría se derrama en la pared (Damian, 2026-12-20).
7. **Luego, la ciudad.** Con «Luego» la cámara se aleja, y al terminar «ciudad» están los edificios:
   el del programador en el medio, otros cerca y lejos, la calle (`lore-ciudad.ts`). En las ventanas
   cálidas hay gente en su escritorio, un gato, una planta. Desde la del programador hacia afuera,
   cada una se enfría con un chasquido (cada vez más seguidos): quien estaba se levanta y se va, y en
   su pantalla se prende la carita cian de la IA. Después, el resto de la ciudad. **Y poco a poco se
   quedó con la Tierra entera:** recién ahí se aleja al planeta, que queda envuelto en una grilla
   fría. Quedan luces ámbar.
8. **Las luces que quedan despegan.** Cada una se infla como quien se levanta y sube como chispa;
   se van todas mientras el narrador dice que tuvieron que huir. La cámara sube con ellas y, con «al
   espacio Zone.js», ya está adentro (`lore-huida.ts`, `lore-zone.ts`): violeta, con corrientes que
   se enroscan y piedras por todos lados. Las luces pierden la velocidad y avanzan despacio, a la
   deriva. Después se acelera en un latigazo y las chispas aterrizan en las ventanas de la flota,
   que se prenden de a una.
9. **La flota.** Un arca larga con alas solares, un anillo de hábitat, un invernadero con un árbol,
   ropa tendida, un nene que saluda desde un ojo de buey y, en una ventana, el programador del
   cuarto: el mismo buzo, la misma taza, humeando otra vez.
10. **Las cuatro naves.** Se abre el hangar de la proa y salen las cuatro del prólogo; la
    exploradora primero, con un rulo, porque no puede esperar. Pasan dos planetas (uno de lava, uno
    de hielo): en cada uno se dibuja la casa que podría haber sido, y se tacha (`lore-marca.ts`).
11. **El planeta muerto.** Frenan delante de un planeta gris con cráteres, una grieta y un árbol
    seco. Silencio: sobre él se dibuja una casa, con luz adentro. Dos brochazos rojos la tachan y la
    parten, y recién ahí bajan las antenas y las cejas (2026-12-20: la cruz sola decía «no», no qué
    era lo que no habían encontrado).
12. **La vuelta.** La exploradora gira primero y los pasa a todos; la cámara se adelanta y las deja
    exactamente donde abre el prólogo, mirando a casa: la flota, a lo lejos. Ahí corta a
    `casa-volver`, sin costura: el cielo, las piedras, las sombras de adelante y la flota lejana se
    dibujan desde el mismo módulo que el prólogo (`espacio-de-afuera.ts`). Vuelven todavía tristes
    (desde el 2026-12-18): el prólogo abre con las antenas y las cejas bajas, y las levanta la línea
    del capitán, «Al fin es hora de volver a casa.», él primero.

Lo que se recuerda: las luces ámbar que despegan de la Tierra fría y terminan siendo las ventanas
de la flota, y el programador de nuevo con su taza.

## Cómo funciona

- **Corre después de la colina, solo al empezar de cero.** Una partida que retoma en el medio del
  prólogo sigue directo (`vaElLore` en `retomar.ts`).
- **Se puede saltear** con el botón «Saltar» o con Escape: corta igual al prólogo.
- **El puntero es una chispa ámbar** (el color de la gente en esta película), de la luz que se
  volvió cursor en la colina. Con la sugerencia esperando a quien juega, suma dos anillos: es el clic
  lo que se pide (`lore--espera`). «Saltar» conserva su mano.
- **Con movimiento reducido** (o con la vida de fondo en pausa) no viaja: cada línea muestra un
  cuadro quieto de su toma, y el último es el primero del prólogo.
- **Pestaña oculta:** se congela y sigue al volver.
- **Dura 46,7 s** (42,2 hasta el 2026-12-20, cuando la huida pasó a dos líneas) con la voz del narrador a 1,15×, la velocidad que Damian eligió de oído el
  2026-12-18 (47,2 s a 1×, con «Primero fue una ventana. Luego, la ciudad.»), más la espera del Tab (hasta 4 s; si quien juega lo
  aprieta en el acto, 1,1 s menos), antes de un primer desafío que ya pasaba la meta de 60 s (J8):
  por eso se puede saltear. Eran 45,1 hasta el 2026-12-18, cuando el narrador pasó a respirar
  menos entre líneas que un diálogo (`PRESUPUESTO_DEL_NARRADOR`), la cola bajó de 2,6 a 1,5 s y el
  cursor solo, de 0,9 a 0,4 s. El silencio antes del planeta muerto se quedó: crea misterio.
- **Después del lore**, si se vio entero, la anomalía late dos veces de fondo mientras piden sus
  deseos en el acto «casa» (a los 7,9 y 11,5 s del prólogo), con un tirón lejano, y la exploradora
  la ve justo antes de decir «apúrense» (`presagiosDe`).
- **La música se agacha** 11 dB bajo cada voz grabada ([sonido](../sonido.md)).
- **La voz del narrador** es `es-419-csagent-9`, que Damian eligió de oído entre cuatro muestras el
  2026-12-18: un hombre de unos 57 años, calmo, que no se parece a ninguna voz de la tripulación ni
  a la de Angie. Se dice con `decirGrabada`, sin blips. Suena a 1,15× (`"tempo"` del grupo `lore`
  en `scripts/voces.json`): la app toca una copia `.t115.mp3` de cada toma, sin regenerar nada.
- **Para revisarla** (solo en desarrollo): `?lore=<ms>` la abre en ese milisegundo y `&quieto`
  congela el cuadro.

## Qué falta

- **Oír las once voces a 1,15× dentro de la cinemática**, sobre todo «Zone.js» (`lore-zone`,
  5,5 s, la más larga, nueva del 2026-12-20 igual que `lore-huyeron`) y «skills».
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

## Dónde quedó (2026-12-18)

- **Hecho:** las diez líneas del narrador (`es-419-csagent-9`) suenan a 1,15×, la velocidad que
  eligió Damian, con copias aceleradas de las tomas: no se regeneró ni se gastó nada. El lore pasó de
  47,2 a 41,6 s (más la espera del Tab).
- **Falta, de Damian:** oír la cinemática entera con sonido.
