import {
  ALCANCE_DEL_PUNTERO,
  BASE_DE_LA_PIEDRA,
  CLAVE_EXPERIENCIA,
  CONSTELACIONES,
  EXPERIENCIAS,
  experienciaGuardada,
  ESPERA_DE_LA_CONSTELACION_MS,
  PRIMERA_CONSTELACION,
  TIEMPOS_ENTRE_CONSTELACIONES,
  constelacionDeNave,
  constelacionDelTiempo,
  constelacionesQueSeEncienden,
  ESPERA_DE_LA_CHISPA_MS,
  destellosDelTiempo,
  estrellasQueSeEncienden,
  CAJA_DE_LA_PIEDRA,
  CHOQUE_MS,
  LA_COLINA_APARECE_MS,
  DICHO,
  PANEO,
  RADIO_DE_LA_LUZ,
  RADIO_DEL_PLANETA,
  alturaDelSuelo,
  SE_VA_LO_LEJANO_DESDE_MS,
  SE_VA_LO_LEJANO_HASTA_MS,
  SE_VUELVE_LUZ_MS,
  camaraDelPlaneta,
  cuadroDeLaCaida,
  cuandoSeAbre,
  cuandoSuena,
  dibujoDelPlaneta,
  dondeVaLaEstrella,
  estrellasDelAlba,
  letrasDelDicho,
  letrasDelLlamado,
  planDeLaPrueba,
  vueloDeLaCaida,
  type EscenarioDeLaCaida,
} from './aviso-auriculares';
import { LUZ_DEL_CHOQUE_MS, luzDelChoque } from '../inicio-angie';

