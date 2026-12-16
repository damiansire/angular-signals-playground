/**
 * The gem's outline in the drawing's own units (`viewBox` 0 0 1080 1080), clockwise from its top
 * point. It is what her crystal is cut from when she resonates and where the wisps of light grow
 * from when she dissolves: one outline, so the facets and the wisps sit on the same edges.
 */
export interface PuntoDeLaGema {
  readonly x: number;
  readonly y: number;
}

export const CONTORNO_DE_LA_GEMA: readonly PuntoDeLaGema[] = [
  { x: 581, y: 174 },
  { x: 655, y: 187 },
  { x: 909, y: 428 },
  { x: 922, y: 459 },
  { x: 812, y: 712 },
  { x: 716, y: 747 },
  { x: 566, y: 835 },
  { x: 507, y: 829 },
  { x: 330, y: 700 },
  { x: 300, y: 667 },
  { x: 255, y: 400 },
  { x: 274, y: 356 },
];

/** Where the facets meet: a little above the middle, where the light would gather in a cut stone. */
export const CENTRO_DE_LA_GEMA: PuntoDeLaGema = { x: 585, y: 430 };

export interface Faceta {
  readonly d: string;
  /** 0, 1 or 2: three tones alternate, so neighbouring facets never look the same. */
  readonly tono: number;
}

/**
 * The crystal's facets: each side of the outline split at its middle, and a triangle from the
 * center to each half. With one triangle per side the stone looked cut in big slices, not faceted.
 */
export function facetas(
  contorno: readonly PuntoDeLaGema[] = CONTORNO_DE_LA_GEMA,
  centro: PuntoDeLaGema = CENTRO_DE_LA_GEMA,
): Faceta[] {
  const c = `M${centro.x} ${centro.y}`;
  return contorno.flatMap((p, i) => {
    const q = contorno[(i + 1) % contorno.length];
    const m = { x: Math.round((p.x + q.x) / 2), y: Math.round((p.y + q.y) / 2) };
    return [
      { d: `${c}L${p.x} ${p.y}L${m.x} ${m.y}Z`, tono: (2 * i) % 3 },
      { d: `${c}L${m.x} ${m.y}L${q.x} ${q.y}Z`, tono: (2 * i + 1) % 3 },
    ];
  });
}
