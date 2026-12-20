import {
  comprasNuevas,
  dondeRetoma,
  type FormaDelRecorrido,
  hitosDe,
  hitosDelRecorrido,
  hitosNuevos,
  masAdelante,
  minutosCruzados,
  nombreDePagina,
  nombreDelEvento,
  resueltosNuevos,
  respuestaNueva,
  tramoDeMinutos,
  tramoDeSegundos,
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
  describe('nombreDePagina', () => {
    it('is the chapter and the page as the player reads them', () => {
      expect(nombreDePagina({ concepto: 2, pagina: 1 }, FORMA)).toBe('03-2');
    });

    it('the cinematic before the pages and the closing are not pages', () => {
      expect(nombreDePagina({ concepto: 0, pagina: -1 }, FORMA)).toBeNull();
      expect(nombreDePagina({ concepto: 3, pagina: 0 }, FORMA)).toBeNull();
    });
  });

  describe('masAdelante', () => {
    it('anything is ahead of nothing', () => {
      expect(masAdelante({ concepto: 0, pagina: 0 }, null)).toBe(true);
    });

    it('a later page or chapter is ahead; going back or staying is not', () => {
      const aca = { concepto: 1, pagina: 2 };
      expect(masAdelante({ concepto: 1, pagina: 3 }, aca)).toBe(true);
      expect(masAdelante({ concepto: 2, pagina: 0 }, aca)).toBe(true);
      expect(masAdelante({ concepto: 1, pagina: 2 }, aca)).toBe(false);
      expect(masAdelante({ concepto: 1, pagina: 1 }, aca)).toBe(false);
      expect(masAdelante({ concepto: 0, pagina: 5 }, aca)).toBe(false);
    });
  });

  describe('resueltosNuevos', () => {
    it('names the challenges the save solved for the first time', () => {
      const antes = partida({ establecidos: ['0/0'] });
      const despues = partida({ establecidos: ['0/0', '1/2'] });
      expect(resueltosNuevos(antes, despues, FORMA)).toEqual(['02-3']);
    });

    it('a challenge already solved is not sent again', () => {
      const ya = partida({ establecidos: ['0/0'] });
      expect(resueltosNuevos(ya, ya, FORMA)).toEqual([]);
    });
  });

  describe('comprasNuevas', () => {
    it('names only the pieces this save bought', () => {
      const antes = partida({ compradas: ['calco-rayo'] });
      const despues = partida({ compradas: ['calco-rayo', 'antena-plato'] });
      expect(comprasNuevas(antes, despues)).toEqual(['compra-antena-plato']);
      expect(comprasNuevas(despues, PARTIDA_VACIA)).toEqual([]);
    });
  });

  describe('dondeRetoma', () => {
    it('a first visit picks up nothing', () => {
      expect(dondeRetoma(PARTIDA_VACIA, FORMA)).toBeNull();
    });

    it('says the chapter of the saved place in the journey', () => {
      expect(dondeRetoma(partida({ viaje: { concepto: 1, pagina: 0 } }), FORMA)).toBe(
        'capitulo-02',
      );
      expect(dondeRetoma(partida({ viaje: { concepto: 3, pagina: -1 } }), FORMA)).toBe('cierre');
    });

    it('in the prologue, or in the journey without a page, it says so', () => {
      expect(dondeRetoma(enElPrologo('anom-rxjs'), FORMA)).toBe('prologo');
      expect(dondeRetoma(partida({ prologo: true, punto: { lugar: 'viaje' } }), FORMA)).toBe(
        'viaje',
      );
    });
  });

  it('a challenge takes ranges of seconds', () => {
    expect(tramoDeSegundos(10_000)).toBe('<30 s');
    expect(tramoDeSegundos(45_000)).toBe('30-60 s');
    expect(tramoDeSegundos(90_000)).toBe('1-2 min');
    expect(tramoDeSegundos(200_000)).toBe('2-5 min');
    expect(tramoDeSegundos(600_000)).toBe('5+ min');
  });

  describe('minutosCruzados', () => {
    const min = 60_000;

    it('sends each mark once, when it is crossed', () => {
      expect(minutosCruzados(1.9 * min, 2.1 * min)).toEqual(['visible-02-min']);
      expect(minutosCruzados(2.1 * min, 4 * min)).toEqual([]);
    });

    it('a late check, with timers slowed down, can cross several marks at once', () => {
      expect(minutosCruzados(0, 11 * min)).toEqual([
        'visible-02-min',
        'visible-05-min',
        'visible-10-min',
      ]);
    });
  });
});
