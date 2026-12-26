import { Component, signal } from '@angular/core';
import { TestBed, type ComponentFixture } from '@angular/core/testing';
import { MUESTRAS, SIN_CONSTRUIR, tocaLasObras, type Construido } from '../../libs/lo-construido';
import { PARTIDA_VACIA, conEstablecido, saldoDe, type Partida } from '../../libs/partida';
import { sonido } from '../../libs/sonido';
import { lagosDe } from '../../libs/suelo-de-la-base';
import { giroHacia, primerLugar, vistaDe } from './camara';
import { ConstruirComponent } from './construir.component';
import { punto } from './vista';

@Component({
  imports: [ConstruirComponent],
  template: `<app-construir
    [partida]="partida()"
    [concepto]="concepto()"
    (cambio)="partida.set($event); cambios.set(cambios() + 1)"
    (cerrar)="cerrado.set(true)"
  />`,
})
class DuenoComponent {
  readonly partida = signal<Partida>(PARTIDA_VACIA);
  readonly concepto = signal(1);
  readonly cambios = signal(0);
  readonly cerrado = signal(false);
}

/** Whoever solved the first pages of each chapter: a whole treasury is 21 coins. */
const conMonedas = (paginas: number): Partida =>
  Array.from({ length: paginas }, (_, i) => i).reduce(
    (p, i) => conEstablecido(p, Math.floor(i / 7), i % 7),
    PARTIDA_VACIA,
  );
const RICO = conMonedas(7);

