import { azar } from '../../libs/azar';
import {
  MUESTRAS,
  PASO,
  distancia,
  enElAnillo,
  type Casa,
  type Construido,
} from '../../libs/lo-construido';
import {
  NIVEL,
  alturaDelPuente,
  alturaEn,
  dentroDe,
  type Brote,
  type Cimiento,
  type Planta,
  type Trecho,
} from '../../libs/suelo-de-la-base';
import { TARDA_UN_PISO_S, loQueTarda } from './dibujo-casas';
import type { CasaALaVista, PlantaALaVista, PuenteALaVista } from './dibujo-suelo';

/** What the hand wrote and what came out of it, read from the signals. */
export interface PlanetaLeido extends Construido {
  readonly agua: readonly Trecho[];
  readonly puentes: readonly Trecho[];
  readonly cimientos: readonly Cimiento[];
  readonly plantas: readonly Brote[];
}

/** It chases its goal and settles: a position and its speed. */
interface Resorte {
  x: number;
  v: number;
}
interface CasaViva {
  readonly y: Resorte;
  pisos: number;
  /** When it started to put itself together, on this clock. */
  desde: number;
}
interface PlantaViva {
  readonly planta: Planta | null;
  readonly crece: Resorte;
}
interface PuenteVivo {
  /** Its middle: digging moves its shores, and it is still the same one. */
  centro: number;
  crece: number;
}
export interface Mota {
  i: number;
  h: number;
  vi: number;
  vh: number;
  readonly r: number;
  readonly tono: string;
  edad: number;
}
export const DURA_LA_MOTA_S = 0.9;

/** What each of them takes. */
const LLEGA_EL_VARADO_S = 2.6;
const TARDA_EL_PUENTE_S = 1.1;
/** Once the house is up, the one who will live there sets off. */
const ESPERA_LA_CASA_S = 0.5;
/** In samples per second, on flat ground. */
const PASEO = 9.5;
/** How far ahead she looks for ground. */
const MIRA_ADELANTE = 3.4;
const SE_QUEDA_PENSANDO_S = 4;

/**
 * What is on the screen, that follows the signals and is never read by them: the ground catches up
 * with the hand, houses put themselves together, plants grow, and Angie walks her planet.
 */
export class Vida {
  readonly alturas = new Float32Array(MUESTRAS);
  readonly motas: Mota[] = [];
  readonly angie = { i: 0, h: 0, paso: 0, yaw: 0, haciaDonde: 1, quieta: 0, piensa: false };
  private readonly casas = new Map<number, CasaViva>();
  private readonly plantas = new Map<number, PlantaViva>();
  private puentes: PuenteVivo[] = [];
  private readonly varados = new Map<number, { llega: number }>();
  private hora = 0;
  private cuantasMotas = 0;
  private creciendo = false;

  /** What was already there when they came is there from the first frame. */
  constructor(p: PlanetaLeido, angie: number) {
    this.angie.i = enElAnillo(angie);
    this.asentar(p);
  }

  /** Something is on its way: worth every frame the screen has. */
  get seMueve(): boolean {
    return this.creciendo || this.motas.length > 0;
  }

  /** Everything where it ends up, for who does not want movement. */
  asentar(p: PlanetaLeido): void {
    for (let i = 0; i < MUESTRAS; i++) this.alturas[i] = p.terreno[i] ?? 0;
    this.motas.length = 0;
    this.casas.clear();
    this.plantas.clear();
    this.varados.clear();
    for (const { c, pisos } of p.casas) {
      const y = { x: this.pisoDe(p, c), v: 0 };
      this.casas.set(c, { y, pisos, desde: -Infinity });
      this.varados.set(c, { llega: 1 });
    }
    for (const { i, planta } of p.plantas) this.plantas.set(i, { planta, crece: { x: 1, v: 0 } });
    this.puentes = p.puentes.map((q) => ({ centro: (q.a + q.b) / 2, crece: 1 }));
    this.angie.h = this.sueloDeAngie(p, this.angie.i);
    this.creciendo = false;
  }

  /** One step. `pide`: whether she may ask for a bridge, now that there is a path to make one with. */
  vivir(p: PlanetaLeido, dt: number, pide: boolean): void {
    this.hora += dt;
    this.creciendo = false;
    const llega = Math.min(1, dt * 16);
    for (let i = 0; i < MUESTRAS; i++) {
      const falta = (p.terreno[i] ?? 0) - this.alturas[i];
      if (falta === 0) continue;
      if (Math.abs(falta) < 0.05) this.alturas[i] += falta;
      else {
        this.alturas[i] += falta * llega;
        this.creciendo = true;
      }
    }
    this.levantarCasas(p, dt);
    this.crecerPlantas(p, dt);
    this.tenderPuentes(p, dt);
    this.pasear(p, dt, pide);
    this.volarElPolvo(dt);
  }

