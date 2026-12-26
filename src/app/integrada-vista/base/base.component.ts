import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  Injector,
  ViewEncapsulation,
  afterNextRender,
  computed,
  inject,
  input,
  linkedSignal,
  output,
  signal,
  viewChild,
  viewChildren,
} from '@angular/core';
import { gsap } from 'gsap';
import { MascotaVivaComponent } from '../../components-draw/mascota-viva/mascota-viva.component';
import { RemacheComponent } from '../../components-draw/remache/remache.component';
import { gradientesDeNaves } from '../../components-draw/tripulacion/nave-del-prologo';
import { Tripulante } from '../../components-draw/tripulacion/tripulante';
import { OBRAS, obraDe, partesEnPie, pasajeA, type Obra } from '../../libs/la-base';
import { sinMovimiento } from '../../libs/muelle';
import { saldoDe, type Partida } from '../../libs/partida';
import { tokensDeCodigo } from '../../libs/resaltado-de-codigo';
import { sonido } from '../../libs/sonido';
import { el } from '../../libs/svg';
import type { Visor } from '../cinematicas/camara';
import { tocarEfecto } from '../efectos-grabados';
import { MonedaComponent } from '../taller/moneda.component';
import { VueloComponent } from '../vuelo/vuelo.component';
import { BalizaComponent } from './baliza.component';
import { ConstruirComponent } from '../construir/construir.component';
import { LoConstruidoComponent } from '../construir/lo-construido.component';
import { dondeCrece } from '../construir/pasto-de-la-base';
import {
  ANGULOS,
  ESTRELLAS,
  FLORES,
  HILOS,
  PASTO,
  RADIO,
  armarEscena,
  enElSuelo,
  verdeCon,
} from './base-escena';
import { MercadoComponent } from './mercado.component';
import { TesoreriaComponent, type EstadoDeParte } from './tesoreria.component';

/** The screen settles first; then a part, its coin, and the next part. */
const ANTES_MS = 750;
const ANTES_DE_GIRAR_MS = 350;
const GIRA_MS = 900;
const ENTRE_PARTES_MS = 300;
const ANTES_DEL_PAGO_MS = 480;
const ENTRE_MONEDAS_MS = 120;
/** The last coin lands, the bell stops, and the ship is theirs. */
const DESPUES_DE_CONSTRUIR_MS = 900;
/** The mouth of the hopper, from the foot of the treasury. */
const TOLVA = { x: 24, y: -190 } as const;
const NOMBRES: Readonly<Record<Obra['id'], string>> = {
  tesoreria: $localize`La tesorería`,
  mercado: $localize`El mercado`,
  baliza: $localize`:@@obra-baliza:La baliza`,
};
/** What says that the hand wants the ship already, while the building still goes up. */
const TECLAS_DE_VUELO = /^(Arrow(Left|Right|Up|Down)|Key[WASD])$/;
/** How they left the base: flying to the other planet, or with the button. */
export type SalidaDeLaBase = 'volando' | 'boton';

/** Where each ship flies, and its size: the captain ahead. */
const FORMACION = [
  { i: 1, x: -104, y: -50, s: 0.5 },
  { i: 2, x: -112, y: 50, s: 0.5 },
  { i: 0, x: 0, y: 0, s: 0.66 },
] as const;

/**
 * The base when a chapter closes (ADR 0045): the building of that chapter goes up part by part, one
 * per challenge solved, and what the chapter paid goes into the treasury. Then the crew leaves for
 * the next planet, and the trip is paid with those coins; if they are not enough, on credit.
 *
 * The buildings work as what they teach, with the signals of this very component: the treasury is
 * `monedas`, the market is `alcanza`, which reads it, and the beacon is an effect that reads it too.
 */
@Component({
  selector: 'app-base',
  imports: [
    BalizaComponent,
    ConstruirComponent,
    LoConstruidoComponent,
    MascotaVivaComponent,
    MercadoComponent,
    MonedaComponent,
    RemacheComponent,
    TesoreriaComponent,
    VueloComponent,
  ],
  templateUrl: './base.component.html',
  styleUrls: ['./obras.css', './base.component.css'],
  // The drawings of the buildings are components of their own, and share these styles.
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '(document:pointermove)': 'mirar($event)',
    '(document:pointerdown)': 'tomarElMando($event)',
    '(document:keydown)': 'tomarElMando($event)',
  },
})
export class BaseComponent {
  protected readonly textos = {
    laBase: $localize`La base`,
    construir: $localize`Construir`,
    viajar: $localize`Viajar`,
    viajarFiado: $localize`Viajar fiado`,
    monedas: $localize`monedas`,
    debes: (cuantas: number) => $localize`Debes ${cuantas}:cuantas:`,
    enPie: (hechas: number, partes: number) => $localize`${hechas}:hechas: de ${partes}:partes:`,
  };
  readonly partida = input.required<Partida>();
  /** The position of the chapter that has just closed. */
  readonly concepto = input.required<number>();
  /** The number of the chapter the trip opens. */
  readonly destino = input.required<number>();
  /** The balance last seen on screen: the new coins are counted from there. */
  readonly vistas = input(0);
  readonly viajar = output<SalidaDeLaBase>();
  /** What was built by hand, as a new saved game: this one is not kept here. */
  readonly cambio = output<Partida>();

