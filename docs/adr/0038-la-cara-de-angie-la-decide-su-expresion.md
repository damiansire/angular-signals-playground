# 0038. La cara de Angie la decide su expresión, no su pose

## Contexto

El guion paso a paso del inicio (`docs/guiones/guion-paso-a-paso-inicio-2026-12-18.md`) mostró en
40 capturas que Angie ponía cara de susto donde no correspondía. Al elegir «Continuar sin sonido» y
durante toda la charla con el sol, quedaba con la boca en «o» y sin rubor. Pasaba porque la cara no
salía de su expresión: la boca y el rubor dependían de que tuviera vida propia (`mv--viva`) y de que
estuviera sentada (`mv--pensativa`). Al apagarse la vida propia, la cara caía a la «o».

Damian, el 2026-12-18, mandó una dirección de arte: que Angie tenga una evolución emocional clara
(curiosidad, contemplación, nostalgia, trascendencia), con menos sonrisas repetidas. Las cinco
expresiones de `expresiones.ts` quedan como la biblioteca oficial, sin agregar otras, y se elige
cuál va en cada momento.

## Decisión

1. **La cara es de la expresión, nunca de la pose.** Sentada, parada, con o sin vida propia, la
   misma expresión se ve igual. Se borraron la boca de pena de sentada, la «o» y la sonrisa grande
   de la vida propia. La pose mueve el cuerpo y la mirada, no la cara.
2. **Las cinco, como se ven:**
   - `neutral`: sonrisa chica cerrada, ojos abiertos, atención tranquila. Es la cara de reposo en
     todo el juego (Damian eligió que valga también en el prólogo y las cinemáticas).
   - `nostalgia`: párpados apenas caídos y media sonrisa. No es tristeza.
   - `silencio`: ojos cerrados, boca relajada, y la lamparita abrazada contra el pecho. No es dormir.
   - `no_intervenir`: cejas de empatía, boca chica preocupada y las palmas abiertas. No es enojo.
   - `guia`: sonrisa abierta y cálida, rubor, y la lamparita en alto.
3. **Cara y brazos** (Damian): las expresiones conservan sus gestos de brazos también en el inicio.
   En la colina, cuando abraza la lamparita en `silencio`, el botón de entrar y su halo bajan con
   ella al pecho.
4. **La escena elige la cara:** `expresar` (la cara de base de la escena), `expresarUnRato` (un
   momento) y `darCaras` (la de cada gesto suyo, la de cuando sigue al puntero y la de cuando la
   tocan). La de la línea (`[expresion]`) queda debajo de las dos.
5. **Reglas de uso** (de la dirección de arte):
   - `nostalgia` se guarda para los momentos que pesan.
   - `silencio` es para cuando escucha, reflexiona o se despide.
   - `no_intervenir` dice respeto por el espacio y las decisiones de quien juega.
   - `guia` es para las interacciones positivas y para orientar.
   - No hace falta que aparezcan las cinco en cada escena: son una biblioteca, no estados
     obligatorios.

## El inicio, momento por momento

- **Aviso (curiosidad):** neutral al llegar y mientras espera; guía al saludar, al ofrecer los
  auriculares, en el «¡Listo!» y al encenderse de rosa; neutral en la prueba de cada lado y al
  aplastarse; silencio al volverse estrella. «Continuar sin sonido»: guía.
- **Colina (contemplación):** silencio al aterrizar y neutral a mitad del alba. Espera en silencio;
  mirar su lamparita es guía, mirar lejos es nostalgia, y mirar alrededor, balancear los pies o que
  la toquen la vuelven a neutral. Seguir al puntero no la saca del silencio (Damian, 2026-12-18):
  con mouse, si no, casi nunca estaba en él.
- **Despedida (nostalgia):** silencio al tocar Entrar, neutral con la radio, nostalgia al presentir,
  no intervenir al oír al sol, nostalgia al responder, silencio mientras su luz viaja y nostalgia en
  «La hora ha llegado…».
- **Se va al sol (trascendencia):** neutral en la anticipación y silencio hasta desaparecer.

Las caras de la colina están en `CARAS_DE_LA_COLINA` y `CARAS_DE_LA_ESPERA` (`inicio-angie.ts`), y
las del aviso en `aviso-auriculares.component.ts`.

**Cambio del 2026-12-20: la lamparita no sube y baja con cada cara.** Damian, sobre la colina: «hay
saltos en la animación y no entiendo por qué juega con la lamparita de esa forma». En cuatro segundos
pasaba del pecho a la mano en alto y de vuelta cuatro veces, y cada vez eran dos dibujos fundidos.

- El abrazo es ahora un resorte más: los brazos llevan la lamparita todo el camino
  (`mascota-viva/abrazo.ts`), en todas las escenas.
- La escena puede decir dónde la tiene, aparte de la cara (`guardarLaIdea`). En la colina la espera
  entera es con la lamparita en el pecho; la levanta una sola vez, al presentir que llegaron, y la
  trae al pecho al irse. Las caras siguen siendo las de arriba.

## Consecuencias

- En el prólogo, las cinemáticas y el viaje, toda línea sin cara asignada (`caras-de-angie.ts`) y
  toda Angie con vida propia muestran ahora la sonrisa chica, no la «o» ni la sonrisa grande.
  Revisarlas con su propia hoja es trabajo aparte.
- `sonreir()` y `cerrarOjos()` se borraron: sonreír es `guia` y cerrar los ojos es `silencio`.
- Una cara nueva en un momento del inicio se cambia en esos mapas, no en el CSS de la pose.
