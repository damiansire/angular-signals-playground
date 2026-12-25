import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  Injector,
  afterNextRender,
  computed,
  inject,
  input,
  output,
  signal,
  untracked,
  viewChild,
  viewChildren,
} from '@angular/core';
import { MascotaVivaComponent } from '../../components-draw/mascota-viva/mascota-viva.component';
import { RemacheComponent } from '../../components-draw/remache/remache.component';
import { dibujarNave, gradientesDeNaves } from '../../components-draw/tripulacion/nave-del-prologo';
import { NAVE_DEL_VIAJE } from '../../components-draw/tripulacion/quien-del-viaje';
import { RetratoDeNaveComponent } from '../../components-draw/tripulacion/retrato-de-nave.component';
import { azar } from '../../libs/azar';
import type { Obra } from '../../libs/la-base';
import { limitar, motorDeMuelles } from '../../libs/muelle';
import type { Token } from '../../libs/resaltado-de-codigo';
import { sonido } from '../../libs/sonido';
import { el } from '../../libs/svg';
import { HUECO, partes } from '../../libs/textos';
import { ANGULOS, ESTRELLAS, FLORES, PASTO, RADIO, type EscenaDeLaBase } from '../base/base-escena';
import { BalizaComponent } from '../base/baliza.component';
import { MercadoComponent } from '../base/mercado.component';
import { TesoreriaComponent, type EstadoDeParte } from '../base/tesoreria.component';
import { caraDeAngie } from '../caras-de-angie';
import { relojDe, type Hablante } from '../cinematicas/cinematica-guion';
import { cinematicaDe } from '../cinematicas/cinematicas-datos';
import { NOMBRES } from '../cinematicas/nombres';
import { precargarEfectos, tocarEfecto } from '../efectos-grabados';
import { MonedaComponent } from '../taller/moneda.component';
import { etapaDe } from '../viaje';
import { VOCES_GRABADAS } from '../voces-grabadas';
import { BalanzaComponent } from './balanza.component';
import {
  acarrear,
  balanzasDe,
  inclinacion,
  islasDe,
  loQueHayQueVer,
  pesasDe,
  rotuloDe,
  siguenSolas,
  type Isla,
  type PesaSuelta,
} from './balanzas';
import { CosaDelLugarComponent } from './cosa-del-lugar.component';
import { MEDIA_COSA, lugarDe, sonGemelos } from './lugares';
import { PesaComponent } from './pesa.component';
import {
  dePares,
  enElCielo,
  seguirALaNave,
  sobreElHorizonte,
  type Camara,
  type Media,
} from './vuelo-camara';
import { loQueDuraLaCharla, turnosDe, type Turno } from './vuelo-charla';
import {
  PORTE_QUIETO,
  SIN_MANDO,
  acomodar,
  conElCamino,
  dejarEstela,
  dibujoDe,
  enLaEstela,
  estelaDe,
  prenderLuz,
  anguloSobre,
  enElCamino,
  naveEn,
  parte,
  perseguir,
  sobre,
  suavizar,
  volar,
  vuelta,
  type Estela,
  type Mando,
  type Movil,
  type Nave,
  type Planeta,
  type Porte,
  type Punto,
} from './vuelo-fisica';
import {
  ALCANCE_DE_LA_LUZ,
  CRATERES,
  CRATERES_DEL_DESTINO,
  ENTRE_LUCES,
  FLORES_DEL_OTRO_LADO,
  LA_BASE,
  PASTO_DEL_OTRO_LADO,
  RAYAS_DEL_BORDE,
  alLado,
  circuloDe,
  claroMasCerca,
  dondeEsperarlos,
  enRacimos,
  luzDeLaCresta,
  obraCercana,
  pilotoAlClaro,
  rodear,
  tramoDe,
  type Ocupado,
  type Tramo,
} from './vuelo-mundo';

export interface ObraALaVista {
  readonly id: Obra['id'];
  readonly nombre: string;
  readonly angulo: number;
  readonly estados: readonly EstadoDeParte[];
  readonly hechas: number;
  readonly partes: number;
}

const GRADO = Math.PI / 180;

/** The crew: the captain, and where the other two fly behind. */
const TRIPULACION = [
  { i: 1, atras: 112, lado: -50, escala: 0.5, rapidez: 9 },
  { i: 2, atras: 126, lado: 52, escala: 0.5, rapidez: 7.5 },
  { i: 0, atras: 0, lado: 0, escala: 0.66, rapidez: 0 },
] as const;
const CAPITAN = 2;

/**
 * Angie leads from this far, as a part of what the screen shows, so she is always in sight; and never
 * from closer than `cerca` of that, so she is not on top of the captain.
 */
const DELANTE_VA_ANGIE = { tope: 340, x: 0.6, y: 0.58, cerca: 0.78, luces: 1.7 } as const;
/**
 * The faster they go, the further she looks and the sooner she moves: late in a curve, whoever
 * followed her missed the lights. In seconds of flight, and per second.
 */
const APURA_A_ANGIE = { mira: 0.25, quieta: 4.6, rapida: 8 } as const;
/** The room she leaves on the ground, in degrees, to each ship; and her half, to what stands there. */
const SITIO = { naves: 18, suyo: 7 } as const;
/** How high she waits: on the ground, or over what stands there. */
const ESPERA_A = { suelo: 130, encima: 330 } as const;
/** How far behind the captain, in radians over the other planet, the two that follow settle. */
const LAS_QUE_SIGUEN = 0.14;
/** She starts to move aside this much before a ship touches her, and takes about this long. */
const SE_APARTA = { antes: 64, tarda: 0.06 } as const;
/** A press shorter than this is a tap: the ship goes to that point by itself. */
const TOQUE_MS = 220;
const LLEGA_AL_TOQUE = { cerca: 46, segundos: 2.6 } as const;

/** The hand: this close to the ship it asks for nothing, and this far (of the short side) for all. */
const MANO = { muerta: 24, toda: 0.15 } as const;
const TECLAS: Readonly<Record<string, readonly [number, number]>> = {
  ArrowLeft: [-1, 0],
  ArrowRight: [1, 0],
  ArrowUp: [0, -1],
  ArrowDown: [0, 1],
  KeyA: [-1, 0],
  KeyD: [1, 0],
  KeyW: [0, -1],
  KeyS: [0, 1],
};

/** Lower than this over the other planet, they have arrived. */
const ATERRIZA_A = 112;
/** What the speed it brings still carries it, with the hand already off. */
const SIGUE_DE_LARGO_S = 0.26;
/** And here their engines raise the dust. */
const LEVANTA_POLVO_A = 88;
const DESPUES_DE_LLEGAR_MS = 1100;
const CIERRA_MS = 460;
/** "Viajar" takes off by itself: the ships leave before the cinematic opens. */
const SALE_SOLA_MS = 780;
const LA_PISTA_TARDA_MS = 700;
/** What the transition of `.base__barra--se-va` takes. */
const SE_VAN_LAS_BARRAS_MS = 420;
/** The last line stays a little after it was said. */
const SE_CALLAN_MS = 1800;

/** How far away the stars are: they barely move, and turn with the view. */
const LEJANIA_DE_LAS_ESTRELLAS = 0.045;
const MARGEN_DEL_CIELO = 12;
/** At speed the specks of dust are streaks: this many times as long, from one speed to the other. */
const RAYAS_DE_POLVO = { largo: 30, desde: 640, hasta: 1350, margen: 60 } as const;
/** Only one of every so many streaks turns on each frame: nobody sees it, and all at once it cost. */
const TANDAS_DE_POLVO = 4;
/** How many stars move as one. */
const POR_RACIMO = 3;
/** The biggest screen this was measured on: a smaller one takes fewer stars and specks. */
const PANTALLA_ENTERA = 3396 * 1355;

/** Out in space a little of the color of the horizon stays: a flat night looked like an empty screen. */
const NOCHE_CERRADA = 0.8;

/** Over the other planet, its own sky: from here to there, in units over its ground. */
const CIELO_DE_ALLA = { desde: 1900, hasta: 300 } as const;
/**
 * Seen this small, the little drawing of a planet takes the place of what stands on it. The two are
 * apart so that who stays right there does not see it come and go.
 */
const DE_LEJOS = { entra: 0.27, sale: 0.32 } as const;

/** Lower than this over a planet it goes in front of everything else that is out there. */
const DELANTE_DE_TODO = 2400;

/** What the lights of the way answer: how many times they throb with that line. */
const LATEN: Readonly<Record<string, number>> = { 'c3-sono': 1, 'c3-dos': 2, 'c3-rastro': 1 };

const POZO_DE_LUCES = 13;
/** How many lights are still drawn behind the ship. */
const LUCES_ATRAS = 4;

