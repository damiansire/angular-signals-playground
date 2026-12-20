/**
 * Where everything goes inside the open ship, for each shape of screen. The hull is the prologue's
 * (`SILUETA_DE_NAVE`) seen up close: `llevar` scales it and stretches it amidships, so it is the
 * same ship with room inside.
 */

export type Punto = readonly [x: number, y: number];

export interface Plano {
  /** The `viewBox`: what the camera frames. */
  readonly vista: readonly [x: number, y: number, ancho: number, alto: number];
  /** On a narrow screen the scene hugs the top: the dialogue box needs the rest. */
  readonly arriba: boolean;
  /** Where the ship's own origin lands, how much it grows and how much longer it gets. */
  readonly ox: number;
  readonly oy: number;
  readonly s: number;
  readonly largo: number;
  /** The opening in the hull. */
  readonly abertura: string;
  /** Whether the cabin, with the pilot, is in the frame. */
  readonly cabina: boolean;
  readonly costillas: number;
  /** The pipe, from the source to the engine, with the gap for the operator in between. */
  readonly y: number;
  readonly motor: number;
  readonly hueco: number;
  readonly fuente: number;
  readonly escala: number;
  readonly panel: Punto;
  readonly codigo: { readonly en: Punto; readonly cuerpo: number; readonly renglones: 1 | 2 };
  /** One place per operator on the shelf, in the order of `OPERADORES`. */
  readonly estante: readonly [Punto, Punto, Punto];
  readonly enEstante: number;
  readonly rotulo: 'lado' | 'abajo';
  /** The other two ships, flying alongside. */
  readonly escolta: readonly (readonly [x: number, y: number, escala: number])[];
}

const ANCHO: Plano = {
  // The hull sits at its middle (its body spans about 115 to 520), so the frame starts above the
  // origin: the order is up on top as a title and nothing hangs at the bottom.
  vista: [0, -87, 1440, 810],
  arriba: false,
  ox: 985,
  oy: 330,
  s: 6.6,
  largo: 50,
  abertura:
    'M345 214C372 170 440 153 540 149L870 147C926 147 934 180 938 232C944 304 968 354 1044 360L1208 358C1258 358 1268 386 1238 414C1192 455 1084 478 962 480L522 484C420 482 350 452 330 392C318 342 320 264 345 214Z',
  cabina: true,
  costillas: 118,
  y: 250,
  motor: 396,
  hueco: 640,
  fuente: 874,
  escala: 1.12,
  panel: [778, 176],
  codigo: { en: [640, 374], cuerpo: 19, renglones: 1 },
  estante: [
    [432, 427],
    [712, 427],
    [992, 427],
  ],
  enEstante: 0.78,
  rotulo: 'lado',
  escolta: [
    [1130, 592, 0.62],
    [1330, 560, 0.5],
  ],
};

/** A phone lying down: the same ship, with the camera closer so that the words can be read. */
const BAJO: Plano = { ...ANCHO, vista: [262, 128, 1010, 440], arriba: true, escolta: [] };

/** A phone standing up: the tail end of the ship, with the nose out of the frame. */
const ANGOSTO: Plano = {
  vista: [0, 0, 780, 1120],
  arriba: true,
  ox: 766,
  oy: 500,
  s: 12,
  largo: 0,
  abertura:
    'M132 372C156 250 292 184 440 172L860 160L860 806L440 800C262 792 136 712 120 584C112 504 116 440 132 372Z',
  cabina: false,
  costillas: 150,
  y: 372,
  motor: 222,
  hueco: 460,
  fuente: 700,
  escala: 1.2,
  panel: [640, 232],
  codigo: { en: [462, 508], cuerpo: 24, renglones: 2 },
  estante: [
    [304, 618],
    [486, 618],
    [668, 618],
  ],
  enEstante: 0.95,
  rotulo: 'abajo',
  escolta: [
    [620, 960, 0.8],
    [330, 1020, 0.65],
  ],
};

export function planoPara(ancho: number, alto: number): Plano {
  if (ancho < alto * 0.85) return ANGOSTO;
  return alto < 560 ? BAJO : ANCHO;
}

/** A path of the game's ship, taken to its place in the plan. Absolute M, C, L, V, Q and Z only. */
export function llevar(d: string, p: Plano): string {
  const aX = (x: number): string => (p.ox + (x < -10 ? x - p.largo : x) * p.s).toFixed(1);
  const aY = (y: number): string => (p.oy + y * p.s).toFixed(1);
  return d.replace(/([MCLQV])([^MCLQVZ]*)/g, (_, orden: string, resto: string) => {
    const n = (resto.match(/-?\d*\.?\d+/g) ?? []).map(Number);
    const puestos = n.map((q, i) => (orden === 'V' || i % 2 ? aY(q) : aX(q)));
    return orden + puestos.join(' ');
  });
}
