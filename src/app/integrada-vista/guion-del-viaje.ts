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
    llegada: {
      quien: 'remache',
      txt: $localize`:@@viaje-1-1-llegada:Mi pizarra. Ahí anoto todo lo mío.`,
    },
    toca: {
      quien: 'mascota',
      txt: $localize`:@@viaje-1-1-toca:Elige qué guardar. Después, un valor.`,
    },
    mira: {
      quien: 'mascota',
      txt: $localize`:@@viaje-1-1-mira:El nombre no cambia. Las monedas, sí.`,
    },
    desafio: {
      quien: 'remache',
      txt: $localize`:@@viaje-1-1-desafio:Me pagaron uno.\n¿Por qué nadie aplaudió?`,
    },
    resuelta: {
      quien: 'cap',
      txt: $localize`:@@viaje-1-1-resuelta:En una caja que avisa,\ntodos se enteran.`,
    },
  },
  '1/2': {
    llegada: {
      quien: 'naveA',
      txt: $localize`:@@viaje-1-2-llegada:Pasemos la pizarra a cajas que avisen.`,
    },
    toca: {
      quien: 'mascota',
      txt: $localize`:@@viaje-1-2-toca:Toca cada valor. Guárdalo en una caja.`,
    },
    mira: {
      quien: 'mascota',
      txt: $localize`:@@viaje-1-2-mira:Número, texto o lista: todo entra.`,
    },
    desafio: {
      quien: 'remache',
      txt: $localize`:@@viaje-1-2-desafio:Mi tablero copia el número.\n¿Está mal?`,
    },
    resuelta: { quien: 'naveB', txt: $localize`:@@viaje-1-2-resuelta:¡El tablero se enteró solo!` },
  },
  '1/3': {
    llegada: {
      quien: 'cap',
      txt: $localize`:@@viaje-1-3-llegada:¿Todas las cajas se pueden escribir?`,
    },
    toca: { quien: 'mascota', txt: $localize`:@@viaje-1-3-toca:Toca cada caja. Mira cómo nace.` },
    mira: {
      quien: 'mascota',
      txt: $localize`:@@viaje-1-3-mira:Solo la billetera se escribe.\nLas otras, se leen.`,
    },
    desafio: {
      quien: 'naveB',
      txt: $localize`:@@viaje-1-3-desafio:Voy a escribir el total de todos.`,
    },
    resuelta: {
      quien: 'naveA',
      txt: $localize`:@@viaje-1-3-resuelta:El total no se escribe. Se calcula.`,
    },
  },
  '1/4': {
    llegada: {
      quien: 'remache',
      txt: $localize`:@@viaje-1-4-llegada:¿Y cómo cuento lo que hay adentro?`,
    },
    toca: {
      quien: 'mascota',
      txt: $localize`:@@viaje-1-4-toca:Llama a la caja:\nabre y cierra paréntesis.`,
    },
    mira: {
      quien: 'mascota',
      txt: $localize`:@@viaje-1-4-mira:Sin paréntesis, tienes la caja.\nCon ellos, monedas.`,
    },
    desafio: {
      quien: 'remache',
      txt: $localize`:@@viaje-1-4-desafio:Quiero el doble,\npero me sale cualquier cosa.`,
    },
    resuelta: {
      quien: 'naveB',
      txt: $localize`:@@viaje-1-4-resuelta:Con paréntesis.\nAsí sabe quién la lee.`,
    },
  },
  '1/5': {
    llegada: { quien: 'cap', txt: $localize`:@@viaje-1-5-llegada:Cada nave arranca con 10.` },
    toca: {
      quien: 'mascota',
      txt: $localize`:@@viaje-1-5-toca:Escribe cuánto.\nToca set en cada billetera.`,
    },
    mira: {
      quien: 'mascota',
      txt: $localize`:@@viaje-1-5-mira:Mira: la billetera toma justo ese número.`,
    },
    desafio: { quien: 'remache', txt: $localize`:@@viaje-1-5-desafio:Le sumo uno y se rompe.` },
    resuelta: {
      quien: 'cap',
      txt: $localize`:@@viaje-1-5-resuelta:Con set cambia,\ny todos se enteran.`,
    },
  },
  '1/6': {
    llegada: {
      quien: 'remache',
      txt: $localize`:@@viaje-1-6-llegada:Arreglé tu motor.\nSon tres monedas.`,
    },
    toca: { quien: 'mascota', txt: $localize`:@@viaje-1-6-toca:Toca cobrar varias veces.` },
    mira: { quien: 'mascota', txt: $localize`:@@viaje-1-6-mira:Cada cobro parte de lo que había.` },
    desafio: { quien: 'naveA', txt: $localize`:@@viaje-1-6-desafio:¡Me borraste los ahorros!` },
    resuelta: {
      quien: 'naveA',
      txt: $localize`:@@viaje-1-6-resuelta:update parte del valor de antes.`,
    },
  },
  '1/7': {
    llegada: { quien: 'naveB', txt: $localize`:@@viaje-1-7-llegada:Me di mil monedas. ¿Soy rica?` },
    toca: {
      quien: 'mascota',
      txt: $localize`:@@viaje-1-7-toca:Suma desde la tesorería.\nDespués, desde afuera.`,
    },
    mira: {
      quien: 'mascota',
      txt: $localize`:@@viaje-1-7-mira:Afuera se lee.\nSolo la tesorería escribe.`,
    },
    desafio: {
      quien: 'cap',
      txt: $localize`:@@viaje-1-7-desafio:Que la lean todos.\nQue la escriba uno.`,
    },
    resuelta: {
      quien: 'naveB',
      txt: $localize`:@@viaje-1-7-resuelta:asReadonly: se mira, no se toca.`,
    },
  },
  // 2 · La red de mercado
  '2/1': {
    llegada: {
      quien: 'naveA',
      txt: $localize`:@@viaje-2-1-llegada:Mi suma depende de otras cajas.`,
    },
    toca: {
      quien: 'mascota',
      txt: $localize`:@@viaje-2-1-toca:Cambia una billetera. Mira el total.`,
    },
    mira: {
      quien: 'mascota',
      txt: $localize`:@@viaje-2-1-mira:Nadie suma a mano.\nEl total se entera.`,
    },
    desafio: {
      quien: 'remache',
      txt: $localize`:@@viaje-2-1-desafio:Anoté el precio con flete.\nYa cambió.`,
    },
    resuelta: {
      quien: 'cap',
      txt: $localize`:@@viaje-2-1-resuelta:Cambió una caja.\nLa suma se rehízo sola.`,
    },
  },
  '2/2': {
    llegada: {
      quien: 'naveB',
      txt: $localize`:@@viaje-2-2-llegada:Según el camino,\nlee unas cajas u otras.`,
    },
    toca: {
      quien: 'mascota',
      txt: $localize`:@@viaje-2-2-toca:Elige la ruta. Sube el otro peaje.`,
    },
    mira: {
      quien: 'mascota',
      txt: $localize`:@@viaje-2-2-mira:Ese peaje no cuenta:\nno pasas por ahí.`,
    },
    desafio: {
      quien: 'remache',
      txt: $localize`:@@viaje-2-2-desafio:Yo leo los dos peajes.\nPor si acaso.`,
    },
    resuelta: {
      quien: 'naveA',
      txt: $localize`:@@viaje-2-2-resuelta:Escucha solo lo que leyó\nla última vez.`,
    },
  },
  '2/3': {
    llegada: { quien: 'cap', txt: $localize`:@@viaje-2-3-llegada:¿Calcula aunque nadie la mire?` },
    toca: {
      quien: 'mascota',
      txt: $localize`:@@viaje-2-3-toca:Carga mercadería.\nDespués, mira el tablero.`,
    },
    mira: {
      quien: 'mascota',
      txt: $localize`:@@viaje-2-3-mira:Cuenta cuando miras.\nY solo una vez.`,
    },
    desafio: {
      quien: 'remache',
      txt: $localize`:@@viaje-2-3-desafio:Cada vez que preguntan,\nrecuento toda la red.`,
    },
    resuelta: {
      quien: 'naveB',
      txt: $localize`:@@viaje-2-3-resuelta:No. Calcula al leerla,\ny una sola vez.`,
    },
  },
  // 3 · La baliza
  '3/1': {
    llegada: {
      quien: 'naveB',
      txt: $localize`:@@viaje-3-1-llegada:Puse una baliza:\nsuena cuando cambia la caja.`,
    },
    resuelta: {
      quien: 'naveA',
      txt: $localize`:@@viaje-3-1-resuelta:Sonó sola.\nSolo por lo que leyó.`,
    },
  },
  '3/2': {
    llegada: { quien: 'cap', txt: $localize`:@@viaje-3-2-llegada:Esta baliza suena cada tanto.` },
    resuelta: {
      quien: 'naveB',
      txt: $localize`:@@viaje-3-2-resuelta:Al irnos, se apaga con nosotros.`,
    },
  },
  '3/3': {
    llegada: {
      quien: 'naveA',
      txt: $localize`:@@viaje-3-3-llegada:Salir a hacer algo deja rastro.`,
    },
    resuelta: {
      quien: 'cap',
      txt: $localize`:@@viaje-3-3-resuelta:onCleanup barre\nantes de repetir.`,
    },
  },
  // 4 · Las coordenadas gemelas
  '4/1': {
    llegada: {
      quien: 'naveB',
      txt: $localize`:@@viaje-4-1-llegada:Mismas coordenadas.\n¿Es la misma caja?`,
    },
    resuelta: {
      quien: 'naveA',
      txt: $localize`:@@viaje-4-1-resuelta:Mismo valor, nadie se entera.\nOtro objeto, sí.`,
    },
  },
  '4/2': {
    llegada: { quien: 'cap', txt: $localize`:@@viaje-4-2-llegada:Que compare como yo quiero.` },
    resuelta: {
      quien: 'naveB',
      txt: $localize`:@@viaje-4-2-resuelta:Con equal,\nel criterio es nuestro.`,
    },
  },
  // 5 · El mapa de rutas
  '5/1': {
    llegada: {
      quien: 'naveA',
      txt: $localize`:@@viaje-5-1-llegada:El mapa propone la primera ruta.`,
    },
    resuelta: {
      quien: 'cap',
      txt: $localize`:@@viaje-5-1-resuelta:Cambió la fuente:\nla ruta volvió a empezar.`,
    },
  },
  '5/2': {
    llegada: {
      quien: 'naveB',
      txt: $localize`:@@viaje-5-2-llegada:Si mi ruta sigue existiendo,\nla guardo.`,
    },
    resuelta: {
      quien: 'naveA',
      txt: $localize`:@@viaje-5-2-resuelta:Si sigue valiendo,\nse queda la mía.`,
    },
  },
  // 6 · La transmisión
  '6/1': {
    llegada: {
      quien: 'cap',
      txt: $localize`:@@viaje-6-1-llegada:Pregunto afuera\ny espero la respuesta.`,
    },
    resuelta: {
      quien: 'naveB',
      txt: $localize`:@@viaje-6-1-resuelta:Cargando, error o valor:\ntodo avisa.`,
    },
  },
  '6/2': {
    llegada: {
      quien: 'naveA',
      txt: $localize`:@@viaje-6-2-llegada:La respuesta llega por un stream.`,
    },
    resuelta: {
      quien: 'cap',
      txt: $localize`:@@viaje-6-2-resuelta:Un stream también\nentra en la caja.`,
    },
  },
  '6/3': {
    llegada: {
      quien: 'naveB',
      txt: $localize`:@@viaje-6-3-llegada:Basta la dirección para preguntar.`,
    },
    resuelta: {
      quien: 'naveA',
      txt: $localize`:@@viaje-6-3-resuelta:Cambió la dirección:\npreguntó de nuevo solo.`,
    },
  },
  // 7 · El repetidor
  '7/1': {
    llegada: {
      quien: 'cap',
      txt: $localize`:@@viaje-7-1-llegada:Armemos un repetidor\npara la exploradora.`,
    },
    resuelta: {
      quien: 'naveB',
      txt: $localize`:@@viaje-7-1-resuelta:Entra por input,\nsale por output.`,
    },
  },
  '7/2': {
    llegada: {
      quien: 'naveA',
      txt: $localize`:@@viaje-7-2-llegada:Que el repetidor hable\npara los dos lados.`,
    },
    resuelta: {
      quien: 'cap',
      txt: $localize`:@@viaje-7-2-resuelta:model: lo cambio yo,\no lo cambia ella.`,
    },
  },
  '7/3': {
    llegada: {
      quien: 'naveB',
      txt: $localize`:@@viaje-7-3-llegada:Sin frecuencia\nno tendría que encender.`,
    },
    resuelta: {
      quien: 'naveA',
      txt: $localize`:@@viaje-7-3-resuelta:required lo exige.\ntransform lo traduce.`,
    },
  },
  '7/4': {
    llegada: {
      quien: 'cap',
      txt: $localize`:@@viaje-7-4-llegada:Cada campo del formulario\nes una caja.`,
    },
    resuelta: {
      quien: 'naveB',
      txt: $localize`:@@viaje-7-4-resuelta:Escribo, y la validez\nse entera sola.`,
    },
  },
  '7/5': {
    llegada: {
      quien: 'naveA',
      txt: $localize`:@@viaje-7-5-llegada:El panel cambia\nsegún lo que elijo.`,
    },
    resuelta: {
      quien: 'cap',
      txt: $localize`:@@viaje-7-5-resuelta:Cambia el modelo,\ny las reglas se acomodan.`,
    },
  },
  '7/6': {
    llegada: {
      quien: 'naveB',
      txt: $localize`:@@viaje-7-6-llegada:¿Y si transmito\nantes de verificar el canal?`,
    },
    resuelta: {
      quien: 'naveA',
      txt: $localize`:@@viaje-7-6-resuelta:Sin verificar, no sale.\nsubmit la retiene.`,
    },
  },
  // 8 · Los pipes se traducen
  '8/1': {
    llegada: {
      quien: 'naveA',
      txt: $localize`:@@viaje-8-1-llegada:Quiero ver la pieza de adentro.`,
    },
    resuelta: {
      quien: 'cap',
      txt: $localize`:@@viaje-8-1-resuelta:viewChild la encuentra\ny avisa si cambia.`,
    },
  },
  '8/2': {
    llegada: {
      quien: 'naveB',
      txt: $localize`:@@viaje-8-2-llegada:Los pipes viejos\nhablan otro idioma.`,
    },
    resuelta: {
      quien: 'naveA',
      txt: $localize`:@@viaje-8-2-resuelta:toSignal y toObservable\ntraducen de ida y vuelta.`,
    },
  },
  '8/3': {
    llegada: {
      quien: 'cap',
      txt: $localize`:@@viaje-8-3-llegada:Ahora son muchas piezas,\ny van y vienen.`,
    },
    resuelta: { quien: 'naveB', txt: $localize`:@@viaje-8-3-resuelta:La lista se actualiza sola.` },
  },
  '8/4': {
    llegada: {
      quien: 'naveA',
      txt: $localize`:@@viaje-8-4-llegada:Lo que nos mandan de afuera\ntambién cuenta.`,
    },
    resuelta: {
      quien: 'cap',
      txt: $localize`:@@viaje-8-4-resuelta:contentChild mira\nlo que pusieron adentro.`,
    },
  },
  // 9 · La antena
  '9/1': {
    llegada: {
      quien: 'naveB',
      txt: $localize`:@@viaje-9-1-llegada:Necesito medir la antena\nya dibujada.`,
    },
    resuelta: {
      quien: 'naveA',
      txt: $localize`:@@viaje-9-1-resuelta:Después de pintar, mide.\nNo antes.`,
    },
  },
  '9/2': {
    llegada: {
      quien: 'cap',
      txt: $localize`:@@viaje-9-2-llegada:Si la antena cambia,\napago la vieja.`,
    },
    resuelta: {
      quien: 'naveB',
      txt: $localize`:@@viaje-9-2-resuelta:onCleanup corta lo anterior\nantes de seguir.`,
    },
  },
  // 10 · La tormenta
  '10/1': {
    llegada: {
      quien: 'naveA',
      txt: $localize`:@@viaje-10-1-llegada:Con la tormenta\nllegan mil avisos.`,
    },
    resuelta: {
      quien: 'cap',
      txt: $localize`:@@viaje-10-1-resuelta:Espero a que pare,\ny leo uno solo.`,
    },
  },
  '10/2': {
    llegada: { quien: 'naveB', txt: $localize`:@@viaje-10-2-llegada:A mano: espero y cancelo.` },
    resuelta: {
      quien: 'naveA',
      txt: $localize`:@@viaje-10-2-resuelta:Un timer por cambio.\nEl viejo se borra.`,
    },
  },
  '10/3': {
    llegada: {
      quien: 'cap',
      txt: $localize`:@@viaje-10-3-llegada:Angular ya trae\nsu propio paraguas.`,
    },
    resuelta: {
      quien: 'naveB',
      txt: $localize`:@@viaje-10-3-resuelta:debounced calma la caja,\nsin pipes.`,
    },
  },
  // 11 · Quien lee, avisa
  '11/1': {
    llegada: {
      quien: 'naveA',
      txt: $localize`:@@viaje-11-1-llegada:Sin Zone.js,\n¿quién revisa la pantalla?`,
    },
    resuelta: {
      quien: 'cap',
      txt: $localize`:@@viaje-11-1-resuelta:Quien lee, avisa.\nNadie revisa de más.`,
    },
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
