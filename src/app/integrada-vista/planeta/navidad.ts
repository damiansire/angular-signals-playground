import { DOCUMENT, InjectionToken, inject } from '@angular/core';

/**
 * Whether the planet is dressed for Christmas: from December 1 to January 6, on the visitor's own
 * calendar. `pedida` is the `?navidad` of the address: it brings it at any time of the year, and
 * `?navidad=no` takes it away.
 */
export function esNavidad(hoy: Date, pedida: string | null = null): boolean {
  if (pedida !== null) return pedida !== 'no';
  const mes = hoy.getMonth();
  return mes === 11 || (mes === 0 && hoy.getDate() <= 6);
}

/**
 * One answer for the whole visit, read when the page loads: the choice screen and the planet share
 * the picture, so neither the address without its parameter nor midnight can change it in between.
 */
export const NAVIDAD = new InjectionToken<boolean>('NAVIDAD', {
  providedIn: 'root',
  factory: () =>
    esNavidad(new Date(), new URLSearchParams(inject(DOCUMENT).location.search).get('navidad')),
});
