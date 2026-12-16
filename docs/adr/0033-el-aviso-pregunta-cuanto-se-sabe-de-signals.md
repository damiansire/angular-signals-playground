# 0033. El aviso pregunta cuánto se sabe de signals, y la respuesta es el toque que deja sonar

## Contexto

El aviso de auriculares existe porque el navegador no deja sonar una página hasta que alguien la
toca: su único trabajo es conseguir ese toque. Damian quiere saber cuánto sabe de signals quien
juega, para comparar después cómo recorren el juego los que tienen experiencia y los que no
(2026-12-17). Una pregunta con cuatro opciones al lado de "toca en cualquier lado" daba dos
instrucciones que se contradicen, y una pantalla aparte sumaba un paso antes de empezar.

## Decisión

1. **Contestar es el mismo toque.** Debajo de "Oye… Mira que esta página tendrá sonido… Busca tus
   auriculares" va "¿Qué tanto sabes de signals?" con cuatro fichas: "No sé qué son", "Los he
   escuchado nombrar", "Los uso pero no los entiendo" y "Soy un experto". Tocar una guarda la
   respuesta y sigue como cualquier toque: deja sonar, prueba los auriculares y Angie cae. Para el
   teclado, cada ficha es un botón y Enter hace lo mismo.
2. **Es opcional.** Debajo, más chica, sigue la invitación ("o toca en cualquier lado para
   seguir"): tocar afuera de las fichas sigue sin contestar, y nadie queda frenado.
3. **Se pregunta una sola vez.** La respuesta se guarda en el navegador (`signals-experiencia`,
   `EXPERIENCIAS` en `aviso-auriculares.ts`). Con respuesta guardada el aviso vuelve a ser el de
   antes, con la invitación entera. Quien no contestó, o tiene el almacenamiento bloqueado, la vuelve
   a ver la próxima vez.
4. **Por ahora no sale del navegador.** La app es estática (GitHub Pages) y no tiene ningún servicio
   de estadísticas. Elegir uno, qué se mide además de la respuesta (por ejemplo, hasta qué capítulo
   llega cada uno) y cómo se cuida la privacidad es otra decisión, en otro ADR. Lo recomendado hasta
   ahora: un servicio sin cookies (Plausible o Umami), que no obliga a mostrar un cartel de
   consentimiento; Google Analytics sí lo obligaría.

## Consecuencias

- Con la pregunta a la vista, Angie se achica (`aa--pregunta`) para que entren las fichas, en un
  renglón en el escritorio y de a dos en un celular, sin tocar las lomas.
- La respuesta queda disponible para usarla en el juego (por ejemplo, ofrecerle a quien elige "Soy un
  experto" saltar lo básico), cosa que todavía no se hace.
