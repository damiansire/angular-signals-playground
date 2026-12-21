import { ALBA_MS } from '../inicio-angie';
import { ENTRA_UN_MOMENTO } from '../musica-de-fondo';
import {
  CHOQUE_MS,
  NUBES_DEL_PASO,
  SE_VUELVE_LUZ_MS,
  TIRON_MS,
  cuadroDeLaCaida,
  type EscenarioDeLaCaida,
} from './aviso-auriculares';
import {
  AMANECER,
  GOLPES_DE_LA_CAIDA,
  crearSonidoDeLaCaida,
  golpesQuePasan,
  mezclaDeLaCaida,
  notaDeChispa,
  paneoEn,
  type GolpeDeLaCaida,
} from './sonido-de-la-caida';
import { CLAVE_EFECTOS_DE_PRUEBA } from '../efectos-grabados';

const ancha: EscenarioDeLaCaida = {
  ancho: 1920,
  alto: 1080,
  angie: { x: 960, y: 421 },
  piedra: { x: 958, y: 837, ancho: 446 },
};

const mezcla = (t: number) => mezclaDeLaCaida(t, cuadroDeLaCaida(t, ancha), ancha);

/** Runs the fall's clock with frames of `pasos` ms, held back like the real one, and collects the hits. */
function oirLaCaida(pasos: readonly number[]): GolpeDeLaCaida[] {
  const oidos: GolpeDeLaCaida[] = [];
  let antes = -Infinity;
  let reloj = 0;
  let i = 0;
  while (reloj < CHOQUE_MS) {
    oidos.push(...golpesQuePasan(antes, reloj));
    antes = reloj;
    reloj = Math.min(CHOQUE_MS, reloj + Math.min(pasos[i++ % pasos.length], TIRON_MS));
  }
  oidos.push(...golpesQuePasan(antes, reloj));
  return oidos;
}

