import {
  CLAVE_EMISORAS,
  crearMusicaDeFondo,
  emisoraGuardada,
  momentoDelArco,
  momentoDelPrologo,
  type EmisorasDeMomento,
  type MomentoMusical,
} from './musica-de-fondo';
import type { PistaGrabada } from './musica-grabada';
import { MUSICA_EMISORAS } from './musica-emisoras';
import { GUION } from './prologo-guion';
import { ETAPAS_DEL_VIAJE } from './viaje';

function almacen(inicial: Record<string, string> = {}) {
  const datos = new Map(Object.entries(inicial));
  return {
    getItem: (k: string) => datos.get(k) ?? null,
    setItem: (k: string, v: string) => void datos.set(k, v),
  };
}

const emisora = (id: string) => ({ id, nombre: id, ruta: `musica/${id}.mp3`, desde: 1, hasta: 50 });
const momento = (...ids: string[]): EmisorasDeMomento => ({
  volumen: 0.3,
  emisoras: ids.map(emisora),
});
const EMISORAS: Record<MomentoMusical, EmisorasDeMomento> = {
  colina: momento('colina-a', 'colina-c'),
  despedida: momento('despedida-c'),
  casa: momento('casa-a'),
  anomalia: momento('anomalia-a'),
  caos: momento('caos-a'),
  voz: momento('voz-a'),
  armonia: momento('armonia-a'),
  revelacion: momento('revelacion-a'),
  manual: momento('manual-b', 'manual-a', 'manual-c'),
  arco1: momento('arco1-c'),
  arco2: momento('arco2-c'),
  arco3: momento('arco3-a'),
  salida: momento('salida-a'),
  nieve: momento('nieve-b'),
};

/** Records what was played and what was switched off, instead of touching Web Audio. */
function grabadora() {
  const sonando: string[] = [];
  const apagadas: string[] = [];
  const tocar = (_s: unknown, pista: PistaGrabada) => {
    sonando.push(pista.ruta);
    return { apagar: () => void apagadas.push(pista.ruta) };
  };
  return { sonando, apagadas, tocar };
}

describe('musica de fondo', () => {
  it('plays the station Damian picked unless the player chose another', () => {
    const g = grabadora();
    crearMusicaDeFondo(() => null, EMISORAS, almacen(), g.tocar).tocar('manual');
    expect(g.sonando).toEqual(['musica/manual-b.mp3']);

    const h = grabadora();
    const guardado = almacen({ [CLAVE_EMISORAS]: JSON.stringify({ manual: 2 }) });
    crearMusicaDeFondo(() => null, EMISORAS, guardado, h.tocar).tocar('manual');
    expect(h.sonando).toEqual(['musica/manual-c.mp3']);
  });

  it('ignores a saved station that no longer exists, and broken storage', () => {
    expect(emisoraGuardada(almacen({ [CLAVE_EMISORAS]: '{"colina":7}' }), 'colina', 2)).toBe(0);
    expect(emisoraGuardada(almacen({ [CLAVE_EMISORAS]: 'no es json' }), 'colina', 2)).toBe(0);
    expect(emisoraGuardada(null, 'colina', 2)).toBe(0);
  });

  it('does not restart a moment that is already playing, and crossfades to a new one', () => {
    const g = grabadora();
    const musica = crearMusicaDeFondo(() => null, EMISORAS, almacen(), g.tocar);
    musica.tocar('arco1');
    musica.tocar('arco1');
    musica.tocar('arco2');
    expect(g.sonando).toEqual(['musica/arco1-c.mp3', 'musica/arco2-c.mp3']);
    expect(g.apagadas).toEqual(['musica/arco1-c.mp3']);
  });

  it('lets a scene release only its own music', () => {
    const g = grabadora();
    const musica = crearMusicaDeFondo(() => null, EMISORAS, almacen(), g.tocar);
    musica.tocar('colina');
    musica.tocar('manual');
    musica.soltar('colina');
    expect(g.apagadas).toEqual(['musica/colina-a.mp3']);
    expect(musica.enLaRadio()?.momento).toBe('manual');
    musica.soltar('manual');
    expect(musica.enLaRadio()).toBeNull();
  });

  it('changes station round the dial, remembers it per moment, and says what is on', () => {
    const g = grabadora();
    const guardado = almacen();
    const musica = crearMusicaDeFondo(() => null, EMISORAS, guardado, g.tocar);
    musica.tocar('colina');
    musica.cambiarEmisora();
    expect(musica.enLaRadio()).toEqual({
      momento: 'colina',
      indice: 1,
      total: 2,
      nombre: 'colina-c',
    });
    musica.cambiarEmisora();
    expect(g.sonando).toEqual([
      'musica/colina-a.mp3',
      'musica/colina-c.mp3',
      'musica/colina-a.mp3',
    ]);
    musica.cambiarEmisora();
    expect(JSON.parse(guardado.getItem(CLAVE_EMISORAS)!)).toEqual({ colina: 1 });
    expect(emisoraGuardada(guardado, 'manual', 3)).toBe(0);
  });

  it('with nothing playing, the radio has nothing to change', () => {
    const g = grabadora();
    const musica = crearMusicaDeFondo(() => null, EMISORAS, almacen(), g.tocar);
    musica.cambiarEmisora();
    expect(g.sonando).toEqual([]);
  });

  it('downloads ahead the station a moment would play, without playing it', () => {
    const g = grabadora();
    const pedidas: string[] = [];
    const guardado = almacen({ [CLAVE_EMISORAS]: JSON.stringify({ colina: 1 }) });
    const musica = crearMusicaDeFondo(
      () => null,
      EMISORAS,
      guardado,
      g.tocar,
      (_s, ruta) => pedidas.push(ruta),
    );
    musica.precargar('colina');
    expect(pedidas).toEqual(['musica/colina-c.mp3']);
    expect(g.sonando).toEqual([]);
  });

  it('gives every stage of the journey the theme of its arc', () => {
    const momentos = ETAPAS_DEL_VIAJE.map((e) => momentoDelArco(e.arco));
    expect(momentos.slice(0, 4).every((m) => m === 'arco1')).toBe(true);
    expect(momentos.slice(4, 8).every((m) => m === 'arco2')).toBe(true);
    expect(momentos.slice(8).every((m) => m === 'arco3')).toBe(true);
  });

  it('gives every line of the prologue the music of its stretch, in story order', () => {
    const momentos = GUION.map((l) => momentoDelPrologo(l.id));
    expect(momentos.filter((m) => m === null)).toEqual([]);
    expect(momentos[0]).toBe('casa');
    expect(momentos.at(-1)).toBe('armonia');
    // The stretches come one after the other and never come back: the music does not jump around.
    const orden = momentos.filter((m, i) => m !== momentos[i - 1]);
    expect(orden).toEqual(['casa', 'anomalia', 'caos', 'voz', 'armonia']);
  });

  it('every moment of the app has stations whose loop fits inside its file', () => {
    for (const { volumen, emisoras } of Object.values(MUSICA_EMISORAS)) {
      expect(emisoras.length).toBeGreaterThan(0);
      expect(volumen).toBeGreaterThan(0);
      expect(volumen).toBeLessThan(1);
      for (const e of emisoras) {
        expect(e.ruta).toMatch(/^musica\/[\w-]+\.[0-9a-f]{8}\.mp3$/);
        expect(e.desde).toBeGreaterThan(0);
        expect(e.hasta - e.desde).toBeGreaterThan(30);
      }
    }
  });
});
