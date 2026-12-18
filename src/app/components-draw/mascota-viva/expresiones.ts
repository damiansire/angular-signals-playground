/**
 * What Angie's face and arms say while she talks. Each one is a rest for her springs, laid over the
 * rest of her posture, plus the parts the CSS fades in (closed eyes, a small or sad mouth, the hug).
 *
 * - `neutral`: her posture's own rest.
 * - `nostalgia`: eyes down and a small half smile, for the hints of the loop and what she remembers.
 * - `silencio`: eyes closed and the lamp held against her chest, while the scout's signal comes in.
 * - `no_intervenir`: brows of empathy, a soft sad mouth and both palms open to the sides.
 * - `guia`: a bright smile and the lamp raised and lit, while she explains how this world works.
 */
export type Expresion = 'neutral' | 'nostalgia' | 'silencio' | 'no_intervenir' | 'guia';

export const EXPRESIONES: readonly Expresion[] = [
  'neutral',
  'nostalgia',
  'silencio',
  'no_intervenir',
  'guia',
];

/**
 * Where each spring rests in each expression. Arms turn from the shoulder, in degrees, clockwise:
 * the lamp arm points up and to the left, so more is higher; the other hangs down to the right, so
 * less raises it.
 */
export const POSE_DE_EXPRESION: Readonly<Record<Expresion, Readonly<Record<string, number>>>> = {
  neutral: {},
  nostalgia: { pena: 1, mirarY: 8, mirarX: -5, cara: -4, cejas: 2 },
  // The hug in front of her chest is drawn on its own. The lamp arm turns until the gem hides the
  // lamp (it is gone past 60) and the other one folds in along the hug's own arm; only then the hug
  // comes in. Swapped in place, two pairs of arms and two lamps showed at once.
  silencio: { cejas: 3, mirarY: 0, brazoL: 70, brazoR: 65 },
  no_intervenir: { empatia: 1, cejas: -3, brazoL: -16, brazoR: -84 },
  // Higher, the lamp went behind her head: raised beside it, it is seen whole.
  guia: { cejas: -12, mirarY: -4, brazoL: 16 },
};

/** The rest of a posture with an expression on top: what the expression says wins. */
export function reposoCon(
  reposo: Readonly<Record<string, number>>,
  expresion: Expresion,
): Record<string, number> {
  return { ...reposo, ...POSE_DE_EXPRESION[expresion] };
}
