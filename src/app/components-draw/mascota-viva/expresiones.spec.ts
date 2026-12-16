import { EXPRESIONES, POSE_DE_EXPRESION, reposoCon } from './expresiones';

describe('expresiones de la mascota', () => {
  it('neutral es el reposo de su postura, sin nada encima', () => {
    const sentada = { mirarX: 13, mirarY: -10, pena: 1 };
    expect(reposoCon(sentada, 'neutral')).toEqual(sentada);
  });

  it('lo que dice la expresión le gana al reposo, y lo demás queda', () => {
    const r = reposoCon({ mirarY: -10, giro: 3 }, 'nostalgia');
    expect(r['mirarY']).toBe(POSE_DE_EXPRESION.nostalgia['mirarY']);
    expect(r['giro']).toBe(3);
  });

  it('cada expresión que no es neutral mueve algo: si no, el cambio solo se vería en la boca', () => {
    for (const e of EXPRESIONES.filter((x) => x !== 'neutral')) {
      expect(Object.keys(POSE_DE_EXPRESION[e]).length, e).toBeGreaterThan(0);
    }
  });

  it('la nostalgia baja la mirada y la guía la sube', () => {
    expect(POSE_DE_EXPRESION.nostalgia['mirarY']).toBeGreaterThan(0);
    expect(POSE_DE_EXPRESION.guia['mirarY']).toBeLessThan(0);
  });

  it('la guía levanta la lamparita y no intervenir abre el otro brazo hacia arriba', () => {
    expect(POSE_DE_EXPRESION.guia['brazoL']).toBeGreaterThan(10);
    expect(POSE_DE_EXPRESION.no_intervenir['brazoR']).toBeLessThan(-60);
  });
});
