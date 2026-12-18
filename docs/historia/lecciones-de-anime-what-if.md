# Lecciones de anime-what-if para el arranque del juego

2026-12-18. Qué aprendió «El Borrador» (`anime-what-if`, `anime-what-if-publicacion`) sobre contar,
retener y dibujar, y qué de eso le sirve al arranque de este juego: el aviso de auriculares, la
colina, la intro del lore y el prólogo hasta la primera hoja. Es análisis: nada de esto está
decidido ni cambia código o texto. Lo que toque historia lo aprueba Damian con el texto delante
(D-91).

**De dónde sale.** En El Borrador: `retencion-largos.md`, `retencion-evaluacion.md`, `ganchos.md`,
`gustos-del-publico.md` y `propuesta-retencion-y-shorts.md` de Publicación; `decisiones.md`,
`errores.md`, `errores/`, `especiales/` (con `COMO-LE-GUSTAN.md`) y `dibujo/CATALOGO.md` de
producción; `el-borrador/canal-v2.md`; y los criterios de las skills `revisar-guion`,
`capitulo-anime` y `movimiento-con-peso`. En este repo: `node scripts/guion.mjs --desde colina
--hasta prologo`, el reloj de `prologo-guion.ts` con las duraciones de `voces-grabadas.ts`, el
código de cada tramo y capturas reales de la intro (`?lore=<ms>&quieto`) y de la colina.

**Cuánto pesa cada dato.** Las cifras son de YouTube y TikTok, con grupos chicos y un solo
clasificador: son pistas fuertes, no pruebas. El juego no mide nada (no tiene telemetría), así que
ninguna cifra de acá se puede comprobar en él todavía.

## 1. Lo que se traslada