  protected readonly pasaje = computed(() => pasajeA(this.destino()));
  private readonly saldo = computed(() => saldoDe(this.partida()));
  /** Already paid when they come back to a base they had left. */
  protected readonly porPagar = computed(() =>
    this.partida().viajes.includes(this.destino()) ? 0 : this.pasaje(),
  );
  protected readonly fiado = computed(() => this.porPagar() > this.saldo());

  protected readonly monedas = linkedSignal(() => this.vistas());
  protected readonly alcanza = computed(() => this.monedas() >= this.pasaje());

  /** How many parts of the new building have landed so far. */
  private readonly llegaron = signal(0);
  private readonly nueva = computed(() => obraDe(this.concepto()));
  protected readonly obras = computed(() =>
    OBRAS.filter((o) => o.concepto <= this.concepto()).map((obra) => {
      const enPie = partesEnPie(obra, this.partida().establecidos);
      let orden = 0;
      const estados = enPie.map((hecha): EstadoDeParte => {
        if (!hecha) return 'falta';
        return obra !== this.nueva() || orden++ < this.llegaron() ? 'en-pie' : 'por-llegar';
      });
      return {
        id: obra.id,
        nombre: NOMBRES[obra.id],
        angulo: ANGULOS[obra.id],
        estados,
        hechas: estados.filter((e) => e === 'en-pie').length,
        partes: obra.partes,
      };
    }),
  );
  protected readonly tesoreria = computed(() => this.obras().find((o) => o.id === 'tesoreria'));
  protected readonly mercado = computed(() => this.obras().find((o) => o.id === 'mercado'));
  protected readonly baliza = computed(() => this.obras().find((o) => o.id === 'baliza'));
  /** Each building that reads the treasury has its thread, from when its first part stands. */
  protected readonly hilos = computed(() =>
    this.obras()
      .filter((o) => o.id !== 'tesoreria' && o.estados[0] === 'en-pie')
      .map((o) => HILOS[o.id as keyof typeof HILOS]),
  );
  protected readonly terminada = signal(false);
  /** Nothing else goes up or falls: from here on the ship can be flown. */
  private readonly construida = signal(false);
  /** Without movement, or with the background life paused, the base stays a drawing with its button. */
  private readonly quieta = signal(sinMovimiento());
  protected readonly sePuedeVolar = computed(
    () =>
      this.construida() &&
      !this.quieta() &&
      !this.construyendo() &&
      (this.enVuelo() || !this.saliendo()),
  );
  /** The screen to build by hand (ADR 0048), and whether it already covers this one. */
  protected readonly construyendo = signal(false);
  protected readonly tapada = signal(false);
  /** The still drawing is made again: it is there at once, without turning into place. */
  protected readonly reaparece = signal(false);
  /** From then on its parts do not fall into place again. */
  protected readonly yaConstruida = signal(false);
  /** The flight is on the screen, in the place of the still drawing. */
  protected readonly enVuelo = signal(false);
  protected readonly despego = signal(false);
  protected readonly verde = computed(() =>
    verdeCon(this.obras().reduce((n, o) => n + o.hechas, 0)),
  );

  protected readonly codigo = computed(() => ({
    tesoreria: tokensDeCodigo($localize`monedas = signal(${this.monedas()}:saldo:)`),
    mercado: tokensDeCodigo(
      $localize`alcanza = computed(\n  () => monedas() >= ${this.pasaje()}:pasaje:\n)`,
    ),
    baliza: tokensDeCodigo($localize`effect(() =>\n  destellar(monedas())\n)`),
  }));

