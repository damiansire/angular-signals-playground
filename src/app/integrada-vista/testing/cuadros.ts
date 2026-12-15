/**
 * Time in the integrated-view specs, without tying it to the machine's real clock. A fixed wait
 * (`setTimeout(250)`) is enough on an idle machine and falls short under CPU load, and a global
 * `requestAnimationFrame` spy counted during that wait credits one with frames requested by any
 * other code on the test page. There are two ways out, depending on who supplies the frames.
 */

const unCuadro = (): Promise<void> => new Promise((r) => requestAnimationFrame(() => r()));

/**
 * Los da el navegador: se espera a que pase lo que el test va a mirar (una escena que cargó, un
 * aviso que llegó), sin dormir de más ni de menos. El tope solo corta si nunca pasa, y entonces
 * falla el `expect` que sigue. No se combina con `cuadrosFalsos`, que no da cuadros solo.
 */
export async function hasta(condicion: () => boolean, tope = 3000): Promise<void> {
  const inicio = performance.now();
  while (!condicion() && performance.now() - inicio < tope) await unCuadro();
}

/**
 * Los da el test: `requestAnimationFrame` pasa a ser una cola que se avanza a mano. Es síncrono,
 * así que entre un `avanzar` y el `expect` que lo sigue no corre nada ajeno ni pasa tiempo real.
 * These are `vi.spyOn` spies: `restoreMocks` (vitest-base.config.mts) puts them back after each
 * spec.
 */
export function cuadrosFalsos() {
  const pedidos = new Map<number, FrameRequestCallback>();
  let ultimoId = 0;
  let ahora = 0;
  vi.spyOn(window, 'requestAnimationFrame').mockImplementation((cb: FrameRequestCallback) => {
    pedidos.set(++ultimoId, cb);
    return ultimoId;
  });
  vi.spyOn(window, 'cancelAnimationFrame').mockImplementation((id: number) => {
    pedidos.delete(id);
  });
  return {
    /** Cuadros pedidos que todavía no corrieron. Cero es un loop dormido. */
    pendientes: () => pedidos.size,
    /** Lo que se pide durante un cuadro corre en el siguiente, como en el navegador. */
    avanzar(n: number): void {
      for (let i = 0; i < n; i++) {
        ahora += 16;
        const tanda = [...pedidos.values()];
        pedidos.clear();
        tanda.forEach((cb) => cb(ahora));
      }
    },
  };
}
