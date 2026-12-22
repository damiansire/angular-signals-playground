import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DomIsAliveComponent } from './dom-is-alive.component';

describe('DomIsAliveComponent', () => {
  let fixture: ComponentFixture<DomIsAliveComponent>;
  let el: HTMLElement;

  const click = (selector: string) => {
    (el.querySelector(selector) as HTMLButtonElement).click();
    fixture.detectChanges();
  };
  /** "Leer": la portada se va con una animación corta y recién después aparece la demo. */
  const leer = async () => {
    click('.pm-leer');
    await new Promise((listo) => setTimeout(listo, 450));
    fixture.detectChanges();
  };
  const mano = () => (fixture.componentInstance as unknown as { guia: () => string | null }).guia();
  /** Corre la línea y espera a que el valor llegue a su nodo. */
  const correr = async () => {
    click('.dia-correr');
    await vi.waitFor(() => expect(mano()).not.toBe('[data-guia="en-camino"]'), { timeout: 4000 });
    fixture.detectChanges();
  };
  const etapas = () => [...el.querySelectorAll('.pm-etapa')];
  const nodo = (id: string) =>
    el.querySelector(`[data-nodo="${id}"] .dia-nodo-texto`)?.textContent?.trim();
  const selector = () => el.querySelector('.dia-sel')?.textContent?.trim();

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [DomIsAliveComponent] }).compileComponents();
    fixture = TestBed.createComponent(DomIsAliveComponent);
    el = fixture.nativeElement as HTMLElement;
    fixture.detectChanges();
  });

  it('abre con la portada: su dibujo y "Leer", sin la demo', async () => {
    expect(el.querySelector('.pm-portada .pmp')).not.toBeNull();
    expect(el.querySelector('.dia-codigo')).toBeNull();
    await leer();
    expect(el.querySelector('.pm-portada')).toBeNull();
    expect(el.querySelector('.pm-pantalla .dia-codigo')).not.toBeNull();
  });

  describe('con la portada abierta', () => {
    beforeEach(leer);

    it('es una sola pieza: el código, el árbol y lo que se dibuja', () => {
      expect(el.querySelector('.pm-escenario app-escena-vivo')).not.toBeNull();
      expect(el.querySelector('.pm-pantalla .dia-arbol')).not.toBeNull();
      expect(el.querySelector('.pm-consola')).toBeNull();
      expect([nodo('title'), nodo('count'), nodo('status')]).toEqual(['Contador', '0', 'inactivo']);
    });

    it('tocar un nodo le apunta, y tocar el selector pasa al siguiente', () => {
      expect(selector()).toBe("'h1'");
      click('[data-nodo="status"]');
      expect(selector()).toBe("'#status'");
      expect(el.querySelector('[data-nodo="status"]')?.getAttribute('aria-pressed')).toBe('true');
      click('.dia-sel');
      expect(selector()).toBe("'h1'");
    });

    it('apuntando al título, el valor cae ahí y se prende el paso de arreglar', async () => {
      await correr();
      expect([nodo('title'), nodo('status')]).toEqual(['activo', 'inactivo']);
      expect(etapas()[0].classList).toContain('pm-etapa--hecho');
      expect(etapas()[1].classList).toContain('pm-etapa--ahora');
    });

    it('the value arrives even if the thread is not drawn yet', async () => {
      el.querySelector('.dia-hilo path')!.removeAttribute('d');
      await correr();
      expect(nodo('title')).toBe('activo');
    });

    it('nada cambia hasta que el valor llega al nodo', async () => {
      click('.dia-correr');
      expect(mano()).toBe('[data-guia="en-camino"]');
      expect(nodo('title')).toBe('Contador');
      await vi.waitFor(() => expect(mano()).toBe('[data-nodo="status"]'), { timeout: 4000 });
    });

    it('apuntando al estado se resuelve, y la nave dice la idea en vez de los pasos', async () => {
      await correr();
      click('[data-nodo="status"]');
      await correr();
      expect([nodo('title'), nodo('status')]).toEqual(['Contador', 'activo']);
      expect(el.querySelector('.pm-cierre')?.textContent).toBe(
        'El selector elige qué nodo cambia.',
      );
      expect(etapas()).toEqual([]);
      expect(mano()).toBeNull();
    });

    it('la mano dice lo mismo que los pasos: correr, el nodo, correr', async () => {
      expect(mano()).toBe('.dia-correr[data-cuenta="0"]');
      await correr();
      expect(mano()).toBe('[data-nodo="status"]');
      click('[data-nodo="status"]');
      expect(mano()).toBe('.dia-correr[data-cuenta="1"]');
    });
  });
});