| #   | Principio                                                                                                              | Fuente                                                                                                 | Dato                                                                                                                                                                                                                                                                                         |
| --- | ---------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| L1  | **Se gana o se pierde al principio.** Pasado el primer minuto, quien se quedó casi no se va.                           | `retencion-largos.md`, «Conclusiones» y «Segunda mirada»                                               | A los 60 s queda el 54 a 59 % en todos los largos, y desde ahí la curva pierde de −2 a +1 puntos cada 20 s, también en los de 7 a 8 min.                                                                                                                                                     |
| L2  | **Del segundo 10 al 30, al protagonista le pasa algo o él empuja algo.** Que otros hablen mientras él mira no alcanza. | `retencion-evaluacion.md`, clasificación a ciegas; regla fija en `revisar-guion` (P-33)                | Con Naruto en juego se pierden 11 puntos entre el 10 y el 30; ausente o pasivo, 16,5 (correlación −0,56 en 17 capítulos). La tensión entre otros personajes casi no se mueve (−0,14).                                                                                                        |
| L3  | **Hacer rinde más que mirar.**                                                                                         | `gustos-del-publico.md`, §1                                                                            | Naruto haciendo algo contra Naruto mirando o ausente: 1,1× contra 0,9× en YouTube y 1,3× contra 0,6× en TikTok.                                                                                                                                                                              |
| L4  | **Nada de lore en bloque, y las explicaciones van con alguien en juego.**                                              | `revisar-guion/referencias/obra-y-publico.md` («Lo que no se hace»); `propuesta-retencion-y-shorts.md` | Explicar el lore en bloques está en la lista de lo que hunde a los what-if de la competencia. Dentro de los capítulos, las explicaciones con Naruto quieto bajan de 3 a 6 puntos en 12 s (Ebisu, la oficina del Tercero, la cena de Inari). Los secundarios al frente rinden 0,6× en vistas. |
| L5  | **Un lazo abierto: anunciar un giro temprano y cobrarlo.**                                                             | `COMO-LE-GUSTAN.md`, regla 1; `nueva-voz-de-naruto/propuesta.md`; `nueva-voz-de-sasuke`                | «La nueva voz de Naruto» anuncia a los ~5 s «un resultado que nadie esperaba» y lo cobra a los ~46 s: el 80 % se quedó, el mejor de los especiales hablados. El de Sasuke, sin giro anunciado, le pareció a Damian sin «la emoción» del otro; rehecho con el giro, 71,6 %.                   |
| L6  | **Caras grandes al arranque y en el momento clave.**                                                                   | D-90; `capitulo-anime`, «Actuación y montaje»; `obra-y-publico.md`, §5                                 | En emoción o diálogo, la cabeza de quien siente mide al menos un quinto del alto; el momento clave va en plano medio o más cerca, nunca en un general. Los personajes chicos en un decorado vacío y los planos quietos largos eran lo que más gente perdía.                                  |
| L7  | **Lo importante se dice: no queda solo en la cara.**                                                                   | `obra-y-publico.md`, §4                                                                                | Con dibujo simple no se lee una mirada. Damian pidió de vuelta, una y otra vez, las líneas que habían pasado a gesto.                                                                                                                                                                        |
| L8  | **Cada acción con su causa antes y su reacción después**, en quien la recibe y en quien la ve.                         | D-186; `errores/guion/capitulo-20.md`; ER-715                                                          | En el cap. 20, 9 de las 11 notas de guion eran reacciones o causas que faltaban. Desde entonces es un pase de tabla aparte, antes de grabar voces.                                                                                                                                           |
| L9  | **Sin silencios muertos, pero tampoco apurado.**                                                                       | `COMO-LE-GUSTAN.md`, reglas 19 y 20; «Qué salió mal»                                                   | Muro, corte 1: 20 s sin voz ni personajes, «esto es horrible, no hay voz». Y del otro lado: «sucede todo demasiado rápido, hay que darle más misterio». La pausa va solo si crea misterio.                                                                                                   |
| L10 | **Una voz lenta se acelera, no se regenera.**                                                                          | `especiales/20261128-leimos-sus-comentarios-mas-raros/propuesta.md`, tercer corte                      | Damian, sobre el autor que narraba: «se siente demasiado lento». Se pasó la misma toma a 1,35× sin cambiarle el tono y se sacaron las pausas internas de más de 0,25 s. No costó crédito.                                                                                                    |
| L11 | **La voz siempre arriba de la música**, y la música se agacha cuando alguien habla.                                    | D-205; D-236                                                                                           | La voz va al menos 15 dB sobre la música: el especial donde Damian «no se escucha mi voz» estaba a 13 dB, y los aprobados, de 17,4 a 20,8. En las charlas, la música se agacha lento (release de 900 ms) para no bombear en las pausas. Con eso quedaron 0 líneas tapadas.                   |
| L12 | **El misterio antes del dato, y cada aparición fuerte con su golpe de sonido.**                                        | `COMO-LE-GUSTAN.md`, reglas 2 y 21                                                                     | Kurama detrás de la reja con los ojos cerrados hasta que se dice su número; el redoble arranca apenas termina la frase.                                                                                                                                                                      |
| L13 | **Nadie queda congelado**, y la cara cambia en el instante de la frase, no antes.                                      | `COMO-LE-GUSTAN.md`, regla 8; bitácoras de «¿Y el video nuevo?» y «Kurama A, B o C»                    | «s-cn1, s-fi1 y s-fi3 son bastante quietos»; «les falta movimiento a los kuramas». Una expresión que aparece y se va sin motivo «se ve raro».                                                                                                                                                |
| L14 | **El cuerpo pesa: cada fase con un apoyo, la cadera antes que la cabeza, y curvas que no terminan a toda velocidad.**  | skill `movimiento-con-peso`; ER-864, ER-925, ER-930                                                    | Pararse «parece que levita» hasta que se hizo en 7 fases con apoyos fijos («lo hiciste bien»). Un arco hecho en un cuadro y un desplome con `sine.in` se leían como saltos.                                                                                                                  |
| L15 | **Damian juzga la historia en movimiento, antes del dibujo fino.**                                                     | D-242; `errores/proceso/capitulo-01.md`                                                                | El cap. 1 creció de 4:19 a 13:27 en cuatro rondas, cada una dibujada en fino antes de que la viera: «necesito el episodio en movimiento, aunque sea más simple».                                                                                                                             |
| L16 | **La comedia rinde, y abrir con pérdida retiene menos.**                                                               | `gustos-del-publico.md`, §1 y punto 28                                                                 | Comedia: 1,6× de vistas, más vistas enteras y más seguidores. Abrir con dolor o muerte: 0,8× de «se quedó».                                                                                                                                                                                  |
| L17 | **El estado de una cara dura lo que dura su causa**, y una emoción arranca desde la contraria.                         | `capitulo-anime`; `errores/composicion/capitulo-22.md` (d-30); D-244                                   | La cara de Naruto «no empezaba triste»; Damian tuvo que pedir «tiene que estar peor» en cuatro rondas, porque el daño se borraba entre planos.                                                                                                                                               |

