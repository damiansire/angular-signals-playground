import {
  INITIAL_DOM,
  SELECTOR_INICIAL,
  SELECTOR_SANO,
  correr,
  encontrar,
  siguienteSelector,
  trazoDelHilo,
} from './dom-is-alive.data';

describe('dom-is-alive (dominio "el DOM está vivo")', () => {
  const textos = (selector: string) => correr(selector).dom.map((n) => n.text);

  it('querySelector encuentra el nodo por su selector, o devuelve null', () => {
    expect(encontrar(INITIAL_DOM, 'h1')?.id).toBe('title');
    expect(encontrar(INITIAL_DOM, '#titulo')).toBeNull();
    expect(correr('#titulo')).toEqual({ dom: INITIAL_DOM, destino: null });
  });

  it('arranca apuntando al título: cambia el título y la lámpara sigue apagada', () => {
    expect(correr(SELECTOR_INICIAL).destino).toBe('title');
    expect(textos(SELECTOR_INICIAL)).toEqual(['activo', '0', 'inactivo']);
  });

  it('apuntando al estado cambia solo ese nodo, sin restos de la corrida anterior', () => {
    correr(SELECTOR_INICIAL);
    expect(textos(SELECTOR_SANO)).toEqual(['Contador', '0', 'activo']);
  });

  it('hace lo mismo que querySelector en un DOM de verdad', () => {
    for (const { selector } of INITIAL_DOM) {
      const main = document.createElement('main');
      main.innerHTML = '<h1>Contador</h1><p id="count">0</p><p id="status">inactivo</p>';
      main.querySelector(selector)!.textContent = 'activo';
      expect(textos(selector), selector).toEqual([...main.children].map((n) => n.textContent));
    }
  });

  it('desde el código, el selector pasa por todos los nodos y vuelve', () => {
    expect(siguienteSelector('h1')).toBe('#count');
    expect(siguienteSelector('#count')).toBe('#status');
    expect(siguienteSelector('#status')).toBe('h1');
  });

  describe('el hilo', () => {
    const codigo = { x: 0, y: 40, ancho: 200, alto: 20 };
    const nodo = { x: 420, y: 100, ancho: 60, alto: 40 };

    it('al lado del árbol, pasa el borde del código, corre por debajo y sube a su nodo', () => {
      const { d, alLado } = trazoDelHilo(
        codigo,
        230,
        { x: 260, y: 0, ancho: 300, alto: 140 },
        nodo,
      );
      expect(alLado).toBe(true);
      expect(d).toMatch(/^M 200 50 L 230 50 C /);
      expect(d).toMatch(/L 434 160 Q 450 160 450 140$/);
    });

    it('con las columnas apiladas, baja derecho al nodo', () => {
      const { d, alLado } = trazoDelHilo(codigo, 230, { x: 0, y: 80, ancho: 300, alto: 140 }, nodo);
      expect(alLado).toBe(false);
      expect(d).toMatch(/450 100$/);
    });
  });
});
