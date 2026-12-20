# 0041. El epílogo va después del final, en sus dos ramas, y cierra la historia

## Contexto

Damian aprobó el 2026-12-21 las dos escenas del epílogo (H12): la colina, todos juntos, y la flota
([recorrido](../historia/recorrido.md), "Epílogo"). Cuentan sin nombrarlo cómo cambió Angular, y su
última línea, "Empecemos por la tuya.", es la que deja empezar la mejora de la flota.

El final tiene dos ramas. Con todo establecido salen ("Salgan de una vez, lentos."); con deuda, la
salida queda a medias y el capitán dice "Todavía no. / Este mundo también es casa." (`c12-casa`). Y
después del final no hay forma de volver a completar páginas: el último cuadro solo ofrece el taller y
empezar de cero.

## Decisión

1. **El epílogo va después del final, en las dos ramas, con las mismas líneas.** Revelación → final →
   colina (cinemática 14) → flota (15). Ninguna línea del epílogo lleva `si`.
2. **En la rama incompleta se lee como tiempo que pasa.** La colina es este mundo, así que quedarse
   ahí es "Este mundo también es casa."; "Vamos. Sin apuro." es en lo que termina ese "Todavía no.". El
   canon ya leía `c12-casa` así: se lo llevan, vuelven y lo migran de a poco.
3. **El último cuadro de la historia es el de la flota**, congelado en "Empecemos por la tuya." con la
   ventana del niño ya en signals, y no el del final. Recargar y volver del taller vuelven ahí.
4. **El epílogo suena con el tema de la colina** ([sonido](../sonido.md): "colina (y el epílogo)"), y
   el último cuadro sigue con el mismo tema.

## Por qué no solo en la rama completa

Haría del epílogo un premio, pero quien dejó deuda no lo vería nunca sin borrar la partida, y el
epílogo es lo que la historia quiere decir: la actitud antes que la API.

## Consecuencias

- La partida guarda las cinemáticas hasta la 15 (`libs/partida.ts`).
- Recargar durante el epílogo vuelve a la revelación, como recargar durante el final: el cierre
  entero no tiene lugar propio en el viaje.
- Una partida guardada que ya estaba en el fin abre el último cuadro nuevo sin haber visto el
  epílogo.
- El niño de la flota (`nino`) es un hablante de las cinemáticas, no del prólogo. Sin voz grabada habla
  con blips.
