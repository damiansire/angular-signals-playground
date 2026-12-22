import {
  apoyoDeLaMano,
  cajaDeLoQueDice,
  dondeApoya,
  mismoApoyo,
  siguienteSinTocar,
  sigueMostrando,
} from './guia.logica';

describe('siguienteSinTocar', () => {
  it('señala el primero del documento que falta, aunque se hayan tocado otros salteados', () => {
    expect(siguienteSinTocar(['main', 'section', 'h2'], ['h2'])).toBe('main');
    expect(siguienteSinTocar(['main', 'section', 'h2'], ['main', 'h2'])).toBe('section');
  });

  it('no señala nada cuando ya se tocaron todos', () => {
    expect(siguienteSinTocar(['main', 'section'], ['section', 'main'])).toBeNull();
    expect(siguienteSinTocar([], [])).toBeNull();
  });
});

describe('apoyoDeLaMano', () => {
  const DESDE_ABAJO_A_LA_DERECHA = -28;
  const marco = { left: 0, top: 0, width: 390, height: 600 };
  const chip = { left: 150, top: 300, width: 100, height: 36 };

  it('apoya el dedo adentro del objetivo, relativo al marco de la página', () => {
    const pagina = { left: 100, top: 50, width: 800, height: 600 };
    const objetivo = { left: 300, top: 250, width: 50, height: 20 };
    const apoyo = apoyoDeLaMano(objetivo, pagina, []);
    expect(apoyo).toEqual({ x: 243, y: 212, giro: DESDE_ABAJO_A_LA_DERECHA });
    expect(apoyo.x).toBeGreaterThan(objetivo.left - pagina.left);
    expect(apoyo.x).toBeLessThan(objetivo.left - pagina.left + objetivo.width);
    expect(apoyo.y).toBeLessThan(objetivo.top - pagina.top + objetivo.height);
  });

  it('en un objetivo ancho apoya cerca del borde derecho, sin tapar lo que dice', () => {
    const pagina = { left: 0, top: 0, width: 1200, height: 800 };
    const pastilla = { left: 100, top: 100, width: 400, height: 40 };
    expect(apoyoDeLaMano(pastilla, pagina, []).x).toBe(486);
  });

  it('with another option right below, it comes in from above instead of covering it', () => {
    const deAbajo = { left: 150, top: 350, width: 140, height: 16 };
    const apoyo = apoyoDeLaMano(chip, marco, [deAbajo]);
    expect(Math.abs(apoyo.giro)).toBeGreaterThan(90);
    expect(apoyo.y).toBeGreaterThan(chip.top);
    expect(apoyo.y).toBeLessThan(chip.top + chip.height);
  });

  it('at the right edge of the page it comes in from the left, so it is not cut', () => {
    const pegado = { left: 300, top: 300, width: 88, height: 36 };
    const apoyo = apoyoDeLaMano(pegado, marco, []);
    expect(apoyo.x).toBeLessThan(pegado.left + pegado.width / 2);
  });

  it('does not turn to spare a letter: only when what it covers is worth it', () => {
    const unaLetra = { left: 262, top: 340, width: 7, height: 8 };
    expect(apoyoDeLaMano(chip, marco, [unaLetra]).giro).toBe(DESDE_ABAJO_A_LA_DERECHA);
  });
});

describe('mismoApoyo', () => {
  it('a turn in the same place is another one: the hand has to move', () => {
    const apoyo = { x: 10, y: 20, giro: -28 };
    expect(mismoApoyo(apoyo, { ...apoyo })).toBe(true);
    expect(mismoApoyo(apoyo, { ...apoyo, giro: 152 })).toBe(false);
    expect(mismoApoyo(apoyo, null)).toBe(false);
    expect(mismoApoyo(null, null)).toBe(true);
  });
});

describe('dondeApoya', () => {
  afterEach(() => document.body.replaceChildren());

  it('reads the words around from the page, and not the ones nobody sees', () => {
    const pagina = (debajo: string): HTMLElement => {
      const marco = document.createElement('div');
      marco.style.cssText = 'position:relative;width:390px;padding-top:120px;font:16px monospace';
      marco.innerHTML = `<button style="display:block;height:36px;width:120px">cambiar</button>${debajo}`;
      document.body.replaceChildren(marco);
      return marco;
    };
    const renglon = '<p style="margin:4px 0;line-height:20px">un renglón que sigue y sigue</p>';
    const conTexto = pagina(renglon + renglon);
    expect(Math.abs(dondeApoya(conTexto.querySelector('button')!, conTexto).giro)).toBeGreaterThan(
      90,
    );
    const escondido = pagina(`<div style="visibility:hidden">${renglon}${renglon}</div>`);
    expect(dondeApoya(escondido.querySelector('button')!, escondido).giro).toBe(-28);
  });
});

describe('cajaDeLoQueDice', () => {
  const montar = (html: string): HTMLElement => {
    const lugar = document.createElement('div');
    lugar.innerHTML = html;
    document.body.appendChild(lugar);
    return lugar;
  };
  afterEach(() => document.body.replaceChildren());

  it('on a button as wide as its column it ends right after the words, not on the empty edge', () => {
    const boton = montar(
      '<button style="width:600px;text-align:left">correr</button>',
    ).firstElementChild!;
    const caja = cajaDeLoQueDice(boton);
    expect(boton.getBoundingClientRect().width).toBe(600);
    expect(caja.width).toBeLessThan(120);
    expect(caja.left).toBe(boton.getBoundingClientRect().left);
  });

  it('does not count what is not seen: the mold that keeps the size of the longest line', () => {
    const boton = montar(
      '<button style="width:600px;text-align:left">corto<span style="visibility:hidden">larguísimo renglón que no se ve</span></button>',
    ).firstElementChild!;
    expect(cajaDeLoQueDice(boton).width).toBeLessThan(120);
  });

  it('without words, or with words past its edge, it is the box of the target', () => {
    const [vacio, cortado] = montar(
      '<button style="width:80px;height:20px"></button><button style="width:80px;padding:0;overflow:hidden;white-space:nowrap;text-align:left">un renglón de código más largo que su botón</button>',
    ).children;
    expect(cajaDeLoQueDice(vacio).width).toBe(80);
    expect(cajaDeLoQueDice(cortado).width).toBe(80);
  });
});

describe('sigueMostrando', () => {
  it('sigue mientras la página señale algo nuevo', () => {
    expect(sigueMostrando(null, '[data-el-id="main"]', 0, 12)).toBe(true);
    expect(sigueMostrando('[data-el-id="main"]', '[data-el-id="section"]', 1, 12)).toBe(true);
  });

  it('para cuando ya no hay nada que tocar', () => {
    expect(sigueMostrando('[data-el-id="p"]', null, 9, 12)).toBe(false);
  });

  it('para si el toque no movió la guía: no toca lo mismo para siempre', () => {
    expect(sigueMostrando('.correr', '.correr', 1, 12)).toBe(false);
  });

  it('para en el tope aunque la página siga señalando', () => {
    expect(sigueMostrando('a', 'b', 12, 12)).toBe(false);
  });
});
