import {
  ApplicationRef,
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  EnvironmentInjector,
  ErrorHandler,
  Injector,
  Provider,
  TemplateRef,
  Type,
  afterNextRender,
  createComponent,
  createEnvironmentInjector,
  inject,
  isDevMode,
  computed,
  effect,
  signal,
  untracked,
  viewChild,
} from '@angular/core';
import { Location, NgTemplateOutlet } from '@angular/common';
import { Router, RouterLink } from '@angular/router';

import { MascotaVivaComponent } from '../components-draw/mascota-viva/mascota-viva.component';
import type { Expresion } from '../components-draw/mascota-viva/expresiones';
import {
  LUZ_DE,
  NAVE_DEL_VIAJE,
  type LineaDelViaje,
  type QuienDelViaje,
} from '../components-draw/tripulacion/quien-del-viaje';
// The crew brings GSAP: it is queried by its name, so all of it stays in its deferred chunk.
import { TripulacionComponent } from '../components-draw/tripulacion/tripulacion.component';
import { LugarDeLaTripulacionComponent } from '../components-draw/tripulacion/lugar-de-la-tripulacion.component';
import { RetratoDeNaveComponent } from '../components-draw/tripulacion/retrato-de-nave.component';
import { RemacheComponent } from '../components-draw/remache/remache.component';
import { acentoDe } from './cinematicas/escenas/acentos';
import {
  conGuiaDeAngie,
  guionDe,
  idDeLineaDelViaje,
  type LineaDeLaHoja,
  type MomentoDeLaPagina,
  type QuienDeLaHoja,
} from './guion-del-viaje';
import {
  manoALaVista,
  siguienteDeLaGuia,
  type EventoDeLaGuia,
  type ObjetivoDeLaPagina,
} from './guia-del-viaje';
import { GUIA_DE_LA_PAGINA } from '../components-atom/guia-de-la-pagina/guia-de-la-pagina';
import {
  ManoGuiaComponent,
  type Punta,
} from '../signals/level-0-introduction/manual/mano-guia.component';
// Only for the type: the hand is queried by its name, so its code stays in its deferred chunk.
type ManoDelViaje = ManoGuiaComponent;
type HojaDelHueco = HojaDelHuecoComponent;
import {
  dondeApoya,
  mismoApoyo,
  sigueMostrando,
} from '../signals/level-0-introduction/manual/guia.logica';
import { guionDelManual, idDeLineaDelManual, type MomentoDelManual } from './guion-del-manual';
import { palabrasDeLinea } from '../libs/guion';
import { HUECO, partes } from '../libs/textos';
import { VOCES_GRABADAS } from './voces-grabadas';
import { sinMovimiento } from '../libs/muelle';
import {
  caminoDeColina,
  estrellas,
  floresDeLadera,
  initInicioAngie,
  juncos,
  letrasDelDicho,
  letrasDelTitulo,
  matasDePasto,
  TECLA_MS,
  rayosDelSol,
  type InicioAngie,
  type LuzQueLlega,
  type LuzQueSeVa,
} from './inicio-angie';
import { LO_QUE_DICE_EL_SOL, LO_QUE_RESPONDE_ANGIE } from './intercambio-del-sol';
import { LO_QUE_DECIDE, LO_QUE_PRESIENTE } from './pensamientos-de-la-colina';
import type { HuecoDelPrologo } from './operadores-del-prologo';
import type { LuzEnLaVentana } from './lore-inicial/lore-inicial';
import { PAGINAS_DEL_MANUAL, pasoEnElManual, type PaginaDelManual } from './manual-de-a-bordo';
import { HojaDelHuecoComponent } from './hoja-del-hueco/hoja-del-hueco.component';
import { PAGINA_DEL_MANUAL } from '../signals/level-0-introduction/manual/pagina-del-manual';
import { VueloDeLaNave } from '../signals/level-0-introduction/manual/vuelo-de-la-nave';
import { atributoDeEncapsulacion, vigilarEstampado } from './estampado-tardio';
import { apagarLaTele, encenderLaTele } from './tele-del-manual';
import { tocarManual } from './musica-del-manual';
import {
  momentoDelArco,
  momentoDelPrologo,
  musicaDeFondo,
  type MomentoMusical,
} from './musica-de-fondo';
import { avisoVisto, crearRadio, etiquetaDeRadio, marcarAvisoVisto } from './radio/radio';
import type { Musica } from './musica-del-presentimiento';
import { sonido } from '../libs/sonido';
import { AYUDA_DE_ANGIE } from '../components-atom/manipulable-system/manipulable-system.component';

import { signalsRoutesTree } from '../signals/signals-routes-tree';
import { type RouteItem, type SubNivelDiferido } from '../interfaces/route-item.interface';
import { initIntroTusi, type IntroTusiHandle } from './intro-tusi';
import { buildWhereQuery, parseWhereQuery } from './url-sync';
import { guardarPausaFondo, initPausaDelFondo, leerPausaFondo } from './pausa-del-fondo';
import {
  almacenDelNavegador,
  cargarPartida,
  conCinematica,
  conEstablecido,
  conPrologo,
  conPunto,
  conViaje,
  conViajePagado,
  conceptosEstablecidos,
  guardarPartida,
  PARTIDA_VACIA,
  saldoDe,
  type LugarDelViaje,
  type Partida,
} from '../libs/partida';
import { obraDe } from '../libs/la-base';
import { vestirLasNaves } from '../components-draw/tripulacion/hangar';
import { BaseComponent, type SalidaDeLaBase } from './base/base.component';
import { ContadorDeMonedasComponent } from './taller/contador-de-monedas.component';
import { TallerComponent } from './taller/taller.component';
import { CinematicaComponent } from './cinematicas/cinematica.component';
import { PUNTOS_DEL_PROLOGO } from './puntos-del-prologo';
import { despuesDelAviso, entradaDeLaHistoria, vaElLore } from './retomar';
import { medirElRecorrido } from './estadisticas-del-recorrido';
import { AvisoAuricularesComponent } from './aviso-auriculares/aviso-auriculares.component';
import { LLEGA_DE_LA_ELECCION } from './planeta/llegada';
import { PIEDRA_DE_LA_COLINA, SOMBRA_DE_LA_PIEDRA } from './piedra-de-la-colina';
import { iconoDeEfectos } from './interruptor-de-efectos';
import {
  CAPITULO_FINAL,
  CAPITULO_REVELACION,
  EPILOGO,
  type Cinematica,
} from './cinematicas/cinematica-guion';
import {
  CAPITULO_DE_CONCEPTO,
  cierraUnArco,
  conceptoDeCapitulo,
  esElFin,
  etapaDe,
  finDelViaje,
  lugarDelLink,
  paginasDeEtapa,
  siguienteEtapa,
} from './viaje';

/** The most touches "Muéstrame" makes on a page of the journey: 1/2 wraps five values. */
const TOQUES_DE_MUESTRAME = 12;

/** The color of each voice over a page: the crew's, Angie's as in the cinematics, Remache's teal. */
const LUZ_DE_LA_HOJA: Readonly<Record<QuienDeLaHoja, string>> = {
  ...LUZ_DE,
  mascota: '#f4ece0',
  remache: '#8fd3c4',
};
const NOMBRE_EN_LA_HOJA: Readonly<Record<QuienDeLaHoja, string>> = {
  cap: $localize`Capitán`,
  naveA: $localize`Nave A`,
  naveB: $localize`Nave B`,
  mascota: 'Angie',
  remache: 'Remache',
};

/** Button texts the code also sets, besides the template. */
const SIGUIENTE_PAGINA = $localize`Siguiente página`;
const SEGUIR_EL_VIAJE = $localize`Seguir el viaje`;

/** Cuánto dura el "¿seguro?" de "Empezar de cero" antes de volver a su estado normal. */
const CONFIRMACION_DE_BORRADO_MS = 4000;
/** A double click asked and answered in one gesture: the game was gone before the question was read. */
const PREGUNTA_SIN_LEER_MS = 600;
/** How long the radio hint waits after the manual's music starts, and how long it stays, in ms. */
const ESPERA_AVISO_DE_RADIO_MS = 1800;
const AVISO_DE_RADIO_MS = 7000;
/** The music that plays while the prologue is on screen: its radio lives in the prologue's HUD. */
const MOMENTOS_DEL_PROLOGO: ReadonlySet<MomentoMusical> = new Set([
  'casa',
  'anomalia',
  'manual',
  'caos',
  'voz',
  'armonia',
]);

/**
 * Qué libro muestra la hoja: su nombre, cómo se cierra y desde qué número cuenta sus leyes. Una
 * etapa del viaje dice además su concepto, para anotar lo resuelto, y lleva la pista de Angie: ya
 * pactaron, y desde ahí ella enseña.
 */
interface Libro {
  readonly nombre: string;
  /** Lo que dice el botón de la última página: adónde sigue la historia. */
  readonly sigue: string;
  readonly primeraLey: number;
  readonly concepto?: number;
  readonly ayuda?: boolean;
}
const MANUAL: Libro = {
  nombre: $localize`Manual de a bordo`,
  sigue: $localize`Seguir la historia`,
  primeraLey: 1,
};
const SIGNAL_SPACE: Libro = {
  nombre: 'Signal Space',
  sigue: $localize`Seguir`,
  primeraLey: PAGINAS_DEL_MANUAL.length + 1,
};

/**
 * `?prologo=<id de línea>` (solo en dev) se lee al cargar el módulo: para cuando el prólogo
 * arranca, el viaje puede haber reescrito la barra y el parámetro ya no estar.
 */
const PROLOGO_PEDIDO =
  typeof location === 'undefined' ? null : new URLSearchParams(location.search).get('prologo');

/**
 * `?lore=<ms>` (dev only) opens the opening lore at that millisecond, without the hill, to review a
 * shot; with `&quieto` the frame stays still. Read on load, like `?prologo=`.
 */
const LORE_PEDIDO = ((): { desde: number; congelado: boolean } | null => {
  if (typeof location === 'undefined') return null;
  const q = new URLSearchParams(location.search);
  const ms = q.get('lore');
  return ms === null ? null : { desde: Number(ms) || 0, congelado: q.has('quieto') };
})();

/**
 * A moment when building something big does not stutter what is on screen: once the tap that
 * started the farewell has settled, the next time the page is idle (a second at most).
 */
