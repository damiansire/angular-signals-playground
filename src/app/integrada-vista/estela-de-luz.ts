/**
 * The way of a light that flies across the hill's sky, and the tail it leaves. Pure: the scene
 * draws it frame by frame. It was a straight bar with a blunt end turned toward the sun (Damian,
 * 2026-12-20: «la estela está muy recta»); a light someone sends goes up, bows and leans in, and its
 * tail is the way it came, thinner the older it is.
 */
export interface Punto {
  readonly x: number;
  readonly y: number;
}

/** How far up the arc bows, as a share of the distance. */
const ALTURA = 0.34;

/**
 * The point of the way at `u` (0 to 1). It leaves upwards and comes into the sun from above. One
 * clean arc: swaying on it, the two bends cancelled out and the tail was straight again halfway.
 */
export function puntoDelVuelo(desde: Punto, hasta: Punto, u: number): Punto {
  const k = Math.min(1, Math.max(0, u));
  const dx = hasta.x - desde.x;
  const dy = hasta.y - desde.y;
  const lejos = Math.hypot(dx, dy) || 1;
  const sube = lejos * ALTURA;
  const c1 = { x: desde.x + dx * 0.12, y: desde.y + dy * 0.1 - sube };
  const c2 = { x: desde.x + dx * 0.68, y: hasta.y - sube * 0.75 };
  const a = 1 - k;
  const cubica = (p: number, q: number, r: number, s: number): number =>
    a * a * a * p + 3 * a * a * k * q + 3 * a * k * k * r + k * k * k * s;
  return {
    x: cubica(desde.x, c1.x, c2.x, hasta.x),
    y: cubica(desde.y, c1.y, c2.y, hasta.y),
  };
}

/** Gathers itself, runs and slows down as it goes in. */
export function ritmoDelVuelo(v: number): number {
  const k = Math.min(1, Math.max(0, v));
  return k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
}

/** The way between `cola` and `cabeza`, from the tail to the head. */
export function tramoDelVuelo(
  desde: Punto,
  hasta: Punto,
  cola: number,
  cabeza: number,
  pasos = 18,
): Punto[] {
  return Array.from({ length: pasos + 1 }, (_, i) =>
    puntoDelVuelo(desde, hasta, cola + ((cabeza - cola) * i) / pasos),
  );
}

/**
 * A ribbon along `puntos`, from nothing at the tail to `ancho` at the head, as a closed path. Empty
 * while it has no length: a light that has not left has no tail.
 */
export function cintaAfinada(puntos: readonly Punto[], ancho: number): string {
  const ultimo = puntos.length - 1;
  if (ultimo < 2) return '';
  const largo = Math.hypot(puntos[ultimo].x - puntos[0].x, puntos[ultimo].y - puntos[0].y);
  if (largo < 1) return '';
  const lado = (signo: 1 | -1): Punto[] =>
    puntos.map((p, i) => {
      const a = puntos[Math.max(0, i - 1)];
      const b = puntos[Math.min(ultimo, i + 1)];
      const d = Math.hypot(b.x - a.x, b.y - a.y) || 1;
      const w = (signo * ancho * Math.pow(i / ultimo, 1.3)) / 2;
      return { x: p.x - ((b.y - a.y) / d) * w, y: p.y + ((b.x - a.x) / d) * w };
    });
  const contorno = [...lado(1), ...lado(-1).reverse()];
  return `M${contorno.map((p) => `${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join('L')}Z`;
}
