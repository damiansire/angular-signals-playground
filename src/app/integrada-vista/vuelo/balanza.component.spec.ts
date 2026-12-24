import { TestBed } from '@angular/core/testing';
import { BalanzaComponent } from './balanza.component';
import { BALANZAS } from './balanzas';

describe('BalanzaComponent', () => {
  const llevar = async (cual: number, pesa: number) => {
    const fixture = TestBed.createComponent(BalanzaComponent);
    fixture.componentRef.setInput('balanza', BALANZAS[cual]);
    let avisos = 0;
    fixture.componentInstance.avisa.subscribe(() => avisos++);
    await fixture.whenStable();
    const raiz = fixture.nativeElement as HTMLElement;
    const destellos = Array.from(raiz.querySelectorAll('.obra__destello'));
    for (const d of destellos) d.getAnimations().forEach((a) => a.cancel());
    const igual = fixture.componentInstance.poner(BALANZAS[cual].pesas[pesa].valor());
    await vi.waitFor(() => expect(raiz.querySelector('.signo')).not.toBeNull(), 2000);
    await fixture.whenStable();
    return {
      igual,
      avisos,
      codigo: raiz.querySelector('code')!.textContent,
      distinta: !!raiz.querySelector('.signo--distinta'),
      destellan: destellos.filter((d) => d.getAnimations().length).length,
    };
  };

  it('the same value: it says so, and its beacons stay dark', async () => {
    const r = await llevar(0, 0);
    expect(r).toMatchObject({ igual: true, avisos: 0, distinta: false, destellan: 0 });
    expect(r.codigo).toContain('signal(7)');
  });

  it('another value: it is written, and both beacons flash', async () => {
    const r = await llevar(0, 1);
    expect(r).toMatchObject({ igual: false, avisos: 1, distinta: true, destellan: 2 });
    expect(r.codigo).toContain('signal(9)');
  });

  it('a copy is another value, unless the scale has its own `equal`', async () => {
    expect(await llevar(1, 0)).toMatchObject({ avisos: 1, distinta: true, destellan: 2 });
    expect(await llevar(2, 0)).toMatchObject({ avisos: 0, distinta: false, destellan: 0 });
  });
});