  private readonly visor = signal<Visor>({ ancho: 1600, alto: 720 });
  /** The height of the bar above the drawing: the flight takes the whole screen. */
  protected readonly desdeArriba = signal(0);
  /** The planet arrives as the last chapter left it, and turns until the new building is in sight. */
  private readonly yaGiro = signal(false);
  protected readonly escena = computed(() =>
    armarEscena(this.visor(), this.obras().length, this.obras().length - (this.yaGiro() ? 0 : 1)),
  );
  protected readonly marco = computed(() => {
    const { x, y, ancho, alto } = this.escena().vista;
    return `${x} ${y} ${ancho} ${alto}`;
  });
  protected readonly radio = RADIO;
  protected readonly angulos = ANGULOS;
  protected readonly construido = computed(() => this.partida().construido);
  /** The grass goes up with what was raised, and leaves its place to what was put there. */
  private readonly crece = computed(() => dondeCrece(this.construido()));
  private readonly encima = <T extends { readonly giro: number }>(
    matas: readonly T[],
  ): readonly (T & { readonly alza: number })[] =>
    matas.flatMap((m) => {
      const alza = this.crece()(m.giro);
      return alza === null ? [] : [{ ...m, alza }];
    });
  protected readonly pasto = computed(() => this.encima(PASTO));
  protected readonly flores = computed(() => this.encima(FLORES));
  protected readonly estrellas = ESTRELLAS;

  private readonly titulo = viewChild.required<ElementRef<HTMLElement>>('titulo');
  private readonly lienzo = viewChild.required<ElementRef<HTMLElement>>('lienzo');
  // The still drawing is not there anymore once they fly.
  private readonly defs = viewChild<ElementRef<SVGDefsElement>>('defs');
  private readonly flota = viewChild<ElementRef<SVGGElement>>('flota');
  private readonly caen = viewChild<ElementRef<SVGGElement>>('caen');
  private readonly vuelo = viewChild<VueloComponent>('vuelo');
  private readonly botonDeConstruir = viewChild<ElementRef<HTMLElement>>('botonDeConstruir');
  private readonly hilosPuestos = viewChildren<ElementRef<SVGPathElement>>('hilo');
  private readonly injector = inject(Injector);
  private naves: Tripulante[] = [];
  private timers: ReturnType<typeof setTimeout>[] = [];
  /** Coins on their way to the box: they count when they land. */
  private enElAire = 0;
  protected readonly saliendo = signal(false);

  constructor() {
    const destroyRef = inject(DestroyRef);
    const host = (inject(ElementRef) as ElementRef<HTMLElement>).nativeElement;
    afterNextRender(() => {
      const caja = this.lienzo().nativeElement;
      const medir = (): void => {
        this.visor.set({ ancho: caja.clientWidth || 1600, alto: caja.clientHeight || 720 });
        this.desdeArriba.set(caja.offsetTop);
      };
      medir();
      const reducido = matchMedia('(prefers-reduced-motion: reduce)');
      const mirarSiSeMueve = (): void =>
        this.quieta.set(reducido.matches || host.closest('.fondo-en-pausa') !== null);
      mirarSiSeMueve();
      const alCambiar = (): void => {
        mirarSiSeMueve();
        // In the middle of the trip there is no drawing to go back to: they arrive.
        if (this.quieta() && this.despego()) this.viajar.emit('volando');
        else if (this.quieta() && this.enVuelo()) this.volverAlDibujo();
      };
      reducido.addEventListener('change', alCambiar);
      destroyRef.onDestroy(() => reducido.removeEventListener('change', alCambiar));
      const observador = new ResizeObserver(medir);
      observador.observe(caja);
      destroyRef.onDestroy(() => observador.disconnect());

      this.dibujarLaFlota();
      this.titulo().nativeElement.focus({ preventScroll: true });
      if (sinMovimiento() || this.obras().length < 2) this.yaGiro.set(true);
      else this.luego(ANTES_DE_GIRAR_MS, () => this.yaGiro.set(true));
      if (sinMovimiento()) this.darPorConstruida();
      else this.construir();
    });
    destroyRef.onDestroy(() => this.soltarElDibujo());
  }

  private soltarElDibujo(): void {
    this.limpiar();
    for (const n of this.naves) n.apagar();
    this.naves = [];
    const caen = this.caen()?.nativeElement;
    if (caen) gsap.killTweensOf(caen.querySelectorAll('*'));
  }

  /** In the pixels of the screen, for what is not part of the drawing: the code, Remache, Angie. */
  protected enPantalla(x: number, y: number): { readonly left: number; readonly top: number } {
    const { vista, escala } = this.escena();
    return { left: (x - vista.x) * escala, top: (y - vista.y) * escala };
  }
  protected suelo(angulo: number): { readonly left: number; readonly top: number } {
    const p = enElSuelo(angulo, this.escena().giro);
    return this.enPantalla(p.x, p.y);
  }

