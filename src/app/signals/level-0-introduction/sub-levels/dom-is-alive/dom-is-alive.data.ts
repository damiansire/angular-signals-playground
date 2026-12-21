/**
 * Domain of law 2: the DOM is alive. One line looks a node up by its selector and changes its text.
 * The selector decides which node changes: pointing at the title, 'activo' lands in the title and
 * the lamp stays off. Pure functions, no real DOM.
 */
export interface DomNodeState {
  readonly id: string;
  readonly selector: string;
  readonly text: string;
}

export const INITIAL_DOM: readonly DomNodeState[] = [
  { id: 'title', selector: 'h1', text: $localize`Contador` },
  { id: 'count', selector: '#count', text: '0' },
  { id: 'status', selector: '#status', text: $localize`inactivo` },
];

/** What the line writes: it only makes sense in the node of the lamp. */
export const VALOR = $localize`activo`;
/** The line starts pointing at the wrong node. */
export const SELECTOR_INICIAL = 'h1';
export const SELECTOR_SANO = '#status';

/** What `querySelector` returns: the node with that selector, or `null`. */
export function encontrar(dom: readonly DomNodeState[], selector: string): DomNodeState | null {
  return dom.find((n) => n.selector === selector) ?? null;
}

export interface Corrida {
  readonly dom: readonly DomNodeState[];
  /** The id of the node the line found, or `null`. */
  readonly destino: string | null;
}

/**
 * Loads the page and runs its line. Every run starts from the page as it was loaded: a script runs
 * once per load, so the text a previous run left in the wrong node is gone.
 */
export function correr(selector: string): Corrida {
  const nodo = encontrar(INITIAL_DOM, selector);
  return {
    dom: INITIAL_DOM.map((n) => (n === nodo ? { ...n, text: VALOR } : n)),
    destino: nodo?.id ?? null,
  };
}

/** The next node the selector can point at, when it is changed from the code. */
export function siguienteSelector(selector: string): string {
  const i = INITIAL_DOM.findIndex((n) => n.selector === selector);
  return INITIAL_DOM[(i + 1) % INITIAL_DOM.length].selector;
}

/** A box in the layout of the page, without transforms. */
export interface Caja {
  readonly x: number;
  readonly y: number;
  readonly ancho: number;
  readonly alto: number;
}

export interface Hilo {
  readonly d: string;
  /** The tree is next to the code; `false` when the columns are stacked. */
  readonly alLado: boolean;
}

/**
 * The thread from the code to the node it points at. Side by side, it runs below the tree and comes
 * up to the node, so it never crosses the other ones; stacked, it goes straight down to it. `borde`
 * is where the code ends: it turns down past it, not over the line below.
 */
export function trazoDelHilo(codigo: Caja, borde: number, arbol: Caja, nodo: Caja): Hilo {
  const r = (v: number) => Math.round(v * 10) / 10;
  const x0 = codigo.x + codigo.ancho;
  const y0 = codigo.y + codigo.alto / 2;
  const x = nodo.x + nodo.ancho / 2;
  if (arbol.x < x0) {
    const medio = r((y0 + nodo.y) / 2);
    const d = `M ${r(x0)} ${r(y0)} C ${r(x0)} ${medio} ${r(x)} ${medio} ${r(x)} ${r(nodo.y)}`;
    return { d, alLado: false };
  }
  const bajo = nodo.y + nodo.alto;
  const carril = r(bajo + nodo.alto * 0.5);
  const sale = Math.max(x0, borde);
  const curva = (arbol.x - sale) / 2;
  const giro = Math.min(nodo.ancho / 3, 16);
  const d =
    `M ${r(x0)} ${r(y0)} L ${r(sale)} ${r(y0)} C ${r(sale + curva)} ${r(y0)} ${r(arbol.x - curva)} ${carril}` +
    ` ${r(arbol.x)} ${carril} L ${r(x - giro)} ${carril} Q ${r(x)} ${carril} ${r(x)} ${r(bajo)}`;
  return { d, alLado: true };
}
