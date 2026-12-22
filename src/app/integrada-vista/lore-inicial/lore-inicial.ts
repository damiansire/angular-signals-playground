import { el } from '../../libs/svg';
import { sonido } from '../../libs/sonido';
import { palabrasDeLinea } from '../../libs/guion';
import { VOCES_GRABADAS } from '../voces-grabadas';
import { musicaDeFondo } from '../musica-de-fondo';
import { MUSICA_EMISORAS } from '../musica-emisoras';
import { tocarGrabada } from '../musica-grabada';
import type { Musica } from '../musica-del-presentimiento';
import {
  precargarEfectos,
  tocarEfecto,
  type ComoSuena,
  type EfectoGrabado,
} from '../efectos-grabados';
import { r2 } from '../espacio-de-afuera';
import {
  dibujarArca,
  dibujarCasaYPiedras,
  dibujarCieloDeAfuera,
  dibujarCuarto,
  dibujarEdificio,
  dibujarEspacioDeLaTierra,
  dibujarEstelas,
  dibujarFlotaDeAtras,
  dibujarMarco,
  dibujarNaves,
  dibujarPlaneta,
  dibujarPlanetaMuerto,
  dibujarPlanetasDePaso,
  crearDibujo,
  CALIDO,
  CALIDO_CLARO,
  FRIO,
} from './lore-dibujo';

import { atributoDeEncapsulacion } from '../estampado-tardio';
import { cintaAfinada } from '../estela-de-luz';
import { LUGAR_DE_LA_AYUDA } from './lore-detalles';
import { chispaDe, latidoAntesDeDespegar, ritmoDelDespegue, zoneALaVista } from './lore-huida';
import { pintarMarca } from './lore-marca';
import { dibujarZone } from './lore-zone';
import {
  ALTO,
  ANCHO,
  CENTRO,
  PARALAJE_DE_PASO,
  camaraDeLaRuta,
  camaraDeLaTierra,
  casaALaVista,
  ciudadFria,
  codigoSolo,
  conRebote,
  cuandoSeEnfria,
  casaDePaso,
  casaDelPlanetaMuerto,
  cruzDePaso,
  cruzDelPlanetaMuerto,
  encuadreDelLore,
  enPantalla,
  luzQueNace,
  NACE_MS,
  NACIMIENTO_SIN_COLINA,
  type LuzDelNacimiento,
  frioDeLaCiudad,
  frioDeLaVentana,
  frioDelEdificio,
  giroDeLaSilla,
  grillaDelPlaneta,
  instanteQuieto,
  fichaEnVuelo,
  loQueAprendio,
  luzDeVentanaDelArca,
  matricesDe,
  vueloHaciaLaVentana,
  naveEnLaRuta,
  posicionesDelPrologo,
  tramo,
  visibilidadDeNiveles,
  type Matriz,
} from './lore-escena';
import {
  momentosDelLore,
  pasoDelReloj,
  puedeAceptar,
  relojDelLore,
  type LineaDelLoreEnReloj,
} from './lore-guion';

/**
 * The opening lore: a narrated film between the hill and the prologue that says why the crew is in
 * space (`docs/historia/lore-inicial.md`). Imperative, like the prologue: an SVG drawn once and moved
 * by one clock, frame by frame, with the numbers of `lore-escena.ts`.
 *
 * It can always be skipped (it adds half a minute before the first challenge), it stops with the
 * tab hidden, and with reduced motion it does not travel: each line shows a still frame of its shot.
 */

export type FinDelLore = 'fin' | 'salteado';

/** A light on screen, in px of the window: its centre, radius and how bright it looks. */
export interface LuzEnLaVentana {
  readonly x: number;
  readonly y: number;
  readonly r: number;
  readonly opacidad: number;
}

export interface LoreOpciones {
  /** Runs once, when the film ends or is skipped: whoever mounted it opens the prologue. */
  readonly alTerminar: (fin: FinDelLore) => void;
  /** Development only: start at this millisecond of the film. */
  readonly desde?: number | undefined;
  /** Development only: hold the frame at `desde`, with no clock and no sound. */
  readonly congelado?: boolean | undefined;
  /**
   * The hill's last flash, in px of the window: the film is born from that light and takes it into
   * its cursor. Without it, a flash of its own fills the screen. Asked for as the film shows, after
   * its drawing is built: the flash goes on fading on the compositor while the drawing blocks the
   * page, and measured before, the light flared up again at the cut.
   */
  readonly luzDeEntrada?: (() => LuzEnLaVentana | null) | undefined;
  /**
   * The hill's stars, in px of the window, asked for at the same moment: they stay in its first
   * night and go with it as the room comes in. Without them, the sky went out in the cut.
   */
  readonly estrellasDeEntrada?: (() => readonly LuzEnLaVentana[]) | undefined;
  /**
   * Built ahead, hidden, and shown when this settles: building takes a moment that, at the cut,
   * held the hill's light still on screen (most of a second on a big screen).
   */
  readonly abrirCuando?: Promise<void> | undefined;
}

export interface Lore {
  /** Settles once the film is on screen (or never will be): what it covers may go then. */
  readonly abierto: Promise<void>;
  /** Hides the film. The caller does it once the prologue is on screen, so the cut has no gap. */
  ocultar(): void;
  dispose(): void;
}

const fijar = (n: Element, attrs: Readonly<Record<string, string | number>>): void => {
  for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, String(v));
};
const matriz = (m: Matriz): string => `matrix(${m.s} 0 0 ${m.s} ${m.tx} ${m.ty})`;

/** Keys that scroll the journey behind: while the film is on, they are its own. */
const TECLAS_DE_DESPLAZAMIENTO = new Set([
  'ArrowUp',
  'ArrowDown',
  'PageUp',
  'PageDown',
  'Home',
  'End',
  ' ',
]);

/** The station under the film: the bittersweet orchestra Damian heard for the hill (`colina-c`). */
const MUSICA_DEL_LORE = 'colina-c';

