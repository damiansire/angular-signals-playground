/**
 * The things of the programmer's room that are looked at up close: the poster, the mug, the hand on
 * the keys, the print on the hoodie and the editor's hint for the player's Tab.
 */
import { el } from '../../libs/svg';
import { TINTA } from '../../components-draw/tripulacion/nave-del-prologo';
import { DIBUJO_DEL_POSTER, POSTER } from './poster-del-cuarto';

const P = 'lore';

/** The poster, pinned to the wall: paper edge, its drawing, and the dusk of the room over it. */
export function dibujarPoster(padre: SVGGElement): void {
  const g = el(padre, 'g', { transform: 'translate(1282 96) rotate(-1.2) scale(.62)' });
  const { ancho, alto } = POSTER;
  const hoja = { x: -9, y: -9, width: ancho + 18, height: alto + 18, rx: 4 };
  el(g, 'rect', { ...hoja, x: -3, y: 1, fill: '#0c0818', opacity: 0.45 });
  el(g, 'rect', { ...hoja, fill: '#d8cbe6' });
  el(g, 'g').innerHTML = DIBUJO_DEL_POSTER;
  // Lit by the lamp from below: the top stays in the room's shade.
  const defs = el(g, 'defs');
  const sombra = el(defs, 'linearGradient', {
    id: `${P}-sombra-del-poster`,
    x1: 0,
    y1: 0,
    x2: 0,
    y2: 1,
  });
  el(sombra, 'stop', { offset: 0, 'stop-color': '#140f26', 'stop-opacity': 0.42 });
  el(sombra, 'stop', { offset: 1, 'stop-color': '#140f26', 'stop-opacity': 0.08 });
  el(g, 'rect', { ...hoja, fill: `url(#${P}-sombra-del-poster)` });
  // Four strips of tape: someone put it up by hand.
  for (const [x, y, giro] of [
    [0, 0, -45],
    [ancho, 0, 45],
    [0, alto, 45],
    [ancho, alto, -45],
  ]) {
    el(g, 'rect', {
      x: -20,
      y: -7,
      width: 40,
      height: 14,
      fill: '#f2e3b0',
      opacity: 0.6,
      transform: `translate(${x} ${y}) rotate(${giro})`,
    });
  }
}

/** The mug seen a little from above, so the coffee in it shows. Returns its wisps of steam. */
export function dibujarTaza(padre: SVGGElement): readonly SVGPathElement[] {
  const g = el(padre, 'g', { transform: 'translate(1168 572) scale(1.42)' });
  el(g, 'ellipse', { cx: 24, cy: 58, rx: 30, ry: 5, fill: '#1c1436', opacity: 0.4 });
  const asa = 'M40 20C62 16 64 46 38 46';
  el(g, 'path', { d: asa, fill: 'none', stroke: TINTA, 'stroke-width': 12 });
  el(g, 'path', { d: asa, fill: 'none', stroke: '#e8744f', 'stroke-width': 6.5 });
  el(g, 'path', {
    d: 'M0 9L42 9 38 52C37 60 5 60 4 52Z',
    fill: '#ff8a5c',
    stroke: TINTA,
    'stroke-width': 2.6,
  });
  el(g, 'path', { d: 'M30 16L28 54C33 53 37 53 38 50L41 15Z', fill: '#d9694a', opacity: 0.55 });
  el(g, 'path', {
    d: 'M8 22L10 48',
    stroke: '#fff',
    'stroke-opacity': 0.45,
    'stroke-width': 3.4,
    'stroke-linecap': 'round',
  });
  el(g, 'ellipse', {
    cx: 21,
    cy: 9,
    rx: 21,
    ry: 9,
    fill: '#ffb591',
    stroke: TINTA,
    'stroke-width': 2.6,
  });
  el(g, 'ellipse', { cx: 21, cy: 10, rx: 16.6, ry: 6.3, fill: '#3b1d12' });
  // Its crema along the far edge, and the lamp in it.
  el(g, 'path', {
    d: 'M6.5 10.5C8 5.6 15 4.4 21 4.4S34 5.6 35.5 10.5',
    fill: 'none',
    stroke: '#b9733f',
    'stroke-width': 1.8,
    'stroke-linecap': 'round',
  });
  el(g, 'ellipse', { cx: 27, cy: 11.4, rx: 4.6, ry: 1.5, fill: '#ffd9a0', opacity: 0.75 });
  return [0, 1].map((k) =>
    el(g, 'path', {
      fill: 'none',
      stroke: '#f4eaff',
      'stroke-opacity': 0.5,
      'stroke-width': 4,
      'stroke-linecap': 'round',
      transform: `translate(${13 + k * 15} 3) scale(.8)`,
    }),
  );
}

