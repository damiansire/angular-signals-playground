/**
 * Draws what `haces-de-luz.ts` says: Angie's body turning into light (or back out of it) and the
 * three braided ribbons. Whoever uses it owns the clock: the hill runs it forward when she leaves,
 * the prologue backward when she is born.
 */
import { CENTRO_DE_LA_GEMA, CONTORNO_DE_LA_GEMA } from '../components-draw/mascota-viva/gema';
import {
  COLORES_DE_HAZ,
  caminoDeHaz,
  caminoDeMechon,
  mechonesDe,
  suave,
  tramo,
  type CuerpoQueSeDisuelve,
  type EjeDeLuz,
  type HacesDeLuz,
  type Punto,
} from './haces-de-luz';

const NS = 'http://www.w3.org/2000/svg';
const svg = (nombre: string, atributos: Readonly<Record<string, string>> = {}): SVGElement => {
  const el = document.createElementNS(NS, nombre);
  for (const [k, v] of Object.entries(atributos)) el.setAttribute(k, v);
  return el;
};

/** Each drawing gets its own gradient ids: two scenes on a page would share them. */
let dibujos = 0;

const TONOS_DE_MECHON = [
  ['#ff7fc0', '#ffc8e6'],
  ['#ffb38a', '#ffe8cc'],
  ['#ff5fa8', '#ffd2ec'],
] as const;

export interface AngieEnLuz {
  /** The lamp in sight: in the hug, the one she holds to her chest. */
  readonly lampara: SVGGraphicsElement | null;
  /** Her drawing's own units, where the gem's outline is measured. */
  readonly dibujo: SVGGraphicsElement | null;
  /** One frame: `t` turns the rays and the sparkles, `segundos` makes the wisps flow. */
  pintar(c: CuerpoQueSeDisuelve, t: number, segundos: number): void;
  /** Gives every part back to her own CSS and springs. */
  limpiar(): void;
}

/** `abrazada`: in silence her arms hold the lamp to her chest. */
export function angieEnLuz(angie: HTMLElement, abrazada: boolean): AngieEnLuz {
  const mascota = angie.querySelector<HTMLElement>('app-mascota-viva') ?? angie;
  const de = (clase: string): SVGGraphicsElement | null =>
    angie.querySelector<SVGGraphicsElement>(clase);
  // The hug goes with her limbs, and the arms it hides stay hidden (an opacity set here would win
  // over the one that hides them).
  const extremidades = [
    ...angie.querySelectorAll<SVGElement>(
      abrazada ? '.mv__extremidad, .mv__abrazo' : '.mv__extremidad',
    ),
  ].filter((el) => !abrazada || !el.closest('.mv__brazo'));
  // The raised arm's lamp is hidden in the hug.
  const lampara = de(abrazada ? '.mv__abrazo-lampara' : '.mv__lampara');
  const aristas = de('.mv__aristas');
  const halo = de('.mv__halo');
  const sombra = de('.mv__sombra');
  const mechonesDelante = de('.mv__mechones');
  const mechonesAtras = de('.mv__mechones-atras');
  const cristal = de('.mv__cristal');
  const resplandor = de('.mv__resplandor');
  const rayos = de('.mv__rayos-de-luz');
  const chispasDeLuz = de('.mv__chispas-de-luz');
  const gema = de('.mv__gema');
  const cantos = [...angie.querySelectorAll<SVGElement>('.mv__canto')];
  const cara = [de('.mv__placa'), de('.mv__rasgos')];
  // Her body stays drawn until the light takes it: the parts fade, not the whole of her.
  const tocados = [
    mascota,
    ...extremidades,
    aristas,
    lampara,
    halo,
    sombra,
    cristal,
    resplandor,
    rayos,
    chispasDeLuz,
    gema,
    ...cara,
    ...cantos,
    mechonesDelante,
    mechonesAtras,
  ].filter((el) => el !== null);
  halo?.style.setProperty('transition', 'none');

  // The wisps live in her own drawing, in front of and behind her, so they follow her body.
  const id = `angie-mechon-${++dibujos}`;
  if (mechonesDelante) {
    const defs = svg('defs');
    TONOS_DE_MECHON.forEach(([raiz, punta], k) => {
      // Along the wisp's own box, bottom to top: bright at the root, gone at the tip.
      const g = svg('linearGradient', { id: `${id}-${k}`, x1: '0', y1: '1', x2: '0', y2: '0' });
      for (const [offset, color, opacidad] of [
        ['0', raiz, '0.35'],
        ['0.3', raiz, '0.8'],
        ['0.7', punta, '0.45'],
        ['1', punta, '0'],
      ]) {
        g.appendChild(svg('stop', { offset, 'stop-color': color, 'stop-opacity': opacidad }));
      }
      defs.appendChild(g);
    });
    mechonesDelante.appendChild(defs);
  }
  // Each wisp twice: a wide faint one and its body. Layered like that they read as soft light and
  // not as cut-out shapes, without a blur filter.
  const mechones = mechonesDe(CONTORNO_DE_LA_GEMA, CENTRO_DE_LA_GEMA).map((m) => {
    const grupo = m.delante ? mechonesDelante : mechonesAtras;
    const capas = [
      { ensancha: 1.9, opacidad: '0.3' },
      { ensancha: 1, opacidad: '0.85' },
    ].map(({ ensancha, opacidad }) => {
      const p = svg('path', { fill: `url(#${id}-${m.tono})`, opacity: opacidad });
      grupo?.appendChild(p);
      return { p, forma: { ...m, ancho: m.ancho * ensancha } };
    });
    return capas;
  });

  const opacidad = (el: SVGElement | null, v: number): void =>
    el?.style.setProperty('opacity', v.toFixed(3));

  return {
    lampara,
    dibujo: mechonesDelante,
    pintar(c, t, segundos) {
      mascota.style.transformOrigin = '50% 70%';
      mascota.style.transform = `translateY(${(-c.levita).toFixed(1)}px) scaleY(${c.estira.toFixed(3)})`;
      for (const e of extremidades) opacidad(e, c.extremidades);
      opacidad(aristas, c.aristas);
      opacidad(cristal, c.cristal);
      opacidad(resplandor, c.resplandor);
      // The sparkles twinkle: a slow beat on top of the glow.
      opacidad(chispasDeLuz, c.resplandor * (0.75 + 0.25 * Math.sin(t * 40)));
      rayos?.setAttribute('transform', `rotate(${(t * 40).toFixed(1)} 565 500)`);
      opacidad(rayos, c.rayos);
      // The plate's dark edges pale with the crystal: dark, they framed the face like a mask.
      for (const e of cantos) opacidad(e, 1 - 0.75 * c.cristal);
      opacidad(gema, c.gema);
      for (const e of cara) opacidad(e, c.cara);
      for (const { p, forma } of mechones.flat()) {
        p.setAttribute('d', caminoDeMechon(forma, c.mechones, c.sueltan, segundos));
      }
      opacidad(mechonesDelante, c.mechonesVisibles);
      opacidad(mechonesAtras, c.mechonesVisibles);
      opacidad(sombra, 1 - c.lampara);
      // The lamp flares, its light leaves it, and it goes out.
      opacidad(lampara, 1 - suave(tramo(c.lampara, 0.2, 0.6)));
      opacidad(halo, Math.min(1, c.lampara * 3));
    },
    limpiar() {
      for (const el of tocados) {
        for (const p of ['opacity', 'transform', 'transform-origin', 'transition']) {
          el.style.removeProperty(p);
        }
      }
      rayos?.removeAttribute('transform');
      mechonesDelante?.replaceChildren();
      mechonesAtras?.replaceChildren();
    },
  };
}

