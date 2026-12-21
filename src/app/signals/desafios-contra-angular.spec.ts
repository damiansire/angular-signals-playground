import {
  afterRenderEffect,
  ApplicationRef,
  Component,
  computed,
  contentChildren,
  debounced,
  DestroyRef,
  effect,
  ElementRef,
  inject,
  Injector,
  input,
  linkedSignal,
  model,
  output,
  provideZonelessChangeDetection,
  resource,
  runInInjectionContext,
  signal,
  Type,
  untracked,
  viewChild,
  viewChildren,
  WritableSignal,
} from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { rxResource, toObservable, toSignal } from '@angular/core/rxjs-interop';
import { disabled, email, form, submit, validateAsync } from '@angular/forms/signals';
import { debounceTime, Observable, of, switchMap } from 'rxjs';
import { act, ManipulableChallenge, Readings, startOf, turn } from '../libs/manipulable-challenge';
import * as nivel1 from './level-1-interaction-with-signals/signals-systems';
import * as nivel2 from './level-2-computed-signals/computed-systems';
import * as nivel3 from './level-3-effect/effect-systems';
import * as nivel4 from './level-4-signal-equality-functions/equality-systems';
import * as nivel5 from './level-5-linked-signal/linked-systems';
import * as nivel6 from './level-6-resource/resource-systems';
import * as nivel7 from './level-7-signal-io/io-systems';
import * as nivel8 from './level-8-queries-interop/queries-systems';
import * as nivel9 from './level-9-after-render-effect/after-render-systems';
import * as nivel10 from './level-10-debounced/debounce-systems';
import * as nivel11 from './level-11-zoneless/zoneless-systems';

/**
 * Every `settle` is written by hand, so a challenge can be well formed, solvable, and still teach
 * something Angular does not do. Here each knob position runs its code for real and the readings on
 * screen have to match. If a future Angular changes the answer, it breaks here and not in the head
 * of whoever plays it.
 */

/** Runs the code of one knob position `acciones` times and returns what the gauges should read. */
type CorridaReal = (posicion: number, acciones: number) => Readings | Promise<Readings>;

const ESPERA_MS = 40;
const dormir = (ms: number) => new Promise<void>((listo) => setTimeout(listo, ms));
const tick = () => TestBed.tick();
const enContexto = <T>(fn: () => T): T => TestBed.runInInjectionContext(fn);
const estable = () => TestBed.inject(ApplicationRef).whenStable();

function veces(n: number, fn: (i: number) => void): void {
  for (let i = 1; i <= n; i++) fn(i);
}

async function montar<T>(tipo: Type<T>): Promise<ComponentFixture<T>> {
  const fixture = TestBed.createComponent(tipo);
  await fixture.whenStable();
  return fixture;
}

/** Things that stay alive until somebody closes them: intervals, listeners, timers. */
function vivos() {
  const abiertos = new Set<number>();
  let ultimo = 0;
  return {
    abrir: () => (abiertos.add(++ultimo), ultimo),
    cerrar: (id: number) => void abiertos.delete(id),
    cuantos: () => abiertos.size,
  };
}

/** How many times an effect runs again after the first one. */
function contarEffect(leer: () => unknown): () => number {
  let corridas = 0;
  enContexto(() =>
    effect(() => {
      leer();
      corridas++;
    }),
  );
  tick();
  const alArrancar = corridas;
  return () => corridas - alArrancar;
}

@Component({ selector: 'app-hijo-con-par', template: '' })
class HijoConPar {
  // The pair written by hand is exactly what 7/2 puts next to `model`.
  // eslint-disable-next-line @angular-eslint/prefer-signal-model
  readonly valor = input(0);
  readonly valorChange = output<number>();
  editar(nuevo: number): number {
    this.valorChange.emit(nuevo);
    return this.valor();
  }
}

@Component({ selector: 'app-hijo-con-model', template: '' })
class HijoConModel {
  readonly valor = model(0);
  editar(nuevo: number): number {
    this.valor.set(nuevo);
    return this.valor();
  }
}