describe('el sonido de la caída de Angie', () => {
  it('pone los golpes en orden, del aplastarse al choque contra la piedra', () => {
    const tiempos = GOLPES_DE_LA_CAIDA.map((g) => g.t);
    expect(tiempos).toEqual([...tiempos].sort((a, b) => a - b));
    expect(GOLPES_DE_LA_CAIDA[0]).toEqual({ t: 0, cual: 'aplasta' });
    expect(GOLPES_DE_LA_CAIDA.at(-1)).toEqual({ t: CHOQUE_MS, cual: 'choque' });
    const luz = GOLPES_DE_LA_CAIDA.find((g) => g.cual === 'luz')!;
    expect(luz.t).toBeLessThan(SE_VUELVE_LUZ_MS);
  });

  it('las chispas acompañan a la estrella mientras vuela, no antes ni después', () => {
    const chispas = GOLPES_DE_LA_CAIDA.filter((g) => g.cual === 'chispa');
    expect(chispas.length).toBeGreaterThan(10);
    for (const c of chispas) {
      expect(c.t).toBeGreaterThan(SE_VUELVE_LUZ_MS);
      expect(c.t).toBeLessThan(CHOQUE_MS);
    }
  });

  it('cada golpe suena una sola vez, con cuadros parejos o con tirones', () => {
    const parejos = oirLaCaida([16.7]);
    const tirones = oirLaCaida([16.7, 300, 16.7, 16.7, 900, 33]);
    expect(parejos).toEqual(GOLPES_DE_LA_CAIDA);
    expect(tirones).toEqual(GOLPES_DE_LA_CAIDA);
  });

  it('un tirón no adelanta el sonido: el golpe espera a que el reloj de la caída llegue', () => {
    // A 900 ms frame only moves the clock TIRON_MS: the crash does not sound with it.
    expect(golpesQuePasan(CHOQUE_MS - 200, CHOQUE_MS - 200 + TIRON_MS)).not.toContainEqual(
      expect.objectContaining({ cual: 'choque' }),
    );
    expect(golpesQuePasan(CHOQUE_MS - 10, CHOQUE_MS)).toContainEqual({
      t: CHOQUE_MS,
      cual: 'choque',
    });
  });

  it('las chispas suenan en las notas que comparten la prueba (re mayor) y la colina (re menor)', () => {
    const reMiSolLa = new Set(['D', 'E', 'G', 'A']);
    const nombre = (hz: number): string =>
      ['A', 'A#', 'B', 'C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#'][
        ((Math.round(12 * Math.log2(hz / 440)) % 12) + 12) % 12
      ];
    const notas = Array.from({ length: 20 }, (_, i) => notaDeChispa(i));
    for (const hz of notas) expect(reMiSolLa).toContain(nombre(hz));
    expect(new Set(notas).size).toBeGreaterThan(2);
    expect(notaDeChispa(5)).toBe(notaDeChispa(5));
  });

  it('todo lo que dura entra y sale con fundido: callado al empezar y al chocar', () => {
    for (const t of [0, CHOQUE_MS]) {
      const m = mezcla(t);
      expect(m.fondo).toBe(0);
      expect(m.silbido.volumen).toBe(0);
      for (const v of m.viento) expect(v.volumen).toBe(0);
    }
    // No jumps from one frame to the next.
    for (let t = 0; t < CHOQUE_MS; t += 16) {
      const a = mezcla(t);
      const b = mezcla(t + 16);
      expect(Math.abs(b.fondo - a.fondo)).toBeLessThan(0.002);
      expect(Math.abs(b.silbido.volumen - a.silbido.volumen)).toBeLessThan(0.002);
    }
  });

  it('el espacio suena mientras se ve, y se va cuando llegan las nubes', () => {
    expect(mezcla(2500).fondo).toBeGreaterThan(0.02);
    expect(mezcla(600).fondo).toBe(0);
    expect(mezcla(4000).fondo).toBeLessThan(mezcla(3400).fondo);
  });

  it('la estrella silba hacia arriba al subir y baja con ella hasta la piedra', () => {
    expect(mezcla(1600).silbido.hz).toBeGreaterThan(mezcla(800).silbido.hz);
    let antes = mezcla(1700).silbido.hz;
    for (let t = 1750; t <= CHOQUE_MS; t += 50) {
      const hz = mezcla(t).silbido.hz;
      expect(hz).toBeLessThanOrEqual(antes);
      antes = hz;
    }
    expect(antes).toBeCloseTo(440, 0);
  });

  it('el silbido suena del lado de la pantalla donde está la estrella', () => {
    const t = 2500;
    const c = cuadroDeLaCaida(t, ancha);
    expect(Math.sign(mezcla(t).silbido.paneo)).toBe(Math.sign(c.estrella.x - ancha.ancho / 2));
    expect(paneoEn(0, 1000)).toBe(-0.8);
    expect(paneoEn(1000, 1000)).toBe(0.8);
    expect(paneoEn(500, 1000)).toBe(0);
  });

  it('cada nube sopla solo mientras pasa, del lado por donde pasa', () => {
    expect(mezcla(3000).viento.every((v) => v.volumen === 0)).toBe(true);
    const soplos = NUBES_DEL_PASO.map((_, i) => {
      let fuerte = { entra: Infinity, volumen: 0, paneo: 0 };
      for (let t = 3400; t < CHOQUE_MS; t += 10) {
        const v = mezcla(t).viento[i];
        if (v.volumen > 0) fuerte.entra = Math.min(fuerte.entra, t);
        if (v.volumen > fuerte.volumen) fuerte = { ...fuerte, volumen: v.volumen, paneo: v.paneo };
      }
      return fuerte;
    });
    soplos.forEach((s, i) => {
      expect(s.volumen).toBeGreaterThan(0.03);
      const [x] = NUBES_DEL_PASO[i];
      if (Math.abs(x) > 100) expect(Math.sign(s.paneo)).toBe(Math.sign(x));
    });
    // They come in one after the other.
    const cuando = soplos.map((s) => s.entra);
    expect(cuando).toEqual([...cuando].sort((a, b) => a - b));
  });

  it('lo que dura queda bajo su techo, debajo de los golpes', () => {
    for (let t = 0; t <= CHOQUE_MS; t += 25) {
      const m = mezcla(t);
      expect(m.fondo).toBeLessThanOrEqual(0.03);
      expect(m.silbido.volumen).toBeLessThanOrEqual(0.012);
      for (const v of m.viento) expect(v.volumen).toBeLessThanOrEqual(0.26);
    }
  });

  it('el amanecer crece con el sol y se va mientras entra la música de la colina', () => {
    expect(AMANECER.sube).toBe(ALBA_MS / 1000);
    expect(AMANECER.seVa).toBe(ENTRA_UN_MOMENTO);
    for (const n of AMANECER.cajita) expect(n.t).toBeLessThan(AMANECER.sube);
  });

  it('sin sonido no suena nada y no tira', () => {
    const caida = crearSonidoDeLaCaida(() => null);
    expect(() => {
      for (let t = 0; t <= CHOQUE_MS; t += 50) caida.oir(t, cuadroDeLaCaida(t, ancha), ancha);
      caida.soltar();
      caida.callar();
    }).not.toThrow();
  });
});

