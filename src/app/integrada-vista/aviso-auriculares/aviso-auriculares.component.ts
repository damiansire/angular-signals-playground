import { DOCUMENT } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  afterNextRender,
  afterRenderEffect,
  computed,
  inject,
  input,
  isDevMode,
  output,
  signal,
  untracked,
  viewChild,
  viewChildren,
} from '@angular/core';
import { TIEMPO_MS } from '../../components-draw/mascota-viva/escuchar';
import { SILUETA_DE_NAVE, VOZ_DE_NAVE } from '../../components-draw/tripulacion/nave-del-prologo';
import { MascotaVivaComponent } from '../../components-draw/mascota-viva/mascota-viva.component';
import { ESTA_VERSION } from '../../libs/esta-version';
import { enLaOtraVersion } from '../../libs/idioma';
import { sinMovimiento } from '../../libs/muelle';
import { sonido } from '../../libs/sonido';
import { ALBA_MS, TECLA_MS, type LuzQueLlega } from '../inicio-angie';
import { musicaDeFondo } from '../musica-de-fondo';
import { PIEDRA_DE_LA_COLINA, SOMBRA_DE_LA_PIEDRA } from '../piedra-de-la-colina';
import { GorroComponent } from '../planeta/gorro.component';
import { MundoComponent } from '../planeta/mundo.component';
import { NAVIDAD } from '../planeta/navidad';
import { NubeComponent } from '../planeta/nube.component';
import { SolComponent } from '../planeta/sol.component';
import {
  BASE_DE_LA_PIEDRA,
  CAJA_DE_LA_PIEDRA,
  CONSTELACIONES,
  CORTINAS_DE_LA_AURORA,
  CHOQUE_MS,
  LA_COLINA_APARECE_MS,
  DICHO,
  LARGO_DE_LA_COLA,
  LOMA_DEL_PLANETA,
  NUBES_DEL_PASO,
  RADIO_DE_LA_LUZ,
  RADIO_DEL_PLANETA,
  TIRON_MS,
  cuadroDeLaCaida,
  cuandoSeAbre,
  constelacionDelTiempo,
  constelacionesQueSeEncienden,
  cuandoSuena,
  destellosDelTiempo,
  dibujoDelPlaneta,
  estrellasDelAlba,
  estrellasQueSeEncienden,
  letrasDelDicho,
  planDeLaPrueba,
  tocarPrueba,
  type CuadroDeLaCaida,
  type EscenarioDeLaCaida,
  type Lado,
} from './aviso-auriculares';
import {
  ALBA_DE_LA_LLEGADA,
  AL_PLANETA_MS,
  CAMINO,
  CAPITULOS,
  GIRO_MS,
  GRADOS_DE_LA_ELECCION,
  GRADOS_DE_LA_NOCHE,
  NOTAS,
  PARLANTE,
  PENTAGRAMA,
  SALTO_AL_PLANETA_MS,
  SOL_DE_LA_LLEGADA,
  itemsDelMenu,
  moverElCursor,
  planetitas,
  type Item,
  type ItemDelMenu,
  type Opcion,
} from './eleccion';
import { crearSonidoDeLaCaida, type SonidoDeLaCaida } from './sonido-de-la-caida';
import { EnlaceAlCodigoComponent } from './enlace-al-codigo.component';

type Momento =
  'esperando' | 'probando' | 'anocheciendo' | 'cayendo' | 'retomando' | 'alPlaneta' | 'listo';

/** Every this many beats of the music in her headphones, Angie holds them out again. */
const TIEMPOS_ENTRE_OFRECER = 8;

/** What the bubble takes to come in before its first letter: `--entra` in the CSS. */
const ENTRA_EL_DICHO_MS = 200;
/** The breath between the two lines: the reason, and then the offer. */
const PAUSA_DEL_DICHO_MS = 500;

/** Looking at a side again within this, she does not hold it out again: it would be a tic. */
const RESPIRO_DEL_TIENTO_MS = 1200;

/** How long the cups take to come in from past the edges of the screen, and to leave them. */
const VUELO_MS = 520;
const SALIDA_MS = 360;
/** In the fall, when she starts to whiten and when she shrinks into the star (`aviso-auriculares.ts`). */
const SE_ENCIENDE_MS = 420;
const SE_VUELVE_ESTRELLA_MS = 520;

/** The puffs of a passing cloud: x, y and radius, around its middle. */
const BOLLOS_DE_NUBE = [
  [-90, 4, 46],
  [-34, -36, 62],
  [40, -22, 54],
  [92, 8, 40],
  [0, 18, 52],
  [-50, 22, 40],
  [56, 24, 40],
] as const;

/** How many sparks the pointer can have in the sky at once: they are reused, oldest first. */
const CHISPAS = 10;

/** For how many frames the notice's loops are stilled again after the fall starts. */
const CUADROS_QUE_SE_AQUIETA = 12;

/**
 * The hill's title comes in once the morning is there and the hill's loops are moving again, a few
 * frames later: together they asked for more video memory than a loaded PC has.
 */
const EL_TITULO_ENTRA_MS = CHOQUE_MS + ALBA_MS + 400;

/**
 * Before anything: Angie on her little planet, where the day meets the night, with her headphones in
 * one hand and her lamp in the other, asks what to do today (ADR 0040). Choosing is the gesture the
 * browser asks for before anything may sound. With the music the night goes away, she hops to her own
 * size and the planet's screen goes on from there. With the adventure the planet turns into the night,
 * the headphones are tried from one ear to the other, and she turns into light and falls on the hill,
 * where she is herself again and the sun comes up.
 */
