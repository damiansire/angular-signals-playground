import type { GuionDeLaPagina, MomentoDeLaPagina } from './guion-del-viaje';
import { GUION_DEL_VIAJE } from './guion-del-viaje';
import { manoALaVista, siguienteDeLaGuia, type EstadoDeLaGuia } from './guia-del-viaje';

const conGuia = GUION_DEL_VIAJE['1/1'];
const sinGuia: GuionDeLaPagina = {
  llegada: { quien: 'cap', txt: 'Llegamos.' },
  resuelta: { quien: 'naveA', txt: 'Listo.' },
};

function estado(
  momento: MomentoDeLaPagina | null,
  faltaTocar = true,
  dichos: MomentoDeLaPagina[] = momento ? [momento] : [],
  ultimaDeAngie: MomentoDeLaPagina | null = null,
): EstadoDeLaGuia {
  return { momento, faltaTocar, dichos: new Set(dichos), ultimaDeAngie };
}

describe('siguienteDeLaGuia', () => {
  it('arrives, says what to touch, what to look at once touched, then brings up the challenge', () => {
    expect(siguienteDeLaGuia(conGuia, estado('llegada'), 'termino')).toBe('toca');
    expect(siguienteDeLaGuia(conGuia, estado('toca'), 'termino')).toBeNull();
    expect(siguienteDeLaGuia(conGuia, estado('toca', false), 'toco-todo')).toBe('mira');
    expect(siguienteDeLaGuia(conGuia, estado('mira', false), 'termino')).toBe('desafio');
    expect(siguienteDeLaGuia(conGuia, estado('desafio', false), 'termino')).toBeNull();
    expect(siguienteDeLaGuia(conGuia, estado('desafio', false), 'resolvio')).toBe('resuelta');
  });

  it('touched before Angie asked: she goes straight to what to look at', () => {
    expect(siguienteDeLaGuia(conGuia, estado('llegada', false), 'termino')).toBe('mira');
  });

  it('going to the challenge first brings it up, only once', () => {
    expect(siguienteDeLaGuia(conGuia, estado('toca'), 'toco-el-desafio')).toBe('desafio');
    const yaDicho = estado('mira', false, ['toca', 'desafio', 'mira'], 'mira');
    expect(siguienteDeLaGuia(conGuia, yaDicho, 'termino')).toBeNull();
    expect(siguienteDeLaGuia(conGuia, yaDicho, 'toco-el-desafio')).toBeNull();
  });

  it('a tap on Angie repeats her last line, or moves on if she has not spoken yet', () => {
    expect(siguienteDeLaGuia(conGuia, estado('llegada'), 'toco-a-angie')).toBe('toca');
    const despues = estado('desafio', false, ['toca', 'mira', 'desafio'], 'mira');
    expect(siguienteDeLaGuia(conGuia, despues, 'toco-a-angie')).toBe('mira');
  });

  it('solving says the solved line once, wherever the page was', () => {
    expect(siguienteDeLaGuia(conGuia, estado('llegada'), 'resolvio')).toBe('resuelta');
    expect(siguienteDeLaGuia(conGuia, estado('resuelta'), 'resolvio')).toBeNull();
  });

  it('a page without Angie’s lines keeps its arrival and its solved line only', () => {
    expect(siguienteDeLaGuia(sinGuia, estado('llegada'), 'termino')).toBeNull();
    expect(siguienteDeLaGuia(sinGuia, estado('llegada'), 'toco-a-angie')).toBeNull();
    expect(siguienteDeLaGuia(sinGuia, estado('llegada'), 'resolvio')).toBe('resuelta');
  });
});

describe('manoALaVista', () => {
  it('points only while Angie asks and something is left to touch', () => {
    expect(manoALaVista('llegada', true)).toBe(false);
    expect(manoALaVista('toca', true)).toBe(true);
    expect(manoALaVista('toca', false)).toBe(false);
    expect(manoALaVista('mira', true)).toBe(false);
  });
});
