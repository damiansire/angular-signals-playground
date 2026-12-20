import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  afterNextRender,
  computed,
  inject,
  signal,
  viewChild,
  viewChildren,
} from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { TIEMPO_MS } from '../../components-draw/mascota-viva/escuchar';
import { MascotaVivaComponent } from '../../components-draw/mascota-viva/mascota-viva.component';
import { sinMovimiento } from '../../libs/muelle';
import { sonido } from '../../libs/sonido';
import { MUSICA_EMISORAS } from '../musica-emisoras';
import { tocarGrabada } from '../musica-grabada';
import type { Musica } from '../musica-del-presentimiento';
import { PIEDRA_DE_LA_COLINA } from '../piedra-de-la-colina';
import { CosechaComponent } from './cosecha.component';
import { ESTRELLAS, FLORES, FLORES_DE_LEJOS, MANZANAS, MATAS, PRADERAS } from './planeta-dibujo';
import {
  DURA,
  HUERTO_INICIAL,
  LUGARES,
  amanecer,
  cieloA,
  crearRutina,
  gradosDelCantero,
  trabajar,
  type Accion,
  type Cantero,
  type Cultivo,
  type Momento,
  type Paso,
} from './rutina';

/** Something that happens at a second of an action. */
type Hito = readonly [segundo: number, hace: () => void];

type EnLaMano = Cultivo | 'regadera' | 'semillas' | null;

/** In the house, at its door or out on the path. */
type Profundidad = 'adentro' | 'umbral' | 'afuera';

/** The themes of this first version: none of their names tells how the story ends. */
const TEMAS = (['colina', 'manual', 'arco1', 'casa'] as const).flatMap(
  (m) => MUSICA_EMISORAS[m].emisoras,
);
const VOLUMEN = 0.34;
/** Times each theme goes round before the next one comes in by itself. */
const VUELTAS = 2;

const QUIETO_MS = 4000;
const CANASTA_LLENA = 6;

/**
 * Angie's little planet: she lives there while the music plays. One lap is one day, and what she does
 * in it is in `rutina.ts`; here it is drawn. The planet turns under her and she stays in the middle
 * of the screen, so one transform moves the whole world.
 */