@Component({
  selector: 'app-aviso-auriculares',
  imports: [
    EnlaceAlCodigoComponent,
    GorroComponent,
    MascotaVivaComponent,
    MundoComponent,
    NubeComponent,
    SolComponent,
  ],
  templateUrl: './aviso-auriculares.component.html',
  styleUrl: './aviso-auriculares.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    role: 'dialog',
    'aria-modal': 'true',
    'aria-labelledby': 'aa-titulo',
    '[class.aa--navidad]': 'navidad',
    '[class.aa--musica]': "elegida() === 'musica'",
    '[class.aa--aventura]': "elegida() === 'aventura'",
    '[attr.data-mira]': 'mirada()',
    '[style.--alba]': 'alba',
    '[class.aa--cayendo]': "momento() === 'cayendo'",
    '[class.aa--izquierda]': "suena() === 'izquierda'",
    '[class.aa--derecha]': "suena() === 'derecha'",
    '[class.aa--ambos]': "suena() === 'ambos'",
    '[hidden]': "momento() === 'listo'",
    // The bubble's writing times.
    '[style.--tecla.ms]': 'teclaMs',
    '[style.--pausa.ms]': 'pausaDelDichoMs',
    '[style.--n1]': 'letrasDelPrimero',
    '(pointerdown)': '$event.stopPropagation()',
    '(click)': '$event.stopPropagation()',
  },
})
export class AvisoAuricularesComponent {
  protected readonly textos = {
    menu: $localize`Menú`,
    izquierda: $localize`Izquierda…`,
    derecha: $localize`…derecha`,
    listo: $localize`¡Listo!`,
  };
  /**
   * The hill is about to be drawn again under the clouds, and it has to be night already, without
   * Angie. Not before: its night multiplies, and that alone gave the hidden hill a full-screen layer
   * of its own (and the notice another) while Angie jumped.
   */
  readonly anochece = output<void>();
  /** The light touched the hill's stone: the notice is gone, and Angie comes back there. */
  readonly aterriza = output<LuzQueLlega>();
  /** Angie is on the hill and the morning came: now its title comes in. */
  readonly llego = output<void>();
  /**
   * Hay una partida para retomar: el toque es solo el gesto que deja sonar, sin prueba ni colina
   * (ADR 0015).
   */
  readonly retoma = input(false);
  /** El toque ya dejó sonar: la historia puede seguir donde quedó. */
  readonly retomar = output<void>();
  /**
   * Quien retoma no pasa por la colina, que tenía su ficha para borrar la partida: la lleva el aviso.
   * La confirmación es la de toda la vista, así dice lo mismo en todos lados.
   */
  readonly confirmandoBorrado = input(false);
  readonly empezarDeCero = output<void>();
  /** They chose the music and she is at her size on her planet: its screen goes on from here. */
  readonly alPlaneta = output<void>();

  /** Her house and her hat at Christmas: the planet's screen opens on this same picture. */
  protected readonly navidad = inject(NAVIDAD);
  protected readonly momento = signal<Momento>('esperando');
  /** El lado que está sonando en la prueba: enciende esa copa. */
  protected readonly suena = signal<Lado | null>(null);
  protected readonly estrellas = estrellasDelAlba(11, 70);
  protected readonly radioDeLaLuz = RADIO_DE_LA_LUZ;
  /** The biggest ones, away from the top strip: the skip-link shows up there. */
  protected readonly destellos = this.estrellas.filter((e) => e.r >= 3 && e.y >= 110);
  protected readonly dicho = DICHO;
  /** The start menu, and the item the cursor is on: the pointer and the arrows move it. */
  protected readonly items = computed(() => itemsDelMenu(this.retoma(), this.confirmandoBorrado()));
  private readonly cursor = signal<ItemDelMenu | null>(null);
  /** By what it is and not by its row: the saved game comes in a moment late and adds a row on top. */
  protected readonly enElCursor = computed(() => {
    const id = this.cursor();
    return this.items().some((item) => item.id === id) ? id : this.items()[0]?.id;
  });
  /** Until someone moves through the menu, the focus waits on its first item, whatever it is. */
  private esperandoAlPrimero = false;
  /** The speaker in the corner: the adventure goes on with it or without it. */
  protected readonly conSonido = signal(true);
  protected readonly parlante = PARLANTE;
  /** The other language, beside the speaker: the same start in the other build (`libs/idioma`). */
  protected readonly otroIdioma = this.versionEnElOtroIdioma();
  protected readonly pentagrama = PENTAGRAMA;
  protected readonly notas = NOTAS;
  protected readonly camino = CAMINO;
  protected readonly planetitas = planetitas(CAPITULOS);
  protected readonly sol = SOL_DE_LA_LLEGADA;
  protected readonly alba = ALBA_DE_LA_LLEGADA;

  /** The side being looked at, with the pointer or the focus: its sky comes forward. */
  protected readonly mirada = signal<Opcion | null>(null);
  protected readonly elegida = signal<Opcion | null>(null);
  /** How far the planet has turned under her. */
  protected readonly grados = computed(() =>
    this.elegida() === 'aventura' ? GRADOS_DE_LA_NOCHE : GRADOS_DE_LA_ELECCION,
  );
  /** At her size in the planet's screen, with her lamp back in its hand. */
  protected readonly enSuPlaneta = signal(false);
  protected readonly renglones = letrasDelDicho(DICHO);
  protected readonly letrasDelPrimero = this.renglones[0].flat().length;
  protected readonly teclaMs = TECLA_MS;
  protected readonly pausaDelDichoMs = PAUSA_DEL_DICHO_MS;
  protected readonly lados = ['izquierda', 'derecha'] as const;
  private ultimoTiento = 0;
  protected readonly cortinas = CORTINAS_DE_LA_AURORA;
  protected readonly constelaciones = CONSTELACIONES;
  /** Each ship's own colour, the one its name has in the dialogue box. */
  protected readonly colorDeNave = VOZ_DE_NAVE;
  protected readonly silueta = SILUETA_DE_NAVE;
  /** Beats since the notice opened, with or without music: the constellations take turns by it. */
  private vuelta = 0;
  protected readonly chispas = Array.from({ length: CHISPAS }, (_, i) => i);

