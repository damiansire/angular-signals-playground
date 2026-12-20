import { PIEZAS, type EquipoDeNave } from '../../libs/piezas';
import { el } from '../../libs/svg';
import { loQueLleva, traerDibujos, vestirLasNaves } from './hangar';
import { dibujarNave } from './nave-del-prologo';
import { dibujarPieza } from './piezas-de-nave';

describe('las piezas en las naves', () => {
  const dibujar = (i: number, equipo?: EquipoDeNave) => {
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    const nave = dibujarNave(el(svg, 'g'), i, el(svg, 'defs'), 'prueba', equipo);
    return { svg, nave };
  };

  beforeEach(() => traerDibujos(dibujarPieza));
  afterEach(() => vestirLasNaves([{}, {}, {}]));

  it('every piece changes the drawing of its ship', () => {
    const deFabrica = dibujar(1, {}).svg.innerHTML;
    for (const p of PIEZAS)
      expect(dibujar(1, { [p.parte]: p.id }).svg.innerHTML, p.id).not.toBe(deFabrica);
  });

  it('a ship keeps its light and its flame group, so whoever moves them still can', () => {
    const { nave } = dibujar(0, { estela: 'estela-aurora', antena: 'antena-molinete' });
    expect(nave.llama.childElementCount).toBeGreaterThan(0);
    expect(nave.luz.isConnected || nave.antena.contains(nave.luz)).toBe(true);
    expect(nave.bandera).not.toBeNull();
  });

  it('ships are drawn with what they wear, and the explorer never changes', () => {
    const antes = dibujar(3).svg.innerHTML;
    vestirLasNaves([{ calco: 'calco-luna' }, {}, {}]);
    expect(loQueLleva(0)).toEqual({ calco: 'calco-luna' });
    expect(loQueLleva(3)).toEqual({});
    expect(dibujar(3).svg.innerHTML).toBe(antes);
  });
});
