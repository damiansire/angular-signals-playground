import type { QuienDelViaje } from '../components-draw/tripulacion/tripulacion.component';

/** Who talks over a page: the crew, Angie (`mascota`, as in the cinematics) and Remache (H15). */
export type QuienDeLaHoja = QuienDelViaje | 'mascota' | 'remache';

export interface LineaDeLaHoja {
  readonly quien: QuienDeLaHoja;
  readonly txt: string;
}

/**
 * The moments of a page, in the order they are said. `toca`, `mira` and `desafio` are the guide of
 * J9 (ADR 0043): Angie says what to touch when the page settles and what to look at once it was
 * touched, and someone brings the challenge up. A page without them still has its card.
 */
export interface GuionDeLaPagina {
  readonly llegada: LineaDeLaHoja;
  readonly toca?: LineaDeLaHoja;
  readonly mira?: LineaDeLaHoja;
  readonly desafio?: LineaDeLaHoja;
  readonly resuelta: LineaDeLaHoja;
}

export type MomentoDeLaPagina = keyof GuionDeLaPagina;

/**
 * Lo que dice la tripulación en cada página del viaje: al llegar, qué encontraron (el problema de la
 * pantalla, dicho en su nave y en su apuro), y al resolver el desafío, qué entendieron. Así cada
 * ejercicio es un momento de la historia y no una pantalla suelta, y pasar de uno al otro se siente
 * como seguir viaje. Las claves son los ids de página: capítulo y sub-nivel (`paginasDeEtapa`).
 *
 * Chapters 1 and 2 are the society of the stranded (docs/historia/propuesta-la-sociedad.md),
 * approved word for word by Damian on 2026-12-21: what is broken in each challenge is Remache's
 * habit.
 */
