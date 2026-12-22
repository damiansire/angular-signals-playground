import type { SalidaDeAudio } from '../../libs/sonido';
import { azar } from '../haces-de-luz';

/**
 * La prueba de auriculares que suena al activar el sonido: una cajita de música primero en el oído
 * izquierdo, después en el derecho y al final en los dos. Con auriculares se oye moverse de lado a
 * lado, y eso es lo que dice que están bien puestos; el dibujo enciende cada copa cuando le toca.
 */

export type Lado = 'izquierda' | 'derecha' | 'ambos';

export interface NotaDePrueba {
  /** Desde el toque, en segundos. */
  readonly t: number;
  readonly hz: number;
  readonly lado: Lado;
  /** Cuánto tarda en apagarse, en segundos. */
  readonly dura: number;
  readonly volumen: number;
}

/** No del todo a un lado: el 100% en un solo oído se siente como un auricular roto. */
export const PANEO: Readonly<Record<Lado, number>> = { izquierda: -0.85, derecha: 0.85, ambos: 0 };

/** Re mayor: re y la a la izquierda, mi y si a la derecha, y el acorde entero en el medio. */
export function planDeLaPrueba(): readonly NotaDePrueba[] {
  const caja = (t: number, hz: number, lado: Lado, volumen = 0.07): NotaDePrueba => ({
    t,
    hz,
    lado,
    dura: 1.4,
    volumen,
  });
  return [
    caja(0, 587.33, 'izquierda'),
    caja(0.14, 880, 'izquierda'),
    caja(0.46, 659.25, 'derecha'),
    caja(0.6, 987.77, 'derecha'),
    // El acorde se arpegia: cuatro notas juntas en el mismo instante suenan a golpe, no a cajita.
    caja(0.98, 587.33, 'ambos', 0.05),
    caja(1.04, 739.99, 'ambos', 0.05),
    caja(1.1, 880, 'ambos', 0.05),
    caja(1.16, 1174.66, 'ambos', 0.05),
  ];
}

/** Cuándo empieza a sonar cada lado: el dibujo enciende esa copa en ese momento. */
export function cuandoSuena(plan: readonly NotaDePrueba[], lado: Lado): number {
  const primera = plan.find((n) => n.lado === lado);
  if (!primera) throw new Error(`prueba de auriculares: no suena nada del lado ${lado}`);
  return primera.t;
}

/** El telón sube con la última nota todavía sonando: esperar el silencio se sentía lento. */
export function cuandoSeAbre(plan: readonly NotaDePrueba[]): number {
  return Math.max(...plan.map((n) => n.t)) + 0.3;
}

/** Agenda la prueba en la salida común. Sin audio, o con un navegador sin paneo, no tira. */
export function tocarPrueba(salida: SalidaDeAudio, plan: readonly NotaDePrueba[]): void {
  const { ctx } = salida;
  try {
    const cero = ctx.currentTime + 0.02;
    for (const n of plan) {
      const desde = cero + n.t;
      const fin = desde + n.dura;
      const env = ctx.createGain();
      env.gain.setValueAtTime(0, desde);
      env.gain.linearRampToValueAtTime(n.volumen, desde + 0.006);
      env.gain.exponentialRampToValueAtTime(0.0001, fin);
      if (typeof ctx.createStereoPanner === 'function') {
        const paneo = ctx.createStereoPanner();
        paneo.pan.value = PANEO[n.lado];
        env.connect(paneo).connect(salida.salida);
      } else {
        env.connect(salida.salida);
      }
      // Los armónicos, como la cajita de la despedida: así las dos músicas son del mismo mundo.
      for (const [mul, amp] of [
        [1, 1],
        [2, 0.35],
        [3, 0.12],
      ] as const) {
        const osc = ctx.createOscillator();
        osc.frequency.value = n.hz * mul;
        const g = ctx.createGain();
        g.gain.value = amp;
        osc.connect(g).connect(env);
        osc.start(desde);
        osc.stop(fin + 0.05);
      }
    }
  } catch {
    // Sin audio la cortina sube igual, en silencio.
  }
}

export interface EstrellaDelAlba {
  readonly x: number;
  readonly y: number;
  readonly r: number;
  /** Desfase del titileo, en segundos: todas a la vez se leían como un cartel encendiéndose. */
  readonly retraso: number;
}

/**
 * Las estrellas de antes del amanecer, en el dibujo de 1920 × 1080. Solo en la mitad de arriba: abajo
 * ya clarea.
 */
export function estrellasDelAlba(semilla: number, cantidad: number): EstrellaDelAlba[] {
  const r = azar(semilla);
  return Array.from({ length: cantidad }, () => ({
    x: Math.round(r() * 1920),
    y: Math.round(r() * r() * 600),
    r: +(1 + r() * 2.2).toFixed(1),
    retraso: +(r() * 4).toFixed(2),
  }));
}

export interface RayoDeLaCortina {
  readonly x: number;
  readonly y: number;
  readonly ancho: number;
  readonly alto: number;
}