  /** Angie's little planet, with a seed: the same one on every visit. */
  protected readonly planeta = dibujoDelPlaneta(7);
  protected readonly radioDelPlaneta = RADIO_DEL_PLANETA;
  protected readonly lomaDelPlaneta = LOMA_DEL_PLANETA;
  protected readonly cajaDeLaPiedra = CAJA_DE_LA_PIEDRA;
  protected readonly piedra = PIEDRA_DE_LA_COLINA;
  protected readonly sombraDeLaPiedra = SOMBRA_DE_LA_PIEDRA;
  protected readonly rayosDelSol = Array.from({ length: 12 }, (_, i) => i * 30);
  protected readonly nubesDelPaso = NUBES_DEL_PASO;
  protected readonly bollosDeNube = BOLLOS_DE_NUBE;
  protected readonly colaDeLaLuz = Array.from({ length: LARGO_DE_LA_COLA }, (_, i) => i);

  /** The first item takes the focus, so Enter goes on with the story. */
  private readonly botonesDelMenu = viewChildren<ElementRef<HTMLButtonElement>>('item');
  private readonly angie = viewChild.required(MascotaVivaComponent);
  private readonly aurora = viewChild.required<ElementRef<HTMLElement>>('aurora');
  private readonly cielo = viewChild.required<ElementRef<SVGSVGElement>>('cielo');
  private readonly naves = viewChild.required<ElementRef<SVGSVGElement>>('naves');
  /** When each star last sparked under the pointer. */
  private readonly ultimaChispa = new Map<number, number>();
  /** When each constellation last lit up under the pointer. */
  private readonly ultimaConstelacion = new Map<number, number>();
  private chispaSiguiente = 0;
  private readonly host: HTMLElement = inject(ElementRef<HTMLElement>).nativeElement;
  private readonly temporizadores = new Set<ReturnType<typeof setTimeout>>();
  private cuadro = 0;
  private sonidoDeLaCaida: SonidoDeLaCaida | null = null;
  /**
   * La colina de atrás, mientras el aviso la tapa. Es un diálogo modal: Tab salía de la invitación a
   * la lamparita, a las fichas y a "Entrar" de la colina, que no se veían.
   */
  private inertes: HTMLElement[] = [];
  /** Lo que el aviso tapa entero mientras espera y mientras Angie cae: no se dibuja. */
  private bajoElAviso: (HTMLElement | SVGElement)[] = [];

  private readonly destroyRef = inject(DestroyRef);

  constructor() {
    this.destroyRef.onDestroy(() => {
      this.temporizadores.forEach(clearTimeout);
      cancelAnimationFrame(this.cuadro);
      this.sonidoDeLaCaida?.callar();
      this.soltarLaColina();
    });
    // El foco va a la invitación, así Enter alcanza; no si la landing arranca tapada (un deep-link).
    afterNextRender(() => {
      this.inertes = [...(this.host.parentElement?.children ?? [])].filter(
        (el): el is HTMLElement => el instanceof HTMLElement && el !== this.host && !el.inert,
      );
      for (const el of this.inertes) el.inert = true;
      // Tampoco se dibuja: el aviso la tapa entera, y sus capas (el cielo, las lomas, los juncos, el
      // globo) eran más de 100 MB de memoria de video a 3440 px. El paisaje es un SVG: no entra entre
      // los inertes, pero también se oculta.
      this.bajoElAviso = [...(this.host.parentElement?.children ?? [])].filter(
        (el): el is HTMLElement | SVGElement =>
          (el instanceof HTMLElement || el instanceof SVGElement) && el !== this.host,
      );
      for (const el of this.bajoElAviso) el.style.visibility = 'hidden';
      // The focus is there for Enter, but its ring only shows once the keyboard is used: at load it
      // read as a state left on by mistake.
      if (!this.host.closest('.gone')) {
        this.host.classList.add('aa--sin-anillo');
        this.esperandoAlPrimero = true;
        this.botonesDelMenu()[0]?.nativeElement.focus({ preventScroll: true });
        const alTeclear = (): void => this.host.classList.remove('aa--sin-anillo');
        this.host.ownerDocument.addEventListener('keydown', alTeclear, { once: true });
        this.destroyRef.onDestroy(() =>
          this.host.ownerDocument.removeEventListener('keydown', alTeclear),
        );
      }
      const alMover = (e: PointerEvent): void => this.encenderEstrellas(e);
      this.host.addEventListener('pointermove', alMover, { passive: true });
      this.destroyRef.onDestroy(() => this.host.removeEventListener('pointermove', alMover));
      // El primer tiempo llega con el timer y no al montar: si la vista se va enseguida, no queda
      // un cuadro pedido al motor.
      this.luego(TIEMPO_MS, () => this.marcarTiempo(0));
      // Greeting is a kind gesture: she guides with it. Her other gestures keep her calm face.
      this.angie().darCaras({ saludo: 'guia' });
      // She leans toward her headphones as her bubble gets to the question.
      this.luego(
        ENTRA_EL_DICHO_MS + this.letrasDelPrimero * TECLA_MS + PAUSA_DEL_DICHO_MS,
        () => this.momento() === 'esperando' && this.ofrecer(),
      );
    });
  }

  /**
   * The music in the headphones she wears, one beat at a time: the sky beats with it, and every few
   * bars she leans toward them again, in case the first time went unseen.
   */
  private versionEnElOtroIdioma(): { href: string; idioma: string; nombre: string } | null {
    // The dev server builds one language only: there the link leads to its own start again.
    if (!ESTA_VERSION.ofrecerLaOtra && !isDevMode()) return null;
    const { baseURI, location } = inject(DOCUMENT);
    const { idioma, nombre, carpeta } = ESTA_VERSION.otra;
    return { href: enLaOtraVersion(baseURI, location?.href ?? baseURI, carpeta), idioma, nombre };
  }

  private marcarTiempo(tiempo: number): void {
    if (this.momento() !== 'esperando') return;
    const turno = constelacionDelTiempo(this.vuelta++, this.constelaciones.length);
    if (turno !== null) this.encenderConstelacion(turno);
    this.latirElCielo(tiempo);
    if (tiempo > 0 && tiempo % TIEMPOS_ENTRE_OFRECER === 0) this.ofrecer();
    this.luego(TIEMPO_MS, () => this.marcarTiempo(tiempo + 1));
  }