describe('aviso de auriculares', () => {
  describe('la prueba', () => {
    const plan = planDeLaPrueba();

    it('suena primero a la izquierda, después a la derecha y al final en los dos', () => {
      const izquierda = cuandoSuena(plan, 'izquierda');
      const derecha = cuandoSuena(plan, 'derecha');
      const ambos = cuandoSuena(plan, 'ambos');
      expect(izquierda).toBe(0);
      expect(derecha).toBeGreaterThan(izquierda);
      expect(ambos).toBeGreaterThan(derecha);
      // Un lado no se pisa con el siguiente: si no, no se oye que cambia de oído.
      const ultimaIzquierda = Math.max(
        ...plan.filter((n) => n.lado === 'izquierda').map((n) => n.t),
      );
      expect(ultimaIzquierda).toBeLessThan(derecha);
    });

    it('cada lado va a su oído, y el acorde, al medio', () => {
      expect(PANEO.izquierda).toBeLessThan(0);
      expect(PANEO.derecha).toBeGreaterThan(0);
      expect(PANEO.ambos).toBe(0);
      expect(Math.abs(PANEO.izquierda)).toBeLessThan(1);
    });

    it('el telón sube después de la última nota y antes de los dos segundos', () => {
      const ultima = Math.max(...plan.map((n) => n.t));
      expect(cuandoSeAbre(plan)).toBeGreaterThan(ultima);
      expect(cuandoSeAbre(plan)).toBeLessThan(2);
    });

    it('un lado que no suena se avisa, no se dibuja en cero', () => {
      expect(() => cuandoSuena([], 'derecha')).toThrowError(/derecha/);
    });
  });

  describe('las estrellas', () => {
    it('son las mismas en cada visita', () => {
      expect(estrellasDelAlba(7, 30)).toEqual(estrellasDelAlba(7, 30));
    });

    it('quedan en la mitad de arriba del dibujo, donde todavía es de noche', () => {
      for (const e of estrellasDelAlba(7, 200)) {
        expect(e.x).toBeGreaterThanOrEqual(0);
        expect(e.x).toBeLessThanOrEqual(1920);
        expect(e.y).toBeGreaterThanOrEqual(0);
        expect(e.y).toBeLessThanOrEqual(600);
      }
    });
  });

  describe('el cielo responde', () => {
    const estrellas = [
      { x: 100, y: 100, r: 2, retraso: 0 },
      { x: 180, y: 100, r: 2, retraso: 0 },
      { x: 900, y: 300, r: 2, retraso: 0 },
    ];

    it('el puntero enciende las estrellas a su alcance, y solo esas', () => {
      expect(estrellasQueSeEncienden(estrellas, 140, 100, new Map(), 0)).toEqual([0, 1]);
      expect(
        estrellasQueSeEncienden(estrellas, 900, 300 + ALCANCE_DEL_PUNTERO, new Map(), 0),
      ).toEqual([2]);
      expect(estrellasQueSeEncienden(estrellas, 600, 600, new Map(), 0)).toEqual([]);
    });

    it('una estrella que chispeó descansa antes de volver a chispear', () => {
      const ultima = new Map([[0, 1000]]);
      expect(estrellasQueSeEncienden(estrellas, 140, 100, ultima, 1000 + 100)).toEqual([1]);
      expect(
        estrellasQueSeEncienden(estrellas, 140, 100, ultima, 1000 + ESPERA_DE_LA_CHISPA_MS),
      ).toEqual([0, 1]);
    });

    it('destella una estrella por tiempo y tres en el primero del compás, distintas', () => {
      for (let t = 0; t < 16; t++) {
        const elegidas = destellosDelTiempo(t, 6);
        expect(elegidas.length).toBe(t % 4 === 0 ? 3 : 1);
        expect(new Set(elegidas).size).toBe(elegidas.length);
        for (const i of elegidas) expect(i).toBeGreaterThanOrEqual(0);
        for (const i of elegidas) expect(i).toBeLessThan(6);
      }
    });

    it('las constelaciones son la capitana y la Nave A, sin la exploradora ni la recién llegada', () => {
      expect(CONSTELACIONES.map((c) => c.nave)).toEqual([0, 1]);
    });

    it('las constelaciones van del lado de la noche, sobre el planeta, y no se cruzan entre ellas', () => {
      const cajas = CONSTELACIONES.map((c) => {
        const xs = [...c.estrellas, ...c.estela].map((e) => e.x);
        const ys = [...c.estrellas, ...c.estela].map((e) => e.y);
        return {
          x0: Math.min(...xs),
          x1: Math.max(...xs),
          y0: Math.min(...ys),
          y1: Math.max(...ys),
        };
      });
      for (const k of cajas) {
        // To the right of her bubble, and whole on a 16:9 screen (781 to the side, 600 up).
        expect(k.x0).toBeGreaterThan(190);
        expect(k.x1).toBeLessThan(781);
        expect(k.y0).toBeGreaterThan(-600);
        // The planet goes down at the sides: there its ground is well below her feet.
        expect(Math.hypot(k.x0, 640 - k.y1)).toBeGreaterThan(640);
      }
      cajas.forEach((a, i) =>
        cajas.slice(i + 1).forEach((b) => {
          const separadas = a.x1 < b.x0 || b.x1 < a.x0 || a.y1 < b.y0 || b.y1 < a.y0;
          expect(separadas).toBe(true);
        }),
      );
    });

    it('cada trazo une dos estrellas de su constelación', () => {
      for (const c of CONSTELACIONES) {
        const hay = new Set(c.estrellas.map((e) => `${e.x} ${e.y}`));
        const extremos = c.trazos.match(/-?[\d.]+ -?[\d.]+/g) ?? [];
        expect(extremos.length).toBeGreaterThan(0);
        for (const p of extremos) expect(hay.has(p)).toBe(true);
      }
    });

    it('de frente al puntero una nave se ve de punta a punta; girada, la nariz sube', () => {
      const derecha = constelacionDeNave(0, 500, 300, 1, 0);
      const subiendo = constelacionDeNave(0, 500, 300, 1, -10);
      const nariz = (c: typeof derecha) => c.estrellas[0];
      expect(nariz(derecha).x).toBeGreaterThan(500);
      expect(nariz(subiendo).y).toBeLessThan(nariz(derecha).y);
    });

    it('el puntero enciende la constelación que tiene cerca, y después la deja descansar', () => {
      const [capitan] = CONSTELACIONES;
      expect(
        constelacionesQueSeEncienden(CONSTELACIONES, capitan.x, capitan.y, new Map(), 0),
      ).toEqual([0]);
      const recien = new Map([[0, 0]]);
      expect(
        constelacionesQueSeEncienden(CONSTELACIONES, capitan.x, capitan.y, recien, 100),
      ).toEqual([]);
      expect(
        constelacionesQueSeEncienden(
          CONSTELACIONES,
          capitan.x,
          capitan.y,
          recien,
          ESPERA_DE_LA_CONSTELACION_MS,
        ),
      ).toEqual([0]);
      expect(constelacionesQueSeEncienden(CONSTELACIONES, -400, -300, new Map(), 0)).toEqual([]);
    });

    it('cada tanto una constelación muestra su nave sola, por turno y la primera enseguida', () => {
      const turnos: (number | null)[] = [];
      for (let t = 0; t < PRIMERA_CONSTELACION + 3 * TIEMPOS_ENTRE_CONSTELACIONES + 1; t++) {
        turnos.push(constelacionDelTiempo(t, 3));
      }
      expect(turnos.filter((n) => n !== null)).toEqual([0, 1, 2, 0]);
      expect(turnos.indexOf(0)).toBe(PRIMERA_CONSTELACION);
      expect(constelacionDelTiempo(PRIMERA_CONSTELACION, 0)).toBeNull();
    });

    it('la que destella va cambiando, y sin estrellas grandes no destella ninguna', () => {
      expect(destellosDelTiempo(1, 6)).not.toEqual(destellosDelTiempo(2, 6));
      expect(destellosDelTiempo(0, 0)).toEqual([]);
      expect(destellosDelTiempo(0, 2)).toEqual([0, 1]);
    });
  });

  describe('la experiencia que se contestó antes', () => {
    const almacen = (): Storage => {
      const datos = new Map<string, string>();
      return {
        getItem: (k: string) => datos.get(k) ?? null,
        setItem: (k: string, v: string) => void datos.set(k, v),
      } as Storage;
    };

    it('son cuatro respuestas, de no saber nada a experto, con ids distintos', () => {
      expect(EXPERIENCIAS.map((e) => e.texto)).toEqual([
        'No sé qué son',
        'Los he escuchado nombrar',
        'Los uso pero no los entiendo',
        'Soy un experto',
      ]);
      expect(new Set(EXPERIENCIAS.map((e) => e.id)).size).toBe(4);
    });

    it('sin respuesta guardada no hay experiencia', () => {
      expect(experienciaGuardada(almacen())).toBeNull();
      expect(experienciaGuardada(null)).toBeNull();
    });

    it('una respuesta de antes se sigue leyendo', () => {
      const a = almacen();
      a.setItem(CLAVE_EXPERIENCIA, 'uso');
      expect(experienciaGuardada(a)).toBe('uso');
    });

    it('un valor que no es una de las respuestas no cuenta como contestada', () => {
      const a = almacen();
      a.setItem(CLAVE_EXPERIENCIA, 'cualquiera');
      expect(experienciaGuardada(a)).toBeNull();
    });

    it('con el almacenamiento bloqueado no se rompe', () => {
      const bloqueado = {
        getItem: () => {
          throw new Error('bloqueado');
        },
      } as unknown as Storage;
      expect(experienciaGuardada(bloqueado)).toBeNull();
    });
  });

  describe('el llamado', () => {
    it('se arma de nuevo con las mismas letras, en palabras enteras', () => {
      const palabras = letrasDelLlamado(DICHO[0]);
      expect(palabras.map((p) => p.map((l) => l.c).join('')).join(' ')).toBe(DICHO[0]);
    });

    it('el segundo renglón del globo se escribe después del primero: la cuenta sigue', () => {
      const [primero, segundo] = letrasDelDicho(['ab c', 'de']);
      expect(primero.flat().map((l) => l.i)).toEqual([0, 1, 2]);
      expect(segundo.flat().map((l) => l.i)).toEqual([3, 4]);
    });

    it('la ola recorre la frase entera: el índice sigue de una palabra a la otra', () => {
      const indices = letrasDelLlamado('ab cd e')
        .flat()
        .map((l) => l.i);
      expect(indices).toEqual([0, 1, 2, 3, 4]);
    });

    it('los espacios de más no dejan palabras vacías', () => {
      expect(letrasDelLlamado(' a  b ').length).toBe(2);
    });
  });
});

