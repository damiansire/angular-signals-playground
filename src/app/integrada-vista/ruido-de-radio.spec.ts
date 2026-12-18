import type { SalidaDeAudio } from '../libs/sonido';
import {
  DURA_LA_RADIO,
  planDeLaRadio,
  sonidoDeOnda,
  tocarRadio,
  type GolpeDeRadio,
} from './ruido-de-radio';

describe('el sonido de cada onda del sol', () => {
  it('con interferencia tiembla; sintonizada sale limpia y más suave, debajo de la voz', () => {
    const cruzada = sonidoDeOnda(false);
    const limpia = sonidoDeOnda(true);
    expect(cruzada.temblor).toBeGreaterThan(0);
    expect(limpia.temblor).toBe(0);
    expect(limpia.volumen).toBeLessThan(cruzada.volumen);
  });

  it('cae de tono, como algo que se aleja, y no llega al segundo anillo después del suyo', () => {
    for (const o of [sonidoDeOnda(false), sonidoDeOnda(true)]) {
      expect(o.hasta).toBeLessThan(o.desde);
      // Sale un anillo cada 0,6 s: se pisa con el siguiente solo en la cola, ya casi en silencio.
      expect(o.dura).toBeLessThan(2 * 0.6);
    }
  });
});

describe('el ruido de la radio', () => {
  const plan = planDeLaRadio();
  const chasquidos = plan.filter((g) => g.tipo === 'chasquido');
  const silbidos = plan.filter(
    (
      g,
    ): g is Extract<
      GolpeDeRadio,
      {
        tipo: 'silbido';
      }
    > => g.tipo === 'silbido',
  );

  it('es siempre el mismo con la misma semilla, y otro con otra', () => {
    expect(planDeLaRadio()).toEqual(plan);
    expect(planDeLaRadio(99)).not.toEqual(plan);
  });

  it('todo cae dentro de lo que cubre el plan, en orden', () => {
    for (let i = 0; i < plan.length; i++) {
      expect(plan[i].t).toBeGreaterThanOrEqual(0);
      expect(plan[i].t).toBeLessThan(DURA_LA_RADIO);
      if (i > 0) expect(plan[i].t).toBeGreaterThanOrEqual(plan[i - 1].t);
    }
  });

  it('los chasquidos son irregulares y nunca van pegados', () => {
    expect(chasquidos.length).toBeGreaterThan(10);
    const huecos = chasquidos.slice(1).map((c, i) => c.t - chasquidos[i].t);
    for (const h of huecos) expect(h).toBeGreaterThanOrEqual(0.18);
    expect(new Set(huecos.map((h) => h.toFixed(2))).size).toBeGreaterThan(huecos.length / 2);
  });

  it('el dial va y viene: los silbidos alternan entre subir y bajar', () => {
    expect(silbidos.length).toBeGreaterThan(3);
    silbidos.forEach((s, i) => {
      const sube = s.hasta > s.desde;
      expect(sube).toBe(i % 2 === 0);
      expect(s.t + s.dura).toBeLessThan(DURA_LA_RADIO);
    });
  });

  it('los silbidos van más bajo que los chasquidos: se adivinan, no pitan', () => {
    const masFuerte = Math.max(...silbidos.map((s) => s.volumen));
    const masSuave = Math.min(...chasquidos.map((c) => c.volumen));
    expect(masFuerte).toBeLessThan(masSuave);
  });
});

describe('la radio cuando Angie piensa', () => {
  /** Root mean square of the rendered signal between two times, in seconds. */
  function rms(audio: AudioBuffer, desde: number, hasta: number): number {
    const datos = audio.getChannelData(0);
    let suma = 0;
    const a = Math.floor(desde * audio.sampleRate);
    const b = Math.floor(hasta * audio.sampleRate);
    for (let i = a; i < b; i++) suma += datos[i] ** 2;
    return Math.sqrt(suma / (b - a));
  }

  // Lowered to a quarter, it was still heard under her thought (Damian, 2026-12-19): it goes out.
  it('apagada, se va con su fundido y queda en silencio', async () => {
    const tasa = 22050;
    const ctx = new OfflineAudioContext(1, tasa * 8, tasa);
    const salida = { ctx, salida: ctx.destination } as unknown as SalidaDeAudio;
    // Only the static: crackles and whistles would make the two windows hard to compare.
    const radio = tocarRadio(salida, []);
    void ctx.suspend(3.5).then(() => {
      radio.apagar(0.8);
      void ctx.resume();
    });
    const audio = await ctx.startRendering();

    // Two whole cycles of the 0.7 Hz sway, so it does not tilt the level.
    const antes = rms(audio, 0.6, 0.6 + 2 / 0.7);
    // Past its 0.8 s fade, nothing is left.
    const despues = rms(audio, 4.5, 7.5);
    expect(antes).toBeGreaterThan(0);
    expect(despues).toBe(0);
  });
});
