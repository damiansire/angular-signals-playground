/**
 * La mano que guía en cada página del manual: lo que decide antes de moverse, en funciones puras.
 * La página dice qué hay que tocar (un selector); esto elige el próximo, dónde apoyar el dedo y
 * cuándo "Mostrame" ya hizo todo lo que había para hacer.
 */

/** El primero que falta tocar, en el orden en que se lee; `null` si ya se tocaron todos. */
export function siguienteSinTocar(
  orden: readonly string[],
  tocados: readonly string[],
): string | null {
  const hechos = new Set(tocados);
  return orden.find((id) => !hechos.has(id)) ?? null;
}

export interface Caja {
  readonly left: number;
  readonly top: number;
  readonly width: number;
  readonly height: number;
}

/** Where the finger rests, from the corner of the page, and how far the hand turns around it. */
export interface Apoyo {
  readonly x: number;
  readonly y: number;
  readonly giro: number;
}

/**
 * The glove as `mano-guia` draws it, pointing up: the finger, the palm and the cuff, as left, top,
 * right and bottom. It turns around the fingertip.
 */
const GUANTE: readonly (readonly [number, number, number, number])[] = [
  [13, 3, 27, 41],
  [9, 30, 47, 61],
  [15, 58, 43, 69],
];
export const YEMA = { x: 20, y: 4 } as const;
/** Pixels per unit of the drawing. */
const ESCALA_DEL_GUANTE = 0.875;

/** What each checked point of the glove stands for, in units of the drawing. */
const PASO = 4;
const PUNTOS_DEL_GUANTE = GUANTE.flatMap(([x0, y0, x1, y1]) => {
  const puntos: { x: number; y: number }[] = [];
  for (let x = x0 + PASO / 2; x < x1; x += PASO) {
    for (let y = y0 + PASO / 2; y < y1; y += PASO) puntos.push({ x: x - YEMA.x, y: y - YEMA.y });
  }
  return puntos;
});

/**
 * The ways the hand can come in, the preferred one first: from below and from the right, with the
 * finger at the end of the words. The others are for when that one covers what is around.
 */
const POSTURAS: readonly { giro: number; alFinal: boolean; altura: number }[] = [
  { giro: -28, alFinal: true, altura: 0.6 },
  { giro: 28, alFinal: false, altura: 0.6 },
  { giro: -152, alFinal: true, altura: 0.4 },
  { giro: 152, alFinal: false, altura: 0.4 },
];

/** Points another way in has to spare to be worth the turn: about two letters. */
const VALE_LA_PENA = 6;

/**
 * Where the finger rests, near an end of the target and at mid height: lower, it seemed to point at
 * the line below, and in the middle of a wide one it covered what it says. On a phone the options
 * are so close that the palm covered the next one, so the hand comes in from where it covers fewer
 * `letras`; hanging out of the page counts double, since that part is not seen at all.
 */
export function apoyoDeLaMano(objetivo: Caja, marco: Caja, letras: readonly Caja[]): Apoyo {
  const borde = Math.min(14, objetivo.width * 0.15);
  let mejor: { apoyo: Apoyo; tapa: number } | null = null;
  for (const { giro, alFinal, altura } of POSTURAS) {
    const x = objetivo.left + (alFinal ? objetivo.width - borde : borde);
    const y = objetivo.top + objetivo.height * altura;
    const tapa = loQueTapa({ x, y, giro }, marco, letras);
    if (mejor && tapa > mejor.tapa - VALE_LA_PENA) continue;
    const apoyo = { x: Math.round(x - marco.left), y: Math.round(y - marco.top), giro };
    mejor = { apoyo, tapa };
  }
  return mejor!.apoyo;
}

function loQueTapa({ x, y, giro }: Apoyo, marco: Caja, letras: readonly Caja[]): number {
  const cos = Math.cos((giro * Math.PI) / 180) * ESCALA_DEL_GUANTE;
  const sin = Math.sin((giro * Math.PI) / 180) * ESCALA_DEL_GUANTE;
  let tapa = 0;
  for (const p of PUNTOS_DEL_GUANTE) {
    const px = x + p.x * cos - p.y * sin;
    const py = y + p.x * sin + p.y * cos;
    if (!adentro(px, py, marco)) tapa += 2;
    else if (letras.some((l) => adentro(px, py, l))) tapa += 1;
  }
  return tapa;
}

