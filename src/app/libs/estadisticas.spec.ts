import {
  type FormaDelRecorrido,
  hitosDe,
  hitosDelRecorrido,
  hitosNuevos,
  nombreDelEvento,
  respuestaNueva,
  tramoDeMinutos,
  urlDeEvento,
} from './estadisticas';
import { PARTIDA_VACIA, type Partida } from './partida';
import { CONTADOR, HOST_PUBLICADO } from './visitas';

const FORMA: FormaDelRecorrido = {
  puntosDelPrologo: ['anom-que-pasa', 'anom-rxjs', 'anom-manual', 'anom-leyes'],
  capituloDeConcepto: [1, 2, 3],
  cinematicaRevelacion: 13,
  cinematicaFinal: 12,
};

const partida = (cambios: Partial<Partida>): Partida => ({ ...PARTIDA_VACIA, ...cambios });
const enElPrologo = (linea: string): Partida => partida({ punto: { lugar: 'prologo', linea } });

describe('estadisticas', () => {
  describe('hitosDe', () => {
    it('a fresh game has none', () => {
      expect(hitosDe(PARTIDA_VACIA, FORMA).size).toBe(0);
    });

    it('the prologue counts from its first line, and the manual from its own on', () => {
      expect([...hitosDe(enElPrologo('anom-rxjs'), FORMA)]).toEqual(['prologo']);
      expect([...hitosDe(enElPrologo('anom-manual'), FORMA)]).toEqual(['prologo', 'manual']);
      expect([...hitosDe(enElPrologo('anom-leyes'), FORMA)]).toEqual(['prologo', 'manual']);
    });

    it('a chapter counts by its cinematic or by the place in the journey', () => {
      expect([...hitosDe(partida({ cinematicas: [1] }), FORMA)]).toEqual(['capitulo-01']);
      const sinCinematica = partida({ viaje: { concepto: 1, pagina: -1 } });
      expect([...hitosDe(sinCinematica, FORMA)]).toEqual(['capitulo-02']);
    });

    it('the closing of the journey is not a chapter', () => {
      expect(hitosDe(partida({ viaje: { concepto: 3, pagina: -1 } }), FORMA).size).toBe(0);
    });

    it('the revelation and the ending count by their cinematics', () => {
      expect([...hitosDe(partida({ cinematicas: [12, 13] }), FORMA)].sort()).toEqual([
        'final',
        'revelacion',
      ]);
    });

    it('skipped milestones are not assumed', () => {
      const porUnLink = partida({ prologo: true, punto: { lugar: 'viaje' }, cinematicas: [3] });
      expect([...hitosDe(porUnLink, FORMA)]).toEqual(['capitulo-03']);
    });
  });

  describe('hitosNuevos', () => {
    it('sends only what the save reached for the first time', () => {
      const antes = partida({ cinematicas: [1] });
      const despues = partida({ cinematicas: [1, 2] });
      expect(hitosNuevos(antes, despues, FORMA)).toEqual(['capitulo-02']);
    });

    it('sends nothing when the save repeats a milestone', () => {
      const antes = partida({ cinematicas: [1], viaje: { concepto: 0, pagina: 0 } });
      const despues = partida({ cinematicas: [1], viaje: { concepto: 0, pagina: 1 } });
      expect(hitosNuevos(antes, despues, FORMA)).toEqual([]);
    });

    it('several at once go in journey order', () => {
      const despues = partida({ cinematicas: [13, 12, 2] });
      expect(hitosNuevos(PARTIDA_VACIA, despues, FORMA)).toEqual([
        'capitulo-02',
        'revelacion',
        'final',
      ]);
    });

    it('leaving the prologue for the journey does not send it again', () => {
      const antes = enElPrologo('anom-leyes');
      const despues = partida({ prologo: true, punto: { lugar: 'viaje' } });
      expect(hitosNuevos(antes, despues, FORMA)).toEqual([]);
    });

    it('a game erased and started again counts again', () => {
      const borrada = PARTIDA_VACIA;
      expect(hitosNuevos(borrada, enElPrologo('anom-que-pasa'), FORMA)).toEqual(['prologo']);
    });
  });

  it('the funnel goes in the order the journey is played', () => {
    expect(hitosDelRecorrido(FORMA)).toEqual([
      'prologo',
      'manual',
      'capitulo-01',
      'capitulo-02',
      'capitulo-03',
      'revelacion',
      'final',
    ]);
  });

  describe('nombreDelEvento', () => {
    it('puts the answer after the milestone', () => {
      expect(nombreDelEvento('capitulo-03', 'experto')).toBe('capitulo-03/experto');
    });

    it('without an answer, or with one that is not ours, it says so', () => {
      expect(nombreDelEvento('final', null)).toBe('final/sin-respuesta');
      expect(nombreDelEvento('final', '<b>x</b>')).toBe('final/sin-respuesta');
    });
  });

  describe('respuestaNueva', () => {
    it('is the answer given in this visit', () => {
      expect(respuestaNueva(null, 'uso')).toBe('uso');
    });

    it('an answer from another visit, or none, is not sent', () => {
      expect(respuestaNueva('uso', 'uso')).toBeNull();
      expect(respuestaNueva(null, null)).toBeNull();
    });
  });

  it('time goes in ranges of minutes', () => {
    const min = 60_000;
    expect(tramoDeMinutos(0)).toBe('<2 min');
    expect(tramoDeMinutos(2 * min)).toBe('2-5 min');
    expect(tramoDeMinutos(14.9 * min)).toBe('5-15 min');
    expect(tramoDeMinutos(15 * min)).toBe('15-30 min');
    expect(tramoDeMinutos(90 * min)).toBe('30+ min');
  });

  describe('urlDeEvento', () => {
    const publicado = { host: HOST_PUBLICADO, automatizado: false };

    it('is the counter pixel, marked as an event', () => {
      const url = new URL(urlDeEvento(publicado, 'capitulo-03/experto', '5-15 min')!);
      expect(`${url.origin}${url.pathname}`).toBe(CONTADOR);
      expect(url.searchParams.get('p')).toBe('capitulo-03/experto');
      expect(url.searchParams.get('t')).toBe('5-15 min');
      expect(url.searchParams.get('e')).toBe('true');
    });

    it('is not sent from the dev server or a bot', () => {
      expect(urlDeEvento({ host: 'localhost', automatizado: false }, 'final/uso', '')).toBeNull();
      expect(urlDeEvento({ ...publicado, automatizado: true }, 'final/uso', '')).toBeNull();
    });
  });
});
