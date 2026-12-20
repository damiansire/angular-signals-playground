import { filter, from, map, tap, toArray, lastValueFrom, type OperatorFunction } from 'rxjs';
import {
  act,
  healthOf,
  malformed,
  solutionFor,
  startOf,
  turn,
  type ManipulableChallenge,
  type SystemState,
} from '../libs/manipulable-challenge';
import {
  META_DEL_MOTOR,
  agujaDelMotor,
  codigoDelCano,
  corridaCon,
  loQueSale,
  operadorEn,
  pistaDe,
  type Corrida,
} from './ayuda-del-hueco';
import { HUECOS_DEL_PROLOGO, type Operador } from './operadores-del-prologo';

/** La corrida limpia con la perilla en `posicion`, accionada `veces`. */
function corrida(sistema: ManipulableChallenge, posicion: number, veces: number): SystemState {
  const id = sistema.knobs[0].id;
  let s = startOf(sistema);
  for (let i = 0; i < posicion; i++) s = turn(sistema, s, id);
  for (let i = 0; i < veces; i++) s = act(sistema, s);
  return s;
}

/** Las posiciones con las que alguna corrida corta queda sana. */
function sanas(sistema: ManipulableChallenge): number[] {
  return [0, 1, 2].filter((p) =>
    [1, 2, 3, 4].some((n) => healthOf(sistema, corrida(sistema, p, n)) === 'healthy'),
  );
}

describe('los huecos del minijuego de operadores', () => {
  it('son tres, uno por nave, en el orden de la flota', () => {
    expect(HUECOS_DEL_PROLOGO.map((h) => h.nave)).toEqual([0, 1, 2]);
  });

  HUECOS_DEL_PROLOGO.forEach(({ titulo, operador, sistema }) => {
    describe(titulo, () => {
      it('cumple la forma de los demás desafíos', () => {
        expect(malformed(sistema)).toEqual([]);
      });

      it('se puede resolver', () => {
        expect(solutionFor(sistema)).not.toBeNull();
      });

      it('se elige entre tres operadores, y la primera opción es una de las rotas', () => {
        expect(sistema.knobs[0].positions).toBe(3);
        expect(sanas(sistema)).not.toContain(0);
      });

      it('lo arregla un solo operador, y es el que dispara la nave', () => {
        const [sana] = sanas(sistema);
        expect(sanas(sistema).length).toBe(1);
        const renglon = sistema
          .code({ [sistema.knobs[0].id]: sana })
          .find((l) => l.knob)!
          .text.trim();
        expect(renglon.startsWith(`${operador}(`)).toBe(true);
      });

      it('el hueco cambia de operador y el resto del renglón queda igual', () => {
        const resto = [0, 1, 2].map((p) =>
          sistema
            .code({ [sistema.knobs[0].id]: p })
            .find((l) => l.knob)!
            .text.replace(/^\s*\w+/, ''),
        );
        expect(new Set(resto).size).toBe(1);
      });

      it('girar después de accionar no deja sano: el código nuevo vuelve a correr', () => {
        const id = sistema.knobs[0].id;
        let s = corrida(sistema, 0, 3);
        for (let p = 1; p < 3; p++) {
          s = turn(sistema, s, id);
          expect(healthOf(sistema, s)).not.toBe('healthy');
        }
      });
    });
  });

  HUECOS_DEL_PROLOGO.forEach((hueco) => {
    describe(`la ayuda de ${hueco.titulo}`, () => {
      const { sistema } = hueco;

      it('la da otra nave, no la que pide el arreglo', () => {
        expect(hueco.ayuda.nave).not.toBe(hueco.nave);
      });

      it('cada operador roto tiene su pista, y ninguna nombra al que arregla', () => {
        const rotos = [0, 1, 2]
          .map((p) => operadorEn(hueco, corrida(sistema, p, 0)))
          .filter((op) => op !== hueco.operador);
        expect(Object.keys(hueco.pistas).sort()).toEqual(rotos.sort());
        for (const pista of Object.values(hueco.pistas)) {
          expect(pista).not.toContain(`\`${hueco.operador}\``);
        }
      });

      const leida = (s: SystemState): Corrida => ({ estado: s, salud: healthOf(sistema, s) });

      it('habla solo cuando la corrida delató al operador roto', () => {
        expect(pistaDe(hueco, null)).toBeNull();
        expect(pistaDe(hueco, leida(corrida(sistema, 0, 0)))).toBeNull();
        expect(pistaDe(hueco, leida(corrida(sistema, 0, 3)))).toBe(
          hueco.pistas[operadorEn(hueco, corrida(sistema, 0, 0))],
        );
        const sana = [0, 1, 2].find(
          (p) => operadorEn(hueco, corrida(sistema, p, 0)) === hueco.operador,
        )!;
        expect(pistaDe(hueco, leida(corrida(sistema, sana, 3)))).toBeNull();
      });
    });
  });

  type Cuenta = (valor: unknown) => unknown;
  const DE_RXJS: Record<Operador, (cuenta: Cuenta) => OperatorFunction<unknown, unknown>> = {
    map: (cuenta) => map(cuenta),
    tap: (cuenta) => tap(cuenta),
    filter: (cuenta) => filter((v) => Boolean(cuenta(v))),
  };

  HUECOS_DEL_PROLOGO.forEach((hueco) => {
    for (const operador of ['map', 'tap', 'filter'] as const) {
      it(`lo que sale de ${operador} en ${hueco.titulo} es lo que sale en RxJS`, async () => {
        const dibujado = hueco.entradas
          .map((v) => loQueSale(operador, v, hueco.cuenta))
          .flatMap((s) => (s.pasa ? [s.valor] : []));
        const real = from(hueco.entradas).pipe(DE_RXJS[operador](hueco.cuenta), toArray());
        expect(dibujado).toEqual(await lastValueFrom(real));
      });
    }

    it(`la aguja de ${hueco.titulo} llega a la meta solo con ${hueco.operador}`, () => {
      const llegan = (['map', 'tap', 'filter'] as const).filter(
        (op) => agujaDelMotor(corridaCon(hueco, op)) === META_DEL_MOTOR,
      );
      expect(llegan).toEqual([hueco.operador]);
    });
  });

  it('el código del caño es el del desafío, en una sola expresión', () => {
    expect(
      HUECOS_DEL_PROLOGO.map((h) => {
        const { fuente, resto } = codigoDelCano(h);
        return `${fuente}.pipe(${h.operador}${resto}`;
      }),
    ).toEqual([
      'velocidad$.pipe(map((v) => v * 2))',
      'velocidad$.pipe(tap((v) => panel.mostrar(v)))',
      "carga$.pipe(filter((c) => c === 'combustible'))",
    ]);
  });

  it('una sola carga ya delata a tap (pasa el agua) y a map (no llega combustible)', () => {
    const agua = HUECOS_DEL_PROLOGO[2].sistema;
    const [tap, map, filter] = [0, 1, 2].map((p) => corrida(agua, p, 1));
    expect(tap.values['agua']).toBeGreaterThan(0);
    expect(map.values['combustible']).toBe(0);
    expect(healthOf(agua, filter)).toBe('healthy');
  });

  it('se arreglan con map, tap y filter, uno por nave', () => {
    expect(HUECOS_DEL_PROLOGO.map((h) => h.operador)).toEqual(['map', 'tap', 'filter']);
  });
});
