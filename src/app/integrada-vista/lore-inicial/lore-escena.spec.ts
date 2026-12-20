import { momentosDelLore, relojDelLore } from './lore-guion';
import {
  ALTO,
  ALTO_DE_LA_CARA_DE_LA_IA,
  CENTRO,
  CURSOR_EN_EL_CUARTO,
  FICHAS_SIN_NOMBRE,
  HASTA_LA_CIUDAD_MS,
  PLANETA,
  SKILLS_DE_ANGULAR,
  TEMAS_DE_LAS_SKILLS,
  VENTANA,
  PARALAJE_DE_PASO,
  PLANETAS_DE_PASO,
  camaraDeLaRuta,
  camaraDeLaTierra,
  casaDelPlanetaMuerto,
  casaDePaso,
  cruzDePaso,
  cruzDelPlanetaMuerto,
  ciudadFria,
  ciudadesDelPlaneta,
  cuandoSeEnfria,
  encuadreDelLore,
  enPantalla,
  fichaEnVuelo,
  frioDeLaCiudad,
  frioDeLaVentana,
  frioDelEdificio,
  instanteQuieto,
  luzQueNace,
  matricesDe,
  NACE_MS,
  NACIMIENTO_SIN_COLINA,
  naveEnLaRuta,
  posicionesDelPrologo,
  ventanasDelEdificio,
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

    it('closes in on the AI so its smile and its loss read: a fifth of the frame or more', () => {
      const cara = (t: number): number =>
        (matricesDe(camaraDeLaTierra(t, M)).cuarto.s * ALTO_DE_LA_CARA_DE_LA_IA) / ALTO;
      for (const t of [M.espera, M.acepta, M.acepta + 400, M.vacia, M.vacia + 400])
        expect(cara(t), `t=${t}`).toBeGreaterThanOrEqual(0.2);
      // Wide while the narrator says who taught it, wide again for the empty chair.
      expect(cara(M.skills)).toBeLessThan(0.1);
      expect(cara(M.escapa - 200)).toBeLessThan(0.1);
    });

    it('is back on the wide room before it leaves through the window: no jump at the seam', () => {
      const antes = camaraDeLaTierra(M.escapa - 1, M);
      const despues = camaraDeLaTierra(M.escapa, M);
      expect(antes.s / despues.s).toBeCloseTo(1, 2);
      expect(Math.abs(antes.x - despues.x) * despues.s).toBeLessThan(2);
      expect(Math.abs(antes.y - despues.y) * despues.s).toBeLessThan(2);
    });

    it('the close-up has the caret, its suggestion and the face in frame', () => {
      const m = matricesDe(camaraDeLaTierra(M.espera, M)).cuarto;
      for (const p of [CURSOR_EN_EL_CUARTO, { x: 1062, y: 484 }]) {
        const x = m.tx + m.s * p.x;
        const y = m.ty + m.s * p.y;
        expect(x).toBeGreaterThan(80);
        expect(x).toBeLessThan(1520);
        expect(y).toBeGreaterThan(60);
        // Above the subtitles, which take the bottom fifth.
        expect(y).toBeLessThan(ALTO * 0.72);
      }
    });

    it('shows one window while the narrator says "una ventana": its neighbours are out of the frame', () => {
      // "ventana" ends at 2.15 s in the recorded take; an ultrawide screen sees the most wall.
      const ventana = relojDelLore().find((l) => l.id === 'lore-ventana')!;
      for (const t of [ventana.t0 + 1100, ventana.t0 + 2150]) {
        const m = matricesDe(camaraDeLaTierra(t, M)).edificio;
        const medio = (ALTO * (3440 / 1355)) / 2;
        for (const v of ventanasDelEdificio()) {
          const x = [m.tx + m.s * v.x, m.tx + m.s * (v.x + VENTANA.ancho)];
          const y = [m.ty + m.s * v.y, m.ty + m.s * (v.y + VENTANA.alto)];
          const seVe =
            x[1] > CENTRO.x - medio && x[0] < CENTRO.x + medio && y[1] > 0 && y[0] < ALTO;
          expect(seVe, `t=${t}, window ${v.x} ${v.y}`).toBe(false);
        }
        const suya = m.s * VENTANA.alto;
        expect(suya / ALTO).toBeGreaterThan(0.45);
      }
    });

    it('has the buildings on screen by the end of "ciudad", and holds them until the next line', () => {
      const ventana = relojDelLore().find((l) => l.id === 'lore-ventana')!;
      const dicha = ventana.t0 + 3680; // "ciudad" ends there in the recorded take.
      expect(M.ciudad + HASTA_LA_CIUDAD_MS).toBeLessThanOrEqual(dicha);
      for (const t of [dicha, M.seAleja]) {
        const ver = visibilidadDeNiveles(camaraDeLaTierra(t, M));
        expect(ver.edificio, `t=${t}`).toBe(1);
        expect(ver.ciudades, `t=${t}`).toBe(0);
        // No room left as a stray square: at this size it is its window.
        expect(matricesDe(camaraDeLaTierra(t, M)).edificio.s).toBeLessThan(0.35);
      }
    });

    it('the cold goes from his window to the building and from there to the city', () => {
      expect(frioDeLaVentana(M.escapa, M)).toBe(0);
      expect(frioDeLaVentana(M.ciudad, M)).toBe(1);
      expect(frioDelEdificio(M.ciudad, M)).toBe(0);
      expect(frioDelEdificio(M.seAleja, M)).toBe(1);
      expect(frioDeLaCiudad(M.ciudad + 700, M)).toBe(0);
      expect(frioDeLaCiudad(M.seAleja + 500, M)).toBe(1);
      for (const f of [0, 0.3, 0.7, 1])
        expect(frioDelEdificio(cuandoSeEnfria(f, M), M)).toBeCloseTo(f, 5);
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
          // Up close a card is as big as the AI's face: none flies once the camera is there.
          for (let t = M.espera; t < M.vacia; t += 50)
            expect(fichaEnVuelo(tipo, k, t, M), `${tipo} ${k} in the close-up`).toBeNull();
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

  describe('the house each planet could have been', () => {
    it('is sketched whole before it is struck out', () => {
      expect(casaDelPlanetaMuerto(M.cruz, M)).toBe(1);
      expect(cruzDelPlanetaMuerto(M.cruz, M)).toBe(0);
      expect(cruzDelPlanetaMuerto(M.vuelta, M)).toBe(1);
      for (let fx = 2000; fx > -3000; fx -= 20) {
        if (cruzDePaso(0, fx) > 0) expect(casaDePaso(0, fx)).toBe(1);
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

    it('all look at the dead planet, and grow sad as its house is struck out, not before', () => {
      for (let i = 0; i < 4; i++) {
        expect(naveEnLaRuta(i, M.cruz, M, alFinal).triste).toBe(0);
        const n = naveEnLaRuta(i, M.cruz + 500, M, alFinal);
        expect(n.mira).toBe(-1);
        expect(n.triste).toBe(1);
      }
    });

    it("turn home still sad: the sadness is lifted in the prologue, by the captain's line", () => {
      for (let i = 0; i < 4; i++) expect(naveEnLaRuta(i, M.fin, M, alFinal).triste).toBe(1);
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

  describe('the light it is born from', () => {
    // The hill's flash, up in its sun and smaller than the screen.
    const colina = { x: 1500, y: 180, r: 600, opacidad: 0.8 };

    it('starts as the hill left it, with the room still under its night', () => {
      const luz = luzQueNace(0, colina);
      expect(luz).toEqual({ ...colina, velo: 1 });
    });

    it('ends in the caret, gone, with the room in sight', () => {
      const luz = luzQueNace(NACE_MS, colina);
      expect(luz.x).toBeCloseTo(CENTRO.x, 6);
      expect(luz.y).toBeCloseTo(CENTRO.y, 6);
      expect(luz.r).toBeCloseTo(30, 6);
      expect(luz.opacidad).toBe(0);
      expect(luz.velo).toBe(0);
    });

    it('travels without a jump: no frame moves, grows or flares much past the one before', () => {
      let antes = luzQueNace(0, colina);
      for (let t = 16; t <= NACE_MS; t += 16) {
        const luz = luzQueNace(t, colina);
        expect(Math.hypot(luz.x - antes.x, luz.y - antes.y), `t=${t}`).toBeLessThan(60);
        expect(Math.abs(luz.r - antes.r), `t=${t}`).toBeLessThan(30);
        expect(Math.abs(luz.opacidad - antes.opacidad), `t=${t}`).toBeLessThan(0.05);
        expect(Math.abs(luz.velo - antes.velo), `t=${t}`).toBeLessThan(0.1);
        antes = luz;
      }
    });

    it('keeps the old flash when there is no hill: from the caret, covering the screen', () => {
      for (const t of [0, 200, 500]) {
        const luz = luzQueNace(t, NACIMIENTO_SIN_COLINA);
        const nace = t / NACE_MS;
        expect(luz.x).toBe(CENTRO.x);
        expect(luz.r).toBeCloseTo(1400 * Math.pow(1 - nace, 2) + 30, 6);
        expect(luz.opacidad).toBeCloseTo(Math.pow(1 - nace, 1.5) * 0.95, 6);
      }
    });
  });
});