@Component({
  imports: [HijoConPar, HijoConModel],
  template: '<app-hijo-con-par [(valor)]="a" /><app-hijo-con-model [(valor)]="b" />',
})
class PadreTwoWay {
  readonly a = signal(0);
  readonly b = signal(0);
  readonly par = viewChild.required(HijoConPar);
  readonly model = viewChild.required(HijoConModel);
}

@Component({ selector: 'app-precio', template: '' })
class HijoPrecio {
  readonly precio = input(0);
  readonly congelado = this.precio() * 1.21;
  readonly derivado = computed(() => this.precio() * 1.21);
}

@Component({ imports: [HijoPrecio], template: '<app-precio [precio]="precio()" />' })
class PadrePrecio {
  readonly precio = signal(100);
  readonly hijo = viewChild.required(HijoPrecio);
}

@Component({ template: '' })
class InputOpcional {
  readonly userId = input<string>();
}

@Component({ template: '' })
class InputRequerido {
  readonly userId = input.required<string>();
}

@Component({ template: '<div #caja>caja</div>' })
class ConCaja {
  readonly caja = viewChild<ElementRef<HTMLElement>>('caja');
  encontradoAlConstruir = 0;
  encontradoDespues = 0;
  constructor() {
    try {
      void this.caja()!.nativeElement.offsetHeight;
      this.encontradoAlConstruir = 1;
    } catch {
      // The view does not exist yet: the query is undefined.
    }
    afterRenderEffect({ read: () => void (this.encontradoDespues = this.caja() ? 1 : 0) });
  }
}

@Component({ template: '@for (d of datos(); track d) {<p #fila>{{ d }}</p>}' })
class ConFilas {
  readonly datos = signal([1, 2, 3]);
  readonly filas = viewChildren<ElementRef<HTMLElement>>('fila');
  readonly copiado = this.filas().length;
  readonly derivado = computed(() => this.filas().length);
}

@Component({ selector: 'app-item', template: '' })
class Item {}

@Component({ selector: 'app-lista', template: '<ng-content />' })
class Lista {
  readonly enLaVista = viewChildren(Item);
  readonly proyectados = contentChildren(Item);
}

@Component({ imports: [Lista, Item], template: '<app-lista><app-item /><app-item /></app-lista>' })
class PadreQueProyecta {
  readonly lista = viewChild.required(Lista);
}

@Component({
  template:
    '<div #panel>@for (f of filas(); track f) {<div style="height: 40px">{{ f }}</div>}</div>',
})
class PanelQueCrece {
  readonly filas = signal([1, 2, 3, 4, 5]);
  readonly panel = viewChild.required<ElementRef<HTMLElement>>('panel');
  enElEffect = 0;
  despuesDelRender = 0;
  constructor() {
    const medir = () => {
      this.filas();
      return this.panel().nativeElement.offsetHeight;
    };
    effect(() => void (this.enElEffect = medir()));
    afterRenderEffect({ read: () => void (this.despuesDelRender = medir()) });
  }
}

/** `setInterval` lives in an effect; what changes is who closes it. */
function componenteConReloj(limpieza: 'nadie' | 'devuelta' | 'onCleanup') {
  const relojes = vivos();
  @Component({ template: '' })
  class ConReloj {
    constructor() {
      effect((onCleanup) => {
        const id = relojes.abrir();
        if (limpieza === 'onCleanup') onCleanup(() => relojes.cerrar(id));
        return limpieza === 'devuelta' ? () => relojes.cerrar(id) : undefined;
      });
    }
  }
  return { ConReloj, relojes };
}

/** A page with one reader among seven nodes, to count how many get checked. */
let revisiones = 0;
@Component({ selector: 'app-nodo', template: '{{ pasar() }}{{ lee() ? total()() : "" }}' })
class Nodo {
  readonly lee = input(false);
  readonly total = input.required<WritableSignal<number>>();
  pasar(): string {
    revisiones++;
    return '';
  }
}
@Component({
  imports: [Nodo],
  template: '@for (i of nodos; track i) {<app-nodo [lee]="i === 3" [total]="total" />}',
})
class ArbolDeSiete {
  readonly nodos = [1, 2, 3, 4, 5, 6, 7];
  readonly total = signal(0);
}

