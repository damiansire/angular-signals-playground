import { ManipulableChallenge, SystemState } from '../libs/manipulable-challenge';

/**
 * El minijuego de "¡Activen todos los operadores de RxJS, rápido!": cada nave tiene un hueco en su
 * código y quien juega elige el operador que va ahí. Son los mismos desafíos de los conceptos (una
 * perilla que arranca rota, una lectura que contesta), así que valen sus reglas y su barrido.
 * Each gap opens with the captain's order for it (`abre`), and the crew's lines between gaps give
 * the next one its reason.
 *
 * Los tres andan, y aun así no alcanza: la anomalía tira más rápido de lo que los operadores
 * corrigen. Por eso nada de esto decide si escapan; lo que enseña es qué hace cada operador.
 */

/** The three a gap chooses from. */
export type Operador = 'map' | 'tap' | 'filter';

export interface HuecoDelPrologo {
  /** La nave que lo pide, en el orden de la flota del prólogo: capitán, Nave A, Nave B. */
  readonly nave: 0 | 1 | 2;
  /** The script line whose order opens this gap: the story waits with it on screen. */
  readonly abre: string;
  /** Como la nombra la caja de diálogo del prólogo. */
  readonly nombre: string;
  readonly titulo: string;
  /** El operador que lo arregla: lo que la nave dispara cuando su código queda sano. */
  readonly operador: Operador;
  readonly sistema: ManipulableChallenge;
  /**
   * What travels down the pipe in one run, in order, and the function written next to the operator.
   * With the two, what comes out of each operator is worked out and not written down
   * (`loQueSale`), so the drawing cannot say something RxJS does not do.
   */
  readonly entradas: readonly unknown[];
  readonly cuenta: (valor: unknown) => unknown;
  /**
   * Qué tiene que salir, en una frase. On screen the engine's dial says it; this is for whoever
   * listens to the page.
   */
  readonly encargo: string;
  /**
   * Quien ayuda es OTRA nave: Angie todavía no puede intervenir (docs/historia), pero la
   * tripulación sí se habla. Dice qué hizo el operador equivocado, nunca cuál es el bueno.
   */
  readonly ayuda: { readonly nave: 0 | 1 | 2; readonly nombre: string };
  /** Qué hace cada operador roto, por nombre. El sano no tiene entrada: acertar es en silencio. */
  readonly pistas: Readonly<Record<string, string>>;
}

const K = 'hueco';
const hueco = (label: string) => [{ id: K, positions: 3, label }];
/** El renglón del hueco: la perilla elige el operador y el resto del renglón no cambia. */
const opcion = (operadores: readonly string[], k: number, resto: string) => ({
  text: `  ${operadores[k]}${resto}`,
  knob: K,
});

/**
 * Los tres huecos se arreglan con los operadores más simples, `map`, `tap` y `filter`, y siempre se
 * elige entre esos tres: el prólogo es antes de aprender nada, y con `scan` o `throttleTime` el
 * hueco era adivinar un nombre. Cada uno pide exactamente lo que hace uno solo de los tres.
 */

/** Lo que entra en cada lectura: crece de a 10 para que se vea que el motor recibe el doble. */
const PASO = 10;
/**
 * The speed Nave A measures is the one already doubled by the first gap: the line after this
 * sheet says "Antes íbamos a 10. Ahora vamos a 20.", and the panel has to show that 20.
 */
const DUPLICADA = 2 * PASO;
const DOBLE = ['tap', 'filter', 'map'] as const;

/**
 * Duplicar la velocidad: `map` manda al motor lo que devuelve la cuenta. `tap` hace la cuenta y la
 * tira, y `filter` la usa para decidir si pasa (pasa, pero igual que entró): con los dos, al motor
 * llega lo mismo que entra.
 */
export const DOBLE_SYSTEM: ManipulableChallenge = {
  knobs: hueco($localize`el operador que duplica la velocidad`),
  gauges: [
    { id: 'entra', label: $localize`entra` },
    { id: 'motor', label: $localize`al motor` },
  ],
  action: $localize`leer la velocidad`,
  start: { entra: 0, motor: 0 },
  code: (k) => [
    { text: $localize`const turbo$ = velocidad$.pipe(` },
    opcion(DOBLE, k[K], '((v) => v * 2),'),
    { text: ');' },
    { text: $localize`motor.acelerar(turbo$);` },
  ],
  settle: (s: SystemState) => {
    const entra = PASO * s.actions;
    return { entra, motor: DOBLE[s.knobs[K]] === 'map' ? entra * 2 : entra };
  },
  healthy: (s: SystemState) => s.actions >= 1 && s.values['motor'] === 2 * s.values['entra'],
};

const MIRAR = ['map', 'filter', 'tap'] as const;

/**
 * Ver la velocidad sin tocarla: `tap` la muestra en el panel y la deja pasar igual. Con `map` al
 * motor llega lo que devuelve `mostrar`, que no devuelve nada, y con `filter` ese "nada" cuenta como
 * falso y no pasa ninguna: el panel la muestra, pero el motor se queda sin velocidad.
 */
