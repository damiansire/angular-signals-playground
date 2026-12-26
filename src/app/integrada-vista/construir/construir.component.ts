import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  ViewEncapsulation,
  afterNextRender,
  computed,
  inject,
  input,
  linkedSignal,
  output,
  signal,
  viewChild,
} from '@angular/core';
import { RemacheComponent } from '../../components-draw/remache/remache.component';
import { conConstruido, topeParaConstruir } from '../../libs/compras';
import {
  aplanar,
  borrar,
  derribar,
  empujar,
  levantarCasa,
  moverTierra,
  pisarCamino,
  planoDeCasa,
  sembrar,
  sinEmpuje,
  sumarPiso,
  trazoEntre,
  type Empuje,
  type Freno,
  type Lugar,
  type Paso,
} from '../../libs/construir';
import { OBRAS, partesEnPie, pasajeA } from '../../libs/la-base';
import {
  ESTILOS,
  MUESTRAS,
  PASO,
  costoDeLoConstruido,
  distancia,
  enElAnillo,
  tocaLasObras,
  type Casa,
  type Construido,
  type Estilo,
} from '../../libs/lo-construido';
import { crearMotor, limitar, sinMovimiento } from '../../libs/muelle';
import { saldoDe, type Partida } from '../../libs/partida';
import { tokensDeCodigo } from '../../libs/resaltado-de-codigo';
import { sonido } from '../../libs/sonido';
import {
  ALTO_DE_PISO,
  alturaEn,
  cimientosDe,
  dentroDe,
  lagosDe,
  mismosTrechos,
  plantasDe,
  puentesDe,
  type Cimiento,
} from '../../libs/suelo-de-la-base';
import { BalizaComponent } from '../base/baliza.component';
import { ANGULOS, ESTRELLAS, HILOS, RADIO, verdeCon } from '../base/base-escena';
import { MercadoComponent } from '../base/mercado.component';
import { TesoreriaComponent, type EstadoDeParte } from '../base/tesoreria.component';
import type { Visor } from '../cinematicas/camara';
import {
  precargarEfectos,
  tocarEfecto,
  type ComoSuena,
  type EfectoGrabado,
} from '../efectos-grabados';
import { ContadorDeMonedasComponent } from '../taller/contador-de-monedas.component';
import { MonedaComponent } from '../taller/moneda.component';
import { cercaPara, giroHacia, primerLugar, vistaDe } from './camara';
import { dibujarCasa } from './dibujo-casas';
import {
  dibujarAngie,
  dibujarQuePideUnPuente,
  dibujarVarado,
  llegadaDelVarado,
} from './dibujo-gente';
import {
  dibujarElAgua,
  dibujarElCamino,
  dibujarElSuelo,
  dibujarLoQueSeLevanta,
  dibujarPuente,
  tramoALaVista,
  type LoQueSeVe,
} from './dibujo-suelo';
import { HilosComponent } from './hilos.component';
import { pastoDeLaBase } from './pasto-de-la-base';
import { TAU, bola, type Lienzo } from './pincel';
import { DURA_LA_MOTA_S, Vida, type PlanetaLeido } from './vida';
import { lugarEn, parado, punto, type Vista } from './vista';

type Herramienta = 'tierra' | 'casa' | 'camino' | 'plantar' | 'borrar';
/** The chapter that brings each one: with the path come the computeds, and the bridge by itself. */
const HERRAMIENTAS: readonly {
  readonly id: Herramienta;
  readonly nombre: string;
  readonly desde: 1 | 2;
  readonly d: string;
}[] = [
  {
    id: 'tierra',
    nombre: $localize`Tierra`,
    desde: 1,
    d: 'M3 25Q9 25 13 15Q16 7 20 15Q23 25 29 25M16 3v5M13.5 5.5L16 3l2.5 2.5',
  },
  {
    id: 'casa',
    nombre: $localize`Casa`,
    desde: 2,
    d: 'M4 16L16 5l12 11M7.5 13.5V27h17V13.5M13 27v-7h6v7',
  },
  {
    id: 'camino',
    nombre: $localize`Camino`,
    desde: 2,
    d: 'M11 28C5 21 24 18 16 11C13 8 14 5 17 3M21 28C17 21 32 17 22 9',
  },
  {
    id: 'plantar',
    nombre: $localize`Plantar`,
    desde: 1,
    d: 'M16 28V14M16 17C8 17 6 12 6 7C13 7 16 11 16 17ZM16 21C22 21 26 17 26 12C20 12 16 15 16 21Z',
  },
  {
    id: 'borrar',
    nombre: $localize`Borrar`,
    desde: 1,
    d: 'M12 26L4.5 18.5L17 6l10 10L17 26ZM10 12.5L20.5 23M10 27h18',
  },
];
const NOMBRE_DE_ESTILO: Readonly<Record<Estilo, string>> = {
  gema: $localize`Techo de gema`,
  hongo: $localize`Hongo`,
  taller: $localize`Taller`,
};
const PISTAS: Readonly<Record<Herramienta, string>> = {
  tierra: $localize`Arrastra el suelo: hacia arriba crece una montaña, hacia abajo se hace un lago`,
  casa: $localize`Arrastra en diagonal, a lo ancho y a lo alto. Toca una casa para sumarle un piso`,
  camino: $localize`Arrastra por el suelo, también por encima del agua`,
  plantar: $localize`Arrastra para plantar: qué crece depende de dónde cae`,
  borrar: $localize`Pasa por encima de lo que sobra: te devuelve sus monedas`,
};
const FRENOS: Readonly<Record<Freno, { readonly corto: string; readonly pista: string }>> = {
  monedas: {
    corto: $localize`No te alcanza`,
    pista: $localize`No te alcanza. Cada desafío resuelto da una moneda, y lo que borras te la devuelve`,
  },
  obra: {
    corto: $localize`Aquí van las obras`,
    pista: $localize`Ese suelo es para las obras de los desafíos`,
  },
  casa: {
    corto: $localize`Aquí no cabe`,
    pista: $localize`Ya hay una casa ahí: deja un poco de lugar entre las dos`,
  },
};