@Component({
  selector: 'app-planeta',
  imports: [CosechaComponent, MascotaVivaComponent, RouterLink],
  templateUrl: './planeta.component.html',
  styleUrl: './planeta.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PlanetaComponent {
  protected readonly rayos = Array.from({ length: 12 }, (_, i) => i * 30);
  protected readonly estrellas = ESTRELLAS;
  protected readonly matas = MATAS;
  protected readonly flores = FLORES;
  protected readonly praderas = PRADERAS;
  protected readonly floresDeLejos = FLORES_DE_LEJOS;
  protected readonly manzanas = MANZANAS;
  protected readonly piedra = PIEDRA_DE_LA_COLINA;
  protected readonly gradosDelCantero = gradosDelCantero;
  /** The fence goes along the whole garden, a little past its plots. */
  protected readonly cerca = Array.from({ length: 11 }, (_, i) => LUGARES.huerto - 20 + i * 4);
  protected readonly bichos = [24, 47, 83, 101, 139, 158, 197, 221, 256, 283, 317, 338];

  private readonly angie = viewChild.required(MascotaVivaComponent);
  private readonly mundo = viewChild.required<ElementRef<HTMLElement>>('mundo');
  private readonly luces = viewChild.required<ElementRef<HTMLElement>>('luces');
  private readonly tinte = viewChild.required<ElementRef<HTMLElement>>('tinte');
  private readonly alba = viewChild.required<ElementRef<HTMLElement>>('alba');
  private readonly tarde = viewChild.required<ElementRef<HTMLElement>>('tarde');
  private readonly noche = viewChild.required<ElementRef<HTMLElement>>('noche');
  private readonly sol = viewChild.required<ElementRef<HTMLElement>>('sol');
  private readonly luna = viewChild.required<ElementRef<HTMLElement>>('luna');
  private readonly nubes = viewChildren<ElementRef<HTMLElement>>('nube');

  // ─── Her day ─────────────────────────────────────────────────────────────────────────────────

  protected readonly canteros = signal<readonly Cantero[]>(HUERTO_INICIAL);
  protected readonly canasta = signal<readonly Cultivo[]>(['tomate', 'zanahoria']);
  protected readonly enMano = signal<EnLaMano>(null);
  protected readonly verduraEnMano = computed<Cultivo | null>(() => {
    const m = this.enMano();
    return m === 'regadera' || m === 'semillas' ? null : m;
  });
  protected readonly comida = signal<{ cultivo: Cultivo; quedan: number } | null>(null);
  /** Her idea is in her hand unless she holds something else. */
  protected readonly conLamparita = computed(
    () => this.enMano() === null && this.comida() === null,
  );
  protected readonly profundidad = signal<Profundidad>('afuera');
  protected readonly puerta = signal(false);
  protected readonly ventanas = signal(false);
  protected readonly ronca = signal(false);
  protected readonly agachada = signal(false);
  protected readonly regando = signal(false);
  protected readonly sembrando = signal(false);
  protected readonly manzana = signal(false);
  protected readonly estrellaFugaz = signal(false);
  protected readonly senal = signal(false);
  protected readonly vida = signal(false);
  protected readonly flota = signal<'notas' | 'zzz' | null>(null);

  private pasoActual: Paso | null = null;
  private caminaba = false;
  private hitos: Hito[] = [];
  private tiempo = -1;

  // ─── The music ───────────────────────────────────────────────────────────────────────────────

  private readonly indice = signal(0);
  protected readonly tema = computed(() => TEMAS[this.indice()]);
  protected readonly sonando = signal(false);
  private musica: Musica | null = null;
  private siguiente: ReturnType<typeof setTimeout> | undefined;

  protected readonly escondido = signal(false);
  private esconder: ReturnType<typeof setTimeout> | undefined;

  constructor() {
    const destroyRef = inject(DestroyRef);
    // `?desde=regar` opens the day at that action: to review one without waiting for the lap.
    const pedida = inject(ActivatedRoute).snapshot.queryParamMap.get('desde');
    const desde = pedida && pedida in DURA ? (pedida as Accion) : undefined;
    let cuadro = 0;
    afterNextRender(() => {
      // Without movement the planet is one still picture: Angie on her stone, at sunset.
      const quieta = sinMovimiento();
      const rutina = crearRutina(this.canteros, quieta ? 'escuchar' : desde);
      this.pintar(rutina.avanzar(0));
      if (quieta) return;
      let ultimo = performance.now();
      const correr = (ahora: number): void => {
        // A hidden tab stops the clock: she goes on where she was instead of jumping ahead.
        const dt = Math.min(0.05, Math.max(0, (ahora - ultimo) / 1000));
        ultimo = ahora;
        this.pintar(rutina.avanzar(dt));
        cuadro = requestAnimationFrame(correr);
      };
      cuadro = requestAnimationFrame(correr);
    });
    destroyRef.onDestroy(() => {
      cancelAnimationFrame(cuadro);
      clearTimeout(this.esconder);
      this.callar();
    });
  }

  private pintar(m: Momento): void {
    const giro = `rotate(${m.grados.toFixed(3)}deg)`;
    this.mundo().nativeElement.style.transform = giro;
    this.luces().nativeElement.style.transform = giro;
    this.pintarCielo(m);

    if (m.paso !== this.pasoActual || !!m.caminata !== this.caminaba) {
      this.pasoActual = m.paso;
      this.caminaba = !!m.caminata;
      if (m.caminata) this.salirHacia(m.paso);
      else this.empezar(m.paso);
    }
    if (m.caminata) {
      this.angie().caminar(m.caminata.fase, m.caminata.apertura, -1);
      return;
    }
    while (this.hitos.length && this.hitos[0][0] <= m.hace) this.hitos.shift()![1]();
    if (m.paso.accion === 'escuchar') {
      const tiempo = Math.floor((m.hace * 1000) / TIEMPO_MS);
      if (tiempo !== this.tiempo && m.hace > 1.6 && m.hace < DURA.escuchar - 1) {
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
    // Behind the sky: over a sky still lit, its edge showed as a dark arch around the planet.
    opaco(this.tinte(), c.noche ** 3);
    opaco(this.luces(), c.noche);
    // By day nothing of the night is kept: its stars would twinkle unseen, and the layer of the lights
    // is as big as the planet's.
    for (const el of [this.noche(), this.luces()])
      el.nativeElement.style.display = c.noche > 0 ? 'block' : 'none';
    opaco(this.luna(), c.noche);
    const astro = (el: ElementRef<HTMLElement>, a: number): void => {
      const r = (a * Math.PI) / 180;
      el.nativeElement.style.transform =
        `translate(calc(${Math.sin(r).toFixed(4)} * var(--orbita-x)), ` +
        `calc(${(1 - Math.cos(r)).toFixed(4)} * var(--orbita-y)))`;
    };
    astro(this.sol(), c.sol);
    astro(this.luna(), c.luna);
    // The clouds are nearer than the sky: they pass slower than the ground, each at its own height.
    this.nubes().forEach((nube, i) => {
      const x = (((grados * 0.5 + i * 47) % 180) / 180) * 1.4 - 0.2;
      nube.nativeElement.style.transform = `translateX(${(x * 100).toFixed(2)}cqw)`;
      nube.nativeElement.style.opacity = (0.92 - c.noche * 0.74).toFixed(2);
    });
  }

  /** She sets off: what she needs for the next thing is already in her hand. */
  private salirHacia({ accion }: Paso): void {
    this.hitos = [];
    this.soltarTodo();
    this.enMano.set(
      accion === 'regar'
        ? 'regadera'
        : accion === 'plantar'
          ? 'semillas'
          : accion === 'comer'
            ? (this.canasta().at(-1) ?? null)
            : null,
    );
  }

  private soltarTodo(): void {
    this.agachada.set(false);
    this.regando.set(false);
    this.sembrando.set(false);
    this.flota.set(null);
    this.vida.set(false);
    this.manzana.set(false);
    this.senal.set(false);
    this.estrellaFugaz.set(false);
    this.profundidad.set('afuera');
    this.angie().expresar(null);
  }

  private empezar(paso: Paso): void {
    const a = this.angie();
    if (!['comer', 'siesta', 'escuchar'].includes(paso.accion)) a.pararse();
    this.hitos = [...this.hitosDe(paso)];
  }

  private hitosDe({ accion, cantero = 0 }: Paso): readonly Hito[] {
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
          [2.3, () => a.saltar(0.5)],
          [2.9, () => a.saludar()],
        ];
      case 'cosechar':
        return [
          [0, () => this.enMano.set(null)],
          [0.15, () => this.agachada.set(true)],
          [
            0.9,
            () => {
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
          [1.7, () => this.trabajo(cantero, 1)],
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
          [6, () => this.canteros.update(amanecer)],
          [8.4, () => this.ronca.set(false)],
        ];
    }
  }

  private trabajo(cantero: number, etapa: 0 | 1): void {
    this.canteros.update((h) => trabajar(h, cantero, etapa));
  }

  /** Two rows of three, each thing turned its own way. */
  protected enLaCanasta(i: number): string {
    const x = -26 + (i % 3) * 26;
    const y = i > 2 ? -56 : -40;
    return `translate(${x} ${y}) rotate(${((i * 47) % 80) - 40}) scale(.2)`;
  }

  /** What is left of the food: each bite takes the top, with the mark of her mouth. */
  protected mordida(quedan: number): string {
    if (quedan >= 3) return 'M-160 -200H160V200H-160Z';
    const y = quedan === 2 ? -58 : 26;
    return `M-160 200V${y}H-70Q-46 ${y + 34} -22 ${y}Q2 ${y + 34} 26 ${y}Q50 ${y + 34} 74 ${y}H160V200Z`;
  }

  // ─── The radio ───────────────────────────────────────────────────────────────────────────────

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
    this.indice.update((i) => (i + hacia + TEMAS.length) % TEMAS.length);
    if (this.sonando()) this.tocar();
    else this.alternarMusica();
  }

  private tocar(): void {
    clearTimeout(this.siguiente);
    this.musica?.apagar(0.8);
    const { ruta, desde, hasta } = this.tema();
    this.musica = tocarGrabada(
      () => sonido().salidaDeMusica(),
      { ruta, desde, hasta, volumen: VOLUMEN },
      0.8,
    );
    this.sonando.set(true);
    this.mostrarControles();
    this.siguiente = setTimeout(() => this.cambiarTema(1), (hasta - desde) * VUELTAS * 1000);
  }

  private callar(): void {
    clearTimeout(this.siguiente);
    this.musica?.apagar(0.6);
    this.musica = null;
    this.sonando.set(false);
  }

  /** The controls leave when nobody moves: what is left is the planet. */
  protected mostrarControles(): void {
    this.escondido.set(false);
    clearTimeout(this.esconder);
    this.esconder = setTimeout(() => this.escondido.set(this.sonando()), QUIETO_MS);
  }
}
