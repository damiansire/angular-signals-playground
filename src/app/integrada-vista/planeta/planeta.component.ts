import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  afterNextRender,
  computed,
  effect,
  untracked,
  inject,
  linkedSignal,
  signal,
  viewChild,
  viewChildren,
} from '@angular/core';
import { DOCUMENT } from '@angular/common';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { TIEMPO_MS } from '../../components-draw/mascota-viva/escuchar';
import { MascotaVivaComponent } from '../../components-draw/mascota-viva/mascota-viva.component';
import { angieEnLuz, type AngieEnLuz } from '../angie-en-luz';
import { cuerpoQueSeDisuelve, tramo } from '../haces-de-luz';
import { sinMovimiento } from '../../libs/muelle';
import { sonido } from '../../libs/sonido';
import { iconoDeEfectos } from '../interruptor-de-efectos';
import { precargarEfectos, tocarEfecto, type EfectoGrabado } from '../efectos-grabados';
import type { Emisora } from '../musica-de-fondo';
import { MUSICA_EMISORAS } from '../musica-emisoras';
import { tocarEnLinea, tocarGrabada } from '../musica-grabada';
import type { Musica } from '../musica-del-presentimiento';
import { BanquitoComponent } from './banquito.component';
import { BufandaComponent } from './bufanda.component';
import { CafeteraComponent } from './cafetera.component';
import { CosechaComponent } from './cosecha.component';
import { EstrellaDeAngieComponent } from './estrella-de-angie.component';
import { GorroComponent } from './gorro.component';
import { LLEGA_DE_LA_ELECCION } from './llegada';
import { MundoComponent } from './mundo.component';
import { NAVIDAD } from './navidad';
import { NubeComponent } from './nube.component';
import { PatinComponent } from './patin.component';
import { ANTOJOS, PedidosDeAngieComponent } from './pedidos-de-angie.component';
import { ESTRELLAS } from './planeta-dibujo';
import {
  BANQUITO,
  DESDE_LA_ELECCION,
  DURA,
  EN_COLA,
  HUERTO_INICIAL,
  SALE_A_LOS,
  VOLCANES,
  amanecer,
  cieloA,
  crearRutina,
  trabajar,
  type Accion,
  type Antojo,
  type Cantero,
  type Cultivo,
  type Momento,
  type Paso,
  type Rutina,
} from './rutina';
import { SolComponent } from './sol.component';
import { TazaComponent } from './taza.component';
import { VentanaConLluviaComponent } from './ventana-con-lluvia.component';

/** Something that happens at a second of an action. */
type Hito = readonly [segundo: number, hace: () => void];

type Herramienta = 'regadera' | 'semillas' | 'hoja' | 'escobilla' | 'banquito' | 'bola';
type EnLaMano = Cultivo | Herramienta | null;
const HERRAMIENTAS: readonly EnLaMano[] = [
  'regadera',
  'semillas',
  'hoja',
  'escobilla',
  'banquito',
  'bola',
];

/** What falls from the sky. The snow only at Christmas. */
type Clima = 'lluvia' | 'nieve';

/** In the house, at its door or out on the path. */
type Profundidad = 'adentro' | 'umbral' | 'afuera';

/** What she does when asked, and what she goes out with: not part of her day. */
const DEL_ANTOJO: readonly Accion[] = [
  'abrigarse',
  'cafecito',
  'vuelta',
  'pasear',
  'bailar',
  'charco',
  'ascender',
  'descender',
  'calzarse',
  'patinar',
  'muneco',
  'bolas',
];
/** She keeps her scarf or her umbrella until she is back to her day or in her house. */
const CON_ABRIGO: readonly Accion[] = [...DEL_ANTOJO, 'refugiarse', 'devolver'];

/**
 * How far her body goes into light before she leaves as a star (`cuerpoQueSeDisuelve`): the gem and
 * the face are gone, and the wisps nearly. The same curve backwards brings her back.
 */
const EN_LUZ = 0.74;
/** Seconds into going up when only light is left, and into coming down when she starts to form. */
const SE_DISUELVE_S = 1.2;
const SE_FORMA_DESDE_S = 0.8;
const SE_FORMA_HASTA_S = 2.1;
/** One push of her skates every so often while she glides: about the length of its sound. */
const PATINA_MS = 3000;

/** Out in the snow she wraps up in her scarf; in the rain she takes her umbrella. */
type Abrigo = 'bufanda' | 'paraguas';

/**
 * This page speaks English while the game it shares its stations with speaks Spanish, so the names
 * are its own. A station added to one of these moments without a name here fails its test.
 */
const NOMBRES_EN: Readonly<Record<string, string>> = {
  'colina-a': "Angie's Music Box",
  'colina-c': 'Sunset Orchestra',
  'colina-b': 'Lo-fi in the Headphones',
  'manual-b': 'Lo-fi to Study To',
  'manual-a': 'Piano to Study To',
  'manual-c': 'Harp and Strings',
  'arco1-c': 'Guitar and Kalimba',
  'arco1-a': 'Toy Workshop',
  'arco1-b': 'Cosmic Signals',
  'casa-c': 'Homecoming Sky',
  'casa-a': 'Heading Home',
  'casa-b': 'Quiet Flight',
  'nieve-a': 'Music Box in the Snow',
  'nieve-b': 'Christmas Lo-fi',
  'nieve-c': 'Fireside Jazz',
};
const enIngles = (m: 'colina' | 'manual' | 'arco1' | 'casa' | 'nieve'): Emisora[] =>
  MUSICA_EMISORAS[m].emisoras.map((e) => ({ ...e, nombre: NOMBRES_EN[e.id] ?? e.nombre }));
/** The themes of this first version: none of their names tells how the story ends. */
export const TEMAS: readonly Emisora[] = (['colina', 'manual', 'arco1', 'casa'] as const).flatMap(
  enIngles,
);
/** Made for the snow, which falls only at Christmas: the first one comes with it. */
export const NAVIDENAS: readonly Emisora[] = enIngles('nieve');
/**
 * The rain's own theme: three hours hosted outside the repository (docs/planeta.md), from its second
 * song on. If it cannot be heard, it rains with the lo-fi of the manual.
 */
const LLUVIA = {
  nombre: 'Tokyo Rain Lofi',
  direccion: 'https://pub-d59025ac274a4d7396fc8113d5f7facb.r2.dev/rain.webm',
  desde: 180,
  credito: {
    autor: 'RainZen Lofi',
    enlace: 'https://www.youtube.com/watch?v=DvfSPb8VWC4&t=180s',
  },
} as const;
/** The rain's when it cannot be heard: the rain's own theme has rain in it. */
const LO_FI: Emisora = TEMAS.find((t) => t.id === MUSICA_EMISORAS.manual.emisoras[0].id)!;
const VOLUMEN = 0.34;
/** Times each theme goes round before the next one comes in by itself. */
const VUELTAS = 2;