  /**
   * The sky beats with her music: the aurora gets brighter on every beat, more on the first of the
   * bar, and one of the big stars flashes (three on the first). Finite animations, one per beat: the
   * night stays still between them, and with no music there is no beat.
   */
  private latirElCielo(tiempo: number): void {
    if (sinMovimiento()) return;
    const primero = tiempo % 4 === 0;
    this.aurora().nativeElement.animate([{ opacity: primero ? 1 : 0.9 }, { opacity: 0.72 }], {
      duration: TIEMPO_MS,
      easing: 'ease-out',
    });
    const pulsos = this.host.querySelectorAll<SVGPathElement>('.aa__pulso-estrella');
    for (const i of destellosDelTiempo(tiempo, pulsos.length)) {
      pulsos[i]?.animate(
        [
          { opacity: 0, scale: 0.4 },
          { opacity: 1, scale: 1, offset: 0.2 },
          { opacity: 0, scale: 0.7 },
        ],
        { duration: 700, easing: 'ease-out' },
      );
    }
    // The song goes out along the staff, and the way along the path: one of each on every beat. While
    // a side is looked at all of it moves (the CSS).
    if (this.mirada()) return;
    for (const clase of ['.aa__nota', '.aa__planetita']) {
      const piezas = this.host.querySelectorAll<SVGGElement>(clase);
      piezas[tiempo % piezas.length]?.animate(
        [
          { transform: 'none' },
          { transform: 'translateY(-6px) scale(1.14)', offset: 0.3 },
          { transform: 'none' },
        ],
        { duration: TIEMPO_MS * 1.4, easing: 'ease-in-out' },
      );
    }
  }

  /**
   * The stars the pointer passes over spark. It is a mouse thing: a finger does not hover, it touches,
   * and a touch here goes on.
   */
  private encenderEstrellas(e: PointerEvent): void {
    if (e.pointerType !== 'mouse' || this.momento() !== 'esperando' || sinMovimiento()) return;
    const cielo = this.cielo().nativeElement;
    const pantalla = cielo.getScreenCTM();
    if (!pantalla) return;
    const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(pantalla.inverse());
    const ahora = performance.now();
    const enLasNaves = this.naves().nativeElement.getScreenCTM();
    if (enLasNaves) {
      const q = new DOMPoint(e.clientX, e.clientY).matrixTransform(enLasNaves.inverse());
      this.encenderConstelaciones(q.x, q.y, ahora);
    }
    const grupos = cielo.querySelectorAll<SVGGElement>('.aa__chispas > g');
    for (const i of estrellasQueSeEncienden(this.estrellas, p.x, p.y, this.ultimaChispa, ahora)) {
      this.ultimaChispa.set(i, ahora);
      const estrella = this.estrellas[i];
      const grupo = grupos[this.chispaSiguiente++ % grupos.length];
      if (!estrella || !grupo) continue;
      grupo.setAttribute(
        'transform',
        `translate(${estrella.x} ${estrella.y}) scale(${(6 + estrella.r * 4).toFixed(1)})`,
      );
      grupo.firstElementChild?.animate(
        [
          { opacity: 0, scale: 0.2, rotate: '0deg' },
          { opacity: 1, scale: 1, rotate: '30deg', offset: 0.25 },
          { opacity: 0, scale: 0.5, rotate: '90deg' },
        ],
        { duration: 900, easing: 'ease-out' },
      );
    }
  }

  /** A ship the pointer passes over comes out whole for a moment: its lines and its sticker. */
  private encenderConstelaciones(x: number, y: number, ahora: number): void {
    const elegidas = constelacionesQueSeEncienden(
      this.constelaciones,
      x,
      y,
      this.ultimaConstelacion,
      ahora,
    );
    for (const i of elegidas) this.encenderConstelacion(i, ahora);
  }

  /** The constellation's lines come out and its ship shows over them, drawn in light, and fades. */
  private encenderConstelacion(i: number, ahora = performance.now()): void {
    if (sinMovimiento()) return;
    this.ultimaConstelacion.set(i, ahora);
    const grupo = this.naves().nativeElement.querySelectorAll<SVGGElement>('.aa__constelacion')[i];
    if (!grupo) return;
    const duracion = { duration: 3200, easing: 'ease-in-out' };
    grupo
      .querySelector('.aa__trazos')
      ?.animate(
        [
          { strokeOpacity: 0.55 },
          { strokeOpacity: 1, offset: 0.2 },
          { strokeOpacity: 1, offset: 0.6 },
          { strokeOpacity: 0.55 },
        ],
        duracion,
      );
    grupo
      .querySelector('.aa__dibujo')
      ?.animate(
        [
          { opacity: 0.6 },
          { opacity: 1, offset: 0.25 },
          { opacity: 1, offset: 0.6 },
          { opacity: 0.6 },
        ],
        duracion,
      );
    // The path and not its group: the group's own transform puts it in the sky, and a scale on top
    // of that would grow it from the corner of the sky, not from its middle.
    grupo
      .querySelector('.aa__calco')
      ?.animate([{ scale: 1 }, { scale: 1.8, offset: 0.2 }, { scale: 1 }], duracion);
  }

  /**
   * The pointer on one side, over its title or what she holds of it: its sky comes forward, what comes
   * out of that hand moves, and she offers it. The world answers before the touch.
   */
  protected mirar(opcion: Opcion | null): void {
    if (this.momento() !== 'esperando') return;
    this.mirada.set(opcion);
    if (!opcion) return;
    // By the time they choose, its screen is already here.
    if (opcion === 'musica') void this.traerElPlaneta();
    const ahora = performance.now();
    if (ahora - this.ultimoTiento < RESPIRO_DEL_TIENTO_MS) return;
    this.ultimoTiento = ahora;
    if (opcion === 'musica') {
      this.ofrecer();
    } else {
      this.angie().expresarUnRato('guia');
      this.angie().inclinarse(1);
    }
  }

