import { OBRAS, costoDeLosViajes } from '../libs/la-base';
import { PARTIDA_VACIA, conEstablecido, conViajePagado, monedasGanadas } from '../libs/partida';
import { PIEZAS, costoDe } from '../libs/piezas';
import { signalsRoutesTree } from '../signals/signals-routes-tree';
import { CAPITULO_DE_CONCEPTO } from './viaje';

describe('las monedas del viaje', () => {
  it('solving everything pays for every trip and every piece, and leaves a third to build', () => {
    const todo = signalsRoutesTree.reduce(
      (p, c, concepto) =>
        (c.subLevels ?? []).reduce((q, _, s) => conEstablecido(q, concepto, s), p),
      PARTIDA_VACIA,
    );
    const viajado = OBRAS.reduce(
      (p, o) => conViajePagado(p, CAPITULO_DE_CONCEPTO[o.concepto + 1]),
      todo,
    );
    const gastos = costoDe(PIEZAS.map((p) => p.id)) + costoDeLosViajes(viajado.viajes);
    expect(viajado.viajes.length).toBe(OBRAS.length);
    // A coin per part of each building: with the eleven of them, the 36 of the ADR 0048.
    const paraConstruir = OBRAS.reduce((n, o) => n + o.partes, 0);
    expect(monedasGanadas(viajado)).toBeGreaterThanOrEqual(gastos + paraConstruir);
  });
});