## 2. Lo que no se traslada, y por qué

- **Las curvas por segundo.** Al video se llega desde un feed que se desliza con un dedo, y los
  primeros 10 s caían igual en todos los capítulos, hicieran lo que hicieran (`retencion-evaluacion.md`).
  Al juego se llega por elección, desde un link. Lo que sí se traslada es la forma: lo que se pierde
  se pierde temprano, y pesa lo que pasa en el tramo que sigue al gancho.
- **Lo que es de la plataforma:** el piso de 8:15 para los anuncios, la pantalla final, los cortes
  para Shorts, los hashtags y la normalización a −14 LUFS de YouTube. Del sonido queda la relación
  entre voz y música (L11), no el nivel absoluto.
- **«Ningún plano de más de 3 s»** (regla 24 de los especiales). La intro es una sola cámara que
  nunca para, que es la otra salida que acepta `capitulo-anime` («un solo plano con la cámara que se
  mueve»). En la colina el ritmo lo pone quien juega, con sus toques.
- **El canon y las sospechas.** La fidelidad a _Naruto_ y el «lo descubren» no tienen equivalente
  acá.
- **El botón de saltar.** Quien se aburre de un video se va; acá aprieta «Saltar», y el costo del
  lore baja. Pero no desaparece: se saltea antes de saber si le iba a gustar, y lo que cuenta el lore
  se pierde para el resto del juego.
- **Quién es el protagonista.** En El Borrador es Naruto. Acá hay dos: quien juega, que toca y elige,
  y la tripulación, que vive el peligro. L2 y L3 se leen con los dos: «le pasa algo» vale para la
  tripulación, y «hace algo» vale para quien juega. Angie no cuenta en la intro: el narrador no la
  nombra, a propósito, para no quemar la revelación.

## 3. El arranque, toque por toque

### El reloj

Con las voces grabadas (`armarReloj`: cada línea dura su voz, o su lectura a 16 caracteres por
segundo si es más larga, más 0,53 s de fundido y 0,22 s de respiro).

| Tramo                         | Dura   | Acumulado | Qué hace quien juega                               | ¿Alguien en juego?                            |
| ----------------------------- | ------ | --------- | -------------------------------------------------- | --------------------------------------------- |
| Aviso de auriculares          | 6 s    | 6 s       | Toma los auriculares de Angie (o sigue sin sonido) | Angie le presta algo suyo                     |
| Caída de Angie hecha luz      | 6,9 s  | 13 s      | Mira                                               | Angie cae                                     |
| Colina                        | ~20 s  | 33 s      | Toca para entrar y para pasar cada globo           | Angie recibe la radio y decide irse           |
| Intro del lore                | 45,1 s | 78 s      | Mira, o aprieta «Saltar»                           | Nadie: la tripulación aparece a los 34 s      |
| Prólogo hasta la primera hoja | 38,4 s | 116 s     | Mira (tocar hace reaccionar a las naves)           | Desde el temblor, a los ~18 s, la tripulación |

- **La primera hoja llega a los 116 s con el lore y a los 71 s sin él.** La meta es 60 s (J8).
- **Antes de la intro hay seis toques en 33 s.** Después, 83 s seguidos sin que el juego pida nada
  (45 de intro y 38 de prólogo).
- **Después de la colina, durante ~65 s, a nadie le pasa nada.** Son los 45 s de la intro más los 20
  del acto «casa». Es justo el tramo que L2 marca como el que más pesa.

### El aviso de auriculares

- ✓ **Arranca con una cara grande que habla** (L6). En la captura, Angie ocupa un cuarto del alto y
  ofrece los auriculares con un globo.
- ✓ **El primer toque es una acción del mundo**, no un botón de menú (L3): tomar algo que ella
  presta. Es el mejor arranque que tiene el juego.
- ✓ **Tiene una salida tranquila**, «Continuar sin sonido».

### La colina

- ✓ **Lazo abierto** (L5). «Así que… Ellos ya están aquí…» plantea quiénes son, y el prólogo lo
  cobra cuando la tripulación dice las mismas palabras desde la cabina.
