import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  Injector,
  afterNextRender,
  inject,
  input,
  output,
  signal,
  viewChild,
} from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';
import { TIEMPO_MS } from '../../components-draw/mascota-viva/escuchar';
import { SILUETA_DE_NAVE, VOZ_DE_NAVE } from '../../components-draw/tripulacion/nave-del-prologo';
import { MascotaVivaComponent } from '../../components-draw/mascota-viva/mascota-viva.component';
import { sinMovimiento } from '../../libs/muelle';
import { sonido } from '../../libs/sonido';
import { ALBA_MS, type LuzQueLlega } from '../inicio-angie';
import { musicaDeFondo } from '../musica-de-fondo';
import { PIEDRA_DE_LA_COLINA, SOMBRA_DE_LA_PIEDRA } from '../piedra-de-la-colina';
import {
  BASE_DE_LA_PIEDRA,
  CAJA_DE_LA_PIEDRA,
  CONSTELACIONES,
  CORTINAS_DE_LA_AURORA,
  CHOQUE_MS,
  LA_COLINA_APARECE_MS,
  LARGO_DE_LA_COLA,
  EXPERIENCIAS,
  LLAMADO,
  LLAMADO_SOLO,
  LLAMADO_SOLO_TACTIL,
  LLAMADO_TACTIL,
  LOMA_DEL_PLANETA,
  NOTA_DE_LA_PREGUNTA,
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
  experienciaGuardada,
  guardarExperiencia,
  type Experiencia,
  letrasDelLlamado,
  planDeLaPrueba,
  tocarPrueba,
  type CuadroDeLaCaida,
  type EscenarioDeLaCaida,
  type Lado,
} from './aviso-auriculares';
import { crearSonidoDeLaCaida, type SonidoDeLaCaida } from './sonido-de-la-caida';

type Momento = 'esperando' | 'probando' | 'preguntando' | 'cayendo' | 'retomando' | 'listo';

/** Every this many beats of the music in her headphones, Angie holds them out again. */
const TIEMPOS_ENTRE_OFRECER = 8;

/** How long the cups take to fly from her hand to the edges of the screen, and to leave them. */
const VUELO_MS = 520;
const SALIDA_MS = 360;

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

/**
 * The line in Angie's square that the captain's constellation stays above. Dancing, with the notes
 * coming out of her headphones, the highest of her reaches 0.054 of it: this leaves ~10 px of air.
 */
const AIRE_SOBRE_ANGIE = 0.03;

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
 * Before Angie's morning, still at night: she holds out her headphones to whoever plays. Taking them
 * (a touch anywhere) is the gesture the browser asks for before anything may sound, so the whole intro
 * comes with audio; "Sin sonido" goes on in silence. The cups fly to the edges of the screen, the test
 * sounds from one ear to the other, the level is asked if it never was, and then Angie turns into
 * light and falls on her little planet: on the hill, at night, where she is herself again and the sun
 * comes up.
 */
@Component({
  selector: 'app-aviso-auriculares',
  imports: [MascotaVivaComponent, NgTemplateOutlet],
  templateUrl: './aviso-auriculares.component.html',
  styleUrl: './aviso-auriculares.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    role: 'dialog',
    'aria-modal': 'true',
    'aria-labelledby': 'aa-titulo',
    '[class.aa--probando]': "momento() === 'probando'",
    '[class.aa--cayendo]': "momento() === 'cayendo'",
    '[class.aa--preguntando]': "momento() === 'preguntando'",
    '[class.aa--mudo]': '!conSonido()',
    '[class.aa--izquierda]': "suena() === 'izquierda'",
    '[class.aa--derecha]': "suena() === 'derecha'",
    '[class.aa--ambos]': "suena() === 'ambos'",
    '[hidden]': "momento() === 'listo'",
    '(pointerdown)': '$event.stopPropagation()',
    '(click)': 'alTocar($event)',
  },
})
export class AvisoAuricularesComponent {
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

