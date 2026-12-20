import { type ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZonelessChangeDetection } from '@angular/core';

import { sonido } from '../../libs/sonido';
import { hasta } from '../testing/cuadros';
import { AvisoAuricularesComponent } from './aviso-auriculares.component';
import { CLAVE_EXPERIENCIA } from './aviso-auriculares';

const boton = (host: HTMLElement, clase: string): HTMLButtonElement =>
  host.querySelector<HTMLButtonElement>(clase)!;
const elegirLaAventura = (host: HTMLElement): void => boton(host, '.aa__opcion--aventura').click();

describe('AvisoAuricularesComponent al retomar', () => {
  let pantalla: HTMLElement;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [AvisoAuricularesComponent],
      providers: [provideZonelessChangeDetection()],
    });
    // La pantalla de inicio, como la deja la vista: se desvanece con una transición al irse.
    pantalla = document.body.appendChild(document.createElement('div'));
    pantalla.style.transition = 'opacity 120ms';
  });

  afterEach(() => {
    pantalla.remove();
  });

  type Toque = (
    host: HTMLElement,
    fixture: ComponentFixture<AvisoAuricularesComponent>,
  ) => void | Promise<void>;

  /** With a saved game, going on without sound is inside the menu under the adventure. */
  const sinSonidoDelMenu: Toque = async (host, fixture) => {
    boton(host, '.aa__abre-menu').click();
    await fixture.whenStable();
    boton(host, '.aa__item').click();
  };

  async function retomar(tocar: Toque = elegirLaAventura): Promise<HTMLElement> {
    const fixture = TestBed.createComponent(AvisoAuricularesComponent);
    pantalla.appendChild(fixture.nativeElement);
    fixture.componentRef.setInput('retoma', true);
    fixture.componentInstance.retomar.subscribe(() => {
      pantalla.classList.add('gone');
      pantalla.style.opacity = '0';
    });
    fixture.detectChanges();
    await fixture.whenStable();
    const host = fixture.nativeElement as HTMLElement;
    await tocar(host, fixture);
    await fixture.whenStable();
    return host;
  }

  async function abrirConPartida(): Promise<{
    host: HTMLElement;
    fixture: ComponentFixture<AvisoAuricularesComponent>;
  }> {
    const fixture = TestBed.createComponent(AvisoAuricularesComponent);
    pantalla.appendChild(fixture.nativeElement);
    fixture.componentRef.setInput('retoma', true);
    fixture.detectChanges();
    await fixture.whenStable();
    return { host: fixture.nativeElement as HTMLElement, fixture };
  }

  it('seguir la aventura prende el sonido y lo desbloquea', async () => {
    vi.spyOn(sonido(), 'activo').mockReturnValue(false);
    const alternar = vi.spyOn(sonido(), 'alternar').mockReturnValue(true);
    const desbloquear = vi.spyOn(sonido(), 'desbloquear').mockReturnValue(undefined);

    await retomar();

    expect(vi.mocked(alternar).mock.calls).toEqual([[true]]);
    expect(desbloquear).toHaveBeenCalledOnce();
  });

  it('la lamparita que tiene en la mano hace lo mismo que el título', async () => {
    const alternar = vi.spyOn(sonido(), 'alternar').mockReturnValue(true);
    const desbloquear = vi.spyOn(sonido(), 'desbloquear').mockReturnValue(undefined);

    await retomar((host) => boton(host, '.aa__en-su-mano--aventura').click());

    expect(vi.mocked(alternar).mock.calls).toEqual([[true]]);
    expect(desbloquear).toHaveBeenCalledOnce();
  });

  it('"Aventura sin sonido" sigue callado: ni lo prende ni lo desbloquea', async () => {
    const alternar = vi.spyOn(sonido(), 'alternar').mockReturnValue(false);
    const desbloquear = vi.spyOn(sonido(), 'desbloquear').mockReturnValue(undefined);

    await retomar(sinSonidoDelMenu);

    expect(vi.mocked(alternar).mock.calls).toEqual([[false]]);
    expect(desbloquear).not.toHaveBeenCalled();
  });

  it('"Aventura sin sonido" la deja con su cara de guía, no de susto', async () => {
    vi.spyOn(sonido(), 'alternar').mockReturnValue(false);

    const host = await retomar(sinSonidoDelMenu);

    expect(host.querySelector<HTMLElement>('.aa__angie')?.dataset['expresion']).toBe('guia');
  });

  it('las salidas calladas van en un menú cerrado, y borrar es una de ellas', async () => {
    const { host, fixture } = await abrirConPartida();
    const abre = boton(host, '.aa__abre-menu');
    expect(abre.getAttribute('aria-expanded')).toBe('false');
    expect(host.querySelector('.aa__menu')).toBeNull();

    abre.click();
    await fixture.whenStable();

    expect(abre.getAttribute('aria-expanded')).toBe('true');
    const items = [...host.querySelectorAll('.aa__item')].map((b) => b.textContent?.trim());
    expect(items).toEqual(['Aventura sin sonido', 'Borrar todo el progreso']);
  });

  it('borrar lo pide la vista, que confirma con palabras', async () => {
    const { host, fixture } = await abrirConPartida();
    const pedidos = vi.fn();
    fixture.componentInstance.empezarDeCero.subscribe(pedidos);
    boton(host, '.aa__abre-menu').click();
    await fixture.whenStable();

    boton(host, '.aa__item--borrar').click();
    fixture.componentRef.setInput('confirmandoBorrado', true);
    await fixture.whenStable();

    expect(pedidos).toHaveBeenCalledOnce();
    expect(boton(host, '.aa__item--borrar').textContent).toContain('¿Borrar todo?');
  });

  it('un toque fuera del menú lo cierra, y Escape devuelve el foco a quien lo abrió', async () => {
    const { host, fixture } = await abrirConPartida();
    const abre = boton(host, '.aa__abre-menu');
    abre.click();
    await fixture.whenStable();
    host.querySelector<HTMLElement>('.aa__dicho')!.click();
    await fixture.whenStable();
    expect(host.querySelector('.aa__menu'), 'tocando afuera').toBeNull();

    abre.click();
    await fixture.whenStable();
    boton(host, '.aa__item').focus();
    boton(host, '.aa__item').dispatchEvent(
      new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }),
    );
    await fixture.whenStable();
    expect(host.querySelector('.aa__menu'), 'con Escape').toBeNull();
    expect(document.activeElement).toBe(abre);
  });

  it('sin partida no hay menú: "Aventura sin sonido" queda a la vista', async () => {
    const fixture = TestBed.createComponent(AvisoAuricularesComponent);
    pantalla.appendChild(fixture.nativeElement);
    fixture.detectChanges();
    await fixture.whenStable();
    const host = fixture.nativeElement as HTMLElement;
    expect(host.querySelector('.aa__abre-menu')).toBeNull();
    expect(boton(host, '.aa__sin-sonido').textContent?.trim()).toBe('Aventura sin sonido');
  });

  it('al cargar, el foco va a la aventura, sin anillo hasta que se use el teclado', async () => {
    const fixture = TestBed.createComponent(AvisoAuricularesComponent);
    pantalla.appendChild(fixture.nativeElement);
    fixture.detectChanges();
    await fixture.whenStable();
    await new Promise((r) => setTimeout(r));
    const host = fixture.nativeElement as HTMLElement;
    expect(document.activeElement).toBe(host.querySelector('.aa__opcion--aventura'));
    expect(host.classList.contains('aa--sin-anillo')).toBe(true);
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Tab' }));
    expect(host.classList.contains('aa--sin-anillo')).toBe(false);
  });

  it('Angie presenta su planeta y pregunta: el globo nombra el diálogo', async () => {
    const fixture = TestBed.createComponent(AvisoAuricularesComponent);
    pantalla.appendChild(fixture.nativeElement);
    fixture.detectChanges();
    await fixture.whenStable();
    const host = fixture.nativeElement as HTMLElement;
    const dicho = host.querySelector(`#${host.getAttribute('aria-labelledby')}`);
    expect(dicho?.textContent).toContain('Este es mi planeta.');
    expect(dicho?.textContent).toContain('¿Qué hacemos hoy?');
  });

  it('sigue a la vista mientras la pantalla se desvanece y se oculta cuando terminó', async () => {
    const host = await retomar();
    expect(host.hasAttribute('hidden'), 'con el fundido andando').toBe(false);
    await hasta(() => host.hasAttribute('hidden'));
    expect(host.hasAttribute('hidden'), 'con el fundido terminado').toBe(true);
  });
});