- ✓ **Causa y reacción** (L8). La radio sale del sol y la despierta (`LA_RADIO_LA_DESPIERTA_MS`); el
  sol habla y ella contesta; lo que dice sube hecho luz.
- ✓ **Caras.** Angie mide un cuarto del alto, por encima del quinto de L6. Desde el ADR 0038, la cara
  sale de la expresión de cada momento: `nostalgia` en el presentimiento, `no_intervenir` al oír al
  capitán, `silencio` al irse.
- ✓ **Micro-vida mientras espera** (L13): mira alrededor, balancea los pies, sigue al puntero.
- ✗ **Un solo encuadre durante ~20 s.** En una charla de video sería un plano quieto. Acá los toques
  lo hacen tolerable, pero el momento clave («La hora ha llegado…» y la disolución) se ve desde el
  mismo general que todo lo demás (L6: el momento clave, de cerca).
- **A vigilar.** «Entrar» es una segunda pantalla de título después del aviso. No hay dato que diga
  que estorbe: lo dejo anotado y sin propuesta.

### La intro del lore, toma por toma

Tiempos del reloj real (`momentosDelLore` con las voces). Lo que se ve sale de capturas tomadas en
esos milisegundos.

| Desde  | Toma                                                                                                                   | Voz                                                   | Contra los principios                                                                                                                                                    |
| ------ | ---------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| 0      | El cursor solo, sobre código, con «Saltar» arriba                                                                      | —                                                     | 1,7 s sin voz al empezar. Es poco, pero es el «paisaje en silencio» que `obra-y-publico.md` saca de los primeros 5 s (L9).                                               |
| 1,7 s  | El cuarto, desde atrás del programador; la IA es una carita cian en un rincón del monitor                              | «Al principio, la IA necesitaba a los programadores.» | ✗ **Ninguna cara se lee.** El programador está de espaldas y la cara de la IA mide un 1/20 del alto, cuatro veces menos que el quinto de L6.                             |
| 7,2 s  | Las hojas `SKILL.md` salen del teclado y entran en la IA                                                               | «Los programadores le enseñaban a entender el mundo…» | ✓ Se lee «angular-new-app» en la hoja: el guiño se ve. ✓ Causa y efecto: cada hoja hace brillar a la IA (L8).                                                            |
| 11,7 s | La lluvia de temas y hojas; a los 13,2 s la IA sugiere y a los 14,2 s el programador acepta con Tab y la carita sonríe | «…generando miles de skills en el proceso.»           | ✗ **La sonrisa es el momento clave del cuarto, y mide lo mismo que la carita:** no se ve en la captura sin acercarse. ✗ Quien juega mira cómo otro aprieta Tab (L3).     |
| 15,9 s | El corte en el parpadeo: la misma toma, la silla vacía que gira, la lámpara apagada, la taza fría                      | «Después, dejó de necesitarlos.»                      | ✓ La idea más fuerte de la intro, y la línea dice lo que pasa (L7). ✗ El cuarto queda muy oscuro, y la carita que «ya no sonríe» es un cambio que no se ve a ese tamaño. |
| 19,5 s | La cámara sale por la ventana: las ventanas cálidas se vuelven cian, la ciudad, la Tierra con su grilla                | «Y se quedó con la Tierra.»                           | ✓ Se lee de lejos: ámbar contra cian. La voz dura 2,2 s y la línea 3,6 (un piso, `dur`): 1,4 s de viaje sin voz, que es la toma más larga.                               |
| 23,3 s | Las luces ámbar que quedan despegan de la Tierra                                                                       | «Ellos huyeron al desconocido espacio Zone.js.»       | ✓ Es la imagen que se recuerda, y es reacción (L8): la gente se va. ✗ Es la línea más lenta: 6 palabras en 5,9 s (1,0 por segundo).                                      |
| 30,0 s | El latigazo a la flota: el arca, el invernadero y, en una ventana, el programador con su taza humeando                 | «Desde entonces, viven en una flota…»                 | ✓ La taza es el cobro de lo que se plantó en el cuarto (L5). ✗ El programador vuelve a estar de espaldas: la única persona de la intro nunca muestra la cara.            |
| 34,0 s | Se abre el hangar y salen las cuatro naves; dos planetas reciben una cruz de tiza                                      | «…buscando un planeta al que llamar hogar.»           | ✓ Se las ve llegar, nadie aparece de golpe. ✗ **La tripulación entra a los 34 s:** el 75 % de la intro pasa sin ellos (L2, L4).                                          |
| 38,3 s | El planeta muerto; silencio; bajan las antenas y las cejas; la cruz                                                    | «Esta vez tampoco lo encontraron.»                    | ✓ El silencio antes del golpe crea misterio (L9, L12). ✓ Reacción visible en las cuatro (L8).                                                                            |
| 42,1 s | La exploradora gira primero, todas vuelven hacia casa, y corta a `casa-volver`                                         | —                                                     | 2,6 s de cola sin voz. ✓ El corte sin costura al prólogo.                                                                                                                |

