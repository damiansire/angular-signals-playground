# 0033. El aviso pregunta cuánto se sabe de signals, y la respuesta es el toque que deja sonar

## Contexto

El aviso de auriculares existe porque el navegador no deja sonar una página hasta que alguien la
toca: su único trabajo es conseguir ese toque. Damian quiere saber cuánto sabe de signals quien
juega, para comparar después cómo recorren el juego los que tienen experiencia y los que no
(2026-12-17). Una pregunta con cuatro opciones al lado de "toca en cualquier lado" daba dos
instrucciones que se contradicen, y una pantalla aparte sumaba un paso antes de empezar.

## Decisión

1. **Contestar es el toque que sigue.** Debajo de "Oye… Mira que esta página tendrá sonido… Busca tus
   auriculares" va "¿Qué tanto sabes de signals?" con cuatro niveles, cada uno con sus barras de
   señal (de una a cuatro): "No sé qué son", "Los he escuchado nombrar", "Los uso pero no los
   entiendo" y "Soy un experto". Elegir uno guarda la respuesta y sigue como cualquier toque: deja
   sonar, prueba los auriculares y Angie cae. Para el teclado, cada nivel es un botón y Enter hace lo
   mismo.
2. **Es obligatoria** (Damian, 2026-12-17; reemplaza la primera versión, en la que tocar afuera seguía
   sin contestar). La invitación dice "Haz click en tu nivel para continuar" ("Toca tu nivel…" en una
   pantalla táctil), y debajo, en cursiva, "No cambiará nada, solo es por temas estadísticos". Tocar
   afuera de los niveles no sigue: los niveles dan un saltito uno tras otro y la invitación se
   enciende, para que el toque tenga respuesta y diga adónde ir. El control de sonido y "Empezar de
   cero" siguen funcionando.
3. **Ningún nivel parece elegido de antemano.** El foco del principio va al grupo de la pregunta, no a
   un nivel: con el anillo de foco al cargar, el primero se leía como ya marcado y empujaba la
   respuesta. Tab llega al primer nivel.
4. **Se pregunta una sola vez.** La respuesta se guarda en el navegador (`signals-experiencia`,
   `EXPERIENCIAS` en `aviso-auriculares.ts`). Contestada, el aviso vuelve a ser el de antes, con la
   invitación a tocar en cualquier lado. Con el almacenamiento bloqueado se vuelve a preguntar.
5. **No cambia nada del juego**, como promete la aclaración: la respuesta solo se mide.
6. **Medirla es otra decisión.** El sitio publicado ya cuenta visitas con GoatCounter, por su píxel y
   sin cookies (`src/app/libs/visitas.ts`, `SECURITY.md`). Mandar la respuesta y medir el recorrido
   (hasta qué capítulo llega cada uno) va en su propio ADR.

## Consecuencias

- Con la pregunta a la vista, Angie se achica (`aa--pregunta`) para que entren los niveles, en un
  renglón en el escritorio y de a dos en un celular, sin tocar las lomas.
- Todo lo que pasa el aviso con un click en cualquier lado (las capturas de `docs/preview` y
  `docs/tarjeta-social`, los tests) tiene que llegar con la respuesta guardada.

## Reemplazado en parte

[0037](./0037-el-aviso-ofrece-los-auriculares.md) (2026-12-18) cambia el punto 1 y la primera
consecuencia: el toque que deja sonar es ponerse los auriculares que ofrece Angie, y la pregunta llega
después, en su propio paso. Lo demás sigue: obligatoria, una sola vez, el foco en el grupo y sin
cambiar nada del juego.