export interface CortinaDeLaAurora {
  /** Its CSS class: each curtain sways at its own pace. */
  readonly clase: string;
  readonly arriba: string;
  /** The lower edge is the brightest, as in a real aurora. */
  readonly abajo: string;
  readonly d: string;
  readonly rayos: readonly RayoDeLaCortina[];
}

/**
 * A curtain of aurora in a 1920 × 520 drawing: a band whose lower edge waves, taller in some places
 * than in others, with rays that go up from that edge. `fase` and `alto` keep the two curtains from
 * being copies of each other.
 */
function cortina(
  semilla: number,
  clase: string,
  arriba: string,
  abajo: string,
  borde: number,
  alto: number,
  fase: number,
): CortinaDeLaAurora {
  const r = azar(semilla);
  const pie = (x: number): number =>
    borde + 46 * Math.sin(x / 260 + fase) + 22 * Math.sin(x / 97 + 2 * fase);
  const techo = (x: number): number => pie(x) - alto * (0.7 + 0.3 * Math.sin(x / 330 - fase));
  const xs = Array.from({ length: 35 }, (_, i) => -40 + i * 60);
  const n = (v: number): string => v.toFixed(0);
  const d =
    `M${xs.map((x) => `${n(x)} ${n(pie(x))}`).join('L')}` +
    `L${[...xs]
      .reverse()
      .map((x) => `${n(x)} ${n(techo(x))}`)
      .join('L')}Z`;
  const rayos = Array.from({ length: 44 }, () => {
    const x = r() * 1920;
    const largo = 0.5 + r() * 0.7;
    const y = pie(x) - (pie(x) - techo(x)) * largo;
    return {
      x: Math.round(x),
      y: Math.round(y),
      ancho: Math.round(3 + r() * 9),
      alto: Math.round(pie(x) - y),
    };
  });
  return { clase, arriba, abajo, d, rayos };
}

/** The aurora of the notice: a green curtain high up and a pink one lower, crossing it. */
export const CORTINAS_DE_LA_AURORA: readonly CortinaDeLaAurora[] = [
  cortina(21, 'aa__cortina--verde', '#8a6bff', '#5af0cf', 230, 170, 0.4),
  cortina(34, 'aa__cortina--rosa', '#7b55e6', '#ff7ac0', 330, 130, 2.3),
];

/**
 * The silhouette of a crew ship as stars, nose toward +x, in the units of `dibujarNave`: nose, cabin,
 * back with the antenna, top fin, tail, bottom fin and belly. Few stars, as in a real constellation:
 * enough to recognise the ship in the prologue, not a drawing made of dots.
 */
const PUNTOS_DE_NAVE: readonly (readonly [number, number])[] = [
  [66, 4],
  [46, -26],
  [20, -36],
  [-8, -31],
  [-64, -58],
  [-58, -14],
  [-58, 16],
  [-66, 52],
  [-24, 27],
  [30, 26],
  [-8, -62],
];
const TRAZOS_DE_NAVE: readonly (readonly [number, number])[] = [
  [0, 1],
  [1, 2],
  [2, 3],
  [3, 10],
  [3, 4],
  [4, 5],
  [5, 6],
  [6, 7],
  [7, 8],
  [8, 9],
  [9, 0],
];
/** Its sticker (`calco` in `dibujarNave`): the star of the constellation, in the ship's colour. */
const CALCO_DE_NAVE = [2, 10] as const;
/** The trail its flame leaves: it is flying, not hanging in the sky. */
const ESTELA_DE_NAVE: readonly (readonly [number, number, number])[] = [
  [-94, 0, 2],
  [-122, 2, 1.4],
];

export interface PuntoDelCielo {
  readonly x: number;
  readonly y: number;
  readonly r: number;
}

export interface ConstelacionDeNave {
  /** Which ship of the crew: 0 the captain, 1 Ship A, 2 Ship B, as in `PALETAS`. */
  readonly nave: number;
  /** Its middle, where the pointer lights it up from. */
  readonly x: number;
  readonly y: number;
  readonly estrellas: readonly PuntoDelCielo[];
  /** The lines between its stars, as one path. */
  readonly trazos: string;
  readonly calco: PuntoDelCielo;
  readonly estela: readonly PuntoDelCielo[];
  /** Where the ship's drawing goes, over its stars: in the units of `SILUETA_DE_NAVE`. */
  readonly transform: string;
}

/**
 * A crew ship as a constellation, scaled and turned (degrees), at `x`, `y` from between Angie's feet, in
 * the units of `eleccion.ts`.
 */