/** The tufts of a piece of ground are one picture: this many degrees each. */
const PARCELA = 15;
/** The ground that the still drawing shows: the grass of the rest is put later. */
const A_LA_VISTA = 60;

/**
 * What the flight is made of, one piece on each frame while the still drawing is there: all at once,
 * a phone stopped for a quarter of a second right when it handed over the ship.
 */
const PIEZAS = [
  'pasto',
  'tesoreria',
  'remache',
  'mercado',
  'baliza',
  'otro-lado',
  'destino',
  'camino',
  'balanzas',
  'angie',
  'naves',
  'charla',
] as const;
type Pieza = (typeof PIEZAS)[number];

/** And then, before the still drawing goes away. */
const CUADROS_DE_ENSAYO = 4;

/** How far out of the screen a scale starts to be drawn. Farther, it cost its share of each frame. */
const ASOMA = 700;

/** The dust of the landing: where each puff goes, and its size. */
const BOCANADAS = [
  { x: -190, y: -22, mide: 58 },
  { x: -128, y: -46, mide: 74 },
  { x: -62, y: -20, mide: 50 },
  { x: 58, y: -24, mide: 54 },
  { x: 122, y: -50, mide: 76 },
  { x: 186, y: -18, mide: 56 },
] as const;

/**
 * The trip between two planets, flown (docs/historia/propuesta-volar-entre-planetas.md): low around the
 * base first, up to the edge of its sky, where the fare is paid, and along the lights to the next
 * planet, while the crew says the lines of the chapter's cinematic.
 *
 * It takes over from the still drawing of the base, in the same place. Whatever moves is a layer of its
 * own and only its `transform` is written; the planets are plain discs that never turn, because those
 * keep no picture in the video memory, and what stands on them turns apart. The loop sleeps as soon as
 * a frame changes nothing.
 */
