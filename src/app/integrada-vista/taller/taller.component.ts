import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  afterNextRender,
  computed,
  inject,
  input,
  output,
  signal,
  viewChild,
} from '@angular/core';
import { traerDibujos } from '../../components-draw/tripulacion/hangar';
import { dibujarPieza } from '../../components-draw/tripulacion/piezas-de-nave';
import { RetratoDeNaveComponent } from '../../components-draw/tripulacion/retrato-de-nave.component';
import { azar } from '../../libs/azar';
import { sinMovimiento } from '../../libs/muelle';
import { conCompra, conParteDeFabrica, conPieza, conPuesta } from '../../libs/compras';
import { OBRAS } from '../../libs/la-base';
import { monedasGanadas, monedasGastadas, type Partida } from '../../libs/partida';
import {
  PARTES,
  PIEZAS,
  piezaDe,
  type EquipoDeNave,
  type IdDePieza,
  type Parte,
  type Pieza,
} from '../../libs/piezas';
import { chispas } from '../../libs/rastros';
import { tokensDeCodigo } from '../../libs/resaltado-de-codigo';
import { HUECO, partes } from '../../libs/textos';
import { sonido } from '../../libs/sonido';
import { ConstruirComponent } from '../construir/construir.component';
import { tocarEfecto } from '../efectos-grabados';
import { ContadorDeMonedasComponent } from './contador-de-monedas.component';
import { DibujoDePiezaComponent } from './dibujo-de-pieza.component';
import { MonedaComponent } from './moneda.component';

const NOMBRE_DE_PARTE: Readonly<Record<Parte, string>> = {
  estela: $localize`Estela`,
  calco: $localize`Calcomanía`,
  antena: $localize`Antena`,
};

const NOMBRE_DE_PIEZA: Readonly<Record<IdDePieza, string>> = {
  'estela-burbujas': $localize`Burbujas`,
  'estela-aurora': 'Aurora',
  'estela-arcoiris': $localize`Arcoíris`,
  'calco-rayo': $localize`Rayo`,
  'calco-luna': $localize`Luna`,
  'calco-papas': $localize`Papas fritas`,
  'antena-estrella': $localize`Estrella`,
  'antena-plato': $localize`Parabólica`,
  'antena-molinete': $localize`Molinete`,
};

/** The crew's ships, in the order the saved game keeps what they wear. */
const NAVES = [$localize`Capitán`, $localize`Nave A`, $localize`Nave B`] as const;

/**
 * The ships' workshop (ADR 0039): between two arcs, the player spends on the crew what the solved
 * challenges paid. Any piece can be tried on before buying it, and once bought it goes on any ship.
 *
 * It does not keep the saved game: every purchase or change goes out as a new one, and it draws the
 * one that comes back. The balance it shows is worked out with the very code it shows.
 */
@Component({
  selector: 'app-taller',
  imports: [
    ConstruirComponent,
    ContadorDeMonedasComponent,
    DibujoDePiezaComponent,
    MonedaComponent,
    RetratoDeNaveComponent,
  ],
  templateUrl: './taller.component.html',
  styleUrl: './taller.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '(document:keydown.escape)': 'dejarDeProbar()' },
})
export class TallerComponent {
  protected readonly textos = {
    elTaller: $localize`El taller`,
    laNave: $localize`La nave`,
    construir: $localize`Construir en la base`,
    puesta: $localize`Puesta`,
    tuya: $localize`Tuya`,
    monedas: $localize`monedas`,
    teFalta: (cuantas: number) =>
      $localize`Te falta ${cuantas}:cuantas:. Cada desafío resuelto da una.`,
    teFaltan: (cuantas: number) =>
      $localize`Te faltan ${cuantas}:cuantas:. Cada desafío resuelto da una.`,
    comprar: (pieza: string, precio: number) =>
      partes($localize`Comprar ${pieza}:pieza: ${HUECO}:moneda: ${precio}:precio:`),
    eligeUnaNave: $localize`Elige una nave y pruébale una pieza.`,
    comoSeCalculaElSaldo: $localize`Cómo se calcula el saldo`,
  };
  readonly partida = input.required<Partida>();
  /** The balance last seen on screen: the new coins are counted from there. */
  readonly vistas = input(0);
  readonly salida = input($localize`Seguir el viaje`);

  readonly cambio = output<Partida>();
  readonly cerrar = output<void>();

  protected readonly ganadas = computed(() => monedasGanadas(this.partida()));
  protected readonly gastadas = computed(() => monedasGastadas(this.partida()));
  protected readonly saldo = computed(() => this.ganadas() - this.gastadas());

  /** The three computeds above, as they are shown. */
  protected readonly renglones = [
    {
      codigo: $localize`ganadas = computed(() => resueltos().length + obras())`,
      valor: this.ganadas,
    },
    {
      codigo: $localize`gastadas = computed(() => costo(compradas()) + viajes() + construido())`,
      valor: this.gastadas,
    },
    { codigo: $localize`saldo = computed(() => ganadas() - gastadas())`, valor: this.saldo },
  ].map((r) => ({ ...r, tokens: tokensDeCodigo(r.codigo) }));