export function constelacionDeNave(
  nave: number,
  x: number,
  y: number,
  escala: number,
  giro: number,
): ConstelacionDeNave {
  const a = (giro * Math.PI) / 180;
  const ubicar = (px: number, py: number): { x: number; y: number } => ({
    x: +(x + escala * (px * Math.cos(a) - py * Math.sin(a))).toFixed(1),
    y: +(y + escala * (px * Math.sin(a) + py * Math.cos(a))).toFixed(1),
  });
  const estrellas = PUNTOS_DE_NAVE.map(([px, py], i) => ({
    ...ubicar(px, py),
    // The nose and the tip of the antenna shine more: they are what reads first.
    r: i === 0 || i === 10 ? 2.8 : 2,
  }));
  const trazos = TRAZOS_DE_NAVE.map(([de, a2]) => {
    const p = estrellas[de];
    const q = estrellas[a2];
    return `M${p.x} ${p.y}L${q.x} ${q.y}`;
  }).join('');
  return {
    nave,
    x,
    y,
    estrellas,
    trazos,
    calco: { ...ubicar(...CALCO_DE_NAVE), r: 3.2 },
    estela: ESTELA_DE_NAVE.map(([px, py, r]) => ({ ...ubicar(px, py), r })),
    transform: `translate(${x} ${y}) rotate(${giro}) scale(${escala})`,
  };
}

/**
 * The crew Angie waits for, on the side of the night: the captain ahead and Ship A behind, flying up
 * and to the right, as they came home in the prologue. The explorer is not there: she is Angie, and
 * seeing her ship up there would give it away. Ship B, the newcomer, is not either: low on the right it
 * sat beside the adventure's title and the screen read as crowded. The captain is the nearest to
 * Angie, the only one a phone sees.
 */
export const CONSTELACIONES: readonly ConstelacionDeNave[] = [
  constelacionDeNave(0, 330, -515, 0.86, -6),
  constelacionDeNave(1, 545, -535, 0.72, -8),
];

/** How close to the pointer a star has to be to light up, in units of the 1920 × 1080 drawing. */
export const ALCANCE_DEL_PUNTERO = 110;
/** A star that already lit up waits this long: sweeping back and forth over it was a strobe. */
export const ESPERA_DE_LA_CHISPA_MS = 1400;

/**
 * The stars the pointer lights up as it passes: the ones within reach that are not still resting from
 * their last spark. Without a touch to start the music, it is the only thing the sky answers to.
 */
export function estrellasQueSeEncienden(
  estrellas: readonly EstrellaDelAlba[],
  x: number,
  y: number,
  ultimaChispa: ReadonlyMap<number, number>,
  ahora: number,
): number[] {
  return cercaDelPuntero(
    estrellas,
    x,
    y,
    ALCANCE_DEL_PUNTERO,
    ESPERA_DE_LA_CHISPA_MS,
    ultimaChispa,
    ahora,
  );
}

/** Every how many beats a constellation shows its ship by itself, one after the other. */
export const TIEMPOS_ENTRE_CONSTELACIONES = 9;
/** On which beat the first one shows: about 3 s in, before anyone has touched. */
export const PRIMERA_CONSTELACION = 3;

/**
 * Which constellation shows its ship on the `tiempo`-th beat of the notice, if any: the first one soon,
 * so it is seen before the touch, and then one every few bars, going round. Without this only a mouse
 * would ever find the ships.
 */
export function constelacionDelTiempo(tiempo: number, cantidad: number): number | null {
  const desdeLaPrimera = tiempo - PRIMERA_CONSTELACION;
  if (cantidad <= 0 || desdeLaPrimera < 0) return null;
  if (desdeLaPrimera % TIEMPOS_ENTRE_CONSTELACIONES !== 0) return null;
  return (desdeLaPrimera / TIEMPOS_ENTRE_CONSTELACIONES) % cantidad;
}

/** How close to the pointer a constellation's middle has to be for it to light up. */
export const ALCANCE_DE_LA_CONSTELACION = 170;
/** A constellation that lit up waits until its glow is over, and a little more. */
export const ESPERA_DE_LA_CONSTELACION_MS = 2600;

/**
 * The constellations the pointer lights up: passing over a ship, its lines come out for a moment and
 * the ship is seen whole.
 */
export function constelacionesQueSeEncienden(
  constelaciones: readonly ConstelacionDeNave[],
  x: number,
  y: number,
  ultimaVez: ReadonlyMap<number, number>,
  ahora: number,
): number[] {
  return cercaDelPuntero(
    constelaciones,
    x,
    y,
    ALCANCE_DE_LA_CONSTELACION,
    ESPERA_DE_LA_CONSTELACION_MS,
    ultimaVez,
    ahora,
  );
}

function cercaDelPuntero(
  puntos: readonly { readonly x: number; readonly y: number }[],
  x: number,
  y: number,
  alcance: number,
  espera: number,
  ultimaVez: ReadonlyMap<number, number>,
  ahora: number,
): number[] {
  const elegidos: number[] = [];
  puntos.forEach((p, i) => {
    if (Math.hypot(p.x - x, p.y - y) > alcance) return;
    const ultima = ultimaVez.get(i);
    if (ultima !== undefined && ahora - ultima < espera) return;
    elegidos.push(i);
  });
  return elegidos;
}

/**
 * Which of the big stars flash on the `tiempo`-th beat of Angie's music: one per beat, going round,
 * and on the first beat of the bar three spread over the sky, so the bar is felt in the sky as it is
 * in her body.
 */
