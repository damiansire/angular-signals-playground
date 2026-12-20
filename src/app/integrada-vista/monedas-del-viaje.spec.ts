import { PIEZAS, costoDe } from '../libs/piezas';
import { signalsRoutesTree } from '../signals/signals-routes-tree';

describe('las monedas del viaje', () => {
  it('solving everything pays exactly for every piece of the workshop', () => {
    const paginas = signalsRoutesTree.reduce((n, c) => n + (c.subLevels?.length ?? 0), 0);
    expect(costoDe(PIEZAS.map((p) => p.id))).toBe(paginas);
  });
});
