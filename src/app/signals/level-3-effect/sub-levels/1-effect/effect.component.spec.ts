import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZonelessChangeDetection } from '@angular/core';

import { EffectComponent } from './effect.component';

describe('EffectComponent', () => {
  let component: EffectComponent;
  let fixture: ComponentFixture<EffectComponent>;

  // Reloj falso: el latido autónomo de Count1 usa setInterval; con el clock instalado los tests
  // controlan el tiempo (nada late solo salvo que se avance con tick()).
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [EffectComponent],
      providers: [provideZonelessChangeDetection()],
    }).compileComponents();
    vi.useFakeTimers();
  });

  afterEach(() => {
    fixture?.destroy();
    vi.useRealTimers();
  });

  // La vida autónoma se pausa con prefers-reduced-motion, así que el matchMedia se controla por test.
  const create = (reduce = false): void => {
    vi.spyOn(window, 'matchMedia').mockImplementation(
      (query: string) =>
        ({
          matches: reduce && query.includes('reduced-motion'),
          media: query,
          onchange: null,
          addEventListener: vi.fn().mockName('addEventListener'),
          removeEventListener: vi.fn().mockName('removeEventListener'),
          addListener: vi.fn().mockName('addListener'),
          removeListener: vi.fn().mockName('removeListener'),
          dispatchEvent: vi.fn().mockName('dispatchEvent').mockReturnValue(false),
        }) as MediaQueryList,
    );
    fixture = TestBed.createComponent(EffectComponent);
    component = fixture.componentInstance;
  };

  const triggers = () => component.appEventHistory().map((h) => h.trigger);

  it('should create', () => {
    create();
    expect(component).toBeTruthy();
  });

  it('al inicializar, ambos effects corren su ejecucion inicial', () => {
    create();
    fixture.detectChanges();
    fixture.detectChanges();

    expect(triggers()).toContain('effect(1) inicial');
    expect(triggers()).toContain('effect(2) inicial');
  });

  it('subir count1 hace correr el effect(1) corrió (no el effect(2) corrió)', () => {
    create();
    fixture.detectChanges();
    fixture.detectChanges();

    component.upCount();
    expect(component.count()).toBe(1);
    fixture.detectChanges(); // re-ejecuta el effect que lee count
    fixture.detectChanges();

    expect(triggers()).toContain('effect(1) corrió');
    expect(triggers()).not.toContain('effect(2) corrió');
  });

  it('subir count2 hace correr el effect(2) corrió (no el effect(1) corrió)', () => {
    create();
    fixture.detectChanges();
    fixture.detectChanges();

    component.upCount2();
    fixture.detectChanges();
    fixture.detectChanges();

    expect(triggers()).toContain('effect(2) corrió');
    expect(triggers()).not.toContain('effect(1) corrió');
  });

  it('las cajas se tocan con el mouse y con Enter: es lo único que hay para hacer acá', () => {
    create();
    fixture.detectChanges();
    const cajas = (fixture.nativeElement as HTMLElement).querySelectorAll<HTMLElement>(
      'app-variable-box [role="button"]',
    );

    cajas[1].click();
    expect(component.count2()).toBe(1);
    cajas[1].dispatchEvent(new KeyboardEvent('keyup', { key: 'Enter', bubbles: true }));
    expect(component.count2()).toBe(2);
    cajas[0].dispatchEvent(new KeyboardEvent('keyup', { key: 'Enter', bubbles: true }));
    expect(component.count()).toBe(1);
  });

  it('cada effect declara su propia dependencia', () => {
    create();
    expect(component.dependencies).toEqual(['count']);
    expect(component.dependencies2).toEqual(['count2']);
  });

  it('Count1 late solo: sin input, tras el intervalo su count sube y effect(1) corre', () => {
    create();
    fixture.detectChanges();
    fixture.detectChanges();
    expect(component.count()).toBe(0);

    vi.advanceTimersByTime(1400); // pasa un latido (< 1.5s), sin ningun click
    fixture.detectChanges();
    fixture.detectChanges();

    expect(component.count()).toBe(1);
    expect(triggers()).toContain('effect(1) corrió');
    // Count2 sigue quieto: solo Count1 tiene vida propia.
    expect(component.count2()).toBe(0);
  });

  it('con prefers-reduced-motion la vida autónoma se pausa (Count1 no late solo)', () => {
    create(true);
    fixture.detectChanges();
    fixture.detectChanges();

    vi.advanceTimersByTime(5000); // aunque pase mucho tiempo, sin input no cambia
    fixture.detectChanges();

    expect(component.count()).toBe(0);
  });

  it('si el movimiento reducido se prende con la pantalla abierta, el latido se frena ahí', () => {
    const preferencia = {
      matches: false,
      addEventListener: () => undefined,
      removeEventListener: () => undefined,
    };
    vi.spyOn(window, 'matchMedia').mockReturnValue(preferencia as unknown as MediaQueryList);
    fixture = TestBed.createComponent(EffectComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    vi.advanceTimersByTime(1400);
    expect(component.count()).toBe(1);

    preferencia.matches = true;
    vi.advanceTimersByTime(5000);
    expect(component.count()).toBe(1);
  });

  it('con la pausa del recorrido el latido se detiene, y vuelve al sacarla', () => {
    create();
    const recorrido = document.body.appendChild(document.createElement('div'));
    recorrido.className = 'fondo-en-pausa';
    recorrido.appendChild(fixture.nativeElement);
    fixture.detectChanges();

    vi.advanceTimersByTime(5000);
    expect(component.count()).toBe(0);

    recorrido.classList.remove('fondo-en-pausa');
    vi.advanceTimersByTime(1400);
    expect(component.count()).toBe(1);
    recorrido.remove();
  });
});
