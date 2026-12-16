import { IMPACTO } from '../libs/muelle';
import {
  ANCHO,
  alturaDeColina,
  azar,
  caidaDeLaColina,
  caminoDeColina,
  abanico,
  estela,
  estrellas,
  floresDeLadera,
  initInicioAngie,
  letrasDelDicho,
  letrasDelTitulo,
  loQueDuraDicho,
  loQueTardaEnEscribirse,
  rayosDelSol,
  juncos,
  matasDePasto,
  TECLA_MS,
  vozDeLaColina,
} from './inicio-angie';
import { LO_QUE_DICE_EL_SOL, LO_QUE_RESPONDE_ANGIE } from './intercambio-del-sol';
import { LO_QUE_DECIDE, LO_QUE_PRESIENTE } from './pensamientos-de-la-colina';
import { RESPIRO_MS } from './toque-de-dialogo';

/**
 * La pantalla de inicio es dibujo, pero lo que la sostiene son cuentas: el paisaje sale con semilla
 * (la misma escena en cada visita), Angie tiene que pisar la cima que el CSS supone, y cada pieza
 * tiene que salir hacia afuera y la luz apuntar al cielo. Eso se prueba como función pura.
 */
describe('inicio-angie', () => {
  describe('azar con semilla', () => {
    it('la misma semilla da la misma serie', () => {
      const a = azar(7);
      const b = azar(7);
      expect([a(), a(), a()]).toEqual([b(), b(), b()]);
    });

    it('semillas distintas dan series distintas, siempre en [0, 1)', () => {
      const a = azar(1);
      const b = azar(2);
      const serie = Array.from({ length: 50 }, () => a());
      expect(serie).not.toEqual(Array.from({ length: 50 }, () => b()));
      expect(serie.every((v) => v >= 0 && v < 1)).toBe(true);
    });
  });

  describe('los globos escritos de a una letra', () => {
    it('la respuesta sigue la cuenta de un renglón al otro y no pierde letras', () => {
      const dicho = letrasDelDicho(LO_QUE_RESPONDE_ANGIE);
      expect(dicho.renglones.length).toBe(2);
      const indices = dicho.renglones.flat().flatMap((p) => p.letras.map((l) => l.i));
      expect(indices).toEqual(indices.map((_, k) => k));
      expect(dicho.letras).toBe(indices.length);
      expect(dicho.letras).toBe(LO_QUE_RESPONDE_ANGIE.replace(/\s/g, '').length);
    });

    it('un globo espera a terminar de escribirse, y nunca menos que su mínimo', () => {
      const largo = loQueTardaEnEscribirse(LO_QUE_RESPONDE_ANGIE, 100);
      expect(largo).toBeGreaterThan(letrasDelDicho(LO_QUE_RESPONDE_ANGIE).letras * TECLA_MS);
      expect(loQueTardaEnEscribirse('Hola', 1100)).toBe(1100);
    });

    it('cada globo de la colina, también los pensamientos, tiene su voz grabada', () => {
      for (const texto of [
        LO_QUE_PRESIENTE,
        LO_QUE_DICE_EL_SOL,
        LO_QUE_RESPONDE_ANGIE,
        LO_QUE_DECIDE,
      ]) {
        expect(vozDeLaColina(texto)?.archivo, texto).toMatch(/^voces\/.+\.mp3$/);
      }
      expect(vozDeLaColina(LO_QUE_PRESIENTE)?.archivo).toContain('voces/colina/');
    });

    it('un pensamiento no se pasa solo antes de que termine su voz', () => {
      const voz = vozDeLaColina(LO_QUE_PRESIENTE)!;
      expect(loQueDuraDicho(LO_QUE_PRESIENTE, 0)).toBeGreaterThan(voz.ms);
    });
  });

  describe('el título', () => {
    const titulo = letrasDelTitulo(
      ['Las aventuras de Angie', 'por el SignalVerso'],
      new Set(['SignalVerso']),
    );

    it('numera las letras de punta a punta, sin reiniciar en el segundo renglón', () => {
      const indices = titulo.flat().flatMap((p) => p.letras.map((l) => l.i));
      expect(indices).toEqual(indices.map((_, k) => k));
    });

    it('no pierde letras ni espacios de más', () => {
      const renglones = titulo.map((r) =>
        r.map((p) => p.letras.map((l) => l.c).join('')).join(' '),
      );
      expect(renglones).toEqual(['Las aventuras de Angie', 'por el SignalVerso']);
    });

    it('marca solo la palabra del acento', () => {
      const acentuadas = titulo
        .flat()
        .filter((p) => p.acento)
        .map((p) => p.letras.map((l) => l.c).join(''));
      expect(acentuadas).toEqual(['SignalVerso']);
    });
  });

  describe('los rayos del sol', () => {
    it('se reparten parejos y alternan largo y corto', () => {
      const rayos = rayosDelSol(12);
      expect(rayos.map((r) => r.angulo)).toEqual(rayos.map((_, i) => i * 30));
      expect(rayos.map((r) => r.corto)).toEqual(rayos.map((_, i) => i % 2 === 1));
    });
  });

  describe('la colina', () => {
    it('la cima está donde la pisa Angie: el CSS supone ~282 unidades desde abajo', () => {
      // `.ini__angie` usa `bottom: 282u`; si la colina cambia de forma, Angie flota o se hunde.
      expect(1080 - alturaDeColina(ANCHO / 2)).toBeCloseTo(282, -1);
    });

    it('el centro es lo más alto: Angie no queda en un pozo', () => {
      const cima = alturaDeColina(ANCHO / 2);
      for (const x of [200, 500, 1400, 1700]) {
        expect(alturaDeColina(x), `x = ${x}`).toBeGreaterThan(cima);
      }
    });

    it('el contorno cubre la pantalla de borde a borde y cierra por abajo', () => {
      const d = caminoDeColina();
      expect(d.startsWith('M-40 ')).toBe(true);
      expect(d.endsWith('Z')).toBe(true);
      expect(d).toContain(`L${ANCHO + 40} 1080`);
    });
  });

  describe('la piedra', () => {
    it('está en el centro, donde la colina no baja', () => {
      expect(caidaDeLaColina(0)).toBe(0);
      expect(caidaDeLaColina(100)).toBeCloseTo(
        alturaDeColina(ANCHO / 2 + 100) - alturaDeColina(ANCHO / 2),
        6,
      );
    });
  });

  describe('el pasto', () => {
    it('es el mismo en cada visita', () => {
      expect(matasDePasto(11, 20)).toEqual(matasDePasto(11, 20));
    });

    it('no crece donde pisa Angie: le taparía los pies', () => {
      for (const mata of matasDePasto(11, 70)) {
        const x = Number(/^M(-?[\d.]+)/.exec(mata.d)![1]);
        expect(Math.abs(x - ANCHO / 2), mata.d.slice(0, 20)).toBeGreaterThan(140);
      }
    });

    it('cada mata nace en el borde de la colina, no flotando en el cielo', () => {
      for (const mata of matasDePasto(11, 30)) {
        const [, x, y] = /^M(-?[\d.]+) (-?[\d.]+)/.exec(mata.d)!.map(Number);
        // El `M` es la base de la primera hoja, unas 8 unidades a la izquierda del centro de la mata.
        expect(y).toBeCloseTo(alturaDeColina(x + 8) + 6, -1);
      }
    });

    it('las flores quedan en la ladera, por debajo del borde', () => {
      for (const f of floresDeLadera(23, 40)) {
        expect(f.y).toBeGreaterThan(alturaDeColina(f.x));
      }
    });
  });

  it('los juncos de cada costado nacen en su borde', () => {
    for (const j of juncos(31, 9, -1)) expect(Number(/^M([\d.]+)/.exec(j.d)![1])).toBeLessThan(320);
    for (const j of juncos(47, 9, 1)) {
      expect(Number(/^M([\d.]+)/.exec(j.d)![1])).toBeGreaterThan(ANCHO - 320);
    }
  });

  it('las estrellas caen dentro de la pantalla', () => {
    for (const e of estrellas(59, 70)) {
      expect(e.x).toBeGreaterThanOrEqual(0);
      expect(e.x).toBeLessThanOrEqual(100);
      expect(e.y).toBeGreaterThanOrEqual(0);
      expect(e.y).toBeLessThanOrEqual(100);
    }
  });

  describe('el desarme', () => {
    const centro = { x: 200, y: 300 };
    /** Nine pieces around her, as she sits: arms at the sides, legs below, shell above. */
    const alrededor = Array.from({ length: 9 }, (_, i) => {
      const a = (i / 9) * Math.PI * 2;
      return { x: 200 + Math.sin(a) * 60, y: 300 - Math.cos(a) * 60, radio: 18 };
    });
    const destinos = (piezas: typeof alrededor, alcance = 300, hueco?: number) =>
      abanico(centro, piezas, alcance, hueco).map((d, i) => ({
        x: piezas[i].x + d.dx,
        y: piezas[i].y + d.dy,
        giro: d.giro,
      }));

    it('cada pieza se queda de su lado', () => {
      const fin = destinos(alrededor);
      alrededor.forEach((p, i) => {
        if (Math.abs(p.x - centro.x) < 5) return;
        expect(Math.sign(fin[i].x - centro.x), `pieza ${i}`).toBe(Math.sign(p.x - centro.x));
      });
    });

    it('ninguna termina abajo de donde estaba su corazón: las de abajo se hundían en el pasto', () => {
      for (const [i, d] of destinos(alrededor).entries()) {
        expect(d.y, `pieza ${i}`).toBeLessThan(centro.y);
      }
    });

    it('las vecinas no se pisan: se abren en abanico y no en un montón', () => {
      const fin = destinos(alrededor);
      for (let i = 0; i < fin.length; i++) {
        for (let j = i + 1; j < fin.length; j++) {
          const lejos = Math.hypot(fin[i].x - fin[j].x, fin[i].y - fin[j].y);
          expect(lejos, `piezas ${i} y ${j}`).toBeGreaterThan(18 * 2);
        }
      }
    });

    it('una pieza grande se va más lejos que una chica: si no, tapaba a sus vecinas', () => {
      const lejosDe = (radio: number): number => {
        const [d] = abanico(centro, [{ x: 260, y: 280, radio }], 300);
        return Math.hypot(260 + d.dx - centro.x, 280 + d.dy - centro.y);
      };
      expect(lejosDe(90)).toBeGreaterThan(lejosDe(15));
    });

    it('cada lado gira hacia afuera, como pétalos que se abren', () => {
      for (const [i, d] of destinos(alrededor).entries()) {
        if (Math.abs(d.x - centro.x) < 5) continue;
        expect(Math.sign(d.giro), `pieza ${i}`).toBe(Math.sign(d.x - centro.x));
      }
    });

    it('el salto escala con Angie: en un celular no la saca de la pantalla', () => {
      const chica = abanico(centro, [{ x: 300, y: 300, radio: 20 }], 100)[0];
      const grande = abanico({ x: 400, y: 600 }, [{ x: 600, y: 600, radio: 40 }], 200)[0];
      expect(grande.dx).toBeCloseTo(chica.dx * 2, -1);
      expect(grande.dy).toBeCloseTo(chica.dy * 2, -1);
    });

    it('en una pantalla angosta ninguna se sale por el costado', () => {
      const hueco = 90;
      for (const [i, d] of destinos(alrededor, 300, hueco).entries()) {
        expect(Math.abs(d.x - centro.x) + alrededor[i].radio, `pieza ${i}`).toBeLessThanOrEqual(
          hueco + 0.5,
        );
      }
    });

    it('una pieza justo en el centro igual tiene adónde ir', () => {
      const [d] = abanico(centro, [{ ...centro, radio: 20 }], 300);
      expect(Number.isFinite(d.dx) && Number.isFinite(d.dy)).toBe(true);
      expect(d.dy).toBeLessThan(0);
    });
  });

  describe('la estela', () => {
    it('apunta hacia arriba (0°) cuando el cielo está justo encima', () => {
      const e = estela({ x: 100, y: 500 }, { x: 100, y: -50 });
      expect(e.angulo).toBe(0);
      expect(e.largo).toBe(550);
    });

    it('se inclina hacia el lado del punto donde convergen', () => {
      expect(estela({ x: 100, y: 500 }, { x: 400, y: 0 }).angulo).toBeGreaterThan(0);
      expect(estela({ x: 700, y: 500 }, { x: 400, y: 0 }).angulo).toBeLessThan(0);
    });
  });

  describe('en pantalla', () => {
    const hosts: HTMLElement[] = [];
    const cerrar: (() => void)[] = [];
    afterEach(() => {
      cerrar.splice(0).forEach((fn) => fn());
      hosts.splice(0).forEach((h) => h.remove());
    });

    function montar(): {
      host: HTMLElement;
      escena: HTMLElement;
    } {
      const host = document.createElement('div');
      host.innerHTML = `
        <div class="tusi__overlay ini" style="position:fixed;inset:0">
          <svg width="400" height="300"><rect data-material="cielo" width="400" height="150"/>
            <rect data-material="pasto" y="150" width="400" height="150"/></svg>
          <div class="ini__angie"><button class="ini__foco" data-role="entrar"></button></div>
          <div class="ini__luces"></div>
          <span class="ini__llamado"></span>
          <button class="ajuste"></button>
        </div>`;
      document.body.appendChild(host);
      hosts.push(host);
      return { host, escena: host.querySelector<HTMLElement>('.ini')! };
    }

    describe('se entra tocando en cualquier lugar', () => {
      function contarEntradas(escena: HTMLElement): () => number {
        let n = 0;
        escena.querySelector('[data-role="entrar"]')!.addEventListener('click', () => n++);
        return () => n;
      }
      /** El llamado terminó de entrar: recién ahí se puede entrar. */
      function llegaElLlamado(escena: HTMLElement): void {
        escena
          .querySelector('.ini__llamado')!
          .dispatchEvent(new AnimationEvent('animationend', { bubbles: true }));
      }
      function tocar(el: Element, desde: [number, number], hasta = desde): void {
        const op = { bubbles: true, button: 0 };
        el.dispatchEvent(
          new PointerEvent('pointerdown', { ...op, clientX: desde[0], clientY: desde[1] }),
        );
        el.dispatchEvent(new MouseEvent('click', { ...op, clientX: hasta[0], clientY: hasta[1] }));
      }

      it('un toque en el cielo o el pasto entra por la lamparita', () => {
        const { host, escena } = montar();
        cerrar.push(initInicioAngie(host).dispose);
        const entradas = contarEntradas(escena);
        llegaElLlamado(escena);
        tocar(escena.querySelector('[data-material="cielo"]')!, [40, 40]);
        expect(entradas()).toBe(1);
      });

      it('mientras el llamado va entrando, tocar no entra', () => {
        const { host, escena } = montar();
        cerrar.push(initInicioAngie(host).dispose);
        const entradas = contarEntradas(escena);
        tocar(escena.querySelector('[data-material="cielo"]')!, [40, 40]);
        (escena.querySelector('[data-role="entrar"]') as HTMLButtonElement).click();
        expect(entradas()).toBe(0);
        llegaElLlamado(escena);
        tocar(escena.querySelector('[data-material="cielo"]')!, [40, 40]);
        expect(entradas()).toBe(1);
      });

      it('arrastrar a Angie y soltarla en otro lado no entra', () => {
        const { host, escena } = montar();
        cerrar.push(initInicioAngie(host).dispose);
        const entradas = contarEntradas(escena);
        llegaElLlamado(escena);
        tocar(escena.querySelector('.ini__angie')!, [200, 200], [260, 120]);
        expect(entradas()).toBe(0);
      });

      it('los controles (sonido, pausa) hacen lo suyo y no entran', () => {
        const { host, escena } = montar();
        cerrar.push(initInicioAngie(host).dispose);
        const entradas = contarEntradas(escena);
        llegaElLlamado(escena);
        tocar(escena.querySelector('.ajuste')!, [10, 10]);
        expect(entradas()).toBe(0);
      });
    });

    it('sin la escena avisa en vez de dejar un Entrar que no hace nada', () => {
      expect(() => initInicioAngie(document.createElement('div'))).toThrowError(/\.tusi__overlay/);
    });

    it('tocar el pasto o el cielo le pega al mundo, y tocar fuera de ellos no', () => {
      const { host, escena } = montar();
      cerrar.push(initInicioAngie(host).dispose);
      const golpes: string[] = [];
      const oir = (e: Event): void => {
        golpes.push(
          String(
            (
              e as CustomEvent<{
                fuerza: number;
              }>
            ).detail.fuerza,
          ),
        );
      };
      window.addEventListener(IMPACTO, oir);
      const tocar = (el: Element): void => {
        el.dispatchEvent(
          new PointerEvent('pointerdown', { bubbles: true, button: 0, clientX: 50, clientY: 50 }),
        );
      };

      tocar(escena.querySelector('[data-material="pasto"]')!);
      tocar(escena.querySelector('[data-material="cielo"]')!);
      tocar(escena.querySelector('.ini__angie')!);
      window.removeEventListener(IMPACTO, oir);

      // El pasto pega más fuerte que el cielo; Angie responde sola a su propio toque.
      expect(golpes).toEqual(['0.5', '0.3']);
    });

    it('Angie ya está sentada en la piedra del centro, sin caminar hasta ella', () => {
      const { host, escena } = montar();
      const sentadas: (boolean | undefined)[] = [];
      cerrar.push(initInicioAngie(host, { sentarse: (deUna) => sentadas.push(deUna) }).dispose);

      expect(parseFloat(escena.querySelector<HTMLElement>('.ini__angie')!.style.translate)).toBe(0);
      expect(escena.classList).toContain('ini--sentada');
      // De una: si bajara a la piedra a la vista, se leería como que recién llega.
      expect(sentadas).toEqual([true]);
    });

    it('con movimiento reducido la salida termina enseguida, sin viaje', async () => {
      vi.spyOn(window, 'matchMedia').mockReturnValue({ matches: true } as MediaQueryList);
      const { host, escena } = montar();
      const inicio = initInicioAngie(host);
      cerrar.push(inicio.dispose);

      await inicio.despedir();

      expect(escena.classList).toContain('ini--saliendo');
      expect(escena.classList).not.toContain('ini--noche');
      expect(escena.querySelector('.ini__luces')!.children.length).toBe(0);
    });

    it('primero la radio y el presentimiento, después el sol, la respuesta y la decisión sonriendo', async () => {
      const { host, escena } = montar();
      const dicho = document.createElement('p');
      dicho.className = 'ini__dicho';
      escena.appendChild(dicho);
      const sonrisas: number[] = [];
      const inicio = initInicioAngie(host, {
        sentarse: () => undefined,
        sonreir: () => sonrisas.push(Date.now()),
      });
      cerrar.push(inicio.dispose);
      const hasta = async (clase: string): Promise<void> => {
        for (let i = 0; i < 60 && !escena.classList.contains(clase); i++) {
          await new Promise((ok) => setTimeout(ok, 50));
        }
        expect(escena.classList, clase).toContain(clase);
      };
      const tocar = (): void => {
        escena.dispatchEvent(new MouseEvent('click', { bubbles: true }));
      };
      /** Pasa el globo: si el toque lo completa a medio escribir, el siguiente lo pasa. */
      const pasar = async (): Promise<void> => {
        tocar();
        if (!escena.classList.contains('ini--escrito')) return;
        await new Promise((ok) => setTimeout(ok, RESPIRO_MS + 50));
        tocar();
      };

      void inicio.despedir();
      await hasta('ini--radio');
      expect(escena.classList).not.toContain('ini--piensa');
      await hasta('ini--piensa');
      expect(escena.classList).toContain('ini--radio');
      expect(escena.classList).not.toContain('ini--piensa-2');
      expect(dicho.textContent).toBe('Así que… Ellos ya están aquí…');
      // Sin toque no sigue: los globos los pasa quien mira, no un reloj.
      await new Promise((ok) => setTimeout(ok, 1400));
      expect(escena.classList).not.toContain('ini--oye');

      await pasar();
      await hasta('ini--oye');
      expect(escena.classList).not.toContain('ini--radio');
      expect(escena.classList).not.toContain('ini--piensa');
      expect(dicho.textContent).toBe(LO_QUE_DICE_EL_SOL);

      await new Promise((ok) => setTimeout(ok, 1200));
      await pasar();
      await hasta('ini--responde');
      expect(escena.classList).not.toContain('ini--oye');
      expect(dicho.textContent).toBe(LO_QUE_RESPONDE_ANGIE.replace('\n', ' '));
      expect(sonrisas).toEqual([]);

      // A medio escribir, el toque lo completa y no pasa: una ráfaga se llevaba dos globos juntos.
      await new Promise((ok) => setTimeout(ok, 1600));
      tocar();
      expect(escena.classList).toContain('ini--escrito');
      expect(escena.classList).toContain('ini--responde');
      tocar();
      expect(escena.classList).toContain('ini--responde');
      await new Promise((ok) => setTimeout(ok, RESPIRO_MS + 50));
      tocar();
      await hasta('ini--piensa-2');
      expect(escena.classList).not.toContain('ini--escrito');
      expect(escena.classList).toContain('ini--piensa');
      expect(escena.classList).not.toContain('ini--responde');
      expect(dicho.textContent).toBe('Así que… La hora ha llegado…');
      expect(sonrisas.length).toBe(1);
      // Four balloons with their minimum reading times: longer than the default 5 s test timeout.
    }, 12000);

    it('cerrar a mitad de la salida no deja luces colgadas', async () => {
      const { host, escena } = montar();
      const inicio = initInicioAngie(host);

      const salida = inicio.despedir();
      inicio.dispose();
      await salida;

      expect(escena.querySelector('.ini__luces')!.children.length).toBe(0);
    });
  });
});