  /** With the keyboard, the same; the focus it loads with says nothing until a key is used. */
  protected enfocar(opcion: Opcion): void {
    if (!this.host.classList.contains('aa--sin-anillo')) this.mirar(opcion);
  }

  /** She nods toward her headphones, on the side of the day: the warm face of guiding, and a lean. */
  private ofrecer(): void {
    this.angie().expresarUnRato('guia');
    this.angie().inclinarse(-1);
  }

  /**
   * The sound is switched on and unlocked here, inside the touch: some browsers only accept it in the
   * gesture itself.
   */
  private prenderElSonido(): void {
    sonido().alternar(true);
    sonido().desbloquear();
  }

  private traerElPlaneta(): Promise<unknown> {
    // Offline it fails here in silence, and again when the router asks for it.
    return import('../planeta/planeta.component').catch(() => null);
  }

  /**
   * The music: the night goes, the sun comes up and she hops to her size on her own planet, with her
   * lamp back in its hand. The planet's screen opens on that same picture.
   */
  protected elegirMusica(): void {
    if (this.momento() !== 'esperando') return;
    this.prenderElSonido();
    this.mirada.set(null);
    this.momento.set('alPlaneta');
    this.elegida.set('musica');
    this.aquietarElCielo();
    this.angie().expresar('guia');
    const pantalla = this.traerElPlaneta();
    const irse = (): void => void pantalla.then(() => this.alPlaneta.emit());
    if (sinMovimiento()) {
      irse();
      return;
    }
    this.luego(SALTO_AL_PLANETA_MS, () => {
      this.angie().saltar(1.1);
      this.enSuPlaneta.set(true);
    });
    this.luego(AL_PLANETA_MS - 250, () => this.angie().expresar(null));
    this.luego(AL_PLANETA_MS, irse);
  }

  /**
   * The adventure. With a game to resume the touch is only the gesture that lets it sound (ADR 0015).
   * If not, the planet turns into the night while the headphones are tried; without sound she keeps
   * them, switched off, and the story goes on without unlocking anything.
   */
  protected elegirAventura(conSonido = true): void {
    if (this.momento() !== 'esperando') return;
    this.mirada.set(null);
    if (conSonido) {
      this.prenderElSonido();
    } else {
      sonido().alternar(false);
      this.host.classList.add('aa--mudo');
    }
    // Calm while the sound is tried, side by side: her warm face is for when it works. Going on without
    // sound is fine by her: she says so with that face, not with a fright.
    this.angie().expresar(conSonido ? 'neutral' : 'guia');
    if (this.retoma()) {
      this.seguirDondeQuedo();
      return;
    }
    this.elegida.set('aventura');
    this.aquietarElCielo();
    if (conSonido) {
      this.probar();
    } else if (sinMovimiento()) {
      this.caer();
    } else {
      this.momento.set('anocheciendo');
      this.luego(GIRO_MS, () => this.caer());
    }
  }

  /**
   * El aviso sigue a la vista mientras la pantalla de inicio se desvanece entera: ocultarlo dejaba
   * ver la colina de día un instante entre la noche del aviso y la de la historia. Al terminar el
   * fundido se oculta: sus estrellas y su llamado seguían latiendo debajo, con opacidad cero.
   */
  private seguirDondeQuedo(): void {
    this.momento.set('retomando');
    this.retomar.emit();
    const fundido = this.fundidoDeLaPantalla();
    if (fundido) {
      void fundido.then(() => {
        this.soltarLaColina();
        this.momento.set('listo');
      });
    }
  }

  /**
   * Termina cuando la pantalla de inicio, ya sin la colina (`.gone`), terminó de desvanecerse. Se
   * espera a su transición y no a un tiempo copiado de su CSS; sin transición (movimiento reducido),
   * ya terminó. `null` si nadie la está desvaneciendo: ocultarse dejaría ver la colina.
   */
  private fundidoDeLaPantalla(): Promise<unknown> | null {
    const pantalla = this.host.closest<HTMLElement>('.gone');
    if (!pantalla) return null;
    const fundidos = pantalla
      .getAnimations()
      .filter((a) => a instanceof CSSTransition && a.transitionProperty === 'opacity');
    return Promise.allSettled(fundidos.map((a) => a.finished));
  }

  /**
   * Where the star of the cursor is, in the menu: one star that flies from item to item, with its tail,
   * while a glow slides behind the item it lands on. Measured from the items themselves, so it follows
   * their sizes on any screen and the "¿Borrar tu partida?" row. It flies whenever it lands on another
   * item, whoever measures it first (the cursor or a resize of the menu); only its first place is not a
   * flight.
   */
  protected readonly viajera = signal<{
    readonly id: ItemDelMenu;
    readonly x: number;
    readonly y: number;
    readonly tam: number;
    readonly item: { readonly y: number; readonly ancho: number; readonly alto: number };
    readonly baja: boolean;
    readonly viaja: boolean;
    readonly vuelo: number;
  } | null>(null);
  private readonly menu = viewChild.required<ElementRef<HTMLUListElement>>('menu');
  private readonly cursorQueViaja = afterRenderEffect(() => {
    this.enElCursor();
    this.items();
    this.botonesDelMenu();
    untracked(() => this.ubicarLaViajera());
  });
  private readonly alCambiarDeTamano = afterNextRender(() => {
    const observador = new ResizeObserver(() => this.ubicarLaViajera());
    observador.observe(this.menu().nativeElement);
    this.destroyRef.onDestroy(() => observador.disconnect());
  });