**La voz.** Son 32,7 s de voz en 45,1 s (72 %). El promedio es de 1,71 palabras por segundo, normal
contra las 1,6 por segundo de las tomas de El Borrador. Pero hay tres líneas lentas:
`lore-huyeron` (1,0), `lore-necesitaba` y `lore-dejo` (1,4). Los 12,4 s sin voz se reparten así:
1,7 al empezar, 0,75 entre cada línea (fundido y respiro), 0,7 antes del planeta muerto y 2,6 de
cola.

**Los subtítulos** entran de a palabra con la voz (lo que piden ER-857 y ER-758): ✓.

**La música.** Suena `colina-c` bajo el narrador, pero el juego no agacha la música cuando alguien
habla: busqué cómo lo hace y no hay ducking en el código. `docs/sonido.md` tiene sin hacer «el volumen
de cada momento contra las voces». No hay medida de cuántos dB quedan entre la voz y la música (L11).

### El prólogo hasta la primera hoja

- ✓ **El acto «casa» tiene comedia y plantea el epílogo**: el helado y las papas fritas que nadie
  deja terminar (L16), y vuelven al final.
- ✗ **Pero, después de la intro, es una segunda charla tranquila seguida.** El lore ya mostró la
  flota, la familia y el nene que saluda, y «Extraño a mi familia» llega a los ~80 s de haber
  empezado, con 65 s seguidos en que a nadie le pasa nada (L2: las charlas tranquilas, después del
  minuto). El temblor llega a los ~18 s del prólogo.
- ✓ **Desde la anomalía, a la tripulación le pasa algo** y empuja algo. «¡Activen todos los
  operadores de RxJS, rápido!» con su ráfaga que no alcanza es causa, intento y fracaso (L2, L8).
- **Continuidad entre la intro y el prólogo** (L17). La intro deja a las naves con las antenas y las
  cejas bajas, y el prólogo abre con «Al fin es hora de volver a casa.». No comprobé que arranquen
  con esa cara y la cambien en la línea; si arrancan neutras, la decepción se borra en el corte.

## 4. Propuestas, de la que más rinde a la que menos