describe('AvisoAuricularesComponent sin la pregunta de experiencia', () => {
  let pantalla: HTMLElement;

  beforeEach(() => {
    localStorage.removeItem(CLAVE_EXPERIENCIA);
    TestBed.configureTestingModule({
      imports: [AvisoAuricularesComponent],
      providers: [provideZonelessChangeDetection()],
    });
    pantalla = document.body.appendChild(document.createElement('div'));
    vi.spyOn(sonido(), 'desbloquear').mockReturnValue(undefined);
    vi.spyOn(sonido(), 'alternar').mockReturnValue(true);
  });

  afterEach(() => {
    pantalla.remove();
  });

  it('nunca contestada, no pregunta el nivel: seguir la aventura sigue directo', async () => {
    const fixture = TestBed.createComponent(AvisoAuricularesComponent);
    pantalla.appendChild(fixture.nativeElement);
    fixture.componentRef.setInput('retoma', true);
    let siguio = false;
    fixture.componentInstance.retomar.subscribe(() => (siguio = true));
    fixture.detectChanges();
    await fixture.whenStable();
    const host = fixture.nativeElement as HTMLElement;
    expect(host.querySelectorAll('.aa__opcion')).toHaveLength(2);
    expect(boton(host, '.aa__opcion--aventura').textContent).toContain('Seguir la aventura');
    host.click();
    expect(siguio, 'un toque en cualquier lado no elige').toBe(false);
    elegirLaAventura(host);
    expect(siguio).toBe(true);
    expect(localStorage.getItem(CLAVE_EXPERIENCIA)).toBeNull();
  });
});