  private ubicarLaViajera(): void {
    const id = this.enElCursor();
    const boton =
      this.botonesDelMenu()[this.items().findIndex((item) => item.id === id)]?.nativeElement;
    const estrella = boton?.querySelector('.aa__cursor')?.getBoundingClientRect();
    const caja = boton?.getBoundingClientRect();
    if (!id || !boton || !estrella || !caja?.height) return;
    // In the menu's own pixels, whatever scale the screen puts on it.
    const escala = boton.offsetHeight / caja.height;
    const x = boton.offsetLeft + (estrella.left + estrella.width / 2 - caja.left) * escala;
    const y = boton.offsetTop + (estrella.top + estrella.height / 2 - caja.top) * escala;
    const antes = this.viajera();
    const otro = !!antes && antes.id !== id;
    if (antes && !otro && Math.abs(antes.y - y) < 0.5 && Math.abs(antes.x - x) < 0.5) return;
    this.viajera.set({
      id,
      x,
      y,
      tam: estrella.width * escala,
      item: { y: boton.offsetTop, ancho: boton.offsetWidth, alto: boton.offsetHeight },
      baja: otro ? y > antes.y : (antes?.baja ?? false),
      viaja: otro || (antes?.viaja ?? false),
      vuelo: (antes?.vuelo ?? 0) + (otro ? 1 : 0),
    });
  }

  /** The saved game can add "Continuar" on top after the first focus: it goes up to it. */
  private readonly focoEnElPrimero = afterRenderEffect(() => {
    const primero = this.botonesDelMenu()[0]?.nativeElement;
    this.items();
    if (!this.esperandoAlPrimero || !primero) return;
    primero.focus({ preventScroll: true });
    this.cursor.set(null);
  });

  protected elegir(item: Item): void {
    // Chosen: asking to confirm changes the rows, and the focus stays on the one that asks.
    this.esperandoAlPrimero = false;
    if (item.id === 'musica') this.elegirMusica();
    // With a saved game a new one wipes it, and the view asks first.
    else if (item.id === 'nueva' && this.retoma()) this.empezarDeCero.emit();
    else this.elegirAventura(this.conSonido());
  }

  /** The cursor is on an item: its side of the planet comes forward, as with the pointer. */
  protected apuntar(i: number, conElTeclado = false): void {
    const item = this.items()[i];
    if (!item) return;
    this.cursor.set(item.id);
    const lado = item.lado;
    if (!lado) return;
    if (conElTeclado) {
      this.enfocar(lado);
      return;
    }
    // The focus follows the pointer, so Enter chooses what the cursor is on and not something else.
    this.esperandoAlPrimero = false;
    this.botonesDelMenu()[i]?.nativeElement.focus({ preventScroll: true });
    this.mirar(lado);
  }

  /** The arrows move the cursor, and the focus with it: Enter chooses what it is on. */
  protected moverElCursor(e: Event, paso: 1 | -1): void {
    e.preventDefault();
    this.esperandoAlPrimero = false;
    const actual = this.items().findIndex((item) => item.id === this.enElCursor());
    const i = moverElCursor(actual, paso, this.items().length);
    this.botonesDelMenu()[i]?.nativeElement.focus({ preventScroll: true });
  }

  protected alternarElSonido(): void {
    this.conSonido.update((con) => !con);
  }

  private probar(): void {
    const plan = planDeLaPrueba();
    const salida = sonido().salida();
    if (salida) tocarPrueba(salida, plan);
    if (sinMovimiento()) {
      this.caer();
      return;
    }
    this.momento.set('probando');
    this.ponerseLosAuriculares();
    // She listens to where the sound is: she leans toward that side.
    const vuelca: Record<Lado, () => void> = {
      izquierda: () => this.angie().inclinarse(-1),
      derecha: () => this.angie().inclinarse(1),
      ambos: () => {
        this.angie().expresar('guia');
        this.angie().saltar(0.7);
      },
    };
    for (const lado of ['izquierda', 'derecha', 'ambos'] as const) {
      this.luego(cuandoSuena(plan, lado) * 1000, () => {
        this.suena.set(lado);
        vuelca[lado]();
      });
    }
    this.luego(cuandoSeAbre(plan) * 1000, () => {
      this.sacarLosAuriculares();
      this.suena.set(null);
      this.caer();
    });
  }

  /**
   * The cups come in from past the edges of the screen, each on its side, as if put on: the screen is
   * the head of whoever plays. They are not hers: she does not wear them.
   */
  private ponerseLosAuriculares(): void {
    this.host.classList.add('aa--puestos');
    for (const lado of this.lados) {
      const puesto = this.host.querySelector<SVGSVGElement>(`.aa__puesto--${lado}`);
      if (!puesto) continue;
      const afuera = lado === 'izquierda' ? '-70%' : '70%';
      puesto.animate([{ translate: `${afuera} 0` }, { translate: '0 0' }], {
        duration: VUELO_MS,
        easing: 'cubic-bezier(0.3, 0.7, 0.4, 1.15)',
      });
      // Where it lands, a ring of light: the cup arrived somewhere, on an ear.
      puesto.querySelector('.aa__aterriza')?.animate(
        [
          { opacity: 0.9, scale: 0.7 },
          { opacity: 0, scale: 2.1 },
        ],
        { duration: 520, delay: VUELO_MS * 0.85, easing: 'ease-out', fill: 'backwards' },
      );
    }
  }

  /** They slide out past the edges: they are on now, and what comes next needs the screen. */
  private sacarLosAuriculares(): void {
    for (const lado of this.lados) {
      const puesto = this.host.querySelector<SVGSVGElement>(`.aa__puesto--${lado}`);
      const afuera = lado === 'izquierda' ? '-60%' : '60%';
      puesto
        ?.animate([{ translate: '0 0' }, { translate: `${afuera} 0`, opacity: 0 }], {
          duration: SALIDA_MS,
          easing: 'ease-in',
          fill: 'forwards',
        })
        .finished.then(
          () => this.host.classList.remove('aa--puestos'),
          () => undefined,
        );
    }
  }