Ninguna cambia una línea de texto. Las que cambian lo que pasa en pantalla o quién lo hace (la 2, la
4 y la 7) se le muestran a Damian antes de hacerlas. Damian dijo que sí a todas el 2026-12-18
(«apliquemos todas las sugerencias y cualquier sugerencia extra que tengas»): lo hecho está en
[«Qué quedó hecho»](#qué-quedó-hecho-2026-12-18).

| #   | Qué                                                                                                                                                                                                                                                                                                                                                                   | Por qué                                                                                                                                                         | Archivos                                                                                                                                              | Costo                                                                   |
| --- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------- |
| 1   | **Acelerar las nueve voces del narrador en vez de regenerarlas:** la misma toma a 1,15–1,25× sin cambiar el tono (`atempo` de ffmpeg) y sin las pausas internas de más de 0,25 s. Damian elige la velocidad de oído entre dos o tres. A 1,2×, la intro pasa de 45,1 a ~40,2 s, y `lore-huyeron` deja de ser la más lenta. Lo decide la sesión de la voz del narrador. | L10: es lo que se hizo cuando Damian dijo «se siente demasiado lento», y no costó crédito. L9.                                                                  | `scripts/voces.mjs` (una opción de tempo, para que `voces-grabadas.ts` se siga generando y no se edite a mano), `public/voces/lore/`, `docs/voces.md` | 1 a 2 h, sin crédito                                                    |
| 2   | **El primer Tab lo aprieta quien juega.** En `sugiere` (13,2 s), la sugerencia gris espera Tab, un clic o un toque hasta ~4 s, y después se acepta sola. Así nunca traba (ADR 0002). La carita sonríe por lo que hizo quien juega, y el «dejó de necesitarlos» le pega a él.                                                                                          | L2 y L3: corta los 45 s de mirar con una acción a los 13 s. L5: quien juega queda cómplice, y eso se cobra en el tema del juego («dejar atrás lo que conocen»). | `lore-inicial/lore-inicial.ts` (la espera y el input), `lore-guion.ts` (que los momentos siguientes se corran), `lore-escena.ts`, tests de los dos    | Medio día. Si suma una pista en pantalla («Tab»), pasa por `gate:prosa` |
| 3   | **Que las caras del cuarto se lean.** Que la cámara entre hasta la carita en `acepta` (la sonrisa) y en `vacia` (ya no sonríe), con la cabeza a un quinto del alto o más, y que vuelva a abrirse antes de `escapa`. Otra salida: dibujar la carita más grande. El programador puede quedar de espaldas: él no es el que siente.                                       | L6 y L13: los dos momentos que cambian la historia del cuarto hoy no se ven sin acercarse. La línea ya los dice (L7), así que no hace falta texto nuevo.        | `lore-inicial/lore-escena.ts` (la cámara), `lore-dibujo.ts` (la carita); cierra con `DESIGN-CHECKLIST.md`                                             | Medio día, más la pasada de diseño                                      |
| 4   | **Adelantar la primera señal de la anomalía cuando se vio la intro.** Que el temblor o una luz lejana entre durante los deseos (~8 s del prólogo, hoy ~18 s), sin mover ni cambiar líneas.                                                                                                                                                                            | L2: después de la intro, 65 s sin que a nadie le pase nada. Así baja a ~55 s y la comedia de las papas queda con un peligro de fondo.                           | `prologo-guion.ts` (`anclajesDe`: el `temblor`), `prologo-anomalia.ts`; `retomar.ts` dice si corrió la intro                                          | 2 a 3 h                                                                 |
| 5   | **Voz sobre música:** medir el margen en la intro, la colina y el prólogo, y agachar la música cuando suena una voz con el perfil de charla de D-236 (15 dB o más bajo la voz, release de ~900 ms).                                                                                                                                                                   | L11: es lo que dejó 0 líneas tapadas en El Borrador. Hoy acá no hay medida, y está pendiente en `docs/sonido.md`.                                               | `src/app/libs/sonido.ts` y donde suena la voz (`decirGrabada`); anotar el pedido en `docs/sonido.md`                                                  | 2 a 4 h; después, Damian de oído                                        |
| 6   | **Recortar el aire del reloj de la intro:** cola de 2,6 a ~1,5 s, cursor solo de 0,9 a ~0,4 s, y en el narrador, que es una voz seguida, un fundido más corto entre líneas. Junto con la 1, la intro queda en unos 36 a 38 s.                                                                                                                                         | L9: 12,4 s sin voz, casi todo fuera de los momentos que piden silencio. Se conserva el de antes del planeta muerto, que sí crea misterio.                       | `lore-inicial/lore-guion.ts` (`COLA_DEL_LORE_MS`, `hueco`) y quizás `armarReloj` con un fundido propio; tests del reloj                               | 1 h                                                                     |
| 7   | **El momento clave de la colina, más cerca:** un acercamiento lento a Angie desde «Así que… La hora ha llegado…» hasta la disolución.                                                                                                                                                                                                                                 | L6: el momento clave, de cerca. Hoy todo pasa en el mismo general.                                                                                              | `inicio-angie.ts`, `inicio-angie.css`; cierra con `DESIGN-CHECKLIST.md`                                                                               | Medio día                                                               |
| 8   | **Continuidad entre la intro y el prólogo:** que las naves abran `casa-volver` con las antenas y las cejas bajas de la intro, y las suban con la línea.                                                                                                                                                                                                               | L17: la decepción no se borra en el corte, y la línea del capitán la da vuelta.                                                                                 | `prologo-escena.ts`, `prologo-anomalia.ts`                                                                                                            | 1 a 2 h, después de comprobar cómo abren hoy                            |
| 9   | **Verlo en movimiento con alguien que no conoce el juego**, antes de seguir puliendo: dónde aprieta «Saltar», dónde deja de mirar. Tres personas alcanzan para una pista.                                                                                                                                                                                             | L15. El juego no mide nada, y esto es lo más barato que reemplaza a una curva.                                                                                  | —                                                                                                                                                     | El tiempo de Damian                                                     |

### Qué quedó hecho (2026-12-18)

| #   | Estado             | Qué quedó                                                                                                                                                                                                                                                                                                      |
| --- | ------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | Hecho              | `scripts/voces.mjs` acelera un grupo sin regenerarlo (`tempo` y `pausaMaxima` en `voces.json`; [voces](../voces.md)). Las muestras del narrador a 1, 1,15, 1,2 y 1,25× están en `pruebas/voces/lore-tempo-*.mp3`. Damian eligió 1,15× (2026-12-18): con la línea de la ventana, el lore baja de 47,2 a 41,6 s. |
| 2   | Hecho              | La sugerencia espera Tab, un clic o un toque, con la tecla «Tab» del editor al lado (un anillo de toque en pantalla táctil), y a los 4 s la acepta el programador. La carita mira de la sugerencia a quien juega mientras espera.                                                                              |
| 3   | Hecho              | La cámara entra hasta la carita para la sugerencia, la sonrisa y el corte (la cara, el 21 % del alto) y se abre a la silla vacía antes de salir. Las fichas en vuelo tapaban la cara de cerca: ahora entran todas antes.                                                                                       |
| 4   | Hecho              | Si se vio el lore entero, la anomalía late dos veces de fondo durante los deseos (7,9 y 11,5 s, antes 18 s el primer temblor), con un tirón lejano, y la exploradora la ve antes de «apúrense». Sin mover líneas.                                                                                              |
| 5   | Hecho; falta oírlo | Medido con ebur128: el narrador quedaba ~8,5 dB sobre la música y la colina ~5. La música tiene su bus y se agacha 11 dB bajo cada voz grabada (120 ms de entrada, ~900 de salida): la peor voz queda ~16 dB arriba ([sonido](../sonido.md)).                                                                  |
| 6   | Hecho              | El narrador respira 0,44 s entre líneas (eran 0,75), la cola es de 1,5 s y el cursor solo de 0,4. El silencio del planeta muerto queda. El lore pasó de 45,1 a 41,5 s.                                                                                                                                         |
| 7   | Hecho              | Desde «Así que… La hora ha llegado…» la colina se acerca despacio a la cara de Angie y se abre en el impulso, antes de volverse luz: la luz necesita el cielo entero para llegar al sol.                                                                                                                       |
| 8   | Hecho              | Comprobado antes: la tristeza se levantaba sola al girar, 1,5 s antes del corte, y el prólogo abría tranquilo. Ahora vuelven tristes y la línea del capitán los levanta, él primero.                                                                                                                           |
| 9   | Anotado            | Cómo probarlo con tres personas que no conocen el juego: [probar el arranque](./probar-el-arranque.md).                                                                                                                                                                                                        |

Con la 2 y la 6, el tramo más largo sin tocar nada baja de 83 a ~66 s (del Tab a la primera hoja), y
con la 1 a 1,2×, a ~63. La primera hoja llega a los ~112 s con el lore y a los 71 sin él.

**Lo que no propongo, y por qué.**

- **Mover la intro a después de la primera hoja, como recuerdo.** Resolvería J8 de un golpe, y El
  Borrador pone su intro después del arranque en frío (frente 5 de `canal-v2.md`). Pero cambia el
  orden de la historia y deja el acto «casa» sin el porqué de la flota. Es una decisión de Damian;
  conviene medir antes con la 9.
- **Sacar líneas del acto «casa».** El helado y las papas fritas se cobran en el epílogo.

**J8.** Ninguna de estas cumple la meta sola. Con la 1 y la 6, la primera hoja queda a ~107 s con la
intro y sigue a 71 s sin ella. Pero J8 nació para que quien juega haga algo pronto, y eso ya pasa en
los primeros 33 s. Lo que hoy falla es otra cosa: el tramo más largo sin hacer nada, que dura 83 s.
Con la 1, la 2 y la 6, ese tramo baja a unos 60 s: del Tab a la primera hoja, unos 24 s de intro y
los 38 del prólogo. Y con la 4, desde el principio de ese tramo le pasa algo a alguien. Para bajarlo
más hace falta un toque en el prólogo antes de la primera hoja, que hoy no está pensado. Cambiar la
medida de J8 a «el tramo más largo sin tocar nada» lo decide Damian.