/** How far down the stilts of a house go, all of them together. */
const aire = ({ pilotes }: Cimiento): number => pilotes.reduce((n, p) => n + p.largo, 0);

type Aviso = 'terreno' | 'agua' | 'puentes' | 'pilotes';
/** What just happened by itself, with the line that made it. */
const AVISOS: Readonly<Record<Aviso, { readonly frase: string; readonly codigo: string }>> = {
  terreno: {
    frase: $localize`Tu mano lo escribe en un signal`,
    codigo: $localize`terreno.set(alturas)`,
  },
  agua: {
    frase: $localize`Bajo el nivel, el agua entra sola`,
    codigo: $localize`agua = computed(() => lagos(terreno()))`,
  },
  puentes: {
    frase: $localize`Este puente no lo puso nadie: es gratis`,
    codigo: $localize`puentes = computed(() => cruces(camino(), agua()))`,
  },
  pilotes: {
    frase: $localize`El suelo se movió y la casa se enteró`,
    codigo: $localize`pilotes = computed(() => apoyos(casas(), terreno()))`,
  },
};
const DURA_EL_AVISO_MS = 6500;
const DURA_LA_PISTA_MS = 4500;
/** A sound waits this long to start again: erasing a path on every move, thirteen of them piled up. */
const ENTRE_SONIDOS_MS = 200;

/** This close to the ground the hand uses the tool; in the sky or deep inside, it turns the planet. */
const ALCANCE = { encima: 75, debajo: -110 } as const;
/** How far over the hand its label goes: a finger covers what is right above it. */
const SOBRE_LA_MANO = { raton: 44, dedo: 92 } as const;
/** How much the notice may go up from its place to be whole. */
const CORRE_EL_CARTEL = 40;
/** The undo remembers this many. */
const PASOS_ATRAS = 60;
/** With nothing on its way, half of the frames are enough for who walks around. */
const CUADRO_TRANQUILO_S = 1 / 31;
/** What a button turns the planet, and an arrow the hand of the keyboard. In samples. */
const GIRA = 60;
const CORRE = 3;
const SUBE = 14;
const PISTA_DEL_TECLADO = $localize`Planeta para construir. Con las flechas mueves la mano y subes o bajas la tierra; con Enter usas la herramienta; con los números la eliges.`;

interface Gesto {
  que: Herramienta | 'piso' | 'aplanar' | 'girar';
  readonly antes: Construido;
  /** The most everything built can cost, from what stood when the hand came down. */
  readonly tope: number;
  readonly desde: Lugar;
  readonly puntero: number;
  readonly dedo: boolean;
  empuje: Empuje;
  ahora: Lugar;
}
interface Ficha {
  readonly texto: string;
  readonly moneda: boolean;
  readonly mal: boolean;
}

/**
 * Building the base by hand (ADR 0048). The hand writes four signals, and the water, the bridges, the
 * stilts and the plants are computeds of this very component: the code it shows is the one that runs.
 *
 * It does not keep the saved game: what each gesture leaves goes out as a new one. The coins are not
 * taken either; the balance is derived from what stands, so taking something down pays it back.
 */
@Component({
  selector: 'app-construir',
  imports: [
    BalizaComponent,
    ContadorDeMonedasComponent,
    HilosComponent,
    MercadoComponent,
    MonedaComponent,
    RemacheComponent,
    TesoreriaComponent,
  ],
  templateUrl: './construir.component.html',
  styleUrls: ['../base/obras.css', './construir.component.css'],
  // The buildings are components of their own, and share these styles.
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '(document:keydown)': 'teclear($event)' },
})
export class ConstruirComponent {
  protected readonly textos = {
    construir: $localize`Construir`,
    herramientas: $localize`Herramientas`,
    estilos: $localize`Estilo de la casa`,
    deshacer: $localize`Deshacer`,
    verTodo: $localize`Ver el planeta entero`,
    verHilos: $localize`Ver los signals`,
    girarIzquierda: $localize`Girar a la izquierda`,
    girarDerecha: $localize`Girar a la derecha`,
    listo: $localize`Listo`,
    monedas: $localize`monedas`,
    pisos: (n: number) => (n === 1 ? $localize`1 piso` : $localize`${n}:cuantos: pisos`),
    faltan: (casa: string, n: number) =>
      n === 1
        ? $localize`${casa}:casa:, te falta 1`
        : $localize`${casa}:casa:, te faltan ${n}:cuantas:`,
    planeta: PISTA_DEL_TECLADO,
  };
  readonly partida = input.required<Partida>();
  /** The position of the last chapter that closed: its building stands, and its tools are here. */
  readonly concepto = input.required<number>();

  readonly cambio = output<Partida>();
  /** Whether it was with the keyboard: only then the focus goes back to where they came from. */
  readonly cerrar = output<boolean>();
  /** It covers what was there before. */
  readonly listo = output<void>();

  /** ── What the hand writes ── */
  private readonly terreno = linkedSignal(() => this.partida().construido.terreno);
  private readonly camino = linkedSignal(() => this.partida().construido.camino);
  private readonly casas = linkedSignal(() => this.partida().construido.casas);
  private readonly semillas = linkedSignal(() => this.partida().construido.semillas);

  /** ── What appears by itself ── */
  private readonly agua = computed(() => lagosDe(this.terreno()), { equal: mismosTrechos });
  private readonly puentes = computed(() => puentesDe(this.camino(), this.agua()), {
    equal: mismosTrechos,
  });
  private readonly pilotes = computed(() => cimientosDe(this.casas(), this.terreno()), {
    equal: iguales,
  });
  private readonly plantas = computed(
    () => plantasDe(this.semillas(), this.terreno(), this.agua(), this.casas(), this.camino()),
    { equal: iguales },
  );
  private readonly construido = computed<Construido>(() => ({
    terreno: this.terreno(),
    camino: this.camino(),
    casas: this.casas(),
    semillas: this.semillas(),
  }));
  protected readonly saldo = computed(() =>
    saldoDe({ ...this.partida(), construido: this.construido() }),
  );
  protected readonly valores = computed(() => ({
    ...this.construido(),
    agua: this.agua(),
    puentes: this.puentes(),
    pilotes: this.pilotes(),
    plantas: this.plantas(),
    saldo: this.saldo(),
  }));
  private readonly leido = computed<PlanetaLeido>(() => ({
    ...this.construido(),
    agua: this.agua(),
    puentes: this.puentes(),
    cimientos: this.pilotes(),
    plantas: this.plantas(),
  }));