  protected readonly naves = NAVES;
  protected readonly nombreDe = NOMBRE_DE_PIEZA;
  protected readonly estantes = PARTES.map((parte) => ({
    parte,
    nombre: NOMBRE_DE_PARTE[parte],
    piezas: PIEZAS.filter((p) => p.parte === parte),
  }));

  protected readonly nave = signal(0);
  private readonly probando = signal<IdDePieza | null>(null);
  protected readonly enPrueba = computed(() => piezaDe(this.probando()));
  protected readonly faltan = computed(() =>
    Math.max(0, (this.enPrueba()?.precio ?? 0) - this.saldo()),
  );
  /** What each ship shows: what it wears, and on the chosen one also what is being tried on. */
  protected readonly equipos = computed<readonly EquipoDeNave[]>(() => {
    const probando = this.probando();
    return this.partida().equipo.map((e, i) =>
      probando && i === this.nave() ? conPieza(e, probando) : e,
    );
  });

  /** Fixed sky: the same night every visit. */
  protected readonly estrellas = Array.from({ length: 46 }, (_, i) => ({
    x: azar(i * 3 + 1) * 100,
    y: azar(i * 5 + 2) * 74,
    r: 1 + azar(i * 7 + 3) * 2,
    o: 0.3 + azar(i * 11 + 4) * 0.6,
  }));

  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly titulo = viewChild.required<ElementRef<HTMLElement>>('titulo');
  private readonly botonDeConstruir =
    viewChild.required<ElementRef<HTMLElement>>('botonDeConstruir');

  constructor() {
    traerDibujos(dibujarPieza);
    afterNextRender(() => this.titulo().nativeElement.focus({ preventScroll: true }));
  }

  protected estadoDe(pieza: Pieza): 'puesta' | 'tuya' | 'probando' | 'en-venta' {
    if (this.probando() === pieza.id) return 'probando';
    if (!this.partida().compradas.includes(pieza.id)) return 'en-venta';
    return this.partida().equipo[this.nave()]?.[pieza.parte] === pieza.id ? 'puesta' : 'tuya';
  }

  protected elegirNave(i: number): void {
    this.nave.set(i);
    this.rebotar(0.4);
  }

  /** Yours: on or off the chosen ship. On sale: tried on, and the same tap takes it off. */
  protected tocarPieza(pieza: Pieza): void {
    const estado = this.estadoDe(pieza);
    const nave = this.nave();
    const partida = this.partida();
    this.probando.set(estado === 'en-venta' ? pieza.id : null);
    if (estado === 'tuya') this.cambio.emit(conPuesta(partida, nave, pieza.id));
    if (estado === 'puesta') this.cambio.emit(conParteDeFabrica(partida, nave, pieza.parte));
    if (!tocarEfecto('toque')) sonido().efecto('toque');
    this.rebotar(estado === 'tuya' ? 1 : 0.6);
  }

  protected comprarLaProbada(): void {
    const id = this.probando();
    if (!id || this.faltan() > 0) return;
    this.probando.set(null);
    this.cambio.emit(conPuesta(conCompra(this.partida(), id), this.nave(), id));
    if (!tocarEfecto('pop')) sonido().efecto('toque');
    this.rebotar(1);
    this.titulo().nativeElement.focus({ preventScroll: true });
  }

  /** The coins of the later chapters are spent on the base from here (ADR 0048). */
  protected readonly construyendo = signal(false);
  protected readonly ultimaObra = OBRAS[OBRAS.length - 1].concepto;
  protected irAConstruir(): void {
    this.probando.set(null);
    this.construyendo.set(true);
    if (!tocarEfecto('toque')) sonido().efecto('toque');
  }
  protected volverDeConstruir(conTeclado: boolean): void {
    this.construyendo.set(false);
    (conTeclado ? this.botonDeConstruir() : this.titulo()).nativeElement.focus({
      preventScroll: true,
    });
  }

  protected dejarDeProbar(): void {
    this.probando.set(null);
  }

  /** The ship feels what is put on it: it squashes, jumps and, if it is for real, throws sparks. */
  private rebotar(fuerza: number): void {
    const caja = this.host.querySelectorAll<HTMLElement>('.taller__casco')[this.nave()];
    if (!caja || sinMovimiento()) return;
    caja.animate(
      [
        { transform: 'none' },
        { transform: `scale(${1 + 0.1 * fuerza}, ${1 - 0.14 * fuerza})`, offset: 0.18 },
        {
          transform: `translateY(${-16 * fuerza}px) scale(${1 - 0.05 * fuerza}, ${1 + 0.07 * fuerza})`,
          offset: 0.45,
        },
        { transform: `scale(${1 + 0.05 * fuerza}, ${1 - 0.06 * fuerza})`, offset: 0.72 },
        { transform: 'none' },
      ],
      { duration: 460, easing: 'ease-out' },
    );
    if (fuerza < 1) return;
    const escena = caja.closest<HTMLElement>('.taller__escena');
    if (!escena) return;
    const base = escena.getBoundingClientRect();
    const c = caja.getBoundingClientRect();
    chispas(
      escena,
      c.left + c.width / 2 - base.left,
      c.top + c.height / 2 - base.top,
      '#ffd873',
      12,
    );
  }
}