  protected readonly momento = signal<Momento>('esperando');
  /**
   * Whether the headphones were taken. Until the answer it reads as yes: the offer does not look
   * switched off. The choice is the app's one switch, kept for every other sound button.
   */
  protected readonly conSonido = signal(true);
  /** El lado que está sonando en la prueba: enciende esa copa. */
  protected readonly suena = signal<Lado | null>(null);
  protected readonly estrellas = estrellasDelAlba(11, 70);
  protected readonly radioDeLaLuz = RADIO_DE_LA_LUZ;
  /** The biggest ones, away from the top strip: on a phone a cross fell on "Empezar de cero". */
  protected readonly destellos = this.estrellas.filter((e) => e.r >= 3 && e.y >= 110);
  /** Only while it was never answered: asked twice, it would be a form. */
  protected readonly pregunta = experienciaGuardada(almacen()) === null;
  protected readonly experiencias = EXPERIENCIAS;
  protected readonly nota = NOTA_DE_LA_PREGUNTA;
  /** The four bars of a level chip: as many lit as the level. */
  protected readonly barras = [0, 1, 2, 3];
  /** The answer just given, lit for the instant before the test of the headphones takes over. */
  protected readonly elegida = signal<Experiencia | null>(null);
  protected readonly ponerlos = LLAMADO_SOLO;
  protected readonly ponerlosTactil = LLAMADO_SOLO_TACTIL;
  protected readonly letrasPonerlos = letrasDelLlamado(LLAMADO_SOLO);
  protected readonly letrasPonerlosTactil = letrasDelLlamado(LLAMADO_SOLO_TACTIL);
  protected readonly llamado = LLAMADO;
  protected readonly llamadoTactil = LLAMADO_TACTIL;
  protected readonly letras = letrasDelLlamado(LLAMADO);
  protected readonly letrasTactil = letrasDelLlamado(LLAMADO_TACTIL);
  protected readonly lados = ['izquierda', 'derecha'] as const;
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