function momentoQuieto(): Promise<void> {
  return new Promise((listo) =>
    setTimeout(() => {
      if ('requestIdleCallback' in window) requestIdleCallback(() => listo(), { timeout: 1000 });
      else listo();
    }, 600),
  );
}

/** The cinematic whose last frame closes the story: the last one of the epilogue. */
const ULTIMO_CUADRO = EPILOGO[EPILOGO.length - 1];

function esDelEpilogo(capitulo: number): boolean {
  return (EPILOGO as readonly number[]).includes(capitulo);
}

/**
 * Vista integrada: la historia entera en la ruta `/`. La colina, el prólogo y el viaje por los once
 * capítulos, cada uno con su cinemática y su hoja. Cada página de la hoja EMBEBE el componente REAL de
 * `/signals/level/X/sub-level/Z` (sacado de `signalsRoutesTree`).
 *
 * La colina y el prólogo son imperativos (canvas, SVG, audio); se arrancan en `afterNextRender`
 * (solo browser) y el cleanup corta rAF y listeners.
 */
@Component({
  selector: 'app-integrada-vista',
  imports: [
    NgTemplateOutlet,
    RouterLink,
    CinematicaComponent,
    MascotaVivaComponent,
    AvisoAuricularesComponent,
    HojaDelHuecoComponent,
    TripulacionComponent,
    LugarDeLaTripulacionComponent,
    RetratoDeNaveComponent,
    RemacheComponent,
    ManoGuiaComponent,
    BaseComponent,
    ContadorDeMonedasComponent,
    TallerComponent,
  ],
  templateUrl: './integrada-vista.component.html',
  styleUrls: [
    './integrada-vista.component.css',
    './intro-tusi.css',
    './inicio-angie.css',
    './prologo-anomalia.css',
    './lore-inicial/lore-inicial.css',
    './manual-de-a-bordo.css',
    './boot-fallo.css',
    './angosto.css',
    './viaje-cine.css',
    './viaje-angosto.css',
    './viaje-guia.css',
    './radio/radio.css',
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  // En `document`: un botón de la pantalla que se rehace al tocarlo deja el foco en el `body`.
  host: {
    '(document:keydown)': 'teclaDelManual($event)',
    '(document:keydown.escape)': 'dejarLaPartida()',
    '(document:pointerdown)': 'conTeclado = false',
  },
})
export class IntegradaVistaComponent {
  /**
   * The sound effects alone, for the hill's chip and the prologue's bar: both live in this template,
   * so one signal keeps them in step.
   */
  protected readonly efectos = signal(sonido().efectosActivos());
  protected readonly chispa = iconoDeEfectos;
  protected alternarEfectos(): void {
    this.efectos.set(sonido().alternarEfectos());
  }
  protected readonly textos = {
    elRecorridoNoPudoArrancar: $localize`El recorrido no pudo arrancar`,
    algoFalloAlMontarLaAnimacion: $localize`Algo falló al montar la animación del recorrido. Recargar la página suele alcanzar. Si vuelve a pasar, el detalle del error está en la consola del navegador.`,
    recargar: $localize`Recargar`,
    entrar: $localize`Entrar`,
    lasAventurasDeAngie: $localize`Las aventuras de Angie por el SignalVerso`,
    unaIntroduccionInteractiva: $localize`Una introducción interactiva a los Signals`,
    hazClickParaIniciar: $localize`Haz click para iniciar las aventuras`,
    tocaParaIniciar: $localize`Toca para iniciar las aventuras`,
    silenciarElSonidoDeLaIntro: $localize`Silenciar el sonido de la intro`,
    sonidoActivadoTocaParaSilenciar: $localize`Sonido activado · toca para silenciar`,
    efectosDeSonido: $localize`Efectos de sonido`,
    animacionesEnPausa: $localize`Animaciones en pausa · toca para reanudar`,
    animacionesActivas: $localize`Animaciones activas · toca para pausar`,
    emisoraTocaParaCambiar: (emisora: string) => $localize`${emisora}:emisora: · toca para cambiar`,
    borrarTodoOtraVez: $localize`¿Borrar todo? Toca otra vez`,
    empezarDeCero: $localize`Empezar de cero`,
    laIaSeQuedaConLaTierra: $localize`Cinemática: la IA se queda con la Tierra y los programadores se van a vivir en una flota`,
    saltar: $localize`Saltar`,
    cuatroNavesVuelvenACasa: $localize`Prólogo animado: cuatro naves vuelven a casa, una anomalía se traga a tres, y del otro lado lo que parecía caos es un patrón con orden`,
    adelantarElDialogo: $localize`Adelantar el diálogo`,
    saltarEsteArreglo: $localize`Saltar este arreglo`,
    pausa: $localize`Pausa`,
    sonidoSi: $localize`Sonido: sí`,
    hazClickEnLaRadio: $localize`Haz click en la radio para cambiar la música`,
    tocaLaRadio: $localize`Toca la radio para cambiar la música`,
    pantallaCompleta: $localize`Pantalla completa`,
    irAlInicioPartidaGuardada: $localize`Ir al inicio: tu partida queda guardada`,
    practica: $localize`Practica`,
    masAbajo: $localize`más abajo ↓`,
    angieRepiteLoQueDijo: $localize`Angie: repite lo que dijo`,
    muestrame: partes($localize`${HUECO}:flecha: Muéstrame`),
    paginaDeTotal: (pagina: number, total: number) =>
      $localize`${pagina}:pagina: de ${total}:total:`,
    paginasDelManual: $localize`Páginas del manual`,
    anterior: $localize`← Anterior`,
    siguientePagina: SIGUIENTE_PAGINA,
    seguroSeBorraTodo: $localize`¿Seguro? Se borra todo`,
    volver: $localize`Volver`,
    seguirElViaje: SEGUIR_EL_VIAJE,
  };
  private readonly host = inject(ElementRef<HTMLElement>).nativeElement as HTMLElement;
  private readonly destroyRef = inject(DestroyRef);
  private readonly env = inject(EnvironmentInjector);
  private readonly injector = inject(Injector);
  private readonly appRef = inject(ApplicationRef);
  private readonly location = inject(Location);
  private readonly errorHandler = inject(ErrorHandler);
  // Por nombre: la pantalla de inicio tiene su propia Angie, y la primera del template no es esta.
  private readonly guia = viewChild('guia', { read: MascotaVivaComponent });
  /** La de la colina: la escena la lleva hasta el borde, y el paso y la pose los pone ella. */
  private readonly angieInicio = viewChild('angieInicio', { read: MascotaVivaComponent });
  private readonly angieEnElPrologo = viewChild('angieEnElPrologo', { read: MascotaVivaComponent });

  /** La escena de la colina, para que el aviso le avise cuando se va. */
  private inicio: InicioAngie | null = null;
  /** La pantalla de inicio, para entrar sin la colina cuando hay dónde retomar. */
  private landing: IntroTusiHandle | null = null;

  /** The hill shows again under the notice's clouds: at night, still without Angie. */
  protected anochecerLaColina(): void {
    this.medicion.alPasarElAviso();
    this.inicio?.anochecer();
  }

  /** The light touched the stone: Angie comes back out of it and the sun rises. */
  protected aterrizarEnLaColina(luz: LuzQueLlega): void {
    this.inicio?.aterrizar(luz);
  }

  /**
   * Angie is on the hill and the day came: the title comes in and its music starts. Even if they
   * chose no sound: the music waits silent, and if they turn it on on the hill, it plays there.
   */
  protected alLlegarALaColina(): void {
    this.inicio?.revelar();
    this.recuperarElFoco('.ini__foco');
  }

  /** What they last played with: given by a script, the focus also draws its ring for the mouse. */
  protected conTeclado = false;
  /**
   * A screen that leaves takes the focus with it, and with the keyboard the next Tab started over from
   * the top of the page: it goes to the one thing to do on the screen that takes its place. If the
   * focus is already on something in use, it stays there.
   */
  private recuperarElFoco(selector: string): void {
    if (!this.conTeclado) return;
    const conFoco = this.host.ownerDocument.activeElement;
    if (conFoco && conFoco !== this.host.ownerDocument.body && !conFoco.closest('[inert]')) return;
    this.host.querySelector<HTMLElement>(selector)?.focus({ preventScroll: true });
  }

  /** Con una partida para retomar, el aviso no lleva a la colina: sigue la historia donde quedó. */
  protected readonly retomaDespuesDelAviso = computed(() => {
    const { punto, prologo } = this.partida();
    return despuesDelAviso(punto, PUNTOS_DEL_PROLOGO, prologo) !== 'colina';
  });

  protected retomarDondeQuedo(): void {
    this.medicion.alPasarElAviso();
    this.angieEsperando.set(false);
    this.landing?.entrarSinDespedida();
  }

  private readonly router = inject(Router);

  /** They chose the music: the planet's screen takes over the notice's, in the same picture. */
  protected irAlPlaneta(): void {
    void this.router.navigateByUrl('/music', { info: LLEGA_DE_LA_ELECCION });
  }

  /** El título, la bajada y el llamado de la colina, en letras: entran y se mueven de a una. */
  protected readonly titulo = letrasDelTitulo(
    [$localize`Las aventuras de Angie`, $localize`por el SignalVerso`],
    // The word in Angie's colour, translated with the title so it is found in either language.
    new Set([$localize`:name of the world in the title:SignalVerso`]),
  );
  protected readonly bajada = letrasDelTitulo([
    $localize`Una introducción interactiva a los Signals`,
  ])[0];
  protected readonly llamado = letrasDelTitulo([
    $localize`Haz click para iniciar las aventuras`,
  ])[0];
  /** En una pantalla táctil no hay click: se toca. El CSS muestra la que corresponde. */
  protected readonly llamadoTactil = letrasDelTitulo([
    $localize`Toca para iniciar las aventuras`,
  ])[0];

  /** Lo que se dicen el sol y Angie y lo que ella piensa, en letras: los globos se escriben de a una. */
  protected readonly intercambio = {
    sol: letrasDelDicho(LO_QUE_DICE_EL_SOL),
    angie: letrasDelDicho(LO_QUE_RESPONDE_ANGIE),
    /** Los dos pensamientos en la misma nube, en el orden en que los piensa. */
    piensa: [letrasDelDicho(LO_QUE_PRESIENTE), letrasDelDicho(LO_QUE_DECIDE)],
  };
  protected readonly tecla = `${TECLA_MS}ms`;

  /** Angie en la colina se mueve sola hasta que la despedida la desarma: ahí manda la salida. */
  protected readonly angieEsperando = signal(true);
  /** Angie del prólogo: tiene vida propia solo mientras está en escena y la escena corre. */
  protected readonly angiePrologo = signal(false);
  protected readonly caraEnElPrologo = signal<Expresion>('neutral');

  /** El paisaje de la pantalla de inicio. Con semilla: la misma mañana en cada visita. */
  protected readonly paisaje = {
    colina: caminoDeColina(),
    rayos: rayosDelSol(),
    matas: matasDePasto(11, 70),
    flores: floresDeLadera(23, 46),
    juncosIzq: juncos(31, 9, -1),
    juncosDer: juncos(47, 9, 1),
    estrellas: estrellas(59, 70),
    piedra: PIEDRA_DE_LA_COLINA,
    sombraDeLaPiedra: SOMBRA_DE_LA_PIEDRA,
  };

  /** Las pantallas de cada concepto (del árbol de conceptos): son las páginas de su etapa. */
  private readonly subComponents: RouteItem[][] = signalsRoutesTree.map(
    (lvl) => lvl.subLevels ?? [],
  );

  /**
   * El boot falló. La colina y el prólogo son imperativos: sin esto, cualquier excepción en el
   * arranque deja al usuario mirando una pantalla muerta, sin mensaje y sin forma de saber que hay
   * algo roto. Angular no puede renderizar un fallback que nadie declaró.
   */
  readonly bootFallo = signal(false);

  /** La cinemática en pantalla, si hay una. */
  protected readonly cinematica = signal<Cinematica | null>(null);
  protected readonly cinematicaCompleta = signal(false);
  /**
   * Lo establecido, por número de capítulo, para el final, que dibuja los doce átomos de antes. El 0
   * (la Introducción) va siempre: ya no es un concepto del viaje, lo cuenta la historia.
   */
  protected readonly capitulosHechos = computed(() => [
    0,
    ...[...conceptosEstablecidos(this.partida())].map((c) => CAPITULO_DE_CONCEPTO[c]),
  ]);

  protected readonly partida = signal<Partida>(PARTIDA_VACIA);
  private readonly almacen = almacenDelNavegador();
  private readonly medicion = medirElRecorrido(this.host.ownerDocument, this.almacen);
  private cerrarPrologo: (() => void) | null = null;
  private cerrarLore: (() => void) | null = null;
  /** Atributo de encapsulación que se estampa en lo que las páginas montan a mano (ver `arrancar`). */
  private enc: string | null = null;

  /**
   * La pausa de la vida de fondo, elegida en la colina. Se recuerda entre visitas; el frenado de
   * las animaciones lo hace `pausa-del-fondo`, que arranca con la vista.
   */
  protected readonly pausaFondo = signal(leerPausaFondo(almacenDelNavegador()));
  private pausaDelFondo: { aplicar: (pausa: boolean) => void } | null = null;

  protected alternarPausa(): void {
    this.pausaFondo.update((p) => !p);
    guardarPausaFondo(this.almacen, this.pausaFondo());
    this.pausaDelFondo?.aplicar(this.pausaFondo());
  }

  /**
   * The hill is covered while the journey takes the whole screen: a cinematic, the sheet of a stage,
   * the base or the workshop. Covered, it stops drawing, sounding and animating: under an opaque layer
   * it kept repainting, and with little GPU memory what was above it lost tiles. The prologue does not
   * cover it: it lives inside.
   */
  protected readonly colinaTapada = computed(
    () =>
      this.cinematica() !== null ||
      this.paginaSuelta() !== null ||
      this.enLaBase() !== null ||
      this.telon() ||
      this.tallerAbierto(),
  );
  /** Angie's radio: each bar draws its button and they all change the same music (ADR 0032). */
  protected readonly radio = crearRadio();
  protected readonly etiquetaDeRadio = etiquetaDeRadio;
  /**
   * The first time the manual's music plays, a bubble under the radio says what it is for. It is
   * spent only if it was on screen until the end, or if the radio was touched: with the tab hidden it
   * comes back next time.
   */
  protected readonly avisoDeRadio = signal(false);
  private readonly radioEnElManual = computed(() => this.radio.enLaRadio()?.momento === 'manual');
  private readonly avisarDeLaRadio = effect((onCleanup) => {
    if (!this.radioEnElManual() || avisoVisto(this.almacen)) return;
    let ocultar: ReturnType<typeof setTimeout> | undefined;
    // The music starts while the ship's screen is still switching on: the bubble waits for the page.
    const mostrar = setTimeout(() => {
      this.avisoDeRadio.set(true);
      ocultar = setTimeout(() => {
        if (document.visibilityState === 'visible') marcarAvisoVisto(this.almacen);
        this.avisoDeRadio.set(false);
      }, AVISO_DE_RADIO_MS);
    }, ESPERA_AVISO_DE_RADIO_MS);
    onCleanup(() => {
      clearTimeout(mostrar);
      clearTimeout(ocultar);
      this.avisoDeRadio.set(false);
    });
  });
  protected enElPrologo(momento: MomentoMusical): boolean {
    return MOMENTOS_DEL_PROLOGO.has(momento);
  }
  protected cambiarEmisora(): void {
    if (this.avisoDeRadio()) marcarAvisoVisto(this.almacen);
    this.avisoDeRadio.set(false);
    this.radio.cambiar();
  }

  private readonly avisarALaColina = effect(() => {
    const tapada = this.colinaTapada();
    untracked(() => this.landing?.setVisible(!tapada));
  });

  /**
   * Los guiones de las trece cinemáticas se piden recién cuando hacen falta (al llegar a un
   * capítulo): en el bundle inicial eran 12 kB de texto que casi nadie lee en el primer segundo. Se
   * piden una sola vez.
   */
  private datosCinematicas: Promise<typeof import('./cinematicas/cinematicas-datos')> | null = null;
  private cargarDatosCinematicas(): Promise<typeof import('./cinematicas/cinematicas-datos')> {
    this.datosCinematicas ??= import('./cinematicas/cinematicas-datos');
    return this.datosCinematicas;
  }

  /**
   * El minijuego de operadores del prólogo. The engine stops the story on each captain's order
   * and asks `jugarOperadores` for that one gap; this shows its sheet and resolves when it is
   * solved or skipped, and the story goes on to the crew's next lines. Nunca traba: cada hueco se
   * puede saltear (ADR 0002). Los huecos llegan desde el motor, que carga diferido: en el bundle
   * inicial no los necesita nadie.
   */
  protected readonly huecos = signal<readonly HuecoDelPrologo[]>([]);
  protected readonly hueco = signal<number | null>(null);
  protected readonly hojaDelHueco = viewChild<HojaDelHueco>('hojaDelHueco');
  protected readonly huecoActual = computed(() => {
    const i = this.hueco();
    return i === null ? null : (this.huecos()[i] ?? null);
  });
  private avisarArreglo: ((nave: number, operador: string) => void) | null = null;
  private terminarOperadores: (() => void) | null = null;
  /** The pause between a healthy gap and the story going on, to see the ship fire. */
  private respiroHueco: ReturnType<typeof setTimeout> | null = null;
  /** Mientras dura ese respiro la hoja se aparta: el disparo es el único aviso del acierto. */
  protected readonly disparando = signal(false);

  private jugarOperadores(
    huecos: readonly HuecoDelPrologo[],
    cual: number,
    alArreglar: (nave: number, operador: string) => void,
  ): Promise<void> {
    return new Promise((listo) => {
      this.huecos.set(huecos);
      this.avisarArreglo = alArreglar;
      this.terminarOperadores = () => {
        this.cortarRespiro();
        this.hueco.set(null);
        this.avisarArreglo = null;
        this.terminarOperadores = null;
        listo();
      };
      this.hueco.set(cual);
    });
  }

  /** Sin cartel de acierto (ADR 0002): la respuesta es la nave que dispara su operador. */
  protected alArreglarHueco(e: Event): void {
    e.stopPropagation();
    const h = this.huecoActual();
    if (!h || this.respiroHueco) return;
    this.avisarArreglo?.(h.nave, h.operador);
    this.disparando.set(true);
    this.respiroHueco = setTimeout(() => this.cerrarHueco(), 1400);
  }

  /** Solved or skipped, the sheet closes and the story goes on to the next lines. */
  protected cerrarHueco(): void {
    this.terminarOperadores?.();
  }

  private cortarRespiro(): void {
    if (this.respiroHueco) clearTimeout(this.respiroHueco);
    this.respiroHueco = null;
    this.disparando.set(false);
  }

  /**
   * El manual de a bordo del prólogo. El motor frena la historia con la orden del capitán ya
   * leída y pide `leerManual`; esto muestra una página por vez y resuelve después de la última. Se
   * lee a modo de estudio: se puede volver atrás, y "Siguiente" aparece con la página cumplida (ADR
   * 0014). No se cierra: es la pantalla de la nave, y la historia sigue al terminarla.
   *
   * La misma hoja es la de cada etapa del viaje, que va suelta, afuera del escenario. En el prólogo
   * va adentro de él, porque la pantalla completa es la del prólogo y lo que queda afuera no se ve.
   */
  protected readonly paginas = signal<readonly PaginaDelManual[]>([]);
  protected readonly pagina = signal<number | null>(null);
  protected readonly manualSuelto = signal(false);
  protected readonly paginaActual = computed(() => {
    const i = this.pagina();
    return i === null ? null : (this.paginas()[i] ?? null);
  });
  protected readonly paginaEnElPrologo = computed(() =>
    this.manualSuelto() ? null : this.paginaActual(),
  );
  protected readonly paginaSuelta = computed(() =>
    this.manualSuelto() ? this.paginaActual() : null,
  );
  /**
   * Las páginas del libro que ya se cumplieron. Recién cumplida, una página deja seguir; y queda
   * cumplida: volver a ella no obliga a hacerla de nuevo. Una etapa del viaje no se traba.
   */
  private readonly cumplidas = signal<ReadonlySet<string>>(new Set());
  protected readonly puedeSeguir = computed(() => {
    const id = this.paginaActual()?.id;
    return this.libro().concepto !== undefined || (id !== undefined && this.cumplidas().has(id));
  });
  /** Mientras la pantalla se apaga, los botones de página ya no hacen nada. */
  private apagandose = false;
  private readonly hojaDelManual = viewChild<ElementRef<HTMLElement>>('hojaDelManual');
  private readonly pantallaDelManual = viewChild<ElementRef<HTMLElement>>('pantallaDelManual');
  private readonly cuerpoDelManual = viewChild<ElementRef<HTMLElement>>('cuerpoDelManual');
  private readonly marcasDelLibro = viewChild.required<TemplateRef<unknown>>('marcasDelLibro');
  private readonly pieDelLibro = viewChild.required<TemplateRef<unknown>>('pieDelLibro');
  /** La página que se veía antes: dice para qué lado se da vuelta la hoja. */
  private paginaPrevia: number | null = null;
  /** Deja la hoja: `true` si se leyó hasta el final, `false` si se salió antes. */
  private terminarManual: ((completo: boolean) => void) | null = null;
  /** Cada página que se abre, para que el viaje guarde dónde quedó. */
  private alAbrirPagina: ((i: number) => void) | null = null;
  /** En el prólogo, la escena de atrás deja de dibujarse mientras la pantalla la tapa. */
  private alTaparLaEscena: ((tapada: boolean) => void) | null = null;
  /** La música para estudiar suena con el manual abierto, en la historia y suelto. */
  private musicaDelManual: Musica | null = null;
  /**
   * La misma hoja sirve para el árbol que Angie muestra en Signal Space: es una página más del libro
   * de leyes, la sexta, pero ya no es el manual de la nave.
   */
  protected readonly libro = signal<Libro>(MANUAL);

  /**
   * La etapa del viaje en la estética de las cinemáticas: la tripulación en el cielo, su objeto de
   * mundo y la caja de diálogo abajo. Cada página es un momento de la historia: al llegar dicen qué
   * encontraron, al resolver qué entendieron, y para pasar de página se van volando.
   */
  private readonly tripulacion = viewChild<TripulacionComponent>('tripulacion');
  /**
   * The crew's chunk gets here after the page and its first line: the ships fly in instead of popping
   * up, and whoever has the word says it again, because the first time there was nobody to hear it.
   */
  private readonly alAparecerLaTripulacion = effect(() => {
    const tripulacion = this.tripulacion();
    if (!tripulacion) return;
    tripulacion.llegar();
    const quien = untracked(this.lineaDeEtapa)?.quien;
    if (quien) tripulacion.hablar(quien as QuienDelViaje);
  });
  protected readonly capituloDeEtapa = computed(() => {
    const concepto = this.libro().concepto;
    return concepto === undefined ? 0 : (CAPITULO_DE_CONCEPTO[concepto] ?? 0);
  });
  protected readonly acentoDeEtapa = computed(() => acentoDe(this.capituloDeEtapa()));
  /**
   * The line on the sheet, with how many times something was said on it: Angie repeats a line word
   * for word when tapped, and the box tracks by that count so the words come in again.
   */
  protected readonly lineaDeEtapa = signal<(LineaDeLaHoja & { readonly vez: number }) | null>(null);
  private vecesDicho = 0;
  protected readonly palabrasDeLinea = palabrasDeLinea;
  protected readonly naveDe = (quien: QuienDeLaHoja): number =>
    NAVE_DEL_VIAJE[quien as QuienDelViaje] ?? 0;
  protected readonly luzDe = (quien: QuienDeLaHoja): string => LUZ_DE_LA_HOJA[quien];
  protected nombreDeNave(quien: QuienDeLaHoja): string {
    return NOMBRE_EN_LA_HOJA[quien];
  }
  /** La tripulación ya salió volando: "Siguiente" no se toca dos veces. */
  private volando = false;
  private mirada: number | null = null;

  /** Con `id`, la línea suena con su voz grabada si la tiene; sin voz, se lee callada como antes. */
  private decir(linea: LineaDeLaHoja | null, id?: string): void {
    this.lineaDeEtapa.set(linea && { ...linea, vez: ++this.vecesDicho });
    // Only a ship of the crew blinks its antenna: Angie and Remache are not in the formation.
    if (linea) this.tripulacion()?.hablar(linea.quien as QuienDelViaje);
    sonido().decirGrabada((linea && id && VOCES_GRABADAS[id]?.archivo) || null);
  }

  /**
   * Angie guides the page (J9, ADR 0043): what the page says next follows what the player does, as
   * `siguienteDeLaGuia` decides. These are the state of the page on screen; a new page resets them.
   */
  protected readonly momentoDeLaHoja = signal<MomentoDeLaPagina | null>(null);
  private dichosEnLaHoja = new Set<MomentoDeLaPagina>();
  private ultimaDeAngie: MomentoDeLaPagina | null = null;
  private charlaDeLaHoja: ReturnType<typeof setTimeout> | null = null;
  /** What the page asks to touch next, told by the page itself (`guiarConLaMano`). */
  private readonly objetivoDeLaPagina = signal<ObjetivoDeLaPagina>(undefined);
  protected readonly conGuia = computed(() => {
    const id = this.paginaActual()?.id;
    return this.libro().concepto !== undefined && !!id && conGuiaDeAngie(id);
  });
  protected readonly manoDelViaje = viewChild<ManoDelViaje>('manoDelViaje');
  protected readonly puntaDelViaje = signal<Punta | null>(null);
  protected readonly mostrandoEnLaHoja = signal(false);
  protected readonly muestraLaMano = computed(
    () => this.conGuia() && manoALaVista(this.momentoDeLaHoja(), this.objetivoDeLaPagina()),
  );

  private decirEnLaHoja(momento: MomentoDeLaPagina): void {
    const id = this.paginaActual()?.id;
    const linea = id ? (guionDe(id)?.[momento] ?? null) : null;
    if (!id || !linea) return;
    const vozId = idDeLineaDelViaje(id, momento);
    this.decir(linea, vozId);
    this.momentoDeLaHoja.set(momento);
    this.dichosEnLaHoja.add(momento);
    if (linea.quien === 'mascota') this.ultimaDeAngie = momento;
    if (this.charlaDeLaHoja !== null) clearTimeout(this.charlaDeLaHoja);
    const dura = VOCES_GRABADAS[vozId]?.ms ?? 700 + palabrasDeLinea(linea.txt).length * 330;
    this.charlaDeLaHoja = setTimeout(() => {
      this.charlaDeLaHoja = null;
      this.seguirLaGuia('termino');
    }, dura + 450);
  }

  private seguirLaGuia(evento: EventoDeLaGuia): void {
    const id = this.paginaActual()?.id;
    const guion = id ? guionDe(id) : null;
    if (!guion || this.libro().concepto === undefined) return;
    const siguiente = siguienteDeLaGuia(
      guion,
      {
        momento: this.momentoDeLaHoja(),
        ultimaDeAngie: this.ultimaDeAngie,
        objetivo: this.objetivoDeLaPagina(),
        dichos: this.dichosEnLaHoja,
      },
      evento,
    );
    if (siguiente) this.decirEnLaHoja(siguiente);
  }

  private empezarLaGuia(): void {
    if (this.charlaDeLaHoja !== null) clearTimeout(this.charlaDeLaHoja);
    this.charlaDeLaHoja = null;
    this.momentoDeLaHoja.set(null);
    this.dichosEnLaHoja = new Set();
    this.ultimaDeAngie = null;
    this.objetivoDeLaPagina.set(undefined);
    this.puntaDelViaje.set(null);
    this.decirEnLaHoja('llegada');
  }

  /** Tapping Angie repeats what she said last, or says now what she was about to. */
  protected tocarAngie(): void {
    this.seguirLaGuia('toco-a-angie');
  }

  /** With nothing left to ask, Angie says what to look at; a page that came in late, she catches up. */
  private readonly alCambiarElObjetivo = effect(() => {
    const objetivo = this.objetivoDeLaPagina();
    if (objetivo === undefined) return;
    untracked(() => {
      if (objetivo === null) this.seguirLaGuia('toco-todo');
      if (this.momentoDeLaHoja() === 'llegada' && this.charlaDeLaHoja === null) {
        this.seguirLaGuia('termino');
      }
    });
  });

  /** The hand is measured after the page paints: the target may be something it just drew. */
  private readonly alMoverLaGuia = effect(() => {
    this.objetivoDeLaPagina();
    this.muestraLaMano();
    afterNextRender(() => this.medirLaMano(), { injector: this.injector });
  });

  private objetivoEnLaHoja(): HTMLElement | null {
    const selector = this.objetivoDeLaPagina();
    const pantalla = this.pantallaDelManual()?.nativeElement;
    return selector && pantalla ? pantalla.querySelector<HTMLElement>(selector) : null;
  }

  private medirLaMano(): void {
    const objetivo = this.muestraLaMano() ? this.objetivoEnLaHoja() : null;
    const marco = this.cuerpoDelManual()?.nativeElement;
    const caja = objetivo?.getBoundingClientRect();
    // A target without a box (hidden, or in a row not built yet) is not pointed at.
    if (!objetivo || !marco || !caja || caja.width === 0) {
      this.puntaDelViaje.set(null);
      return;
    }
    const punta = dondeApoya(objetivo, marco);
    if (!mismoApoyo(this.puntaDelViaje(), punta)) this.puntaDelViaje.set(punta);
  }

  /** "Muéstrame": the hand touches what the page points at, one by one, as in the manual. */
  protected async mostrarEnLaHoja(): Promise<void> {
    const mano = this.manoDelViaje();
    const marco = this.cuerpoDelManual()?.nativeElement;
    const concepto = this.libro().concepto;
    const pagina = this.pagina();
    if (this.mostrandoEnLaHoja() || !mano || !marco) return;
    if (concepto !== undefined && pagina !== null) this.medicion.alMostrar({ concepto, pagina });
    this.mostrandoEnLaHoja.set(true);
    let antes: string | null = null;
    for (let pasos = 0; ; pasos++) {
      const ahora = this.objetivoDeLaPagina() ?? null;
      const objetivo = this.objetivoEnLaHoja();
      if (!sigueMostrando(antes, ahora, pasos, TOQUES_DE_MUESTRAME) || !objetivo) break;
      const punta = dondeApoya(objetivo, marco);
      await mano.tocar(punta, () => objetivo.click());
      antes = ahora;
      await new Promise((listo) => setTimeout(listo, 320));
    }
    this.mostrandoEnLaHoja.set(false);
  }

  /** What the crew is saying over a page of the manual, in the same box as the journey. */
  protected readonly lineaDelManual = signal<LineaDelViaje | null>(null);
  private charlaDelManual: ReturnType<typeof setTimeout> | null = null;

  /**
   * The lines of a moment of the manual, one after the other: each one lasts its recorded voice, or
   * what it takes to read it, and the box goes away a while after the last one. On a phone it covers
   * the page while it talks, so it cannot stay.
   */
  private decirEnElManual(pagina: string, momento: MomentoDelManual): void {
    const lineas = guionDelManual(pagina, momento);
    if (!lineas.length) return;
    this.callarElManual();
    const decir = (k: number): void => {
      const linea = lineas[k];
      if (!linea) {
        this.charlaDelManual = setTimeout(() => this.lineaDelManual.set(null), 2600);
        return;
      }
      const voz = VOCES_GRABADAS[idDeLineaDelManual(pagina, momento, k)];
      this.lineaDelManual.set(linea);
      sonido().decirGrabada(voz?.archivo ?? null);
      const dura = voz?.ms ?? 700 + palabrasDeLinea(linea.txt).length * 330;
      this.charlaDelManual = setTimeout(() => decir(k + 1), dura + 350);
    };
    decir(0);
  }

  private callarElManual(): void {
    if (this.charlaDelManual !== null) clearTimeout(this.charlaDelManual);
    this.charlaDelManual = null;
    this.lineaDelManual.set(null);
  }

  /** Las voces del viaje se piden todas juntas al abrir la primera hoja: pesan poco y así no esperan. */
  private precargarVocesDelViaje(): void {
    sonido().precargar(
      Object.values(VOCES_GRABADAS)
        .map((v) => v.archivo)
        .filter((a) => a.startsWith('voces/viaje/')),
    );
  }

  /** Cada toque de la pantalla tiene una consecuencia en el cielo: lo miran y una se entera. */
  protected tocarLaEtapa(e: PointerEvent): void {
    this.tripulacion()?.seTocoAlgo(e.clientX, e.clientY);
    if (e.target instanceof Element && e.target.closest('app-manipulable-system')) {
      this.seguirLaGuia('toco-el-desafio');
    }
  }

  /** Con el mouse, la tripulación sigue al puntero con la mirada: un cuadro, una mirada. */
  protected mirarLaEtapa(e: PointerEvent): void {
    if (e.pointerType !== 'mouse' || this.mirada !== null || !this.tripulacion()) return;
    const { clientX, clientY } = e;
    this.mirada = requestAnimationFrame(() => {
      this.mirada = null;
      this.tripulacion()?.mirar(clientX, clientY);
    });
  }

  private leerManual(
    paginas: readonly PaginaDelManual[],
    libro: Libro = MANUAL,
    desde = 0,
    alAbrir: ((i: number) => void) | null = null,
    alTapar: ((tapada: boolean) => void) | null = null,
  ): Promise<boolean> {
    return new Promise((listo) => {
      this.libro.set(libro);
      this.paginas.set(paginas);
      this.alAbrirPagina = alAbrir;
      this.alTaparLaEscena = alTapar;
      if (paginas === PAGINAS_DEL_MANUAL) {
        this.musicaDelManual = tocarManual(() => sonido().salidaDeMusica());
      }
      this.terminarManual = (completo) => {
        this.callarMusicaDelManual(1.5);
        // El botón con el foco desaparece con la hoja: en el prólogo, el foco vuelve a su pausa y no
        // al `body`. Suelta no hay a quién volver: después de la hoja de una etapa sigue el viaje.
        if (this.manualSuelto()) this.escenarioInerte(false);
        else
          this.host.querySelector<HTMLElement>('.prologo__pause')?.focus({ preventScroll: true });
        this.pagina.set(null);
        this.terminarManual = null;
        this.alAbrirPagina = null;
        this.alTaparLaEscena = null;
        listo(completo);
      };
      this.irAPagina(Math.min(Math.max(desde, 0), paginas.length - 1));
    });
  }

  private callarMusicaDelManual(sale?: number): void {
    this.musicaDelManual?.apagar(sale);
    this.musicaDelManual = null;
  }

  private irAPagina(i: number): void {
    this.pagina.set(i);
    this.alAbrirPagina?.(i);
  }

  /**
   * Un desafío resuelto en una etapa del viaje queda en la partida, como `"concepto/página"`. El
   * desafío avisa con un evento del DOM (`sistema-establecido`) que la hoja escucha: no conoce a la
   * vista. Lo resuelto en el prólogo (el manual, el árbol) no se anota: no es una etapa.
   */
  protected alEstablecerEnLaHoja(): void {
    const concepto = this.libro().concepto;
    const i = this.pagina();
    if (concepto !== undefined && i !== null) {
      this.alEstablecer(concepto, i);
      this.tripulacion()?.festejar();
      this.seguirLaGuia('resolvio');
    }
  }

  /**
   * Las flechas de costado pasan de página, salvo adentro de la pantalla, donde pueden ser de la
   * demo. Escape no hace nada: el libro no se cierra, se sigue. Las de leer scrollean la hoja a mano: el
   * `preventDefault` frena el scroll nativo y le avisa a quien más escuche la tecla que ya se usó.
   */
  protected teclaDelManual(e: KeyboardEvent): void {
    this.conTeclado = true;
    const hoja = this.hojaDelManual()?.nativeElement;
    if (this.pagina() === null || !hoja || e.defaultPrevented) return;
    const objetivo = e.target instanceof Element ? e.target : null;
    const enLaPantalla = objetivo?.closest('.subhost');
    if (e.key === 'ArrowRight' && !enLaPantalla) void this.seguirConTeclado();
    else if (e.key === 'ArrowLeft' && !enLaPantalla) this.pasarPagina(-1);
    else {
      // En la historia, una tecla afuera de la hoja es del prólogo (la pausa, por ejemplo). Un botón
      // que se rehace al tocarlo deja el foco en el `body`: eso sigue siendo de la hoja.
      const deLaHoja = this.manualSuelto() || objetivo === document.body || hoja.contains(objetivo);
      const paso = deLaHoja ? pasoEnElManual(e, hoja.clientHeight, hoja.scrollHeight) : null;
      if (paso === null) return;
      hoja.scrollBy({ top: paso });
    }
    e.preventDefault();
  }

  /**
   * The key goes on like the page's "Siguiente" button: in the prologue's manual the ship takes off
   * first. Straight to `pasarPagina`, the ship neither left nor arrived flying on the next page.
   */
  private readonly vueloDeLaNave = inject(VueloDeLaNave);
  private async seguirConTeclado(): Promise<void> {
    const enElPrologo = this.libro().concepto === undefined;
    if (this.vueloDeLaNave.volando()) return;
    if (enElPrologo && this.puedeSeguir() && !this.apagandose && !this.volando) {
      this.volando = true;
      await this.vueloDeLaNave.despegar();
      this.volando = false;
    }
    this.pasarPagina(1);
  }

  protected pasarPagina(paso: 1 | -1): void {
    const i = this.pagina();
    if (i === null || this.apagandose || this.volando) return;
    if (paso === 1 && !this.puedeSeguir()) return;
    // En el viaje, seguir es seguir viaje: la tripulación sale volando y recién ahí se pasa de hoja.
    const tripulacion = this.libro().concepto !== undefined ? this.tripulacion() : undefined;
    if (paso === 1 && tripulacion) {
      this.volando = true;
      void tripulacion.irse().then(() => {
        this.volando = false;
        this.irDesde(i, paso);
      });
      return;
    }
    this.irDesde(i, paso);
  }

  private irDesde(i: number, paso: 1 | -1): void {
    const j = i + paso;
    if (j >= this.paginas().length) void this.dejarLaHoja(true);
    else if (j >= 0) this.irAPagina(j);
  }

  /** El libro se deja como se entró: la pantalla se apaga y la historia sigue detrás. */
  private async dejarLaHoja(completo: boolean): Promise<void> {
    const hoja = this.hojaDelManual()?.nativeElement;
    if (hoja && this.libro().concepto === undefined) {
      this.apagandose = true;
      await apagarLaTele(hoja, () => this.alTaparLaEscena?.(false)).catch(() => undefined);
      this.apagandose = false;
    }
    this.terminarManual?.(completo);
  }

  /**
   * Cada página monta la pantalla REAL en el `.subhost` de la hoja, con el estampado y la
   * armonización de los demos embebidos (`.card--dissolve` en styles.css).
   */
  private readonly montarPagina = effect((onCleanup) => {
    const pagina = this.paginaActual();
    const host = this.pantallaDelManual()?.nativeElement;
    const hoja = this.hojaDelManual()?.nativeElement;
    if (!pagina || !host || !hoja) {
      this.paginaPrevia = null;
      return;
    }
    const i = this.pagina()!;
    const siguiente = this.paginas()[i + 1];
    const previa = this.paginaPrevia;
    this.paginaPrevia = i;
    // La primera página del libro entra prendiendo la pantalla, cuando ya está montada.
    const tele =
      previa === null && this.libro().concepto === undefined
        ? encenderLaTele(
            hoja,
            this.manualSuelto() ? null : this.host.querySelector('.prologo__escena'),
            () => this.alTaparLaEscena?.(true),
          )
        : null;
    // En el prólogo Angie todavía no interviene: los desafíos de las páginas van sin su pista.
    const montada = this.montarDiferido(
      host,
      pagina.cargar,
      [
        { provide: AYUDA_DE_ANGIE, useValue: this.libro().ayuda ?? false },
        { provide: GUIA_DE_LA_PAGINA, useValue: this.objetivoDeLaPagina },
        {
          provide: PAGINA_DEL_MANUAL,
          useValue: {
            numero: this.libro().primeraLey + i,
            ley: pagina.ley,
            enLaNave: pagina.enLaNave,
            ...(this.libro().concepto === undefined
              ? {
                  marcas: this.marcasDelLibro(),
                  pie: this.pieDelLibro(),
                  alCumplir: () => {
                    this.cumplidas.update((c) => new Set(c).add(pagina.id));
                    // What was still to be said is about the mistake, and it is already fixed.
                    this.callarElManual();
                  },
                  pasar: (paso: 1 | -1) => this.pasarPagina(paso),
                  atras: () => (i > 0 ? $localize`Anterior` : null),
                  decir: (momento: MomentoDelManual) => this.decirEnElManual(pagina.id, momento),
                  siguiente: () =>
                    !this.puedeSeguir()
                      ? null
                      : i + 1 < this.paginas().length
                        ? SIGUIENTE_PAGINA
                        : this.libro().sigue,
                }
              : {}),
          },
        },
      ],
      () => {
        tele?.prender();
        // Con la página a la vista se pide la que sigue: pasar de página no espera a la red.
        void siguiente?.cargar().catch(() => undefined);
      },
    );
    const vigia = this.enc ? vigilarEstampado(host, this.enc) : null;
    // The page grows and moves as it is touched, and the hand follows its target.
    const cuerpoDeLaHoja = this.cuerpoDelManual()?.nativeElement;
    const observador = new ResizeObserver(() => this.medirLaMano());
    if (cuerpoDeLaHoja) observador.observe(cuerpoDeLaHoja);
    // Cada página arranca arriba, y el foco va a la hoja: con teclado, se lee sin buscarla.
    hoja.scrollTop = 0;
    hoja.focus({ preventScroll: true });
    const cuerpo = this.cuerpoDelManual()?.nativeElement;
    if (previa !== null && previa !== i && cuerpo) this.darVueltaLaHoja(i > previa, cuerpo);
    if (this.libro().concepto !== undefined) {
      untracked(() => {
        this.precargarVocesDelViaje();
        this.empezarLaGuia();
        // Llegan volando a la página nueva: venían de irse por la derecha.
        if (previa !== null && i > previa) this.tripulacion()?.llegar();
      });
    }
    onCleanup(() => {
      this.callarElManual();
      observador.disconnect();
      if (this.charlaDeLaHoja !== null) clearTimeout(this.charlaDeLaHoja);
      this.charlaDeLaHoja = null;
      tele?.cancelar();
      vigia?.();
      montada.dispose();
    });
  });

  /**
   * Pasar de página se ve: la página nueva entra deslizándose desde el lado al que se va, con su
   * título. Sin animación, la pantalla nueva reemplazaba a la vieja de golpe y no se notaba que había
   * cambiado. Antes giraba una hoja de papel desde el lomo, pero la hoja ya no es de papel: sobre el
   * cielo, el papel girando de borde a borde se veía como un fogonazo blanco.
   */
  private darVueltaLaHoja(adelante: boolean, cuerpo: HTMLElement): void {
    if (sinMovimiento()) return;
    cuerpo.animate(
      [
        { opacity: 0, translate: `${adelante ? 48 : -48}px 0` },
        { opacity: 1, translate: '0 0' },
      ],
      { duration: 420, easing: 'cubic-bezier(0.22, 1, 0.36, 1)', fill: 'backwards' },
    );
  }

  /**
   * The prologue is requested only when entering, after the hill: 25 kB of scene that nobody sees in
   * the first second. Each request invalidates the previous one, so a late old request does not
   * mount a second prologue. If the chunk never arrives (network down halfway), it goes on as if it
   * had been skipped: staying in the night with nothing would be worse than missing the scene.
   */
  private pedidoPrologo = 0;
  private abrirPrologo(
    alTerminar: () => void,
    historia: {
      desde: string | null;
      alPasarPunto: (linea: string) => void;
      trasElLore?: boolean;
    } | null = null,
  ): void {
    this.cerrarPrologo?.();
    this.cerrarPrologo = null;
    const pedido = ++this.pedidoPrologo;
    import('./prologo-anomalia').then(
      ({ initPrologoAnomalia }) => {
        if (pedido !== this.pedidoPrologo) return;
        // La primera página del manual se pide ya: cuando el capitán lo abre, la pantalla se prende
        // con ella montada, y no queda negra mientras llega.
        PAGINAS_DEL_MANUAL[0]?.cargar().catch(() => undefined);
        this.cerrarPrologo = initPrologoAnomalia(this.host, {
          // Saltar la intro en pleno minijuego también lo cierra.
          alTerminar: () => {
            this.terminarOperadores?.();
            this.terminarManual?.(false);
            alTerminar();
          },
          operadores: (huecos, cual, alArreglar) => this.jugarOperadores(huecos, cual, alArreglar),
          manual: async (paginas, alTapar) =>
            void (await this.leerManual(paginas, MANUAL, 0, null, alTapar)),
          arbol: async (pagina, alTapar) =>
            void (await this.leerManual([pagina], SIGNAL_SPACE, 0, null, alTapar)),
          alCambiarMascota: (viva) => this.angiePrologo.set(viva),
          alCambiarCara: (cara) => this.caraEnElPrologo.set(cara),
          alMirar: (x, y) => this.angieEnElPrologo()?.mirar(x, y, 850),
          // The journey always follows, and the landing underneath stopped being part of the story.
          fondoDelViaje: true,
          desde: (isDevMode() ? PROLOGO_PEDIDO : null) ?? historia?.desde ?? null,
          alPasarPunto: historia?.alPasarPunto,
          trasElLore: historia?.trasElLore,
          alDecirLinea: (linea) => {
            const momento = momentoDelPrologo(linea);
            if (momento) musicaDeFondo().tocar(momento);
          },
        });
        this.cuandoSeVeaElPrologo(() => this.recuperarElFoco('.prologo__pause'));
      },
      (error: unknown) => {
        if (pedido !== this.pedidoPrologo) return;
        this.errorHandler.handleError(error);
        alTerminar();
      },
    );
  }

  /**
   * The opening lore, between the hill and the prologue (`docs/historia/lore-inicial.md`). Its chunk
   * comes only now, like the prologue's, which is asked for at the same time: the film ends on the
   * prologue's first frame and hides only once the prologue is on screen, so the cut has no gap. If
   * the chunk never arrives, the prologue opens as if the film had been skipped.
   */
  private pedidoLore = 0;
  /** The film built during the hill's farewell, waiting for its last flash. */
  private loreQueEspera: { traspasar: () => void; abierto: Promise<void> } | null = null;
  private abrirLore(
    abrirPrologo: (trasElLore: boolean) => void,
    dev: { desde: number; congelado: boolean } | null = null,
    luzDeLaColina: (() => LuzQueSeVa | null) | null = null,
    abrirCuando: Promise<void> | null = null,
  ): Promise<void> {
    this.cerrarLore?.();
    this.cerrarLore = null;
    const pedido = ++this.pedidoLore;
    import('./prologo-anomalia').catch(() => undefined);
    // Settles once the film is over the hill (or will not come): the hill fades only then.
    return import('./lore-inicial/lore-inicial')
      .then(async (modulo) => {
        // Built ahead, at a quiet moment of the farewell, or at once if the flash comes first.
        if (abrirCuando) await Promise.race([momentoQuieto(), abrirCuando]);
        return modulo;
      })
      .then(
        ({ initLoreInicial }) => {
          if (pedido !== this.pedidoLore) return;
          const lore = initLoreInicial(this.host, {
            desde: dev?.desde,
            congelado: dev?.congelado,
            abrirCuando: abrirCuando ?? undefined,
            luzDeEntrada: luzDeLaColina ?? undefined,
            estrellasDeEntrada: luzDeLaColina ? () => this.estrellasDeLaColina() : undefined,
            // Only a film seen to its end leaves the crew sad and the anomaly already stirring.
            alTerminar: (fin) => {
              abrirPrologo(fin === 'fin');
              this.cuandoSeVeaElPrologo(() => {
                lore.ocultar();
                lore.dispose();
                if (this.cerrarLore === cerrar) this.cerrarLore = null;
              });
            },
          });
          const cerrar = (): void => {
            lore.ocultar();
            lore.dispose();
          };
          this.cerrarLore = cerrar;
          return lore.abierto;
        },
        (error: unknown) => {
          if (pedido !== this.pedidoLore) return;
          this.errorHandler.handleError(error);
          abrirPrologo(false);
        },
      );
  }

  /**
   * The hill's stars as they look right now, in px of the window: the film keeps them in its first
   * night. Brightness counts what the twinkle and the hill's own fading leave of each one.
   */
  private estrellasDeLaColina(): LuzEnLaVentana[] {
    const colina = this.host.querySelector<HTMLElement>('.tusi__overlay');
    if (!colina) return [];
    return [...colina.querySelectorAll<HTMLElement>('.ini__estrella')].flatMap((e) => {
      const caja = e.getBoundingClientRect();
      if (caja.width <= 0) return [];
      let opacidad = 1;
      for (let x: HTMLElement | null = e; x; x = x.parentElement) {
        opacidad *= Number(getComputedStyle(x).opacity);
        if (x === colina) break;
      }
      return [
        {
          x: caja.left + caja.width / 2,
          y: caja.top + caja.height / 2,
          r: caja.width / 2,
          opacidad,
        },
      ];
    });
  }

  /** What opens the prologue where the story was left, or `null` if entering goes to the journey. */
  private abrirPrologoDeLaEntrada(): ((trasElLore?: boolean) => void) | null {
    const { punto, prologo } = this.partida();
    const entrada = entradaDeLaHistoria(punto, PUNTOS_DEL_PROLOGO, prologo);
    if (entrada.a === 'viaje') return null;
    const desde = entrada.desde;
    return (trasElLore = false): void =>
      this.abrirPrologo(
        () => {
          this.guardar(conPrologo(this.partida()));
          void this.viajar();
        },
        {
          desde,
          alPasarPunto: (linea) =>
            this.guardar(conPunto(this.partida(), { lugar: 'prologo', linea })),
          trasElLore,
        },
      );
  }

  /** Whether entering from the hill plays the opening film: only before the very beginning. */
  private vaElLoreAlEntrar(): boolean {
    const { punto, prologo } = this.partida();
    const entrada = entradaDeLaHistoria(punto, PUNTOS_DEL_PROLOGO, prologo);
    return vaElLore(entrada) && !(isDevMode() && PROLOGO_PEDIDO);
  }

  /** Waits for the prologue to be painted (or gives up after a few seconds) before running `luego`. */
  private cuandoSeVeaElPrologo(luego: () => void): void {
    const desde = performance.now();
    const mirar = (): void => {
      const prologo = this.host.querySelector<HTMLElement>('.prologo');
      const visible = prologo !== null && !prologo.hidden;
      if (visible || performance.now() - desde > 4000) {
        // One more frame: shown is not yet painted.
        requestAnimationFrame(() => luego());
        return;
      }
      requestAnimationFrame(mirar);
    };
    requestAnimationFrame(mirar);
  }

  constructor() {
    this.destroyRef.onDestroy(() => this.cortarRespiro());
    this.destroyRef.onDestroy(() => this.callarMusicaDelManual());
    this.destroyRef.onDestroy(() => musicaDeFondo().callar(0.4));
    this.destroyRef.onDestroy(() => this.medicion.detener());
    this.destroyRef.onDestroy(() => {
      // La línea que estaba sonando es de esta pantalla: no sigue hablando en la práctica.
      sonido().callar();
      if (this.confirmacionBorrado) clearTimeout(this.confirmacionBorrado);
      if (this.mirada !== null) cancelAnimationFrame(this.mirada);
    });
    afterNextRender(() => {
      try {
        this.arrancar();
      } catch (error) {
        // El diagnóstico va igual al ErrorHandler de la app (no se traga), pero la pantalla deja
        // de estar muda: el usuario ve qué pasó y puede recargar.
        this.bootFallo.set(true);
        this.errorHandler.handleError(error);
      }
    });
  }

  /** El boot es de una sola pasada: para reintentarlo hay que volver a montar todo. */
  protected recargar(): void {
    window.location.reload();
  }

  private arrancar(): void {
    // Nombre del atributo de encapsulación que Angular pone a los elementos del template: se estampa
    // en lo que las páginas montan a mano, para que el CSS scopeado les aplique.
    const escenario = this.host.querySelector('#stage');
    this.enc = escenario && atributoDeEncapsulacion(escenario);
    const subCounts = this.subComponents.map((subs) => subs.length);
    this.partida.set(cargarPartida(this.almacen, subCounts));
    vestirLasNaves(this.partida().equipo);
    this.contarMonedas();
    this.contarMonedas();
    this.medicion.alCargar(this.partida());
    // La molécula ya no existe (ADR 0019): un link `?nivel=` lleva a la misma pantalla, en la hoja
    // del viaje. Se guarda como el lugar del viaje, y el aviso sigue directo ahí (ADR 0015).
    const link = this.initialFromUrl();
    const lugarPedido = link && lugarDelLink(link.concept, link.sub, subCounts);
    if (lugarPedido)
      this.guardar(conViaje(conPunto(this.partida(), { lugar: 'viaje' }), lugarPedido));

    const pausa = initPausaDelFondo(this.host);
    this.pausaDelFondo = pausa;
    this.destroyRef.onDestroy(pausa.dispose);

    // The start screen. Tapping Entrar is the gesture the browser demands before anything may
    // sound, so the prologue that follows starts with audio already unlocked.
    //
    // Angie is seated on the stone from the start, behind the headphones notice: when she falls
    // there as light, the hill hides her until the light touches the stone (`aterrizar`).
    const inicio = initInicioAngie(this.host, {
      sentarse: (deUna) => this.angieInicio()?.sentarse(deUna),
      expresar: (cara) => this.angieInicio()?.expresar(cara),
      darCaras: (caras) => this.angieInicio()?.darCaras(caras),
      guardarLaIdea: (donde) => this.angieInicio()?.guardarLaIdea(donde),
    });
    this.inicio = inicio;
    this.destroyRef.onDestroy(() => inicio.dispose());
    const landing = initIntroTusi(this.host, {
      despedida: () => {
        this.angieEsperando.set(false);
        const conLore = this.vaElLoreAlEntrar();
        const abrirPrologo = this.abrirPrologoDeLaEntrada();
        if (conLore && abrirPrologo) {
          // Made now, hidden, while she says goodbye: on her last flash it only has to show.
          let traspasar!: () => void;
          const traspaso = new Promise<void>((ok) => (traspasar = ok));
          const abierto = this.abrirLore(
            abrirPrologo,
            null,
            () => this.inicio?.luzQueSeVa() ?? null,
            traspaso,
          );
          this.loreQueEspera = { traspasar, abierto };
        }
        return inicio.despedir({ hastaElPico: conLore });
      },
      // La preferencia de sonido se elige en el overlay del intro pero quien suena después es el
      // prólogo: viaja con el gatillo para que silenciar antes de entrar valga para los dos.
      alEntrar: () => {
        // Las luces de Angie suben a las estrellas y ahí están las naves: el comienzo es la
        // continuación de esa escena, y el viaje la continuación del comienzo. Es una sola
        // historia: entrar la sigue donde quedó (ADR 0008).
        const lore = this.loreQueEspera;
        this.loreQueEspera = null;
        if (lore) {
          lore.traspasar();
          return lore.abierto;
        }
        const abrirPrologo = this.abrirPrologoDeLaEntrada();
        if (!abrirPrologo) {
          void this.viajar();
          return undefined;
        }
        // The film comes only before the very beginning: resuming mid-prologue goes straight on.
        if (this.vaElLoreAlEntrar()) {
          return this.abrirLore(abrirPrologo, null, () => this.inicio?.luzQueSeVa() ?? null);
        }
        abrirPrologo(false);
        return undefined;
      },
    });
    this.landing = landing;
    landing.setVisible(!this.colinaTapada());
    this.destroyRef.onDestroy(landing.dispose);
    this.destroyRef.onDestroy(() => {
      // Un pedido en vuelo que llega después de desmontar no tiene dónde montarse.
      this.pedidoPrologo++;
      this.cerrarPrologo?.();
      this.pedidoLore++;
      this.cerrarLore?.();
    });
    if (isDevMode() && LORE_PEDIDO) {
      this.abrirLore(
        (trasElLore) =>
          this.abrirPrologo(() => void this.viajar(), {
            desde: null,
            alPasarPunto: () => undefined,
            trasElLore,
          }),
        LORE_PEDIDO,
      );
    }
    // Al final: frena también lo que la colina y el prólogo acaban de arrancar.
    pausa.aplicar(this.pausaFondo());
  }

  /**
   * Deep-link: lee `?nivel=X(&sub-nivel=Z)` de la URL para abrir el viaje en esa pantalla. `X` es el
   * número de capítulo, no la posición: un capítulo que ya no está en el viaje (el 0, que pasó a la
   * historia) se ignora, y manda lo guardado.
   */
  private initialFromUrl(): { concept: number; sub: number } | null {
    const link = parseWhereQuery(window.location.search);
    const concepto = link ? conceptoDeCapitulo(link.concept) : null;
    return link && concepto !== null ? { concept: concepto, sub: link.sub } : null;
  }

  protected async abrirCinematica(capitulo: number): Promise<void> {
    const { cinematicaDe } = await this.cargarDatosCinematicas();
    const cine = cinematicaDe(capitulo);
    if (!cine || this.cinematica()) return;
    this.cinematicaCompleta.set(
      conceptosEstablecidos(this.partida()).size >= this.subComponents.length,
    );
    this.escenarioInerte(true);
    this.cinematica.set(cine);
  }

  protected alTerminarCinematica(): void {
    const cine = this.cinematica();
    if (cine) this.guardar(conCinematica(this.partida(), cine.capitulo));
    this.cinematica.set(null);
    this.telon.set(false);
    this.escenarioInerte(false);
    const listo = this.alCerrarCinematica;
    this.alCerrarCinematica = null;
    // Lo que sigue (el final después de la revelación) espera a que esta salga de la pantalla: abierta
    // en el mismo tick, el `@if` nunca ve el null y reusa la instancia ya desvanecida.
    if (listo) afterNextRender(listo, { injector: this.injector });
  }

  /** Lo que espera a que la cinemática en pantalla termine: el viaje, para seguir. */
  private alCerrarCinematica: (() => void) | null = null;

  /**
   * Una cinemática que se espera hasta el final, vista o salteada con Escape: la de cada etapa, y la
   * revelación antes del final.
   */
  private async verEntera(capitulo: number): Promise<void> {
    // A chapter's cinematic already plays its arc's theme, so the music runs on into its sheet; the
    // revelation and the escape have their own, and the epilogue is the hill's (docs/sonido.md).
    musicaDeFondo().tocar(
      capitulo === CAPITULO_FINAL
        ? 'salida'
        : capitulo === CAPITULO_REVELACION
          ? 'revelacion'
          : esDelEpilogo(capitulo)
            ? 'colina'
            : momentoDelArco(etapaDe(capitulo)?.arco ?? 'I'),
    );
    await this.abrirCinematica(capitulo);
    if (this.cinematica()?.capitulo !== capitulo) {
      this.telon.set(false);
      return;
    }
    await new Promise<void>((listo) => (this.alCerrarCinematica = listo));
  }

  /**
   * El viaje: después del comienzo, cada capítulo es una etapa con su cinemática y su hoja, después
   * la revelación y el final, y al terminar la historia queda en su último cuadro. Se guarda cada
   * paso, así recargar lo sigue en el mismo lugar. La hoja no se cierra, pero nunca exige resolver
   * nada para seguir (ADR 0002, ADR 0008).
   */
  private viajando = false;
  private async viajar(): Promise<void> {
    if (this.viajando) return;
    this.viajando = true;
    const subs = this.subComponents.map((s) => s.length);
    let lugar: LugarDelViaje = this.partida().viaje ?? { concepto: 0, pagina: -1 };
    try {
      while (lugar.concepto < subs.length) {
        this.guardar(conViaje(conPunto(this.partida(), { lugar: 'viaje' }), lugar));
        this.mostrarEnLaBarra(lugar);
        const capitulo = CAPITULO_DE_CONCEPTO[lugar.concepto];
        if (lugar.pagina < 0) {
          await this.verEntera(capitulo);
          lugar = { concepto: lugar.concepto, pagina: 0 };
          continue;
        }
        await this.leerEtapa(lugar.concepto, lugar.pagina);
        const sigue = siguienteEtapa(lugar.concepto, subs);
        const volaron = await this.pasarPorLaBase(
          lugar.concepto,
          CAPITULO_DE_CONCEPTO[sigue.concepto],
        );
        if (cierraUnArco(lugar.concepto, subs)) await this.abrirElTaller();
        // Flying there told what its cinematic tells: the chapter opens on its first page.
        lugar = volaron ? { ...sigue, pagina: 0 } : sigue;
      }
      if (!esElFin(lugar, subs)) {
        // El cierre: recargar acá vuelve a la revelación, no al principio del viaje.
        this.guardar(conViaje(conPunto(this.partida(), { lugar: 'viaje' }), lugar));
        this.sacarDeLaBarra();
        await this.verEntera(CAPITULO_REVELACION);
        await this.verEntera(CAPITULO_FINAL);
        // In both branches of the ending (ADR 0041): the incomplete one stays on the hill a while
        // longer ("Todavía no." … "Sin apuro."), and then goes home too.
        for (const capitulo of EPILOGO) await this.verEntera(capitulo);
      }
      this.guardar(conViaje(conPunto(this.partida(), { lugar: 'viaje' }), finDelViaje(subs)));
      await this.mostrarElFin();
    } finally {
      this.viajando = false;
    }
  }

  /**
   * El lugar del viaje en la barra de direcciones, sin navegar: copiar el link lleva a la misma
   * página (`lugarDelLink`). La cinemática de un capítulo es el link con solo el nivel.
   */
  private mostrarEnLaBarra(lugar: LugarDelViaje): void {
    const capitulo = CAPITULO_DE_CONCEPTO[lugar.concepto] ?? -1;
    this.location.replaceState('/', buildWhereQuery(capitulo, lugar.pagina));
  }

  /**
   * El cierre (la revelación, el final y el último cuadro) no tiene link: la barra queda limpia y
   * manda la partida. Con la última página todavía escrita, el link le ganaba a la partida y recargar
   * en el último cuadro volvía a esa página y perdía el fin.
   */
  private sacarDeLaBarra(): void {
    this.location.replaceState('/', '');
  }

  /**
   * The story's last frame: the epilogue's fleet, frozen on its last line (the kid's window already
   * changed to signals), and above it the only action left, starting over. Reloading comes back here.
   */
  protected readonly enElFin = signal(false);
  private async mostrarElFin(): Promise<void> {
    this.enElFin.set(true);
    this.sacarDeLaBarra();
    // The epilogue is the hill again, all of them together: Angie's theme comes back.
    musicaDeFondo().tocar('colina');
    await this.abrirCinematica(ULTIMO_CUADRO);
  }

  /**
   * The coins on the bar, up to the last chapter closed: solving stays silent (ADR 0002), and what a
   * chapter paid is counted all together, on the next one's bar or in the workshop (ADR 0039).
   */
  protected readonly monedas = signal({ antes: 0, ahora: 0 });
  private contarMonedas(): void {
    const ahora = saldoDe(this.partida());
    this.monedas.update((m) => ({ antes: m.ahora, ahora }));
  }

  /**
   * The crew's base, when a chapter with a building closes (ADR 0045). Leaving it pays the trip to the
   * next chapter, on credit if the coins are not enough: nothing here holds the journey back.
   */
  protected readonly enLaBase = signal<{
    readonly concepto: number;
    readonly destino: number;
  } | null>(null);
  private alSalirDeLaBase: ((salida: SalidaDeLaBase) => void) | null = null;
  /** The night stays behind until the next cinematic is over: without it, a cream screen flashed. */
  protected readonly telon = signal(false);
  /** Whether they flew to the next planet by hand, with the lines of its cinematic on the way. */
  private async pasarPorLaBase(concepto: number, destino: number | undefined): Promise<boolean> {
    if (!obraDe(concepto) || destino === undefined) return false;
    this.contarMonedas();
    this.escenarioInerte(true);
    this.enLaBase.set({ concepto, destino });
    const salida = await new Promise<SalidaDeLaBase>((listo) => (this.alSalirDeLaBase = listo));
    const volaron = salida === 'volando';
    this.alSalirDeLaBase = null;
    this.guardar(conViajePagado(this.partida(), destino));
    if (volaron) this.guardar(conCinematica(this.partida(), destino));
    this.contarMonedas();
    this.telon.set(!volaron);
    this.enLaBase.set(null);
    this.escenarioInerte(false);
    return volaron;
  }
  protected salirDeLaBase(salida: SalidaDeLaBase): void {
    this.alSalirDeLaBase?.(salida);
  }

  /** The ships' workshop, at the end of an arc and from the story's last frame. */
  protected readonly tallerAbierto = signal(false);
  private alCerrarElTaller: (() => void) | null = null;
  private async abrirElTaller(): Promise<void> {
    this.contarMonedas();
    this.escenarioInerte(true);
    this.tallerAbierto.set(true);
    await new Promise<void>((listo) => (this.alCerrarElTaller = listo));
    this.alCerrarElTaller = null;
    this.contarMonedas();
    this.tallerAbierto.set(false);
    this.escenarioInerte(false);
  }
  protected cerrarElTaller(): void {
    this.alCerrarElTaller?.();
  }

  /** The last frame leaves and comes back, so it draws the ships again with what they wear now. */
  protected async irAlTallerDesdeElFin(): Promise<void> {
    if (this.tallerAbierto()) return;
    this.cinematica.set(null);
    await this.abrirElTaller();
    await this.abrirCinematica(ULTIMO_CUADRO);
  }

  /** La hoja de una etapa, desde la página donde quedó; cada página que se abre queda guardada. */
  private async leerEtapa(concepto: number, desde: number): Promise<void> {
    const capitulo = CAPITULO_DE_CONCEPTO[concepto];
    const libro: Libro = {
      nombre: etapaDe(capitulo)?.nombre ?? '',
      sigue: SEGUIR_EL_VIAJE,
      primeraLey: 1,
      concepto,
      ayuda: true,
    };
    this.contarMonedas();
    const paginas = paginasDeEtapa(capitulo, this.subComponents[concepto] ?? []);
    // Where the player stays reading and solving there is music (sonido.md, rule 8): one theme per arc.
    musicaDeFondo().tocar(momentoDelArco(etapaDe(capitulo)?.arco ?? 'I'));
    this.manualSuelto.set(true);
    this.escenarioInerte(true);
    await this.leerManual(paginas, libro, desde, (pagina) => {
      const lugar = { concepto, pagina };
      this.guardar(conViaje(this.partida(), lugar));
      // La barra sigue a la página: el link le gana a la partida, así que con la barra todavía en
      // la página 1, recargar en la 2 volvía a la 1.
      this.mostrarEnLaBarra(lugar);
    });
    this.manualSuelto.set(false);
  }

  /** Angie's hint opened on a page of the journey (ADR 0035); the manual's pages are not counted. */
  protected alAbrirPista(): void {
    const concepto = this.libro().concepto;
    const pagina = this.pagina();
    if (concepto !== undefined && pagina !== null) this.medicion.alAbrirPista({ concepto, pagina });
  }

  private alEstablecer(concepto: number, sub: number): void {
    this.guardar(conEstablecido(this.partida(), concepto, sub));
  }

  /**
   * Borrar la partida y volver al principio. Se recarga sin la query: con `?nivel=` en la barra,
   * el link reabría el viaje en el mismo lugar que se acababa de borrar.
   */
  protected empezarDeCero(): void {
    this.guardar(PARTIDA_VACIA);
    window.location.assign(window.location.pathname);
  }

  /**
   * Back to the entry screen without touching the save: it is read again there, so "Continuar" shows
   * and picks up at the last checkpoint. The query goes too, for the same reason as above.
   */
  protected irAlInicio(): void {
    window.location.assign(window.location.pathname);
  }

  /** "Empezar de cero" a la vista pide una segunda confirmación, que caduca sola. */
  protected readonly confirmandoBorrado = signal(false);
  private confirmacionBorrado: ReturnType<typeof setTimeout> | null = null;
  private borradoPedidoEn = 0;
  protected pedirEmpezarDeCero(): void {
    // Counted from the last press, not from the question: a held Enter repeats, and never says yes.
    const desdeElUltimo = performance.now() - this.borradoPedidoEn;
    this.borradoPedidoEn = performance.now();
    if (this.confirmandoBorrado()) {
      if (desdeElUltimo >= PREGUNTA_SIN_LEER_MS) this.empezarDeCero();
      return;
    }
    this.confirmandoBorrado.set(true);
    this.confirmacionBorrado = setTimeout(
      () => this.confirmandoBorrado.set(false),
      CONFIRMACION_DE_BORRADO_MS,
    );
  }
  /** Escape says no: the question goes away at once instead of waiting out its time. */
  protected dejarLaPartida(): void {
    if (this.confirmacionBorrado) clearTimeout(this.confirmacionBorrado);
    this.confirmandoBorrado.set(false);
  }

  /** Lo de atrás no recibe foco, clicks ni teclas mientras el viaje ocupa la pantalla. */
  private escenarioInerte(inerte: boolean): void {
    const stage = this.host.querySelector<HTMLElement>('#stage');
    if (stage) stage.inert = inerte;
  }

  protected guardar(partida: Partida): void {
    this.medicion.alGuardar(this.partida(), partida);
    this.partida.set(partida);
    vestirLasNaves(partida.equipo);
    guardarPartida(this.almacen, partida);
  }

  /** Crea el componente en `host`, lo integra a la CD y devuelve cómo desmontarlo. */
  private montar(host: HTMLElement, type: Type<unknown>, env: EnvironmentInjector): () => void {
    // No pasamos `hostElement: host`: al destruir, `ref.destroy()` borraría ESE nodo, y `host`
    // es la `.subhost` de la hoja. Creamos el componente en su propio nodo y lo appendeamos
    // adentro; así `destroy()` solo se lleva el nodo del componente, no la `.subhost`.
    const ref = createComponent(type, { environmentInjector: env });
    host.appendChild(ref.location.nativeElement);
    this.appRef.attachView(ref.hostView);
    // La app es zoneless: montar desde la promesa de la carga no agenda ningún tick, así que la
    // vista recién adjuntada nunca correría su primera CD y quedaría en blanco. Forzamos la
    // detección inicial acá; las interacciones posteriores ya agendan su propio tick.
    ref.changeDetectorRef.detectChanges();
    return () => {
      this.appRef.detachView(ref.hostView);
      ref.destroy();
    };
  }

  /**
   * Una pantalla diferida: su chunk (y sus proveedores, en un injector propio) llega recién cuando la
   * hoja la va a mostrar. Si el jugador ya pasó de página antes de que termine de cargar, no se monta
   * nada. El árbol se estampa al llegar, para que la armonización del `.subhost` le aplique.
   */
  private montarDiferido(
    host: HTMLElement,
    cargar: () => Promise<SubNivelDiferido>,
    lugar: readonly Provider[] = [],
    alMontar: (() => void) | null = null,
  ): { dispose: () => void } {
    let vivo = true;
    let desmontar: (() => void) | null = null;
    let injector: EnvironmentInjector | null = null;
    cargar()
      .then(({ component, providers }) => {
        if (!vivo) return;
        const todos = [...(providers ?? []), ...lugar];
        injector = todos.length ? createEnvironmentInjector(todos, this.env) : null;
        desmontar = this.montar(host, component, injector ?? this.env);
        const enc = this.enc;
        if (enc) host.querySelectorAll('*').forEach((e) => e.setAttribute(enc, ''));
        alMontar?.();
      })
      .catch((error: unknown) => this.errorHandler.handleError(error));
    return {
      dispose: () => {
        vivo = false;
        desmontar?.();
        injector?.destroy();
      },
    };
  }
}
