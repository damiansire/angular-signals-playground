/**
 * Geometry of the Tusi couple the prologue draws: N puntos hacen movimiento armónico simple sobre N diámetros
 * repartidos cada π/n; sincronizados, sus posiciones caen en cada instante sobre un círculo (de radio
 * R/2) que parece rodar. Todo acá es función pura sobre números: se testea sin DOM ni navegador.
 */

/**
 * Distancia con signo del punto al centro sobre su diámetro, en la fase `ph`: s = R·cos(ph − θ).
 * Es MAS puro: máximo (±R) en los extremos, cero al pasar por el centro.
 */
export function dotOffset(radius: number, ph: number, theta: number): number {
  return radius * Math.cos(ph - theta);
}

/**
 * Centro del círculo emergente (radio R/2) sobre el que caen los puntos de un mismo color en la fase
 * `ph`. `sign` +1 para un color y −1 para el opuesto (los dos círculos entrelazados).
 */
export function emergentCircleCenter(
  radius: number,
  ph: number,
  cx: number,
  cy: number,
  sign: 1 | -1,
): { x: number; y: number } {
  return {
    x: cx + (sign * radius * Math.cos(ph)) / 2,
    y: cy + (sign * radius * Math.sin(ph)) / 2,
  };
}

/**
 * Ángulo del diámetro número `k` (0-indexado) en orden de BISECCIÓN: cada línea nueva cae en la mitad
 * de un hueco existente, así las ya dibujadas nunca se mueven (a diferencia de repartir n cada π/n, que
 * rota todo en cada alta). Es la secuencia de van der Corput base 2 escalada a [0, π): 0 (horizontal),
 * π/2 (vertical), π/4, 3π/4, π/8, 5π/8, 3π/8, 7π/8… El ángulo de `k` no depende de cuántas líneas haya.
 */
export function bisectAngle(k: number): number {
  let frac = 0;
  let denom = 1;
  let n = k;
  while (n > 0) {
    denom *= 2;
    frac += (n % 2) / denom;
    n = Math.floor(n / 2);
  }
  return frac * Math.PI;
}
