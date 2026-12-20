import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZonelessChangeDetection } from '@angular/core';

import { UpdateSignalComponent } from './update-signal.component';

describe('UpdateSignalComponent', () => {
  let component: UpdateSignalComponent;
  let fixture: ComponentFixture<UpdateSignalComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [UpdateSignalComponent],
      providers: [provideZonelessChangeDetection()],
    }).compileComponents();

    fixture = TestBed.createComponent(UpdateSignalComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('Remache starts with her savings', () => {
    expect(component.monedas()).toBe(10);
    expect(component.nodos().map((n) => n.valor)).toEqual(['10', '10']);
  });

  it('each charge starts from what there was, and the chain shows it', async () => {
    const button = [...fixture.nativeElement.querySelectorAll('button')].find((b) =>
      (b.textContent ?? '').includes('Cobrar'),
    ) as HTMLElement;
    button.click();
    button.click();
    button.click();
    await fixture.whenStable();

    expect(component.monedas()).toBe(19);
    expect(component.cadena()).toEqual([
      { antes: 10, despues: 13 },
      { antes: 13, despues: 16 },
      { antes: 16, despues: 19 },
    ]);
  });

  it('lines marca como activa la linea de update()', () => {
    const updateLine = component.lines.find(
      (l) => typeof l.line === 'string' && l.line.includes('update((m)'),
    );
    expect(updateLine?.active).toBe(true);
  });
});