  private pisoDe(p: PlanetaLeido, c: number): number {
    return p.cimientos.find((q) => q.c === c)?.alto ?? 0;
  }

  private levantarCasas(p: PlanetaLeido, dt: number): void {
    for (const c of this.casas.keys())
      if (!p.casas.some((o) => o.c === c)) {
        this.casas.delete(c);
        this.varados.delete(c);
      }
    for (const casa of p.casas) {
      const alto = this.pisoDe(p, casa.c);
      let viva = this.casas.get(casa.c);
      if (!viva) {
        viva = { y: { x: alto, v: 0 }, pisos: casa.pisos, desde: this.hora };
        this.casas.set(casa.c, viva);
        this.levantarPolvo(casa.c, alto, 16, '#f0e2c4');
      }
      // One more floor: only what goes over the old ones arrives again.
      if (casa.pisos > viva.pisos) viva.desde = this.hora - (loQueTarda(casa) - TARDA_UN_PISO_S);
      viva.pisos = casa.pisos;
      if (tirar(viva.y, alto, 190, 20, dt)) this.creciendo = true;
      const edad = this.hora - viva.desde;
      const tarda = loQueTarda(casa);
      if (edad < tarda) this.creciendo = true;
      if (edad > tarda + ESPERA_LA_CASA_S && !this.varados.has(casa.c))
        this.varados.set(casa.c, { llega: 0 });
      const varado = this.varados.get(casa.c);
      if (varado && varado.llega < 1) {
        varado.llega = Math.min(1, varado.llega + dt / LLEGA_EL_VARADO_S);
        this.creciendo = true;
      }
    }
  }

  private crecerPlantas(p: PlanetaLeido, dt: number): void {
    const siguen = new Set<number>();
    for (const { i, planta } of p.plantas) {
      siguen.add(i);
      let viva = this.plantas.get(i);
      // The ground changed under the seed, and something else grows from it.
      if (viva?.planta !== planta) {
        viva = { planta, crece: { x: 0, v: 0 } };
        this.plantas.set(i, viva);
      }
      if (tirar(viva!.crece, 1, 150, 13, dt)) this.creciendo = true;
      if (viva!.crece.x < 0) viva!.crece.x = 0;
    }
    for (const i of this.plantas.keys()) if (!siguen.has(i)) this.plantas.delete(i);
  }

  private tenderPuentes(p: PlanetaLeido, dt: number): void {
    this.puentes = p.puentes.map((q) => {
      const centro = (q.a + q.b) / 2;
      const ya = this.puentes.find((v) => Math.abs(distancia(v.centro, centro)) < 9);
      const crece = Math.min(1, (ya?.crece ?? 0) + dt / TARDA_EL_PUENTE_S);
      if (crece < 1) this.creciendo = true;
      return { centro, crece };
    });
  }

  /** ── Angie ── */

  private hayPaso(p: PlanetaLeido, i: number): boolean {
    return !dentroDe(p.agua, i) || dentroDe(p.puentes, i) !== null;
  }
  private sueloDeAngie(p: PlanetaLeido, i: number): number {
    const k = p.puentes.findIndex((q) => dentroDe([q], i));
    if (k >= 0 && this.puentes[k]?.crece > 0.8)
      return alturaDelPuente(p.puentes[k], this.alturas, i);
    return Math.max(alturaEn(this.alturas, i), NIVEL - 4);
  }

  /** She walks around her planet; where there is no way across, she asks for one with her face. */
  private pasear(p: PlanetaLeido, dt: number, pide: boolean): void {
    const { angie } = this;
    const adelante = angie.haciaDonde * MIRA_ADELANTE;
    if (angie.quieta > 0) {
      angie.quieta -= dt;
      const mira = angie.piensa ? angie.haciaDonde * 40 : 0;
      angie.yaw += (mira - angie.yaw) * Math.min(1, dt * 6);
      if (angie.piensa && this.hayPaso(p, angie.i + adelante * 2))
        angie.quieta = Math.min(angie.quieta, 0.25);
      if (angie.quieta <= 0 && !this.hayPaso(p, angie.i + adelante * 2)) angie.haciaDonde *= -1;
      if (angie.quieta <= 0) angie.piensa = false;
    } else {
      const cuesta =
        Math.abs(this.sueloDeAngie(p, angie.i + angie.haciaDonde * 2) - angie.h) / (2 * PASO);
      const v = PASEO / (1 + cuesta * 0.9);
      if (this.hayPaso(p, angie.i + adelante)) {
        angie.i = enElAnillo(angie.i + angie.haciaDonde * v * dt);
        angie.paso += v * dt * 1.05;
      } else {
        angie.quieta = pide ? SE_QUEDA_PENSANDO_S : 0.8;
        angie.piensa = pide;
      }
      angie.yaw += (angie.haciaDonde * 40 - angie.yaw) * Math.min(1, dt * 7);
      if (azar(Math.floor(this.hora * 2)) < 0.02) angie.quieta = 1.6;
    }
    // The ground can go from under her: then she is taken to the nearest shore.
    const lago = dentroDe(p.agua, angie.i);
    if (lago && !dentroDe(p.puentes, angie.i)) {
      const aLaPrimera =
        Math.abs(distancia(angie.i, lago.a)) < Math.abs(distancia(angie.i, lago.b)) ? -1 : 1;
      angie.i = enElAnillo(angie.i + aLaPrimera * 40 * dt);
      angie.haciaDonde = aLaPrimera;
      this.creciendo = true;
    }
    angie.h += (this.sueloDeAngie(p, angie.i) - angie.h) * Math.min(1, dt * 18);
  }

