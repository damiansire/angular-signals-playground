import { ciudadesDelPlaneta, type Ciudad } from './lore-escena';
import { momentosDelLore, relojDelLore } from './lore-guion';
import { PIEDRAS_DE_ZONE, chispaDe, zoneALaVista, type Chispa } from './lore-huida';

const M = momentosDelLore(relojDelLore());
const vivas = ciudadesDelPlaneta().filter((c) => c.sobrevive);
const en = (c: Ciudad, t: number): Chispa => chispaDe(c, t, M)!;
const paso = (a: Chispa, b: Chispa): number => Math.hypot(b.x - a.x, b.y - a.y);

describe('lore-huida', () => {
  it('everybody has left the Earth by the time the narrator names Zone.js space', () => {
    for (const c of vivas) expect(chispaDe(c, M.zone, M)).not.toBeNull();
    expect(chispaDe(vivas[0], M.despegan - 1, M)).toBeNull();
    expect(zoneALaVista(M.despegan, M)).toBe(0);
    expect(zoneALaVista(M.zone + 600, M)).toBe(1);
  });

  it('is slow inside: fleeing they go several times faster than they get through', () => {
    const rapidez = (t: number): number =>
      vivas.reduce((s, c) => s + paso(en(c, t), en(c, t + 100)), 0) / vivas.length;
    expect(rapidez(M.despegan + 2600)).toBeGreaterThan(rapidez(M.zone + 2500) * 8);
    // Slow, not stopped.
    expect(rapidez(M.zone + 2500)).toBeGreaterThan(1.5);
  });

  it('no light jumps from one frame to the next, and none is inside a rock', () => {
    for (const c of vivas) {
      let antes = en(c, M.zone + 1200);
      for (let t = M.zone + 1216; t < M.latigo; t += 16) {
        const ahora = en(c, t);
        expect(paso(antes, ahora), `t=${t}`).toBeLessThan(7);
        antes = ahora;
      }
      for (const p of PIEDRAS_DE_ZONE) {
        expect(Math.hypot(antes.x - p.x, antes.y - p.y)).toBeGreaterThan(p.r * 0.9);
      }
    }
  });
});