const REAL: Readonly<Record<string, CorridaReal>> = {
  PLAIN_VARIABLE_SYSTEM: (posicion, n) => {
    let variable = 0;
    const total = signal(0);
    const avisos = contarEffect(() => (posicion === 1 ? total() : variable));
    veces(n, () => {
      if (posicion === 1) total.set(total() + 1);
      else variable = variable + 1;
      tick();
    });
    return { cambios: posicion === 1 ? total() : variable, avisos: avisos() };
  },

  WHAT_IS_SIGNAL_SYSTEM: (posicion, n) => {
    const total = signal(0);
    const valorGuardado = total();
    const enterados = contarEffect(() => (posicion === 1 ? total() : valorGuardado));
    veces(n, (i) => {
      total.set(i);
      tick();
    });
    return { enterados: enterados() };
  },

  SIGNAL_TYPES_SYSTEM: (posicion, n) => {
    const total = (posicion === 1 ? signal(0) : computed(() => 1 + 1)) as WritableSignal<number>;
    let aceptadas = 0;
    veces(n, () => {
      try {
        total.set(10);
        aceptadas++;
      } catch {
        // A computed has no `set`.
      }
    });
    return { aceptadas };
  },

  READ_SIGNAL_SYSTEM: (posicion) => {
    const total = signal(7);
    return { numero: posicion === 1 ? total() * 2 : (total as unknown as number) * 2 };
  },

  SET_SIGNAL_SYSTEM: (posicion, n) => {
    const total = signal(0);
    veces(n, () => total.set((posicion === 1 ? total() : (total as unknown as number)) + 1));
    return { sumas: typeof total() === 'number' ? total() : 0 };
  },

  UPDATE_SIGNAL_SYSTEM: (posicion, n) => {
    const monedas = signal(10);
    veces(n, () => (posicion === 1 ? monedas.update((m) => m + 3) : monedas.set(3)));
    return { valor: monedas() };
  },

  READONLY_SIGNAL_SYSTEM: (posicion, n) => {
    const privado = signal(0);
    const total = (posicion === 1 ? privado.asReadonly() : privado) as WritableSignal<number>;
    let ajenas = 0;
    veces(n, () => {
      try {
        total.set(99);
        ajenas++;
      } catch {
        // The read-only view has no `set`.
      }
    });
    return { ajenas };
  },

  COMPUTED_BASIC_SYSTEM: (posicion, n) => {
    const precio = signal(5);
    const aMano = precio() + 2;
    const derivado = computed(() => precio() + 2);
    veces(n, () => precio.update((p) => p + 1));
    const conFlete = posicion === 1 ? derivado() : aMano;
    return { desfasado: conFlete === precio() + 2 ? 0 : 1 };
  },

  COMPUTED_DYNAMIC_DEPS_SYSTEM: (posicion, n) => {
    const ruta = signal('A');
    const peajeA = signal(1);
    const peajeB = signal(1);
    let corridas = 0;
    const envio = computed(() => {
      corridas++;
      if (posicion === 1) return ruta() === 'A' ? peajeA() : peajeB();
      const [a, b] = [peajeA(), peajeB()];
      return ruta() === 'A' ? a : b;
    });
    envio();
    const alArrancar = corridas;
    veces(n, () => {
      peajeB.update((v) => v + 1);
      envio();
    });
    return { recalculos: corridas - alArrancar };
  },

  COMPUTED_MEMO_SYSTEM: (posicion, n) => {
    const carga = signal([1, 2, 3]);
    let ejecuciones = 0;
    const recontar = (lista: number[]) => {
      ejecuciones++;
      return lista.length;
    };
    const cuenta = posicion === 1 ? computed(() => recontar(carga())) : () => recontar(carga());
    veces(n, () => cuenta());
    return { ejecuciones };
  },

  EFFECT_READS_SYSTEM: (posicion, n) => {
    const count = signal(0);
    let log = 0;
    enContexto(() => {
      const c = count();
      effect(() => void (log = posicion === 1 ? count() : c));
    });
    tick();
    veces(n, () => {
      count.update((v) => v + 1);
      tick();
    });
    return { count: count(), log };
  },

  EFFECT_LEAK_SYSTEM: async (posicion) => {
    const formas = ['nadie', 'devuelta', 'onCleanup'] as const;
    const { ConReloj, relojes } = componenteConReloj(formas[posicion]);
    (await montar(ConReloj)).destroy();
    return { vivos: relojes.cuantos() };
  },

  EFFECT_CLEANUP_SYSTEM: (posicion, n) => {
    const relojes = vivos();
    const prendido = signal(0);
    enContexto(() => {
      const ref = inject(DestroyRef);
      effect((onCleanup) => {
        prendido();
        const id = relojes.abrir();
        // Position 1 closes in ngOnDestroy, which never comes while the component is alive.
        if (posicion === 0) ref.onDestroy(() => relojes.cerrar(id));
        if (posicion === 2) onCleanup(() => relojes.cerrar(id));
      });
    });
    tick();
    veces(n, (i) => {
      prendido.set(i);
      tick();
    });
    return { vivos: relojes.cuantos(), esperado: 1 };
  },

  REFERENCE_EQUALITY_SYSTEM: (posicion, n) => {
    const user = signal({ name: 'Ada' });
    const avisos = contarEffect(() => user());
    veces(n, (i) => {
      user.update((u) => {
        if (posicion === 1) return { ...u, name: `nombre ${i}` };
        u.name = `nombre ${i}`;
        return u;
      });
      tick();
    });
    return { cambios: n, avisos: avisos() };
  },

  // The first load is the one that creates the signal.
  CUSTOM_EQUAL_SYSTEM: (posicion, n) => {
    const cargar = () => [1, 2, 3];
    const mismoContenido = (x: number[], y: number[]) => x.join() === y.join();
    let recalculos = 0;
    const items = signal(cargar(), posicion === 1 ? { equal: mismoContenido } : {});
    const total = computed(() => {
      recalculos++;
      return items().length;
    });
    veces(n, (i) => {
      if (i > 1) items.set(cargar());
      total();
    });
    return { cargas: n, recalculos };
  },

  LINKED_BASIC_SYSTEM: (posicion, n) => {
    const categoria = signal(0);
    const primero = (c: number) => `item de ${c}`;
    const elegido =
      posicion === 1 ? linkedSignal(() => primero(categoria())) : signal(primero(categoria()));
    let invalidas = 0;
    veces(n, (i) => {
      categoria.set(i);
      if (elegido() !== primero(i)) invalidas++;
    });
    return { invalidas };
  },

  LINKED_SOURCE_SYSTEM: (posicion, n) => {
    const items = signal(['a', 'b', 'c']);
    const elegido = linkedSignal<string[], string>({
      source: items,
      computation: (l, p) => (posicion === 1 && p && l.includes(p.value) ? p.value : l[0]),
    });
    let perdidas = 0;
    veces(n, () => {
      elegido.set('b');
      items.set(['a', 'b', 'c']);
      if (elegido() !== 'b') perdidas++;
    });
    return { perdidas };
  },

  // The first search is the one that opens the page. Answers arrive newest first, the worst order.
  RESOURCE_BASIC_SYSTEM: async (posicion, n) => {
    const id = signal(1);
    const enVuelo: { id: number; contestar: () => void }[] = [];
    const traer = (pedido: number) =>
      new Promise<number>((listo) => enVuelo.push({ id: pedido, contestar: () => listo(pedido) }));
    const suelto = signal<number | undefined>(undefined);
    const leer = enContexto(() => {
      if (posicion === 1) {
        const user = resource({
          params: () => ({ id: id() }),
          loader: ({ params }) => traer(params.id),
        });
        return () => user.value();
      }
      effect(() => void traer(id()).then((u) => suelto.set(u)));
      return () => suelto();
    });
    tick();
    for (let i = 2; i <= n; i++) {
      id.set(i);
      tick();
      await dormir(0);
    }
    let viejas = 0;
    for (const pedido of enVuelo.reverse()) {
      pedido.contestar();
      await dormir(0);
      tick();
      if (leer() !== undefined && leer() !== id()) viejas++;
    }
    return { viejas };
  },

  // The first filter is the one that opens the page.
  RX_RESOURCE_SYSTEM: async (posicion, n) => {
    const filtro = signal(1);
    const abiertas = vivos();
    const get = () =>
      new Observable<number>(() => {
        const id = abiertas.abrir();
        return () => abiertas.cerrar(id);
      });
    enContexto(() => {
      if (posicion === 1) {
        rxResource({ params: () => ({ q: filtro() }), stream: () => get() });
      } else {
        effect(() => {
          filtro();
          get().subscribe();
        });
      }
    });
    tick();
    await dormir(0);
    for (let i = 2; i <= n; i++) {
      filtro.set(i);
      tick();
      await dormir(0);
    }
    return { vivas: abiertas.cuantos() };
  },

  INPUT_OUTPUT_SYSTEM: async (posicion, n) => {
    const fixture = await montar(PadrePrecio);
    const padre = fixture.componentInstance;
    // The constructor already read the input before the parent bound it.
    for (let i = 1; i <= n; i++) {
      padre.precio.update((p) => p + 10);
      await fixture.whenStable();
    }
    const conIva = posicion === 1 ? padre.hijo().derivado() : padre.hijo().congelado;
    return { desfasado: conIva === padre.precio() * 1.21 ? 0 : 1 };
  },

  MODEL_SYSTEM: async (posicion, n) => {
    const fixture = await montar(PadreTwoWay);
    const { par, model: conModel, a, b } = fixture.componentInstance;
    let viejos = 0;
    for (let i = 1; i <= n; i++) {
      const guardado = posicion === 1 ? conModel().editar(i) : par().editar(i);
      if (guardado !== i) viejos++;
      await fixture.whenStable();
      // Either way the parent got the change: what fails is reading it back too early.
      expect(posicion === 1 ? b() : a()).toBe(i);
    }
    return { viejos };
  },

  INPUT_REQUIRED_SYSTEM: async (posicion, n) => {
    let leidos = 0;
    for (let i = 1; i <= n; i++) {
      // The template would not compile without the required input; created by hand, reading throws.
      const { componentInstance } = TestBed.createComponent<InputOpcional | InputRequerido>(
        posicion === 1 ? InputRequerido : InputOpcional,
      );
      try {
        if (componentInstance.userId() === undefined) leidos++;
      } catch {
        // NG0950: `cargar` never gets an undefined.
      }
    }
    return { undefined: leidos };
  },

  SIGNAL_FORMS_SYSTEM: (posicion, n) => {
    const modelo = signal({ correo: '' });
    const esCorreo = (texto: string) => /^\S+@\S+$/.test(texto);
    const f = enContexto(() =>
      posicion === 1 ? form(modelo, (t) => email(t.correo)) : form(modelo),
    );
    const aMano = signal(false);
    const valido = posicion === 1 ? computed(() => f().valid()) : aMano;
    let sinValidar = 0;
    veces(n, (i) => {
      modelo.set({ correo: `ada${i}@example.com` });
      if (valido() !== esCorreo(modelo().correo)) sinValidar++;
    });
    return { sinValidar };
  },

  // Counts the changes the rule never heard about.
  SIGNAL_RULES_SYSTEM: (posicion, n) => {
    const modelo = signal({ automatica: false, frecuencia: 98 });
    const automatica = modelo().automatica;
    let corridas = 0;
    const f = enContexto(() =>
      form(modelo, (r) => {
        disabled(r.frecuencia, (c) => {
          corridas++;
          return posicion === 1 ? c.valueOf(r.automatica) : automatica;
        });
      }),
    );
    f.frecuencia().disabled();
    const alArrancar = corridas;
    veces(n, () => {
      modelo.update((m) => ({ ...m, automatica: !m.automatica }));
      f.frecuencia().disabled();
    });
    return { reglaVieja: n - (corridas - alArrancar) };
  },

  SIGNAL_SUBMIT_SYSTEM: async (posicion, n) => {
    const modelo = signal({ canal: 'alfa' });
    const f = enContexto(() =>
      form(modelo, (t) => {
        validateAsync(t.canal, {
          params: ({ value }) => value(),
          // Never answers: the check is still running on every submission.
          factory: (canal) =>
            resource({ params: canal, loader: () => new Promise<boolean>(() => undefined) }),
          onSuccess: () => undefined,
          onError: () => undefined,
        });
      }),
    );
    f().valid();
    tick();
    expect(f.canal().pending()).toBe(true);
    let sinVerificar = 0;
    for (let i = 1; i <= n; i++) {
      await submit(f, {
        ignoreValidators: posicion === 1 ? 'none' : 'pending',
        action: async () => {
          sinVerificar++;
          return undefined;
        },
      });
    }
    return { sinVerificar };
  },

  VIEW_CHILD_SYSTEM: async (posicion) => {
    const { componentInstance } = await montar(ConCaja);
    return {
      encontrado:
        posicion === 1
          ? componentInstance.encontradoDespues
          : componentInstance.encontradoAlConstruir,
    };
  },

  RXJS_INTEROP_SYSTEM: (posicion, n) => {
    const consulta = signal('q');
    const pagina = signal(0);
    const sobrantes = contarEffect(() => [
      consulta(),
      posicion === 1 ? untracked(pagina) : pagina(),
    ]);
    veces(n, (i) => {
      pagina.set(i);
      tick();
    });
    return { sobrantes: sobrantes() };
  },

  VIEW_CHILDREN_SYSTEM: async (posicion, n) => {
    const fixture = await montar(ConFilas);
    const c = fixture.componentInstance;
    for (let i = 1; i <= n; i++) {
      c.datos.update((d) => [...d, d.length + 1]);
      await fixture.whenStable();
    }
    return {
      vistos: posicion === 1 ? c.derivado() : c.copiado,
      reales: (fixture.nativeElement as HTMLElement).querySelectorAll('p').length,
    };
  },

  CONTENT_QUERY_SYSTEM: async (posicion) => {
    const lista = (await montar(PadreQueProyecta)).componentInstance.lista();
    return { encontrados: (posicion === 1 ? lista.proyectados() : lista.enLaVista()).length };
  },

  AFTER_RENDER_SYSTEM: async (posicion, n) => {
    const fixture = await montar(PanelQueCrece);
    const c = fixture.componentInstance;
    for (let i = 1; i <= n; i++) {
      c.filas.update((f) => [...f, f.length + 1]);
      await fixture.whenStable();
    }
    return {
      medido: posicion === 1 ? c.despuesDelRender : c.enElEffect,
      real: c.panel().nativeElement.offsetHeight,
    };
  },

  ON_CLEANUP_SYSTEM: async (posicion, n) => {
    const listeners = vivos();
    const panel = signal(0);
    const injector = TestBed.inject(Injector);
    runInInjectionContext(injector, () =>
      afterRenderEffect({
        read: (onCleanup) => {
          panel();
          const id = listeners.abrir();
          if (posicion === 1) onCleanup(() => listeners.cerrar(id));
        },
      }),
    );
    tick();
    await estable();
    for (let i = 1; i <= n; i++) {
      panel.set(i);
      tick();
      await estable();
    }
    return { vivos: listeners.cuantos(), esperado: 1 };
  },

  DEBOUNCE_RXJS_SYSTEM: async (posicion, n) => {
    const consulta = signal('');
    let busquedas = 0;
    const buscar = (q: string) => of(q);
    enContexto(() => {
      const tecleado = toObservable(consulta);
      const listo = posicion === 1 ? tecleado.pipe(debounceTime(ESPERA_MS)) : tecleado;
      return toSignal(
        listo.pipe(
          switchMap((q) => {
            busquedas++;
            return buscar(q);
          }),
        ),
      );
    });
    tick();
    await dormir(ESPERA_MS * 2);
    const alAbrir = busquedas;
    veces(n, (i) => {
      consulta.set('a'.repeat(i));
      tick();
    });
    await dormir(ESPERA_MS * 2);
    return { busquedas: busquedas - alAbrir };
  },

  DEBOUNCE_MANUAL_SYSTEM: (posicion, n) => {
    const consulta = signal('');
    const timers = vivos();
    let ultimo = 0;
    enContexto(() =>
      effect((onCleanup) => {
        consulta();
        const id = timers.abrir();
        ultimo = id;
        if (posicion === 1) onCleanup(() => timers.cerrar(id));
      }),
    );
    tick();
    // The timer of the empty query already went off before anyone types.
    timers.cerrar(ultimo);
    veces(n, (i) => {
      consulta.set('a'.repeat(i));
      tick();
    });
    return { timers: timers.cuantos() };
  },

  DEBOUNCED_NATIVE_SYSTEM: async (posicion, n) => {
    const consulta = signal('');
    let busquedas = 0;
    enContexto(() => {
      const q = debounced(consulta, ESPERA_MS);
      resource({
        params: () => (posicion === 1 ? q.value() : consulta()),
        loader: async ({ params }) => {
          busquedas++;
          return params;
        },
      });
    });
    tick();
    await dormir(ESPERA_MS * 3);
    tick();
    const alAbrir = busquedas;
    for (let i = 1; i <= n; i++) {
      consulta.set('a'.repeat(i));
      tick();
      // Debounced, the burst goes without a pause: on a busy machine one could outlast the wait.
      if (posicion === 0) await dormir(0);
    }
    await dormir(ESPERA_MS * 3);
    tick();
    await dormir(0);
    return { busquedas: busquedas - alAbrir };
  },

  ZONELESS_SYSTEM: async (_posicion, n) => {
    const fixture = await montar(ArbolDeSiete);
    let revisados = 0;
    for (let i = 1; i <= n; i++) {
      revisiones = 0;
      fixture.componentInstance.total.set(i);
      await fixture.whenStable();
      revisados = revisiones;
    }
    return { revisados };
  },
};