export function destellosDelTiempo(tiempo: number, cantidad: number): number[] {
  if (cantidad <= 0) return [];
  const primero = tiempo % 4 === 0;
  const desde = (tiempo * 2) % cantidad;
  const cuantos = Math.min(primero ? 3 : 1, cantidad);
  const paso = Math.max(1, Math.floor(cantidad / cuantos));
  return Array.from({ length: cuantos }, (_, k) => (desde + k * paso) % cantidad);
}

/**
 * What Angie says in her bubble while she waits for a choice (Damian, 2026-12-21). No voice: before the
 * touch nothing may sound.
 */
export const DICHO = [$localize`Este es mi planeta.`, $localize`¿Qué hacemos hoy?`] as const;

/**
 * What the player said they knew about signals, when the notice asked it (ADR 0033, until 2026-12-18;
 * ADR 0037 took the question out). Only read now: an answer given before still goes with the visit's
 * events (`estadisticas-del-recorrido.ts`).
 */
export const EXPERIENCIAS = [
  { id: 'nada', texto: $localize`No sé qué son` },
  { id: 'oido', texto: $localize`Los he escuchado nombrar` },
  { id: 'uso', texto: $localize`Los uso pero no los entiendo` },
  { id: 'experto', texto: $localize`Soy un experto` },
] as const;
export type Experiencia = (typeof EXPERIENCIAS)[number]['id'];

export const CLAVE_EXPERIENCIA = 'signals-experiencia';

/** The stored answer, or `null` if it was never given (or storage is blocked, or it is not one of ours). */
export function experienciaGuardada(almacen: Pick<Storage, 'getItem'> | null): Experiencia | null {
  try {
    const valor = almacen?.getItem(CLAVE_EXPERIENCIA);
    return EXPERIENCIAS.find((e) => e.id === valor)?.id ?? null;
  } catch {
    return null;
  }
}

export interface LetraDelLlamado {
  readonly c: string;
  /** Su lugar en la frase entera: la ola la recorre de punta a punta, sin reiniciar en cada palabra. */
  readonly i: number;
}

/**
 * The line in words and letters, so that they can be written one at a time. Words are not cut when
 * the line breaks. `desde` is where the count starts: a second line goes on from the first.
 */
export function letrasDelLlamado(frase: string, desde = 0): LetraDelLlamado[][] {
  let i = desde;
  return frase
    .split(' ')
    .filter(Boolean)
    .map((palabra) => [...palabra].map((c) => ({ c, i: i++ })));
}

/** The bubble's lines, each in words and letters, counted on from one line to the next. */
export function letrasDelDicho(renglones: readonly string[]): LetraDelLlamado[][][] {
  let desde = 0;
  return renglones.map((renglon) => {
    const palabras = letrasDelLlamado(renglon, desde);
    desde += palabras.flat().length;
    return palabras;
  });
}

// ─── The fall: Angie turns into light, crosses space and lands on the hill ────────────────────

/*
 * After the touch Angie squashes, jumps and bursts into a pink star. The camera tilts up after it,
 * the notice's night slides away and space opens with Angie's little planet far off. The star arcs
 * down onto it while the camera dives to the top of the planet, through its clouds; under them the
 * hill appears, at night, and the star lands on the stone. There Angie comes back and the sun rises
 * (the hill does that part: `aterrizar` in `inicio-angie.ts`). It is her arrival in Signal Space,
 * long before the crew: the start of the wait on the hill.
 *
 * The hill is never scaled: it appears at its real size under the clouds. Only the planet is, and
 * it is a small SVG redrawn every frame, so no layer ever grows past the screen.
 */

/*
 * Two clocks. The flight is drawn on its own clock (`vuelo`), as it was before the clouds got their
 * slow-down; the screen's clock (`reloj`, what every export below counts) runs the same until the
 * camera reaches the clouds, where the flight slows to `LENTO_EN_LAS_NUBES` of its pace and speeds up
 * again by the crash. In 0.9 s the clouds were gone before they were seen (Damian, 2026-12-19: «las
 * nubes duran muy poco tiempo, me gustaría que te metieras más ahí»).
 */
/** Where the flight starts slowing for the clouds, and the crash, on the flight's clock. */
const FRENA_EN_VUELO = 2900;
const CHOQUE_EN_VUELO = 4300;
/** The slowest pace inside the clouds, against the flight's own. */
const LENTO_EN_LAS_NUBES = 0.4;
/** How long the slow-down lasts on the screen: the flight's stretch at the mean pace. */
const DURA_EL_FRENO = (CHOQUE_EN_VUELO - FRENA_EN_VUELO) / ((1 + LENTO_EN_LAS_NUBES) / 2);

/**
 * The flight's clock at screen time `reloj`. The pace dips along a sine and comes back to 1 at the
 * crash, so the star lands with the speed it had and nothing jerks at either end.
 */
