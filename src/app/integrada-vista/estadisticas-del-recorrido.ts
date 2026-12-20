import {
  comprasNuevas,
  dondeRetoma,
  type FormaDelRecorrido,
  hitosNuevos,
  masAdelante,
  minutosCruzados,
  nombreDePagina,
  nombreDelEvento,
  resueltosNuevos,
  respuestaNueva,
  tramoDeMinutos,
  tramoDeSegundos,
  urlDeEvento,
} from '../libs/estadisticas';
import type { LugarDelViaje, Partida } from '../libs/partida';
import { seCuenta } from '../libs/visitas';
import { CAPITULO_FINAL, CAPITULO_REVELACION } from './cinematicas/cinematica-guion';
import { PUNTOS_DEL_PROLOGO } from './puntos-del-prologo';
import { CAPITULO_DE_CONCEPTO } from './viaje';

const FORMA: FormaDelRecorrido = {
  puntosDelPrologo: PUNTOS_DEL_PROLOGO,
  capituloDeConcepto: CAPITULO_DE_CONCEPTO,
  cinematicaRevelacion: CAPITULO_REVELACION,
  cinematicaFinal: CAPITULO_FINAL,
};

/** How often the visible time is checked: the marks are minutes apart, so this is plenty. */
const REVISION_MS = 10_000;

export interface MedicionDelRecorrido {
  /** With the saved game just read: a visit that picks one up is counted as coming back. */
  alCargar(partida: Partida): void;
  /** After the notice's touch: if this visit gave the answer, it is counted. */
  alPasarElAviso(): void;
  /** On every save of the game: what it reached for the first time is counted. */
  alGuardar(antes: Partida, despues: Partida): void;
  /** Angie's hint opened on a page of the journey that still has her card. */
  alAbrirPista(lugar: LugarDelViaje): void;
  /** "Muéstrame" pressed on a page where Angie guides with the hand (J9, ADR 0043). */
  alMostrar(lugar: LugarDelViaje): void;
  /** Stops counting the visible minutes. */
  detener(): void;
}

/**
 * Counts the journey with GoatCounter's pixel (ADR 0034, 0035). The answer is read back from storage,
 * where the notice keeps it, so the notice needs to know nothing about this. Nothing is sent outside
 * the published site, and there the visible-minutes clock does not even start.
 */
export function medirElRecorrido(
  doc: Document,
  almacen: Pick<Storage, 'getItem'> | null,
): MedicionDelRecorrido {
  const ventana = doc.defaultView;
  const donde = {
    host: doc.location.hostname,
    automatizado: ventana?.navigator.webdriver ?? false,
  };
  const ahora = (): number => ventana?.performance.now() ?? 0;
  // The notice's helpers come with its deferred chunk: a static import would pull them into the
  // initial bundle just to read one stored answer.
  const aviso = import('./aviso-auriculares/aviso-auriculares');
  const alAbrir = aviso.then((m) => m.experienciaGuardada(almacen));
  let cola = Promise.resolve();
  let respuestaContada = false;
  /** The furthest page of the journey this player had reached: only going past it counts. */
  let masLejos: LugarDelViaje | null = null;
  /** When each page was last entered in this visit, for how long its challenge took. */
  const entradas = new Map<string, number>();

  const enviar = (hito: string, experiencia: string | null, titulo: string): void => {
    const url = urlDeEvento(donde, nombreDelEvento(hito, experiencia), titulo);
    if (url) new Image().src = url;
  };
  const contarRespuesta = (m: Awaited<typeof aviso>, abierta: string | null): void => {
    const respuesta = m.experienciaGuardada(almacen);
    if (respuestaContada || !respuestaNueva(abierta, respuesta)) return;
    respuestaContada = true;
    enviar('aviso', respuesta, tramoDeMinutos(ahora()));
  };
  /**
   * One after the other: the answer of this visit has to be counted before what follows it. The title
   * is taken now, not when the queue gets to it. Without the chunk (offline) nothing is counted, and
   * nothing breaks.
   */
  const contar = (hitos: readonly string[], titulo = tramoDeMinutos(ahora())): void => {
    cola = cola
      .then(async () => {
        const m = await aviso;
        contarRespuesta(m, await alAbrir);
        const experiencia = m.experienciaGuardada(almacen);
        for (const hito of hitos) enviar(hito, experiencia, titulo);
      })
      .catch(() => undefined);
  };

  // Visible minutes, so a tab left in the background does not pass for someone playing.
  let visibleMs = 0;
  let visibleDesde: number | null = null;
  const revisarMinutos = (): void => {
    const t = ahora();
    const antes = visibleMs;
    if (visibleDesde !== null) visibleMs += t - visibleDesde;
    visibleDesde = doc.visibilityState === 'visible' ? t : null;
    const cruzados = minutosCruzados(antes, visibleMs);
    if (cruzados.length) contar(cruzados);
  };
  const reloj =
    seCuenta(donde) && ventana ? ventana.setInterval(revisarMinutos, REVISION_MS) : null;
  if (reloj !== null) {
    revisarMinutos();
    doc.addEventListener('visibilitychange', revisarMinutos);
  }

  return {
    alCargar(partida) {
      masLejos = partida.viaje;
      const retoma = dondeRetoma(partida, FORMA);
      if (retoma) contar([`vuelve-${retoma}`]);
    },
    alPasarElAviso: () => contar([]),
    alGuardar(antes, despues) {
      const hitos = hitosNuevos(antes, despues, FORMA);
      const lugar = despues.viaje;
      const pagina = lugar && nombreDePagina(lugar, FORMA);
      const otraPagina =
        lugar?.concepto !== antes.viaje?.concepto || lugar?.pagina !== antes.viaje?.pagina;
      if (lugar && pagina && otraPagina) {
        entradas.set(pagina, ahora());
        if (masAdelante(lugar, masLejos)) hitos.push(`pagina-${pagina}`);
      }
      if (lugar && masAdelante(lugar, masLejos)) masLejos = lugar;
      hitos.push(...comprasNuevas(antes, despues));
      if (hitos.length) contar(hitos);
      for (const resuelto of resueltosNuevos(antes, despues, FORMA)) {
        const entro = entradas.get(resuelto);
        contar(
          [`resuelto-${resuelto}`],
          entro === undefined ? 'sin entrada' : tramoDeSegundos(ahora() - entro),
        );
      }
    },
    alAbrirPista(lugar) {
      const pagina = nombreDePagina(lugar, FORMA);
      if (pagina) contar([`pista-${pagina}`]);
    },
    alMostrar(lugar) {
      const pagina = nombreDePagina(lugar, FORMA);
      if (pagina) contar([`mostrame-${pagina}`]);
    },
    detener() {
      if (reloj === null) return;
      ventana?.clearInterval(reloj);
      doc.removeEventListener('visibilitychange', revisarMinutos);
    },
  };
}
