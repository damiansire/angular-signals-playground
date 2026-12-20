import { nombreDePagina } from '../libs/estadisticas';
import { PARTIDA_VACIA, type Partida } from '../libs/partida';
import { HOST_PUBLICADO } from '../libs/visitas';
import { CLAVE_EXPERIENCIA } from './aviso-auriculares/aviso-auriculares';
import { medirElRecorrido } from './estadisticas-del-recorrido';
import { CAPITULO_DE_CONCEPTO } from './viaje';

const FORMA = {
  puntosDelPrologo: [],
  capituloDeConcepto: CAPITULO_DE_CONCEPTO,
  cinematicaRevelacion: 13,
  cinematicaFinal: 12,
};
const pagina = (concepto: number, p: number): string =>
  nombreDePagina({ concepto, pagina: p }, FORMA)!;
const capitulo = (concepto: number): string =>
  `capitulo-${String(CAPITULO_DE_CONCEPTO[concepto]).padStart(2, '0')}`;

/** A page on the published site with a clock the test moves, and every pixel it asks for. */
function sitio(host = HOST_PUBLICADO) {
  const guardado = new Map<string, string>();
  const almacen = { getItem: (k: string) => guardado.get(k) ?? null };
  const pixeles: URL[] = [];
  let reloj = 0;
  let revisar: (() => void) | null = null;
  const doc = {
    location: { hostname: host },
    visibilityState: 'visible',
    defaultView: {
      navigator: { webdriver: false },
      performance: { now: () => reloj },
      setInterval: (fn: () => void) => {
        revisar = fn;
        return 1;
      },
      clearInterval: () => (revisar = null),
    },
    addEventListener: () => undefined,
    removeEventListener: () => undefined,
  };
  vi.stubGlobal(
    'Image',
    class {
      set src(url: string) {
        pixeles.push(new URL(url));
      }
    },
  );
  const medicion = medirElRecorrido(doc as unknown as Document, almacen);
  return {
    medicion,
    doc,
    contestar: (exp: string) => guardado.set(CLAVE_EXPERIENCIA, exp),
    pasar: (ms: number) => (reloj += ms),
    revisar: () => revisar?.(),
    hayReloj: () => revisar !== null,
    nombres: () => pixeles.map((u) => u.searchParams.get('p')),
    titulo: (p: string) =>
      pixeles.find((u) => u.searchParams.get('p') === p)?.searchParams.get('t'),
  };
}

/**
 * The notice lives in the chunk that reads the answer: in the app it cannot be answered before that
 * chunk is there, so the test waits for it too.
 */
const avisoCargado = (): Promise<unknown> =>
  import('./aviso-auriculares/aviso-auriculares').then(() => new Promise((r) => setTimeout(r)));

const con = (cambios: Partial<Partida>): Partida => ({ ...PARTIDA_VACIA, ...cambios });

describe('medirElRecorrido', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('a first visit: the answer, then each page, how long its challenge took, and the hint', async () => {
    const s = sitio();
    s.medicion.alCargar(PARTIDA_VACIA);
    await avisoCargado();
    s.contestar('nada');
    s.medicion.alPasarElAviso();
    const enLaPagina = con({ viaje: { concepto: 0, pagina: 0 } });
    s.medicion.alGuardar(PARTIDA_VACIA, enLaPagina);
    s.pasar(45_000);
    s.medicion.alGuardar(enLaPagina, { ...enLaPagina, establecidos: ['0/0'] });
    s.medicion.alAbrirPista({ concepto: 0, pagina: 0 });
    s.medicion.alMostrar({ concepto: 0, pagina: 0 });

    const p = pagina(0, 0);
    await vi.waitFor(() =>
      expect(s.nombres()).toEqual([
        'aviso/nada',
        `${capitulo(0)}/nada`,
        `pagina-${p}/nada`,
        `resuelto-${p}/nada`,
        `pista-${p}/nada`,
        `mostrame-${p}/nada`,
      ]),
    );
    expect(s.titulo(`resuelto-${p}/nada`)).toBe('30-60 s');
  });

  it('coming back counts where it picks up, and only pages past the furthest one', async () => {
    const s = sitio();
    s.contestar('uso');
    const guardada = con({
      cinematicas: [CAPITULO_DE_CONCEPTO[1]],
      viaje: { concepto: 1, pagina: 2 },
    });
    s.medicion.alCargar(guardada);
    const atras = con({ ...guardada, viaje: { concepto: 1, pagina: 1 } });
    s.medicion.alGuardar(guardada, atras);
    const otraVez = con({ ...guardada, viaje: { concepto: 1, pagina: 2 } });
    s.medicion.alGuardar(atras, otraVez);
    s.medicion.alGuardar(otraVez, con({ ...guardada, viaje: { concepto: 1, pagina: 3 } }));

    await vi.waitFor(() =>
      expect(s.nombres()).toEqual([`vuelve-${capitulo(1)}/uso`, `pagina-${pagina(1, 3)}/uso`]),
    );
  });

  it('counts the minutes the page is visible, not the ones it sits in the background', async () => {
    const s = sitio();
    s.pasar(2.5 * 60_000);
    s.revisar();
    s.doc.visibilityState = 'hidden';
    s.revisar();
    s.pasar(20 * 60_000);
    s.revisar();
    s.doc.visibilityState = 'visible';
    s.revisar();
    s.pasar(3 * 60_000);
    s.revisar();

    await vi.waitFor(() =>
      expect(s.nombres()).toEqual(['visible-02-min/sin-respuesta', 'visible-05-min/sin-respuesta']),
    );
  });

  it('off the published site the clock does not start and nothing is sent', async () => {
    const s = sitio('localhost');
    s.contestar('experto');
    s.medicion.alPasarElAviso();
    s.medicion.alGuardar(PARTIDA_VACIA, con({ viaje: { concepto: 0, pagina: 0 } }));
    await new Promise((r) => setTimeout(r, 50));
    expect(s.hayReloj()).toBe(false);
    expect(s.nombres()).toEqual([]);
  });
});
