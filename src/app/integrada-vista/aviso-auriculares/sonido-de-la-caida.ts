import { sonido, type SalidaDeAudio } from '../../libs/sonido';
import { ALBA_MS } from '../inicio-angie';
import { ENTRA_UN_MOMENTO } from '../musica-de-fondo';
import {
  CHOQUE_MS,
  NUBES_DEL_PASO,
  SE_VUELVE_LUZ_MS,
  vueloDeLaCaida,
  type CuadroDeLaCaida,
  type EscenarioDeLaCaida,
} from './aviso-auriculares';
import { bufferDeEfecto, tocarEfecto, volumenDeEfecto } from '../efectos-grabados';

/**
 * What Angie's fall sounds like (docs/sonido.md, «La caída de Angie»). The hits and the wind are
 * recorded CC0 effects (ADR 0036), with the synthesized ones as fallback, and everything hangs from
 * the fall's own clock, not from the audio clock: that clock holds back on a heavy
 * frame, and a sound scheduled ahead would run on without the picture. So the hits sound once,
 * when the clock goes past them, and what lasts (the space, the star's whistle, the wind of the
 * clouds) is read from the frame being drawn, like the drawing.
 *
 * It stays in the notes the two ends share: the test of the headphones is in D major, the hill's
 * theme in D minor, and D, E, G and A belong to both.
 */

export type GolpeDeLaCaida =
  | { readonly t: number; readonly cual: 'aplasta' | 'salta' | 'luz' | 'choque' }
  | { readonly t: number; readonly cual: 'chispa'; readonly i: number };

/** The star's sparkles, one every this many ms while it flies. */
export const CADA_CHISPA_MS = 260;
const PRIMERA_CHISPA_MS = 750;
const ULTIMA_CHISPA_MS = CHOQUE_MS - 100;

/** The hits of the fall, in order, in ms of its clock. */
export const GOLPES_DE_LA_CAIDA: readonly GolpeDeLaCaida[] = [
  { t: 0, cual: 'aplasta' },
  { t: 250, cual: 'salta' },
  { t: SE_VUELVE_LUZ_MS - 80, cual: 'luz' },
  ...Array.from(
    { length: Math.ceil((ULTIMA_CHISPA_MS - PRIMERA_CHISPA_MS) / CADA_CHISPA_MS) },
    (_, i) => ({ t: PRIMERA_CHISPA_MS + i * CADA_CHISPA_MS, cual: 'chispa' as const, i }),
  ),
  { t: CHOQUE_MS, cual: 'choque' },
];

/**
 * The hits the clock went past from `antes` (already heard) to `ahora`. Each one sounds once, also
 * when a heavy frame goes past several, and never earlier than its moment.
 */
export function golpesQuePasan(antes: number, ahora: number): GolpeDeLaCaida[] {
  return GOLPES_DE_LA_CAIDA.filter((g) => g.t > antes && g.t <= ahora);
}

const D = { re3: 146.83, la3: 220, re4: 293.66, mi4: 329.63, la4: 440 } as const;
/** The sparkles' notes, two octaves up: D, E, G and A. */
const NOTAS_DE_CHISPA = [1174.66, 1318.51, 1567.98, 1760, 2349.32, 2637.02] as const;

/** The note of the `i`-th sparkle: scattered, but the same on every visit. */
export function notaDeChispa(i: number): number {
  let s = 3;
  for (let k = 0; k <= i; k++) s = (s * 48271) % 2147483647;
  return NOTAS_DE_CHISPA[s % NOTAS_DE_CHISPA.length];
}

export interface VientoDeNube {
  readonly volumen: number;
  /** The band of the noise, in Hz: it opens as the cloud comes close. */
  readonly corte: number;
  readonly paneo: number;
}

/** What lasts, at one moment of the fall. Volumes on top of the common output. */
export interface MezclaDeLaCaida {
  /** The open fifth of space. */
  readonly fondo: number;
  readonly silbido: { readonly hz: number; readonly volumen: number; readonly paneo: number };
  /** One wind per cloud the camera goes through. */
  readonly viento: readonly VientoDeNube[];
}