  /** From 0 to 1, how big her thought is now. */
  get pensamiento(): number {
    const { piensa, quieta } = this.angie;
    if (!piensa) return 0;
    return Math.max(0, Math.min(1, (SE_QUEDA_PENSANDO_S - quieta) / 0.3, quieta / 0.25));
  }

  /** ── Dust ── */

  levantarPolvo(i: number, h: number, cuantas: number, tono: string): void {
    for (let k = 0; k < cuantas; k++) {
      const n = this.cuantasMotas++ * 5;
      this.motas.push({
        i: i + (azar(n) - 0.5) * 9,
        h,
        vi: (azar(n + 1) - 0.5) * 14,
        vh: 20 + azar(n + 2) * 50,
        r: 4 + azar(n + 3) * 8,
        tono,
        edad: 0,
      });
    }
  }
  private volarElPolvo(dt: number): void {
    for (const m of this.motas) {
      m.edad += dt;
      m.i += m.vi * dt;
      m.h += m.vh * dt;
      m.vh -= 60 * dt;
    }
    while (this.motas.length && this.motas[0].edad > DURA_LA_MOTA_S) this.motas.shift();
  }

  /** ── As they are drawn ── */

  casasALaVista(p: PlanetaLeido): readonly CasaALaVista[] {
    return p.casas.map((casa) => {
      const viva = this.casas.get(casa.c);
      const pie = p.cimientos.find((q) => q.c === casa.c);
      return {
        ...casa,
        y: viva?.y.x ?? pie?.alto ?? 0,
        edad: this.hora - (viva?.desde ?? -Infinity),
        pilotes: pie?.pilotes.map((q) => q.x) ?? [],
      };
    });
  }
  plantasALaVista(p: PlanetaLeido): readonly PlantaALaVista[] {
    return p.plantas.map((b) => ({ ...b, crece: this.plantas.get(b.i)?.crece.x ?? 1 }));
  }
  puentesALaVista(p: PlanetaLeido): readonly PuenteALaVista[] {
    return p.puentes.map((q, k) => ({ ...q, crece: this.puentes[k]?.crece ?? 1 }));
  }
  /** The stranded ships, each hovering by the house it found. */
  varadosALaVista(p: PlanetaLeido): readonly {
    readonly casa: Casa;
    readonly llega: number;
    readonly i: number;
    readonly h: number;
    readonly mira: number;
  }[] {
    return p.casas.flatMap((casa) => {
      const varado = this.varados.get(casa.c);
      if (!varado) return [];
      const lado = azar(casa.c + 3) < 0.5 ? -1 : 1;
      const vaiven = this.hora * 0.4 + casa.c;
      const i = casa.c + (lado * (casa.ancho / 2 + 34)) / PASO + Math.sin(vaiven) * 1.6;
      const h = Math.max(alturaEn(this.alturas, i), NIVEL + 4);
      return [{ casa, llega: varado.llega, i, h, mira: Math.cos(vaiven) }];
    });
  }
}

/** Says whether it is still on its way. */
function tirar(r: Resorte, meta: number, k: number, d: number, dt: number): boolean {
  if (r.x === meta && r.v === 0) return false;
  // In two steps: with a slow frame, one would throw it past the goal.
  const paso = Math.min(dt, 0.05) / 2;
  for (let n = 0; n < 2; n++) {
    r.v += ((meta - r.x) * k - r.v * d) * paso;
    r.x += r.v * paso;
  }
  if (Math.abs(meta - r.x) > 0.004 || Math.abs(r.v) > 0.04) return true;
  r.x = meta;
  r.v = 0;
  return false;
}
