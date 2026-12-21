import { type ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZonelessChangeDetection } from '@angular/core';

import { sonido } from '../../libs/sonido';
import { hasta } from '../testing/cuadros';
import { AvisoAuricularesComponent } from './aviso-auriculares.component';
import { CLAVE_EXPERIENCIA } from './aviso-auriculares';

const boton = (host: HTMLElement, clase: string): HTMLButtonElement =>
  host.querySelector<HTMLButtonElement>(clase)!;
/** With a saved game the adventure goes on; without one, it starts. */
const elegirLaAventura = (host: HTMLElement): void =>
  (
    host.querySelector<HTMLButtonElement>('.aa__item--continuar') ?? boton(host, '.aa__item--nueva')
  ).click();
const textos = (host: HTMLElement): string[] =>
  [...host.querySelectorAll('.aa__titulo')].map((t) => t.textContent?.trim() ?? '');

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

  /** Without sound is the speaker in the corner, and then the game as always. */
  const sinSonidoDelMenu: Toque = async (host, fixture) => {
    boton(host, '.aa__parlante').click();
    await fixture.whenStable();
    elegirLaAventura(host);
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

  it('con el parlante apagado sigue callado: ni lo prende ni lo desbloquea', async () => {
    const alternar = vi.spyOn(sonido(), 'alternar').mockReturnValue(false);
    const desbloquear = vi.spyOn(sonido(), 'desbloquear').mockReturnValue(undefined);

    await retomar(sinSonidoDelMenu);

    expect(vi.mocked(alternar).mock.calls).toEqual([[false]]);
    expect(desbloquear).not.toHaveBeenCalled();
  });

  it('sin sonido la deja con su cara de guía, no de susto', async () => {
    vi.spyOn(sonido(), 'alternar').mockReturnValue(false);

    const host = await retomar(sinSonidoDelMenu);

    expect(host.querySelector<HTMLElement>('.aa__angie')?.dataset['expresion']).toBe('guia');
  });

  it('con partida, el menú es Continuar, Nueva partida y, aparte, Escuchar música', async () => {
    const { host } = await abrirConPartida();
    expect(textos(host)).toEqual(['Continuar', 'Nueva partida', 'Escuchar música']);
    expect(host.querySelector('.aa__item--cursor .aa__titulo')?.textContent).toBe('Continuar');
  });

  it('nueva partida, con una guardada, no la sigue: pide borrar a la vista y confirma con palabras', async () => {
    const { host, fixture } = await abrirConPartida();
    const pedidos = vi.fn();
    const siguio = vi.fn();
    fixture.componentInstance.empezarDeCero.subscribe(pedidos);
    fixture.componentInstance.retomar.subscribe(siguio);

    boton(host, '.aa__item--nueva').click();
    fixture.componentRef.setInput('confirmandoBorrado', true);
    await fixture.whenStable();

    expect(pedidos).toHaveBeenCalledOnce();
    expect(siguio).not.toHaveBeenCalled();
    expect(boton(host, '.aa__item--nueva').textContent).toContain('¿Borrar tu partida?');
  });

  it('las flechas mueven el cursor y el foco, y dan la vuelta', async () => {
    const { host, fixture } = await abrirConPartida();
    const flecha = async (key: string): Promise<string | undefined> => {
      document.activeElement?.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true }));
      await fixture.whenStable();
      expect(document.activeElement).toBe(host.querySelector('.aa__item--cursor'));
      return host.querySelector('.aa__item--cursor .aa__titulo')?.textContent ?? undefined;
    };
    await new Promise((r) => setTimeout(r));
    expect(await flecha('ArrowDown')).toBe('Nueva partida');
    expect(await flecha('ArrowDown')).toBe('Escuchar música');
    expect(await flecha('ArrowDown')).toBe('Continuar');
    expect(await flecha('ArrowUp')).toBe('Escuchar música');
  });

  it('sin partida no hay Continuar, y el parlante de la esquina dice qué hace', async () => {
    const fixture = TestBed.createComponent(AvisoAuricularesComponent);
    pantalla.appendChild(fixture.nativeElement);
    fixture.detectChanges();
    await fixture.whenStable();
    const host = fixture.nativeElement as HTMLElement;
    expect(textos(host)).toEqual(['Nueva partida', 'Escuchar música']);
    const parlante = boton(host, '.aa__parlante');
    expect(parlante.getAttribute('aria-label')).toBe('Jugar sin sonido');
    expect(parlante.getAttribute('aria-pressed')).toBe('false');
    parlante.click();
    await fixture.whenStable();
    expect(parlante.getAttribute('aria-pressed')).toBe('true');
  });

  it('al cargar, el foco va a lo primero del menú, sin anillo hasta que se use el teclado', async () => {
    const fixture = TestBed.createComponent(AvisoAuricularesComponent);
    pantalla.appendChild(fixture.nativeElement);
    fixture.detectChanges();
    await fixture.whenStable();
    await new Promise((r) => setTimeout(r));
    const host = fixture.nativeElement as HTMLElement;
    expect(document.activeElement).toBe(host.querySelector('.aa__item'));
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
    expect(textos(host)[0]).toBe('Continuar');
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
    boton(host, '.aa__item--musica').click();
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
    expect(textos(host)[0]).toBe('Nueva partida');
    expect(pasos).toEqual([]);
  });

  it('el link al código abre el repositorio aparte y sale del Tab al elegir', async () => {
    const { host, fixture } = await abrir();
    const enlace = host.querySelector<HTMLElement>('app-enlace-al-codigo')!;
    const repo = enlace.querySelector('a')!;
    expect(repo.href).toBe('https://github.com/damiansire/angular-signals-adventure');
    expect([repo.target, repo.rel]).toEqual(['_blank', 'noopener']);
    expect(repo.getAttribute('aria-label')).toBe('Código en GitHub');
    expect(enlace.inert).toBe(false);

    elegirLaAventura(host);
    await fixture.whenStable();

    expect(enlace.inert).toBe(true);
  });

  it('el puntero sobre una opción trae adelante su lado, y al salir vuelve', async () => {
    const { host, fixture } = await abrir();
    const mira = async (tipo: string, clase: string) => {
      boton(host, clase).dispatchEvent(new PointerEvent(tipo));
      await fixture.whenStable();
      return host.dataset['mira'];
    };
    expect(await mira('pointerenter', '.aa__item--musica')).toBe('musica');
    expect(await mira('pointerleave', '.aa__item--musica')).toBeUndefined();
    expect(await mira('pointerenter', '.aa__item--nueva')).toBe('aventura');
  });

  it('la estrella del menú vuela a la opción apuntada y en la música se mete en sus notas', async () => {
    const { host, fixture } = await abrir();
    const viajera = () => host.querySelector<HTMLElement>('.aa__viajera')!;
    await vi.waitFor(() => expect(viajera()).not.toBeNull());
    // The first place is not a flight.
    expect(viajera().classList.contains('aa__viajera--viaja')).toBe(false);
    const arriba = parseFloat(viajera().style.getPropertyValue('--y'));

    boton(host, '.aa__item--musica').dispatchEvent(new PointerEvent('pointerenter'));
    await fixture.whenStable();
    await vi.waitFor(() => expect(viajera().classList).toContain('aa__viajera--musica'));
    expect(viajera().classList).toContain('aa__viajera--viaja');
    expect(viajera().classList).toContain('aa__viajera--baja');
    expect(parseFloat(viajera().style.getPropertyValue('--y'))).toBeGreaterThan(arriba);
  });
});