/**
 * The hand on the keys, palm and four fingers that press one by one, plus the thumb under them. It
 * was a mitten with three lines. Returns the fingers, each drawn at rest: they go down on their own.
 */
export function dibujarMano(padre: SVGGElement): {
  readonly mano: SVGGElement;
  readonly dedos: readonly SVGGElement[];
} {
  const mano = el(padre, 'g', { transform: 'translate(760 676)' });
  const g = el(mano, 'g', { transform: 'scale(1.18)' });
  const PIEL = '#e9b48f';
  const dedo = (d: string, ancho: number): SVGGElement => {
    const f = el(g, 'g');
    for (const [stroke, w] of [
      [TINTA, ancho + 4.6],
      [PIEL, ancho],
    ] as const) {
      el(f, 'path', {
        d,
        fill: 'none',
        stroke,
        'stroke-width': w,
        'stroke-linecap': 'round',
        'stroke-linejoin': 'round',
      });
    }
    return f;
  };
  dedo('M-14 4Q-6 12 4 10', 7);
  // From the little finger, furthest from whoever looks, to the index.
  const dedos = [
    dedo('M8 -12Q27 -16 33 -2L34 5', 6.4),
    dedo('M4 -13Q19 -20 25 -4L26 7', 7.2),
    dedo('M-1 -12Q10 -20 16 -3L17 8', 7.4),
    dedo('M-7 -10Q1 -16 7 -2L8 8', 7.4),
  ];
  el(g, 'path', {
    d: 'M-26 2C-27-9-18-17-6-18C4-19 12-16 12-11C12-6 6-4 2-2C-2 2-6 9-13 12C-20 14-25 10-26 2Z',
    fill: PIEL,
    stroke: TINTA,
    'stroke-width': 2.4,
    'stroke-linejoin': 'round',
  });
  // The knuckles, and the side of the palm the screen does not reach.
  el(g, 'path', {
    d: 'M-7-9Q-4-12-1-10M1-11Q4-14 7-11',
    fill: 'none',
    stroke: '#b9775a',
    'stroke-width': 1.8,
    'stroke-linecap': 'round',
  });
  el(g, 'path', { d: 'M-25 4C-22 12-15 12-9 7C-14 6-20 2-25 4Z', fill: '#c98d6c', opacity: 0.7 });
  return { mano, dedos };
}

/**
 * Angular's shield printed on the back of the hoodie: no outline, the cloth's colour through it, bent
 * with the back, and the hoodie's folds going over it. Drawn before the folds. It was a sticker on top.
 */