export interface CintasDeLuz {
  /** Each ribbon's turn on the braid (`caminoDeHaz`). */
  readonly fases: readonly number[];
  /** One frame, in `en`'s units. Tells where the ribbons' tail and head are. */
  pintar(eje: EjeDeLuz, h: HacesDeLuz): { readonly cola: Punto; readonly cabeza: Punto };
}

/** The three ribbons, drawn inside `en`, with their gradients in `defs`. */
export function cintasDeLuz(en: SVGElement, defs: SVGElement): CintasDeLuz {
  const id = `angie-haz-${++dibujos}`;
  // One gradient per color, tail clear and head bright: all ribbons share where they start and
  // end, so the gradients move together.
  const gradientes = [...COLORES_DE_HAZ, '#ffffff'].map((color, k) => {
    const g = svg('linearGradient', { id: `${id}-${k}`, gradientUnits: 'userSpaceOnUse' });
    for (const [offset, opacidad] of [
      ['0', '0'],
      ['0.55', '0.85'],
      ['1', '1'],
    ]) {
      g.appendChild(svg('stop', { offset, 'stop-color': color, 'stop-opacity': opacidad }));
    }
    defs.appendChild(g);
    return g;
  });
  // Each ribbon: a wide soft halo, its colored body and a white core. Strokes and not a blur
  // filter: a filter would take a layer as big as the screen.
  const cintas = COLORES_DE_HAZ.map((_, k) => ({
    fase: (k * Math.PI * 2) / COLORES_DE_HAZ.length,
    trazos: [
      { gradiente: k, ancho: 3.2, opacidad: '0.3' },
      { gradiente: k, ancho: 1, opacidad: '1' },
      { gradiente: COLORES_DE_HAZ.length, ancho: 0.3, opacidad: '0.9' },
    ].map(({ gradiente, ancho, opacidad }) => {
      const p = svg('path', {
        fill: 'none',
        stroke: `url(#${id}-${gradiente})`,
        'stroke-linecap': 'round',
        'stroke-linejoin': 'round',
        'stroke-opacity': opacidad,
      });
      en.appendChild(p);
      return { p, ancho };
    }),
  }));
  return {
    fases: cintas.map((c) => c.fase),
    pintar(eje, h) {
      const cola = eje.en(h.base);
      const cabeza = eje.en(h.base + Math.max(h.largo, 1));
      for (const g of gradientes) {
        g.setAttribute('x1', cola.x.toFixed(1));
        g.setAttribute('y1', cola.y.toFixed(1));
        g.setAttribute('x2', cabeza.x.toFixed(1));
        g.setAttribute('y2', cabeza.y.toFixed(1));
      }
      for (const { trazos, fase } of cintas) {
        const d = caminoDeHaz(eje, h, fase);
        for (const { p, ancho } of trazos) {
          p.setAttribute('d', d);
          p.setAttribute('stroke-width', Math.max(0.6, h.grosor * ancho).toFixed(1));
        }
      }
      return { cola, cabeza };
    },
  };
}