@Component({
  selector: 'app-vuelo',
  imports: [
    BalanzaComponent,
    BalizaComponent,
    CosaDelLugarComponent,
    MascotaVivaComponent,
    MercadoComponent,
    MonedaComponent,
    PesaComponent,
    RemacheComponent,
    RetratoDeNaveComponent,
    TesoreriaComponent,
  ],
  templateUrl: './vuelo.component.html',
  styleUrl: './vuelo.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class VueloComponent {
  protected readonly textos = {
    viajar: $localize`Viajar`,
    viajarFiado: $localize`Viajar fiado`,
    saltar: partes($localize`Saltar ${HUECO}:tecla:`),
    conTeclas: $localize`Flechas o clic sostenido`,
    conElDedo: $localize`Mantén el dedo hacia donde quieras ir`,
    enPie: (hechas: number, partesDeLaObra: number) =>
      $localize`${hechas}:hechas: de ${partesDeLaObra}:partes:`,
    debes: (cuantas: number) => $localize`Debes ${cuantas}:cuantas:`,
  };

  readonly obras = input.required<readonly ObraALaVista[]>();
  readonly monedas = input.required<number>();
  readonly pasaje = input.required<number>();
  readonly alcanza = input.required<boolean>();
  readonly porPagar = input.required<number>();
  readonly fiado = input.required<boolean>();
  readonly codigo = input.required<Readonly<Record<Obra['id'], readonly Token[]>>>();
  /** How green the base is, from 0 to 1. */
  readonly verde = input.required<number>();
  /** The threads from the treasury to what reads it. */
  readonly hilos = input<readonly string[]>([]);
  readonly destino = input.required<number>();
  /** The still drawing it takes over from, and how far from the top of the screen that one starts. */
  readonly escena = input.required<EscenaDeLaBase>();
  readonly desdeArriba = input(0);

  /** It is on the screen: the still drawing can go. */
  readonly listo = output<void>();
  /** They left the sky of the base. */
  readonly despego = output<void>();
  /** They are on the other planet, or did not want to fly there. */
  readonly llego = output<void>();

  protected readonly tripulacion = TRIPULACION;
  protected readonly angulos = ANGULOS;
  protected readonly crateres = CRATERES;
  protected readonly escala = computed(() => this.escena().escala);
  protected readonly tamanoDeNave = computed(() => this.escena().naves.escala);
  protected readonly nombreDelDestino = computed(() => etapaDe(this.destino())?.nombre ?? '');
  private readonly entra = cuantoEntra();
  /**
   * The stars of the still drawing, where it has them, and some more all around for a sky that never
   * ends. Read once: when the window changes they are still a sky.
   */
  protected readonly racimos = computed(() =>
    untracked(() => {
      const { vista, escala } = this.escena();
      const ancho = vista.ancho * escala;
      const alto = vista.alto * escala;
      const arriba = this.desdeArriba();
      const quietas = ESTRELLAS.map((e) => ({
        x: (e.x / 100) * ancho,
        y: arriba + (e.y / 100) * alto,
        lado: e.r,
        brillo: e.o,
      }));
      // The new ones come already close to each other: a wide group is a big picture of nothing.
      const deMas = Array.from({ length: Math.round(16 * this.entra) }, (_, i) =>
        Array.from({ length: POR_RACIMO }, (_, k) => {
          const n = i * POR_RACIMO + k;
          return {
            x: (azar(i + 3100) * 1.2 - 0.1) * ancho + (azar(n + 3200) - 0.5) * 210,
            y: arriba + azar(i + 3300) * 1.5 * alto + (azar(n + 3400) - 0.5) * 170,
            lado: +(1.4 + azar(n + 3500) * 2.2).toFixed(1),
            brillo: +(0.3 + azar(n + 3700) * 0.6).toFixed(2),
          };
        }),
      );
      const racimo = (estrellas: Estrella[], nuevo: boolean): Racimo => {
        const xs = estrellas.map((e) => e.x);
        const ys = estrellas.map((e) => e.y);
        const x = (Math.min(...xs) + Math.max(...xs)) / 2;
        const y = (Math.min(...ys) + Math.max(...ys)) / 2;
        const radio = Math.max(...estrellas.map((e) => Math.hypot(e.x - x, e.y - y)));
        return {
          x,
          y,
          radio,
          nuevo,
          estrellas: estrellas.map((e) => ({ ...e, x: e.x - x, y: e.y - y })),
        };
      };
      return [
        ...enRacimos(quietas, POR_RACIMO).map((e) => racimo(e, false)),
        ...deMas.map((e) => racimo(e, true)),
      ];
    }),
  );
  protected readonly luces = Array.from({ length: POZO_DE_LUCES }, (_, i) => i);
  /** Specks close by, that show the speed. */
  protected readonly polvo = Array.from(
    { length: Math.round(8 + 9 * this.entra) },
    (_, i) => +(1.6 + azar(i + 40) * 2.6).toFixed(1),
  );
  protected readonly rayas = Array.from({ length: RAYAS_DEL_BORDE.cuantas }, (_, i) => i);
  protected readonly crateresDeAlla = CRATERES_DEL_DESTINO;
  protected readonly bocanadas = BOCANADAS;
  protected readonly lugar = computed(() => lugarDe(this.destino()));
  /** The planets they may arrive at, by their place in `Mundo.planetas`. */
  protected readonly destinos = computed(() => (sonGemelos(this.destino()) ? [1, 2] : [1]));
  protected readonly balanzas = computed(() => balanzasDe(this.destino()));
  protected readonly pesas = computed(() =>
    this.balanzas().flatMap((b) => b.pesas.map((p) => rotuloDe(p.valor()))),
  );
  /** What stands on the other planet by now. */
  protected readonly hayAlla = computed(() =>
    this.lugar().hay.filter((c) => !c.desde || this.dichas().has(c.desde)),
  );

  /** How many of the pieces are already there. */
  private readonly armado = signal(0);
  protected puesta(pieza: Pieza): boolean {
    return this.armado() > PIEZAS.indexOf(pieza);
  }
  /**
   * Behind the still drawing, what comes later is painted already, almost transparent: the first time
   * a video card paints it, it stops to learn how, and that would be with them flying.
   */
  protected readonly ensayo = signal(true);
  protected readonly obrasPuestas = computed(() => this.obras().filter((o) => this.puesta(o.id)));

  /** The grass that has already grown, by pieces of ground. */
  protected readonly parcelas = computed(() => {
    const verde = this.verde();
    const de = new Map<number, { matas: Mata[]; flores: Flor[] }>();
    const en = (angulo: number): { matas: Mata[]; flores: Flor[] } => {
      const cual = Math.round(angulo / PARCELA);
      let parcela = de.get(cual);
      if (!parcela) de.set(cual, (parcela = { matas: [], flores: [] }));
      return parcela;
    };
    const aca = PASTO.map(({ giro, ...m }) => ({ ...m, angulo: giro }));
    for (const m of [...aca, ...PASTO_DEL_OTRO_LADO])
      if (m.desde < verde) en(m.angulo).matas.push(m);
    const flores = FLORES.map(({ giro, ...f }) => ({ ...f, angulo: giro }));
    for (const f of [...flores, ...FLORES_DEL_OTRO_LADO])
      if (f.desde < verde) en(f.angulo).flores.push(f);
    return [...de].map(([cual, p]) => ({ centro: cual * PARCELA, ...p }));
  });
  protected readonly parcelasPuestas = computed(() => {
    if (!this.puesta('pasto')) return [];
    if (this.puesta('otro-lado')) return this.parcelas();
    return this.parcelas().filter((p) => Math.abs(p.centro) <= A_LA_VISTA);
  });
  protected readonly radio = RADIO;

  protected readonly conDedo = matchMedia('(pointer: coarse)').matches;
  protected readonly pista = signal(false);
  protected readonly despegado = signal(false);
  protected readonly cerrando = signal(false);
  protected readonly cerca = signal<Obra['id'] | null>(null);
  protected readonly llegando = signal(false);
  /** Where on the other planet the ships raised its dust. */
  protected readonly polvareda = signal<{
    readonly angulo: number;
    readonly planeta: number;
  } | null>(null);
  /** Where the trip is. */
  protected readonly momento = computed(() => {
    if (this.cerrando()) return 'cierra';
    if (this.llegando()) return 'llega';
    return this.despegado() ? 'viaje' : 'base';
  });
  protected readonly dichas = signal<ReadonlySet<string>>(new Set());
  private readonly turnos = computed(() => {
    const cine = cinematicaDe(this.destino());
    return cine ? turnosDe(relojDe(cine, true)) : [];
  });
  protected readonly linea = signal<Turno | null>(null);
  /** What the box has. The first line waits in it, unseen: made at the takeoff, it cost frames. */
  protected readonly enLaCaja = computed(
    () => this.linea() ?? (this.dichas().size ? null : (this.turnos()[0] ?? null)),
  );
  protected readonly caraDe = caraDeAngie;
  protected readonly cara = computed(() => {
    const l = this.linea();
    return l?.quien === 'mascota' ? caraDeAngie(l.id) : 'neutral';
  });

  private readonly raiz = viewChild.required<ElementRef<HTMLElement>>('raiz');
  private readonly noche = viewChild.required<ElementRef<HTMLElement>>('noche');
  private readonly cieloDeAlla = viewChild.required<ElementRef<HTMLElement>>('cieloDeAlla');
  private readonly capaDeEstrellas = viewChild.required<ElementRef<HTMLElement>>('capaDeEstrellas');
  private readonly capaDePolvo = viewChild.required<ElementRef<HTMLElement>>('capaDePolvo');
  private readonly capaDelMundo = viewChild.required<ElementRef<HTMLElement>>('capaDelMundo');
  private readonly astros = viewChildren<ElementRef<HTMLElement>>('astro');
  private readonly suelos = viewChildren<ElementRef<HTMLElement>>('suelo');
  private readonly ejes = viewChildren<ElementRef<HTMLElement>>('eje');
  private readonly capaDeBalanzas = viewChild<ElementRef<HTMLElement>>('capaDeBalanzas');
  private readonly balanzasPuestas = viewChildren(BalanzaComponent);
  private readonly islasPuestas = viewChildren<ElementRef<HTMLElement>>('isla');
  private readonly pesasPuestas = viewChildren<ElementRef<HTMLElement>>('pesa');
  private readonly cartel = viewChild.required<ElementRef<HTMLElement>>('cartel');
  private readonly naves = viewChildren<ElementRef<HTMLElement>>('nave');
  private readonly sombras = viewChildren<ElementRef<HTMLElement>>('sombra');
  private readonly angie = viewChild.required<ElementRef<HTMLElement>>('angie');
  private readonly ayuda = viewChild.required<ElementRef<HTMLElement>>('ayuda');
  private readonly charla = viewChild.required<ElementRef<HTMLElement>>('charla');

  private mundo!: Tramo;
  private nave!: Nave;
  private camara!: Camara;
  private guia!: Movil;
  private readonly companeras: (Movil & { nariz: number })[] = [];
  /** Where the captain went by, and how much the other two follow it instead of floating at its side. */
  private estela: Estela = [];
  private porLaEstela = 0;
  /** Where each one of them has to be, behind the captain. */
  private readonly puestos: Punto[] = [];
  private readonly portes: Porte[] = TRIPULACION.map(() => ({ ...PORTE_QUIETO }));
  /** Which planets are seen from so far that the little drawing is enough. */
  private readonly deLejos = [false, true, true];
  private islas: readonly Isla[] = [];
  private sueltas: PesaSuelta[] = [];
  /** Which of the planets they land on. */
  private elegido: number | null = null;
  private anguloDelCartel = 0;
  private readonly prendidas = new Set<number>();
  private avance = 0;
  /** At what angle of the other planet Angie waits for them. */
  private lugarDeAngie: number | null = null;
  /** Where they settle on the other planet. */
  private claro = 0;
  /** And where she waits for them there. */
  private espera: Punto | null = null;
  /** How much of the way is behind, the most they got to: going back does not unsay anything. */
  private recorrido = 0;

  private ancho = 0;
  private alto = 0;
  /** From the middle of the screen to the middle of the still drawing, until the bars leave. */
  private corrida = 0;
  /** What the hint takes, for it to stay whole on a narrow screen and under the bar. */
  private cartelito = { ancho: 0, alto: 0 };
  /** What the box of the talk takes of the screen, from the edge it is at. */
  private tapa = { arriba: 0, abajo: 0 };
  private hace = 0;
  private posadas: { estrellas: Punto[]; polvo: Punto[] } = { estrellas: [], polvo: [] };
  private readonly rayasDePolvo: string[] = [];
  private tanda = 0;
  /** How far out of the screen a group of stars has to be to come in by the other side unseen. */
  private margen = MARGEN_DEL_CIELO;
  private readonly teclas = new Set<string>();
  private dedo: Punto | null = null;
  private apretadoEn = 0;
  /** Where a tap sent the ship, and for how long it keeps trying. */
  private meta: (Punto & { segundos: number }) | null = null;
  private piloto: Mando | null = null;
  private readonly llamas: SVGElement[] = [];

  private siguiente = 0;
  private hablaDesde = 0;
  private diciendo = false;
  private readonly timers = new Set<ReturnType<typeof setTimeout>>();
  private terminado = false;
  private readonly puesto = new Map<Element, string>();
  private cambio = false;

  constructor() {
    const destroyRef = inject(DestroyRef);
    const injector = inject(Injector);
    const armar = (): void => {
      if (this.terminado) return;
      this.armado.update((n) => n + 1);
      if (this.armado() < PIEZAS.length) requestAnimationFrame(armar);
      else afterNextRender(tomarElLugar, { injector });
    };
    afterNextRender(() => requestAnimationFrame(armar));
    const tomarElLugar = (): void => {
      const raiz = this.raiz().nativeElement;
      this.medir();
      this.empezar();
      this.dibujarLasNaves();
      this.pintar();
      const observador = new ResizeObserver(() => {
        this.medir();
        this.puesto.clear();
        motor.despertar();
      });
      observador.observe(raiz);
      const motor = motorDeMuelles();
      const sacar = motor.agregar(this.cuadro);
      const oir = new AbortController();
      const { signal: hasta } = oir;
      raiz.addEventListener('pointerdown', this.apretar, { signal: hasta });
      raiz.addEventListener('pointermove', this.apuntar, { signal: hasta });
      for (const fin of ['pointerup', 'pointercancel', 'lostpointercapture'] as const)
        raiz.addEventListener(fin, this.soltar, { signal: hasta });
      raiz.addEventListener('contextmenu', (e) => e.preventDefault(), { signal: hasta });
      document.addEventListener('keydown', this.alTeclear, { signal: hasta });
      document.addEventListener('keyup', this.alSoltarTecla, { signal: hasta });
      window.addEventListener('blur', this.soltarTodo, { signal: hasta });
      document.addEventListener('visibilitychange', this.alCambiarDePestana, { signal: hasta });
      destroyRef.onDestroy(() => {
        observador.disconnect();
        sacar();
        oir.abort();
      });
      sonido().precargar(
        this.turnos().flatMap((t) => (VOCES_GRABADAS[t.id] ? [VOCES_GRABADAS[t.id].archivo] : [])),
      );
      this.darLaPista();
      // The first frame that has all of this on the screen, and what a video card takes to paint it.
      let faltan = CUADROS_DE_ENSAYO;
      const esperar = (): void => {
        if (faltan-- > 0) return void requestAnimationFrame(esperar);
        this.ensayo.set(false);
        // The loop sleeps until somebody flies, and the scales are still where they were rehearsed.
        this.pintar();
        this.listo.emit();
      };
      esperar();
    };
    destroyRef.onDestroy(() => {
      this.terminado = true;
      for (const t of this.timers) clearTimeout(t);
      if (this.siguiente > 0 || this.diciendo) sonido().callar();
    });
  }

  /**
   * "Viajar": they leave by themselves, for the cinematic to tell the trip. Its clock is not one of
   * `timers`: whatever happens here, who waits for it has to go on.
   */
  irse(): Promise<void> {
    this.pista.set(false);
    this.piloto = { x: 0.82, y: -0.57 };
    motorDeMuelles().despertar();
    return new Promise((listo) => setTimeout(listo, SALE_SOLA_MS));
  }

  private darLaPista(): void {
    this.luego(LA_PISTA_TARDA_MS, () => this.pista.set(this.hace === 0));
  }

  protected nombreDe(quien: Hablante): string {
    return NOMBRES[quien];
  }
  protected retratoDe(quien: Hablante): number | null {
    return quien === 'cap' || quien === 'naveA' || quien === 'naveB' ? NAVE_DEL_VIAJE[quien] : null;
  }

  protected saltar(): void {
    this.cerrar();
  }

  /** ── The beginning: everything where the still drawing left it ── */

  private medir(): void {
    const raiz = this.raiz().nativeElement;
    this.ancho = raiz.clientWidth || 1600;
    this.alto = raiz.clientHeight || 900;
    const ayuda = this.ayuda().nativeElement.firstElementChild!;
    this.cartelito = { ancho: ayuda.clientWidth, alto: ayuda.clientHeight + 10 };
    const { offsetTop, offsetHeight } = this.charla().nativeElement;
    this.tapa =
      offsetTop < this.alto / 2
        ? { arriba: offsetTop + offsetHeight, abajo: 0 }
        : { arriba: 0, abajo: this.alto - offsetTop };
  }

  private get media(): Media {
    return { x: this.ancho / 2 / this.escala(), y: this.alto / 2 / this.escala() };
  }

  /** A point of the still drawing, in the world, where the base never turned. */
  private delDibujo(x: number, y: number): Punto {
    const a = -this.escena().giro * GRADO;
    const cos = Math.cos(a);
    const sin = Math.sin(a);
    const dy = y - RADIO;
    return { x: x * cos - dy * sin, y: RADIO + x * sin + dy * cos };
  }

  private empezar(): void {
    const { vista, naves, angie, giro, escala } = this.escena();
    const vertical = this.ancho / this.alto < 1.15;
    const charla = loQueDuraLaCharla(this.turnos());
    this.mundo = tramoDe(charla, vertical, sonGemelos(this.destino()));
    this.islas = islasDe(this.balanzas(), this.mundo.camino, luzDeLaCresta);
    this.sueltas = pesasDe(this.balanzas(), this.islas, this.mundo.camino);

    const quieto = (x: number, y: number): Movil => ({ ...this.delDibujo(x, y), vx: 0, vy: 0 });
    const cap = this.delDibujo(naves.x, naves.y);
    this.nave = naveEn(cap.x, cap.y, this.mundo);
    this.nave.arriba = -giro * GRADO;
    this.camara = {
      ...quieto(vista.x + vista.ancho / 2, vista.y + vista.alto / 2),
      zoom: 1,
      delanteX: 0,
      delanteY: 0,
    };
    this.guia = quieto(angie.x, angie.y);
    for (const { atras, lado } of TRIPULACION.slice(0, CAPITAN))
      this.companeras.push({
        ...quieto(naves.x - atras * naves.escala, naves.y + lado * naves.escala),
        nariz: this.nave.arriba,
      });
    this.nave.nariz = this.nave.arriba;
    this.estela = estelaDe(this.nave, LA_BASE);
    this.corrida = this.desdeArriba() + (vista.alto * escala) / 2 - this.alto / 2;
    this.anguloDelCartel = anguloSobre(LA_BASE, cap.x, cap.y);
    this.repartirElCielo();
  }

  /** The stars start where the still drawing has them; the dust, anywhere. */
  private repartirElCielo(): void {
    const { escala } = this.escena();
    const enElCieloQuieto = (x: number, y: number): Punto => {
      const dx = x - this.ancho / 2;
      const dy = y - this.alto / 2 - this.corrida;
      const cos = Math.cos(this.nave.arriba);
      const sin = Math.sin(this.nave.arriba);
      return { x: dx * cos - dy * sin, y: dx * sin + dy * cos };
    };
    const estrellas = this.racimos().map((r) => enElCieloQuieto(r.x, r.y));
    this.margen = Math.max(...this.racimos().map((r) => r.radio)) + MARGEN_DEL_CIELO;
    const polvo = this.polvo.map((_, i) =>
      enElCieloQuieto(azar(i + 500) * this.ancho, azar(i + 700) * this.alto),
    );
    const q = this.camara;
    const correr = (p: Punto, k: number): Punto => ({
      x: p.x + q.x * escala * k,
      y: p.y + q.y * escala * k,
    });
    this.posadas = {
      estrellas: estrellas.map((p) => correr(p, LEJANIA_DE_LAS_ESTRELLAS)),
      polvo: polvo.map((p) => correr(p, 1)),
    };
  }

  /** The flame goes on a layer of its own: it stretches with the engine without redrawing the ship. */
  private dibujarLasNaves(): void {
    this.naves().forEach(({ nativeElement: n }, k) => {
      const [llama, casco] = Array.from(n.querySelectorAll('svg'));
      const id = `vuelo${k}`;
      const defs = el(casco, 'defs');
      gradientesDeNaves(defs, id);
      const nave = dibujarNave(el(casco, 'g'), TRIPULACION[k].i, defs, id);
      nave.pose.style.cursor = '';
      llama.appendChild(nave.llama);
      this.llamas.push(llama);
    });
  }

  /** ── The hand ── */

  private readonly apretar = (e: PointerEvent): void => {
    if (!e.isPrimary || e.button !== 0) return;
    if (e.target instanceof Element && e.target.closest('button')) return;
    this.raiz().nativeElement.setPointerCapture(e.pointerId);
    this.apretadoEn = e.timeStamp;
    this.meta = null;
    this.apuntarA(e);
  };
  private readonly apuntar = (e: PointerEvent): void => {
    // Also a press that began before this was on the screen.
    if (e.isPrimary && (this.dedo || (e.buttons & 1) === 1)) this.apuntarA(e);
  };
  private apuntarA(e: PointerEvent): void {
    const { left, top } = this.raiz().nativeElement.getBoundingClientRect();
    this.dedo = { x: e.clientX - left, y: e.clientY - top };
    motorDeMuelles().despertar();
  }
  private readonly soltar = (e: PointerEvent): void => {
    if (!e.isPrimary || !this.dedo) return;
    if (e.type === 'pointerup' && e.timeStamp - this.apretadoEn < TOQUE_MS)
      this.meta = { ...this.enElMundo(this.dedo), segundos: LLEGA_AL_TOQUE.segundos };
    this.dedo = null;
  };
  private readonly alTeclear = (e: KeyboardEvent): void => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.key === 'Escape' && this.despegado()) {
      e.preventDefault();
      this.cerrar();
      return;
    }
    if (!TECLAS[e.code]) return;
    e.preventDefault();
    this.meta = null;
    this.teclas.add(e.code);
    motorDeMuelles().despertar();
  };
  private readonly alSoltarTecla = (e: KeyboardEvent): void => {
    this.teclas.delete(e.code);
  };
  private readonly soltarTodo = (): void => {
    this.teclas.clear();
    this.dedo = null;
    this.meta = null;
  };

  private mando(): Mando {
    if (this.piloto) return this.piloto;
    let x = 0;
    let y = 0;
    for (const t of this.teclas) {
      x += TECLAS[t][0];
      y += TECLAS[t][1];
    }
    x = limitar(x, -1, 1);
    y = limitar(y, -1, 1);
    if (x || y) {
      const largo = Math.hypot(x, y);
      return conElCamino({ x: x / largo, y: y / largo }, this.nave, this.mundo.camino);
    }
    const hacia = this.dedo ?? (this.meta && this.enPantalla(this.meta.x, this.meta.y));
    if (!hacia) return SIN_MANDO;
    const s = this.enPantalla(this.nave.x, this.nave.y);
    const dx = hacia.x - s.x;
    const dy = hacia.y - s.y;
    const d = Math.hypot(dx, dy);
    if (!this.dedo && d < LLEGA_AL_TOQUE.cerca * this.camara.zoom * this.escala()) {
      this.meta = null;
      return SIN_MANDO;
    }
    const toda = Math.min(this.ancho, this.alto) * MANO.toda;
    const fuerza = limitar((d - MANO.muerta) / (toda - MANO.muerta), 0, 1);
    return fuerza ? { x: (dx / d) * fuerza, y: (dy / d) * fuerza } : SIN_MANDO;
  }

  /** ── Each frame ── */

  private readonly cuadro = (segundos: number): boolean => {
    if (this.terminado) return false;
    const mando = this.mando();
    const conMano = mando !== SIN_MANDO;
    if (this.hace === 0 && !conMano) return this.pintar();
    const dt = Math.min(segundos, 0.1);
    this.hace += dt;
    this.pista.set(false);

    const n = this.nave;
    if (this.meta && (this.meta.segundos -= dt) < 0) this.meta = null;
    volar(n, mando, this.mundo, dt);
    const motor = this.llegando() ? 0 : Math.min(1, Math.hypot(mando.x, mando.y));
    acomodar(this.portes[CAPITAN], n.nariz - n.arriba, n.dobla, n.altura, motor, dt);
    this.loQuePasa();
    this.llevarPesas(dt);
    const ver = this.llegando() ? null : this.loQueHayQueVer();
    seguirALaNave(this.camara, n, this.media, this.hace, dt, this.escena().acerca, ver);
    if (this.despegado()) this.corrida *= 1 - parte(dt, 0.35);
    this.seguirAlCapitan(dt);
    this.guiar(dt);
    const angulo = anguloSobre(LA_BASE, n.x, n.y);
    this.anguloDelCartel += vuelta(angulo - this.anguloDelCartel) * parte(dt, 0.3);
    return this.pintar() || conMano || siguenSolas(this.sueltas);
  };

  private get alla(): Planeta {
    return this.mundo.planetas[this.elegido ?? Math.max(1, this.nave.cerca)];
  }

  /** The scale close by, for the middle of what the box of the talk leaves free. */
  private loQueHayQueVer(): (Punto & { readonly cuanto: number }) | null {
    const ver = loQueHayQueVer(this.islas, this.nave);
    if (!ver) return null;
    const { arriba, abajo } = this.tapa;
    const tapado = (abajo - arriba) / 2 / (this.camara.zoom * this.escala());
    const { arriba: a } = this.nave;
    return { ...ver, x: ver.x - Math.sin(a) * tapado, y: ver.y + Math.cos(a) * tapado };
  }

  private llevarPesas(dt: number): void {
    const puesta = acarrear(this.sueltas, this.islas, this.nave, this.avance, dt);
    if (puesta && this.balanzasPuestas()[puesta.isla]?.poner(puesta.valor()))
      tocarEfecto('chasquido');
  }

  /** What changed is told to everybody: the lights of the way pass it on, to both sides. */
  protected seEnteran(isla: number): void {
    tocarEfecto('onda');
    const { luz } = this.islas[isla];
    const pozo = this.capaDelMundo().nativeElement.children;
    const primera = this.primeraLuz();
    for (let i = primera; i < primera + POZO_DE_LUCES; i++) {
      const queda = this.prendidas.has(i) ? 1.35 : 0.7;
      pozo[i % POZO_DE_LUCES].firstElementChild?.animate(
        { scale: [queda, 2.8, queda] },
        { duration: 620, delay: Math.abs(i - luz) * 70, easing: 'ease-out' },
      );
    }
  }

  /** What the place where they are changes: the lights, the buildings, the edge and the arrival. */
  private loQuePasa(): void {
    const n = this.nave;
    const { avance } = enElCamino(this.mundo.camino, n.x, n.y);
    this.avance = avance;
    for (const i of [Math.floor(avance), Math.ceil(avance)]) {
      const luz = this.mundo.camino[i];
      if (this.prendidas.has(i) || Math.hypot(luz.x - n.x, luz.y - n.y) > ALCANCE_DE_LA_LUZ)
        continue;
      this.prendidas.add(i);
      prenderLuz(n);
    }
    if (n.cerca === 0) {
      const ids = this.obras().map((o) => o.id);
      const cerca = obraCercana(anguloSobre(LA_BASE, n.x, n.y), n.altura, ids) as Obra['id'] | null;
      if (cerca !== this.cerca()) this.cerca.set(cerca);
      if (!this.despegado() && !this.piloto && n.altura > this.mundo.borde) this.despegar();
    }
    if (!this.despegado()) return;
    this.recorrido = Math.max(this.recorrido, avance / (this.mundo.camino.length - 1));
    if (n.cerca > 0 && n.altura < ATERRIZA_A && !this.llegando()) this.aterrizar();
    if (this.llegando()) {
      const angulo = anguloSobre(this.alla, n.x, n.y);
      this.piloto = pilotoAlClaro(angulo, this.claro);
      if (!this.polvareda() && n.altura < LEVANTA_POLVO_A) this.posarse(angulo);
    }
    this.hablarSiToca();
  }

  private despegar(): void {
    this.despegado.set(true);
    this.despego.emit();
    precargarEfectos();
    // The box would come out from under the bar that is leaving.
    this.hablaDesde = performance.now() + SE_VAN_LAS_BARRAS_MS;
    this.luego(SE_VAN_LAS_BARRAS_MS + 20, () => this.hablarSiToca());
  }

  /** What stands on the other planet, and half of what each thing takes on its ground. */
  private readonly cosas = computed(() =>
    this.lugar().hay.map(({ cosa, angulo }): Ocupado => [
      angulo * GRADO,
      MEDIA_COSA[cosa] / this.mundo.planetas[1].radio,
    ]),
  );

  /** The ground is theirs: the ship settles by itself, and the talk ends in its own time. */
  private aterrizar(): void {
    const n = this.nave;
    this.elegido = n.cerca;
    const destino = this.alla;
    const suyo = anguloSobre(destino, n.x, n.y);
    // Coming in fast it does not stop right there.
    const corre = n.vx * Math.cos(suyo) + n.vy * Math.sin(suyo);
    this.claro = claroMasCerca(suyo + (corre * SIGUE_DE_LARGO_S) / destino.radio, this.cosas());
    const falta = vuelta(this.claro - suyo);
    const { haciaDonde } = this.portes[CAPITAN];
    const lado = Math.abs(falta) > LAS_QUE_SIGUEN ? Math.sign(falta) : haciaDonde;
    // Chosen once, for when they are all there: looking for it on the way, she went over them.
    this.lugarDeAngie = this.claro + lado * SITIO.naves * GRADO;
    this.espera = this.dondeEspera(destino, [this.claro, this.claro - lado * LAS_QUE_SIGUEN]);
    this.llegando.set(true);
    this.recorrido = 1;
  }

  private posarse(angulo: number): void {
    this.polvareda.set({ angulo: angulo / GRADO, planeta: this.elegido ?? 1 });
    if (!tocarEfecto('aterriza')) sonido().efecto('toque');
    this.terminarSiToca();
  }

  /** Flying, the other two go by where the captain went; floating, they wait behind it, level. */
  private seguirAlCapitan(dt: number): void {
    const n = this.nave;
    dejarEstela(this.estela, n);
    const v = Math.hypot(n.vx, n.vy);
    this.porLaEstela += (suavizar(v, 60, 260) - this.porLaEstela) * parte(dt, 0.2);
    const va = this.porLaEstela;
    const suyo = this.portes[CAPITAN];
    const lado = suyo.haciaDonde;
    const cos = Math.cos(n.arriba);
    const sin = Math.sin(n.arriba);
    const k = this.tamanoDeNave();
    this.companeras.forEach((c, i) => {
      const { atras, lado: aUnLado, escala, rapidez } = TRIPULACION[i];
      const paso = enLaEstela(this.estela, n, atras * k);
      const haciaX = Math.cos(paso.hacia);
      const haciaY = Math.sin(paso.hacia);
      const volandoX = paso.x - haciaY * aUnLado * k;
      const volandoY = paso.y + haciaX * aUnLado * k;
      const flotandoX = n.x + lado * (-atras * cos - aUnLado * sin) * k;
      const flotandoY = n.y + lado * (-atras * sin + aUnLado * cos) * k;
      const meta = this.sobreElSuelo(
        flotandoX + (volandoX - flotandoX) * va,
        flotandoY + (volandoY - flotandoY) * va,
        62 * escala * k + 22,
      );
      this.puestos[i] = meta;
      perseguir(c, meta.x, meta.y, haciaX * v, haciaY * v, rapidez, dt);
      const quiere = va > 0.5 ? paso.hacia : n.arriba + (lado > 0 ? 0 : Math.PI);
      const gira = vuelta(quiere - c.nariz) * parte(dt, 0.1);
      c.nariz += gira;
      const porte = this.portes[i];
      const motor = porte.motor + (suyo.motor - porte.motor) * parte(dt, 0.1 + i * 0.05);
      acomodar(porte, c.nariz - n.arriba, gira / dt, n.altura, motor, dt);
    });
  }

  /** Where Angie waits on the other planet: she only leaves her place if they come to it. */
  private dondeEspera(destino: Planeta, ellos: readonly number[]): Punto {
    this.lugarDeAngie ??= ellos[0] + this.portes[CAPITAN].haciaDonde * SITIO.naves * GRADO;
    const { angulo, encima } = dondeEsperarlos(
      this.lugarDeAngie,
      ellos.map((a): Ocupado => [a, SITIO.naves * GRADO]),
      this.cosas().map(([a, media]): Ocupado => [a, media + SITIO.suyo * GRADO]),
    );
    this.lugarDeAngie = angulo;
    return sobre(destino, angulo, encima ? ESPERA_A.encima : ESPERA_A.suelo);
  }

  /** The same point, or right above it if it was under the ground. */
  private sobreElSuelo(x: number, y: number, altura: number): Punto {
    const p = this.mundo.planetas[this.nave.cerca];
    const r = Math.hypot(x - p.x, y - p.y) || 1;
    if (r >= p.radio + altura) return { x, y };
    const k = (p.radio + altura) / r;
    return { x: p.x + (x - p.x) * k, y: p.y + (y - p.y) * k };
  }

  /**
   * Angie goes ahead: around the base toward the first light, then along the lights, and at the end to
   * the ground. She waits: she is never further than what the screen shows.
   */
  private guiar(dt: number): void {
    const n = this.nave;
    const { camino, borde } = this.mundo;
    const destino = this.alla;
    const v = Math.hypot(n.vx, n.vy);
    const vaPor = this.avance + DELANTE_VA_ANGIE.luces + (v * APURA_A_ANGIE.mira) / ENTRE_LUCES;
    const suyo = anguloSobre(LA_BASE, n.x, n.y);
    const falta = vuelta(anguloSobre(LA_BASE, camino[0].x, camino[0].y) - suyo);
    /** Her half and the one of a ship: closer than this, she is on top of it. */
    const suLugar = (this.ancho < this.alto ? 95 : 75) + 14 + 62 * this.tamanoDeNave();
    // Higher than the crew, which goes around the captain with each turn.
    const altura = Math.max(300, n.altura + suLugar);
    const paso = (DELANTE_VA_ANGIE.tope * 0.8) / (RADIO + altura);
    let meta: Punto;
    if (this.llegando() || (n.cerca > 0 && vaPor > camino.length - 1)) {
      const ellos = [n, ...this.companeras].map((m) => anguloSobre(destino, m.x, m.y));
      meta = this.espera ?? this.dondeEspera(destino, ellos);
    } else if (n.cerca === 0 && n.altura < borde * 0.8 && Math.abs(falta) > paso) {
      meta = sobre(LA_BASE, suyo + Math.sign(falta) * paso, altura);
    } else {
      const i = Math.min(camino.length - 1, vaPor);
      const a = camino[Math.floor(i)];
      const b = camino[Math.ceil(i)];
      const t = i - Math.floor(i);
      meta = { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t };
    }
    const dx = meta.x - n.x;
    const dy = meta.y - n.y;
    const { tope, x, y, cerca } = DELANTE_VA_ANGIE;
    const { media, camara } = this;
    const cos = Math.cos(n.arriba);
    const sin = Math.sin(n.arriba);
    const aLoAncho = (dx * cos + dy * sin) / Math.min(tope, media.x * x);
    const aLoAlto = (dy * cos - dx * sin) / Math.min(tope, media.y * y);
    const lejos = Math.hypot(aLoAncho, aLoAlto) * camara.zoom || 1;
    const k = limitar(lejos, cerca, 1) / lejos;
    // She never goes through the crew: to get to the other side she goes around where the three of
    // them are, and where the two that follow are swinging to.
    const [una, otra] = this.companeras;
    const naves = circuloDe([n, una, otra, ...this.puestos], suLugar);
    const va = rodear(this.guia, { x: n.x + dx * k, y: n.y + dy * k }, naves, (p) => {
      const visto = this.aLaVista(p, suLugar);
      return Math.hypot(visto.x - p.x, visto.y - p.y) < suLugar / 2;
    });
    const firme = alLado(this.guia, va, naves, (p) =>
      this.aLaVista(this.sobreElSuelo(p.x, p.y, 105), suLugar),
    );
    const { quieta, rapida } = APURA_A_ANGIE;
    const rapidez = quieta + (rapida - quieta) * suavizar(v, 300, 900);
    perseguir(this.guia, firme.x, firme.y, n.vx, n.vy, rapidez, dt);
    // They turn faster than she follows: whichever gets to her moves her aside.
    const { guia } = this;
    for (const nave of [n, una, otra]) {
      const lejos = Math.hypot(guia.x - nave.x, guia.y - nave.y) || 1;
      const falta = suLugar + SE_APARTA.antes - lejos;
      if (falta <= 0) continue;
      const k = (falta * parte(dt, SE_APARTA.tarda)) / lejos;
      guia.x += (guia.x - nave.x) * k;
      guia.y += (guia.y - nave.y) * k;
    }
  }

  /** ── On the screen ── */

  private enElMundo({ x, y }: Punto): Punto {
    const { arriba } = this.nave;
    const k = this.camara.zoom * this.escala();
    const dx = (x - this.ancho / 2) / k;
    const dy = (y - this.alto / 2 - this.corrida) / k;
    const cos = Math.cos(arriba);
    const sin = Math.sin(arriba);
    return { x: this.camara.x + dx * cos - dy * sin, y: this.camara.y + dx * sin + dy * cos };
  }
  private enPantalla(x: number, y: number): Punto {
    const { arriba } = this.nave;
    const k = this.camara.zoom * this.escala();
    const dx = x - this.camara.x;
    const dy = y - this.camara.y;
    const cos = Math.cos(arriba);
    const sin = Math.sin(arriba);
    return {
      x: this.ancho / 2 + (dx * cos + dy * sin) * k,
      y: this.alto / 2 + this.corrida + (dy * cos - dx * sin) * k,
    };
  }

  /**
   * The same point, or the closest one that leaves `margen` to the edges: of the screen, of the bars,
   * and of the box of the talk, that would cover her.
   */
  private aLaVista(punto: Punto, margen: number): Punto {
    const p = this.enPantalla(punto.x, punto.y);
    const m = margen * 0.6 * this.camara.zoom * this.escala();
    const barra = this.desdeArriba();
    const { arriba, abajo } = this.despegado() ? this.tapa : { arriba: barra, abajo: barra };
    const x = limitar(p.x, m, this.ancho - m);
    const y = limitar(p.y, arriba + m, this.alto - abajo - m);
    return x === p.x && y === p.y ? punto : this.enElMundo({ x, y });
  }

  private poner(e: ElementRef<HTMLElement> | undefined, transform: string): void {
    if (e) this.ponerEn(e.nativeElement, transform);
  }
  private ponerEn(e: HTMLElement | SVGElement, transform: string): void {
    if (this.puesto.get(e) === transform) return;
    this.puesto.set(e, transform);
    e.style.transform = transform;
    this.cambio = true;
  }

  /** Writes only what changed, and says whether something did: when nothing does, the loop sleeps. */
  private pintar(): boolean {
    this.cambio = false;
    const n = this.nave;
    const c = this.camara;
    const u = this.escala();
    const zoom = c.zoom.toFixed(4);

    this.capa(this.capaDelMundo(), 1);
    const deBalanzas = this.capaDeBalanzas();
    if (deBalanzas) this.capa(deBalanzas, 1);
    this.capa(this.capaDePolvo(), 1);
    this.capaDelCielo();
    const raya = this.rayaDelPolvo();
    this.tanda = (this.tanda + 1) % TANDAS_DE_POLVO;
    for (let i = this.tanda; i < this.polvo.length; i += TANDAS_DE_POLVO)
      this.rayasDePolvo[i] = raya;
    this.repartir(
      this.capaDePolvo().nativeElement,
      this.posadas.polvo,
      1,
      c.zoom,
      RAYAS_DE_POLVO.margen,
      this.rayasDePolvo,
    );
    this.lucesALaVista();
    this.elBorde();
    this.lasBalanzas();
    this.losPlanetas();

    const llamea = performance.now() / 1000;
    this.portes.forEach((porte, i) => {
      const m = i === CAPITAN ? n : this.companeras[i];
      const p = this.enPantalla(m.x, m.y);
      this.poner(
        this.naves()[i],
        `translate(${p.x.toFixed(1)}px, ${p.y.toFixed(1)}px) scale(${zoom}) ${dibujoDe(porte)}`,
      );
      const chispa = porte.motor > 0.04 ? 0.13 * Math.sin(llamea * 47 + i * 2) * porte.motor : 0;
      const largo = 0.82 + porte.motor * 0.6 + n.impulso * 1.1 * porte.motor + chispa;
      this.ponerEn(this.llamas[i], `scaleX(${largo.toFixed(2)})`);
    });

    const a = this.enPantalla(this.guia.x, this.guia.y);
    const vaDeLado = limitar(
      (this.guia.vx * Math.cos(n.arriba) + this.guia.vy * Math.sin(n.arriba)) / 900,
      -1,
      1,
    );
    this.poner(
      this.angie(),
      `translate(${a.x.toFixed(1)}px, ${a.y.toFixed(1)}px) scale(${zoom}) rotate(${(vaDeLado * 13).toFixed(2)}deg)`,
    );
    if (this.hace === 0) {
      const p = this.enPantalla(n.x, n.y);
      const { ancho, alto } = this.cartelito;
      const x = limitar(p.x - ancho * 0.3, 12, this.ancho - ancho - 12);
      const nave = u * this.tamanoDeNave();
      const encima = Math.max(this.desdeArriba() + alto, p.y - 100 * nave);
      // With the phone lying down there is no room over the ships.
      const y = encima < p.y - 45 * nave ? encima : p.y + 75 * nave + alto;
      this.poner(this.ayuda(), `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`);
    }
    this.opacar(this.noche(), suavizar(n.altura, 420, 1700) * NOCHE_CERRADA);
    const { desde, hasta } = CIELO_DE_ALLA;
    this.opacar(this.cieloDeAlla(), n.cerca > 0 ? suavizar(n.altura, desde, hasta) : 0);
    return this.cambio;
  }

  private opacar({ nativeElement: e }: ElementRef<HTMLElement>, cuanto: number): void {
    const opacity = cuanto.toFixed(3);
    if (this.puesto.get(e) === opacity) return;
    this.puesto.set(e, opacity);
    e.style.opacity = opacity;
    this.cambio = true;
  }

  /** A layer that moves with the world: what is in it stays where it was put. */
  private capa(e: ElementRef<HTMLElement>, lejania: number): void {
    const { arriba } = this.nave;
    const c = this.camara;
    const u = this.escala() * lejania;
    const cos = Math.cos(arriba) * c.zoom;
    const sin = Math.sin(arriba) * c.zoom;
    const x = this.ancho / 2 - (cos * c.x + sin * c.y) * u;
    const y = this.alto / 2 + this.corrida - (cos * c.y - sin * c.x) * u;
    this.poner(
      e,
      `matrix(${cos.toFixed(5)}, ${(-sin).toFixed(5)}, ${sin.toFixed(5)}, ${cos.toFixed(5)}, ${x.toFixed(1)}, ${y.toFixed(1)})`,
    );
  }

  private capaDelCielo(): void {
    const { arriba } = this.nave;
    const k = this.escala() * LEJANIA_DE_LAS_ESTRELLAS;
    const cos = Math.cos(arriba);
    const sin = Math.sin(arriba);
    const { x: cx, y: cy } = this.camara;
    const x = this.ancho / 2 - (cos * cx + sin * cy) * k;
    const y = this.alto / 2 + this.corrida - (cos * cy - sin * cx) * k;
    this.poner(
      this.capaDeEstrellas(),
      `matrix(${cos.toFixed(5)}, ${(-sin).toFixed(5)}, ${sin.toFixed(5)}, ${cos.toFixed(5)}, ${x.toFixed(1)}, ${y.toFixed(1)})`,
    );
    this.repartir(
      this.capaDeEstrellas().nativeElement,
      this.posadas.estrellas,
      LEJANIA_DE_LAS_ESTRELLAS,
      1,
      this.margen,
    );
  }

  /** What leaves by one side comes in by the other, always out of sight: a few make a whole sky. */
  private repartir(
    capa: HTMLElement,
    puntos: Punto[],
    lejania: number,
    zoom: number,
    margen: number,
    rayas: readonly string[] = [],
  ): void {
    const { arriba } = this.nave;
    const cos = Math.cos(arriba);
    const sin = Math.sin(arriba);
    const k = this.escala() * lejania;
    const qx = this.camara.x * k;
    const qy = this.camara.y * k;
    const w = this.ancho / zoom + 2 * margen;
    const h = this.alto / zoom + 2 * margen;
    puntos.forEach((p, i) => {
      const dx = p.x - qx;
      const dy = p.y - qy;
      const x = dx * cos + dy * sin;
      const y = dy * cos - dx * sin;
      const nx = x - w * Math.round(x / w);
      const ny = y - h * Math.round(y / h);
      if (nx !== x || ny !== y)
        puntos[i] = { x: qx + nx * cos - ny * sin, y: qy + nx * sin + ny * cos };
      this.ponerEn(
        capa.children[i] as HTMLElement,
        `translate(${puntos[i].x.toFixed(1)}px, ${puntos[i].y.toFixed(1)}px)${rayas[i] ?? ''}`,
      );
    });
  }

  /** How the dust is drawn at this speed: it goes by along where the ship moves. */
  private rayaDelPolvo(): string {
    const { vx, vy } = this.nave;
    const { largo, desde, hasta } = RAYAS_DE_POLVO;
    const estira = 1 + (largo - 1) * suavizar(Math.hypot(vx, vy), desde, hasta);
    if (estira < 1.05) return '';
    return ` rotate(${Math.atan2(vy, vx).toFixed(2)}rad) scaleX(${estira.toFixed(1)})`;
  }

  /** The first of the lights that are drawn now. */
  private primeraLuz(): number {
    const ultima = this.mundo.camino.length - POZO_DE_LUCES;
    return limitar(Math.round(this.avance) - LUCES_ATRAS, 0, ultima);
  }

  private lucesALaVista(): void {
    const u = this.escala();
    const { camino } = this.mundo;
    const desde = this.primeraLuz();
    const pozo = this.capaDelMundo().nativeElement.children;
    for (let i = desde; i < desde + POZO_DE_LUCES; i++) {
      const luz = pozo[i % POZO_DE_LUCES] as HTMLElement;
      this.ponerEn(
        luz,
        `translate(${(camino[i].x * u).toFixed(1)}px, ${(camino[i].y * u).toFixed(1)}px)`,
      );
      luz.classList.toggle('vuelo__luz--prendida', this.prendidas.has(i));
    }
  }

  /** The scales and their weights, upright for whoever looks. */
  private lasBalanzas(): void {
    const u = this.escala();
    const { arriba } = this.nave;
    const en = (x: number, y: number, grados: number): string =>
      `translate(${(x * u).toFixed(1)}px, ${(y * u).toFixed(1)}px) rotate(${grados}deg)`;
    // Behind the still drawing, all of them are painted once where the screen is.
    const ensaya = this.ensayo() ? this.camara : null;
    const derecho = +(vuelta(arriba) / GRADO).toFixed(2);
    const { x: cx, y: cy, zoom } = this.camara;
    const aLaVista = Math.hypot(this.ancho, this.alto) / 2 / (zoom * u) + ASOMA;
    const lejos = (p: Punto): boolean => !ensaya && Math.hypot(p.x - cx, p.y - cy) > aLaVista;
    this.islasPuestas().forEach((e, i) => {
      const isla = this.islas[i];
      e.nativeElement.classList.toggle('vuelo__isla--lejos', lejos(isla));
      if (lejos(isla)) return;
      const { x, y } = ensaya ?? isla;
      this.poner(e, en(x, y, derecho));
    });
    this.pesasPuestas().forEach((e, i) => {
      const p = this.sueltas[i];
      const { classList } = e.nativeElement;
      classList.toggle('vuelo__pesa--lejos', lejos(p));
      if (lejos(p)) return;
      const { x, y } = ensaya ?? p;
      this.poner(e, en(x, y, inclinacion(p, arriba)));
      classList.toggle('vuelo__pesa--espera', p.estado === 'espera');
      classList.toggle('vuelo__pesa--cuelga', p.estado === 'cuelga');
      classList.toggle('vuelo__pesa--guardada', p.estado === 'guardada');
    });
  }

  /** The dashes around where they are, and the sign that follows them along the edge. */
  private elBorde(): void {
    const u = this.escala();
    const { cada, cuantas } = RAYAS_DEL_BORDE;
    const { borde } = this.mundo;
    const pozo = this.capaDelMundo().nativeElement.children;
    const primera = Math.round(this.anguloDelCartel / cada) - (cuantas - 1) / 2;
    for (let k = primera; k < primera + cuantas; k++) {
      const p = sobre(LA_BASE, k * cada, borde);
      this.ponerEn(
        pozo[POZO_DE_LUCES + (((k % cuantas) + cuantas) % cuantas)] as HTMLElement,
        `translate(${(p.x * u).toFixed(1)}px, ${(p.y * u).toFixed(1)}px) rotate(${(k * cada).toFixed(4)}rad)`,
      );
    }
    const p = sobre(LA_BASE, this.anguloDelCartel, borde);
    this.poner(
      this.cartel(),
      `translate(${(p.x * u).toFixed(1)}px, ${(p.y * u).toFixed(1)}px) rotate(${this.anguloDelCartel.toFixed(4)}rad)`,
    );
  }

  private losPlanetas(): void {
    const { arriba } = this.nave;
    const c = this.camara;
    const u = this.escala();
    const cos = Math.cos(arriba);
    const sin = Math.sin(arriba);
    const giro = `rotate(${(-arriba).toFixed(5)}rad)`;
    const quienes = [this.nave, ...this.companeras];
    const enLaPantalla = (dx: number, dy: number): Punto => ({
      x: (dx * cos + dy * sin) * c.zoom,
      y: (dy * cos - dx * sin) * c.zoom,
    });
    const solos = this.mundo.planetas.map((p) => {
      const { x, y } = enLaPantalla(p.x - c.x, p.y - c.y);
      return enElCielo(x, y, p.radio * c.zoom, this.media);
    });
    const [, uno, otro] = this.mundo.planetas;
    if (otro) {
      const lejos = [uno, otro].map((p) => Math.hypot(p.x - c.x, p.y - c.y) - p.radio);
      const aUnLado = enLaPantalla(otro.x - uno.x, otro.y - uno.y);
      solos.splice(
        1,
        2,
        ...dePares(
          [solos[1], solos[2]],
          [lejos[0], lejos[1]],
          aUnLado,
          uno.radio * c.zoom,
          this.media.x,
        ),
      );
    }
    const vistos = solos.map((v, i) => ({
      ...v,
      radio: this.mundo.planetas[i].radio * c.zoom * v.escala,
    }));
    const suelo = vistos[this.nave.cerca];
    this.mundo.planetas.forEach((p, i) => {
      const v = vistos[i];
      const alto = v === suelo ? v.y : sobreElHorizonte(v, v.radio, suelo);
      const x = this.ancho / 2 + v.x * u;
      const y = this.alto / 2 + this.corrida + alto * u;
      const escala = v.escala * c.zoom;
      this.poner(
        this.astros()[i],
        `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) scale(${escala.toFixed(5)})`,
      );
      const astro = this.astros()[i].nativeElement;
      const estaba = this.deLejos[i];
      this.deLejos[i] = escala < (estaba ? DE_LEJOS.sale : DE_LEJOS.entra);
      for (const s of this.suelos()) {
        if (s.nativeElement.parentElement !== astro) continue;
        this.poner(s, giro);
        if (this.deLejos[i] !== estaba)
          s.nativeElement.dataset['lejos'] = this.deLejos[i] ? 'si' : 'no';
      }
      const delante = i === this.nave.cerca && this.nave.altura < DELANTE_DE_TODO ? '2' : '';
      if (astro.style.zIndex !== delante) astro.style.zIndex = delante;
      if (i !== this.nave.cerca) return;
      quienes.forEach((m, k) => {
        const a = anguloSobre(p, m.x, m.y);
        const altura = Math.hypot(m.x - p.x, m.y - p.y) - p.radio;
        const r = (p.radio - 9) * escala * u;
        const s =
          escala * (1 - 0.72 * suavizar(altura, 50, 380)) * (1 - suavizar(altura, 380, 620));
        this.poner(
          this.sombras()[k],
          `translate(${(x + Math.sin(a - arriba) * r).toFixed(1)}px, ${(y - Math.cos(a - arriba) * r).toFixed(1)}px) rotate(${(a - arriba).toFixed(4)}rad) scale(${s.toFixed(3)})`,
        );
      });
    });
    // The names of the buildings are read upright, wherever the ground is.
    this.obras().forEach((o, i) =>
      this.poner(this.ejes()[i], `rotate(${(arriba - o.angulo * GRADO).toFixed(5)}rad)`),
    );
  }

  /** ── The talk ── */

  private luego(ms: number, hacer: () => void): void {
    const t = setTimeout(() => {
      this.timers.delete(t);
      hacer();
    }, ms);
    this.timers.add(t);
  }

  private hablarSiToca(): void {
    if (this.terminado || this.diciendo || document.visibilityState === 'hidden') return;
    const turno = this.turnos()[this.siguiente];
    if (!turno || this.recorrido < turno.desde || performance.now() < this.hablaDesde) return;
    this.decir(turno);
  }

  private decir(t: Turno): void {
    this.diciendo = true;
    this.linea.set(t);
    this.dichas.update((d) => new Set(d).add(t.id));
    if (t.id === 'c2-luces') this.respondeElCielo();
    this.latir(LATEN[t.id] ?? 0);
    sonido().hablar(t.quien, t.txt, t.dura, VOCES_GRABADAS[t.id]?.archivo);
    this.luego(t.dura, () => {
      this.diciendo = false;
      this.siguiente++;
      this.hablaDesde = performance.now() + t.pausa;
      this.luego(t.pausa + 20, () => this.hablarSiToca());
      this.luego(SE_CALLAN_MS, () => {
        if (!this.diciendo && this.linea() === t) this.linea.set(null);
      });
      this.terminarSiToca();
    });
  }

  /** "Many lights are seen at night": the stars grow, a few at a time. */
  private respondeElCielo(): void {
    Array.from(this.capaDeEstrellas().nativeElement.children).forEach((r, i) =>
      this.luego(300 + i * 34, () => r.classList.add('vuelo__racimo--responde')),
    );
  }

  /** The lights they turned on throb with what is said, one after the other, from the closest one back. */
  private latir(veces: number): void {
    const pozo = this.capaDelMundo().nativeElement.children;
    for (let k = 0; k <= LUCES_ATRAS; k++) {
      const i = Math.floor(this.avance) - k;
      if (!this.prendidas.has(i)) continue;
      pozo[i % POZO_DE_LUCES].firstElementChild?.animate(
        { scale: [1.35, 2.3, 1.35] },
        { duration: 520, delay: k * 110, iterations: veces, easing: 'ease-in-out' },
      );
    }
  }

  /** With the tab hidden nobody talks: the line starts over when they come back. */
  private readonly alCambiarDePestana = (): void => {
    this.soltarTodo();
    // The way out goes on: stopped halfway, it would leave them in the dark.
    if (this.cerrando()) return;
    for (const t of this.timers) clearTimeout(t);
    this.timers.clear();
    if (document.visibilityState === 'hidden') {
      if (this.diciendo) sonido().callar();
      return;
    }
    const linea = this.linea();
    if (this.diciendo && linea) this.decir(linea);
    else {
      this.linea.set(null);
      this.luego(Math.max(0, this.hablaDesde - performance.now()) + 20, () => this.hablarSiToca());
    }
    this.terminarSiToca();
    this.darLaPista();
  };

  private terminarSiToca(): void {
    if (this.polvareda() && !this.diciendo && this.siguiente >= this.turnos().length)
      this.luego(DESPUES_DE_LLEGAR_MS, () => this.cerrar());
  }

  private cerrar(): void {
    if (this.cerrando()) return;
    this.cerrando.set(true);
    for (const t of this.timers) clearTimeout(t);
    this.timers.clear();
    sonido().callar();
    this.luego(CIERRA_MS, () => {
      this.terminado = true;
      this.llego.emit();
    });
  }
}

/**
 * How much sky this screen has, against the biggest one: from 0 to 1. To be asked before anything is
 * drawn: on a phone the size of the window makes the browser lay out all that is new.
 */
function cuantoEntra(): number {
  return limitar((innerWidth * innerHeight) / PANTALLA_ENTERA, 0, 1);
}

interface Estrella extends Punto {
  readonly lado: number;
  readonly brillo: number;
}
interface Racimo extends Punto {
  /** From its middle to its furthest star. */
  readonly radio: number;
  /** The still drawing does not have it: it comes in softly. */
  readonly nuevo: boolean;
  readonly estrellas: readonly Estrella[];
}
interface Mata {
  readonly angulo: number;
  readonly d: string;
  readonly clara: boolean;
}
interface Flor {
  readonly angulo: number;
  readonly alto: number;
  readonly color: string;
}
