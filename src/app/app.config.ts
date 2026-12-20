import {
  ApplicationConfig,
  DOCUMENT,
  ErrorHandler,
  inject,
  provideAppInitializer,
  provideZonelessChangeDetection,
} from '@angular/core';
import { NavigationEnd, provideRouter, Router } from '@angular/router';
import { filter } from 'rxjs';

import { routes } from './app.routes';
import { recargarSiEsOtraVersion } from './libs/version-nueva';
import { rutaContable, urlDeConteo } from './libs/visitas';

/**
 * Una visita por ruta del router. La vista integrada mueve el capítulo con `replaceState`, por
 * fuera del router, así que recorrer los capítulos no suma vistas: la entrada a `/` cuenta una.
 */
function contarVisitas(): void {
  const doc = inject(DOCUMENT);
  let anterior: string | null = null;
  inject(Router)
    .events.pipe(filter((e): e is NavigationEnd => e instanceof NavigationEnd))
    .subscribe((e) => {
      const ruta = rutaContable(e.urlAfterRedirects);
      if (ruta === anterior) return;
      const pixel = urlDeConteo({
        host: doc.location.hostname,
        url: ruta,
        referente: anterior === null ? doc.referrer : '',
        automatizado: doc.defaultView?.navigator.webdriver ?? false,
      });
      anterior = ruta;
      if (pixel) new Image().src = pixel;
    });
}

/**
 * A chunk of a version that is no longer published reloads the page (`libs/version-nueva`). It can
 * fail in two places: a promise nobody waits for (`void this.viajar()`) reaches the window, and one
 * the app catches reaches the `ErrorHandler`.
 */
class ErrorConVersionNueva extends ErrorHandler {
  override handleError(error: unknown): void {
    if (!recargarSiEsOtraVersion(error, window)) super.handleError(error);
  }
}

function recargarConVersionNueva(): void {
  const ventana = inject(DOCUMENT).defaultView;
  ventana?.addEventListener('unhandledrejection', (e) => {
    if (recargarSiEsOtraVersion(e.reason, ventana)) e.preventDefault();
  });
}

export const appConfig: ApplicationConfig = {
  providers: [
    provideZonelessChangeDetection(),
    provideRouter(routes),
    provideAppInitializer(contarVisitas),
    provideAppInitializer(recargarConVersionNueva),
    { provide: ErrorHandler, useClass: ErrorConVersionNueva },
  ],
};