export const GUION_DEL_VIAJE: Readonly<Record<string, GuionDeLaPagina>> = {
  // 1 · La moneda que avisa
  '1/1': {
    llegada: { quien: 'remache', txt: 'Mi pizarra. Ahí anoto todo lo mío.' },
    toca: { quien: 'mascota', txt: 'Elige qué guardar. Después, un valor.' },
    mira: { quien: 'mascota', txt: 'El nombre no cambia. Las monedas, sí.' },
    desafio: { quien: 'remache', txt: 'Me pagaron uno.\n¿Por qué nadie aplaudió?' },
    resuelta: { quien: 'cap', txt: 'En una caja que avisa,\ntodos se enteran.' },
  },
  '1/2': {
    llegada: { quien: 'naveA', txt: 'Pasemos la pizarra a cajas que avisen.' },
    toca: { quien: 'mascota', txt: 'Toca cada valor. Guárdalo en una caja.' },
    mira: { quien: 'mascota', txt: 'Número, texto o lista: todo entra.' },
    desafio: { quien: 'remache', txt: 'Mi tablero copia el número.\n¿Está mal?' },
    resuelta: { quien: 'naveB', txt: '¡El tablero se enteró solo!' },
  },
  '1/3': {
    llegada: { quien: 'cap', txt: '¿Todas las cajas se pueden escribir?' },
    toca: { quien: 'mascota', txt: 'Toca cada caja. Mira cómo nace.' },
    mira: { quien: 'mascota', txt: 'Solo la billetera se escribe.\nLas otras, se leen.' },
    desafio: { quien: 'naveB', txt: 'Voy a escribir el total de todos.' },
    resuelta: { quien: 'naveA', txt: 'El total no se escribe. Se calcula.' },
  },
  '1/4': {
    llegada: { quien: 'remache', txt: '¿Y cómo cuento lo que hay adentro?' },
    toca: { quien: 'mascota', txt: 'Llama a la caja:\nabre y cierra paréntesis.' },
    mira: { quien: 'mascota', txt: 'Sin paréntesis, tienes la caja.\nCon ellos, monedas.' },
    desafio: { quien: 'remache', txt: 'Quiero el doble,\npero me sale cualquier cosa.' },
    resuelta: { quien: 'naveB', txt: 'Con paréntesis.\nAsí sabe quién la lee.' },
  },
  '1/5': {
    llegada: { quien: 'cap', txt: 'Cada nave arranca con 10.' },
    toca: { quien: 'mascota', txt: 'Escribe cuánto.\nToca set en cada billetera.' },
    mira: { quien: 'mascota', txt: 'Mira: la billetera toma justo ese número.' },
    desafio: { quien: 'remache', txt: 'Le sumo uno y se rompe.' },
    resuelta: { quien: 'cap', txt: 'Con set cambia,\ny todos se enteran.' },
  },
  '1/6': {
    llegada: { quien: 'remache', txt: 'Arreglé tu motor.\nSon tres monedas.' },
    toca: { quien: 'mascota', txt: 'Toca cobrar varias veces.' },
    mira: { quien: 'mascota', txt: 'Cada cobro parte de lo que había.' },
    desafio: { quien: 'naveA', txt: '¡Me borraste los ahorros!' },
    resuelta: { quien: 'naveA', txt: 'update parte del valor de antes.' },
  },
  '1/7': {
    llegada: { quien: 'naveB', txt: 'Me di mil monedas. ¿Soy rica?' },
    toca: { quien: 'mascota', txt: 'Suma desde la tesorería.\nDespués, desde afuera.' },
    mira: { quien: 'mascota', txt: 'Afuera se lee.\nSolo la tesorería escribe.' },
    desafio: { quien: 'cap', txt: 'Que la lean todos.\nQue la escriba uno.' },
    resuelta: { quien: 'naveB', txt: 'asReadonly: se mira, no se toca.' },
  },
  // 2 · La red de mercado
  '2/1': {
    llegada: { quien: 'naveA', txt: 'Mi suma depende de otras cajas.' },
    toca: { quien: 'mascota', txt: 'Cambia una billetera. Mira el total.' },
    mira: { quien: 'mascota', txt: 'Nadie suma a mano.\nEl total se entera.' },
    desafio: { quien: 'remache', txt: 'Anoté el precio con flete.\nYa cambió.' },
    resuelta: { quien: 'cap', txt: 'Cambió una caja.\nLa suma se rehízo sola.' },
  },
  '2/2': {
    llegada: { quien: 'naveB', txt: 'Según el camino,\nlee unas cajas u otras.' },
    toca: { quien: 'mascota', txt: 'Elige la ruta. Sube el otro peaje.' },
    mira: { quien: 'mascota', txt: 'Ese peaje no cuenta:\nno pasas por ahí.' },
    desafio: { quien: 'remache', txt: 'Yo leo los dos peajes.\nPor si acaso.' },
    resuelta: { quien: 'naveA', txt: 'Escucha solo lo que leyó\nla última vez.' },
  },
  '2/3': {
    llegada: { quien: 'cap', txt: '¿Calcula aunque nadie la mire?' },
    toca: { quien: 'mascota', txt: 'Carga mercadería.\nDespués, mira el tablero.' },
    mira: { quien: 'mascota', txt: 'Cuenta cuando miras.\nY solo una vez.' },
    desafio: { quien: 'remache', txt: 'Cada vez que preguntan,\nrecuento toda la red.' },
    resuelta: { quien: 'naveB', txt: 'No. Calcula al leerla,\ny una sola vez.' },
  },
  // 3 · La baliza
  '3/1': {
    llegada: { quien: 'naveB', txt: 'Puse una baliza:\nsuena cuando cambia la caja.' },
    resuelta: { quien: 'naveA', txt: 'Sonó sola.\nSolo por lo que leyó.' },
  },
  '3/2': {
    llegada: { quien: 'cap', txt: 'Esta baliza suena cada tanto.' },
    resuelta: { quien: 'naveB', txt: 'Al irnos, se apaga con nosotros.' },
  },
  '3/3': {
    llegada: { quien: 'naveA', txt: 'Salir a hacer algo deja rastro.' },
    resuelta: { quien: 'cap', txt: 'onCleanup barre\nantes de repetir.' },
  },
  // 4 · Las coordenadas gemelas
  '4/1': {
    llegada: { quien: 'naveB', txt: 'Mismas coordenadas.\n¿Es la misma caja?' },
    resuelta: { quien: 'naveA', txt: 'Mismo valor, nadie se entera.\nOtro objeto, sí.' },
  },
  '4/2': {
    llegada: { quien: 'cap', txt: 'Que compare como yo quiero.' },
    resuelta: { quien: 'naveB', txt: 'Con equal,\nel criterio es nuestro.' },
  },
  // 5 · El mapa de rutas
  '5/1': {
    llegada: { quien: 'naveA', txt: 'El mapa propone la primera ruta.' },
    resuelta: { quien: 'cap', txt: 'Cambió la fuente:\nla ruta volvió a empezar.' },
  },
  '5/2': {
    llegada: { quien: 'naveB', txt: 'Si mi ruta sigue existiendo,\nla guardo.' },
    resuelta: { quien: 'naveA', txt: 'Si sigue valiendo,\nse queda la mía.' },
  },
  // 6 · La transmisión
  '6/1': {
    llegada: { quien: 'cap', txt: 'Pregunto afuera\ny espero la respuesta.' },
    resuelta: { quien: 'naveB', txt: 'Cargando, error o valor:\ntodo avisa.' },
  },
  '6/2': {
    llegada: { quien: 'naveA', txt: 'La respuesta llega por un stream.' },
    resuelta: { quien: 'cap', txt: 'Un stream también\nentra en la caja.' },
  },
  '6/3': {
    llegada: { quien: 'naveB', txt: 'Basta la dirección para preguntar.' },
    resuelta: { quien: 'naveA', txt: 'Cambió la dirección:\npreguntó de nuevo solo.' },
  },
  // 7 · El repetidor
  '7/1': {
    llegada: { quien: 'cap', txt: 'Armemos un repetidor\npara la exploradora.' },
    resuelta: { quien: 'naveB', txt: 'Entra por input,\nsale por output.' },
  },
  '7/2': {
    llegada: { quien: 'naveA', txt: 'Que el repetidor hable\npara los dos lados.' },
    resuelta: { quien: 'cap', txt: 'model: lo cambio yo,\no lo cambia ella.' },
  },
  '7/3': {
    llegada: { quien: 'naveB', txt: 'Sin frecuencia\nno tendría que encender.' },
    resuelta: { quien: 'naveA', txt: 'required lo exige.\ntransform lo traduce.' },
  },
  '7/4': {
    llegada: { quien: 'cap', txt: 'Cada campo del formulario\nes una caja.' },
    resuelta: { quien: 'naveB', txt: 'Escribo, y la validez\nse entera sola.' },
  },
  '7/5': {
    llegada: { quien: 'naveA', txt: 'El panel cambia\nsegún lo que elijo.' },
    resuelta: { quien: 'cap', txt: 'Cambia el modelo,\ny las reglas se acomodan.' },
  },
  '7/6': {
    llegada: { quien: 'naveB', txt: '¿Y si transmito\nantes de verificar el canal?' },
    resuelta: { quien: 'naveA', txt: 'Sin verificar, no sale.\nsubmit la retiene.' },
  },
  // 8 · Los pipes se traducen
  '8/1': {
    llegada: { quien: 'naveA', txt: 'Quiero ver la pieza de adentro.' },
    resuelta: { quien: 'cap', txt: 'viewChild la encuentra\ny avisa si cambia.' },
  },
  '8/2': {
    llegada: { quien: 'naveB', txt: 'Los pipes viejos\nhablan otro idioma.' },
    resuelta: { quien: 'naveA', txt: 'toSignal y toObservable\ntraducen de ida y vuelta.' },
  },
  '8/3': {
    llegada: { quien: 'cap', txt: 'Ahora son muchas piezas,\ny van y vienen.' },
    resuelta: { quien: 'naveB', txt: 'La lista se actualiza sola.' },
  },
  '8/4': {
    llegada: { quien: 'naveA', txt: 'Lo que nos mandan de afuera\ntambién cuenta.' },
    resuelta: { quien: 'cap', txt: 'contentChild mira\nlo que pusieron adentro.' },
  },
  // 9 · La antena
  '9/1': {
    llegada: { quien: 'naveB', txt: 'Necesito medir la antena\nya dibujada.' },
    resuelta: { quien: 'naveA', txt: 'Después de pintar, mide.\nNo antes.' },
  },
  '9/2': {
    llegada: { quien: 'cap', txt: 'Si la antena cambia,\napago la vieja.' },
    resuelta: { quien: 'naveB', txt: 'onCleanup corta lo anterior\nantes de seguir.' },
  },
  // 10 · La tormenta
  '10/1': {
    llegada: { quien: 'naveA', txt: 'Con la tormenta\nllegan mil avisos.' },
    resuelta: { quien: 'cap', txt: 'Espero a que pare,\ny leo uno solo.' },
  },
  '10/2': {
    llegada: { quien: 'naveB', txt: 'A mano: espero y cancelo.' },
    resuelta: { quien: 'naveA', txt: 'Un timer por cambio.\nEl viejo se borra.' },
  },
  '10/3': {
    llegada: { quien: 'cap', txt: 'Angular ya trae\nsu propio paraguas.' },
    resuelta: { quien: 'naveB', txt: 'debounced calma la caja,\nsin pipes.' },
  },
  // 11 · Quien lee, avisa
  '11/1': {
    llegada: { quien: 'naveA', txt: 'Sin Zone.js,\n¿quién revisa la pantalla?' },
    resuelta: { quien: 'cap', txt: 'Quien lee, avisa.\nNadie revisa de más.' },
  },
};

/** Las líneas de una página; `null` si la página no tiene guion (una pantalla nueva sin escribir). */
export function guionDe(id: string): GuionDeLaPagina | null {
  return GUION_DEL_VIAJE[id] ?? null;
}

/** Whether Angie guides the page herself (J9): it has her lines, and its card is gone. */
export function conGuiaDeAngie(id: string): boolean {
  return !!GUION_DEL_VIAJE[id]?.toca;
}

/**
 * El id de una línea del viaje en el índice de voces (`voces-grabadas.ts`). La página "1/2" no puede
 * ir así en el nombre de un archivo, y `scripts/voces.mjs` usa esta misma función.
 */
export function idDeLineaDelViaje(pagina: string, momento: string): string {
  return `viaje-${pagina.replace('/', '-')}-${momento}`;
}
