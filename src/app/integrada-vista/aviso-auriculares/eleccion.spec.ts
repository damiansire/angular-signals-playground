import { signalsRoutesTree } from '../../signals/signals-routes-tree';
import { HUERTO_INICIAL, LUGARES, cieloA, crearRutina } from '../planeta/rutina';
import {
  ALBA_DE_LA_LLEGADA,
  AL_PLANETA_MS,
  CAPITULOS,
  GRADOS_DE_LA_ELECCION,
  GRADOS_DE_LA_NOCHE,
  NOTAS,
  PENTAGRAMA,
  SALTO_AL_PLANETA_MS,
  SOL_DE_LA_LLEGADA,
  enLaCurva,
  itemsDelMenu,
  moverElCursor,
  planetitas,
} from './eleccion';

describe('la elección en el planeta', () => {
  it('elegida la música, la pantalla del planeta abre donde ella estaba parada y con ese cielo', () => {
    const { grados, hora } = crearRutina(() => HUERTO_INICIAL, 'destapar', {
      grados: GRADOS_DE_LA_ELECCION,
      hora: 6.9,
    }).avanzar(0);
    expect((grados + 360) % 360).toBeCloseTo(GRADOS_DE_LA_ELECCION);
    const cielo = cieloA(hora);
    expect(ALBA_DE_LA_LLEGADA).toBeCloseTo(cielo.alba, 3);
    expect(cielo.noche).toBe(0);
    const sol = (cielo.sol * Math.PI) / 180;
    expect(SOL_DE_LA_LLEGADA.x).toBeCloseTo(Math.sin(sol), 3);
    expect(SOL_DE_LA_LLEGADA.y).toBeCloseTo(1 - Math.cos(sol), 3);
    expect(SALTO_AL_PLANETA_MS).toBeLessThan(AL_PLANETA_MS);
  });

  it('está entre el mirador y su rosa; en la aventura el planeta gira hasta mostrar la piedra', () => {
    expect(GRADOS_DE_LA_ELECCION).toBeGreaterThan(LUGARES.mirador);
    expect(GRADOS_DE_LA_ELECCION).toBeLessThan(LUGARES.rosa);
    // To her right and in sight, not under her feet.
    const piedra = GRADOS_DE_LA_NOCHE - LUGARES.piedra;
    expect(piedra).toBeGreaterThan(20);
    expect(piedra).toBeLessThan(50);
  });

  it('hay un planetita por capítulo, del más chico al más grande, hacia el lado de la noche', () => {
    expect(CAPITULOS).toBe(signalsRoutesTree.length);
    const p = planetitas(CAPITULOS);
    expect(p).toHaveLength(CAPITULOS);
    for (let i = 1; i < p.length; i++) {
      expect(p[i].r).toBeGreaterThan(p[i - 1].r);
      expect(p[i].x).toBeGreaterThan(p[i - 1].x);
    }
    // Whole on a 16:9 screen.
    expect(p.at(-1)!.x + p.at(-1)!.r).toBeLessThan(781);
  });

  it('la canción sale para el lado del día y llega al borde de la pantalla más ancha', () => {
    expect(PENTAGRAMA).toHaveLength(5);
    for (const linea of PENTAGRAMA) {
      const xs = [...linea.matchAll(/(-?[\d.]+) -?[\d.]+/g)].map((m) => +m[1]);
      expect(Math.max(...xs)).toBeLessThan(0);
      // Half of a 32:9 screen.
      expect(Math.min(...xs)).toBeLessThan(-1458);
    }
    expect(new Set(NOTAS.map((n) => n.i)).size).toBe(NOTAS.length);
  });

  it('la curva sigue derecho después de su final, sin quiebre', () => {
    const curva = [
      [0, 0],
      [10, 0],
      [20, 0],
      [30, 10],
    ] as const;
    const fin = enLaCurva(curva, 1);
    const despues = enLaCurva(curva, 1.5);
    expect(fin).toMatchObject({ x: 30, y: 10 });
    expect(despues.giro).toBeCloseTo(fin.giro);
    expect((Math.atan2(despues.y - 10, despues.x - 30) * 180) / Math.PI).toBeCloseTo(fin.giro);
  });
});

describe('el menú de inicio', () => {
  const ids = (retoma: boolean): string[] => itemsDelMenu(retoma).map((i) => i.id);

  it('continuar va primero solo si hay partida, y la música siempre al final', () => {
    expect(ids(true)).toEqual(['continuar', 'nueva', 'musica']);
    expect(ids(false)).toEqual(['nueva', 'musica']);
  });

  it('cada opción trae adelante su lado del planeta', () => {
    const lados = Object.fromEntries(itemsDelMenu(true).map((i) => [i.id, i.lado]));
    expect(lados).toEqual({ continuar: 'aventura', nueva: 'aventura', musica: 'musica' });
  });

  it('con partida, nueva partida avisa que borra, y al confirmar lo pregunta', () => {
    const nueva = (retoma: boolean, confirmando: boolean) =>
      itemsDelMenu(retoma, confirmando).find((i) => i.id === 'nueva')!;
    expect(nueva(false, false).bajada).not.toMatch(/borra/i);
    expect(nueva(true, false).bajada).toMatch(/borra/i);
    expect(nueva(true, true).titulo).toBe('¿Borrar tu partida?');
    // Without a game there is nothing to wipe, whatever the view is asking.
    expect(nueva(false, true).titulo).toBe('Nueva partida');
  });

  it('el cursor da la vuelta en las dos puntas', () => {
    expect(moverElCursor(0, 1, 3)).toBe(1);
    expect(moverElCursor(2, 1, 3)).toBe(0);
    expect(moverElCursor(0, -1, 3)).toBe(2);
    expect(moverElCursor(1, -1, 2)).toBe(0);
  });
});