  /** ── The buildings of the challenges ── */
  protected readonly obras = computed(() =>
    OBRAS.filter((o) => o.concepto <= this.concepto()).map((o) => ({
      id: o.id,
      angulo: ANGULOS[o.id],
      estados: partesEnPie(o, this.partida().establecidos).map((hecha): EstadoDeParte =>
        hecha ? 'en-pie' : 'falta',
      ),
    })),
  );
  protected readonly hilosDeObras = computed(() =>
    this.obras().flatMap(({ id, estados }) =>
      id !== 'tesoreria' && estados[0] === 'en-pie' ? [HILOS[id]] : [],
    ),
  );
  private readonly verde = computed(() =>
    verdeCon(this.obras().reduce((n, o) => n + o.estados.filter((e) => e === 'en-pie').length, 0)),
  );
  private readonly pasto = computed(() => pastoDeLaBase(this.verde(), this.construido()));
  protected readonly pasaje = computed(() => pasajeA(this.concepto() + 2));
  protected readonly alcanza = computed(() => this.saldo() >= this.pasaje());

  /** ── The tools ── */
  /** The computeds come with chapter 2. */
  protected readonly conComputed = computed(() => this.concepto() > 0);
  protected readonly herramientas = computed(() =>
    HERRAMIENTAS.filter((h) => h.desde === 1 || this.conComputed()),
  );
  protected readonly herramienta = signal<Herramienta>('tierra');
  protected readonly estilos = ESTILOS.map((id) => ({ id, nombre: NOMBRE_DE_ESTILO[id] }));
  protected readonly estilo = signal<Estilo>('gema');
  private readonly freno = signal<Freno | null>(null);
  protected readonly corto = computed(() => this.freno() === 'monedas');
  protected readonly pista = computed(() => {
    const freno = this.freno();
    return freno ? FRENOS[freno].pista : PISTAS[this.herramienta()];
  });
  /** What the hand is spending or giving back, next to it. */
  protected readonly ficha = signal<Ficha | null>(null);
  protected readonly aviso = signal<{
    readonly frase: string;
    readonly codigo: ReturnType<typeof tokensDeCodigo>;
  } | null>(null);
  private avisoDe: Aviso = 'terreno';
  private avisoEn: Lugar = { i: 0, h: 0 };
  /** What was already there when they came is not news. */
  private readonly avisados = new Set<Aviso>();
  protected readonly conHilos = signal(false);
  private readonly pasado = signal<readonly Construido[]>([]);
  protected readonly sePuedeDeshacer = computed(() => this.pasado().length > 0);

  protected readonly estrellas = ESTRELLAS;
  protected readonly angulos = ANGULOS;
  protected readonly radio = RADIO;

  private readonly titulo = viewChild.required<ElementRef<HTMLElement>>('titulo');
  private readonly lienzo = viewChild.required<ElementRef<HTMLCanvasElement>>('lienzo');
  private readonly capaDeObras = viewChild.required<ElementRef<HTMLElement>>('capaDeObras');
  private readonly cartel = viewChild.required<ElementRef<HTMLElement>>('cartel');
  private readonly etiqueta = viewChild.required<ElementRef<HTMLElement>>('etiqueta');
  private readonly pie = viewChild.required<ElementRef<HTMLElement>>('pie');
  private readonly host = (inject(ElementRef) as ElementRef<HTMLElement>).nativeElement;

  /** Not the shared one: every mascot at rest behind this screen was painted on each of its frames. */
  private readonly reloj = crearMotor();
  private vida!: Vida;
  private visor: Visor = { ancho: 1600, alto: 720 };
  private esquina = { x: 0, y: 0 };
  private vista: Vista = { cx: 800, cy: 1200, s: 1, giro: 0 };
  private readonly camara = { cerca: 1, giro: 0, impulso: 0, hasta: null as number | null };
  protected readonly entero = signal(false);
  private quieta = sinMovimiento();
  private readonly conRaton = matchMedia('(hover: hover)').matches;
  private junta = 0;
  private gesto: Gesto | null = null;
  private readonly dedos = new Map<number, { x: number; y: number }>();
  private pellizco: { lejos: number; x: number } | null = null;
  private mano = { x: 0, y: 0 };
  /** The hand of the keyboard, once an arrow is pressed. */
  private cursor: number | null = null;
  private relojDePista: ReturnType<typeof setTimeout> | undefined;
  private relojDeAviso: ReturnType<typeof setTimeout> | undefined;
  /** When each sound last started. */
  private readonly sono = new Map<EfectoGrabado, number>();

