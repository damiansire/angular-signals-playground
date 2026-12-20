/**
 * The way of her hands from where they are to the hug, with the lamp in them. One lamp in one hand:
 * it used to be two drawings swapped with a fade, and on the hill the lamp jumped from the raised
 * hand to her chest and back (Damian, 2026-12-20: «hay saltos», «no es continuo»). Pure: the
 * component copies these numbers into the SVG.
 */
export interface Punto {
  readonly x: number;
  readonly y: number;
}

/** Where a hand is before the hug, in the hug's own drawing, with its sway: degrees, clockwise. */
export interface ManoLibre extends Punto {
  readonly giro: number;
}

export interface Abrazo {
  readonly brazoL: string;
  readonly brazoR: string;
  readonly manoL: string;
  readonly manoR: string;
  readonly lampara: string;
}

/** The middle of each fist in its own drawing, and the point of the lamp that her fist holds. */
export const PUNO_L: Punto = { x: 183.5, y: 489.5 };
export const PUNO_R: Punto = { x: 912, y: 728 };
export const MANGO: Punto = { x: 184, y: 470 };

/** The hug itself: both fists around the lamp's base, under her mouth. */
export const EN_EL_PECHO = {
  manoL: { x: 500, y: 810, giro: -18 },
  manoR: { x: 602, y: 816, giro: 16 },
  mango: { x: 550, y: 844 },
  lampara: 0.64,
  mano: 0.8,
} as const;

const mezcla = (a: number, b: number, k: number): number => a + (b - a) * k;
const suave = (v: number): number => {
  const k = Math.min(1, Math.max(0, v));
  return k * k * (3 - 2 * k);
};
const entre = (a: Punto, b: Punto, k: number): Punto => ({
  x: mezcla(a.x, b.x, k),
  y: mezcla(a.y, b.y, k),
});
/** A point of a Bézier curve of any degree. */
function enLaCurva(puntos: readonly Punto[], k: number): Punto {
  let p = puntos;
  while (p.length > 1) p = p.slice(1).map((q, i) => entre(p[i], q, k));
  return p[0];
}
const n = (v: number): string => v.toFixed(2);

/**
 * `p`: 0, the hands where they were; 1, the hug. They go around her, outside the gem, and not
 * through her face: down along her side, then under the gem's tip and up to her chest.
 */
export function abrazar(p: number, l: ManoLibre, r: ManoLibre): Abrazo {
  const A = EN_EL_PECHO;
  const manoL = enLaCurva([l, { x: 40, y: 700 }, { x: 250, y: 905 }, A.manoL], p);
  const manoR = enLaCurva([r, { x: 930, y: 850 }, { x: 750, y: 905 }, A.manoR], p);
  // The lamp's arm is drawn behind the gem and the hug in front of it: it starts a little out, so
  // its round end does not show over the gem's edge.
  const hombroL = entre({ x: 268, y: 558 }, { x: 290, y: 590 }, p);
  const hombroR = entre({ x: 828.7, y: 623.8 }, { x: 826, y: 640 }, p);
  // The elbow of the free arm follows its hand, whatever it was doing; in the hug it goes out.
  const codoL = entre(
    entre({ x: 215, y: 550 }, { x: l.x + 22, y: l.y + 46 }, 0.5),
    { x: 340, y: 800 },
    suave(p),
  );
  const codoR = entre(
    entre({ x: 855, y: 680 }, { x: (828.7 + r.x) / 2, y: (623.8 + r.y) / 2 }, 0.5),
    { x: 780, y: 826 },
    suave(p),
  );
  const brazo = (a: Punto, c: Punto, b: Punto): string =>
    `M${n(a.x)} ${n(a.y)}Q${n(c.x)} ${n(c.y)} ${n(b.x)} ${n(b.y)}`;
  const tam = mezcla(1, A.mano, p);
  const mano = (m: Punto, giro: number, centro: Punto): string =>
    `translate(${n(m.x)} ${n(m.y)}) rotate(${n(giro)}) scale(${n(tam)}) ` +
    `translate(${-centro.x} ${-centro.y})`;
  // Her fist carries the lamp all the way; at her chest it settles between the two hands.
  const g = (l.giro * Math.PI) / 180;
  const dx = MANGO.x - PUNO_L.x;
  const dy = MANGO.y - PUNO_L.y;
  const enElPuno = {
    x: manoL.x + dx * Math.cos(g) - dy * Math.sin(g),
    y: manoL.y + dx * Math.sin(g) + dy * Math.cos(g),
  };
  const alPecho = {
    x: manoL.x + A.mango.x - A.manoL.x,
    y: manoL.y + A.mango.y - A.manoL.y,
  };
  const mango = entre(enElPuno, alPecho, suave((p - 0.35) / 0.65));
  return {
    brazoL: brazo(hombroL, codoL, manoL),
    brazoR: brazo(hombroR, codoR, manoR),
    manoL: mano(manoL, mezcla(l.giro, A.manoL.giro, p), PUNO_L),
    manoR: mano(manoR, mezcla(r.giro, A.manoR.giro, p), PUNO_R),
    lampara:
      `translate(${n(mango.x)} ${n(mango.y)}) rotate(${n(l.giro * (1 - p))}) ` +
      `scale(${n(mezcla(1, A.lampara, suave(p)))}) translate(${-MANGO.x} ${-MANGO.y})`,
  };
}
