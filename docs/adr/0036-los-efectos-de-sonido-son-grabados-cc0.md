# 0036. Los efectos de sonido son grabados, y solo CC0

## Contexto

[0032](./0032-la-musica-de-fondo-es-grabada.md) pasó la música a grabaciones de Lyria. Los efectos
seguían sintetizados: el zumbido y los golpes de la anomalía, la radio del sol, los toques de las
cinemáticas y la caída de Angie. Damian pidió cambiar todo lo sintetizado (2026-12-17: «todo lo que
teníamos antes que era sintetizado, la música y sonidos, cámbialos»). Lyria hace música, no efectos,
y la biblioteca de efectos de El Borrador es casi toda de Sonniss, cuya licencia no deja repartir los
archivos sueltos: este juego es público, en GitHub y en Pages.

## Decisión

1. **Efectos grabados, solo con licencia CC0** (elegido por Damian): los paquetes de Kenney
   (ciencia ficción, impactos, interfaz y audio digital) y BigSoundBank. De dónde sale cada uno está
   en [`docs/efectos.md`](../efectos.md).
2. **Elegidos de oído sobre la escena real.** Earshot propuso tres candidatos por efecto y Damian
   eligió escuchándolos dentro del juego: en desarrollo, la página de escucha cambia el efecto por el
   candidato (`signals-efectos-prueba`) y el juego lo toca en su momento.
3. **Lo sintetizado queda de respaldo.** Un efecto que todavía no se decodificó suena como antes, y
   los sostenidos (el zumbido de la anomalía, el viento de las nubes) pasan a la grabación apenas
   llega, por el mismo filtro y volumen, sin salto. Nada se toca tarde ni queda mudo.
4. **Lo que se movía con la escena se sigue moviendo:** el zumbido sigue abriéndose al acercarse la
   anomalía, el viento sigue a cada nube con su filtro y su paneo, cada chispa de la estrella sube de
   tono como sus notas y cada tirón es más hondo que el anterior.
5. **Quedan sintetizados a propósito:** los blips de los personajes (solo suenan cuando falta una
   voz grabada), la prueba de auriculares, el amanecer de la caída y el silbido de la estrella, que
   son música de la escena y no efectos.

## Consecuencias

- La regla 1 de `docs/sonido.md` suma los efectos a lo grabado.
- El repositorio suma unos 600 KB en `public/efectos/`. Cambiar un efecto es cambiar su fuente en
  `scripts/efectos.json` y correr `node scripts/efectos.mjs`.