export function vueloDeLaCaida(reloj: number): number {
  if (reloj <= FRENA_EN_VUELO) return reloj;
  const u = Math.min(1, (reloj - FRENA_EN_VUELO) / DURA_EL_FRENO);
  // The integral of 1 - (1 - lento)·sin²(πu): u minus the part the dip takes away.
  const freno = (1 - LENTO_EN_LAS_NUBES) * (u / 2 - Math.sin(2 * Math.PI * u) / (4 * Math.PI));
  const dentro = FRENA_EN_VUELO + DURA_EL_FRENO * (u - freno);
  return reloj <= FRENA_EN_VUELO + DURA_EL_FRENO
    ? dentro
    : CHOQUE_EN_VUELO + (reloj - FRENA_EN_VUELO - DURA_EL_FRENO);
}

/** The screen time at which the flight's clock reads `vuelo`: the inverse, by halving. */
function relojDelVuelo(vuelo: number): number {
  let a = 0;
  let b = vuelo + DURA_EL_FRENO;
  for (let i = 0; i < 60; i++) {
    const m = (a + b) / 2;
    if (vueloDeLaCaida(m) < vuelo) a = m;
    else b = m;
  }
  return (a + b) / 2;
}

/** Moments of the fall, in ms of the screen from its start (the end of the sound test, or the touch without it). */
export const SE_VUELVE_LUZ_MS = 600;
/** On the flight's clock, the far layers fade from here to there. */
const SE_VA_LO_LEJANO_EN_VUELO = [3900, 4200] as const;
/** The hill is drawn again under the notice a moment before the far layers start to fade. */
export const LA_COLINA_APARECE_MS = Math.round(relojDelVuelo(3700));
// Whole ms, rounded outwards: the far layers are all there at the first and all gone at the second.
export const SE_VA_LO_LEJANO_DESDE_MS = Math.floor(relojDelVuelo(SE_VA_LO_LEJANO_EN_VUELO[0]));
export const SE_VA_LO_LEJANO_HASTA_MS = Math.ceil(relojDelVuelo(SE_VA_LO_LEJANO_EN_VUELO[1]));
/** The star touches the stone. */
export const CHOQUE_MS = FRENA_EN_VUELO + DURA_EL_FRENO;
/**
 * The longest step of the clock from one frame to the next. A longer hitch is not skipped: the fall
 * goes on where it was. At 20 frames per second it still goes at its pace.
 */
export const TIRON_MS = 50;

/** The radius of the star's light, before its scale: the hill's light on the stone starts at it. */
export const RADIO_DE_LA_LUZ = 70;

/** How many lights trail behind the star. */
export const LARGO_DE_LA_COLA = 18;

/** The planet, in its own units: radius 300, and the hill on top up to 335. */
export const RADIO_DEL_PLANETA = 300;
/**
 * Where the stone's drawing (the hill's, 1080 × 1080) sits on the planet: its base on the hill. At
 * the end of the dive this box lands exactly on the hill's stone.
 */
export const CAJA_DE_LA_PIEDRA = { x: -39.3, y: -402.8, lado: 78.6 } as const;
/** Base of the stone in its drawing: the shadow's ellipse, at 1000 of 1080. */
export const BASE_DE_LA_PIEDRA = 1000 / 1080;
const SUELO_DE_LA_PIEDRA = CAJA_DE_LA_PIEDRA.y + BASE_DE_LA_PIEDRA * CAJA_DE_LA_PIEDRA.lado;

export interface PuntoDelAviso {
  readonly x: number;
  readonly y: number;
}

/** What the fall measures before starting, in px of the notice. */
export interface EscenarioDeLaCaida {
  readonly ancho: number;
  readonly alto: number;
  /** Middle of the notice's Angie. */
  readonly angie: PuntoDelAviso;
  /** The hill's stone: the middle of its base and the width of its box. */
  readonly piedra: PuntoDelAviso & { readonly ancho: number };
}

export interface Circulo extends PuntoDelAviso {
  readonly r: number;
  readonly opacidad: number;
}

export interface CuadroDeLaCaida {
  /** The title and the call under it. */
  readonly texto: { readonly opacidad: number; readonly dy: number };
  /** The notice's Angie: squash, jump, burst. Scale around her feet. */
  readonly angie: {
    readonly dy: number;
    readonly sx: number;
    readonly sy: number;
    readonly brillo: number;
    readonly opacidad: number;
  };
  /** The notice's night (sky, stars, hills), sliding down as the camera tilts up after the star. */
  readonly noche: { readonly dy: number; readonly opacidad: number };
  /** Space behind the planet. */
  readonly espacio: number;
  /** Space, planet and atmosphere together: they fade to leave the hill. */
  readonly lejos: number;
  /** The planet: its centre on screen, its scale and the angle of its night side. */
  readonly planeta: {
    readonly x: number;
    readonly y: number;
    readonly k: number;
    readonly opacidad: number;
    readonly sombra: number;
  };
  readonly solLejano: PuntoDelAviso & { readonly escala: number; readonly opacidad: number };
  readonly estrella: PuntoDelAviso & {
    readonly escala: number;
    readonly opacidad: number;
    readonly giro: number;
  };
  /** The tail, from the star backwards. */
  readonly cola: readonly Circulo[];
  /** The light she turns into. */
  readonly destello: Circulo;
  /** The light on the stone. */
  readonly atmosfera: number;
  /** The clouds the camera crosses before the hill. */
  readonly nubes: readonly (PuntoDelAviso & {
    readonly escala: number;
    readonly opacidad: number;
  })[];
}