export function dibujarEstampado(padre: SVGGElement): void {
  const g = el(padre, 'g', { transform: 'translate(470 802) rotate(-3) scale(1.5 1.46)' });
  const escudo = 'M0-40Q18-36 34-28Q33-4 27 20Q14 29 0 35Q-14 29-27 20Q-33-4-34-28Q-18-36 0-40Z';
  el(g, 'path', { d: escudo, fill: '#e3224f' });
  el(g, 'path', { d: 'M0-40Q18-36 34-28Q33-4 27 20Q14 29 0 35Z', fill: '#b5123f', opacity: 0.8 });
  el(g, 'path', {
    d: 'M-15 15Q-6-6 0-23Q7-6 15 15M-9 3Q0 5 9 3',
    fill: 'none',
    stroke: '#f6e4ee',
    'stroke-width': 6.4,
    'stroke-linejoin': 'round',
  });
  // The cloth over the ink: the same shade as the rest of the back.
  el(g, 'path', { d: escudo, fill: `url(#${P}-buzo)`, opacity: 0.3 });
  // Folds crossing the print, dark and lit, so it bends with the back; short of the letter, which
  // they seemed to strike out.
  el(g, 'path', {
    d: 'M-34-12C-29-7-24-6-18-6M-29 11C-25 14-21 15-17 15M34-6C29 0 24 2 18 2',
    fill: 'none',
    stroke: '#2e2350',
    'stroke-width': 3,
    'stroke-linecap': 'round',
    opacity: 0.42,
  });
  el(g, 'path', {
    d: 'M-33-8C-28-3-24-3-19-3M33-2C28 4 24 5 19 5',
    fill: 'none',
    stroke: '#c3b0f0',
    'stroke-width': 1.5,
    'stroke-linecap': 'round',
    opacity: 0.4,
  });
}

/** The hint for the player's Tab: placed and scaled by the film; its key goes down on its own. */
export interface AyudaDelTab {
  readonly g: SVGGElement;
  readonly tecla: SVGGElement;
  readonly onda: SVGElement;
}

/** Where the hint is, in the room: over the grey suggestion, inside the close-up of the AI. */
export const LUGAR_DE_LA_AYUDA = { x: 998, y: 376 } as const;

/**
 * What to press and what for, in words: the key alone did not say it was for whoever plays
 * (Damian, 2026-12-20). On a touch screen it says to tap, not a key nobody has.
 */
export function dibujarAyudaDelTab(padre: SVGGElement, tactil: boolean): AyudaDelTab {
  const g = el(padre, 'g', { opacity: 0 });
  const media = 84;
  el(g, 'path', {
    d: `M${-media + 11}-18H${media - 11}Q${media}-18 ${media}-7V7Q${media} 18 ${media - 11} 18H-34L-42 27L-46 18H${-media + 11}Q${-media} 18 ${-media} 7V-7Q${-media}-18 ${-media + 11}-18Z`,
    fill: '#fff6e3',
    stroke: '#ffc65c',
    'stroke-width': 2,
    'stroke-linejoin': 'round',
  });
  const onda = tactil
    ? el(g, 'circle', { cx: -60, r: 12, fill: 'none', stroke: '#c77a12', 'stroke-width': 1.8 })
    : el(g, 'rect', {
        x: -79,
        y: -13,
        width: 38,
        height: 25,
        rx: 6,
        fill: 'none',
        stroke: '#eb9b3c',
        'stroke-width': 2,
      });
  if (!tactil) el(g, 'rect', { x: -78, y: -8, width: 36, height: 21, rx: 5, fill: '#b06a12' });
  const tecla = el(g, 'g');
  if (tactil) {
    el(tecla, 'circle', { cx: -60, r: 6.5, fill: '#eb9b3c', stroke: TINTA, 'stroke-width': 1.6 });
  } else {
    el(tecla, 'rect', {
      x: -78,
      y: -12,
      width: 36,
      height: 21,
      rx: 5,
      fill: '#ffc65c',
      stroke: TINTA,
      'stroke-width': 1.6,
    });
    const letra = el(tecla, 'text', {
      x: -60,
      y: 2.6,
      'text-anchor': 'middle',
      fill: TINTA,
      'font-size': 11.5,
      'font-weight': 800,
      'font-family': "'JetBrains Mono', ui-monospace, monospace",
    });
    letra.textContent = 'Tab';
  }
  const renglones = tactil
    ? [$localize`Toca la pantalla`, $localize`para completar el código`]
    : [$localize`Presiona Tab para`, $localize`completar el código`];
  renglones.forEach((r, k) => {
    const t = el(g, 'text', {
      x: -34,
      y: -2.5 + k * 12,
      fill: TINTA,
      'font-size': tactil ? 9.6 : 11.4,
      'font-weight': 700,
      'font-family': "'Baloo 2', system-ui, sans-serif",
    });
    t.textContent = r;
  });
  return { g, tecla, onda };
}