const entre01 = (v: number): number => Math.min(1, Math.max(0, v));
const tramo = (t: number, a: number, b: number): number => entre01((t - a) / (b - a));
const suave = (v: number): number => 0.5 - 0.5 * Math.cos(Math.PI * v);
const acelera = (v: number): number => v * v;
const frena = (v: number): number => 1 - (1 - v) * (1 - v);
const enEscala = (a: number, b: number, v: number): number => a * (b / a) ** v;

/** Not all the way to one ear: 100% in one ear feels like a broken headphone. */
const PANEO_MAXIMO = 0.8;

/** Where something on screen sounds, from the left ear (-) to the right one (+). */
export function paneoEn(x: number, ancho: number): number {
  return Math.max(-PANEO_MAXIMO, Math.min(PANEO_MAXIMO, (2 * x) / ancho - 1));
}

const FONDO = 0.03;
const SILBIDO = 0.012;
const VIENTO = 0.26;
/** The star rises from A to D, and falls from that D down to A. */
const SILBA_DESDE = 880;
const SILBA_ARRIBA = 1174.66;
const SILBA_ABAJO = 440;

/** What lasts at `t`, read from the frame drawn at that moment. All of it is silent at the crash. */
export function mezclaDeLaCaida(
  t: number,
  cuadro: CuadroDeLaCaida,
  e: EscenarioDeLaCaida,
): MezclaDeLaCaida {
  // On the flight's clock, as the frame was drawn: through the clouds both slow down together.
  const v = vueloDeLaCaida(t);
  const choque = vueloDeLaCaida(CHOQUE_MS);
  // The notice is gone at the crash, clouds and all: what lasts leaves just before it.
  const queda = 1 - tramo(v, choque - 120, choque);
  const cae = tramo(v, 1700, choque);
  const hz =
    v < 1700
      ? enEscala(SILBA_DESDE, SILBA_ARRIBA, frena(tramo(v, SE_VUELVE_LUZ_MS, 1700)))
      : // The same ease as the star's fall (`dondeVaLaEstrella`): the whistle goes down with it.
        enEscala(SILBA_ARRIBA, SILBA_ABAJO, 0.5 * acelera(cae) + 0.5 * suave(cae));
  const radio = Math.hypot(e.ancho / 2, e.alto / 2);
  return {
    fondo: FONDO * tramo(v, 700, 1700) * (1 - tramo(v, 3400, choque)),
    silbido: {
      hz,
      volumen: SILBIDO * tramo(v, SE_VUELVE_LUZ_MS, 900) * (1 - tramo(v, choque - 400, choque)),
      paneo: paneoEn(cuadro.estrella.x, e.ancho),
    },
    viento: cuadro.nubes.map((n) => {
      const dx = n.x - e.ancho / 2;
      const dy = n.y - e.alto / 2;
      // A cloud far from the middle of the screen is one passing close: louder and brighter.
      const cerca = entre01(Math.hypot(dx, dy) / radio);
      return {
        volumen: VIENTO * n.opacidad * Math.min(1, 0.3 + cerca) * queda,
        corte: enEscala(350, 1800, cerca),
        // From the side it leaves by, from the start: they are born near the middle, and following
        // their place on screen they only opened to the sides once they were fading.
        paneo: dx || dy ? (PANEO_MAXIMO * dx) / Math.hypot(dx, dy) : 0,
      };
    }),
  };
}

/**
 * The morning: a D-E-A chord, neither major nor minor, that grows with the sun, and a music box
 * when it is up. It stays until the hill's theme comes in, and leaves over the time that theme takes
 * to come in, so the two cross without a gap.
 */
export const AMANECER = {
  sube: ALBA_MS / 1000,
  volumen: 0.035,
  acorde: [
    { hz: D.re3, onda: 'sine', peso: 1 },
    { hz: D.la3, onda: 'sine', peso: 1 },
    { hz: D.re4, onda: 'triangle', peso: 0.35 },
    { hz: D.mi4, onda: 'triangle', peso: 0.35 },
    { hz: D.la4, onda: 'triangle', peso: 0.35 },
  ],
  /** The music box when the sun is up: seconds from the crash. */
  cajita: [
    { t: 1.2, hz: 440 },
    { t: 1.38, hz: 587.33 },
    { t: 1.56, hz: 659.25 },
  ],
  seVa: ENTRA_UN_MOMENTO,
} as const satisfies {
  sube: number;
  volumen: number;
  acorde: readonly { hz: number; onda: OscillatorType; peso: number }[];
  cajita: readonly { t: number; hz: number }[];
  seVa: number;
};

