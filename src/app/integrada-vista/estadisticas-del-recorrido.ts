import {
  type FormaDelRecorrido,
  hitosNuevos,
  nombreDelEvento,
  respuestaNueva,
  tramoDeMinutos,
  urlDeEvento,
} from '../libs/estadisticas';
import type { Partida } from '../libs/partida';
import { CAPITULO_FINAL, CAPITULO_REVELACION } from './cinematicas/cinematica-guion';
import { PUNTOS_DEL_PROLOGO } from './puntos-del-prologo';
import { CAPITULO_DE_CONCEPTO } from './viaje';

const FORMA: FormaDelRecorrido = {
  puntosDelPrologo: PUNTOS_DEL_PROLOGO,
  capituloDeConcepto: CAPITULO_DE_CONCEPTO,
  cinematicaRevelacion: CAPITULO_REVELACION,
  cinematicaFinal: CAPITULO_FINAL,
};

export interface MedicionDelRecorrido {
  /** After the notice's touch: if this visit gave the answer, it is counted. */
  alPasarElAviso(): void;
  /** On every save of the game: what it reached for the first time is counted. */
  alGuardar(antes: Partida, despues: Partida): void;
}

/**
 * Counts the journey with GoatCounter's pixel (ADR 0034). The answer is read back from storage, where
 * the notice keeps it, so the notice needs to know nothing about this. Nothing is sent outside the
 * published site.
 */
export function medirElRecorrido(
  doc: Document,
  almacen: Pick<Storage, 'getItem'> | null,
): MedicionDelRecorrido {
  // The notice's helpers come with its deferred chunk: a static import would pull them into the
  // initial bundle just to read one stored answer.
  const aviso = import('./aviso-auriculares/aviso-auriculares');
  const alAbrir = aviso.then((m) => m.experienciaGuardada(almacen));
  let cola = Promise.resolve();
  let respuestaContada = false;

  const enviar = (hito: string, experiencia: string | null): void => {
    const url = urlDeEvento(
      {
        host: doc.location.hostname,
        automatizado: doc.defaultView?.navigator.webdriver ?? false,
      },
      nombreDelEvento(hito, experiencia),
      tramoDeMinutos(doc.defaultView?.performance.now() ?? 0),
    );
    if (url) new Image().src = url;
  };
  // One after the other: the answer of this visit has to be counted before its first milestone.
  // Without the chunk (offline) nothing is counted, and nothing breaks.
  const enCola = (paso: (m: Awaited<typeof aviso>, alAbrir: string | null) => void): void => {
    cola = cola.then(async () => paso(await aviso, await alAbrir)).catch(() => undefined);
  };
  const contarRespuesta = (m: Awaited<typeof aviso>, abierta: string | null): void => {
    const ahora = m.experienciaGuardada(almacen);
    if (respuestaContada || !respuestaNueva(abierta, ahora)) return;
    respuestaContada = true;
    enviar('aviso', ahora);
  };

  return {
    alPasarElAviso: () => enCola(contarRespuesta),
    alGuardar(antes, despues) {
      enCola((m, abierta) => {
        contarRespuesta(m, abierta);
        const experiencia = m.experienciaGuardada(almacen);
        for (const hito of hitosNuevos(antes, despues, FORMA)) enviar(hito, experiencia);
      });
    },
  };
}