describe('ConstruirComponent', () => {
  let fixture: ComponentFixture<DuenoComponent>;
  const dueno = (): DuenoComponent => fixture.componentInstance;
  const raiz = (): HTMLElement => fixture.nativeElement as HTMLElement;
  const lienzo = (): HTMLCanvasElement => raiz().querySelector('canvas')!;
  const hecho = (): Construido => dueno().partida().construido;
  const saldo = (): number => saldoDe(dueno().partida());
  const texto = (selector: string): string =>
    (raiz().querySelector(selector)?.textContent ?? '').replace(/\s+/g, ' ').trim();
  const herramientas = (): HTMLButtonElement[] => [
    ...raiz().querySelectorAll<HTMLButtonElement>('.construir__herramientas button'),
  ];
  const elegir = async (nombre: string): Promise<void> => {
    herramientas()
      .find((b) => b.textContent?.includes(nombre))!
      .click();
    await fixture.whenStable();
  };
  const tecla = async (key: string, mas: KeyboardEventInit = {}): Promise<void> => {
    document.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, ...mas }));
    await fixture.whenStable();
  };

  /** Without movement the camera is already over the free ground: `i` counts from its middle. */
  const medio = (): number => {
    const { width: ancho, height: alto } = lienzo().getBoundingClientRect();
    return Math.round(primerLugar({ ancho, alto }));
  };
  const puntero = (tipo: string, i: number, h: number, mas: PointerEventInit = {}): void => {
    const { left, top, width: ancho, height: alto } = lienzo().getBoundingClientRect();
    const visor = { ancho, alto };
    const v = vistaDe({ cerca: 1, giro: giroHacia(primerLugar(visor)) }, visor);
    const [x, y] = punto(v, medio() + i, h);
    lienzo().dispatchEvent(
      new PointerEvent(tipo, {
        pointerId: 1,
        isPrimary: true,
        bubbles: true,
        clientX: left + x,
        clientY: top + y,
        ...mas,
      }),
    );
  };
  /** From one place to another, passing through the ones in between. */
  const pasar = async (...lugares: (readonly [i: number, h: number])[]): Promise<void> => {
    const [primero, ...resto] = lugares;
    puntero('pointerdown', ...primero);
    for (const lugar of resto) puntero('pointermove', ...lugar);
    await fixture.whenStable();
  };
  const arrastrar = async (...lugares: (readonly [i: number, h: number])[]): Promise<void> => {
    await pasar(...lugares);
    puntero('pointerup', ...lugares[lugares.length - 1]);
    await fixture.whenStable();
  };
  const abrir = async (partida: Partida, concepto = 1): Promise<void> => {
    fixture = TestBed.createComponent(DuenoComponent);
    dueno().partida.set(partida);
    dueno().concepto.set(concepto);
    await fixture.whenStable();
  };

  beforeEach(() => {
    const real = window.matchMedia.bind(window);
    vi.spyOn(window, 'matchMedia').mockImplementation((q) =>
      q.includes('prefers-reduced-motion')
        ? {
            ...real(q),
            matches: true,
            addEventListener: () => undefined,
            removeEventListener: () => undefined,
          }
        : real(q),
    );
    // A made up pointer cannot be captured.
    vi.spyOn(Element.prototype, 'setPointerCapture').mockImplementation(() => undefined);
  });
  afterEach(() => vi.restoreAllMocks());

  it('the path, the houses and the computeds come with chapter 2', async () => {
    await abrir(RICO, 0);
    expect(herramientas().map((b) => b.textContent?.trim())).toEqual([
      'Tierra',
      'Plantar',
      'Borrar',
    ]);
    expect(raiz().querySelector('.construir__ver-hilos')).toBeNull();
    await abrir(RICO, 1);
    expect(herramientas()).toHaveLength(5);
  });

  it('dragging the ground raises it, and it is paid and kept once, when the hand lets go', async () => {
    await abrir(RICO);
    expect(saldo()).toBe(21);
    await pasar([0, 0], [2, 60], [4, 120]);
    expect(dueno().cambios()).toBe(0);
    expect(texto('.construir__ficha')).toMatch(/^−\d$/);
    puntero('pointerup', 4, 120);
    await fixture.whenStable();
    expect(dueno().cambios()).toBe(1);
    expect(Math.max(...hecho().terreno)).toBeGreaterThan(80);
    expect(saldo()).toBeLessThan(21);
    expect(texto('.construir__saldo')).toContain(`${saldo()}`);
    expect(texto('.construir__cartel')).toContain('terreno.set(alturas)');
  });

  it('undo gives back the ground and every coin', async () => {
    await abrir(RICO);
    await arrastrar([0, 0], [2, 60], [4, 120]);
    raiz().querySelector<HTMLButtonElement>('[aria-label="Deshacer"]')!.click();
    await fixture.whenStable();
    expect(hecho()).toEqual(SIN_CONSTRUIR);
    expect(saldo()).toBe(21);
    expect(raiz().querySelector<HTMLButtonElement>('[aria-label="Deshacer"]')!.disabled).toBe(true);
  });

  it('who owes a trip can also undo what they have just taken down', async () => {
    await abrir(RICO);
    const casa = { c: medio(), ancho: 110, pisos: 3, estilo: 'gema' } as const;
    const construido = { ...SIN_CONSTRUIR, casas: [casa] };
    dueno().partida.set({ ...conMonedas(3), viajes: [2, 3], construido });
    await fixture.whenStable();
    const debe = saldo();
    expect(debe).toBeLessThan(0);
    await elegir('Borrar');
    await arrastrar([0, 40]);
    expect(hecho()).toEqual(SIN_CONSTRUIR);
    raiz().querySelector<HTMLButtonElement>('[aria-label="Deshacer"]')!.click();
    await fixture.whenStable();
    expect(hecho().casas).toEqual([casa]);
    expect(saldo()).toBe(debe);
  });

  it('a path over a lake makes its bridge appear, for free, and says so', async () => {
    await abrir(RICO);
    await arrastrar([-10, 0], [-6, -60], [10, -60]);
    expect(lagosDe(hecho().terreno)).toHaveLength(1);
    expect(texto('.construir__cartel')).toContain('agua = computed(');
    await elegir('Camino');
    const antes = saldo();
    await arrastrar([-40, 0], [-20, 0], [0, 0], [20, 0], [40, 0]);
    expect(texto('.construir__cartel')).toContain('puentes = computed(');
    expect(hecho().camino.length).toBeGreaterThan(70);
    expect(antes - saldo()).toBe(Math.ceil(hecho().camino.length / 30));

    // Undone, there is no bridge to talk about; the next one is told again.
    raiz().querySelector<HTMLButtonElement>('[aria-label="Deshacer"]')!.click();
    await fixture.whenStable();
    expect(raiz().querySelector('.construir__cartel--se-ve')).toBeNull();
    await arrastrar([-40, 0], [-20, 0], [0, 0], [20, 0], [40, 0]);
    expect(texto('.construir__cartel--se-ve')).toContain('puentes = computed(');
  });

  describe('a house', () => {
    it('says its price before letting go, and one more floor is one more coin', async () => {
      await abrir(RICO);
      await elegir('Casa');
      await pasar([-10, 0], [10, 100]);
      expect(texto('.construir__ficha')).toBe('2 pisos: 3');
      expect(hecho().casas).toEqual([]);
      puntero('pointerup', 10, 100);
      await fixture.whenStable();
      expect(hecho().casas).toHaveLength(1);
      expect(saldo()).toBe(18);
      await arrastrar([0, 30]);
      expect(hecho().casas[0].pisos).toBe(3);
      expect(saldo()).toBe(17);
    });

    it('its stilts are the house too: a tap between them adds a floor', async () => {
      await abrir(RICO);
      await elegir('Casa');
      await arrastrar([-10, 0], [10, 40]);
      await elegir('Tierra');
      await arrastrar([18, 0], [18, -70]);
      expect(texto('.construir__cartel')).toContain('pilotes = computed(');
      await elegir('Casa');
      await arrastrar([6, 0]);
      expect(hecho().casas.map((c) => c.pisos)).toEqual([2]);
    });

    it('built over a lake it has stilts from the start, and nobody says that the ground moved', async () => {
      await abrir(RICO);
      await arrastrar([-10, 0], [-6, -60], [10, -60]);
      await elegir('Casa');
      await arrastrar([-10, 0], [10, 40]);
      await elegir('Plantar');
      await arrastrar([40, 0], [60, 0]);
      expect(hecho().semillas.length).toBeGreaterThan(0);
      expect(texto('.construir__cartel')).not.toContain('pilotes');
    });

    it('without enough coins it says how many are missing, and nothing is built', async () => {
      await abrir(conMonedas(2));
      await elegir('Casa');
      await pasar([-10, 0], [10, 170]);
      expect(texto('.construir__ficha')).toBe('3 pisos, te faltan 2');
      puntero('pointerup', 10, 170);
      await fixture.whenStable();
      expect(hecho().casas).toEqual([]);
      expect(dueno().cambios()).toBe(0);
      expect(texto('.construir__pista')).toContain('No te alcanza');
    });

    it('the eraser takes it down and gives back all of it', async () => {
      await abrir(RICO);
      await elegir('Casa');
      await arrastrar([-10, 0], [10, 100]);
      await elegir('Borrar');
      await arrastrar([0, 40]);
      expect(hecho()).toEqual(SIN_CONSTRUIR);
      expect(saldo()).toBe(21);
    });
  });

  it('the eraser on bare ground leaves it as it was found', async () => {
    await abrir(RICO);
    await arrastrar([0, 0], [2, 60], [4, 60]);
    await elegir('Borrar');
    await arrastrar([-34, 0], [0, 50], [40, 0]);
    expect(hecho().terreno.every((h) => h === 0)).toBe(true);
    expect(saldo()).toBe(21);
  });

  it('a long stroke does not pile up the same sound', async () => {
    const camino = Array.from({ length: 80 }, (_, i) => i);
    await abrir(RICO);
    dueno().partida.set({
      ...RICO,
      construido: { ...SIN_CONSTRUIR, camino: camino.map((i) => medio() - 40 + i) },
    });
    await elegir('Borrar');
    // Without a recording at hand, each sound asks for the plain one.
    vi.spyOn(sonido(), 'efectosActivos').mockReturnValue(true);
    vi.spyOn(sonido(), 'salidaDeEfectos').mockReturnValue(null);
    const suena = vi.spyOn(sonido(), 'efecto').mockReturnValue(undefined);
    vi.spyOn(performance, 'now').mockReturnValue(performance.now() + 5000);
    await arrastrar(...camino.map((i) => [i - 40, 0] as const));
    expect(hecho().camino).toEqual([]);
    expect(suena).toHaveBeenCalledOnce();
  });

  it('the ground of the buildings is not touched', async () => {
    await abrir(RICO);
    await elegir('Camino');
    const hasta = 150 - medio();
    await arrastrar([hasta + 20, 0], [hasta, 0], [hasta - 6, 0]);
    expect(hecho().camino.length).toBeGreaterThan(5);
    expect(hecho().camino.some((i) => tocaLasObras(i))).toBe(false);
    expect(texto('.construir__pista')).toContain('obras de los desafíos');
  });

  it('dragging the sky turns the planet and builds nothing', async () => {
    await abrir(RICO);
    const capa = raiz().querySelector<HTMLElement>('.construir__obras')!;
    const antes = capa.style.transform;
    await arrastrar([0, 200], [30, 200]);
    await vi.waitFor(() => expect(capa.style.transform).not.toBe(antes));
    expect(dueno().cambios()).toBe(0);
  });

  it('a second finger holds the planet, and what the first one did is undone', async () => {
    await abrir(RICO);
    await pasar([0, 0], [2, 90]);
    puntero('pointerdown', 20, 200, { pointerId: 2, isPrimary: false });
    puntero('pointerup', 2, 90);
    puntero('pointerup', 20, 200, { pointerId: 2, isPrimary: false });
    await fixture.whenStable();
    expect(dueno().cambios()).toBe(0);
    expect(texto('.construir__saldo')).toContain('21');
  });

  it('everything can be built with the keyboard', async () => {
    await abrir(RICO);
    await tecla('ArrowRight');
    await tecla('ArrowUp');
    await tecla('ArrowUp');
    expect(Math.max(...hecho().terreno)).toBeGreaterThan(20);
    for (let i = 0; i < 20; i++) await tecla('ArrowRight');
    await tecla('2');
    await tecla('Enter');
    await tecla('Enter');
    expect(hecho().casas[0].pisos).toBe(2);
    const con = saldo();
    await tecla('z', { ctrlKey: true });
    expect(hecho().casas[0].pisos).toBe(1);
    expect(saldo()).toBe(con + 1);
    await tecla('Escape');
    expect(dueno().cerrado()).toBe(true);
  });

  it('what was built before is there when they come back', async () => {
    const camino = Array.from({ length: 30 }, (_, i) => 400 + i).filter((i) => i < MUESTRAS);
    await abrir({ ...RICO, construido: { ...SIN_CONSTRUIR, camino } });
    expect(texto('.construir__saldo')).toContain('20');
    expect(texto('.construir__cartel')).toBe('');
    await elegir('Borrar');
    const i = 415 - medio();
    await arrastrar([i, 0]);
    expect(hecho().camino.length).toBeLessThan(30);
  });
});
