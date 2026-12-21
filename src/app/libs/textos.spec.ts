import { HUECO, partes } from './textos';

describe('a sentence with an element inside', () => {
  it('splits around each place an element goes', () => {
    expect(partes(`Comprar ${HUECO} ahora`)).toEqual(['Comprar ', ' ahora']);
    expect(partes(`${HUECO} de ${HUECO}`)).toEqual(['', ' de ', '']);
  });

  it('keeps a sentence with no element whole', () => {
    expect(partes('Hola')).toEqual(['Hola']);
  });
});
