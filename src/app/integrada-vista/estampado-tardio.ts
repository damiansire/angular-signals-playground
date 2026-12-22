/**
 * The attribute (`_ngcontent-…`) that Angular's emulated encapsulation puts on what a component's
 * template creates, and that its CSS asks for: whatever is created by hand has to carry it, or those
 * styles do not reach it. It is an internal detail of Angular with no public API: if a version renames
 * it, the styles of everything made by hand break with no error. That is why only this function looks
 * for it, and its test does so in a real component. `null` if `elemento` is not from a template.
 */
export function atributoDeEncapsulacion(elemento: Element): string | null {
  return elemento.getAttributeNames().find((a) => a.startsWith('_ngcontent')) ?? null;
}

/**
 * La armonización de los sub-niveles embebidos (`.card--dissolve .subhost …` en el CSS de la vista)
 * solo alcanza a los elementos que llevan el atributo de encapsulación de la vista, y ese atributo lo
 * estampa el motor al montar. Lo que el sub-nivel crea DESPUÉS (un `@if` que se abre con un click, una
 * fila nueva de una lista) llegaba sin él y quedaba con el gris crudo de Tailwind: el tercer "Valor:"
 * de 3/1, "Pionera…" en 6/1 a 6/3, a 3:1 de contraste. Este vigía estampa lo que llega tarde.
 */
export function vigilarEstampado(host: Element, enc: string): () => void {
  const estampar = (e: Element): void => {
    e.setAttribute(enc, '');
    e.querySelectorAll('*').forEach((hijo) => hijo.setAttribute(enc, ''));
  };
  const vigia = new MutationObserver((registros) => {
    for (const r of registros) for (const n of r.addedNodes) if (n instanceof Element) estampar(n);
  });
  vigia.observe(host, { childList: true, subtree: true });
  return () => vigia.disconnect();
}