const entre01 = (v: number): number => Math.min(1, Math.max(0, v));
const tramo = (t: number, a: number, b: number): number => entre01((t - a) / (b - a));
const suave = (v: number): number => 0.5 - 0.5 * Math.cos(Math.PI * v);
const acelera = (v: number): number => v * v;
const frena = (v: number): number => 1 - (1 - v) * (1 - v);
const entre = (a: number, b: number, v: number): number => a + (b - a) * v;
/** Even in scale: equal stretches of time multiply the scale by the same. */
const enEscala = (a: number, b: number, v: number): number => a * (b / a) ** v;
const curva = (
  p0: PuntoDelAviso,
  p1: PuntoDelAviso,
  p2: PuntoDelAviso,
  u: number,
): PuntoDelAviso => ({
  x: (1 - u) ** 2 * p0.x + 2 * (1 - u) * u * p1.x + u * u * p2.x,
  y: (1 - u) ** 2 * p0.y + 2 * (1 - u) * u * p1.y + u * u * p2.y,
});
/** How big the screen is, against 1920 × 1080: the light, its tail and the clouds go with it. */
const tamano = (e: EscenarioDeLaCaida): number => Math.sqrt((e.ancho * e.alto) / (1920 * 1080));

/** The camera dives from `BUSCA_DESDE_MS` to the crash. */
const BUSCA_DESDE_MS = 1100;

/**
 * Where the camera puts the planet. It aims at the top of the planet (where the stone is) and gets
 * closer evenly in scale, so the far planet and the near hill last about the same; at the crash the
 * stone's box is exactly where the hill's stone is.
 */
export function camaraDelPlaneta(
  t: number,
  e: EscenarioDeLaCaida,
): { x: number; y: number; k: number } {
  return camaraEnVuelo(vueloDeLaCaida(t), e);
}

function camaraEnVuelo(t: number, e: EscenarioDeLaCaida): { x: number; y: number; k: number } {
  const p = tramo(t, BUSCA_DESDE_MS, CHOQUE_EN_VUELO);
  const lejos = Math.min(Math.max(0.06 * e.alto, 36), 0.16 * e.ancho);
  const k = enEscala(
    lejos / RADIO_DEL_PLANETA,
    e.piedra.ancho / CAJA_DE_LA_PIEDRA.lado,
    0.35 * p + 0.65 * suave(p),
  );
  const cima = {
    x: entre(0.4 * e.ancho, e.piedra.x, suave(p)),
    y: entre(0.61 * e.alto, e.piedra.y, suave(p)),
  };
  return { x: cima.x, y: cima.y - SUELO_DE_LA_PIEDRA * k, k };
}

/** Where the star is at `t`: it rises from Angie, hangs a moment and falls onto the stone. */
export function dondeVaLaEstrella(t: number, e: EscenarioDeLaCaida): PuntoDelAviso {
  return estrellaEnVuelo(vueloDeLaCaida(t), e);
}

function estrellaEnVuelo(t: number, e: EscenarioDeLaCaida): PuntoDelAviso {
  const nace = { x: e.angie.x, y: e.angie.y - 0.11 * e.alto };
  const arriba = { x: 0.68 * e.ancho, y: 0.16 * e.alto };
  if (t < 1700) {
    return curva(nace, { x: 0.58 * e.ancho, y: 0.13 * e.alto }, arriba, frena(tramo(t, 600, 1700)));
  }
  const c = camaraEnVuelo(t, e);
  // Toward the middle of the stone, which moves as the camera gets closer.
  const piedra = { x: c.x, y: c.y + (SUELO_DE_LA_PIEDRA - 34) * c.k };
  const u = tramo(t, 1700, CHOQUE_EN_VUELO);
  return curva(
    arriba,
    { x: 0.74 * e.ancho, y: 0.48 * e.alto },
    piedra,
    0.5 * acelera(u) + 0.5 * suave(u),
  );
}

/**
 * The clouds the camera goes through, against the middle of the screen, and their size. Seven, in
 * two layers: with five the camera was through them at once.
 */
export const NUBES_DEL_PASO = [
  [-520, -160, 1.3],
  [480, -60, 1.6],
  [-120, 340, 1.5],
  [-300, 260, 1.8],
  [560, 200, 1.3],
  [340, 300, 1.4],
  [40, -320, 1.2],
] as const;
/** On the flight's clock: the first cloud comes in as the camera starts slowing. */
const NUBES_DESDE_EN_VUELO = 3100;
const NUBES_HASTA_EN_VUELO = 4350;

