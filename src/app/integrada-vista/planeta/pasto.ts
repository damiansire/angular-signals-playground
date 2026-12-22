/** A tuft of grass standing on (0, 0), `h` tall. The same grass on Angie's planet and on the base. */
export function mataDePasto(h: number): string {
  const f = (v: number): string => v.toFixed(1);
  return (
    `M-7 3Q-9 ${f(-h * 0.5)} -13 ${f(-h * 0.9)}Q-5 ${f(-h * 0.5)} -2 3Z` +
    `M-3 3Q-2 ${f(-h * 0.7)} 2 ${f(-h * 1.3)}Q4 ${f(-h * 0.6)} 3 3Z` +
    `M2 3Q6 ${f(-h * 0.5)} 12 ${f(-h)}Q10 ${f(-h * 0.4)} 7 3Z`
  );
}

export const COLORES_DE_FLOR = ['#ffffff', '#ffd46a', '#ff9fcf', '#c9b6ff'] as const;
