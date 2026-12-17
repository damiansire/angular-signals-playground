import { momentosDelLore, relojDelLore } from './lore-guion';
import {
  CENTRO,
  CURSOR_EN_EL_CUARTO,
  FICHAS_SIN_NOMBRE,
  PLANETA,
  SKILLS_DE_ANGULAR,
  TEMAS_DE_LAS_SKILLS,
  PARALAJE_DE_PASO,
  PLANETAS_DE_PASO,
  camaraDeLaRuta,
  camaraDeLaTierra,
  cruzDePaso,
  ciudadFria,
  ciudadesDelPlaneta,
  encuadreDelLore,
  enPantalla,
  fichaEnVuelo,
  instanteQuieto,
  matricesDe,
  naveEnLaRuta,
  posicionesDelPrologo,
  viaje,
  visibilidadDeNiveles,
} from './lore-escena';

const M = momentosDelLore(relojDelLore());

describe('lore-escena', () => {
  describe('the pull back', () => {
    it('travels the scale in logarithms: halfway is the geometric mean', () => {
      const c = viaje({ s: 100, x: 0, y: 0 }, { s: 1, x: 50, y: 50 }, 0.5);
      expect(c.s).toBeCloseTo(10, 6);
    });

    it('opens on the caret, in the middle of the screen', () => {
      const m = matricesDe(camaraDeLaTierra(0, M)).cuarto;
      expect(m.tx + m.s * CURSOR_EN_EL_CUARTO.x).toBeCloseTo(CENTRO.x, 3);
      expect(m.ty + m.s * CURSOR_EN_EL_CUARTO.y).toBeCloseTo(CENTRO.y, 3);
    });

    it('ends with the whole planet in frame', () => {
      const c = camaraDeLaTierra(M.planeta, M);
      expect(c.s).toBeCloseTo(1, 3);
      expect(c.x).toBeCloseTo(PLANETA.x, 1);
      expect(c.y).toBeCloseTo(PLANETA.y, 1);
    });

    it('shows the room up close and the cities from far, never both', () => {
      const cerca = visibilidadDeNiveles(camaraDeLaTierra(M.acepta, M));
      expect(cerca.cuarto).toBe(1);
      expect(cerca.ciudades).toBe(0);
      expect(cerca.planeta).toBe(false);
      const lejos = visibilidadDeNiveles(camaraDeLaTierra(M.planeta, M));
      expect(lejos.cuarto).toBe(0);
      expect(lejos.edificio).toBe(0);
      expect(lejos.ciudades).toBe(1);
    });
  });

  describe('the planet', () => {
    const ciudades = ciudadesDelPlaneta();

    it('is the same planet in every visit', () => {
      expect(ciudadesDelPlaneta()).toEqual(ciudades);
    });

    it('keeps a minority of warm lights, all of them on the planet', () => {
      const vivas = ciudades.filter((c) => c.sobrevive).length / ciudades.length;
      expect(vivas).toBeGreaterThan(0.2);
      expect(vivas).toBeLessThan(0.45);
      for (const c of ciudades) {
        expect(Math.hypot(c.x - PLANETA.x, c.y - PLANETA.y)).toBeLessThan(PLANETA.r);
      }
    });

    it('goes cold everywhere but where the people still are', () => {
      for (const c of ciudades) expect(ciudadFria(c, M.planeta + 300, M)).toBe(!c.sobrevive);
    });
  });

  describe('the skills', () => {
    it('every card leaves the keyboard and is swallowed before the chair is empty', () => {
      const tipos = [
        ['skill', SKILLS_DE_ANGULAR.length],
        ['tema', TEMAS_DE_LAS_SKILLS.length],
        ['blanca', FICHAS_SIN_NOMBRE],
      ] as const;
      for (const [tipo, n] of tipos) {
        for (let k = 0; k < n; k++) {
          expect(fichaEnVuelo(tipo, k, M.cuarto, M), `${tipo} ${k} early`).toBeNull();
          expect(fichaEnVuelo(tipo, k, M.vacia, M), `${tipo} ${k} late`).toBeNull();
        }
      }
    });

    it('the two skills fly one after the other, while the narrator says it', () => {
      expect(fichaEnVuelo('skill', 0, M.ensenan + 900, M)).not.toBeNull();
      expect(fichaEnVuelo('skill', 1, M.ensenan + 2000, M)).not.toBeNull();
    });
  });

  describe('the passing planets', () => {
    it('are crossed out only after the ships go by them, not before', () => {
      expect(cruzDePaso(0, 2000)).toBe(0);
      expect(cruzDePaso(0, -2000)).toBe(1);
      for (const p of PLANETAS_DE_PASO) {
        const delante = enPantalla(p.x, camaraDeLaRuta(M.hangar + 900, M), PARALAJE_DE_PASO);
        expect(delante).toBeLessThan(900);
        expect(cruzDePaso(p.x, camaraDeLaRuta(M.hangar + 900, M))).toBe(0);
      }
    });
  });

  describe('the four ships', () => {
    const alFinal = posicionesDelPrologo();

    it('end exactly where the prologue opens, looking home', () => {
      const fx = camaraDeLaRuta(M.fin, M);
      for (let i = 0; i < 4; i++) {
        const n = naveEnLaRuta(i, M.fin, M, alFinal);
        expect(enPantalla(n.x, fx), `ship ${i}`).toBeCloseTo(alFinal[i].x, 1);
        expect(n.y, `ship ${i}`).toBeCloseTo(alFinal[i].y, 1);
        expect(n.mira).toBe(1);
      }
    });

    it('all look at the dead planet while the cross is drawn', () => {
      for (let i = 0; i < 4; i++) {
        const n = naveEnLaRuta(i, M.cruz + 300, M, alFinal);
        expect(n.mira).toBe(-1);
        expect(n.triste).toBe(1);
      }
    });

    it('the explorer turns back first: she is always in a hurry', () => {
      const t = M.vuelta + 300;
      expect(naveEnLaRuta(3, t, M, alFinal).mira).toBeGreaterThan(0);
      for (const i of [0, 1, 2]) expect(naveEnLaRuta(i, t, M, alFinal).mira).toBeLessThan(0);
    });

    it('come out of the hangar after it opens', () => {
      for (let i = 0; i < 4; i++) {
        expect(naveEnLaRuta(i, M.hangar - 700, M, alFinal).opacidad).toBe(0);
      }
    });
  });

  describe('reduced motion', () => {
    it('shows one still frame per line, and the last one is the prologue opening', () => {
      expect(instanteQuieto(M.vuelta + 10, M)).toBe(M.fin);
      const reloj = relojDelLore();
      const cuadros = new Set(reloj.map((l) => instanteQuieto(l.t0 + 10, M)));
      expect(cuadros.size).toBe(reloj.length);
    });
  });

  describe('the frame', () => {
    it('leaves 16:9 and wider screens alone and closes in on tall ones', () => {
      expect(encuadreDelLore(16 / 9)).toBe(1);
      expect(encuadreDelLore(2.39)).toBe(1);
      expect(encuadreDelLore(390 / 844)).toBeGreaterThan(1);
      expect(encuadreDelLore(0.2)).toBeLessThanOrEqual(1.8);
    });
  });
});
