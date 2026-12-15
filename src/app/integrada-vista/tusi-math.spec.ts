import { bisectAngle, dotOffset, emergentCircleCenter } from './tusi-math';

describe('tusi-math', () => {
  it('dotOffset es MAS: ±R en los extremos, 0 al pasar por el centro', () => {
    expect(dotOffset(100, 0, 0)).toBeCloseTo(100, 12); // extremo
    expect(dotOffset(100, Math.PI / 2, 0)).toBeCloseTo(0, 12); // centro
    expect(dotOffset(100, Math.PI, 0)).toBeCloseTo(-100, 12); // extremo opuesto
  });

  it('los puntos de un mismo color equidistan R/2 del centro emergente (el círculo oculto)', () => {
    const R = 120;
    const ph = 0.7;
    const n = 6;
    const center = emergentCircleCenter(R, ph, 0, 0, 1);
    for (let k = 0; k < n; k++) {
      const theta = (k * Math.PI) / n;
      const s = dotOffset(R, ph, theta);
      const px = s * Math.cos(theta);
      const py = s * Math.sin(theta);
      expect(Math.hypot(px - center.x, py - center.y)).toBeCloseTo(R / 2, 9);
    }
  });

  it('los dos colores trazan círculos con centros opuestos', () => {
    const a = emergentCircleCenter(120, 0.3, 0, 0, 1);
    const b = emergentCircleCenter(120, 0.3, 0, 0, -1);
    expect(b.x).toBeCloseTo(-a.x, 12);
    expect(b.y).toBeCloseTo(-a.y, 12);
  });

  it('bisectAngle: horizontal, vertical, y luego bisecando (las ya puestas no se mueven)', () => {
    expect(bisectAngle(0)).toBe(0); // horizontal
    expect(bisectAngle(1)).toBeCloseTo(Math.PI / 2, 12); // vertical
    expect(bisectAngle(2)).toBeCloseTo(Math.PI / 4, 12); // 45° de un lado
    expect(bisectAngle(3)).toBeCloseTo((3 * Math.PI) / 4, 12); // 135° del otro
    expect(bisectAngle(4)).toBeCloseTo(Math.PI / 8, 12); // 22.5°, bisecando el primer hueco
  });

  it('bisectAngle: el ángulo de cada línea es fijo (no depende de cuántas haya) y vive en [0, π)', () => {
    // Si el ángulo de k dependiera del total, agregar líneas movería las anteriores: acá no.
    const seen = new Set<string>();
    for (let k = 0; k < 12; k++) {
      const a = bisectAngle(k);
      expect(a).toBeGreaterThanOrEqual(0);
      expect(a).toBeLessThan(Math.PI);
      seen.add(a.toFixed(9));
    }
    expect(seen.size).toBe(12); // 12 diámetros distintos
  });
});
