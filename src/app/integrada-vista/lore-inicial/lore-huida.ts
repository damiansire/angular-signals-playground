/**
 * The flight: the warm lights that are left lift off the Earth and go into Zone.js space, «un
 * espacio lento y difícil de navegar» (Damian, 2026-12-20). Fast while they flee; once inside they
 * lose their speed and wind between rocks and currents. Pure, like `lore-escena.ts`.
 */
import { azar } from '../../libs/azar';
import type { MomentosDelLore } from './lore-guion';
import { PLANETA, ZONE, clamp01, tramo, type Ciudad, type Punto } from './lore-escena';

export interface Piedra extends Punto {
  readonly r: number;
  readonly semilla: number;
}

/** What floats in Zone.js space, around where the camera stops: there is no straight way through. */
export const PIEDRAS_DE_ZONE: readonly Piedra[] = [
  [-560, -130, 104],
  [-250, -300, 62],
  [-70, -20, 78],
  [230, -250, 96],
  [420, 40, 66],
  [690, -150, 118],
  [-820, 130, 88],
  [-330, 150, 46],
  [150, 170, 52],
  [980, 60, 92],
  [-1080, -240, 120],
  [-40, -420, 70],
  [560, -420, 80],
].map(([x, y, r], semilla) => ({ x: ZONE.x + x, y: ZONE.y + y, r, semilla }));

/** Everybody leaves within the first line; the second one is for getting lost in Zone.js space. */
export function ritmoDelDespegue(M: MomentosDelLore): number {
  return Math.max(0.6, (M.zone - M.despegan) / 4300);
}

/** Before lifting off, a warm light swells: the gesture of someone getting up. */
export function latidoAntesDeDespegar(c: Ciudad, t: number, M: MomentosDelLore): number {
  if (!c.sobrevive) return 0;
  const despega = M.despegan + c.demora * ritmoDelDespegue(M);
  const u = tramo(t, despega - 420, despega);
  return Math.sin(Math.PI * u);
}

const suave = (v: number): number => {
  const k = clamp01(v);
  return k * k * (3 - 2 * k);
};

/** How much room a light leaves around a rock. */
const AIRE = 26;

/** Where a light comes into Zone.js space, clear of the rocks. */
export function entradaDe(c: Ciudad): Punto {
  let { x, y } = c.entrada;
  for (const p of PIEDRAS_DE_ZONE) {
    const d = Math.hypot(x - p.x, y - p.y) || 1;
    const falta = p.r + AIRE + 14 - d;
    if (falta <= 0) continue;
    x += ((x - p.x) / d) * falta;
    y += ((y - p.y) / d) * falta;
  }
  return { x, y };
}

/** The most a light drifts from where it came in, over the whole line. */
const DERIVA = 150;

/**
 * How freely it drifts there, 0 to 1: as far as the nearest rock allows, so it never has to be pushed
 * out of one. Pushed, some light always jumped from one side of a rock to the other.
 */
export function holguraDe(entrada: Punto): number {
  const hueco = Math.min(
    ...PIEDRAS_DE_ZONE.map((p) => Math.hypot(entrada.x - p.x, entrada.y - p.y) - p.r),
  );
  return Math.min(1, Math.max(0.15, hueco / DERIVA));
}

/** Where a light is `ms` after it left. `vuelo`: how long its run up to Zone.js space takes. */
export function puntoDeLaHuida(
  c: Ciudad,
  ms: number,
  vuelo: number,
  entrada: Punto = entradaDe(c),
  holgura: number = holguraDe(entrada),
): Punto {
  const desde = vuelo * 0.72;
  // Inside, what is left is a crawl: a slow push to the left, and currents that carry it off.
  let deriva: Punto = entrada;
  if (ms > desde) {
    const w = (ms - desde) / 1000;
    const crece = holgura * suave(w / 1.6);
    const fase = c.entrada.x * 0.013 + c.entrada.y * 0.021;
    deriva = {
      x:
        entrada.x +
        crece * (-13 * w + Math.sin(w * 0.9 + fase) * 44 + Math.sin(w * 2.1 + fase * 2) * 9),
      y: entrada.y + crece * (-5 * w + Math.sin(w * 1.2 + fase * 1.7) * 32),
    };
  }
  // Out of the planet first (along its normal), then bent toward its way into Zone.js space.
  const nx = c.x - PLANETA.x;
  const ny = c.y - PLANETA.y;
  const d = Math.hypot(nx, ny) || 1;
  const control = { x: c.x + (nx / d) * 260 + 60, y: c.y + (ny / d) * 200 - 820 };
  const k = suave(ms / vuelo);
  const a = 1 - k;
  return {
    x: a * a * c.x + 2 * a * k * control.x + k * k * deriva.x,
    y: a * a * c.y + 2 * a * k * control.y + k * k * deriva.y,
  };
}

export interface Chispa extends Punto {
  /** The way it came, from its tail to itself. */
  readonly camino: readonly Punto[];
  readonly opacidad: number;
  /** 0 fleeing, 1 inside Zone.js space: there it is seen from closer. */
  readonly dentro: number;
}

/** How long ago the end of a tail was: the same for all, so whoever runs has a longer one. */
const COLA_MS = 320;
const PASOS_DE_LA_COLA = 7;

/** A surviving light in flight, or `null` while it is still on the ground. */
export function chispaDe(c: Ciudad, t: number, M: MomentosDelLore): Chispa | null {
  if (!c.sobrevive) return null;
  const ritmo = ritmoDelDespegue(M);
  const ms = t - M.despegan - c.demora * ritmo;
  if (ms <= 0) return null;
  const vuelo = c.vuelo * ritmo;
  const entrada = entradaDe(c);
  const holgura = holguraDe(entrada);
  const camino = Array.from({ length: PASOS_DE_LA_COLA + 1 }, (_, i) =>
    puntoDeLaHuida(
      c,
      Math.max(0, ms - COLA_MS * (1 - i / PASOS_DE_LA_COLA)),
      vuelo,
      entrada,
      holgura,
    ),
  );
  const { x, y } = camino[PASOS_DE_LA_COLA];
  const dentro = suave((ms - vuelo * 0.6) / (vuelo * 0.5));
  // Inside, each one flickers at its own pace: lost, not gone.
  const titila = 1 - dentro * 0.3 * (0.5 + 0.5 * Math.sin(ms * 0.004 + azar(c.vuelo) * 6));
  return { x, y, camino, dentro, opacidad: clamp01(ms / 160) * titila };
}

/** How present Zone.js space is, 0 → 1: it comes in as the camera rises into it. */
export function zoneALaVista(t: number, M: MomentosDelLore): number {
  return suave(tramo(t, M.despegan + 1400, M.zone + 500));
}