export function initLoreInicial(host: HTMLElement, opts: LoreOpciones): Lore {
  const raiz = host.querySelector<HTMLElement>('.lore');
  const svg = raiz?.querySelector<SVGSVGElement>('.lore__escena');
  const frase = raiz?.querySelector<HTMLElement>('.lore__frase');
  const saltar = raiz?.querySelector<HTMLButtonElement>('.lore__saltar');
  if (!raiz || !svg || !frase) {
    // Without its markup the story goes on without the film, never stuck on the hill.
    opts.alTerminar('salteado');
    return { abierto: Promise.resolve(), ocultar: () => undefined, dispose: () => undefined };
  }
  const contenedor = raiz;

  const reloj = relojDelLore();
  const M = momentosDelLore(reloj);
  const alFinal = posicionesDelPrologo();

  /* ── the drawing ──────────────────────────────────────────────────────────────────────────── */

  svg.replaceChildren();
  fijar(svg, { viewBox: `0 0 ${ANCHO} ${ALTO}`, preserveAspectRatio: 'xMidYMid meet' });
  const { defs } = crearDibujo(svg);
  const recorte = el(defs, 'clipPath', { id: 'lore-ventana' });
  el(recorte, 'rect', { width: ANCHO, height: ALTO });
  const encuadre = el(svg, 'g');

  // The Earth: the room inside its window, the building, the planet and the sky above.
  const tierra = el(encuadre, 'g');
  const espacioDeLaTierra = dibujarEspacioDeLaTierra(el(tierra, 'g'));
  const nivelPlaneta = el(tierra, 'g');
  const planeta = dibujarPlaneta(nivelPlaneta);
  const noche = el(tierra, 'rect', {
    x: -2000,
    y: -2000,
    width: 5600,
    height: 5000,
    fill: '#0b1230',
  });
  const nivelEdificio = el(tierra, 'g');
  const edificio = dibujarEdificio(nivelEdificio);
  const nivelCuarto = el(tierra, 'g');
  /** On a touch screen the hint is a tap, not a key nobody has. */
  const tactil = matchMedia('(pointer: coarse)').matches;
  const cuarto = dibujarCuarto(el(nivelCuarto, 'g', { 'clip-path': 'url(#lore-ventana)' }), tactil);
  const nivelMarco = el(tierra, 'g');
  const marco = dibujarMarco(nivelMarco);

  // Zone.js space is up there, in the planet's drawing: the lights fly into it, over its rocks.
  const zone = dibujarZone(planeta.chispas);
  // The sparks in flight, in the planet's drawing: a trail, a glow and a head each.
  const vuelan = planeta.ciudades
    .filter((c) => c.sobrevive)
    .map((c) => ({
      c,
      estela: el(planeta.chispas, 'path', { fill: CALIDO, opacity: 0 }),
      brillo: el(planeta.chispas, 'circle', { r: 16, fill: 'url(#lore-luz-calida)', opacity: 0 }),
      cabeza: el(planeta.chispas, 'circle', { r: 3, fill: CALIDO_CLARO, opacity: 0 }),
    }));

  // The fleet and the route: the space outside, where the prologue opens.
  const ruta = el(encuadre, 'g', { opacity: 0 });
  const cielo = dibujarCieloDeAfuera(el(ruta, 'g'), defs);
  const casaYPiedras = el(ruta, 'g');
  const lejos = el(ruta, 'g');
  const flotaDeAtras = dibujarFlotaDeAtras(lejos);
  const paso = el(ruta, 'g');
  const pasan = dibujarPlanetasDePaso(paso);
  const mundo = el(ruta, 'g');
  const muerto = dibujarPlanetaMuerto(mundo);
  const arca = dibujarArca(mundo);
  const llegan = el(mundo, 'g');
  const ventanasQueLlegan = arca.ventanas.map((v, k) => ({
    v,
    k,
    x: Number(v.getAttribute('cx')),
    y: Number(v.getAttribute('cy')),
    estela: el(llegan, 'line', {
      stroke: CALIDO,
      'stroke-width': 3,
      'stroke-linecap': 'round',
      opacity: 0,
    }),
  }));
  const naves = dibujarNaves(el(mundo, 'g'), defs);
  const frente = el(ruta, 'g');
  const afuera = dibujarCasaYPiedras(casaYPiedras, frente, defs);

  const estelas = dibujarEstelas(el(encuadre, 'g'));
  // The hill's night over the room while its light becomes the cursor: under the light, over all.
  // Its colour is the hill's last night (`.ini__noche::before`), so the cut does not show.
  const veloDelNacimiento = el(encuadre, 'rect', {
    x: -2000,
    y: -2000,
    width: 5600,
    height: 5000,
    fill: '#07080c',
    opacity: 0,
  });
  // The hill's stars, over its night and under its light, as on the hill.
  const cieloDeLaColina = el(encuadre, 'g', { opacity: 0 });
  const destello = el(encuadre, 'circle', {
    cx: CENTRO.x,
    cy: CENTRO.y,
    r: 1400,
    fill: 'url(#lore-destello)',
    opacity: 0,
  });
  const parpadeo = el(encuadre, 'rect', {
    x: -2000,
    y: -2000,
    width: 5600,
    height: 5000,
    fill: '#05060c',
    opacity: 0,
  });

  /* ── the clock ────────────────────────────────────────────────────────────────────────────── */

  let t = Math.max(0, opts.desde ?? 0);
  /** Time the film spent holding for the player's Tab: the room stays alive on it. */
  let retenido = 0;
  let raf = 0;
  let quietoTimer: ReturnType<typeof setTimeout> | undefined;
  let anterior: number | null = null;
  let terminado = false;
  let cerrado = false;
  /** Built ahead, it waits hidden: until then nothing of it runs or listens. */
  let mostrado = false;
  let musica: Musica | null = null;
  let lineaEnPantalla: LineaDelLoreEnReloj | null = null;
  const sonaron = new Set<string>();

  const reducido = matchMedia('(prefers-reduced-motion: reduce)');
  /** Reduced motion, or the journey's "pause the background life": the film does not travel. */
  const quieto = (): boolean => reducido.matches || contenedor.closest('.fondo-en-pausa') !== null;

  function aplicarEncuadre(): void {
    const r = contenedor.getBoundingClientRect();
    const k = encuadreDelLore(r.width / Math.max(1, r.height));
    fijar(encuadre, {
      transform: `translate(${CENTRO.x} ${CENTRO.y}) scale(${r2(k)}) translate(${-CENTRO.x} ${-CENTRO.y})`,
    });
  }

  /** A light of the hill, from px of the window to the film's drawing, where the cursor lives. */
  function enElDibujo(luz: LuzEnLaVentana): LuzDelNacimiento | null {
    const ctm = encuadre.getScreenCTM();
    if (!ctm || ctm.a === 0) return null;
    const p = new DOMPoint(luz.x, luz.y).matrixTransform(ctm.inverse());
    return { x: p.x, y: p.y, r: luz.r / ctm.a, opacidad: luz.opacidad };
  }

  function nacimientoDesde(luz: LuzEnLaVentana | null): LuzDelNacimiento {
    return (luz && enElDibujo(luz)) ?? NACIMIENTO_SIN_COLINA;
  }

  /**
   * Each star as the hill drew it, a white dot. Its `box-shadow` glow is too faint to draw: a halo
   * of its own made them bigger and brighter than the hill's at the cut.
   */
  function heredarEstrellas(estrellas: readonly LuzEnLaVentana[]): void {
    for (const e of estrellas) {
      const p = enElDibujo(e);
      if (!p || p.opacidad <= 0.01) continue;
      el(cieloDeLaColina, 'circle', {
        cx: r2(p.x),
        cy: r2(p.y),
        r: r2(p.r),
        fill: '#fff',
        opacity: r2(p.opacidad),
      });
    }
  }

  /* ── the narrator ─────────────────────────────────────────────────────────────────────────── */

  function decir(linea: LineaDelLoreEnReloj | null): void {
    if (linea === lineaEnPantalla) return;
    lineaEnPantalla = linea;
    if (!linea) {
      frase!.classList.remove('lore__frase--dicha');
      return;
    }
    // Made by hand, the words lack the encapsulation attribute, and the view's CSS would miss them.
    const enc = atributoDeEncapsulacion(frase!);
    frase!.replaceChildren(
      ...palabrasDeLinea(linea.txt).flatMap((p, i) => {
        const span = document.createElement('span');
        span.className = 'lore__palabra';
        if (enc) span.setAttribute(enc, '');
        span.style.setProperty('--i', String(i));
        span.textContent = p.txt;
        return p.corte ? [document.createElement('br'), span] : [span];
      }),
    );
    frase!.classList.remove('lore__frase--dicha');
    // Re-read so the words come in again: a new line is a new entrance.
    void frase!.offsetWidth;
    frase!.classList.add('lore__frase--dicha');
    const voz = VOCES_GRABADAS[linea.id];
    if (voz && !opts.congelado) sonido().decirGrabada(voz.archivo);
  }

  function lineaEn(tt: number): LineaDelLoreEnReloj | null {
    return reloj.find((l) => tt >= l.t0 && tt < l.t1) ?? null;
  }

  /* ── sounds: each one once, when the clock crosses it ─────────────────────────────────────── */

  // "Primero fue una ventana": a click per window going cold, faster as the cold spreads (the
  // thresholds bunch up further out). One in five, so it is a wave and not a rattle.
  const chasquidos = edificio.ventanas
    .filter((v) => v.encendida)
    .map((v) => v.frio)
    .sort((a, b) => a - b)
    .filter((_, i) => i % 5 === 0)
    .slice(0, 7)
    .map(
      (f, i) =>
        [
          `frio-${i}`,
          cuandoSeEnfria(f, M),
          'chasquido',
          { volumen: 0.55 - i * 0.05, tono: 1 + i * 0.06 },
        ] as const,
    );
  const golpes: readonly (readonly [string, number, EfectoGrabado, ComoSuena?])[] = [
    ...chasquidos,
    ['ensenan', M.ensenan + 200, 'pop'],
    ['skills', M.skills + 300, 'brillo'],
    ['acepta', M.acepta, 'toque'],
    ['vacia', M.vacia, 'chasquido'],
    ['despegan', M.despegan + 200, 'chispa'],
    // A short gust for the whip, never the whole loop: that was ten seconds under the fleet.
    ['latigo', M.latigo - 300, 'viento', { dura: 0.7, volumen: 0.5 }],
    ['flota', M.flota + 400, 'brillo'],
    ['hangar', M.hangar - 300, 'pop'],
    ['casa-sonada', M.muerto + 400, 'brillo', { volumen: 0.45 }],
    ['cruz', M.cruz, 'chasquido'],
    ['cruz-2', M.cruz + 380, 'chasquido', { tono: 0.8 }],
    ['vuelta', M.vuelta, 'vuelta'],
  ];

  function sonar(tt: number): void {
    if (opts.congelado) return;
    for (const [id, cuando, efecto, como] of golpes) {
      if (tt >= cuando && !sonaron.has(id)) {
        sonaron.add(id);
        // A sound whose moment passed long ago (resuming, skipping ahead) does not fire late.
        if (tt - cuando < 400) tocarEfecto(efecto, como);
      }
    }
    if (tt >= M.vuelta && !sonaron.has('casa')) {
      sonaron.add('casa');
      // Turning home brings the theme of going home, the one the prologue opens on.
      musicaDeFondo().tocar('casa');
      musica?.apagar(1.6);
      musica = null;
    }
  }

  /* ── one frame ────────────────────────────────────────────────────────────────────────────── */

  const estadoDeVentanas = new Map<number, boolean>();
  const lucesDeLaCiudad = new Map<number, boolean>();
  const estadoDeCiudades = new Map<number, string>();

  function pintarCuarto(tt: number, tv: number): void {
    const conGente = tt < M.vacia;
    // The caret blinks while nobody types; after Tab it jumps to the end of what the AI wrote.
    const acepto = tt >= M.acepta;
    // Solid while the hill's light turns into it, and while the hand types.
    const escribe = tt < M.cursor + 500 || (tt >= M.cuarto - 600 && tt < M.skills + 2600);
    const prendido = escribe || Math.floor(tv / 530) % 2 === 0;
    fijar(cuarto.cursor, {
      opacity: conGente && prendido ? 1 : 0,
      transform: acepto
        ? `translate(${r2(cuarto.trasAceptar.x)} ${cuarto.trasAceptar.y})`
        : 'translate(0 0)',
    });
    const sugiere = tramo(tt, M.sugiere, M.sugiere + 260) * (acepto ? 0 : 1);
    fijar(cuarto.sugerencia, { opacity: r2(sugiere) });
    // What to press, once the suggestion is waiting for whoever plays: it pops in, its key goes
    // down by itself again and again, and it leaves with the Tab.
    const pista = tramo(tt, M.sugiere + 120, M.espera);
    const seVa = acepto ? tramo(tt, M.acepta, M.acepta + 220) : 0;
    const tam = conRebote(pista, 1.6) * (1 - seVa * 0.4);
    fijar(cuarto.ayuda.g, {
      opacity: r2(Math.min(1, pista * 3) * (1 - seVa)),
      transform: `translate(${LUGAR_DE_LA_AYUDA.x} ${LUGAR_DE_LA_AYUDA.y}) scale(${r2(Math.max(0.01, tam))})`,
    });
    const vuelta = acepto ? 0.12 : ((tv % 1100) / 1100 + 1) % 1;
    const hundida = acepto ? 1 : Math.sin(Math.PI * tramo(vuelta, 0, 0.26));
    fijar(cuarto.ayuda.tecla, { transform: `translate(0 ${r2(hundida * 3)})` });
    const sale = tramo(vuelta, 0.12, 0.75);
    fijar(cuarto.ayuda.onda, {
      opacity: r2((1 - sale) * (vuelta > 0.12 ? 0.9 : 0)),
      transform: `translate(-60 0) scale(${r2(1 + sale * 0.32)}) translate(60 0)`,
    });
    const destella = acepto ? 1 - tramo(tt, M.acepta, M.acepta + 400) : 0;
    fijar(cuarto.sugerenciaAceptada, {
      opacity: acepto ? 1 : 0,
      transform: `translate(0 ${r2(-destella * 3)})`,
    });
    // The AI's face: content to help, delighted when taken, then only looking at the code.
    let sonrisa = 0.45 + tramo(tt, M.sugiere, M.sugiere + 300) * 0.25;
    if (acepto) sonrisa = 1;
    if (!conGente) sonrisa = 0;
    const boca = 4 + sonrisa * 9;
    fijar(cuarto.bocaIA, { d: `M-10 6Q0 ${r2(boca)} 10 6` });
    // While it waits it looks from its suggestion to whoever plays, and back.
    const esperando = tt >= M.espera && !acepto;
    const aLaSugerencia = esperando && Math.floor(tv / 1100) % 2 === 0;
    const ojos = conGente
      ? acepto
        ? 'scale(1 0.55)'
        : aLaSugerencia
          ? 'translate(-5 -2)'
          : 'translate(0 0)'
      : 'translate(-4 3)';
    fijar(cuarto.ojosIA, { transform: ojos });
    const salta = acepto && conGente ? Math.sin(Math.PI * tramo(tt, M.acepta, M.acepta + 360)) : 0;
    fijar(cuarto.caraIA, {
      transform: `translate(1062 ${r2(484 - salta * 6)}) scale(${r2(1 + salta * 0.12)})`,
    });
    fijar(cuarto.chispasIA, {
      opacity: r2(salta),
      transform: `scale(${r2(0.8 + tramo(tt, M.acepta, M.acepta + 360) * 0.5)})`,
    });
    // Every card it takes in makes it shine a little more: it is learning.
    const aprende = loQueAprendio(tt, M);
    fijar(cuarto.haloIA, {
      r: r2(46 * (1 + aprende * 0.9)),
      opacity: r2(0.45 + Math.sin(tv * 0.004) * 0.12 + aprende * 0.3),
    });
    for (const f of cuarto.fichas) {
      const v = conGente ? fichaEnVuelo(f.tipo, f.k, tt, M) : null;
      if (!v) {
        fijar(f.g, { opacity: 0 });
        continue;
      }
      fijar(f.g, {
        opacity: r2(v.opacidad),
        transform: `translate(${r2(v.x)} ${r2(v.y)}) rotate(${r2(v.giro)}) scale(${r2(v.escala)})`,
      });
    }

    // The programmer: types, reads the suggestion, nods, takes it.
    fijar(cuarto.programador, { opacity: conGente ? 1 : 0 });
    if (conGente) {
      const asiente = Math.sin(Math.PI * tramo(tt, M.acepta - 420, M.acepta + 80));
      const respira = Math.sin(tv * 0.003) * 1.5;
      fijar(cuarto.cabeza, { transform: `rotate(${r2(asiente * 7 + respira * 0.4)} 470 650)` });
      const tecleo = escribe || tt > M.acepta + 600 ? Math.abs(Math.sin(tv * 0.028)) * 5 : 0;
      fijar(cuarto.mano, { transform: `translate(760 ${r2(676 - tecleo * 0.4)})` });
      // One finger after another, never all at once.
      cuarto.dedos.forEach((d, k) => {
        const alza = tecleo > 0 ? Math.max(0, Math.sin(tv * 0.021 + k * 2.4)) * 5 : 0;
        fijar(d, { transform: `translate(0 ${r2(-alza)})` });
      });
      const m = Math.sin(tv * 0.006) * 4 + asiente * 10;
      fijar(cuarto.mechon, { d: `M468 492C462 466 ${r2(474 + m)} 448 ${r2(492 + m)} 452` });
    }
    const giro = giroDeLaSilla(tt, M);
    fijar(cuarto.silla, {
      transform: `translate(${r2(470 + giro * 26)} 0) scale(${r2(1 - Math.abs(Math.sin(giro * 1.7)) * 0.32)} 1)`,
    });
    fijar(cuarto.lampara, { opacity: conGente ? r2(0.92 + Math.sin(tv * 0.011) * 0.04) : 0 });
    fijar(cuarto.calida, { opacity: conGente ? 1 : 0 });
    fijar(cuarto.fria, { opacity: conGente ? 0 : r2(0.32 * tramo(tt, M.vacia, M.vacia + 500)) });
    cuarto.vapor.forEach((v, k) => {
      const f = tv * 0.004 + k * 2;
      fijar(v, {
        d: `M0 -2C${r2(-8 + Math.sin(f) * 6)} -18 ${r2(8 + Math.sin(f + 1) * 6)} -30 ${r2(Math.sin(f + 2) * 6)} -48`,
        opacity: conGente ? r2(0.5 + Math.sin(f) * 0.2) : 0,
      });
    });
    const cae = tramo(tt, M.vacia + 900, M.vacia + 1500);
    fijar(cuarto.nota, {
      transform: `translate(${r2(cae * 30)} ${r2(Math.pow(cae, 2) * 380)}) rotate(${r2(cae * 64)} 1106 260)`,
    });
    fijar(cuarto.codigo, { transform: `translate(0 ${r2(-Math.min(800, codigoSolo(tt, M)))})` });
  }

  function pintarEdificio(tt: number): void {
    // Their glow and a tall screen's floors above and below came into the shot of the one window.
    fijar(edificio.vecinas, { opacity: r2(tramo(tt, M.ciudad - 60, M.ciudad + 240)) });
    const frio = frioDelEdificio(tt, M);
    edificio.ventanas.forEach((v, k) => {
      if (!v.encendida) return;
      // Whoever was there gets up and leaves as the cold reaches the window; the AI's face stays.
      const seVa = Math.min(1, Math.max(0, (frio - v.frio) / 0.07));
      if (v.persona) {
        fijar(v.persona, {
          transform: `translate(${r2(-seVa * 46)} ${r2(Math.sin(seVa * Math.PI) * -6)})`,
          opacity: r2(1 - seVa),
        });
      }
      if (v.cara) fijar(v.cara, { opacity: frio >= v.frio ? 1 : 0 });
      const fria = frio >= v.frio;
      if (estadoDeVentanas.get(k) === fria) return;
      estadoDeVentanas.set(k, fria);
      fijar(v.vidrio, { fill: fria ? 'url(#lore-ventana-fria)' : 'url(#lore-ventana-calida)' });
      fijar(v.brillo, { fill: fria ? 'url(#lore-luz-fria)' : 'url(#lore-luz-calida)' });
    });
    const frioAfuera = frioDeLaCiudad(tt, M);
    edificio.ciudad.luces.forEach((l, k) => {
      const fria = frioAfuera > 0 && frioAfuera >= l.frio;
      if (lucesDeLaCiudad.get(k) === fria) return;
      lucesDeLaCiudad.set(k, fria);
      const opacidad = l.calida.dataset['luz'] ?? '1';
      fijar(l.calida, { opacity: fria ? 0 : opacidad });
      fijar(l.fria, { opacity: fria ? opacidad : 0 });
    });
    fijar(edificio.ciudad.resplandor, { opacity: r2(frioAfuera * 0.75) });
    const titila = Math.floor(tt / 700) % 2 === 0 ? 1 : 0.25;
    for (const a of edificio.antenas) fijar(a, { opacity: titila });
  }

  function pintarPlaneta(tt: number, s: number): void {
    const ritmo = ritmoDelDespegue(M);
    // Lights keep a readable size while the camera falls away from them.
    const radio = 2.2 / Math.pow(Math.max(1, s), 0.8);
    const grilla = grillaDelPlaneta(tt, M);
    for (const g of planeta.grilla) fijar(g, { 'stroke-dashoffset': r2(1 - grilla) });
    planeta.ciudades.forEach((c, k) => {
      const fria = ciudadFria(c, tt, M);
      const latido = latidoAntesDeDespegar(c, tt, M);
      const fuera = c.sobrevive && tt >= M.despegan + c.demora * ritmo;
      const estado = fuera ? 'fuera' : fria ? 'fria' : 'calida';
      if (estadoDeCiudades.get(k) !== estado) {
        estadoDeCiudades.set(k, estado);
        fijar(c.punto, { fill: fria ? FRIO : CALIDO_CLARO, opacity: fuera ? 0 : 1 });
        fijar(c.halo, {
          fill: fria ? 'url(#lore-luz-fria)' : 'url(#lore-luz-calida)',
          opacity: fuera ? 0 : 1,
        });
      }
      if (!fuera) {
        fijar(c.punto, { r: r2(radio * (1 + latido * 0.9)) });
        fijar(c.halo, { r: r2(radio * 2.7 * (1 + latido)) });
      }
    });
    const enVuelo = tt >= M.despegan && tt < M.flota + 400;
    const cerca = enVuelo ? zoneALaVista(tt, M) : 0;
    fijar(zone.raiz, { opacity: r2(cerca), display: cerca > 0 ? 'inline' : 'none' });
    if (cerca > 0) {
      for (const { g, p } of zone.piedras) {
        const f = tt * 0.0006 + p.semilla * 1.9;
        fijar(g, {
          transform: `translate(${r2(p.x + Math.sin(f) * 9)} ${r2(p.y + Math.cos(f * 1.3) * 7)}) rotate(${r2(Math.sin(f * 0.6) * 14)})`,
        });
      }
      zone.corrientes.forEach((p, k) =>
        fijar(p, { 'stroke-dashoffset': r2((k % 2 ? 1 : -1) * tt * 0.006) }),
      );
    }
    for (const v of vuelan) {
      const ch = enVuelo ? chispaDe(v.c, tt, M) : null;
      if (!ch) {
        fijar(v.cabeza, { opacity: 0 });
        fijar(v.brillo, { opacity: 0 });
        fijar(v.estela, { opacity: 0 });
        continue;
      }
      const [x, y, opacity] = [r2(ch.x), r2(ch.y), r2(ch.opacidad)];
      fijar(v.cabeza, { cx: x, cy: y, r: r2(3 + ch.dentro * 2), opacity });
      fijar(v.brillo, { cx: x, cy: y, opacity: r2(ch.opacidad * ch.dentro) });
      fijar(v.estela, {
        d: cintaAfinada(ch.camino, 4 + ch.dentro * 2),
        opacity: r2(ch.opacidad * 0.75),
      });
    }
  }

  function pintarTierra(tt: number, tv: number): void {
    const c = camaraDeLaTierra(tt, M);
    const m = matricesDe(c);
    const ver = visibilidadDeNiveles(c);
    fijar(nivelPlaneta, { transform: matriz(m.planeta), display: ver.planeta ? 'inline' : 'none' });
    fijar(noche, { opacity: ver.planeta ? 0 : 1 });
    const fondo = Math.min(1.4, Math.max(0.6, c.s));
    fijar(espacioDeLaTierra, {
      transform: `translate(${CENTRO.x} ${CENTRO.y}) scale(${r2(fondo)}) translate(${r2(-c.x * 0.7)} ${r2(-c.y * 0.7)})`,
    });
    fijar(nivelEdificio, {
      transform: matriz(m.edificio),
      opacity: r2(ver.edificio),
      display: ver.edificio > 0 ? 'inline' : 'none',
    });
    fijar(nivelMarco, {
      transform: matriz(m.edificio),
      opacity: r2(ver.edificio),
      display: ver.edificio > 0 ? 'inline' : 'none',
    });
    fijar(marco.frio, { opacity: r2(frioDeLaVentana(tt, M)) });
    fijar(nivelCuarto, {
      transform: matriz(m.cuarto),
      opacity: r2(ver.cuarto),
      display: ver.cuarto > 0 ? 'inline' : 'none',
    });
    if (ver.cuarto > 0) pintarCuarto(tt, tv);
    if (ver.edificio > 0) pintarEdificio(tt);
    if (ver.planeta) {
      pintarPlaneta(tt, c.s);
      const luces = planeta.ciudades[0]?.punto.parentElement;
      if (luces) fijar(luces, { opacity: r2(ver.ciudades) });
    }
    // The match cut: a blink of black, and the same shot is empty.
    const corte = Math.max(0, 1 - Math.abs(tt - M.vacia + 40) / 110);
    fijar(parpadeo, { opacity: r2(Math.min(1, corte * 1.6)) });
  }

  function pintarRuta(tt: number): void {
    const fx = camaraDeLaRuta(tt, M);
    const fxFinal = camaraDeLaRuta(M.fin, M);
    fijar(mundo, { transform: `translate(${r2(CENTRO.x - fx)} 0)` });
    // The planets they passed stay behind: the way home is drawn as the prologue opens it.
    fijar(paso, {
      transform: `translate(${r2(CENTRO.x - fx * PARALAJE_DE_PASO)} 0)`,
      opacity: r2(1 - tramo(tt, M.vuelta, M.vuelta + 900)),
    });
    fijar(lejos, {
      transform: `translate(${r2(CENTRO.x - fx * 0.45)} 0)`,
      opacity: r2(1 - tramo(tt, M.hangar + 600, M.hangar + 1600)),
    });
    fijar(cielo, { transform: `translate(${r2(-(fx - fxFinal) * 0.04)} 0)` });

    // The ark: its windows light up as the lights arrive, and its life goes on.
    for (const w of ventanasQueLlegan) {
      const luz = luzDeVentanaDelArca(w.k, tt, M);
      fijar(w.v, { 'fill-opacity': r2(0.1 + luz * 0.9) });
      // Each light flies in from the upper right and lands in its window.
      const falta = vueloHaciaLaVentana(w.k, tt, M);
      const sx = enPantalla(w.x, fx);
      if (falta === null || sx < -200 || sx > ANCHO + 200) {
        fijar(w.estela, { opacity: 0 });
        continue;
      }
      const d = 520 * falta;
      fijar(w.estela, {
        x1: r2(w.x + d * 0.9 + 26),
        y1: r2(w.y - d - 22),
        x2: r2(w.x + d * 0.9),
        y2: r2(w.y - d),
        opacity: r2(0.95 * Math.min(1, falta * 4)),
      });
    }
    arca.ropa.forEach((r, k) =>
      fijar(r, { transform: `rotate(${r2(Math.sin(tt * 0.004 + k) * 14)})` }),
    );
    // A wider swing would put the kid's hand over their own face.
    fijar(arca.brazoDelNene, {
      transform: `translate(10 18) rotate(${r2(-8 + Math.sin(tt * 0.014) * 22)})`,
    });
    const f = tt * 0.004;
    fijar(arca.vapor, {
      d: `M30 4C${r2(26 + Math.sin(f) * 4)} -6 ${r2(36 + Math.sin(f + 1) * 4)} -14 ${r2(32 + Math.sin(f + 2) * 4)} -26`,
    });
    const abre = conRebote(tramo(tt, M.hangar - 700, M.hangar - 380), 1.2);
    fijar(arca.puerta, { transform: `translate(0 ${r2(-abre * 104)})` });
    fijar(arca.luzDelHangar, {
      opacity: r2(abre * (1 - tramo(tt, M.hangar + 800, M.hangar + 1500))),
    });
    for (const [k, a] of flotaDeAtras.entries()) {
      fijar(a.g, { transform: `translate(${r2(a.x - tt * 0.02 * (1 + (k % 3)))} ${a.y})` });
    }

    // The planets they pass, each with the house it was not, struck out as they go by.
    for (const p of pasan) {
      pintarMarca(p.marca, casaDePaso(p.x, fx), cruzDePaso(p.x, fx));
    }
    const tacha = cruzDelPlanetaMuerto(tt, M);
    pintarMarca(muerto.marca, casaDelPlanetaMuerto(tt, M), tacha);
    // Each stroke shakes the planet a little.
    const golpe = Math.max(0, 1 - Math.abs(tacha - 0.3) / 0.12, 1 - Math.abs(tacha - 0.72) / 0.12);
    fijar(muerto.g, { transform: `translate(${r2(Math.sin(tt * 0.09) * golpe * 7)} 0)` });

    // The four ships.
    naves.forEach((n, i) => {
      const e = naveEnLaRuta(i, tt, M, alFinal);
      const x = e.x;
      const y = e.y + Math.sin(tt * 0.0021 + i * 1.7) * 5;
      const sx = Math.abs(e.mira) < 0.12 ? 0.12 * Math.sign(e.mira || 1) : e.mira;
      fijar(n.pose, {
        opacity: r2(e.opacidad),
        transform: `translate(${r2(x)} ${r2(y)}) rotate(${r2(e.giro * Math.sign(sx))}) scale(${r2(e.escala * sx)} ${r2(e.escala)})`,
      });
      const fuego = e.llama * (0.82 + Math.sin(tt * 0.05 + i) * 0.16);
      fijar(n.llama, {
        transform: `translate(-66 0) scale(${r2(Math.max(0, fuego))} ${r2(0.8 + fuego * 0.2)}) translate(66 0)`,
      });
      fijar(n.antena, { transform: `translate(-6 -30) rotate(${r2(-e.triste * 48)})` });
      n.cejas.forEach((c, k) =>
        fijar(c, {
          transform: `${n.cejasBase[k]} translate(0 ${r2(e.triste)}) rotate(${r2((k === 1 ? 22 : -22) * e.triste)})`,
        }),
      );
      const mira = e.triste > 0 ? 2.6 : 2;
      for (const p of n.pupilas)
        fijar(p, { transform: `translate(${mira} ${r2(e.triste * 1.6)})` });
    });

    // Home, and the space the prologue opens on: the rocks and the shapes in front land in place.
    fijar(afuera.casa, {
      opacity: r2(casaALaVista(tt, M)),
    });
    const llegaAfuera = tt >= M.vuelta;
    for (const p of afuera.piedras) {
      fijar(p.g, {
        transform: `translate(${r2(p.x - (fx - fxFinal) * 1.25)} ${r2(p.y)})`,
        display: llegaAfuera ? 'inline' : 'none',
      });
    }
    for (const s of afuera.siluetas) {
      fijar(s.g, {
        transform: `translate(${r2(s.x - (fx - fxFinal) * 1.6)} ${r2(s.y)})`,
        display: llegaAfuera ? 'inline' : 'none',
      });
    }
  }

  function pintarLatigo(tt: number): void {
    const u = tramo(tt, M.latigo - 560, M.latigo + 420);
    const fuerza = Math.sin(Math.PI * u);
    estelas.forEach((l, k) => {
      if (fuerza <= 0.01) {
        fijar(l, { opacity: 0 });
        return;
      }
      const ox = -400 + ((k * 397) % 2400);
      const oy = -300 + ((k * 211) % 1500);
      const avance = (u * 2600 + k * 53) % 1800;
      const x = ox + avance * 0.55;
      const y = oy + avance * 0.8;
      const largo = 120 + fuerza * 420;
      fijar(l, {
        x1: r2(x),
        y1: r2(y),
        x2: r2(x - largo * 0.55),
        y2: r2(y - largo * 0.8),
        opacity: r2(fuerza * 0.85),
      });
    });
    // At the very start, the hill's last flash goes into the caret: the light becomes the cursor.
    if (tt < NACE_MS) {
      const luz = luzQueNace(tt, nacimiento);
      fijar(destello, { cx: r2(luz.x), cy: r2(luz.y), r: r2(luz.r), opacity: r2(luz.opacidad) });
      fijar(veloDelNacimiento, { opacity: r2(luz.velo) });
      fijar(cieloDeLaColina, { opacity: r2(luz.velo) });
    } else {
      fijar(destello, {
        cx: CENTRO.x,
        cy: CENTRO.y,
        r: 1400,
        opacity: r2(Math.max(0, fuerza - 0.6) * 0.5),
        fill: 'url(#lore-destello)',
      });
      fijar(veloDelNacimiento, { opacity: 0 });
      fijar(cieloDeLaColina, { display: 'none' });
    }
  }

  function pintar(tt: number): void {
    const enTierra = tt < M.flota + 260;
    const enRuta = tt > M.latigo - 220;
    fijar(tierra, { display: enTierra ? 'inline' : 'none' });
    fijar(ruta, {
      display: enRuta ? 'inline' : 'none',
      opacity: r2(tramo(tt, M.latigo - 220, M.latigo + 120)),
    });
    if (enTierra) pintarTierra(tt, tt + retenido);
    if (enRuta) pintarRuta(tt);
    pintarLatigo(tt);
  }

  /* ── running ──────────────────────────────────────────────────────────────────────────────── */

  let instanteVisto = -1;

  function avanzarA(tt: number): void {
    decir(lineaEn(tt));
    sonar(tt);
    // The pointer only changes when the wait starts or ends, not every frame.
    const espera = !opts.congelado && puedeAceptar(tt, M);
    if (espera !== contenedor.classList.contains('lore--espera')) {
      contenedor.classList.toggle('lore--espera', espera);
    }
    if (quieto()) {
      const i = instanteQuieto(tt, M);
      if (i !== instanteVisto) {
        instanteVisto = i;
        pintar(i);
      }
    } else {
      instanteVisto = -1;
      pintar(tt);
    }
    if (tt >= M.fin) terminar('fin');
  }

  function cuadro(ahora: number): void {
    if (terminado) return;
    const dt = anterior === null ? 16 : Math.min(64, ahora - anterior);
    anterior = ahora;
    ({ t, retenido } = pasoDelReloj(t, dt, retenido, M));
    avanzarA(t);
    if (!terminado) programar();
  }

  function programar(): void {
    if (quieto()) {
      anterior = null;
      quietoTimer = setTimeout(() => {
        ({ t, retenido } = pasoDelReloj(t, 120, retenido, M));
        avanzarA(t);
        if (!terminado) programar();
      }, 120);
      return;
    }
    raf = requestAnimationFrame(cuadro);
  }

  function frenar(): void {
    cancelAnimationFrame(raf);
    if (quietoTimer !== undefined) clearTimeout(quietoTimer);
    quietoTimer = undefined;
    anterior = null;
  }

  function terminar(fin: FinDelLore): void {
    if (terminado) return;
    terminado = true;
    frenar();
    sonido().callar();
    if (fin === 'salteado') {
      musica?.apagar(1);
      musica = null;
      musicaDeFondo().tocar('casa');
    }
    decir(null);
    contenedor.classList.add('lore--terminado');
    soltarLoDeAtras();
    opts.alTerminar(fin);
  }

  /* ── controls ─────────────────────────────────────────────────────────────────────────────── */

  const alSaltar = (): void => terminar('salteado');
  /**
   * The first Tab is the player's (lecciones L2, L3): while the suggestion waits, a Tab, a click or
   * a tap takes it, the AI smiles at them, and "dejó de necesitarlos" is about them too.
   */
  function aceptarLaSugerencia(): boolean {
    if (terminado || opts.congelado || !puedeAceptar(t, M)) return false;
    t = M.acepta;
    avanzarA(t);
    return true;
  }
  const alTocar = (e: PointerEvent): void => {
    if (e.target instanceof Element && e.target.closest('button')) return;
    aceptarLaSugerencia();
  };
  const alTeclear = (e: KeyboardEvent): void => {
    // Built ahead and still hidden, the keys are the hill's.
    if (terminado || !mostrado) return;
    if (e.key === 'Escape') {
      e.preventDefault();
      terminar('salteado');
      return;
    }
    if (e.key === 'Tab' && aceptarLaSugerencia()) {
      e.preventDefault();
      return;
    }
    // The journey scrolls underneath: `inert` does not reach the scroller that holds the film.
    // Space on "Saltar" is the button's own.
    const enBoton = e.target instanceof Element && e.target.closest('button') !== null;
    if (TECLAS_DE_DESPLAZAMIENTO.has(e.key) && !enBoton) e.preventDefault();
  };
  const alDesplazar = (e: Event): void => e.preventDefault();
  const alCambiarVisibilidad = (): void => {
    if (terminado || opts.congelado || !mostrado) return;
    if (document.visibilityState === 'hidden') {
      frenar();
      sonido().callar();
    } else {
      frenar();
      programar();
    }
  };
  const alCambiarMovimiento = (): void => {
    if (terminado || opts.congelado || !mostrado) return;
    frenar();
    programar();
  };
  saltar?.addEventListener('click', alSaltar);
  contenedor.addEventListener('pointerdown', alTocar);
  document.addEventListener('keydown', alTeclear);
  contenedor.addEventListener('wheel', alDesplazar, { passive: false });
  contenedor.addEventListener('touchmove', alDesplazar, { passive: false });
  document.addEventListener('visibilitychange', alCambiarVisibilidad);
  reducido.addEventListener('change', alCambiarMovimiento);
  const observador = new ResizeObserver(aplicarEncuadre);
  observador.observe(contenedor);

  /** Siblings of the film: whatever is left under it. */
  const detras = (): HTMLElement[] =>
    [...(contenedor.parentElement?.children ?? [])].filter(
      (x): x is HTMLElement => x instanceof HTMLElement && x !== contenedor,
    );

  /* ── open ─────────────────────────────────────────────────────────────────────────────────── */

  // What was inert before stays so: the prologue that follows makes its own siblings inert, and
  // releasing everything at the end would wake up what it just put to sleep.
  const inertesAntes = new Map(detras().map((x) => [x, x.inert]));
  function soltarLoDeAtras(): void {
    for (const [x, antes] of inertesAntes) x.inert = antes;
    inertesAntes.clear();
  }
  let nacimiento: LuzDelNacimiento = NACIMIENTO_SIN_COLINA;
  let oculto = false;
  let apertura = 0;
  let avisarAbierto!: () => void;
  const abierto = new Promise<void>((ok) => (avisarAbierto = ok));

  // The drawing was just built, blocking the page, and the page's animation clock stood still on
  // the frame before while the compositor went on fading the hill's flash: measured now, the light
  // was brighter than the last one seen, and flared up at the cut. A fresh frame first.
  if (opts.abrirCuando) void opts.abrirCuando.then(abrir);
  else if (opts.luzDeEntrada || opts.estrellasDeEntrada) apertura = requestAnimationFrame(abrir);
  else abrir();

  function abrir(): void {
    apertura = 0;
    if (cerrado || oculto) {
      avisarAbierto();
      return;
    }
    mostrado = true;
    contenedor.hidden = false;
    contenedor.classList.remove('lore--terminado');
    detras().forEach((x) => (x.inert = true));
    aplicarEncuadre();
    nacimiento = nacimientoDesde(opts.luzDeEntrada?.() ?? null);
    if (nacimiento !== NACIMIENTO_SIN_COLINA) {
      fijar(destello, { fill: 'url(#lore-destello-de-la-colina)' });
    }
    heredarEstrellas(t < NACE_MS ? (opts.estrellasDeEntrada?.() ?? []) : []);
    saltar?.focus({ preventScroll: true });
    if (!opts.congelado) {
      precargarEfectos();
      sonido().precargar(reloj.flatMap((l) => VOCES_GRABADAS[l.id]?.archivo ?? []));
      musicaDeFondo().precargar('casa');
      const pista = MUSICA_EMISORAS.colina.emisoras.find((e) => e.id === MUSICA_DEL_LORE);
      // The hill's farewell music is still fading out; this one comes in under it.
      musicaDeFondo().callar(1.2);
      if (pista && t < M.vuelta) {
        musica = tocarGrabada(
          () => sonido().salidaDeMusica(),
          { ...pista, volumen: MUSICA_EMISORAS.colina.volumen },
          1.6,
        );
      }
      // What already happened before `desde` does not sound.
      for (const [id, cuando] of golpes) if (cuando < t) sonaron.add(id);
    }
    avanzarA(t);
    if (!opts.congelado && !terminado) programar();
    avisarAbierto();
  }

  return {
    abierto,
    ocultar: (): void => {
      oculto = true;
      contenedor.hidden = true;
      soltarLoDeAtras();
    },
    dispose: (): void => {
      if (cerrado) return;
      cerrado = true;
      terminado = true;
      cancelAnimationFrame(apertura);
      avisarAbierto();
      frenar();
      musica?.apagar(0.4);
      musica = null;
      saltar?.removeEventListener('click', alSaltar);
      contenedor.removeEventListener('pointerdown', alTocar);
      document.removeEventListener('keydown', alTeclear);
      contenedor.removeEventListener('wheel', alDesplazar);
      contenedor.removeEventListener('touchmove', alDesplazar);
      document.removeEventListener('visibilitychange', alCambiarVisibilidad);
      reducido.removeEventListener('change', alCambiarMovimiento);
      observador.disconnect();
    },
  };
}