const QUIETO_MS = 4000;
const CANASTA_LLENA = 6;
/** How long the sky takes to close, and to open again, in seconds. */
const SE_NUBLA_S = 1.4;
/** How long it takes the snow to cover everything, and to melt when it stops, in seconds. */
const CUAJA_S = 80;
const SE_DERRITE_S = 5;
const ARCOIRIS_MS = 16_000;

/**
 * Angie's little planet: she lives there while the music plays. One lap is one day, and what she does
 * in it is in `rutina.ts`; here it is drawn. The planet turns under her and she stays in the middle
 * of the screen, so one transform moves the whole world.
 */
@Component({
  selector: 'app-planeta',
  imports: [
    BanquitoComponent,
    BufandaComponent,
    CafeteraComponent,
    CosechaComponent,
    EstrellaDeAngieComponent,
    GorroComponent,
    MascotaVivaComponent,
    MundoComponent,
    NubeComponent,
    PatinComponent,
    PedidosDeAngieComponent,
    RouterLink,
    SolComponent,
    TazaComponent,
    VentanaConLluviaComponent,
  ],
  templateUrl: './planeta.component.html',
  host: { '(document:keydown.escape)': 'lista.set(false)' },
  styleUrl: './planeta.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PlanetaComponent {
  protected readonly navidad = inject(NAVIDAD);
  protected readonly estrellas = ESTRELLAS;
  protected readonly volcanes = VOLCANES;
  protected readonly bichos = [24, 47, 83, 101, 139, 158, 197, 221, 256, 283, 317, 338];

  private readonly angie = viewChild.required(MascotaVivaComponent);
  private readonly cajaDeAngie = viewChild.required<ElementRef<HTMLElement>>('cajaDeAngie');
  private readonly mundo = viewChild.required<ElementRef<HTMLElement>>('mundo');
  private readonly humo = viewChild.required<ElementRef<HTMLElement>>('humo');
  private readonly luces = viewChild.required<ElementRef<HTMLElement>>('luces');
  private readonly tinte = viewChild.required<ElementRef<HTMLElement>>('tinte');
  private readonly alba = viewChild.required<ElementRef<HTMLElement>>('alba');
  private readonly tarde = viewChild.required<ElementRef<HTMLElement>>('tarde');
  private readonly noche = viewChild.required<ElementRef<HTMLElement>>('noche');
  private readonly sol = viewChild.required<ElementRef<HTMLElement>>('sol');
  private readonly luna = viewChild.required<ElementRef<HTMLElement>>('luna');
  private readonly cieloGris = viewChild.required<ElementRef<HTMLElement>>('cieloGris');
  private readonly gris = viewChild.required<ElementRef<HTMLElement>>('gris');
  private readonly lluvia = viewChild.required<ElementRef<HTMLElement>>('lluvia');
  private readonly nubes = viewChildren<ElementRef<HTMLElement>>('nube');

  // ─── Her day ─────────────────────────────────────────────────────────────────────────────────

  protected readonly canteros = signal<readonly Cantero[]>(HUERTO_INICIAL);
  protected readonly canasta = signal<readonly Cultivo[]>(['tomate', 'zanahoria']);
  protected readonly enMano = signal<EnLaMano>(null);
  protected readonly verduraEnMano = computed<Cultivo | null>(() => {
    const m = this.enMano();
    return HERRAMIENTAS.includes(m) ? null : (m as Cultivo | null);
  });
  protected readonly comida = signal<{ cultivo: Cultivo; quedan: number } | null>(null);
  protected readonly taza = signal<'mira' | 'sorbo' | null>(null);
  /** The pot is in her hands, from the volcano and in out of the snow, until she puts it back. */
  protected readonly llevaCafetera = signal(false);
  /** Her idea only lights up when she uses it, calling the stars at night: not all day long. */
  protected readonly conLamparita = computed(() => this.senal() && this.enMano() === null);
  protected readonly profundidad = signal<Profundidad>('afuera');
  protected readonly puerta = signal(false);
  protected readonly ventanas = signal(false);
  protected readonly ronca = signal(false);
  protected readonly agachada = signal(false);
  protected readonly regando = signal(false);
  protected readonly sembrando = signal(false);
  protected readonly barriendo = signal(false);
  protected readonly hierve = signal(false);
  /** The soot of the night, on the volcano she sweeps. */
  protected readonly tiznado = signal(false);
  protected readonly rosaTapada = signal(false);
  protected readonly campanaEnElAire = signal(false);
  /** Degrees where her stool stands, or `null` while she carries it. */
  protected readonly banquito = signal<number | null>(BANQUITO);
  protected readonly manzana = signal(false);
  protected readonly estrellaFugaz = signal(false);
  protected readonly senal = signal(false);
  protected readonly vida = signal(false);
  protected readonly flota = signal<'notas' | 'zzz' | null>(null);

  // ─── What she is asked for ───────────────────────────────────────────────────────────────────

  /** Without movement the planet is a still picture: there is nobody to ask. */
  protected readonly quieta = sinMovimiento();
  protected readonly antojo = signal<Antojo | null>(null);
  /** What waits its turn. The routine makes a new line each time it changes. */
  protected readonly cola = signal<readonly Antojo[]>([]);
  protected readonly enCola = EN_COLA;
  /** The buttons there are now: each weather has its own. */
  protected readonly antojos = computed(() =>
    ANTOJOS.filter(({ con }) => con.includes(this.clima() ?? 'sol')),
  );
  protected readonly abrigo = signal<Abrigo | null>(null);
  /** Her skates, from her house until she is back in it or back to her day. */
  protected readonly patines = signal(false);
  /** The puddle under her feet, and each jump in it, to splash again. */
  protected readonly charco = signal(false);
  protected readonly salpica = signal(0);
  /** Each snowball she throws, to fly again. */
  protected readonly tiro = signal(0);
  /** Turned into light: what she wears goes with her. */
  protected readonly enLuz = signal(false);
  /** The star she is, going up or coming down. */
  protected readonly estrellaDeAngie = signal<'sube' | 'baja' | null>(null);
  private luz: AngieEnLuz | null = null;
  /** When the last push of her skates sounded. */
  private ultimoImpulso = 0;
  /** How much of the snowman stands: 0 is none, 4 has its face. */
  protected readonly muneco = signal(0);
  private derretido: ReturnType<typeof setTimeout> | undefined;
  private rutina: Rutina | null = null;

  // ─── The rain and the snow ────────────────────────────────────────────────────────────────────────────────

  protected readonly clima = signal<Clima | null>(null);
  /** What is falling, or the last that fell: the sky takes a while to open, and it goes on until then. */
  private readonly cae = linkedSignal<Clima | null, Clima>({
    source: this.clima,
    computation: (ahora, antes) => ahora ?? antes?.value ?? 'lluvia',
  });
  protected readonly nieva = computed(() => this.cae() === 'nieve');
  /** She has got to her window. */
  private readonly asomada = signal(false);
  /** The screen is at her window: only while something falls, however fast it starts and stops. */
  protected readonly ventana = computed(() => this.clima() !== null && this.asomada());
  /** It stays in place until it has finished closing. */
  protected readonly ventanaPuesta = linkedSignal<boolean, boolean>({
    source: this.ventana,
    computation: (abierta, antes) => abierta || (antes?.value ?? false),
  });
  protected readonly deNoche = signal(false);
  protected readonly arcoiris = signal(false);
  private finDelArcoiris: ReturnType<typeof setTimeout> | undefined;
  /** How closed the sky is, 0 to 1: it follows the rain a little behind. */
  private nublado = 0;
  /** How much snow has piled up, 0 to 1: it grows while it snows, on the ground, the roof and the window. */
  private cuaje = 0;
  private readonly anfitrion = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  /** Splashes along the edge of the planet, by their angle from the top. */
  protected readonly salpicones = Array.from({ length: 17 }, (_, i) => {
    const a = ((-56 + i * 7 + ((i * 5) % 4)) * Math.PI) / 180;
    return { x: +(Math.sin(a) * 640).toFixed(0), y: +((1 - Math.cos(a)) * 640).toFixed(0) };
  });

  private pasoActual: Paso | null = null;
  /** The garden grows once a night, also when the rain wakes her up in the middle. */
  private crecio = false;
  private caminaba = false;
  private hitos: Hito[] = [];
  private tiempo = -1;

  // ─── The music ───────────────────────────────────────────────────────────────────────────────

  private readonly indice = signal(0);
  private readonly temaDelClima = signal<typeof LLUVIA | Emisora>(LLUVIA);
  /** The rain and the snow bring their theme, until another one is chosen or they stop. */
  private readonly suenaElClima = signal(false);
  private sonabaAntes = false;
  protected readonly tema = computed(() =>
    this.suenaElClima() ? this.temaDelClima() : this.temas[this.indice()],
  );
  protected readonly sonando = signal(false);
  /** The sound effects alone: off, the radio still plays. The same switch as the game's. */
  protected readonly conEfectos = signal(sonido().efectosActivos());
  protected readonly iconoDeEfectos = iconoDeEfectos;
  /** Every song of the radio, to choose one. */
  protected readonly temas = this.navidad ? [...TEMAS, ...NAVIDENAS] : TEMAS;
  protected readonly lista = signal(false);
  /** Which one is on; while the weather's theme plays, that one, or -1 if it is not in the list. */
  protected readonly indiceElegido = computed(() =>
    this.suenaElClima() ? this.temas.indexOf(this.temaDelClima() as Emisora) : this.indice(),
  );
  /** Only while the theme of somebody else is what plays. */
  protected readonly credito = computed(() => {
    const tema = this.tema();
    return this.sonando() && 'credito' in tema ? { tema: tema.nombre, ...tema.credito } : null;
  });
  private musica: Musica | null = null;
  /** The radio is what this page is for: it goes on playing from another tab. */
  private soltarLaPestana: (() => void) | null = null;
  private siguiente: ReturnType<typeof setTimeout> | undefined;

  protected readonly escondido = signal(false);
  private esconder: ReturnType<typeof setTimeout> | undefined;

  constructor() {
    const destroyRef = inject(DestroyRef);
    // The rest of the game is Spanish: a screen reader should read this page in English, and only it.
    const raiz = inject(DOCUMENT).documentElement;
    const idioma = raiz.lang;
    raiz.lang = 'en';
    destroyRef.onDestroy(() => (raiz.lang = idioma));
    // `?desde=regar` opens the day at that action: to review one without waiting for the lap.
    const parametros = inject(ActivatedRoute).snapshot.queryParamMap;
    const pedida = parametros.get('desde');
    const desde = pedida && pedida in DURA ? (pedida as Accion) : undefined;
    // Opened at the start of the day the rose still has its glass on, and the volcano its soot.
    this.rosaTapada.set([undefined, 'salir', 'destapar', 'dormir'].includes(desde));
    this.tiznado.set([undefined, 'salir', 'destapar', 'deshollinar'].includes(desde));
    const llega = inject(Router).currentNavigation()?.extras.info === LLEGA_DE_LA_ELECCION;
    // What she does sounds (generated with Lyria, docs/efectos.md). Each sound follows the state it
    // belongs to, wherever in her day or in what she is asked that state is set.
    effect(() => this.puerta() && this.suena('puerta'));
    effect(() => this.hierve() && this.suena('hierve'));
    effect(() => this.taza() === 'sorbo' && this.suena('sorbo'));
    effect(() => this.abrigo() === 'paraguas' && this.suena('paraguas'));
    effect(() => [1, 2, 3].includes(this.muneco()) && this.suena('amasa'));
    effect(() => this.salpica() > 0 && this.suena('charco'));
    effect(() => this.tiro() > 0 && this.suena('lanza'));
    let cuadro = 0;
    afterNextRender(() => {
      // They chose the music: that touch lets it sound.
      if (llega) this.alternarMusica();
      // Without movement the planet is one still picture: Angie on her stone, at sunset.
      const quieta = sinMovimiento();
      const rutina =
        llega && !quieta
          ? crearRutina(this.canteros, 'destapar', DESDE_LA_ELECCION)
          : crearRutina(this.canteros, quieta ? 'escuchar' : desde);
      this.rutina = rutina;
      this.pintar(rutina.avanzar(0));
      // `?llueve` opens with rain, and `?nieva` with snow, to review them. Whoever chose to listen
      // to music at Christmas finds the snow already falling: that is the weather it was made for.
      if (parametros.has('llueve')) this.alternar('lluvia');
      else if ((parametros.has('nieva') || llega) && this.navidad) this.alternar('nieve');
      if (quieta) return;
      let ultimo = performance.now();
      const correr = (ahora: number): void => {
        // A hidden tab stops the clock: she goes on where she was instead of jumping ahead.
        const dt = Math.min(0.05, Math.max(0, (ahora - ultimo) / 1000));
        ultimo = ahora;
        const paso = dt / SE_NUBLA_S;
        this.nublado += Math.min(paso, Math.max(-paso, +(this.clima() !== null) - this.nublado));
        this.ponerElCuaje(
          this.cuaje + (this.clima() === 'nieve' ? dt / CUAJA_S : -dt / SE_DERRITE_S),
        );
        this.pintar(rutina.avanzar(dt, this.clima() !== null, this.clima() === 'nieve'));
        this.antojo.set(rutina.antojo);
        this.cola.set(rutina.cola);
        cuadro = requestAnimationFrame(correr);
      };
      cuadro = requestAnimationFrame(correr);
    });
    destroyRef.onDestroy(() => {
      cancelAnimationFrame(cuadro);
      clearTimeout(this.esconder);
      clearTimeout(this.finDelArcoiris);
      clearTimeout(this.derretido);
      this.callar();
    });
  }

  private pintar(m: Momento): void {
    const giro = `rotate(${m.grados.toFixed(3)}deg)`;
    this.mundo().nativeElement.style.transform = giro;
    this.luces().nativeElement.style.transform = giro;
    const humo = this.humo().nativeElement.style;
    humo.transform = giro;
    // On the other side of the planet nobody sees the smoke.
    humo.display = Math.abs(((m.grados - VOLCANES[0] + 540) % 360) - 180) < 80 ? 'block' : 'none';
    this.pintarCielo(m);

    if (m.paso !== this.pasoActual || !!m.caminata !== this.caminaba) {
      const { accion } = m.paso;
      // Asked for something, she drops what she was doing, as with the rain.
      if (DEL_ANTOJO.includes(accion) && !DEL_ANTOJO.includes(this.pasoActual?.accion ?? 'salir')) {
        this.soltarTodo();
        this.angie().dejarDeEscuchar();
      }
      if (!CON_ABRIGO.includes(accion)) {
        this.abrigo.set(null);
        this.patines.set(false);
      }
      // The rain may come while she is light: she is herself again at once.
      if (accion !== 'ascender' && accion !== 'descender') this.volverDeLaLuz();
      this.pasoActual = m.paso;
      this.caminaba = !!m.caminata;
      if (m.caminata) this.salirHacia(m.paso, m.grados);
      else this.empezar(m.paso);
    }
    if (m.caminata) {
      this.angie().caminar(m.caminata.fase, m.caminata.apertura, m.rumbo);
      // On her skates, each push of the glide.
      if (m.paso.accion === 'patinar' && performance.now() - this.ultimoImpulso > PATINA_MS) {
        this.ultimoImpulso = performance.now();
        this.suena('patina');
      }
      return;
    }
    while (this.hitos.length && this.hitos[0][0] <= m.hace) this.hitos.shift()![1]();
    const { accion } = m.paso;
    if (this.luz && (accion === 'ascender' || accion === 'descender')) {
      const t =
        accion === 'ascender'
          ? EN_LUZ * Math.min(1, m.hace / SE_DISUELVE_S)
          : EN_LUZ * (1 - tramo(m.hace, SE_FORMA_DESDE_S, SE_FORMA_HASTA_S));
      this.luz.pintar(cuerpoQueSeDisuelve(t), t, m.hace);
    }
    if (accion === 'escuchar' || accion === 'bailar') {
      const tiempo = Math.floor((m.hace * 1000) / TIEMPO_MS);
      const empieza = accion === 'escuchar' ? 1.6 : 0.3;
      if (tiempo !== this.tiempo && m.hace > empieza && m.hace < DURA[accion] - 1) {
        this.tiempo = tiempo;
        this.angie().escuchar(tiempo);
      }
    }
  }

  private pintarCielo({ grados, hora }: Momento): void {
    const c = cieloA(hora);
    const opaco = (el: ElementRef<HTMLElement>, v: number): void => {
      el.nativeElement.style.opacity = v.toFixed(3);
    };
    opaco(this.alba(), c.alba);
    opaco(this.tarde(), c.tarde);
    opaco(this.noche(), c.noche);
    const { nublado } = this;
    this.deNoche.set(c.noche > 0.5);
    opaco(this.cieloGris(), nublado * (1 - c.noche * 0.55));
    // At night the rain darkens it instead of the tint, whose color is the open sky's: over any other,
    // also one still lit, its edge showed as a dark arch around the planet.
    opaco(this.tinte(), c.noche ** 3 * (1 - nublado));
    opaco(this.gris(), nublado * (0.5 + 0.5 * c.noche));
    opaco(this.lluvia(), nublado);
    this.lluvia().nativeElement.style.display = nublado > 0 ? 'block' : 'none';
    // The sun stays where it is, small, in the corner: it only goes out with the night and the clouds.
    opaco(this.sol(), (1 - nublado) * (1 - c.noche));
    // Under a closed sky the lamps of the house are lit too.
    const encendidas = Math.max(c.noche, nublado * 0.85);
    opaco(this.luces(), encendidas);
    // By day nothing of the night is kept: its stars would twinkle unseen, and the layer of the lights
    // is as big as the planet's.
    this.noche().nativeElement.style.display = c.noche > 0 ? 'block' : 'none';
    this.luces().nativeElement.style.display = encendidas > 0 ? 'block' : 'none';
    opaco(this.luna(), c.noche * (1 - nublado));
    const astro = (el: ElementRef<HTMLElement>, a: number): void => {
      const r = (a * Math.PI) / 180;
      el.nativeElement.style.transform =
        `translate(calc(${Math.sin(r).toFixed(4)} * var(--orbita-x)), ` +
        `calc(${(1 - Math.cos(r)).toFixed(4)} * var(--orbita-y)))`;
    };
    astro(this.luna(), c.luna);
    // The clouds are nearer than the sky: they pass slower than the ground, each at its own height.
    this.nubes().forEach((nube, i) => {
      const x = (((grados * 0.5 + i * 47) % 180) / 180) * 1.4 - 0.2;
      nube.nativeElement.style.transform = `translateX(${(x * 100).toFixed(2)}cqw)`;
      nube.nativeElement.style.opacity = ((0.92 - c.noche * 0.74) * (1 - nublado)).toFixed(2);
    });
  }

  /** She sets off: what she needs for the next thing is already in her hand. */
  private salirHacia({ accion }: Paso, grados: number): void {
    this.hitos = [];
    this.soltarTodo();
    // From the rain she runs; the snow makes her happy, and so does running and gliding for fun.
    // Under her umbrella the rain does not frighten her either.
    if (accion === 'refugiarse')
      this.angie().expresar(this.nieva() || this.abrigo() ? 'guia' : 'no_intervenir');
    if (['vuelta', 'pasear', 'patinar'].includes(accion)) this.angie().expresar('guia');
    // The second time she takes the stool she was sitting on.
    const loLleva = accion === 'atardecer' && Math.abs(grados - (this.banquito() ?? 0)) < 1;
    if (loLleva) this.banquito.set(null);
    this.enMano.set(
      accion === 'refugiarse'
        ? this.nieva() || this.abrigo()
          ? null
          : 'hoja'
        : accion === 'regar'
          ? 'regadera'
          : accion === 'plantar'
            ? 'semillas'
            : accion === 'deshollinar'
              ? 'escobilla'
              : accion === 'comer'
                ? (this.canasta().at(-1) ?? null)
                : loLleva
                  ? 'banquito'
                  : null,
    );
  }

  private soltarTodo(): void {
    this.agachada.set(false);
    this.regando.set(false);
    this.sembrando.set(false);
    this.barriendo.set(false);
    this.hierve.set(false);
    this.campanaEnElAire.set(false);
    this.taza.set(null);
    this.flota.set(null);
    this.vida.set(false);
    this.manzana.set(false);
    this.senal.set(false);
    this.estrellaFugaz.set(false);
    this.comida.set(null);
    this.ronca.set(false);
    this.puerta.set(false);
    this.ventanas.set(false);
    this.profundidad.set('afuera');
    this.angie().expresar(null);
  }

  private empezar(paso: Paso): void {
    const a = this.angie();
    this.asomada.set(false);
    // The rain cuts whatever she was doing.
    if (paso.accion === 'sorpresa') {
      // Carrying the stool, she leaves it there.
      if (this.banquito() === null) this.banquito.set(Math.round(paso.grados));
      this.soltarTodo();
      a.dejarDeEscuchar();
    }
    if (!['comer', 'siesta', 'escuchar', 'atardecer'].includes(paso.accion)) a.pararse();
    this.hitos = [...this.hitosDe(paso)];
  }

  private hitosDe({ accion, grados, cantero = 0 }: Paso): readonly Hito[] {
    const a = this.angie();
    const { cultivo } = this.canteros()[cantero];
    switch (accion) {
      case 'salir':
        return [
          [0, () => this.profundidad.set('adentro')],
          [0.3, () => this.puerta.set(true)],
          [0.7, () => this.profundidad.set('umbral')],
          [1.1, () => this.profundidad.set('afuera')],
          [2.1, () => this.puerta.set(false)],
          [2.2, () => (this.crecio = false)],
          [2.3, () => a.saltar(0.5)],
          [2.9, () => a.saludar()],
        ];
      case 'destapar':
        return [
          [0.2, () => a.inclinarse(1)],
          [0.5, () => this.campanaEnElAire.set(true)],
          [0.9, () => this.rosaTapada.set(false)],
          [1.5, () => this.campanaEnElAire.set(false)],
          [2.1, () => a.expresarUnRato('guia', 1300)],
          [2.2, () => a.saludar()],
        ];
      case 'deshollinar':
        return [
          [0, () => this.enMano.set('escobilla')],
          [0.2, () => this.agachada.set(true)],
          [0.4, () => this.barriendo.set(true)],
          [2, () => this.tiznado.set(false)],
          [2.7, () => this.barriendo.set(false)],
          [2.9, () => this.agachada.set(false)],
          [3, () => a.saltar(0.4)],
        ];
      case 'desayunar':
        return [
          [0, () => this.hierve.set(true)],
          // The cup waits on the volcano beside the pot: she reaches up and takes it.
          [1.35, () => a.saltar(0.5)],
          [1.7, () => this.taza.set('mira')],
          [1.9, () => this.hierve.set(false)],
          ...[3.2, 6].flatMap((s): Hito[] => [
            [s, () => this.taza.set('sorbo')],
            [s, () => a.expresar('silencio')],
            [s + 1.5, () => this.taza.set('mira')],
            [s + 1.5, () => a.expresar(null)],
          ]),
          [8.3, () => a.expresar('guia')],
          [8.8, () => this.taza.set(null)],
        ];
      case 'cosechar':
        return [
          [0, () => this.enMano.set(null)],
          [0.15, () => this.agachada.set(true)],
          [
            0.9,
            () => {
              // Interrupted by the rain she comes back to it, and it may be picked already.
              if (this.canteros()[cantero].etapa !== 3) return;
              this.trabajo(cantero, 0);
              this.enMano.set(cultivo);
              this.canasta.update((c) => [...c, cultivo].slice(-CANASTA_LLENA));
              this.agachada.set(false);
              a.saltar(0.55);
              a.expresarUnRato('guia', 1300);
            },
          ],
        ];
      case 'plantar':
        return [
          [0, () => this.enMano.set('semillas')],
          [0.2, () => this.agachada.set(true)],
          [0.6, () => this.sembrando.set(true)],
          [1.5, () => this.agachada.set(false)],
          [1.7, () => this.canteros()[cantero].etapa || this.trabajo(cantero, 1)],
          [1.8, () => a.saltar(0.35)],
          [2.2, () => this.sembrando.set(false)],
        ];
      case 'regar':
        return [
          [0, () => this.enMano.set('regadera')],
          [0.15, () => this.agachada.set(true)],
          [0.45, () => this.regando.set(true)],
          [2.1, () => this.regando.set(false)],
          [2.3, () => this.agachada.set(false)],
        ];
      case 'comer': {
        const come = this.canasta().at(-1) ?? 'tomate';
        const mordisco = (quedan: number) => (): void => {
          this.comida.set({ cultivo: come, quedan });
          a.suspirar();
        };
        return [
          [
            0,
            () => {
              this.enMano.set(come);
              a.sentarse();
            },
          ],
          [0.9, () => a.ofrecer()],
          [
            1.9,
            () => {
              a.expresar('silencio');
              this.enMano.set(null);
              this.comida.set({ cultivo: come, quedan: 3 });
              this.canasta.update((c) => c.slice(0, -1));
            },
          ],
          [3.4, mordisco(2)],
          [5, mordisco(1)],
          [
            6.6,
            () => {
              this.comida.set(null);
              a.suspirar();
            },
          ],
          [7.4, () => a.expresar('guia')],
          [7.6, () => a.saludar()],
          [9.6, () => a.expresar(null)],
        ];
      }
      case 'siesta':
        return [
          [0, () => a.sentarse()],
          [1.2, () => a.expresar('silencio')],
          [2, () => this.flota.set('zzz')],
          [7.2, () => this.manzana.set(true)],
          [
            7.62,
            () => {
              this.flota.set(null);
              a.expresar('no_intervenir');
              a.saltar(0.6);
            },
          ],
          [9, () => a.expresar(null)],
        ];
      case 'escuchar':
        return [
          [0, () => a.sentarse()],
          [1, () => this.vida.set(true)],
          [1.6, () => this.flota.set('notas')],
          [
            DURA.escuchar - 1,
            () => {
              this.flota.set(null);
              this.vida.set(false);
              a.dejarDeEscuchar();
            },
          ],
        ];
      case 'atardecer':
        return [
          [
            0,
            () => {
              this.enMano.set(null);
              this.banquito.set(grados);
              a.sentarse();
            },
          ],
          [1.2, () => a.expresar('nostalgia')],
          [4.6, () => a.suspirar()],
        ];
      case 'arropar':
        return [
          [0.3, () => this.agachada.set(true)],
          [0.6, () => this.campanaEnElAire.set(true)],
          [1, () => this.rosaTapada.set(true)],
          [1.6, () => this.campanaEnElAire.set(false)],
          [2.2, () => this.agachada.set(false)],
          [2.4, () => a.expresar('guia')],
          [2.7, () => a.saludar()],
        ];
      case 'mirar':
        return [
          [0.2, () => a.expresar('nostalgia')],
          [2.4, () => this.estrellaFugaz.set(true)],
          [2.6, () => a.expresar(null)],
          [4, () => this.estrellaFugaz.set(false)],
          // She calls them with her lamp, every night, in case they are near.
          [4.2, () => a.expresar('guia')],
          [4.4, () => this.senal.set(true)],
          [8, () => this.senal.set(false)],
          [8.2, () => a.expresar('nostalgia')],
          [8.8, () => a.suspirar()],
        ];
      case 'dormir':
        return [
          [0.2, () => this.puerta.set(true)],
          [0.7, () => this.profundidad.set('umbral')],
          [1.7, () => this.profundidad.set('adentro')],
          [2, () => this.puerta.set(false)],
          [2.3, () => this.ventanas.set(true)],
          [3.6, () => this.ventanas.set(false)],
          [4, () => this.ronca.set(true)],
          [
            6,
            () => {
              if (!this.crecio) this.canteros.update(amanecer);
              this.crecio = true;
              this.tiznado.set(true);
              this.banquito.set(BANQUITO);
            },
          ],
          [8.4, () => this.ronca.set(false)],
        ];
      case 'sorpresa':
        return [
          [0.2, () => a.expresar(this.nieva() ? 'guia' : 'no_intervenir')],
          [0.3, () => a.saltar(0.6)],
          [0.7, () => this.enMano.set(this.nieva() ? null : 'hoja')],
        ];
      case 'cafetera':
        // She does not go in empty-handed: she takes the whole pot off her volcano.
        return [
          [0, () => this.hierve.set(true)],
          // The pot is above the ground, on the mouth of the volcano: she goes up to it.
          [0.15, () => a.saltar(0.5)],
          [
            0.5,
            () => {
              this.hierve.set(false);
              this.llevaCafetera.set(true);
              a.expresar('guia');
            },
          ],
        ];
      case 'devolver':
        // The sun is out: the pot goes back to where it lives.
        return [
          [0.2, () => a.saltar(0.5)],
          [
            0.55,
            () => {
              this.llevaCafetera.set(false);
              a.expresarUnRato('guia', 1000);
            },
          ],
        ];
      case 'refugiarse': {
        this.ronca.set(false);
        const entra: Hito[] = [
          [0.1, () => this.puerta.set(true)],
          [0.4, () => this.profundidad.set('umbral')],
          [1.2, () => this.profundidad.set('adentro')],
          [
            1.5,
            () => {
              this.puerta.set(false);
              this.enMano.set(null);
              this.abrigo.set(null);
              this.patines.set(false);
              a.expresar(null);
            },
          ],
        ];
        return [
          // Caught on her way out she had the door open.
          ...(this.profundidad() === 'adentro'
            ? [[0.1, () => this.puerta.set(false)] as const]
            : entra),
          [1.7, () => this.ventanas.set(true)],
          [2.4, () => this.asomada.set(true)],
        ];
      }
      case 'escampar':
        return [
          // The garden has drunk all it wanted.
          [0, () => this.canteros.update(amanecer)],
          [0.6, () => this.puerta.set(true)],
          [SALE_A_LOS, () => this.profundidad.set('umbral')],
          [1.3, () => this.profundidad.set('afuera')],
          [2.1, () => this.puerta.set(false)],
          [2.2, () => this.ventanas.set(false)],
          [2.3, () => a.saltar(0.5)],
          [2.5, () => a.expresarUnRato('guia', 1000)],
        ];
      case 'abrigarse':
        // From her window: while the camera goes back she wraps up, and then out of the door.
        return [
          [0, () => this.profundidad.set('adentro')],
          [0, () => this.ventanas.set(true)],
          [0.9, () => this.abrigo.set(this.clima() === 'lluvia' ? 'paraguas' : 'bufanda')],
          [1.2, () => this.puerta.set(true)],
          [1.5, () => this.profundidad.set('umbral')],
          [1.9, () => this.profundidad.set('afuera')],
          [2.5, () => this.puerta.set(false)],
          [2.6, () => this.ventanas.set(false)],
          [2.7, () => a.saltar(0.5)],
          [2.9, () => a.expresarUnRato('guia', 1000)],
        ];
      case 'cafecito':
        // With the pot in her hands she puts it back on its volcano to heat it again.
        if (this.llevaCafetera())
          return [
            [0.15, () => a.saltar(0.5)],
            [
              0.5,
              () => {
                this.llevaCafetera.set(false);
                this.hierve.set(true);
              },
            ],
            [2.6, () => this.hierve.set(false)],
            [2.8, () => a.saltar(0.5)],
            [
              3.1,
              () => {
                this.llevaCafetera.set(true);
                a.expresar('guia');
              },
            ],
            [4.6, () => a.expresar(null)],
          ];
        return [
          [0, () => this.hierve.set(true)],
          [0.35, () => a.saltar(0.5)],
          [0.7, () => this.taza.set('mira')],
          [0.9, () => this.hierve.set(false)],
          [1.5, () => this.taza.set('sorbo')],
          [1.5, () => a.expresar('silencio')],
          [3, () => this.taza.set('mira')],
          [3, () => a.expresar(null)],
          [3.4, () => a.expresar('guia')],
          [4.6, () => this.taza.set(null)],
        ];
      case 'vuelta':
        return [
          [0, () => a.saltar(0.7)],
          [0.5, () => a.saludar()],
          [2, () => a.expresar(null)],
        ];
      case 'pasear':
        // Back where she set off, after the whole lap under the rain.
        return [
          [0, () => a.expresar('guia')],
          [0.4, () => a.saludar()],
          [1.6, () => a.expresar(null)],
        ];
      case 'charco': {
        const salto = (fuerza: number) => (): void => a.saltar(fuerza);
        const plaf = (): void => this.salpica.update((n) => n + 1);
        return [
          [0, () => this.charco.set(true)],
          [0.2, () => a.expresar('guia')],
          [0.3, salto(0.9)],
          [0.75, plaf],
          [1.5, salto(0.9)],
          [1.95, plaf],
          [2.7, salto(1.1)],
          [3.2, plaf],
          [3.7, () => a.saludar()],
          [4.4, () => this.charco.set(false)],
        ];
      }
      case 'ascender':
        // As on the hill: eyes closed, she floats, resonates and turns into light (`pintar`).
        return [
          [
            0,
            () => {
              this.luz ??= angieEnLuz(this.cajaDeAngie().nativeElement, false);
              this.enLuz.set(true);
              this.manosDelAbrazo(0);
              a.expresar('silencio');
              this.suena('asciende');
            },
          ],
          [SE_DISUELVE_S - 0.2, () => this.estrellaDeAngie.set('sube')],
          [DURA.ascender - 0.05, () => this.estrellaDeAngie.set(null)],
        ];
      case 'descender':
        // Meanwhile the planet has turned under the sky: she falls as a star and forms again.
        return [
          [0, () => this.estrellaDeAngie.set('baja')],
          [0, () => this.suena('desciende')],
          [SE_FORMA_DESDE_S, () => this.estrellaDeAngie.set(null)],
          [SE_FORMA_HASTA_S, () => this.volverDeLaLuz()],
          [SE_FORMA_HASTA_S, () => a.saltar(0.4)],
          [SE_FORMA_HASTA_S + 0.1, () => a.expresarUnRato('guia', 1200)],
        ];
      case 'bailar':
        // To the beat of the radio (`pintar`), with a hop every few beats.
        return [
          [0, () => this.flota.set('notas')],
          [0, () => a.expresar('guia')],
          [2.2, () => a.saltar(0.45)],
          [4.4, () => a.saltar(0.45)],
          [6.6, () => a.saltar(0.6)],
          [
            DURA.bailar - 1,
            () => {
              this.flota.set(null);
              a.dejarDeEscuchar();
              a.saludar();
            },
          ],
          [DURA.bailar - 0.4, () => a.expresar(null)],
        ];
      case 'calzarse':
        // In for her skates and out on them. From her window she was already at the door.
        return [
          [0.1, () => this.puerta.set(true)],
          [0.4, () => this.profundidad.set('umbral')],
          [0.8, () => this.profundidad.set('adentro')],
          [1.1, () => this.puerta.set(false)],
          [1.5, () => this.patines.set(true)],
          [1.7, () => this.puerta.set(true)],
          [2, () => this.profundidad.set('umbral')],
          [2.4, () => this.profundidad.set('afuera')],
          [2.9, () => this.puerta.set(false)],
          [2.9, () => a.saltar(0.4)],
          [3, () => a.expresarUnRato('guia', 1000)],
        ];
      case 'patinar':
        // Back at her door after the whole lap on the ice: a little spin, and a bow.
        return [
          [0, () => a.inclinarse(1)],
          [0.5, () => a.inclinarse(-1)],
          [1, () => a.saludar()],
        ];
      case 'bolas': {
        // Three times: she scoops snow, packs it in her hand and throws it far.
        const bola = (desde: number): Hito[] => [
          [desde, () => this.agachada.set(true)],
          [desde + 0.25, () => this.suena('amasa')],
          [desde + 0.5, () => this.agachada.set(false)],
          [desde + 0.5, () => this.enMano.set('bola')],
          [
            desde + 1.1,
            () => {
              a.ofrecer();
              this.enMano.set(null);
              this.tiro.update((n) => n + 1);
            },
          ],
          [desde + 1.3, () => a.expresarUnRato('guia', 800)],
          // When the snowball lands, far ahead (`pl-plaf`).
          [desde + 2.1, () => this.suena('plaf')],
        ];
        return [...bola(0.2), ...bola(2.3), ...bola(4.4), [6.4, () => a.saludar()]];
      }
      case 'muneco':
        return [
          [0.2, () => this.agachada.set(true)],
          [0.7, () => this.muneco.set(1)],
          [1.9, () => this.muneco.set(2)],
          [2.9, () => this.agachada.set(false)],
          [3, () => a.saltar(0.45)],
          [3.4, () => this.muneco.set(3)],
          [4.4, () => this.muneco.set(4)],
          [4.4, () => a.inclinarse(1)],
          [4.9, () => a.expresar('guia')],
          [5.3, () => a.saludar()],
          [6.5, () => a.expresar(null)],
        ];
    }
  }

  /** Her body back to its own springs and CSS. */
  private volverDeLaLuz(): void {
    if (this.luz) this.manosDelAbrazo(null);
    this.luz?.limpiar();
    this.luz = null;
    this.enLuz.set(false);
    this.estrellaDeAngie.set(null);
  }

  /**
   * The hands she holds things with sitting down: `angieEnLuz` takes them only in its hug, and left
   * alone they floated in the sky. `null` gives them back to her CSS.
   */
  private manosDelAbrazo(opacidad: number | null): void {
    for (const el of this.cajaDeAngie().nativeElement.querySelectorAll<SVGElement>('.mv__abrazo')) {
      if (opacidad === null) el.style.removeProperty('opacity');
      else el.style.setProperty('opacity', String(opacidad));
    }
  }

  private trabajo(cantero: number, etapa: 0 | 1): void {
    this.canteros.update((h) => trabajar(h, cantero, etapa));
  }

  /** What is left of the food: each bite takes the top, with the mark of her mouth. */
  protected mordida(quedan: number): string {
    if (quedan >= 3) return 'M-160 -200H160V200H-160Z';
    const y = quedan === 2 ? -58 : 26;
    return `M-160 200V${y}H-70Q-46 ${y + 34} -22 ${y}Q2 ${y + 34} 26 ${y}Q50 ${y + 34} 74 ${y}H160V200Z`;
  }

  /** Brings the rain or the snow, changes one for the other, or stops the one that falls. */
  protected alternar(cual: Clima): void {
    const antes = this.clima();
    const ahora = antes === cual ? null : cual;
    this.clima.set(ahora);
    this.soloLoQueVaConElTiempo();
    clearTimeout(this.finDelArcoiris);
    // The snowman melts with the snow, and only once it has.
    clearTimeout(this.derretido);
    if (ahora !== 'nieve')
      this.derretido = setTimeout(() => this.muneco.set(0), SE_DERRITE_S * 1000);
    // The rainbow needs the sun, and rain.
    this.arcoiris.set(!ahora && antes === 'lluvia' && !this.deNoche());
    if (ahora) {
      if (!antes) this.sonabaAntes = this.sonando();
      // Each rain tries again: the connection may be back.
      this.temaDelClima.set(ahora === 'nieve' ? NAVIDENAS[0] : LLUVIA);
      this.suenaElClima.set(true);
      sonido().desbloquear();
      this.tocar();
    } else {
      this.finDelArcoiris = setTimeout(() => this.arcoiris.set(false), ARCOIRIS_MS);
      // Another theme chosen in the middle goes on.
      if (this.suenaElClima()) {
        this.suenaElClima.set(false);
        if (this.sonando() && this.sonabaAntes) this.tocar();
        else this.callar();
      }
    }
    // Without movement nobody runs: she is already at her window, and the snow is already there.
    if (sinMovimiento()) {
      this.ponerElCuaje(+(ahora === 'nieve'));
      this.asomada.set(ahora !== null);
      this.ventanaPuesta.set(ahora !== null);
    }
  }

  protected pedir(cual: Antojo): void {
    this.rutina?.antojar(cual);
    this.cola.set(this.rutina?.cola ?? []);
  }

  /**
   * When the weather changes, what was asked for another one leaves her list: no snowman under the
   * rain, no puddle in the sun. What she is doing she finishes.
   */
  private soloLoQueVaConElTiempo(): void {
    const rutina = this.rutina;
    if (!rutina) return;
    const ahora = this.clima() ?? 'sol';
    for (let n = rutina.cola.length - 1; n >= 0; n--) {
      const { con } = ANTOJOS.find((a) => a.cual === rutina.cola[n])!;
      if (!con.includes(ahora)) rutina.quitar(n);
    }
    this.cola.set(rutina.cola);
  }

  /** She leaves what she was doing for this, with nothing left halfway. */
  protected cancelar(): void {
    const rutina = this.rutina;
    if (!rutina?.antojo) return;
    const estaba = this.pasoActual?.accion;
    rutina.cancelar();
    // Indoors, putting on her scarf, there is nothing out there to leave.
    if (estaba !== 'abrigarse') {
      this.hitos = [];
      this.soltarTodo();
      this.charco.set(false);
      this.angie().dejarDeEscuchar();
      // The pot was heating on its volcano: she takes it with her as she goes.
      if (estaba === 'cafecito' && this.nieva() && this.clima() === 'nieve')
        this.llevaCafetera.set(true);
    }
    this.antojo.set(rutina.antojo);
    this.cola.set(rutina.cola);
  }

  protected quitar(n: number): void {
    this.rutina?.quitar(n);
    this.cola.set(this.rutina?.cola ?? []);
  }

  /** The sun is what is left when nothing falls: it only stops the rain or the snow. */
  protected despejar(): void {
    const cae = this.clima();
    if (cae) this.alternar(cae);
  }

  private ponerElCuaje(valor: number): void {
    const v = Math.min(1, Math.max(0, valor));
    this.cuaje = v;
    // Smoothstep: hardly anything at the start and at the end, so there is no moment to point at.
    // In steps of 1%: written every frame, the whole planet was restyled every frame while it snowed,
    // and the snow ran at half speed. A step of 1% of opacity is not seen.
    const cuaje = (v * v * (3 - 2 * v)).toFixed(2);
    if (this.anfitrion.style.getPropertyValue('--cuaje') !== cuaje)
      this.anfitrion.style.setProperty('--cuaje', cuaje);
  }

  // ─── The radio ───────────────────────────────────────────────────────────────────────────────

  protected alternarEfectos(): void {
    this.conEfectos.set(sonido().alternarEfectos());
  }

  protected alternarMusica(): void {
    if (this.sonando()) {
      this.callar();
      return;
    }
    const s = sonido();
    s.desbloquear();
    if (!s.activo()) s.alternar(true);
    this.tocar();
  }

  protected cambiarTema(hacia: 1 | -1): void {
    // From the weather's theme the next one is the one that was on before it.
    if (this.suenaElClima()) this.suenaElClima.set(false);
    else this.indice.update((i) => (i + hacia + this.temas.length) % this.temas.length);
    if (this.sonando()) this.tocar();
    else this.alternarMusica();
  }

  protected elegir(i: number): void {
    this.suenaElClima.set(false);
    this.indice.set(i);
    if (this.sonando()) this.tocar();
    else this.alternarMusica();
  }

  protected cerrarListaSiEsAfuera(e: Event): void {
    if (this.lista() && !(e.target as Element).closest('.pl__radio')) this.lista.set(false);
  }

  /** A sound of what she does, when there is sound. Not ready yet, it keeps quiet: no synthesized one. */
  private suena(cual: EfectoGrabado): void {
    // Not a dependency of the effect that asks for it: turning the sound on must not replay it.
    untracked(() => tocarEfecto(cual));
  }

  private tocar(): void {
    precargarEfectos();
    clearTimeout(this.siguiente);
    this.musica?.apagar(0.8);
    const salida = () => sonido().salidaDeMusica();
    const tema = this.tema();
    this.soltarLaPestana ??= sonido().seguirConLaPestanaOculta();
    this.sonando.set(true);
    this.mostrarControles();
    if ('direccion' in tema) {
      this.musica = tocarEnLinea(salida, { ...tema, volumen: VOLUMEN }, 0.8, () => {
        this.temaDelClima.set(LO_FI);
        this.tocar();
      });
      return;
    }
    const { ruta, desde, hasta } = tema;
    this.musica = tocarGrabada(salida, { ruta, desde, hasta, volumen: VOLUMEN }, 0.8);
    // The weather's goes on for as long as it lasts.
    if (this.suenaElClima()) return;
    this.siguiente = setTimeout(() => this.cambiarTema(1), (hasta - desde) * VUELTAS * 1000);
  }

  private callar(): void {
    clearTimeout(this.siguiente);
    this.musica?.apagar(0.6);
    this.musica = null;
    this.soltarLaPestana?.();
    this.soltarLaPestana = null;
    this.sonando.set(false);
  }

  /** The controls leave when nobody moves: what is left is the planet. */
  protected mostrarControles(): void {
    this.escondido.set(false);
    clearTimeout(this.esconder);
    // With the list open somebody is choosing: nothing leaves.
    this.esconder = setTimeout(
      () => this.escondido.set(this.sonando() && !this.lista()),
      QUIETO_MS,
    );
  }
}
