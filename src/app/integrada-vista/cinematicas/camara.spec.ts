import {
  ACERCA_MAX,
  LIENZO,
  encuadrar,
  esVertical,
  planoDe,
  type Plano,
  type Visor,
} from './camara';
import { relojDe } from './cinematica-guion';
import { CINEMATICAS, cinematicaDe } from './cinematicas-datos';
import { PLANOS } from './planos';

/** The room for the scene on a phone of 390 × 844, on a small one, and on a tablet held upright. */
const TELEFONO = { ancho: 390, alto: 644 };
const TELEFONO_CHICO = { ancho: 320, alto: 400 };
const TABLETA = { ancho: 820, alto: 988 };

/** Where a region of the canvas ends up on the screen, in px. */
function enPantalla([x0, y0, x1, y1]: Plano, visor: Visor, plano: Plano) {
  const { escala, x, y } = encuadrar(plano, visor);
  const px = (visor.alto / LIENZO.alto) * escala;
  return { left: x + x0 * px, top: y + y0 * px, right: x + x1 * px, bottom: y + y1 * px };
}

describe('esVertical', () => {
  it('only an upright screen has a camera: on a landscape one the whole scene fits', () => {
    expect(esVertical(TELEFONO)).toBe(true);
    expect(esVertical(TABLETA)).toBe(true);
    expect(esVertical({ ancho: 1663, alto: 683 })).toBe(false);
    expect(esVertical({ ancho: 844, alto: 222 })).toBe(false);
    expect(esVertical({ ancho: 0, alto: 0 })).toBe(false);
  });
});

describe('encuadrar', () => {
  it('shows the whole shot, centered, on any upright screen', () => {
    for (const visor of [TELEFONO, TELEFONO_CHICO, TABLETA]) {
      for (const plano of Object.values(PLANOS).flatMap((p) => Object.values(p))) {
        const caja = enPantalla(plano, visor, plano);
        expect(caja.left).toBeGreaterThan(-0.5);
        expect(caja.top).toBeGreaterThan(-0.5);
        expect(caja.right).toBeLessThan(visor.ancho + 0.5);
        expect(caja.bottom).toBeLessThan(visor.alto + 0.5);
        expect(caja.left + caja.right).toBeCloseTo(visor.ancho, 3);
        expect(caja.top + caja.bottom).toBeCloseTo(visor.alto, 3);
      }
    }
  });

  it('does not come closer than what the drawings stand', () => {
    expect(encuadrar([700, 400, 710, 410], TELEFONO).escala).toBe(ACERCA_MAX);
  });
});

describe('PLANOS', () => {
  it('every cinematic has its shots, and each one hangs from a line or a beat that exists', () => {
    for (const cine of CINEMATICAS) {
      const planos = PLANOS[cine.capitulo];
      expect(planos, `capítulo ${cine.capitulo}`).toBeDefined();
      const claves = new Set(['abre', ...cine.lineas.flatMap((l) => [l.id, l.beat ?? l.id])]);
      for (const clave of Object.keys(planos)) {
        expect(claves, `capítulo ${cine.capitulo}, plano "${clave}"`).toContain(clave);
      }
    }
  });

  it('on a phone a ship never gets as small as when the whole canvas was there', () => {
    const NAVE = 100;
    const antes = (390 / LIENZO.ancho) * NAVE;
    for (const [capitulo, planos] of Object.entries(PLANOS)) {
      for (const [clave, plano] of Object.entries(planos)) {
        const px = (TELEFONO.alto / LIENZO.alto) * encuadrar(plano, TELEFONO).escala * NAVE;
        expect(px, `capítulo ${capitulo}, plano "${clave}"`).toBeGreaterThan(antes * 1.4);
      }
    }
  });
});

describe('planoDe', () => {
  const reloj = relojDe(cinematicaDe(1)!, true);
  const linea = (id: string) => reloj.find((l) => l.id === id)!;

  it('before the first line it is the opening shot', () => {
    expect(planoDe(PLANOS[1], reloj, null)).toBe(PLANOS[1].abre);
  });

  it('a line brings its shot, by its id or by its beat, and one without its own keeps the last', () => {
    expect(planoDe(PLANOS[1], reloj, linea('c1-estrellada'))).toBe(PLANOS[1]['c1-estrellada']);
    expect(planoDe(PLANOS[1], reloj, linea('c1-varada'))).toBe(PLANOS[1]['c1-estrellada']);
    expect(planoDe(PLANOS[1], reloj, linea('c1-muchos'))).toBe(PLANOS[1]['varados']);
  });
});
