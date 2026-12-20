import {
  ALCANCE,
  DURA,
  HUERTO_INICIAL,
  LADO_DE_ANGIE,
  RADIO,
  VELOCIDAD,
  amanecer,
  caminataA,
  cieloA,
  crearRutina,
  gradosDelCantero,
  planDelDia,
  trabajar,
  type Cantero,
  type Momento,
} from './rutina';
import { zancada } from '../../components-draw/mascota-viva/caminar';

const CUADRO = 1 / 60;

/** Runs whole days, working the garden like the screen does. */
function vivir(dias: number): { momentos: Momento[]; huertos: (readonly Cantero[])[] } {
  let huerto = HUERTO_INICIAL;
  const rutina = crearRutina(() => huerto);
  const momentos: Momento[] = [];
  const huertos = [huerto];
  let previo: Momento | null = null;
  while (rutina.dia <= dias) {
    const m = rutina.avanzar(CUADRO);
    if (!m.caminata && m.paso !== previo?.paso) {
      const { accion, cantero } = m.paso;
      if (accion === 'cosechar') huerto = trabajar(huerto, cantero!, 0);
      if (accion === 'plantar') huerto = trabajar(huerto, cantero!, 1);
      if (accion === 'dormir') huertos.push((huerto = amanecer(huerto)));
    }
    previo = m.caminata ? null : m;
    momentos.push(m);
  }
  return { momentos, huertos };
}

describe('la rutina de Angie en su planeta', () => {
  it('el plan va siempre hacia adelante, en el lugar y en la hora', () => {
    const plan = planDelDia(HUERTO_INICIAL);
    for (let i = 1; i < plan.length; i++) {
      expect(plan[i].grados).toBeGreaterThanOrEqual(plan[i - 1].grados);
      expect(plan[i].desde).toBeGreaterThanOrEqual(plan[i - 1].hasta);
    }
    expect(plan[0].accion).toBe('salir');
    expect(plan.at(-1)).toMatchObject({ accion: 'dormir', grados: 360 });
  });

  it('cosecha lo maduro y lo vuelve a plantar, planta lo vacío y riega lo que crece', () => {
    const de = (cantero: number): string[] =>
      planDelDia(HUERTO_INICIAL)
        .filter((p) => p.cantero === cantero)
        .map((p) => p.accion);
    expect(de(0)).toEqual(['cosechar', 'plantar']);
    expect(de(1)).toEqual(['regar']);
    expect(de(2)).toEqual(['plantar']);
  });

  it('para antes de pisar la planta que trabaja', () => {
    for (const p of planDelDia(HUERTO_INICIAL)) {
      if (p.cantero !== undefined)
        expect(gradosDelCantero(p.cantero) - p.grados).toBeCloseTo(ALCANCE);
    }
  });

  it('todos los días hay algo maduro para cosechar: siempre tiene qué comer', () => {
    const { huertos } = vivir(6);
    expect(huertos).toHaveLength(7);
    for (const h of huertos) expect(h.some((c) => c.etapa === 3)).toBe(true);
  });

  it('el planeta gira sin saltos, también al pasar de un día al otro', () => {
    const { momentos } = vivir(2);
    const tope = ((VELOCIDAD * CUADRO) / RADIO) * (180 / Math.PI) + 0.01;
    for (let i = 1; i < momentos.length; i++) {
      const d = (momentos[i].grados - momentos[i - 1].grados + 360) % 360;
      expect(Math.min(d, 360 - d)).toBeLessThan(tope);
    }
  });

  it('la hora corre sin saltos y nunca vuelve atrás', () => {
    const { momentos } = vivir(2);
    for (let i = 1; i < momentos.length; i++) {
      const d = (momentos[i].hora - momentos[i - 1].hora + 24) % 24;
      expect(d).toBeLessThan(0.2);
    }
  });

  it('empieza y termina de caminar con las piernas juntas, y el pie no patina', () => {
    for (const total of [40, 173, 690]) {
      const fin = caminataA(total, total);
      expect(caminataA(0, total).fase).toBe(0.5);
      expect(fin.fase % 1).toBeCloseTo(0.5);
      const pasos = fin.fase - 0.5;
      const barre = (zancada(fin.apertura) * LADO_DE_ANGIE) / 1080;
      expect(barre * pasos).toBeCloseTo(total, 0);
    }
  });

  it('se puede abrir en cualquier momento del día, ya en el lugar', () => {
    const m = crearRutina(() => HUERTO_INICIAL, 'escuchar').avanzar(CUADRO);
    expect(m.caminata).toBeNull();
    expect(m.paso.accion).toBe('escuchar');
    expect(m.hace).toBeLessThan(DURA.escuchar);
  });

  it('el cielo: de noche duerme, de día hay sol y el atardecer la encuentra en la piedra', () => {
    expect(cieloA(23.5).noche).toBe(1);
    expect(cieloA(3).noche).toBe(1);
    expect(cieloA(12.5)).toMatchObject({ alba: 0, tarde: 0, noche: 0, sol: 0 });
    const piedra = planDelDia(HUERTO_INICIAL).find((p) => p.accion === 'escuchar')!;
    expect(cieloA(piedra.hasta).tarde).toBe(1);
    expect(cieloA(piedra.hasta).noche).toBeLessThan(0.1);
    // Low on the right, still above the horizon.
    expect(cieloA(piedra.hasta).sol).toBeGreaterThan(70);
    expect(cieloA(piedra.hasta).sol).toBeLessThan(95);
  });

  it('el cielo no salta a medianoche', () => {
    const [antes, despues] = [cieloA(23.999), cieloA(0)];
    expect(despues.noche).toBeCloseTo(antes.noche, 2);
    expect(despues.alba * (1 - despues.noche)).toBeCloseTo(antes.alba * (1 - antes.noche), 2);
    expect(despues.luna).toBeCloseTo(antes.luna, 0);
  });
});