describe('la caída: Angie se vuelve luz y cae en la colina', () => {
  // A wide screen with the hill's stone in the middle, a bit below.
  const ancha: EscenarioDeLaCaida = {
    ancho: 1920,
    alto: 1080,
    angie: { x: 960, y: 421 },
    piedra: { x: 958, y: 837, ancho: 446 },
  };
  // A phone held upright.
  const celular: EscenarioDeLaCaida = {
    ancho: 390,
    alto: 844,
    angie: { x: 195, y: 330 },
    piedra: { x: 195, y: 640, ancho: 172 },
  };
  const tiempos = (hasta: number, paso = 20): number[] =>
    Array.from({ length: Math.floor(hasta / paso) + 1 }, (_, i) => i * paso);

  it('arranca como el aviso: Angie entera, el texto a la vista y todavía sin luz ni espacio', () => {
    const c = cuadroDeLaCaida(0, ancha);
    expect(c.texto.opacidad).toBe(1);
    expect(c.angie).toEqual(expect.objectContaining({ dy: -0, sx: 1, sy: 1, opacidad: 1 }));
    expect(c.estrella.opacidad).toBe(0);
    expect(c.espacio).toBe(0);
    expect(c.noche).toEqual({ dy: 0, opacidad: 1 });
  });

  it('se aplasta antes de saltar: anticipación sobre los pies', () => {
    const c = cuadroDeLaCaida(250, ancha);
    expect(c.angie.sy).toBeLessThan(0.9);
    expect(c.angie.sx).toBeGreaterThan(1);
    expect(c.angie.dy).toBeCloseTo(0, 5);
  });

  it('la estrella nace donde Angie estalla en luz, y ella ya no está', () => {
    const c = cuadroDeLaCaida(SE_VUELVE_LUZ_MS + 150, ancha);
    const nace = dondeVaLaEstrella(SE_VUELVE_LUZ_MS, ancha);
    expect(nace.x).toBeCloseTo(c.destello.x, 5);
    expect(nace.y).toBeCloseTo(c.destello.y, 5);
    expect(c.destello.opacidad).toBeGreaterThan(0);
    expect(c.estrella.opacidad).toBe(1);
    expect(c.angie.opacidad).toBe(0);
  });

  it('cae sobre la piedra justo en el choque, y se apaga ahí', () => {
    for (const e of [ancha, celular]) {
      const llega = dondeVaLaEstrella(CHOQUE_MS, e);
      expect(Math.abs(llega.x - e.piedra.x)).toBeLessThan(1);
      // Over the stone's middle: above its base, within its box.
      expect(llega.y).toBeLessThan(e.piedra.y);
      expect(llega.y).toBeGreaterThan(e.piedra.y - e.piedra.ancho / 2);
      expect(cuadroDeLaCaida(CHOQUE_MS + 200, e).estrella.opacidad).toBe(0);
    }
  });

  it('la cámara termina con la piedra del planeta sobre la de la colina', () => {
    for (const e of [ancha, celular]) {
      const c = camaraDelPlaneta(CHOQUE_MS, e);
      const izquierda = c.x + CAJA_DE_LA_PIEDRA.x * c.k;
      const base = c.y + (CAJA_DE_LA_PIEDRA.y + BASE_DE_LA_PIEDRA * CAJA_DE_LA_PIEDRA.lado) * c.k;
      expect(izquierda).toBeCloseTo(e.piedra.x - e.piedra.ancho / 2, 3);
      expect(CAJA_DE_LA_PIEDRA.lado * c.k).toBeCloseTo(e.piedra.ancho, 3);
      expect(base).toBeCloseTo(e.piedra.y, 3);
    }
  });

  it('la cámara solo se acerca, y pareja en escala: el planeta lejos dura lo que la colina cerca', () => {
    let antes = 0;
    for (const t of tiempos(CHOQUE_MS)) {
      const { k } = camaraDelPlaneta(t, ancha);
      expect(k).toBeGreaterThanOrEqual(antes);
      antes = k;
    }
    const lejos = camaraDelPlaneta(0, ancha).k;
    const cerca = camaraDelPlaneta(CHOQUE_MS, ancha).k;
    // The middle of the dive on the flight's own clock: the slow-down in the clouds comes after it.
    const mitad = camaraDelPlaneta((1100 + vueloDeLaCaida(CHOQUE_MS)) / 2, ancha).k;
    // In a straight line the middle would be at half the scale; even in scale it is far below.
    expect(mitad).toBeLessThan((lejos + cerca) / 4);
  });

  // Damian, 2026-12-19: «las nubes duran muy poco tiempo, me gustaría que te metieras más ahí».
  it('la cámara se mete en las nubes: frena ahí y están en pantalla más de 1,6 s', () => {
    let desde = Infinity;
    let hasta = -Infinity;
    for (let t = 0; t <= CHOQUE_MS + 400; t += 10) {
      if (cuadroDeLaCaida(t, ancha).nubes.some((n) => n.opacidad > 0.05)) {
        desde = Math.min(desde, t);
        hasta = Math.max(hasta, t);
      }
    }
    expect(hasta - desde).toBeGreaterThan(1600);
    const ritmo = (t: number): number => (vueloDeLaCaida(t + 1) - vueloDeLaCaida(t - 1)) / 2;
    expect(ritmo((desde + hasta) / 2)).toBeLessThan(0.6);
    // Same pace before the clouds and at the crash: no jerk at either end.
    expect(ritmo(1000)).toBeCloseTo(1, 3);
    expect(ritmo(CHOQUE_MS - 1)).toBeCloseTo(1, 1);
  });

  it('el reloj del vuelo nunca vuelve atrás ni salta', () => {
    let antes = vueloDeLaCaida(0);
    for (let t = 5; t <= CHOQUE_MS + 500; t += 5) {
      const v = vueloDeLaCaida(t);
      expect(v).toBeGreaterThan(antes);
      expect(v - antes).toBeLessThanOrEqual(5.001);
      antes = v;
    }
  });

  it('de lejos el planeta entra en la pantalla, también en un celular', () => {
    for (const e of [ancha, celular]) {
      const c = camaraDelPlaneta(1100, e);
      const radio = RADIO_DEL_PLANETA * c.k;
      expect(c.x - radio).toBeGreaterThan(0);
      expect(c.x + radio).toBeLessThan(e.ancho);
      expect(c.y + radio).toBeLessThan(e.alto);
    }
  });

  it('la estrella no sale de la pantalla en todo el vuelo', () => {
    for (const e of [ancha, celular]) {
      for (const t of tiempos(CHOQUE_MS)) {
        const c = cuadroDeLaCaida(t, e);
        if (!c.estrella.opacidad) continue;
        expect(c.estrella.x, `x a los ${t} ms`).toBeGreaterThan(0);
        expect(c.estrella.x, `x a los ${t} ms`).toBeLessThan(e.ancho);
        expect(c.estrella.y, `y a los ${t} ms`).toBeGreaterThan(0);
        expect(c.estrella.y, `y a los ${t} ms`).toBeLessThan(e.alto);
      }
    }
  });

  it('la cola va detrás de la estrella y se achica: no hay cola antes de que nazca', () => {
    expect(cuadroDeLaCaida(SE_VUELVE_LUZ_MS, ancha).cola.every((p) => p.r === 0)).toBe(true);
    const { cola, estrella } = cuadroDeLaCaida(2500, ancha);
    expect(cola[0].r).toBeGreaterThan(cola[cola.length - 1].r);
    expect(Math.hypot(cola[0].x - estrella.x, cola[0].y - estrella.y)).toBeGreaterThan(0);
  });

  it('la colina se dibuja antes de que se vaya lo lejano, y las nubes tapan el cambio', () => {
    expect(LA_COLINA_APARECE_MS).toBeLessThan(SE_VA_LO_LEJANO_DESDE_MS);
    expect(cuadroDeLaCaida(SE_VA_LO_LEJANO_DESDE_MS, ancha).lejos).toBe(1);
    expect(cuadroDeLaCaida(SE_VA_LO_LEJANO_HASTA_MS, ancha).lejos).toBe(0);
    const mitad = (SE_VA_LO_LEJANO_DESDE_MS + SE_VA_LO_LEJANO_HASTA_MS) / 2;
    const tapa = Math.max(...cuadroDeLaCaida(mitad, ancha).nubes.map((n) => n.opacidad));
    expect(tapa).toBeGreaterThan(0.5);
  });

  it('la luz del choque arranca como la luz de la estrella, sin salto, y se apaga creciendo', () => {
    const { ancho, alto } = ancha;
    const estrella = cuadroDeLaCaida(CHOQUE_MS, ancha).estrella;
    const desde = RADIO_DE_LA_LUZ * estrella.escala;
    const toca = luzDelChoque(0, desde, ancho, alto);
    expect(toca.opacidad).toBe(estrella.opacidad);
    expect(toca.r).toBe(desde);
    const fin = luzDelChoque(LUZ_DEL_CHOQUE_MS, desde, ancho, alto);
    expect(fin.opacidad).toBe(0);
    expect(fin.r).toBeGreaterThan(3 * toca.r);
    // Same size on any screen, relative to it.
    const chica = luzDelChoque(LUZ_DEL_CHOQUE_MS, 1, celular.ancho, celular.alto);
    expect(chica.r / Math.sqrt(celular.ancho * celular.alto)).toBeCloseTo(
      fin.r / Math.sqrt(ancho * alto),
      5,
    );
  });

  it('la noche del aviso sube con la cámara y se va antes de que llegue el planeta de cerca', () => {
    const c = cuadroDeLaCaida(2100, ancha);
    expect(c.noche.opacidad).toBe(0);
    expect(c.noche.dy).toBeGreaterThan(0.8 * ancha.alto);
    expect(c.espacio).toBe(1);
  });
});