export function cuadroDeLaCaida(t: number, e: EscenarioDeLaCaida): CuadroDeLaCaida {
  return cuadroEnVuelo(vueloDeLaCaida(t), e);
}

function cuadroEnVuelo(t: number, e: EscenarioDeLaCaida): CuadroDeLaCaida {
  const tam = tamano(e);
  const fuera = tramo(t, 0, 350);

  // Angie: squashes on her feet, jumps, and bursts into light at the top of the jump.
  const aplasta = suave(tramo(t, 0, 250));
  const salto = frena(tramo(t, 250, 600));
  const estira = t > 250 ? 1 + 0.1 * Math.sin(Math.PI * tramo(t, 250, 600)) : 1;
  const nace = acelera(tramo(t, 520, 700));
  const angie = {
    dy: -0.13 * e.alto * salto,
    sx: ((1 + 0.08 * aplasta) * (1 - nace)) / estira,
    sy: (1 - 0.13 * aplasta) * estira * (1 - nace),
    brillo: 1 + 2.5 * tramo(t, 420, 680),
    opacidad: 1 - tramo(t, 640, 720),
  };
  const centroDelDestello = { x: e.angie.x, y: e.angie.y - 0.11 * e.alto };
  const d = tramo(t, 560, 950);
  const destello = {
    ...centroDelDestello,
    r: (40 + 260 * frena(d)) * tam,
    opacidad: d > 0 && d < 1 ? Math.min(1, d * 6) * (1 - d) : 0,
  };

  // The camera tilts up after the star: the notice's night slides down and space opens.
  const inclina = suave(tramo(t, 700, 2100));
  const noche = { dy: 0.88 * e.alto * inclina, opacidad: 1 - tramo(t, 1300, 2100) };

  const c = camaraEnVuelo(t, e);
  const p = tramo(t, BUSCA_DESDE_MS, CHOQUE_EN_VUELO);
  const aparece = tramo(t, BUSCA_DESDE_MS, 1700);
  const planeta = { ...c, opacidad: aparece, sombra: entre(200, 172, p) };
  const solLejano = {
    x: 0.77 * e.ancho,
    y: 0.26 * e.alto,
    escala: (0.55 + 0.2 * p) * tam,
    opacidad: aparece * (1 - tramo(t, 3000, 3700)),
  };

  const viva = t >= SE_VUELVE_LUZ_MS && t < CHOQUE_EN_VUELO + 80;
  const donde = estrellaEnVuelo(t, e);
  const escala =
    (0.6 + 0.4 * tramo(t, 600, 800)) * (1 + 0.7 * tramo(t, 3300, CHOQUE_EN_VUELO)) * tam;
  const estrella = {
    ...donde,
    escala,
    opacidad: viva ? 1 - tramo(t, CHOQUE_EN_VUELO, CHOQUE_EN_VUELO + 80) : 0,
    giro: (t * 0.12) % 360,
  };
  const cola = Array.from({ length: LARGO_DE_LA_COLA }, (_, i) => {
    const antes = t - (i + 1) * 28;
    const q = estrellaEnVuelo(Math.max(SE_VUELVE_LUZ_MS, antes), e);
    const hay = viva && antes > SE_VUELVE_LUZ_MS;
    return {
      ...q,
      r: hay ? (12 - i * 0.6) * escala : 0,
      opacidad: (1 - i / LARGO_DE_LA_COLA) * 0.8,
    };
  });

  const nubes = NUBES_DEL_PASO.map(([x, y, s], i) => {
    const dura = (NUBES_HASTA_EN_VUELO - NUBES_DESDE_EN_VUELO) * 0.45;
    const desde =
      NUBES_DESDE_EN_VUELO +
      ((NUBES_HASTA_EN_VUELO - NUBES_DESDE_EN_VUELO - dura) * i) / (NUBES_DEL_PASO.length - 1);
    const v = tramo(t, desde, desde + dura);
    const lejos = enEscala(0.3, 6, acelera(v));
    return {
      x: e.ancho / 2 + x * tam * lejos,
      y: e.alto / 2 + y * tam * lejos,
      escala: enEscala(0.4, 9, acelera(v)) * s * tam,
      opacidad: v <= 0 || v >= 1 ? 0 : Math.min(1, v * 5) * (1 - acelera(v)) * 0.96,
    };
  });

  return {
    texto: { opacidad: 1 - fuera, dy: 30 * fuera * tam },
    angie,
    noche,
    // Opaque before the night starts to slide: half there, the page showed through it.
    espacio: tramo(t, 300, 700),
    lejos: 1 - tramo(t, ...SE_VA_LO_LEJANO_EN_VUELO),
    planeta,
    solLejano,
    estrella,
    cola,
    destello,
    atmosfera: 0.95 * tramo(t, 3000, 4100),
    nubes,
  };
}

// ─── Angie's little planet ───────────────────────────────────────────────────────────────────