  /** The invitation to take the headphones: a button for the keyboard, a touch anywhere otherwise. */
  private readonly seguir = viewChild<ElementRef<HTMLButtonElement>>('seguir');
  private readonly sinSonidoBoton = viewChild<ElementRef<HTMLButtonElement>>('sinSonido');
  private readonly injector = inject(Injector);
  private readonly angie = viewChild.required(MascotaVivaComponent);
  private readonly aurora = viewChild.required<ElementRef<HTMLElement>>('aurora');
  private readonly cielo = viewChild.required<ElementRef<SVGSVGElement>>('cielo');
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
      // Enter takes the headphones; whoever turned the sound off before finds "Sin sonido" ready.
      const primerFoco = sonido().activo() ? this.seguir() : this.sinSonidoBoton();
      if (!this.host.closest('.gone')) primerFoco?.nativeElement.focus({ preventScroll: true });
      const alMover = (e: PointerEvent): void => this.encenderEstrellas(e);
      this.host.addEventListener('pointermove', alMover, { passive: true });
      this.destroyRef.onDestroy(() => this.host.removeEventListener('pointermove', alMover));
      const medida = new ResizeObserver(() => this.hacerLugarAlCapitan());
      medida.observe(this.host);
      this.destroyRef.onDestroy(() => medida.disconnect());
      // El primer tiempo llega con el timer y no al montar: si la vista se va enseguida, no queda
      // un cuadro pedido al motor.
      this.luego(TIEMPO_MS, () => this.marcarTiempo(0));
    });
  }

  /**
   * The music in the headphones she holds, one beat at a time: the sky beats with it, and every few
   * bars she holds them out again, in case the first time went unseen.
   */
  private marcarTiempo(tiempo: number): void {
    const momento = this.momento();
    if (momento !== 'esperando' && momento !== 'preguntando') return;
    const turno = constelacionDelTiempo(this.vuelta++, this.constelaciones.length);
    if (turno !== null) this.encenderConstelacion(turno);
    if (this.conSonido()) this.latirElCielo(tiempo);
    if (momento === 'esperando' && tiempo % TIEMPOS_ENTRE_OFRECER === 2) this.angie().ofrecer();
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
  }

  /**
   * The stars the pointer passes over spark. It is a mouse thing: a finger does not hover, it touches,
   * and a touch here goes on.
   */
  private encenderEstrellas(e: PointerEvent): void {
    const quieta = this.momento() !== 'esperando' && this.momento() !== 'preguntando';
    if (e.pointerType !== 'mouse' || quieta || sinMovimiento()) return;
    const cielo = this.cielo().nativeElement;
    const pantalla = cielo.getScreenCTM();
    if (!pantalla) return;
    const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(pantalla.inverse());
    const ahora = performance.now();
    this.encenderConstelaciones(p.x, p.y, ahora);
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

  /**
   * The captain flies over Angie's head, the only part of the sky a phone sees. But the sky grows with
   * the width and Angie with the height: in a wide, low window the ship fell on her headphones and her
   * light bulb. No fixed place works for every window, so it is measured: if it does not fit above
   * her, it shrinks from its top edge until it does.
   */
  private hacerLugarAlCapitan(): void {
    const capitan = this.cielo().nativeElement.querySelector<SVGGElement>('.aa__constelacion');
    const angie = this.host.querySelector('.aa__escena');
    if (!capitan || !angie) return;
    capitan.style.removeProperty('scale');
    const nave = capitan.getBoundingClientRect();
    const caja = angie.getBoundingClientRect();
    // Her headphones and the raised bulb reach this high in her square drawing, dancing included.
    const cabeza = caja.top + caja.height * AIRE_SOBRE_ANGIE;
    const alto = nave.bottom - nave.top;
    if (!alto || nave.bottom <= cabeza) return;
    capitan.style.scale = String(Math.max(0.5, (cabeza - nave.top) / alto));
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
    const grupo = this.cielo().nativeElement.querySelectorAll<SVGGElement>('.aa__constelacion')[i];
    if (!grupo) return;
    const duracion = { duration: 3200, easing: 'ease-in-out' };
    grupo
      .querySelector('.aa__trazos')
      ?.animate(
        [
          { strokeOpacity: 0.3 },
          { strokeOpacity: 0.85, offset: 0.2 },
          { strokeOpacity: 0.85, offset: 0.6 },
          { strokeOpacity: 0.3 },
        ],
        duracion,
      );
    grupo
      .querySelector('.aa__dibujo')
      ?.animate(
        [
          { opacity: 0 },
          { opacity: 0.75, offset: 0.25 },
          { opacity: 0.75, offset: 0.6 },
          { opacity: 0 },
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
   * A touch outside the levels: they hop one after the other and the invitation lights up, so the
   * touch is answered and says where to go. Without it, a dead touch read as a broken page.
   */
  private senalarLosNiveles(): void {
    if (sinMovimiento()) return;
    this.host
      .querySelectorAll<HTMLElement>('.aa__opcion')
      .forEach((opcion, i) =>
        opcion.animate(
          [{ translate: '0 0' }, { translate: '0 -7px', offset: 0.35 }, { translate: '0 0' }],
          { duration: 420, delay: i * 70, easing: 'cubic-bezier(0.34, 1.6, 0.64, 1)' },
        ),
      );
    this.host.querySelector('.aa__instruccion')?.animate(
      [
        { color: '#ffd46a', scale: 1.06 },
        { color: 'rgba(244, 236, 246, 0.78)', scale: 1 },
      ],
      { duration: 700, easing: 'ease-out' },
    );
  }

  /**
   * A touch anywhere takes the headphones: looking for a button was a chore. Not on "Sin sonido",
   * which goes on in silence, nor on "Empezar de cero". Once the question is up, only a level goes on.
   */
  protected alTocar(e: MouseEvent): void {
    e.stopPropagation();
    const tocado = e.target as Element | null;
    if (tocado?.closest('.aa__de-cero')) return;
    if (this.momento() === 'esperando') {
      this.elegirSonido(!tocado?.closest('.aa__sin-sonido'));
      return;
    }
    if (this.momento() !== 'preguntando') return;
    const respuesta = tocado
      ?.closest<HTMLElement>('[data-experiencia]')
      ?.getAttribute('data-experiencia') as Experiencia | null | undefined;
    // Required: a touch outside the levels does not go on, it shows where to touch.
    if (!respuesta) {
      this.senalarLosNiveles();
      return;
    }
    guardarExperiencia(almacen(), respuesta);
    this.elegida.set(respuesta);
    this.seguirAdelante();
  }

  /**
   * The answer to the offer. The sound is switched and unlocked here, inside the touch: some browsers
   * only accept it in the gesture itself.
   */
  private elegirSonido(con: boolean): void {
    this.conSonido.set(con);
    sonido().alternar(con);
    if (con) {
      sonido().desbloquear();
      // Given for good: her hand stays empty from here on, also while the level is asked. On the
      // element and not through a signal, in the same frame the cups start flying from her hand.
      this.host.classList.add('aa--dados');
    }
    // With a game to resume the touch is only the gesture that lets it sound (ADR 0015): no test.
    if (con && !this.retoma()) this.probar();
    else this.despuesDelSonido();
  }

  /** The level, if it was never asked; otherwise on to the hill, or back where the game was. */
  private despuesDelSonido(): void {
    if (this.pregunta && this.elegida() === null) this.preguntar();
    else this.seguirAdelante();
  }

  private seguirAdelante(): void {
    if (this.retoma()) this.seguirDondeQuedo();
    else this.caer();
  }

  /**
   * The question takes the place of the offer. The focus goes to the group and not to a level: a level
   * with the focus ring looked already chosen, and nudged the answer. Tab goes to the first one.
   */
  private preguntar(): void {
    this.momento.set('preguntando');
    afterNextRender(
      () => this.host.querySelector<HTMLElement>('.aa__pregunta')?.focus({ preventScroll: true }),
      { injector: this.injector },
    );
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

  protected pedirEmpezarDeCero(e: MouseEvent): void {
    e.stopPropagation();
    this.empezarDeCero.emit();
  }

  private probar(): void {
    const plan = planDeLaPrueba();
    const salida = sonido().salida();
    if (salida) tocarPrueba(salida, plan);
    if (sinMovimiento()) {
      this.despuesDelSonido();
      return;
    }
    this.momento.set('probando');
    this.ponerseLosAuriculares();
    // Without her headphones she listens to where the sound is: she leans toward that side.
    const vuelca: Record<Lado, () => void> = {
      izquierda: () => this.angie().inclinarse(-1),
      derecha: () => this.angie().inclinarse(1),
      ambos: () => this.angie().saltar(0.7),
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
      this.despuesDelSonido();
    });
  }

  /**
   * The cups fly from her hand to the edges of the screen, each to its side, growing on the way: the
   * screen is the head of whoever plays. Measured from where they are in her hand, which swings.
   */
  private ponerseLosAuriculares(): void {
    const enLaMano = (lado: string): DOMRect | undefined =>
      this.host.querySelector(`.aa__copa-mano--${lado}`)?.getBoundingClientRect();
    const desde = { izquierda: enLaMano('izquierda'), derecha: enLaMano('derecha') };
    this.host.classList.add('aa--puestos');
    for (const lado of this.lados) {
      const copa = this.host.querySelector(`.aa__puesto--${lado} .aa__copa-vuelo`);
      const puesto = this.host.querySelector<SVGSVGElement>(`.aa__puesto--${lado}`);
      const origen = desde[lado];
      if (!copa || !puesto || !origen?.height) continue;
      const destino = copa.getBoundingClientRect();
      const dx = origen.left + origen.width / 2 - (destino.left + destino.width / 2);
      const dy = origen.top + origen.height / 2 - (destino.top + destino.height / 2);
      const k = origen.height / destino.height;
      const giro = lado === 'izquierda' ? -8 : 8;
      // An arc and not a straight line: they are tossed up and land on the ears.
      puesto.animate(
        [
          { translate: `${dx}px ${dy}px`, scale: k, rotate: `${-giro}deg` },
          {
            translate: `${dx * 0.45}px ${dy * 0.45 - destino.height * 0.5}px`,
            scale: (k + 1) / 2,
            rotate: `${giro * 2}deg`,
            offset: 0.5,
          },
          { translate: '0 0', scale: 1, rotate: `${giro}deg` },
        ],
        { duration: VUELO_MS, easing: 'cubic-bezier(0.3, 0.7, 0.4, 1.15)' },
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
      textos: [una<HTMLElement>('.aa__titulo'), una<HTMLElement>('.aa__pie')],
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
   * The notice does not come back, so they never move again.
   */
  private aquietarElAviso(): void {
    for (const animacion of this.host.getAnimations({ subtree: true })) {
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
  /** Angie with her halo and her floor of light. */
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

/** With storage blocked, even reading the `localStorage` property throws. */
function almacen(): Storage | null {
  try {
    return typeof localStorage === 'undefined' ? null : localStorage;
  } catch {
    return null;
  }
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