describe('AvisoAuricularesComponent, las dos opciones', () => {
  let pantalla: HTMLElement;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [AvisoAuricularesComponent],
      providers: [provideZonelessChangeDetection()],
    });
    pantalla = document.body.appendChild(document.createElement('div'));
    vi.spyOn(sonido(), 'desbloquear').mockReturnValue(undefined);
    vi.spyOn(sonido(), 'alternar').mockReturnValue(true);
  });

  afterEach(() => {
    pantalla.remove();
  });

  async function abrir() {
    const fixture = TestBed.createComponent(AvisoAuricularesComponent);
    pantalla.appendChild(fixture.nativeElement);
    const pasos: string[] = [];
    fixture.componentInstance.alPlaneta.subscribe(() => pasos.push('planeta'));
    fixture.componentInstance.anochece.subscribe(() => pasos.push('colina'));
    fixture.componentInstance.retomar.subscribe(() => pasos.push('retomar'));
    fixture.detectChanges();
    await fixture.whenStable();
    return { fixture, host: fixture.nativeElement as HTMLElement, pasos };
  }

  it('la música prende el sonido en el mismo toque, la deja en su tamaño y avisa una sola vez', async () => {
    const { host, pasos, fixture } = await abrir();
    boton(host, '.aa__opcion--musica').click();
    expect(sonido().desbloquear).toHaveBeenCalledOnce();
    // Once chosen, the other one no longer answers.
    elegirLaAventura(host);
    await hasta(() => pasos.length > 0);
    await fixture.whenStable();
    expect(pasos).toEqual(['planeta']);
    expect(host.querySelector('.aa__escena--en-su-planeta')).not.toBeNull();
    expect(host.classList.contains('aa--aventura')).toBe(false);
  });

  it('la aventura nueva gira el planeta hacia la noche y no va al planeta', async () => {
    const { host, pasos, fixture } = await abrir();
    const giro = (): string =>
      host.querySelector<HTMLElement>('.aa__mundo')!.style.getPropertyValue('--giro');
    const antes = giro();
    elegirLaAventura(host);
    await fixture.whenStable();
    expect(host.classList.contains('aa--aventura')).toBe(true);
    expect(giro()).not.toBe(antes);
    expect(boton(host, '.aa__opcion--aventura').textContent).toContain('Vivir la aventura');
    expect(pasos).toEqual([]);
  });

  it('el puntero sobre un lado lo trae adelante, y al salir vuelve', async () => {
    const { host, fixture } = await abrir();
    const mira = async (tipo: string, clase: string) => {
      boton(host, clase).dispatchEvent(new PointerEvent(tipo));
      await fixture.whenStable();
      return host.dataset['mira'];
    };
    expect(await mira('pointerenter', '.aa__opcion--musica')).toBe('musica');
    expect(await mira('pointerleave', '.aa__opcion--musica')).toBeUndefined();
    expect(await mira('pointerenter', '.aa__en-su-mano--aventura')).toBe('aventura');
  });
});