  /**
   * Angie turns into light and falls onto the hill (see «The fall» in `aviso-auriculares.ts`). It
   * goes frame by frame from here, with a clock that does not skip a hitch: after a heavy frame the
   * fall goes on where it was instead of showing up already advanced. The hill waits under the
   * notice, is drawn again under the clouds at its real size and at night (`anochece`), and gets Angie
   * back when the light touches the stone (`aterriza`).
   */
  private caer(): void {
    const escenario = sinMovimiento() ? null : this.escenarioDeLaCaida();
    if (!escenario) {
      this.llegar();
      return;
    }
    const piezas = this.piezasDeLaCaida();
    const oido = crearSonidoDeLaCaida(() => sonido().salida());
    this.sonidoDeLaCaida = oido;
    // The hill's theme takes over from the morning: it has to be downloaded by then, or the
    // morning would leave into silence.
    musicaDeFondo().precargar('colina');
    this.aquietarElAviso();
    // She crouches calm, lights up warm and turns into a star in silence. Without sound she keeps
    // the warm face she chose it with.
    if (!this.host.classList.contains('aa--mudo')) this.angie().expresar('neutral');
    let cara: 'guia' | 'silencio' | null = null;
    this.momento.set('cayendo');
    let reloj = 0;
    let anterior = performance.now();
    let colinaALaVista = false;
    let c0 = 0;
    const pintar = (ahora: number): void => {
      reloj += Math.max(0, Math.min(ahora - anterior, TIRON_MS));
      anterior = ahora;
      if (!colinaALaVista && reloj >= LA_COLINA_APARECE_MS) {
        colinaALaVista = true;
        this.anochece.emit();
        this.mostrarLaColina();
      }
      // Leaving the waiting moment restarts some of Angie's loops after they were stilled: still
      // them again while she can be seen, or she keeps a layer that splits the rest in three.
      if (c0 < CUADROS_QUE_SE_AQUIETA) {
        c0++;
        this.aquietarElAviso();
      }
      if (reloj >= CHOQUE_MS) {
        // The star touched the stone: from here the hill draws the light and Angie (`aterrizar`).
        // The notice stops being drawn in this same frame: over the hill's night, which
        // multiplies, it is a full-screen layer of its own, and keeping it while the sun came up
        // was more than a loaded PC's video memory.
        const caja = this.host.getBoundingClientRect();
        const choque = cuadroDeLaCaida(CHOQUE_MS, escenario);
        oido.oir(CHOQUE_MS, choque, escenario);
        const { x, y, escala } = choque.estrella;
        this.host.style.display = 'none';
        this.aterriza.emit({ x: caja.left + x, y: caja.top + y, r: RADIO_DE_LA_LUZ * escala });
        this.luego(EL_TITULO_ENTRA_MS - reloj, () => this.llegar());
        return;
      }
      const toca =
        reloj >= SE_VUELVE_ESTRELLA_MS ? 'silencio' : reloj >= SE_ENCIENDE_MS ? 'guia' : null;
      if (toca && toca !== cara) {
        cara = toca;
        this.angie().expresar(toca);
      }
      const cuadro = cuadroDeLaCaida(reloj, escenario);
      pintarLaCaida(piezas, cuadro, reloj, escenario.alto);
      oido.oir(reloj, cuadro, escenario);
      this.cuadro = requestAnimationFrame(pintar);
    };
    pintar(anterior);
  }

  /**
   * Where the notice's Angie and the hill's stone are, in px of the notice. The hill is hidden but
   * laid out, so it can be measured.
   */
  private escenarioDeLaCaida(): EscenarioDeLaCaida | null {
    const piedra = this.host.parentElement?.querySelector<HTMLElement>('.ini__piedra');
    const angie = this.host.querySelector('.aa__angie');
    const r = this.host.getBoundingClientRect();
    if (!piedra || !angie || !r.width || !r.height || !piedra.offsetWidth) return null;
    const a = angie.getBoundingClientRect();
    const s = piedra.getBoundingClientRect();
    // The stone's drawing is a square. It leans a little with the hill: its middle barely moves.
    const lado = piedra.offsetWidth;
    return {
      ancho: r.width,
      alto: r.height,
      angie: { x: a.left + a.width / 2 - r.left, y: a.top + a.height / 2 - r.top },
      piedra: {
        x: s.left + s.width / 2 - r.left,
        y: s.top + s.height / 2 - r.top + (BASE_DE_LA_PIEDRA - 0.5) * lado,
        ancho: lado,
      },
    };
  }

  private piezasDeLaCaida(): PiezasDeLaCaida {
    const una = <T extends Element>(selector: string): T => {
      const el = this.host.querySelector<T>(selector);
      // Fail fast: a missing layer would leave the fall half drawn without a word.
      if (!el) throw new Error(`aviso-auriculares: falta ${selector}`);
      return el;
    };
    const todas = <T extends Element>(selector: string): T[] => [
      ...this.host.querySelectorAll<T>(selector),
    ];
    return {
      textos: [una<HTMLElement>('.aa__lado')],
      escena: una('.aa__escena'),
      noche: una('.aa__cielo'),
      lejos: una('.aa__lejos'),
      espacio: una('.aa__espacio'),
      lienzo: una('.aa__lienzo-del-planeta'),
      planeta: una('.aa__planeta'),
      sombra: una('.aa__noche-del-planeta'),
      sol: una('.aa__sol-lejano'),
      atmosfera: una('.aa__atmosfera'),
      nubesDelPaso: una('.aa__nubes-del-paso'),
      nubes: todas('.aa__nubes-del-paso > g'),
      cola: todas('.aa__luz > circle:not([class])'),
      luz: una('.aa__luz-que-cae'),
      brillo: una('.aa__brillo-de-la-luz'),
      estallido: una('.aa__estallido'),
    };
  }

  /**
   * The notice's loops stand still in their pose while Angie falls: the stars that twinkle in the
   * night that slides away gave every layer above them a layer of its own, the size of the screen.
   * The notice does not come back, so they never move again. The sky's already stand still with the
   * choice (`donde`): while the night comes or goes there is enough to draw.
   */
  private aquietarElAviso(donde: Element = this.host): void {
    for (const animacion of donde.getAnimations({ subtree: true })) {
      if (animacion.effect?.getComputedTiming().iterations !== Infinity) continue;
      animacion.playbackRate = 0;
      try {
        animacion.commitStyles();
        animacion.effect = null;
      } catch {
        // A pseudo-element, or something not drawn: it stays still with its animation on.
      }
    }
  }