export const MIRAR_SYSTEM: ManipulableChallenge = {
  knobs: hueco($localize`el operador que muestra la velocidad`),
  gauges: [
    { id: 'panel', label: 'panel' },
    { id: 'motor', label: $localize`al motor` },
  ],
  action: $localize`leer la velocidad`,
  start: { panel: 0, motor: 0 },
  code: (k) => [
    { text: $localize`const vista$ = velocidad$.pipe(` },
    opcion(MIRAR, k[K], $localize`((v) => panel.mostrar(v)),`),
    { text: ');' },
    { text: $localize`motor.acelerar(vista$);` },
  ],
  settle: (s: SystemState) => {
    const v = s.actions > 0 ? DUPLICADA : 0;
    return { panel: v, motor: MIRAR[s.knobs[K]] === 'tap' ? v : 0 };
  },
  healthy: (s: SystemState) =>
    s.actions >= 1 && s.values['motor'] === s.values['panel'] && s.values['panel'] > 0,
};

/** Cada carga trae combustible, agua y combustible: dos que sirven y una que hay que sacar. */
const COMBUSTIBLE_POR_CARGA = 2;
const AGUA_POR_CARGA = 1;
const LIMPIAR = ['tap', 'map', 'filter'] as const;

/**
 * Sacar el agua del combustible: `filter` deja pasar solo lo que es combustible. `tap` mira y deja
 * pasar todo, agua incluida, y `map` cambia cada carga por la respuesta de la pregunta: al motor
 * llegan `true` y `false`, que no son combustible.
 */
export const AGUA_SYSTEM: ManipulableChallenge = {
  knobs: hueco($localize`el operador que saca el agua`),
  gauges: [
    { id: 'combustible', label: $localize`combustible` },
    { id: 'agua', label: $localize`agua` },
  ],
  action: $localize`cargar el tanque`,
  start: { combustible: 0, agua: 0 },
  code: (k) => [
    { text: $localize`const limpio$ = carga$.pipe(` },
    opcion(LIMPIAR, k[K], $localize`((c) => c === 'combustible'),`),
    { text: ');' },
    { text: $localize`motor.cargar(limpio$);` },
  ],
  settle: (s: SystemState) => {
    const operador = LIMPIAR[s.knobs[K]];
    if (operador === 'map') return { combustible: 0, agua: 0 };
    return {
      combustible: COMBUSTIBLE_POR_CARGA * s.actions,
      agua: operador === 'tap' ? AGUA_POR_CARGA * s.actions : 0,
    };
  },
  healthy: (s: SystemState) =>
    s.actions >= 1 &&
    s.values['agua'] === 0 &&
    s.values['combustible'] === COMBUSTIBLE_POR_CARGA * s.actions,
};

/** En el orden en que se juegan, que es el de la flota: primero el capitán. */
export const HUECOS_DEL_PROLOGO: readonly HuecoDelPrologo[] = [
  {
    nave: 0,
    abre: 'anom-dupliquen',
    nombre: $localize`Capitán`,
    titulo: $localize`Duplicar la velocidad`,
    operador: 'map',
    sistema: DOBLE_SYSTEM,
    entradas: [PASO],
    cuenta: (v) => Number(v) * 2,
    encargo: $localize`Al motor tiene que llegar \`v * 2\`.`,
    ayuda: { nave: 1, nombre: $localize`Nave A` },
    pistas: {
      tap: $localize`\`tap\` hace la cuenta y la tira. Al motor llega la misma velocidad.`,
      filter: $localize`\`filter\` usa la cuenta para decidir si pasa. Pasa, pero igual que entró.`,
    },
  },
  {
    nave: 1,
    abre: 'anom-midela',
    nombre: $localize`Nave A`,
    titulo: $localize`Ver la velocidad`,
    operador: 'tap',
    sistema: MIRAR_SYSTEM,
    entradas: [DUPLICADA],
    // `panel.mostrar(v)` puts it on the panel and returns nothing.
    cuenta: () => undefined,
    encargo: $localize`El panel la muestra y el motor la recibe igual.`,
    ayuda: { nave: 2, nombre: $localize`Nave B` },
    pistas: {
      map: $localize`\`map\` manda al motor lo que devuelve \`mostrar\`, y no devuelve nada.`,
      filter: $localize`\`filter\` deja pasar si \`mostrar\` da verdadero, y no da nada: no pasa ninguna.`,
    },
  },
  {
    nave: 2,
    abre: 'anom-filtra',
    nombre: $localize`Nave B`,
    titulo: $localize`Sacar el agua`,
    operador: 'filter',
    sistema: AGUA_SYSTEM,
    entradas: ['combustible', 'agua', 'combustible'],
    cuenta: (c) => c === 'combustible',
    encargo: $localize`Al motor tiene que llegar solo combustible.`,
    ayuda: { nave: 0, nombre: $localize`Capitán` },
    pistas: {
      tap: $localize`\`tap\` mira la carga y la deja pasar entera, con agua y todo.`,
      map: $localize`\`map\` cambia cada carga por la respuesta: al motor llegan \`true\` y \`false\`.`,
    },
  },
];
