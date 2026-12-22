import type { Plano, Planos } from './camara';
import {
  CAPITULO_EPILOGO_COLINA,
  CAPITULO_EPILOGO_FLOTA,
  CAPITULO_FINAL,
  CAPITULO_REVELACION,
} from './cinematica-guion';

/**
 * The shots of each cinematic on an upright screen (`camara.ts`), in canvas units. A shot goes to
 * who speaks or to what the line changes, and leaves no ship or box cut by the edge at 390 px. The
 * opening shots sit low, or go above the canvas, so the title card reads over the empty sky.
 *
 * A key is a line's id, or its beat. The two variants of the ending share beats but not lines.
 */

/** Angie alone, in the corner most scenes give Angie. */
const ANGIE: Plano = [1240, 470, 1450, 680];

export const PLANOS: Readonly<Record<number, Planos>> = {
  1: {
    abre: [100, -160, 490, 470],
    'c1-estrellada': [780, 480, 1350, 900],
    'c1-mas': [345, 170, 815, 460],
    varados: [940, -240, 1560, 240],
    sociedad: [780, 60, 1560, 850],
    base: [622, 520, 1200, 900],
    moneda: [790, 350, 1360, 850],
    guardar: [1110, 380, 1420, 770],
  },
  2: {
    abre: [100, 180, 805, 960],
    lucecita: [240, 180, 810, 780],
    luces: [635, 30, 1555, 420],
    vecino: [960, 600, 1580, 900],
    carga: [500, 370, 1160, 800],
    flota: [120, -30, 600, 430],
    red: [228, 160, 1118, 790],
    reposo: [660, 490, 1040, 790],
  },
  3: {
    abre: [340, 20, 920, 560],
    'c3-baliza': [340, 250, 920, 560],
    'c3-viento': [345, 260, 1130, 560],
    mascota: [735, 310, 1445, 670],
    'baliza-doble': [340, 250, 920, 560],
    rastro: [40, 250, 490, 640],
  },
  4: {
    abre: [150, -330, 890, 660],
    'siete-dos-veces': [150, 180, 890, 660],
    mascota: [710, 310, 1440, 670],
    'coordenadas-gemelas': [535, 200, 1065, 520],
    'c4-helado': ANGIE,
    criterio: [535, 200, 1065, 710],
  },
  5: {
    abre: [492, -240, 1148, 660],
    'c5-primera': [492, 250, 1148, 660],
    'c5-no-tocaba': [165, 310, 430, 700],
    mascota: ANGIE,
    'sector-nuevo': [492, 250, 1148, 660],
    'c5-lentos': ANGIE,
  },
  6: {
    abre: [533, -175, 1067, 645],
    transmision: [1230, -10, 1580, 330],
    'onda-debil': [610, 20, 1490, 620],
    'c6-exploradora': [140, 290, 440, 660],
    'dos-paquetes': [600, 240, 1000, 620],
    mascota: [610, 240, 1440, 670],
    'c6-estado': [600, 240, 1000, 620],
  },
  7: {
    abre: [560, -130, 1040, 560],
    'c7-repetidor': [560, 220, 1040, 560],
    repetidor: [440, 215, 1040, 560],
    mascota: [620, 230, 1440, 670],
    'c7-avisa': [110, 350, 420, 700],
    'borde-salida': [575, 220, 1085, 560],
    vacio: [440, 215, 1040, 560],
  },
  8: {
    abre: [560, -20, 1040, 670],
    'pipes-esclusa': [115, -40, 555, 420],
    puente: [228, 40, 1120, 680],
    'c8-reves': ANGIE,
    'c8-pantalla': [600, 320, 1000, 690],
  },
  9: {
    abre: [580, -110, 1030, 580],
    'c9-midan': [580, 240, 1040, 650],
    mascota: [580, 240, 1440, 670],
    pintado: [580, 170, 1040, 650],
    'oidos-apilados': [580, 60, 1040, 650],
    'c9-rastro': [140, 290, 420, 690],
  },
  10: {
    abre: [565, -130, 1035, 590],
    transmision: [645, 60, 1455, 560],
    'eco-multiple': [600, 90, 1000, 560],
    'c10-cuatro': [145, 300, 440, 680],
    temperatura: [600, 90, 1020, 600],
    mascota: [600, 90, 1440, 670],
    calma: [600, 90, 1020, 660],
  },
  11: {
    abre: [385, -60, 1215, 780],
    'c11-repasemos': [385, 60, 1215, 780],
    'c11-casa': [90, 300, 340, 650],
    mascota: [1280, 470, 1500, 680],
    'pregunta-brilla': [385, 60, 1215, 780],
  },
  [CAPITULO_FINAL]: {
    abre: [500, 0, 1100, 675],
    'c12-banda': [125, 200, 470, 690],
    'c12-intervenir': ANGIE,
    'c12-juntos': [500, 135, 1100, 675],
    'c12-salida': [1010, 230, 1590, 680],
    'c12-punteados': [500, 135, 1100, 675],
    'c12-medias': [1010, 230, 1590, 680],
    'c12-casa': [700, 40, 1215, 400],
    'c12-suyas': [1010, 230, 1590, 680],
  },
  [CAPITULO_REVELACION]: {
    abre: [500, 0, 1100, 675],
    'r-entrar': [500, 135, 1100, 675],
    'r-afuera': [125, 200, 470, 690],
    'r-igual': ANGIE,
    'r-entre': [125, 200, 470, 690],
    'r-antes': ANGIE,
    'r-aguafiestas': [125, 200, 470, 690],
  },
  [CAPITULO_EPILOGO_COLINA]: {
    abre: [280, -50, 1160, 710],
    'ep-helado': [270, 90, 945, 710],
    'sol-puerta': [660, -90, 1500, 710],
    'ep-aprendieron': [630, 420, 970, 740],
    'sin-apuro': [270, -410, 1340, 710],
  },
  [CAPITULO_EPILOGO_FLOTA]: {
    abre: [470, -40, 1050, 800],
    'ep-convencemos': [490, 330, 1020, 840],
    nino: [500, 180, 950, 800],
    tocable: [510, 150, 1150, 720],
    'toda-la-flota': [490, 300, 1020, 840],
    'una-nave': [480, 170, 830, 520],
    'ventana-signal': [490, 300, 1020, 840],
  },
};
