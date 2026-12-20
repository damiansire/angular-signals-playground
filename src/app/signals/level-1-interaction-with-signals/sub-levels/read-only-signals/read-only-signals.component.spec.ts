import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZonelessChangeDetection } from '@angular/core';

import { ReadOnlySignalsComponent } from './read-only-signals.component';

describe('ReadOnlySignalsComponent', () => {
  let component: ReadOnlySignalsComponent;
  let fixture: ComponentFixture<ReadOnlySignalsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ReadOnlySignalsComponent],
      providers: [provideZonelessChangeDetection()],
    }).compileComponents();

    fixture = TestBed.createComponent(ReadOnlySignalsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('the treasury writes, and the read-only view follows it', () => {
    expect(component.monedas()).toBe(10);
    component.sumarDesdeLaTesoreria();
    component.sumarDesdeLaTesoreria();
    expect(component.monedas()).toBe(12);
  });

  it('el signal expuesto no tiene metodo set (solo lectura)', () => {
    expect((component.monedas as unknown as { set?: unknown }).set).toBeUndefined();
  });
});
