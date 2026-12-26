import { MUESTRAS, SIN_CONSTRUIR, type Construido } from '../../libs/lo-construido';
import { pedazosDe, siluetasDe, yaConstruido } from './ya-construido';

const con = (algo: Partial<Construido>): ReturnType<typeof yaConstruido> =>
  yaConstruido({ ...SIN_CONSTRUIR, ...algo }, 0.5);
const suelo = (desde: number, hasta: number, alto: number): number[] =>
  Array.from({ length: MUESTRAS }, (_, i) => (i >= desde && i <= hasta ? alto : 0));

describe('what was built, over the disc of the base', () => {
  it('nobody built: there is nothing to paint, and the disc is the ground', () => {
    expect(pedazosDe(con({}))).toEqual([]);
    expect(siluetasDe(con({}))).toEqual({ cerros: '', lagos: '', casas: [] });
  });

  it('only the pieces with something are painted, as high and as deep as it goes', () => {
    const cerro = pedazosDe(con({ terreno: suelo(445, 455, 120) }));
    expect(cerro).toHaveLength(1);
    expect(cerro[0].a).toBeLessThanOrEqual(445);
    expect(cerro[0].b).toBeGreaterThanOrEqual(455);
    expect(cerro[0].alto).toBeGreaterThan(120);
    const lago = pedazosDe(con({ terreno: suelo(445, 455, -60) }));
    expect(lago[0].hondo).toBeGreaterThan(60);
    expect(lago[0].alto).toBeLessThan(30);
  });

  it('a house over the edge of two pieces is in both, whole', () => {
    const casa = { c: 472, ancho: 200, pisos: 3, estilo: 'gema' } as const;
    const pedazos = pedazosDe(con({ casas: [casa] }));
    expect(pedazos).toHaveLength(2);
    for (const p of pedazos) expect(p.alto).toBeGreaterThan(3 * 54);
  });

  it('the pieces cover the ring without leaving a gap', () => {
    const pedazos = pedazosDe(con({ terreno: suelo(0, MUESTRAS, 20) }));
    pedazos.forEach((p, k) => {
      const sigue = pedazos[(k + 1) % pedazos.length];
      expect((sigue.a - p.b + MUESTRAS) % MUESTRAS).toBe(0);
    });
  });

  it('a hill and a lake have their shape from far away', () => {
    const { cerros, lagos, casas } = siluetasDe(
      con({
        terreno: suelo(600, 640, -50).map((h, i) => (i > 400 && i < 450 ? 90 : h)),
        casas: [{ c: 720, ancho: 100, pisos: 2, estilo: 'hongo' }],
      }),
    );
    expect(cerros.match(/M/g)).toHaveLength(1);
    expect(lagos.match(/M/g)).toHaveLength(1);
    expect(casas).toEqual([{ angulo: 240, y: 0, ancho: 100, alto: 108, estilo: 'hongo' }]);
  });
});