describe('el planetita de Angie', () => {
  it('sale igual con la misma semilla: el mismo planeta en cada visita', () => {
    expect(dibujoDelPlaneta(7)).toEqual(dibujoDelPlaneta(7));
    expect(dibujoDelPlaneta(7)).not.toEqual(dibujoDelPlaneta(8));
  });

  it('las flores y las praderas quedan adentro del disco', () => {
    const { flores, praderas } = dibujoDelPlaneta(7);
    for (const f of flores) expect(Math.hypot(f.cx, f.cy) + f.r).toBeLessThan(RADIO_DEL_PLANETA);
    for (const p of praderas) expect(Math.hypot(p.cx, p.cy)).toBeLessThan(RADIO_DEL_PLANETA);
  });

  it('el pasto da la vuelta entera, y sobre la loma va más alto', () => {
    const { matas } = dibujoDelPlaneta(7);
    expect(matas.length).toBe(120);
    expect(matas.find((m) => m.giro < 5)?.alto).toBeGreaterThan(RADIO_DEL_PLANETA + 30);
    expect(matas.find((m) => m.giro > 170 && m.giro < 190)?.alto).toBeLessThan(RADIO_DEL_PLANETA);
  });

  it('the hill grows out of the round without a step: it ended in a cut that stuck out', () => {
    expect(alturaDelSuelo(0)).toBeCloseTo(335, 0);
    expect(alturaDelSuelo(90)).toBe(RADIO_DEL_PLANETA);
    expect(alturaDelSuelo(180)).toBe(RADIO_DEL_PLANETA);
    for (let giro = -60; giro < 60; giro++) {
      expect(Math.abs(alturaDelSuelo(giro + 1) - alturaDelSuelo(giro))).toBeLessThan(3);
    }
  });
});