export interface DibujoDelPlaneta {
  /** Darker meadows inside the disc. */
  readonly praderas: readonly { cx: number; cy: number; rx: number; ry: number; giro: number }[];
  readonly flores: readonly { cx: number; cy: number; r: number; color: string }[];
  /** Grass tufts around the rim: the angle and the path, drawn standing on the top. */
  readonly matas: readonly { giro: number; alto: number; d: string }[];
  readonly juncos: readonly { giro: number; d: string }[];
  /** Little clouds floating around it: angle, distance and size. */
  readonly nubes: readonly { giro: number; distancia: number; escala: number }[];
}

/**
 * The left half of the hill, as a cubic: it leaves the planet's rim along its tangent, 36° from the
 * top, so it swells out of the round instead of ending in a cut that stuck out of it. Much wider, the
 * whole planet read as an egg.
 */
const LADERA: readonly (readonly [x: number, y: number])[] = [
  [-176.3, -242.7],
  [-139.9, -269.2],
  [-75, -335],
  [0, -335],
];
const alReves = ([x, y]: readonly [number, number]): string => `${-x} ${y}`;
/** The hill on top of the planet, where the stone sits. Also cuts the planet's light. */
export const LOMA_DEL_PLANETA =
  `M${LADERA[0].join(' ')}C${LADERA.slice(1)
    .map((p) => p.join(' '))
    .join(' ')}` + `C${alReves(LADERA[2])} ${alReves(LADERA[1])} ${alReves(LADERA[0])}Z`;

/** How far from the centre the ground is at `giro` degrees from the top: the hill's, or the rim's. */
export function alturaDelSuelo(giro: number): number {
  const delTope = Math.abs(((((giro + 180) % 360) + 360) % 360) - 180);
  // The hill is a curve with no angle in it: the point of the slope that falls on that angle.
  let cerca: { readonly giro: number; readonly alto: number } | null = null;
  for (let i = 0; i <= 60; i++) {
    const t = i / 60;
    const b = [(1 - t) ** 3, 3 * (1 - t) ** 2 * t, 3 * (1 - t) * t ** 2, t ** 3];
    const x = LADERA.reduce((suma, p, k) => suma + p[0] * b[k], 0);
    const y = LADERA.reduce((suma, p, k) => suma + p[1] * b[k], 0);
    const punto = { giro: (Math.atan2(-x, -y) * 180) / Math.PI, alto: Math.hypot(x, y) };
    if (!cerca || Math.abs(punto.giro - delTope) < Math.abs(cerca.giro - delTope)) cerca = punto;
  }
  return cerca && Math.abs(cerca.giro - delTope) < 1.5 ? cerca.alto : RADIO_DEL_PLANETA;
}

const COLORES_DE_FLOR = ['#ffffff', '#ffd46a', '#ff9fcf'] as const;

/** The planet's details, with a seed: the same planet on every visit. */
export function dibujoDelPlaneta(semilla: number): DibujoDelPlaneta {
  const r = azar(semilla);
  const praderas = Array.from({ length: 7 }, () => {
    const a = r() * Math.PI * 2;
    const d = 90 + r() * 150;
    return {
      cx: +(Math.cos(a) * d).toFixed(1),
      cy: +(Math.sin(a) * d).toFixed(1),
      rx: +(40 + r() * 50).toFixed(1),
      ry: +(22 + r() * 26).toFixed(1),
      giro: +((a * 180) / Math.PI + 90).toFixed(1),
    };
  });
  const flores = Array.from({ length: 70 }, (_, i) => {
    const a = r() * Math.PI * 2;
    const d = 200 + r() * 92;
    return {
      cx: +(Math.cos(a) * d).toFixed(1),
      cy: +(Math.sin(a) * d).toFixed(1),
      r: +(2 + r() * 2.4).toFixed(1),
      color: COLORES_DE_FLOR[i % COLORES_DE_FLOR.length],
    };
  });
  const matas = Array.from({ length: 120 }, (_, i) => {
    const giro = +((i / 120) * 360 + r() * 2).toFixed(1);
    const h = 8 + r() * 9;
    const f = (v: number): string => v.toFixed(1);
    return {
      giro,
      alto: +(alturaDelSuelo(giro) - 1).toFixed(1),
      d: `M-4 0Q-5 ${f(-h * 0.6)} -7 ${f(-h)}M0 0Q0 ${f(-h * 0.7)} 1 ${f(-h * 1.25)}M4 0Q5 ${f(-h * 0.6)} 7 ${f(-h * 0.9)}`,
    };
  });
  const juncos = [62, 118, 160, 205, 250, 300].map((giro) => ({
    giro,
    d: [0, 1, 2, 3]
      .map((j) => `M${j * 5 - 8} 0Q${j * 6 - 8} -22 ${j * 9 - 14} ${-36 - j * 6}`)
      .join(''),
  }));
  const nubes = (
    [
      [-40, 352, 1.1],
      [35, 345, 0.9],
      [100, 350, 1],
      [170, 342, 1.2],
      [235, 355, 0.85],
      [290, 347, 1],
    ] as const
  ).map(([giro, distancia, escala]) => ({ giro, distancia, escala }));
  return { praderas, flores, matas, juncos, nubes };
}
