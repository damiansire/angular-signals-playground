import { llevar, planoPara } from './plano';

describe('el plano de la nave abierta', () => {
  it('de pie, acostado o en escritorio, la pantalla elige su encuadre', () => {
    const escritorio = planoPara(1440, 810);
    expect(planoPara(3396, 1355)).toBe(escritorio);
    expect(planoPara(1280, 640)).toBe(escritorio);

    const acostado = planoPara(844, 390);
    expect(acostado.vista[2], 'la cámara se acerca').toBeLessThan(escritorio.vista[2]);

    const dePie = planoPara(390, 844);
    expect(dePie.rotulo).toBe('abajo');
    expect(planoPara(820, 1180)).toBe(dePie);
  });

  it('cada cosa queda en su orden: fuente, hueco y motor, de la cabina a la cola', () => {
    for (const p of [planoPara(1440, 810), planoPara(844, 390), planoPara(390, 844)]) {
      expect(p.fuente).toBeGreaterThan(p.hueco);
      expect(p.hueco).toBeGreaterThan(p.motor);
      const [x, , ancho] = p.vista;
      for (const [sx] of p.estante) {
        expect(sx).toBeGreaterThan(x);
        expect(sx).toBeLessThan(x + ancho);
      }
    }
  });

  it('lleva un trazo de la nave a su lugar: agranda, y estira solo la cola', () => {
    const p = { ...planoPara(1440, 810), ox: 100, oy: 50, s: 2, largo: 30 };
    expect(llevar('M10 5L-20 -5Z', p)).toBe('M120.0 60.0L0.0 40.0Z');
    expect(llevar('M0 0V-10', p), 'V lleva un solo número, y es de alto').toBe('M100.0 50.0V30.0');
    expect(llevar('M1 -2-3 4', p), 'números pegados por el signo').toBe('M102.0 46.0 94.0 58.0');
  });
});