  constructor() {
    const destroyRef = inject(DestroyRef);
    afterNextRender(() => {
      const lienzo = this.lienzo().nativeElement;
      this.medir();
      const lugar = primerLugar(this.visor);
      this.vida = new Vida(this.leido(), lugar - 18);
      const reducido = matchMedia('(prefers-reduced-motion: reduce)');
      const mirarSiSeMueve = (): void => {
        this.quieta = reducido.matches || this.host.closest('.fondo-en-pausa') !== null;
        this.pedirCuadro();
      };
      mirarSiSeMueve();
      reducido.addEventListener('change', mirarSiSeMueve);
      // They come from the buildings: the planet turns to where there is room.
      this.camara.giro = giroHacia(this.quieta ? lugar : 40);
      this.camara.hasta = this.quieta ? null : giroHacia(lugar);
      this.vista = vistaDe(this.camara, this.visor);
      for (const cual of Object.keys(AVISOS) as Aviso[])
        if (this.hay(cual)) this.avisados.add(cual);

      const observador = new ResizeObserver(() => {
        this.medir();
        this.pedirCuadro();
      });
      observador.observe(lienzo);
      const sacar = this.reloj.agregar(this.cuadro);
      const oir = new AbortController();
      const { signal: hasta } = oir;
      lienzo.addEventListener('pointerdown', this.apretar, { signal: hasta });
      lienzo.addEventListener('pointermove', this.mover, { signal: hasta });
      lienzo.addEventListener('pointerup', this.soltar, { signal: hasta });
      lienzo.addEventListener('pointercancel', this.soltar, { signal: hasta });
      lienzo.addEventListener('pointerleave', () => this.pedirCuadro(), { signal: hasta });
      lienzo.addEventListener('contextmenu', (e) => e.preventDefault(), { signal: hasta });
      lienzo.addEventListener('wheel', this.rodar, { signal: hasta, passive: false });
      destroyRef.onDestroy(() => {
        clearTimeout(this.relojDePista);
        clearTimeout(this.relojDeAviso);
        reducido.removeEventListener('change', mirarSiSeMueve);
        observador.disconnect();
        sacar();
        oir.abort();
      });
      precargarEfectos();
      this.listo.emit();
      this.titulo().nativeElement.focus({ preventScroll: true });
      this.pedirCuadro();
    });
  }