export interface SonidoDeLaCaida {
  /**
   * The fall is at `t`, drawn as `cuadro`: the hits it went past sound once, and what lasts follows
   * the frame. Without sound nothing plays, and a hit that went by is not played late.
   */
  oir(t: number, cuadro: CuadroDeLaCaida, e: EscenarioDeLaCaida): void;
  /** The hill's theme is coming in: the morning leaves under it. */
  soltar(): void;
  /** Everything stops at once, in a quick fade: the notice is gone. */
  callar(): void;
}

/** A tiny fade on every value set by a frame, so a frame's step is not heard as a click. */
const SIGUE_AL_CUADRO = 0.02;

export function crearSonidoDeLaCaida(
  salida: () => SalidaDeAudio | null,
  salidaDeEfectos: () => SalidaDeAudio | null = () => sonido().salidaDeEfectos(),
): SonidoDeLaCaida {
  let oido = -Infinity;
  let voces: Voces | null = null;
  let amanecer: { gain: GainNode; fuentes: AudioScheduledSourceNode[] } | null = null;
  const sueltas = new Set<AudioScheduledSourceNode>();
  let roto = false;

  /** Nothing here may break the fall: a failure only leaves it silent. */
  const aSalvo = (fn: () => void): void => {
    if (roto) return;
    try {
      fn();
    } catch {
      roto = true;
    }
  };

  const fuente = <T extends AudioScheduledSourceNode>(f: T, desde: number, hasta: number): T => {
    f.start(desde);
    f.stop(hasta);
    sueltas.add(f);
    f.onended = () => sueltas.delete(f);
    return f;
  };

  const tono = (
    s: SalidaDeAudio,
    hz: number,
    onda: OscillatorType,
    desde: number,
    hasta: number,
  ): OscillatorNode => {
    const o = s.ctx.createOscillator();
    o.type = onda;
    o.frequency.setValueAtTime(hz, desde);
    return fuente(o, desde, hasta + 0.05);
  };

  /** A gain that rises in `sube` and dies out by `hasta`. */
  const golpe = (
    s: SalidaDeAudio,
    desde: number,
    sube: number,
    volumen: number,
    hasta: number,
  ): GainNode => {
    const g = s.ctx.createGain();
    g.gain.setValueAtTime(0, desde);
    g.gain.linearRampToValueAtTime(volumen, desde + sube);
    g.gain.exponentialRampToValueAtTime(0.0001, hasta);
    return g;
  };

  const paneado = (s: SalidaDeAudio, paneo: number): AudioNode => {
    if (typeof s.ctx.createStereoPanner !== 'function') return s.salida;
    const p = s.ctx.createStereoPanner();
    p.pan.value = paneo;
    p.connect(s.salida);
    return p;
  };

  /** The music box of the test of the headphones: the same timbre, so it is the same world. */
  const cajita = (
    s: SalidaDeAudio,
    hz: number,
    desde: number,
    dura: number,
    volumen: number,
    paneo = 0,
  ): void => {
    const env = golpe(s, desde, 0.006, volumen, desde + dura);
    env.connect(paneado(s, paneo));
    for (const [mul, amp] of [
      [1, 1],
      [2, 0.35],
      [3, 0.12],
    ] as const) {
      const g = s.ctx.createGain();
      g.gain.value = amp;
      tono(s, hz * mul, 'sine', desde, desde + dura)
        .connect(g)
        .connect(env);
    }
  };

  const ruido = (s: SalidaDeAudio, desde: number, hasta: number): AudioBufferSourceNode => {
    const f = s.ctx.createBufferSource();
    f.buffer = ruidoBlanco(s.ctx);
    f.loop = true;
    return fuente(f, desde, hasta + 0.05);
  };

  const filtro = (s: SalidaDeAudio, tipo: BiquadFilterType, hz: number): BiquadFilterNode => {
    const f = s.ctx.createBiquadFilter();
    f.type = tipo;
    f.frequency.value = hz;
    return f;
  };

  function sonarGolpe(
    s: SalidaDeAudio,
    g: GolpeDeLaCaida,
    cuadro: CuadroDeLaCaida,
    e: EscenarioDeLaCaida,
  ): void {
    const ahora = s.ctx.currentTime + 0.01;
    switch (g.cual) {
      case 'aplasta': {
        if (tocarEfecto('aplasta', {}, s)) break;
        const o = tono(s, 170, 'sine', ahora, ahora + 0.16);
        o.frequency.exponentialRampToValueAtTime(110, ahora + 0.14);
        o.connect(golpe(s, ahora, 0.01, 0.12, ahora + 0.16)).connect(s.salida);
        break;
      }
      case 'salta': {
        if (tocarEfecto('salta', {}, s)) break;
        const o = tono(s, D.re4, 'triangle', ahora, ahora + 0.37);
        o.frequency.exponentialRampToValueAtTime(587.33, ahora + 0.33);
        o.connect(golpe(s, ahora, 0.02, 0.05, ahora + 0.37)).connect(s.salida);
        break;
      }
      case 'luz': {
        if (tocarEfecto('brillo', {}, s)) break;
        [587.33, 880, 1174.66, 1318.51, 1760].forEach((hz, i) =>
          cajita(s, hz, ahora + 0.03 + i * 0.05, 1.1, 0.045),
        );
        const brillo = s.ctx.createGain();
        brillo.gain.setValueAtTime(0, ahora);
        brillo.gain.linearRampToValueAtTime(0.06, ahora + 0.12);
        brillo.gain.linearRampToValueAtTime(0, ahora + 0.5);
        ruido(s, ahora, ahora + 0.5)
          .connect(filtro(s, 'highpass', 4000))
          .connect(brillo)
          .connect(s.salida);
        break;
      }
      case 'chispa': {
        const paneo = paneoEn(cuadro.estrella.x, e.ancho);
        // The sparkles climb the same notes as before: the recording is pitched to each one.
        const tono = Math.sqrt(notaDeChispa(g.i) / notaDeChispa(0));
        if (!tocarEfecto('chispa', { paneo, tono }, s))
          cajita(s, notaDeChispa(g.i), ahora, 0.45, 0.018, paneo);
        break;
      }
      case 'choque':
        chocar(s, ahora);
        break;
    }
  }

  function chocar(s: SalidaDeAudio, ahora: number): void {
    // The thud is recorded; the chord that rings after it and the dawn stay the fall's own.
    if (!tocarEfecto('aterriza', {}, s)) {
      const o = tono(s, 110, 'sine', ahora, ahora + 0.45);
      o.frequency.exponentialRampToValueAtTime(42, ahora + 0.4);
      o.connect(golpe(s, ahora, 0.005, 0.22, ahora + 0.45)).connect(s.salida);
      ruido(s, ahora, ahora + 0.3)
        .connect(filtro(s, 'lowpass', 1100))
        .connect(golpe(s, ahora, 0.004, 0.09, ahora + 0.3))
        .connect(s.salida);
    }
    [587.33, 880, 1174.66].forEach((hz, i) => cajita(s, hz, ahora + 0.02 + i * 0.03, 2.6, 0.05));
    soltarVoces(0.15);
    amanecer = empezarElAmanecer(s, ahora);
  }

  function empezarElAmanecer(
    s: SalidaDeAudio,
    ahora: number,
  ): { gain: GainNode; fuentes: AudioScheduledSourceNode[] } {
    const gain = s.ctx.createGain();
    gain.gain.setValueAtTime(0, ahora);
    gain.gain.linearRampToValueAtTime(AMANECER.volumen, ahora + AMANECER.sube);
    gain.connect(s.salida);
    const fuentes = AMANECER.acorde.map(({ hz, onda, peso }) => {
      const o = s.ctx.createOscillator();
      o.type = onda;
      o.frequency.value = hz;
      const g = s.ctx.createGain();
      g.gain.value = peso;
      o.connect(g).connect(gain);
      o.start(ahora);
      return o;
    });
    for (const n of AMANECER.cajita) cajita(s, n.hz, ahora + n.t, 1.6, 0.035);
    return { gain, fuentes };
  }

  function crearVoces(s: SalidaDeAudio): Voces {
    const { ctx } = s;
    const ahora = ctx.currentTime;
    // The star's whistle and the clouds' wind are effects; the open fifth under them is the fall's music.
    const efectos = salidaDeEfectos()?.salida ?? s.salida;
    const fondo = ctx.createGain();
    fondo.gain.value = 0;
    fondo.connect(s.salida);
    const fuentes: AudioScheduledSourceNode[] = [];
    // The open fifth, with a slightly detuned D that makes it breathe.
    for (const [hz, onda, peso] of [
      [D.re3, 'sine', 1],
      [D.la3, 'sine', 1],
      [147.4, 'sine', 1],
      [D.re4, 'triangle', 0.3],
    ] as const) {
      const o = ctx.createOscillator();
      o.type = onda;
      o.frequency.value = hz;
      const g = ctx.createGain();
      g.gain.value = peso;
      o.connect(g).connect(fondo);
      fuentes.push(o);
    }

    const silbido = ctx.createOscillator();
    silbido.frequency.value = SILBA_DESDE;
    const vibrato = ctx.createOscillator();
    vibrato.frequency.value = 5.5;
    const ancho = ctx.createGain();
    ancho.gain.value = 6;
    vibrato.connect(ancho).connect(silbido.frequency);
    const silba = ctx.createGain();
    silba.gain.value = 0;
    const paneoDelSilbido =
      typeof ctx.createStereoPanner === 'function' ? ctx.createStereoPanner() : null;
    silbido.connect(silba).connect(paneoDelSilbido ?? efectos);
    paneoDelSilbido?.connect(efectos);
    fuentes.push(silbido, vibrato);

    const nubes = NUBES_DEL_PASO.map(() => {
      const banda = filtro(s, 'bandpass', 350);
      banda.Q.value = 0.8;
      const gain = ctx.createGain();
      gain.gain.value = 0;
      const paneo = typeof ctx.createStereoPanner === 'function' ? ctx.createStereoPanner() : null;
      const f = ctx.createBufferSource();
      // The recorded wind (ADR 0036) when it is ready; the filter and the pan still follow each cloud.
      const viento = bufferDeEfecto('viento', ctx);
      f.buffer = viento ?? ruidoBlanco(ctx);
      f.loop = true;
      const base = ctx.createGain();
      base.gain.value = viento ? volumenDeEfecto('viento') : 1;
      f.connect(base);
      base
        .connect(banda)
        .connect(gain)
        .connect(paneo ?? efectos);
      paneo?.connect(efectos);
      fuentes.push(f);
      return {
        banda,
        gain,
        paneo,
        base,
        fuente: f as AudioBufferSourceNode | null,
        grabado: viento !== null,
      };
    });

    for (const f of fuentes) f.start(ahora);
    return { fondo, silbido, silba, paneoDelSilbido, nubes, fuentes };
  }

  /**
   * The fall starts with the very tap that opens the audio, so the recorded wind is rarely ready
   * then: once it is, each cloud's noise is swapped for it, behind the same filter, gain and pan.
   */
  function grabarElViento(v: Voces, ahora: number): void {
    const nube = v.nubes.find((n) => !n.grabado);
    if (!nube) return;
    const ctx = nube.base.context;
    const viento = bufferDeEfecto('viento', ctx);
    if (!viento) return;
    v.nubes.forEach((n) => {
      if (n.grabado) return;
      const f = ctx.createBufferSource();
      f.buffer = viento;
      f.loop = true;
      n.base.gain.setValueAtTime(volumenDeEfecto('viento'), ahora);
      // A real wind is mostly low: through each cloud's narrow band it came out louder or softer by
      // the band, not by the cloud. A wide band lets the cloud's own volume and pan decide.
      n.banda.Q.setValueAtTime(0.25, ahora);
      f.connect(n.base);
      // All clouds from the same point of the loop: a recorded wind rises and falls, and clouds out of
      // step made a far cloud's gust louder than the near one, and the wind blew from the wrong side.
      f.start(ahora);
      n.fuente?.stop(ahora);
      n.fuente = f;
      n.grabado = true;
      sueltas.add(f);
    });
  }

  function seguir(v: Voces, m: MezclaDeLaCaida, ahora: number): void {
    grabarElViento(v, ahora);
    v.fondo.gain.setTargetAtTime(m.fondo, ahora, SIGUE_AL_CUADRO);
    v.silbido.frequency.setTargetAtTime(m.silbido.hz, ahora, SIGUE_AL_CUADRO);
    v.silba.gain.setTargetAtTime(m.silbido.volumen, ahora, SIGUE_AL_CUADRO);
    v.paneoDelSilbido?.pan.setTargetAtTime(m.silbido.paneo, ahora, SIGUE_AL_CUADRO);
    m.viento.forEach((n, i) => {
      const nube = v.nubes[i];
      if (!nube) return;
      nube.gain.gain.setTargetAtTime(n.volumen, ahora, SIGUE_AL_CUADRO);
      nube.banda.frequency.setTargetAtTime(n.corte, ahora, SIGUE_AL_CUADRO);
      nube.paneo?.pan.setTargetAtTime(n.paneo, ahora, SIGUE_AL_CUADRO);
    });
  }

  function soltarVoces(sale: number): void {
    const v = voces;
    voces = null;
    if (!v) return;
    aSalvo(() => {
      const ahora = v.fondo.context.currentTime;
      for (const g of [v.fondo, v.silba, ...v.nubes.map((n) => n.gain)]) {
        g.gain.cancelScheduledValues(ahora);
        g.gain.setTargetAtTime(0, ahora, sale / 4);
      }
      for (const f of v.fuentes) f.stop(ahora + sale + 0.05);
      for (const n of v.nubes) n.fuente?.stop(ahora + sale + 0.05);
    });
  }

  function soltarElAmanecer(sale: number): void {
    const a = amanecer;
    amanecer = null;
    if (!a) return;
    aSalvo(() => {
      const ahora = a.gain.context.currentTime;
      a.gain.gain.cancelScheduledValues(ahora);
      a.gain.gain.setValueAtTime(a.gain.gain.value, ahora);
      a.gain.gain.linearRampToValueAtTime(0, ahora + sale);
      for (const f of a.fuentes) f.stop(ahora + sale + 0.05);
    });
  }

  return {
    oir(t, cuadro, e) {
      const pasan = golpesQuePasan(oido, t);
      oido = Math.max(oido, t);
      const s = salida();
      if (!s) return;
      aSalvo(() => {
        if (t < CHOQUE_MS) {
          voces ??= crearVoces(s);
          seguir(voces, mezclaDeLaCaida(t, cuadro, e), s.ctx.currentTime);
        }
        for (const g of pasan) sonarGolpe(s, g, cuadro, e);
      });
    },
    soltar() {
      soltarElAmanecer(AMANECER.seVa);
    },
    callar() {
      soltarVoces(0.1);
      soltarElAmanecer(0.1);
      aSalvo(() => {
        for (const f of sueltas) f.stop();
      });
      sueltas.clear();
    },
  };
}

interface Voces {
  readonly fondo: GainNode;
  readonly silbido: OscillatorNode;
  readonly silba: GainNode;
  readonly paneoDelSilbido: StereoPannerNode | null;
  readonly nubes: readonly {
    readonly banda: BiquadFilterNode;
    readonly gain: GainNode;
    readonly paneo: StereoPannerNode | null;
    /** Between the source and the filter: where the recorded wind comes in. */
    readonly base: GainNode;
    fuente: AudioBufferSourceNode | null;
    grabado: boolean;
  }[];
  readonly fuentes: readonly AudioScheduledSourceNode[];
}

const ruidos = new WeakMap<BaseAudioContext, AudioBuffer>();

/** Two seconds of white noise, the same every time, made once per audio context. */
function ruidoBlanco(ctx: BaseAudioContext): AudioBuffer {
  let buffer = ruidos.get(ctx);
  if (!buffer) {
    buffer = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
    const datos = buffer.getChannelData(0);
    let s = 7;
    for (let i = 0; i < datos.length; i++) {
      s = (s * 16807) % 2147483647;
      datos[i] = s / 1073741823.5 - 1;
    }
    ruidos.set(ctx, buffer);
  }
  return buffer;
}