  private aquietarElCielo(): void {
    const cielo = this.host.querySelector('.aa__cielo');
    if (cielo) this.aquietarElAviso(cielo);
  }

  /** La colina queda a la vista: vuelve a ser tocable y a estar en el orden de foco. */
  private llegar(): void {
    // The hill's theme comes in now: the morning of the fall leaves under it.
    this.sonidoDeLaCaida?.soltar();
    this.soltarLaColina();
    this.momento.set('listo');
    this.llego.emit();
  }

  private soltarLaColina(): void {
    this.mostrarLaColina();
    for (const el of this.inertes) el.inert = false;
    this.inertes = [];
  }

  /** La colina vuelve a dibujarse, todavía sin poder tocarse: el aviso está por dejar de taparla. */
  private mostrarLaColina(): void {
    for (const el of this.bajoElAviso) el.style.removeProperty('visibility');
    this.bajoElAviso = [];
  }

  private luego(ms: number, fn: () => void): void {
    const id = setTimeout(() => {
      this.temporizadores.delete(id);
      fn();
    }, ms);
    this.temporizadores.add(id);
  }
}

/** The fall's layers, found once when it starts. */
interface PiezasDeLaCaida {
  readonly textos: readonly HTMLElement[];
  /** Angie with her halo. */
  readonly escena: HTMLElement;
  readonly noche: HTMLElement;
  readonly lejos: HTMLElement;
  readonly espacio: HTMLElement;
  readonly lienzo: SVGSVGElement;
  readonly planeta: SVGGElement;
  readonly sombra: SVGElement;
  readonly sol: SVGGElement;
  readonly atmosfera: HTMLElement;
  readonly nubesDelPaso: SVGSVGElement;
  readonly nubes: readonly SVGGElement[];
  readonly cola: readonly SVGCircleElement[];
  readonly luz: SVGGElement;
  readonly brillo: SVGElement;
  readonly estallido: SVGCircleElement;
}

const px = (v: number): string => v.toFixed(1);
const k = (v: number): string => v.toFixed(4);

/**
 * What is not seen is not drawn: a layer at opacity 0 still costs its video memory, and the night,
 * space and the clouds are each the size of the screen.
 */
function verSi(el: HTMLElement | SVGElement, si: boolean): void {
  el.style.visibility = si ? '' : 'hidden';
}

function circulo(
  el: SVGCircleElement,
  c: { x: number; y: number; r: number; opacidad: number },
): void {
  el.setAttribute('cx', px(c.x));
  el.setAttribute('cy', px(c.y));
  el.setAttribute('r', px(c.r));
  el.setAttribute('opacity', k(c.opacidad));
}

function pintarLaCaida(p: PiezasDeLaCaida, c: CuadroDeLaCaida, t: number, alto: number): void {
  for (const el of p.textos) {
    el.style.opacity = k(c.texto.opacidad);
    el.style.translate = `0 ${px(c.texto.dy)}px`;
  }

  p.escena.style.opacity = k(c.angie.opacidad);
  p.escena.style.translate = `0 ${px(c.angie.dy)}px`;
  p.escena.style.scale = `${k(c.angie.sx)} ${k(c.angie.sy)}`;
  p.escena.style.filter = `brightness(${k(c.angie.brillo)})`;
  verSi(p.escena, c.angie.opacidad > 0);

  p.noche.style.opacity = k(c.noche.opacidad);
  p.noche.style.translate = `0 ${px(c.noche.dy)}px`;
  // Its top edge fades into space: a hard edge read as a curtain being pulled. The fade grows with
  // what the night went down: a fixed one made the top of the screen go see-through at once.
  const borde = Math.min(c.noche.dy, 0.39 * alto);
  p.noche.style.maskImage = borde > 0 ? `linear-gradient(transparent, #000 ${px(borde)}px)` : '';
  verSi(p.noche, c.noche.opacidad > 0);

  p.lejos.style.opacity = k(c.lejos);
  verSi(p.lejos, c.lejos > 0);
  p.espacio.style.opacity = k(c.espacio);
  p.lienzo.style.opacity = k(c.planeta.opacidad);
  verSi(p.lienzo, c.planeta.opacidad > 0);
  p.planeta.setAttribute(
    'transform',
    `translate(${px(c.planeta.x)} ${px(c.planeta.y)}) scale(${k(c.planeta.k)})`,
  );
  p.sombra.setAttribute('transform', `rotate(${px(c.planeta.sombra)})`);
  p.sol.setAttribute(
    'transform',
    `translate(${px(c.solLejano.x)} ${px(c.solLejano.y)}) scale(${k(c.solLejano.escala)})`,
  );
  p.sol.setAttribute('opacity', k(c.solLejano.opacidad));
  p.atmosfera.style.opacity = k(c.atmosfera);

  c.nubes.forEach((n, i) => {
    const g = p.nubes[i];
    if (!g) return;
    g.setAttribute('transform', `translate(${px(n.x)} ${px(n.y)}) scale(${k(n.escala)})`);
    g.setAttribute('opacity', k(n.opacidad));
  });
  verSi(
    p.nubesDelPaso,
    c.nubes.some((n) => n.opacidad > 0),
  );

  c.cola.forEach((punto, i) => {
    const el = p.cola[i];
    if (el) circulo(el, punto);
  });
  const e = c.estrella;
  p.luz.setAttribute('transform', `translate(${px(e.x)} ${px(e.y)}) scale(${k(e.escala)})`);
  p.luz.setAttribute('opacity', k(e.opacidad));
  // The sparkle turns and breathes: a still star read as a sticker.
  p.brillo.setAttribute(
    'transform',
    `rotate(${px(e.giro)}) scale(${k(1 + 0.18 * Math.sin(t * 0.03))})`,
  );
  circulo(p.estallido, c.destello);
}