describe('la caída renderizada sin conexión, con el Web Audio de verdad', () => {
  // The render measures the fall's synthesized hits: the recorded ones (ADR 0036) are louder and pan
  // with the star, and would drown the clouds it listens for. Pointing them at a file that does not
  // exist leaves each hit on its fallback; the recorded wind still comes in.
  beforeAll(() => {
    const ninguno = 'efectos/no-existe.mp3';
    localStorage.setItem(
      CLAVE_EFECTOS_DE_PRUEBA,
      JSON.stringify({
        aplasta: ninguno,
        salta: ninguno,
        brillo: ninguno,
        chispa: ninguno,
        aterriza: ninguno,
      }),
    );
  });
  afterAll(() => localStorage.removeItem(CLAVE_EFECTOS_DE_PRUEBA));

  const MUESTRAS = 16000;

  /**
   * Renders the fall offline with a frame every 25 ms of audio. Each frame moves the fall's clock
   * `avance` ms: 25 is a smooth fall, less is one held back by heavy frames.
   */
  async function renderizar(avance = 25) {
    const cuadros = Math.ceil(CHOQUE_MS / avance) + 1;
    const segundos = (cuadros * 25) / 1000 + 0.5;
    const ctx = new OfflineAudioContext(2, Math.ceil(MUESTRAS * segundos), MUESTRAS);
    const salida = ctx.createGain();
    salida.connect(ctx.destination);
    // The effects go to the same offline output: left to the app's bus, they would play in whatever
    // real context an earlier test opened, and this render would hear silence.
    const offline = { ctx: ctx as unknown as AudioContext, salida };
    const caida = crearSonidoDeLaCaida(
      () => offline,
      () => offline,
    );
    for (let i = 0; i < cuadros; i++) {
      const t = Math.min(CHOQUE_MS, i * avance);
      void ctx.suspend((i * 25) / 1000).then(() => {
        caida.oir(t, cuadroDeLaCaida(t, ancha), ancha);
        void ctx.resume();
      });
    }
    const audio = await ctx.startRendering();
    const L = audio.getChannelData(0);
    const R = audio.getChannelData(1);
    /** RMS of each ear over 50 ms from `s` seconds. */
    const oidos = (s: number) => {
      const a = Math.round(s * MUESTRAS);
      const b = Math.round((s + 0.05) * MUESTRAS);
      let l = 0;
      let r = 0;
      for (let i = a; i < b; i++) {
        l += L[i] ** 2;
        r += R[i] ** 2;
      }
      return { l: Math.sqrt(l / (b - a)), r: Math.sqrt(r / (b - a)) };
    };
    const fuerte = (desde: number, hasta: number) => {
      let mejor = { s: desde, v: 0 };
      for (let s = desde; s < hasta; s += 0.025) {
        const { l, r } = oidos(s);
        if (l + r > mejor.v) mejor = { s, v: l + r };
      }
      return mejor;
    };
    return { oidos, fuerte, segundos };
  }

  it('el choque es lo más fuerte de la caída y suena cuando el reloj llega a la piedra', async () => {
    const parejo = await renderizar(25);
    const choque = parejo.fuerte(0, parejo.segundos - 0.1);
    expect(choque.s).toBeGreaterThan(CHOQUE_MS / 1000 - 0.05);
    expect(choque.s).toBeLessThan(CHOQUE_MS / 1000 + 0.1);
  });

  it('con cuadros que tardan, el sonido espera a la caída en vez de adelantarse', async () => {
    // The clock moves half as fast as the audio: the crash comes at twice its time.
    const lento = await renderizar(12.5);
    const choque = lento.fuerte(0, lento.segundos - 0.1);
    expect(choque.s).toBeGreaterThan((2 * CHOQUE_MS) / 1000 - 0.05);
    expect(choque.s).toBeLessThan((2 * CHOQUE_MS) / 1000 + 0.1);
  });

  it('cada nube se oye del lado por donde se va', async () => {
    const { oidos } = await renderizar(25);
    NUBES_DEL_PASO.forEach(([x], i) => {
      if (Math.abs(x) < 400) return;
      let pico = { t: 0, volumen: 0 };
      for (let t = 3400; t < CHOQUE_MS - 100; t += 10) {
        const v = mezcla(t).viento[i].volumen;
        if (v > pico.volumen) pico = { t, volumen: v };
      }
      const { l, r } = oidos(pico.t / 1000);
      expect(Math.sign(r - l)).toBe(Math.sign(x));
    });
  });
});