function adentro(x: number, y: number, c: Caja): boolean {
  return x >= c.left && x <= c.left + c.width && y >= c.top && y <= c.top + c.height;
}

export function mismoApoyo(a: Apoyo | null, b: Apoyo | null): boolean {
  return a === b || (!!a && !!b && a.x === b.x && a.y === b.y && a.giro === b.giro);
}

/** Where the hand goes for `objetivo`, with the page as it is now. */
export function dondeApoya(objetivo: Element, marco: Element): Apoyo {
  return apoyoDeLaMano(
    cajaDeLoQueDice(objetivo),
    marco.getBoundingClientRect(),
    letrasCercaDe(objetivo, marco),
  );
}

/** The reach of the glove around a target, whichever way it comes in. */
const ALCANCE = 70;

/** The lines of text, and the fields, that the hand could cover while it touches `objetivo`. */
function letrasCercaDe(objetivo: Element, marco: Element): Caja[] {
  const cerca = objetivo.getBoundingClientRect();
  const alcanza = (c: DOMRect): boolean =>
    c.width > 1 &&
    c.right > cerca.left - ALCANCE &&
    c.left < cerca.right + ALCANCE &&
    c.bottom > cerca.top - ALCANCE &&
    c.top < cerca.bottom + ALCANCE;
  const seVe = (e: Element | null): boolean =>
    !!e?.checkVisibility({ visibilityProperty: true, opacityProperty: true }) &&
    !e.closest('.sr-only');

  const letras = [...marco.querySelectorAll('input, select, textarea')]
    .filter(seVe)
    .map((e) => e.getBoundingClientRect());
  const textos = document.createTreeWalker(marco, NodeFilter.SHOW_TEXT);
  const rango = document.createRange();
  for (let nodo = textos.nextNode(); nodo; nodo = textos.nextNode()) {
    if (!nodo.textContent?.trim()) continue;
    rango.selectNodeContents(nodo);
    if (!alcanza(rango.getBoundingClientRect()) || !seVe(nodo.parentElement)) continue;
    letras.push(...rango.getClientRects());
  }
  return letras.filter(alcanza);
}

/**
 * The box of what a target says, for the finger to rest at the end of its words: a button as wide as
 * its column ends far from them, and on that edge the hand pointed at nothing. Never wider than the
 * target: a long line of code is cut by its button.
 */
export function cajaDeLoQueDice(objetivo: Element): Caja {
  const caja = objetivo.getBoundingClientRect();
  const textos = document.createTreeWalker(objetivo, NodeFilter.SHOW_TEXT);
  const rango = document.createRange();
  let fin = 0;
  for (let nodo = textos.nextNode(); nodo; nodo = textos.nextNode()) {
    if (!nodo.textContent?.trim()) continue;
    if (!nodo.parentElement?.checkVisibility({ visibilityProperty: true })) continue;
    rango.selectNodeContents(nodo);
    fin = Math.max(fin, rango.getBoundingClientRect().right);
  }
  if (fin === 0) return caja;
  const width = Math.min(caja.width, fin + AIRE_DESPUES_DEL_TEXTO - caja.left);
  return { left: caja.left, top: caja.top, width, height: caja.height };
}
/** Past the last letter, so the finger does not cover it. */
const AIRE_DESPUES_DEL_TEXTO = 18;

/**
 * "Mostrame" toca lo que la página señala hasta que no señala nada. Si después de un toque señala lo
 * mismo, la página no avanza sola con ese toque: se para ahí en vez de tocarlo para siempre.
 */
export function sigueMostrando(
  antes: string | null,
  ahora: string | null,
  pasos: number,
  tope: number,
): boolean {
  return ahora !== null && ahora !== antes && pasos < tope;
}