  private dibujarLaFlota(): void {
    const defs = this.defs()?.nativeElement;
    const flota = this.flota()?.nativeElement;
    if (!defs || !flota) return;
    gradientesDeNaves(defs, 'base');
    this.naves = FORMACION.map(({ i, x, y, s }) => {
      const g = el(flota, 'g', {
        transform: `translate(${x} ${y}) scale(${s})`,
      });
      return new Tripulante(g, i, defs, 'base');
    });
  }

  protected mirar(e: PointerEvent): void {
    for (const n of this.naves) n.mirar(e.clientX, e.clientY);
  }

  /** Who already wants to fly does not wait for the building: it is finished at once. */
  protected tomarElMando(e: PointerEvent | KeyboardEvent): void {
    if (this.construida() || this.saliendo() || this.quieta() || this.construyendo()) return;
    if (e instanceof KeyboardEvent) {
      if (!TECLAS_DE_VUELO.test(e.code) || e.ctrlKey || e.metaKey || e.altKey) return;
    } else if (!(e.target instanceof Node) || !this.lienzo().nativeElement.contains(e.target))
      return;
    this.darPorConstruida();
  }

  protected alTomarElVuelo(): void {
    this.soltarElDibujo();
    this.enVuelo.set(true);
  }
  /** The flight, if it was there, starts over when they come back: the ship waits at the base. */
  protected irAConstruir(): void {
    if (this.construyendo() || this.saliendo() || this.despego()) return;
    if (!tocarEfecto('toque')) sonido().efecto('toque');
    this.darPorConstruida();
    this.construyendo.set(true);
    if (this.enVuelo()) this.volverAlDibujo();
  }
  protected alTaparse(): void {
    this.soltarElDibujo();
    this.tapada.set(true);
  }
  /** What was spent is already counted there: the treasury opens with what is left. */
  protected volverDeConstruir(conTeclado: boolean): void {
    this.monedas.set(this.saldo());
    this.tapada.set(false);
    this.construyendo.set(false);
    this.volverAlDibujo(() =>
      ((conTeclado && this.botonDeConstruir()) || this.titulo()).nativeElement.focus({
        preventScroll: true,
      }),
    );
  }

  private volverAlDibujo(despues?: () => void): void {
    this.enVuelo.set(false);
    this.reaparece.set(true);
    this.yaConstruida.set(true);
    afterNextRender(
      () => {
        this.dibujarLaFlota();
        // With everything already where it goes, what changes from here on can move again.
        void this.lienzo().nativeElement.offsetWidth;
        this.reaparece.set(false);
        despues?.();
      },
      { injector: this.injector },
    );
  }

  /** The edge of the sky is behind: what the trip costs leaves the treasury, and the bars leave. */
  protected pagarEnVuelo(): void {
    if (this.despego() || this.saliendo()) return;
    this.despego.set(true);
    if (!tocarEfecto('toque')) sonido().efecto('toque');
    this.monedas.update((n) => n - this.porPagar());
  }

  private luego(ms: number, hacer: () => void): void {
    this.timers.push(setTimeout(hacer, ms));
  }
  private limpiar(): void {
    for (const t of this.timers) clearTimeout(t);
    this.timers = [];
  }

  private cuantasEnPie(): number {
    const obra = this.nueva();
    return obra ? partesEnPie(obra, this.partida().establecidos).filter(Boolean).length : 0;
  }

  /**
   * Each part lands with the coin its challenge paid; a finished building rings, and pays its parts
   * again. The coins already counted before (a reload in the middle of the chapter) do not fall twice.
   */
  private construir(): void {
    const partes = this.cuantasEnPie();
    const entera = partes === this.nueva()?.partes;
    let nuevas = this.saldo() - this.monedas();
    if (nuevas < 0) this.monedas.set(this.saldo());
    let ms = this.obras().length < 2 ? ANTES_MS : ANTES_DE_GIRAR_MS + GIRA_MS;
    for (let k = 0; k < partes; k++, ms += ENTRE_PARTES_MS) {
      const paga = nuevas-- > 0;
      this.luego(ms, () => {
        this.llegaron.update((n) => n + 1);
        if (paga) this.echarUnaMoneda();
      });
    }
    if (entera)
      this.luego(ms, () => {
        this.terminada.set(true);
        this.naves.forEach((n, k) => {
          n.animoUnRato('contenta', 1.6);
          n.saltito(16, 0.09 * k);
        });
      });
    ms += ANTES_DEL_PAGO_MS;
    for (; nuevas > 0; nuevas--, ms += ENTRE_MONEDAS_MS)
      this.luego(ms, () => this.echarUnaMoneda());
    this.luego(ms + DESPUES_DE_CONSTRUIR_MS, () => this.construida.set(true));
  }

