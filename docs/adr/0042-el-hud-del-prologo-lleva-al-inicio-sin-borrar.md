# 0042. El botón de salida del prólogo es una casita que lleva al inicio y no borra nada

## Contexto

El HUD del prólogo tenía arriba a la derecha un círculo con una flecha de vuelta: «Empezar de cero»,
con un segundo toque que borraba la partida ([0005](./0005-la-partida-guarda-donde-quedo-la-historia.md)).
Es el botón que más a mano queda en plena escena, y su ícono se leía como «repetir», no como «borrar
todo». Damian (2026-12-21) pidió cambiarlo por una casita que lleve al inicio y deje continuar desde
ese punto con el «Continuar» que aparece ahí.

## Decisión

1. **La casita va al inicio sin tocar la partida.** Recarga la página en `/`, sin la query (con
   `?nivel=` en la barra el link le gana a la partida), y la pantalla de entrada ([0040](./0040-la-entrada-es-una-eleccion-en-el-planeta.md))
   lee de nuevo lo guardado: con un punto, ofrece «Continuar».
2. **Borrar todo ya no está en el HUD del prólogo.** Sigue en «Nueva partida», en el menú del
   planeta, que avisa y pregunta otra vez con palabras; en la colina; y en el último cuadro de la
   historia. Es una decisión que merece un menú, no un círculo suelto.

## Consecuencias

- Se retoma en el último punto guardado (`PUNTOS_DEL_PROLOGO`), no en la línea exacta del toque.
- Antes del primer punto del prólogo no hay nada que retomar: la casita lleva al inicio y ahí no
  aparece «Continuar».
- Se fueron `.prologo__reinicio--confirmar` y las variables `--hud-skip-*`, que solo usaba ese estado.
