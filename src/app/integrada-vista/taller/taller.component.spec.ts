import { Component, signal } from '@angular/core';
import { TestBed, type ComponentFixture } from '@angular/core/testing';
import { PARTIDA_VACIA, conEstablecido, type Partida } from '../../libs/partida';
import { TallerComponent } from './taller.component';

@Component({
  imports: [TallerComponent],
  template: `<app-taller
    [partida]="partida()"
    [vistas]="20"
    (cambio)="partida.set($event)"
    (cerrar)="cerrado.set(true)"
  />`,
})
class DuenoComponent {
  readonly partida = signal<Partida>(PARTIDA_VACIA);
  readonly cerrado = signal(false);
}

describe('TallerComponent', () => {
  let fixture: ComponentFixture<DuenoComponent>;
  const dueno = (): DuenoComponent => fixture.componentInstance;
  const raiz = (): HTMLElement => fixture.nativeElement as HTMLElement;
  const pieza = (nombre: string): HTMLButtonElement =>
    [...raiz().querySelectorAll<HTMLButtonElement>('.taller__pieza')].find((b) =>
      b.textContent?.includes(nombre),
    )!;
  const tocar = async (b: HTMLButtonElement | null | undefined): Promise<void> => {
    b!.click();
    await fixture.whenStable();
  };
  const comprar = (): HTMLButtonElement | null => raiz().querySelector('.taller__comprar');
  const valores = (): string[] =>
    [...raiz().querySelectorAll('.taller__renglon b')].map((b) => b.textContent ?? '');

  beforeEach(async () => {
    fixture = TestBed.createComponent(DuenoComponent);
    let p = PARTIDA_VACIA;
    for (let i = 0; i < 4; i++) p = conEstablecido(p, 0, i);
    dueno().partida.set(p);
    await fixture.whenStable();
  });

  it('trying a piece on spends nothing and dresses only the chosen ship', async () => {
    await tocar(pieza('Rayo'));
    expect(dueno().partida().compradas).toEqual([]);
    expect(pieza('Rayo').getAttribute('aria-pressed')).toBe('true');
    expect(comprar()).not.toBeNull();
    await tocar(pieza('Rayo'));
    expect(comprar()).toBeNull();
  });

  it('buying puts it on the chosen ship and recomputes what was spent and the balance', async () => {
    expect(valores()).toEqual(['4', '0', '4']);
    await tocar(raiz().querySelectorAll<HTMLButtonElement>('.taller__nave')[1]);
    await tocar(pieza('Rayo'));
    await tocar(comprar());
    expect(dueno().partida().equipo).toEqual([{}, { calco: 'calco-rayo' }, {}]);
    expect(valores()).toEqual(['4', '3', '1']);
    expect(pieza('Rayo').textContent).toContain('Puesta');
  });

  it('a piece already bought goes on and off any ship for free', async () => {
    await tocar(pieza('Rayo'));
    await tocar(comprar());
    await tocar(raiz().querySelectorAll<HTMLButtonElement>('.taller__nave')[2]);
    expect(pieza('Rayo').textContent).toContain('Tuya');
    await tocar(pieza('Rayo'));
    expect(dueno().partida().equipo[2]).toEqual({ calco: 'calco-rayo' });
    await tocar(pieza('Rayo'));
    expect(dueno().partida().equipo).toEqual([{ calco: 'calco-rayo' }, {}, {}]);
    expect(valores()).toEqual(['4', '3', '1']);
  });

  it('what the balance does not cover can be tried on, and says how much is missing', async () => {
    await tocar(pieza('Molinete'));
    expect(comprar()).toBeNull();
    expect(raiz().querySelector('.taller__accion')?.textContent).toMatch(/Te\s+falta\s+1\./);
  });

  it('the coins are also spent on the base, and the balance answers when they come back', async () => {
    await tocar(raiz().querySelector<HTMLButtonElement>('.taller__construir'));
    await vi.waitFor(() => expect(raiz().querySelector('.construir')).not.toBeNull(), 4000);
    const camino = Array.from({ length: 30 }, (_, i) => 400 + i);
    dueno().partida.update((p) => ({ ...p, construido: { ...p.construido, camino } }));
    await tocar(raiz().querySelector<HTMLButtonElement>('.construir__listo'));
    expect(raiz().querySelector('.construir')).toBeNull();
    expect(valores()).toEqual(['4', '1', '3']);
  });

  it('always lets the player go on', async () => {
    await tocar(raiz().querySelector<HTMLButtonElement>('.taller__seguir'));
    expect(dueno().cerrado()).toBe(true);
  });
});