  /** Everything where it ends up, for who does not want movement and for who does not wait. */
  private darPorConstruida(): void {
    this.limpiar();
    const caen = this.caen()?.nativeElement;
    if (caen) {
      gsap.killTweensOf(caen.querySelectorAll('*'));
      caen.replaceChildren();
    }
    this.enElAire = 0;
    this.yaGiro.set(true);
    this.llegaron.set(this.cuantasEnPie());
    this.monedas.set(this.saldo());
    this.terminada.set(this.cuantasEnPie() === this.nueva()?.partes);
    this.construida.set(true);
  }

  private dibujarMoneda(caen: SVGGElement, x: number, y: number): SVGGElement {
    const g = el(caen, 'g', { transform: `translate(${x} ${y})` });
    const moneda = el(g, 'g');
    el(moneda, 'circle', { r: 15, fill: '#f5b942', stroke: '#4b2a14', 'stroke-width': 3 });
    el(moneda, 'circle', { r: 10, fill: '#ffd873' });
    return moneda;
  }

  private echarUnaMoneda(): void {
    const caen = this.caen()?.nativeElement;
    if (!caen) return;
    this.enElAire++;
    const moneda = this.dibujarMoneda(caen, TOLVA.x, TOLVA.y);
    gsap.fromTo(
      moneda,
      { y: -250, scaleX: 0.3 },
      {
        y: 0,
        scaleX: 1,
        duration: 0.42,
        ease: 'power2.in',
        onComplete: () => {
          moneda.parentNode?.removeChild(moneda);
          if (this.enElAire === 0) return;
          this.enElAire--;
          this.monedas.update((n) => n + 1);
          this.avisar();
        },
      },
    );
  }

  /** The treasury changed: it feels it, and tells whoever reads it, along the thread. */
  private avisar(): void {
    if (sinMovimiento()) return;
    const caja = this.lienzo().nativeElement.querySelector('.base__tesoreria');
    if (caja)
      gsap
        .timeline()
        .to(caja, { scaleY: 0.95, scaleX: 1.03, svgOrigin: '0 0', duration: 0.05 })
        .to(caja, { scaleY: 1, scaleX: 1, duration: 0.3, ease: 'elastic.out(1.1, 0.5)' });
    for (const { nativeElement: hilo } of this.hilosPuestos()) {
      const largo = hilo.getTotalLength();
      const punto = el(hilo.parentElement!, 'circle', { r: 9, class: 'base__aviso' });
      const va = { t: 0 };
      gsap.to(va, {
        t: 1,
        duration: 0.5,
        ease: 'power1.inOut',
        onUpdate: () => {
          const p = hilo.getPointAtLength(va.t * largo);
          punto.setAttribute('cx', String(p.x));
          punto.setAttribute('cy', String(p.y));
        },
        onComplete: () => punto.remove(),
      });
    }
  }

  /** The fare leaves the box, and the crew leaves with it. */
  protected salir(): void {
    if (this.saliendo()) return;
    this.saliendo.set(true);
    if (!tocarEfecto('toque')) sonido().efecto('toque');
    const vuelo = this.enVuelo() ? this.vuelo() : null;
    this.darPorConstruida();
    const pasaje = this.porPagar();
    if (sinMovimiento()) {
      this.viajar.emit('boton');
      return;
    }
    if (vuelo) {
      this.monedas.update((n) => n - pasaje);
      void vuelo.irse().then(() => this.viajar.emit('boton'));
      return;
    }
    const caen = this.caen()?.nativeElement;
    if (pasaje > 0) {
      this.monedas.update((n) => n - pasaje);
      this.avisar();
      if (caen && !this.fiado())
        for (let k = 0; k < pasaje; k++) {
          const moneda = this.dibujarMoneda(caen, TOLVA.x, TOLVA.y);
          gsap.to(moneda, {
            x: 40 + k * 34,
            y: -170 - k * 22,
            opacity: 0,
            duration: 0.55,
            delay: k * 0.07,
            ease: 'power2.out',
          });
        }
    }
    const { vista, naves } = this.escena();
    const lejos = vista.ancho / (FORMACION[0].s * naves.escala);
    void Promise.all(this.naves.map((n, k) => n.irse(lejos, 0.45 + 0.08 * k))).then(() =>
      this.viajar.emit('boton'),
    );
  }
}