/** Positions this app cannot run, and why. Anything else has to be compared. */
const SIN_COMPARAR: Readonly<Record<string, readonly number[]>> = {
  // Compared against a real 404 in http-resource-systems.spec.ts.
  HTTP_RESOURCE_SYSTEM: [0, 1, 2],
  // Asking for Zone.js needs zone.js, which is not a dependency of this app.
  ZONELESS_SYSTEM: [0],
};

const SISTEMAS = [
  nivel1,
  nivel2,
  nivel3,
  nivel4,
  nivel5,
  nivel6,
  nivel7,
  nivel8,
  nivel9,
  nivel10,
  nivel11,
].flatMap((modulo) => Object.entries(modulo) as [string, ManipulableChallenge][]);

function lecturaDelJuego(
  sistema: ManipulableChallenge,
  posicion: number,
  acciones: number,
): Readings {
  let estado = startOf(sistema);
  for (let i = 0; i < posicion; i++) estado = turn(sistema, estado, sistema.knobs[0].id);
  for (let i = 0; i < acciones; i++) estado = act(sistema, estado);
  return estado.values;
}

describe('los desafíos dicen lo mismo que Angular', () => {
  beforeEach(() =>
    TestBed.configureTestingModule({ providers: [provideZonelessChangeDetection()] }),
  );

  it('no queda ningún desafío sin comparar o sin decir por qué', () => {
    const sinNadie = SISTEMAS.map(([id]) => id).filter((id) => !REAL[id] && !SIN_COMPARAR[id]);
    expect(sinNadie).toEqual([]);
    expect(SISTEMAS.length).toBe(36);
  });

  SISTEMAS.forEach(([id, sistema]) => {
    for (let posicion = 0; posicion < sistema.knobs[0].positions; posicion++) {
      if (SIN_COMPARAR[id]?.includes(posicion)) continue;
      for (const acciones of [1, 2, 3]) {
        it(`${id} · posición ${posicion} · ${acciones} acciones`, async () => {
          const real = await REAL[id](posicion, acciones);
          expect(lecturaDelJuego(sistema, posicion, acciones)).toEqual(real);
        });
      }
    }
  });
});