  private medir(): void {
    const lienzo = this.lienzo().nativeElement;
    const { left, top, width, height } = lienzo.getBoundingClientRect();
    this.esquina = { x: left, y: top };
    this.visor = { ancho: width || 1600, alto: height || 720 };
    const dpr = Math.min(2, devicePixelRatio || 1);
    lienzo.width = Math.round(this.visor.ancho * dpr);
    lienzo.height = Math.round(this.visor.alto * dpr);
    lienzo.getContext('2d')?.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  private pedirCuadro(): void {
    this.reloj.despertar();
  }

  /** ── The toolbar ── */

  protected elegir(id: Herramienta): void {
    this.herramienta.set(id);
    this.callar();
    this.sonar('toque');
    this.pedirCuadro();
  }
  protected elegirEstilo(id: Estilo): void {
    this.estilo.set(id);
    this.sonar('toque');
  }

  private poner({ terreno, camino, casas, semillas }: Construido): void {
    this.terreno.set(terreno);
    this.camino.set(camino);
    this.casas.set(casas);
    this.semillas.set(semillas);
    if (this.aviso() && !this.hay(this.avisoDe)) this.retirarElAviso();
    this.pedirCuadro();
  }

  /** The gesture is over: what it left is kept, and can be undone. */
  private guardar(antes: Construido): void {
    const queda = this.construido();
    if (iguales(antes, queda)) return;
    // Once the hand is done, and if nothing that appeared by itself is being told.
    if (antes.terreno !== queda.terreno && !this.aviso()) this.avisar('terreno', this.dondeEsta());
    this.pasado.update((p) => [...p.slice(1 - PASOS_ATRAS), antes]);
    this.cambio.emit(conConstruido(this.partida(), queda));
  }

  protected deshacer(): void {
    const antes = this.pasado().at(-1);
    if (!antes || this.gesto) return;
    this.pasado.update((p) => p.slice(0, -1));
    this.callar();
    this.poner(antes);
    this.sonar('toque');
    // It was already paid for: whoever owes a trip also gets back what they have just taken down.
    this.cambio.emit({ ...this.partida(), construido: antes });
  }

  protected verTodo(): void {
    this.entero.update((v) => !v);
    this.pedirCuadro();
  }
  protected verHilos(): void {
    this.conHilos.update((v) => !v);
  }
  /** To one side or the other, from wherever it was already going. */
  protected girar(lado: number): void {
    this.girarHasta((this.camara.hasta ?? this.camara.giro) - giroHacia(-lado * GIRA));
  }
  private girarHasta(giro: number): void {
    this.camara.impulso = 0;
    if (this.quieta) this.camara.giro = giro;
    else this.camara.hasta = giro;
    this.pedirCuadro();
  }

  /** ── What it says ── */

  private frenar(freno: Freno): void {
    if (this.freno() !== freno) this.sonar('chasquido', { tono: 0.7 });
    this.freno.set(freno);
    clearTimeout(this.relojDePista);
    this.relojDePista = setTimeout(() => this.freno.set(null), DURA_LA_PISTA_MS);
  }
  /** A new gesture starts clean: what the last one could not do is not news anymore. */
  private callar(): void {
    clearTimeout(this.relojDePista);
    this.freno.set(null);
  }

  /** The first time something appears by itself, it says so where it did. */
  private avisar(cual: Aviso, donde: Lugar): void {
    if (this.avisados.has(cual)) return;
    this.avisados.add(cual);
    const { frase, codigo } = AVISOS[cual];
    this.avisoDe = cual;
    this.avisoEn = donde;
    const loSabe = cual === 'terreno' || this.conComputed();
    this.aviso.set({ frase, codigo: loSabe ? tokensDeCodigo(codigo) : [] });
    clearTimeout(this.relojDeAviso);
    this.relojDeAviso = setTimeout(() => this.aviso.set(null), DURA_EL_AVISO_MS);
  }

  private hay(cual: Aviso): boolean {
    if (cual === 'terreno') return this.terreno().length > 0;
    if (cual === 'agua') return this.agua().length > 0;
    if (cual === 'puentes') return this.puentes().length > 0;
    return this.pilotes().some((p) => p.pilotes.length);
  }
  /** It was undone before they could read it: the next one says it again. */
  private retirarElAviso(): void {
    clearTimeout(this.relojDeAviso);
    this.avisados.delete(this.avisoDe);
    this.aviso.set(null);
  }

  /** Under the hand, whichever it is. */
  private dondeEsta(): Lugar {
    const i = this.cursor ?? lugarEn(this.vista, this.mano.x, this.mano.y).i;
    return { i, h: -120 };
  }

  /** What came out of the last move of the hand: it sounds, and the first time it is told. */
  private loQueAparecio(antes: PlanetaLeido): void {
    const ahora = this.leido();
    if (ahora.agua.length > antes.agua.length) {
      this.sonar('charco', { volumen: 0.6 });
      const nuevo = ahora.agua.find((l) => !dentroDe(antes.agua, (l.a + l.b) / 2)) ?? ahora.agua[0];
      this.avisar('agua', { i: (nuevo.a + nuevo.b) / 2, h: -120 });
    }
    if (ahora.puentes.length > antes.puentes.length) {
      this.sonar('chasquido');
      const nuevo =
        ahora.puentes.find((q) => !dentroDe(antes.puentes, (q.a + q.b) / 2)) ?? ahora.puentes[0];
      this.avisar('puentes', { i: (nuevo.a + nuevo.b) / 2, h: -120 });
    }
    // Built on a slope, a house has them from the start: the news is when the ground moves under it.
    const sostenida =
      antes.casas === ahora.casas &&
      ahora.cimientos.find((p, k) => aire(p) > aire(antes.cimientos[k]));
    if (sostenida) this.avisar('pilotes', { i: sostenida.c, h: -120 });
  }

  private sonar(cual: EfectoGrabado, como?: ComoSuena): void {
    const ahora = performance.now();
    if (ahora - (this.sono.get(cual) ?? -Infinity) < ENTRE_SONIDOS_MS) return;
    this.sono.set(cual, ahora);
    if (!tocarEfecto(cual, como)) sonido().efecto('toque');
  }

  /** ── The hand ── */

  private casaEn({ i, h }: Lugar, conSusPilotes = false): Casa | null {
    return (
      this.casas().find((c) => {
        const pie = this.pilotes().find((p) => p.c === c.c)?.alto ?? 0;
        const desde = conSusPilotes ? Math.min(pie, alturaEn(this.terreno(), i)) : pie;
        return (
          Math.abs(distancia(i, c.c)) * PASO < c.ancho / 2 + 4 &&
          h > desde - 10 &&
          h < pie + c.pisos * ALTO_DE_PISO + 60
        );
      }) ?? null
    );
  }

  /** What a hand that comes down there does. */
  private queHace(lugar: Lugar): Gesto['que'] {
    const herramienta = this.herramienta();
    // Between its stilts there is no room for another one: it was the same house they wanted.
    if (herramienta === 'casa' && this.casaEn(lugar, true)) return 'piso';
    if (herramienta === 'borrar' && this.casaEn(lugar)) return 'borrar';
    const sobre = lugar.h - alturaEn(this.vida.alturas, lugar.i);
    if (sobre > ALCANCE.encima || sobre < ALCANCE.debajo) return 'girar';
    if (herramienta !== 'borrar') return herramienta;
    // On the bare ground there is nothing else to take away: it goes back to how it was found.
    const algo = borrar(this.construido(), [Math.round(lugar.i)]) !== this.construido();
    return algo || !alturaEn(this.terreno(), lugar.i) ? 'borrar' : 'aplanar';
  }

  private aca(e: PointerEvent): { x: number; y: number } {
    return { x: e.clientX - this.esquina.x, y: e.clientY - this.esquina.y };
  }

  private readonly apretar = (e: PointerEvent): void => {
    const { x, y } = this.aca(e);
    this.lienzo().nativeElement.setPointerCapture(e.pointerId);
    this.dedos.set(e.pointerId, { x, y });
    this.cursor = null;
    if (this.dedos.size === 2) {
      // Two fingers hold the planet: what the first one was doing was not on purpose.
      this.cancelar();
      this.pellizco = this.medirPellizco();
      return;
    }
    if (this.dedos.size > 1 || this.gesto) return;
    this.callar();
    this.mano = { x, y };
    this.camara.impulso = 0;
    this.camara.hasta = null;
    const desde = lugarEn(this.vista, x, y);
    const antes = this.construido();
    this.gesto = {
      que: e.button === 0 ? this.queHace(desde) : 'girar',
      antes,
      tope: topeParaConstruir({ ...this.partida(), construido: antes }),
      desde,
      ahora: desde,
      puntero: e.pointerId,
      dedo: e.pointerType === 'touch',
      empuje: sinEmpuje(),
    };
    this.usar(this.gesto, desde);
    if (this.gesto.que === 'tierra' || this.gesto.que === 'aplanar')
      this.sonar('amasa', { volumen: 0.5 });
    this.pedirCuadro();
  };

  private readonly mover = (e: PointerEvent): void => {
    const { x, y } = this.aca(e);
    const { gesto } = this;
    if (this.dedos.has(e.pointerId)) this.dedos.set(e.pointerId, { x, y });
    if (this.pellizco) {
      this.pellizcar(this.pellizco);
      return;
    }
    if (gesto && e.pointerId !== gesto.puntero) return;
    const de = this.mano;
    this.mano = { x, y };
    this.pedirCuadro();
    if (!gesto) return;
    if (gesto.que === 'girar') {
      const giro =
        (distancia(lugarEn(this.vista, x, y).i, lugarEn(this.vista, de.x, de.y).i) / MUESTRAS) *
        TAU;
      this.camara.giro += giro;
      this.camara.impulso = giro * 60;
      this.vista = { ...this.vista, giro: this.camara.giro };
      return;
    }
    this.usar(gesto, lugarEn(this.vista, x, y));
  };

  private readonly soltar = (e: PointerEvent): void => {
    this.dedos.delete(e.pointerId);
    if (this.pellizco) {
      if (this.dedos.size === 0) this.pellizco = null;
      else this.pellizco = this.medirPellizco();
      return;
    }
    const { gesto } = this;
    if (gesto?.puntero !== e.pointerId) return;
    if (e.type === 'pointercancel') {
      this.cancelar();
      return;
    }
    this.gesto = null;
    this.ficha.set(null);
    this.pedirCuadro();
    if (gesto.que === 'casa') {
      this.dar(levantarCasa(gesto.antes, this.planoDe(gesto), gesto.tope), 'pop');
    } else if (gesto.que === 'piso') {
      const casa = this.casaEn(gesto.ahora, true);
      if (casa) this.dar(sumarPiso(gesto.antes, casa, gesto.tope), 'pop');
    }
    if (gesto.que !== 'girar') this.guardar(gesto.antes);
  };

  /** Everything back to how it was when the hand came down. */
  private cancelar(): void {
    const { gesto } = this;
    this.gesto = null;
    this.ficha.set(null);
    if (gesto) this.poner(gesto.antes);
  }

  private dar({ queda, freno }: Paso, suena: EfectoGrabado): void {
    const antes = this.leido();
    if (freno) this.frenar(freno);
    if (mismo(queda, antes)) return;
    this.poner(queda);
    this.sonar(suena);
    this.loQueAparecio(antes);
  }

  private planoDe({ desde, ahora }: Gesto): Casa {
    return planoDeCasa(desde, ahora, this.terreno(), this.estilo());
  }

  /** What the tool does with the hand at a new place. */
  private usar(gesto: Gesto, ahora: Lugar): void {
    const trazo = trazoEntre(gesto.ahora.i, ahora.i);
    const { antes, tope, desde } = gesto;
    const leido = this.leido();
    const actual = this.construido();
    gesto.ahora = ahora;
    let paso: Paso;
    switch (gesto.que) {
      case 'tierra': {
        gesto.empuje = empujar(gesto.empuje, trazo);
        const meta = alturaEn(antes.terreno, desde.i) + ahora.h - desde.h;
        paso = moverTierra(antes, gesto.empuje, meta, tope);
        break;
      }
      case 'aplanar':
        gesto.empuje = empujar(gesto.empuje, trazo);
        paso = { queda: aplanar(antes, gesto.empuje), freno: null };
        break;
      case 'camino':
        paso = pisarCamino(actual, trazo, tope);
        break;
      case 'plantar':
        paso = sembrar(actual, trazo, tope);
        if (paso.queda !== actual)
          this.sonar('pop', { volumen: 0.45, tono: 1.1 + (paso.queda.semillas.length % 4) * 0.12 });
        break;
      case 'borrar':
        paso = this.sacar(actual, ahora, trazo);
        // It came from the flat and found a hill before anything else: that is what is too much.
        if (paso.queda === antes && alturaEn(antes.terreno, ahora.i)) {
          gesto.que = 'aplanar';
          gesto.empuje = empujar(gesto.empuje, trazo);
          paso = { queda: aplanar(antes, gesto.empuje), freno: null };
        }
        break;
      case 'casa':
        this.ponerPrecioALaCasa(gesto);
        return;
      default:
        return;
    }
    if (paso.queda !== actual) this.poner(paso.queda);
    if (paso.freno) this.frenar(paso.freno);
    this.loQueAparecio(leido);
    const diferencia = costoDeLoConstruido(antes) - costoDeLoConstruido(this.construido());
    if (paso.freno) this.ficha.set({ texto: FRENOS[paso.freno].corto, moneda: false, mal: true });
    else if (diferencia)
      this.ficha.set({
        texto: diferencia > 0 ? `+${diferencia}` : `−${-diferencia}`,
        moneda: true,
        mal: false,
      });
    else this.ficha.set(null);
  }

  private sacar(actual: Construido, ahora: Lugar, trazo: readonly number[]): Paso {
    const casa = this.casaEn(ahora);
    let queda = actual;
    if (casa) {
      queda = derribar(actual, casa);
      const alto = this.pilotes().find((p) => p.c === casa.c)?.alto ?? 0;
      if (!this.quieta) this.vida.levantarPolvo(casa.c, alto + 20, 26, '#e6d6c2');
    } else if (Math.abs(ahora.h - alturaEn(this.vida.alturas, ahora.i)) < 110) {
      queda = borrar(actual, trazo);
    }
    if (queda !== actual) this.sonar('pff', { volumen: casa ? 1 : 0.5 });
    return { queda, freno: null };
  }

  /** The price is seen before letting go, and if it is not enough, how much is missing. */
  private ponerPrecioALaCasa(gesto: Gesto): void {
    const casa = this.planoDe(gesto);
    const { freno } = levantarCasa(gesto.antes, casa, Infinity);
    const costo = costoDeLoConstruido({ ...gesto.antes, casas: [...gesto.antes.casas, casa] });
    const pisos = this.textos.pisos(casa.pisos);
    const faltan = costo - gesto.tope;
    if (freno) this.ficha.set({ texto: FRENOS[freno].corto, moneda: false, mal: true });
    else if (faltan > 0)
      this.ficha.set({ texto: this.textos.faltan(pisos, faltan), moneda: true, mal: true });
    else
      this.ficha.set({
        texto: `${pisos}: ${costo - costoDeLoConstruido(gesto.antes)}`,
        moneda: true,
        mal: false,
      });
  }

  /** ── Two fingers ── */

  private medirPellizco(): { lejos: number; x: number } | null {
    const [a, b] = [...this.dedos.values()];
    return a && b ? { lejos: Math.hypot(a.x - b.x, a.y - b.y), x: (a.x + b.x) / 2 } : null;
  }
  private pellizcar(antes: { lejos: number; x: number }): void {
    const ahora = this.medirPellizco();
    if (!ahora) return;
    this.pellizco = ahora;
    const cerca = cercaPara((this.vista.s * ahora.lejos) / antes.lejos, this.visor);
    this.camara.cerca = cerca;
    this.entero.set(cerca < 0.5);
    this.camara.giro += (ahora.x - antes.x) / (RADIO * this.vista.s);
    this.camara.hasta = null;
    this.vista = vistaDe(this.camara, this.visor);
    this.pedirCuadro();
  }
  private readonly rodar = (e: WheelEvent): void => {
    e.preventDefault();
    if (Math.abs(e.deltaY) < 1) return;
    this.entero.set(e.deltaY > 0);
    this.pedirCuadro();
  };

  /** ── The keyboard ── */

  protected teclear(e: KeyboardEvent): void {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') {
      e.preventDefault();
      this.deshacer();
      return;
    }
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.key === 'Escape') {
      e.preventDefault();
      if (this.gesto) this.cancelar();
      else this.cerrar.emit(true);
      return;
    }
    const cual = this.herramientas()[Number(e.key) - 1];
    if (cual) {
      this.elegir(cual.id);
      return;
    }
    if (e.key === '+' || e.key === '-') {
      this.entero.set(e.key === '-');
      this.pedirCuadro();
      return;
    }
    const enUnBoton = e.target instanceof Element && e.target.closest('button') !== null;
    if (e.key === 'Enter' || e.key === ' ') {
      if (enUnBoton || this.cursor === null) return;
      e.preventDefault();
      this.usarConTeclado(0, e.repeat);
      return;
    }
    const flecha = FLECHAS[e.key];
    if (!flecha || this.gesto) return;
    e.preventDefault();
    const [corre, sube] = flecha;
    if (this.cursor === null) {
      this.cursor = enElAnillo(Math.round(-(this.camara.giro / TAU) * MUESTRAS));
      this.pedirCuadro();
      if (!sube) return;
    }
    if (sube) {
      if (this.herramienta() === 'tierra') this.usarConTeclado(sube * SUBE, e.repeat);
      return;
    }
    const antes = this.cursor;
    this.cursor = enElAnillo(antes + corre * (e.shiftKey ? 4 : 1) * CORRE);
    // The planet follows her by the short way.
    const falta = distancia(this.cursor, -(this.camara.giro / TAU) * MUESTRAS);
    this.girarHasta(this.camara.giro + giroHacia(falta));
  }

  private usarConTeclado(sube: number, sigue: boolean): void {
    if (this.cursor === null) return;
    const antes = this.construido();
    const tope = topeParaConstruir({ ...this.partida(), construido: antes });
    const i = this.cursor;
    const suelo: Lugar = { i, h: alturaEn(antes.terreno, i) };
    const casa = this.casas().find((c) => Math.abs(distancia(i, c.c)) * PASO < c.ancho / 2);
    this.callar();
    switch (this.herramienta()) {
      case 'tierra':
        if (sube)
          this.dar(moverTierra(antes, empujar(sinEmpuje(), [i]), suelo.h + sube, tope), 'amasa');
        break;
      case 'casa':
        this.dar(
          casa
            ? sumarPiso(antes, casa, tope)
            : levantarCasa(antes, planoDeCasa(suelo, suelo, antes.terreno, this.estilo()), tope),
          'pop',
        );
        break;
      case 'camino':
        this.dar(pisarCamino(antes, [i], tope), 'toque');
        break;
      case 'plantar':
        this.dar(sembrar(antes, [i], tope), 'pop');
        break;
      case 'borrar': {
        const queda = casa ? derribar(antes, casa) : borrar(antes, [i]);
        this.dar(
          {
            queda: queda === antes ? aplanar(antes, empujar(sinEmpuje(), [i])) : queda,
            freno: null,
          },
          'pff',
        );
        break;
      }
    }
    if (!sigue) this.guardar(antes);
    else this.cambio.emit(conConstruido(this.partida(), this.construido()));
  }

  /** ── Each frame ── */

  private readonly cuadro = (segundos: number): boolean => {
    this.junta += Math.min(segundos, 0.1);
    const { camara } = this;
    const metaDeCerca = this.entero() ? 0 : 1;
    const acerca = !this.pellizco && Math.abs(metaDeCerca - camara.cerca) > 0.001;
    const gira = camara.hasta !== null || Math.abs(camara.impulso) > 0.001;
    const deprisa = this.gesto !== null || acerca || gira || this.vida.seMueve;
    if (!this.quieta && !deprisa && this.junta < CUADRO_TRANQUILO_S) return true;
    const dt = Math.min(this.junta, 0.05);
    this.junta = 0;

    if (this.quieta) {
      if (!this.pellizco) camara.cerca = metaDeCerca;
      camara.impulso = 0;
      this.vida.asentar(this.leido());
    } else {
      if (acerca) camara.cerca += (metaDeCerca - camara.cerca) * Math.min(1, dt * 7);
      else if (!this.pellizco) camara.cerca = metaDeCerca;
      if (camara.hasta !== null) {
        const falta = camara.hasta - camara.giro;
        if (Math.abs(falta) < 0.0005) {
          camara.giro = camara.hasta;
          camara.hasta = null;
        } else camara.giro += falta * Math.min(1, dt * 6);
      } else if (!this.gesto) {
        camara.giro += camara.impulso * dt;
        camara.impulso *= Math.exp(-dt * 4);
      }
      this.vida.vivir(this.leido(), dt, this.conComputed());
    }
    this.vista = vistaDe(camara, this.visor);
    this.pintar();
    return !this.quieta;
  };

  private pintar(): void {
    const ctx = this.lienzo().nativeElement.getContext('2d');
    if (!ctx) return;
    const { vista: v, vida, visor } = this;
    const leido = this.leido();
    const t = this.quieta ? 0 : performance.now() / 1000;
    const tramo = tramoALaVista(v, visor.ancho, visor.alto);
    const p: LoQueSeVe = {
      alturas: vida.alturas,
      camino: leido.camino,
      agua: leido.agua,
      puentes: vida.puentesALaVista(leido),
      casas: vida.casasALaVista(leido),
      plantas: vida.plantasALaVista(leido),
      pasto: this.pasto(),
      verde: this.verde(),
    };
    ctx.clearRect(0, 0, visor.ancho, visor.alto);
    dibujarLoQueSeLevanta(ctx, v, p, t, tramo);
    dibujarElAgua(ctx, v, p, t, tramo);
    dibujarElSuelo(ctx, v, p, tramo);
    dibujarElCamino(ctx, v, p, tramo);
    for (const { casa, llega, i, h, mira } of vida.varadosALaVista(leido)) {
      const { lejos, fuego } = llegadaDelVarado(llega);
      parado(ctx, v, i - lejos * 90, h + 620 * lejos, (c) => {
        c.rotate(lejos * 0.7);
        dibujarVarado(c, casa.c, t, { mira, fuego });
      });
    }
    const { angie } = vida;
    parado(ctx, v, angie.i, angie.h, (c) =>
      dibujarAngie(c, { yaw: angie.yaw, paso: angie.quieta > 0 ? 0 : angie.paso }, () =>
        this.pedirCuadro(),
      ),
    );
    for (const q of p.puentes) dibujarPuente(ctx, v, q, vida.alturas);
    for (const m of vida.motas)
      parado(ctx, v, m.i, m.h, (c) => {
        c.globalAlpha = 0.8 * (1 - m.edad / DURA_LA_MOTA_S);
        bola(c, 0, 0, m.r * (0.6 + m.edad), m.tono);
      });
    const pide = vida.pensamiento;
    if (pide > 0)
      parado(ctx, v, angie.i, angie.h, (c) => dibujarQuePideUnPuente(c, angie.haciaDonde, pide));
    this.dibujarLaMano(ctx, v);
    this.acomodarLoDeEncima(v);
  }

  /** Where the tool would act, and the plan of the house that is being drawn. */
  private dibujarLaMano(ctx: Lienzo, v: Vista): void {
    const { gesto, vida } = this;
    if (gesto?.que === 'girar' || gesto?.que === 'piso') return;
    if (gesto?.que === 'casa') {
      const casa = this.planoDe(gesto);
      const [pie] = cimientosDe([casa], this.terreno());
      const { freno } = levantarCasa(gesto.antes, casa, gesto.tope);
      parado(ctx, v, casa.c, pie.alto, (c) => {
        const alto = casa.pisos * ALTO_DE_PISO;
        c.save();
        c.globalAlpha = freno ? 0.18 : 0.45;
        dibujarCasa(c, casa);
        c.restore();
        c.setLineDash([8, 7]);
        c.lineWidth = 3;
        c.strokeStyle = freno ? '#ff8f7a' : '#fff6e6';
        c.strokeRect(-casa.ancho / 2 - 4, -alto - 4, casa.ancho + 8, alto + 8);
      });
      return;
    }
    const cual = this.herramienta();
    let i = this.cursor;
    if (i === null) {
      if (!gesto && !(this.conRaton && this.lienzo().nativeElement.matches(':hover'))) return;
      const lugar = lugarEn(v, this.mano.x, this.mano.y);
      const sobre = lugar.h - alturaEn(vida.alturas, lugar.i);
      if (!gesto && (sobre > ALCANCE.encima || sobre < ALCANCE.debajo)) return;
      i = lugar.i;
    }
    const media = MEDIA_MANO[cual];
    ctx.beginPath();
    for (let k = -media; k <= media; k += 0.5)
      ctx.lineTo(...punto(v, i + k, alturaEn(vida.alturas, i + k) + 5));
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.lineWidth = 7 * v.s;
    const mal = cual === 'borrar' || tocaLasObras(Math.round(i));
    ctx.strokeStyle = mal ? 'rgba(255, 143, 122, 0.95)' : 'rgba(255, 246, 230, 0.95)';
    ctx.stroke();
  }

  /** What is not on the canvas goes where the canvas says. */
  private acomodarLoDeEncima(v: Vista): void {
    const { ancho, alto } = this.visor;
    const obras = this.capaDeObras().nativeElement;
    obras.style.transform = `translate(${v.cx.toFixed(1)}px, ${v.cy.toFixed(1)}px) rotate(${v.giro.toFixed(5)}rad) scale(${v.s.toFixed(4)})`;
    const piso = this.pie().nativeElement.offsetTop;
    if (this.ficha()) {
      const e = this.etiqueta().nativeElement;
      const x = limitar(this.mano.x, e.offsetWidth / 2 + 8, ancho - e.offsetWidth / 2 - 8);
      const sobre = this.gesto?.dedo ? SOBRE_LA_MANO.dedo : SOBRE_LA_MANO.raton;
      const y = limitar(this.mano.y - sobre, e.offsetHeight / 2 + 8, alto - e.offsetHeight);
      e.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) translate(-50%, -50%)`;
    }
    if (this.aviso()) {
      const e = this.cartel().nativeElement;
      const [x, y] = punto(v, this.avisoEn.i, this.avisoEn.h);
      const izquierda = limitar(x - e.offsetWidth / 2, 12, ancho - e.offsetWidth - 12);
      // Under what it talks about; with no ground left there, in the sky, and not over it.
      const abajo = piso - e.offsetHeight - 12;
      const arriba = y - abajo > CORRE_EL_CARTEL ? 12 : limitar(y, 12, abajo);
      e.style.transform = `translate(${izquierda.toFixed(1)}px, ${arriba.toFixed(1)}px)`;
    }
  }
}

const FLECHAS: Readonly<Record<string, readonly [corre: number, sube: number]>> = {
  ArrowLeft: [-1, 0],
  ArrowRight: [1, 0],
  ArrowUp: [0, 1],
  ArrowDown: [0, -1],
};
/** Half of the mark each tool leaves on the ground, in samples. */
const MEDIA_MANO: Readonly<Record<Herramienta, number>> = {
  tierra: 13,
  casa: 8,
  camino: 3,
  plantar: 2,
  borrar: 4,
};

/** What did not change does not tell anybody. */
function iguales(a: unknown, b: unknown): boolean {
  return JSON.stringify(a) === JSON.stringify(b);
}
function mismo(a: Construido, b: Construido): boolean {
  return (
    a.terreno === b.terreno &&
    a.camino === b.camino &&
    a.casas === b.casas &&
    a.semillas === b.semillas
  );
}
