import {
  CLAVE_EFECTOS,
  CLAVE_SONIDO,
  crearSonido,
  leerPreferencia,
  MUSICA_BAJO_LA_VOZ,
  PERFILES,
  planDeBlips,
} from './sonido';

/** Un parámetro de audio que acepta las rampas sin hacer nada; anota adónde se lo lleva. */
function parametro(): AudioParam & { metas: { valor: number; desde: number }[] } {
  const p = {
    value: 0,
    metas: [] as { valor: number; desde: number }[],
    setValueAtTime: () => p,
    linearRampToValueAtTime: () => p,
    exponentialRampToValueAtTime: () => p,
    setTargetAtTime: (valor: number, desde: number) => {
      p.metas.push({ valor, desde });
      return p;
    },
    cancelScheduledValues: () => {
      p.metas.length = 0;
      return p;
    },
  };
  return p as unknown as AudioParam & { metas: { valor: number; desde: number }[] };
}

/** Lo justo de un AudioContext para contar qué se agendó, sin tocar hardware. */
class ContextoFalso {
  state: AudioContextState = 'suspended';
  currentTime = 0;
  destination = { connect: () => undefined } as unknown as AudioDestinationNode;
  osciladores: {
    hz: number;
    paradas: number;
  }[] = [];
  resumidas = 0;
  suspendidas = 0;

  private nodo() {
    return { connect: (destino: unknown) => destino, gain: parametro() };
  }
  createGain() {
    return this.nodo() as unknown as GainNode;
  }
  createDynamicsCompressor() {
    return this.nodo() as unknown as DynamicsCompressorNode;
  }
  createOscillator() {
    const registro = { hz: 0, paradas: 0 };
    this.osciladores.push(registro);
    const frecuencia = parametro();
    frecuencia.setValueAtTime = ((hz: number) => {
      registro.hz = hz;
      return frecuencia;
    }) as AudioParam['setValueAtTime'];
    return {
      type: 'sine',
      frequency: frecuencia,
      connect: (destino: unknown) => destino,
      start: () => undefined,
      stop: () => {
        registro.paradas++;
      },
      onended: null,
    } as unknown as OscillatorNode;
  }
  grabaciones: {
    segundos: number;
    paradas: number;
  }[] = [];
  createBufferSource() {
    const fuente = {
      buffer: null as {
        duration: number;
      } | null,
      connect: (destino: unknown) => destino,
      start: () => this.grabaciones.push(registro),
      stop: () => {
        registro.paradas++;
      },
      onended: null,
    };
    const registro = {
      get segundos() {
        return fuente.buffer?.duration ?? 0;
      },
      paradas: 0,
    };
    return fuente as unknown as AudioBufferSourceNode;
  }
  /** Los bytes falsos dicen cuánto dura la grabación: un byte por segundo. */
  decodeAudioData(bytes: ArrayBuffer) {
    return Promise.resolve({ duration: bytes.byteLength } as AudioBuffer);
  }
  resume() {
    this.resumidas++;
    this.state = 'running';
    return Promise.resolve();
  }
  suspend() {
    this.suspendidas++;
    this.state = 'suspended';
    return Promise.resolve();
  }
  close() {
    this.state = 'closed';
    return Promise.resolve();
  }
}

function almacenEnMemoria(inicial: Record<string, string> = {}) {
  const datos = new Map(Object.entries(inicial));
  return {
    datos,
    getItem: (k: string) => datos.get(k) ?? null,
    setItem: (k: string, v: string) => void datos.set(k, v),
  };
}

describe('sonido', () => {
  describe('planDeBlips', () => {
    it('es determinista: la misma frase suena siempre igual', () => {
      const a = planDeBlips('Esto contradice las leyes.', 3000, PERFILES.cap);
      const b = planDeBlips('Esto contradice las leyes.', 3000, PERFILES.cap);
      expect(a).toEqual(b);
      expect(a.length).toBeGreaterThan(4);
    });

    it('cabe en la ventana de la línea: nunca sigue hablando cuando el texto ya se fue', () => {
      const largo = 'Una frase bastante larga que no entra en tan poco tiempo de pantalla';
      const plan = planDeBlips(largo, 1200, PERFILES.mascota);
      const ultimo = plan[plan.length - 1];
      expect(ultimo.t + ultimo.ms).toBeLessThanOrEqual(1200 * 0.85 + PERFILES.mascota.blip);
    });

    it('una sílaba por grupo de vocales, no una por letra', () => {
      // "a-ho-ra" → tres grupos de vocales.
      expect(planDeBlips('ahora', 2000, PERFILES.naveA).length).toBe(3);
      // "ae" es un solo grupo.
      expect(planDeBlips('ae', 2000, PERFILES.naveA).length).toBe(1);
    });

    it('la pregunta sube al final', () => {
      const afirma = planDeBlips('Es por acá', 2000, PERFILES.naveB);
      const pregunta = planDeBlips('¿Es por acá?', 2000, PERFILES.naveB);
      expect(pregunta[pregunta.length - 1].hz).toBeGreaterThan(afirma[afirma.length - 1].hz);
    });

    it('la puntuación agrega una pausa entre sílabas', () => {
      const corrido = planDeBlips('ya va', 3000, PERFILES.cap);
      const pausado = planDeBlips('ya. va', 3000, PERFILES.cap);
      expect(pausado[1].t).toBeGreaterThan(corrido[1].t);
    });

    it('sin texto o sin ventana no hay nada que decir', () => {
      expect(planDeBlips('', 2000, PERFILES.cap)).toEqual([]);
      expect(planDeBlips('   ', 2000, PERFILES.cap)).toEqual([]);
      expect(planDeBlips('hola', 0, PERFILES.cap)).toEqual([]);
      expect(planDeBlips('¡!', 2000, PERFILES.cap)).toEqual([]);
    });

    it('cada personaje tiene su altura: la exploradora es la más aguda y la voz la más grave', () => {
      const bases = Object.values(PERFILES).map((p) => p.base);
      expect(PERFILES.nave4.base).toBe(Math.max(...bases));
      expect(PERFILES.voz.base).toBe(Math.min(...bases));
    });
  });

  describe('preferencia', () => {
    it('arranca encendido salvo que se haya guardado apagado', () => {
      expect(leerPreferencia(null)).toBe(true);
      expect(leerPreferencia(almacenEnMemoria())).toBe(true);
      expect(leerPreferencia(almacenEnMemoria({ [CLAVE_SONIDO]: '0' }))).toBe(false);
    });

    it('un almacén que tira no apaga el sonido ni rompe', () => {
      const roto = {
        getItem: () => {
          throw new Error('SecurityError');
        },
      };
      expect(leerPreferencia(roto)).toBe(true);
    });
  });

  describe('director', () => {
    it('sin Web Audio todo es silencio y nada tira', () => {
      const s = crearSonido({ crearContexto: () => null, almacen: null, documento: null });
      expect(() => {
        s.desbloquear();
        s.efecto('titulo');
        s.hablar('cap', 'Hola', 1000);
        s.callar();
        s.alternar();
      }).not.toThrow();
      expect(s.disponible()).toBe(false);
      expect(s.salida()).toBeNull();
    });

    it('si crear el contexto tira, queda en silencio para siempre en vez de reintentar', () => {
      let intentos = 0;
      const s = crearSonido({
        crearContexto: () => {
          intentos++;
          throw new Error('NotAllowedError');
        },
        documento: null,
      });
      s.desbloquear();
      s.desbloquear();
      expect(s.disponible()).toBe(false);
      expect(intentos).toBe(1);
    });

    it('antes del primer gesto no agenda nada: lo pedido se descarta, no se acumula', () => {
      const ctx = new ContextoFalso();
      const s = crearSonido({
        crearContexto: () => ctx as unknown as AudioContext,
        documento: null,
      });
      s.hablar('naveA', 'Estamos vivos', 2000);
      s.efecto('titulo');
      expect(ctx.osciladores.length).toBe(0);
    });

    it('después del gesto habla con un blip por sílaba', () => {
      const ctx = new ContextoFalso();
      const s = crearSonido({
        crearContexto: () => ctx as unknown as AudioContext,
        documento: null,
      });
      s.desbloquear();
      expect(ctx.resumidas).toBe(1);
      s.hablar('naveA', 'ahora', 2000);
      expect(ctx.osciladores.length).toBe(3);
    });

    it('callar no agranda el tope de voces a la vez', () => {
      const ctx = new ContextoFalso();
      const nodos: OscillatorNode[] = [];
      const crear = ctx.createOscillator.bind(ctx);
      ctx.createOscillator = () => {
        const osc = crear();
        nodos.push(osc);
        return osc;
      };
      const s = crearSonido({
        crearContexto: () => ctx as unknown as AudioContext,
        documento: null,
      });
      const cuantasEntran = () => {
        const antes = nodos.length;
        for (let i = 0; i < 200; i++) s.efecto('toque');
        return nodos.length - antes;
      };
      s.desbloquear();
      const tope = cuantasEntran();
      expect(tope).toBeGreaterThan(0);

      s.callar();
      // The browser reports the end of a stopped oscillator later, when nobody counts it anymore.
      for (const osc of nodos) osc.onended?.(new Event('ended'));
      expect(cuantasEntran()).toBe(tope);
    });

    it('apagarlo guarda la preferencia, corta lo agendado y ya no suena', () => {
      const ctx = new ContextoFalso();
      const almacen = almacenEnMemoria();
      const s = crearSonido({
        crearContexto: () => ctx as unknown as AudioContext,
        almacen,
        documento: null,
      });
      s.desbloquear();
      s.hablar('cap', 'Esto contradice las leyes', 3000);
      const agendados = ctx.osciladores.length;
      expect(agendados).toBeGreaterThan(0);

      const avisos: boolean[] = [];
      s.alCambiar((activo) => avisos.push(activo));
      expect(s.alternar(false)).toBe(false);
      expect(almacen.datos.get(CLAVE_SONIDO)).toBe('0');
      expect(ctx.osciladores.every((o) => o.paradas > 0)).toBe(true);
      expect(avisos).toEqual([false]);

      s.hablar('cap', 'Otra vez', 3000);
      expect(ctx.osciladores.length).toBe(agendados);
    });

    it('apagar los efectos calla su bus y guarda la preferencia; las voces siguen', () => {
      const ctx = new ContextoFalso();
      const almacen = almacenEnMemoria();
      const s = crearSonido({
        crearContexto: () => ctx as unknown as AudioContext,
        almacen,
        documento: null,
      });
      s.desbloquear();
      const bus = s.salidaDeEfectos()!.salida as GainNode;
      expect(bus.gain.value).toBe(1);

      expect(s.alternarEfectos()).toBe(false);
      expect(almacen.datos.get(CLAVE_EFECTOS)).toBe('0');
      expect(bus.gain.value).toBe(0);
      expect(s.activo(), 'the sound switch stays as it was').toBe(true);

      s.efecto('toque');
      expect(ctx.osciladores.length, 'no synthesized effect').toBe(0);
      s.hablar('naveA', 'ahora', 2000);
      expect(ctx.osciladores.length, 'the voice still speaks').toBe(3);
    });

    it('con los efectos guardados en apagado, su bus nace callado', () => {
      const ctx = new ContextoFalso();
      const s = crearSonido({
        crearContexto: () => ctx as unknown as AudioContext,
        almacen: almacenEnMemoria({ [CLAVE_EFECTOS]: '0' }),
        documento: null,
      });
      s.desbloquear();
      expect(s.efectosActivos()).toBe(false);
      expect((s.salidaDeEfectos()!.salida as GainNode).gain.value).toBe(0);
    });

    it('con la preferencia guardada en apagado arranca callado', () => {
      const ctx = new ContextoFalso();
      const s = crearSonido({
        crearContexto: () => ctx as unknown as AudioContext,
        almacen: almacenEnMemoria({ [CLAVE_SONIDO]: '0' }),
        documento: null,
      });
      s.desbloquear();
      s.efecto('titulo');
      expect(s.activo()).toBe(false);
      expect(ctx.osciladores.length).toBe(0);
    });

    it('se congela con la pestaña oculta y vuelve al mostrarse', () => {
      const ctx = new ContextoFalso();
      const escuchas = new Map<string, EventListener>();
      const documento = {
        visibilityState: 'visible' as DocumentVisibilityState,
        addEventListener: (tipo: string, fn: EventListener) => void escuchas.set(tipo, fn),
        removeEventListener: (tipo: string) => void escuchas.delete(tipo),
      };
      const s = crearSonido({ crearContexto: () => ctx as unknown as AudioContext, documento });

      escuchas.get('pointerdown')!(new Event('pointerdown'));
      expect(ctx.resumidas).toBe(1);

      documento.visibilityState = 'hidden';
      escuchas.get('visibilitychange')!(new Event('visibilitychange'));
      expect(ctx.suspendidas).toBe(1);

      documento.visibilityState = 'visible';
      escuchas.get('visibilitychange')!(new Event('visibilitychange'));
      expect(ctx.resumidas).toBe(2);

      s.destruir();
      expect(escuchas.size).toBe(0);
      expect(ctx.state).toBe('closed');
    });

    it('sigue sonando con la pestaña oculta mientras alguien lo pide', () => {
      const ctx = new ContextoFalso();
      const escuchas = new Map<string, EventListener>();
      const documento = {
        visibilityState: 'visible' as DocumentVisibilityState,
        addEventListener: (tipo: string, fn: EventListener) => void escuchas.set(tipo, fn),
        removeEventListener: (tipo: string) => void escuchas.delete(tipo),
      };
      const s = crearSonido({ crearContexto: () => ctx as unknown as AudioContext, documento });
      escuchas.get('pointerdown')!(new Event('pointerdown'));
      const ocultar = (): void => {
        documento.visibilityState = 'hidden';
        escuchas.get('visibilitychange')!(new Event('visibilitychange'));
      };

      const soltar = s.seguirConLaPestanaOculta();
      ocultar();
      expect(ctx.suspendidas).toBe(0);

      // Released while the tab is still hidden: it goes silent then, not when the tab comes back.
      soltar();
      expect(ctx.suspendidas).toBe(1);
      soltar();
      expect(ctx.suspendidas).toBe(1);

      documento.visibilityState = 'visible';
      escuchas.get('visibilitychange')!(new Event('visibilitychange'));
      s.seguirConLaPestanaOculta()();
      ocultar();
      expect(ctx.suspendidas).toBe(2);
      s.destruir();
    });

    describe('voces grabadas', () => {
      /** Espera a que se resuelvan las promesas de bajar y decodificar. */
      const asentar = () => new Promise((r) => setTimeout(r));

      function conGrabaciones(almacen = almacenEnMemoria()) {
        const ctx = new ContextoFalso();
        const pedidas: string[] = [];
        const s = crearSonido({
          crearContexto: () => ctx as unknown as AudioContext,
          almacen,
          documento: null,
          traer: (ruta) => {
            pedidas.push(ruta);
            if (ruta.includes('rota')) return Promise.reject(new Error('404'));
            return Promise.resolve(new ArrayBuffer(2));
          },
        });
        return { ctx, s, pedidas };
      }

      it('the music ducks under a recorded voice and comes back when it ends', async () => {
        const { ctx, s } = conGrabaciones();
        s.precargar(['voces/a.mp3']);
        s.desbloquear();
        await asentar();
        const bus = s.salidaDeMusica()!.salida as GainNode;
        const metas = (bus.gain as unknown as { metas: { valor: number; desde: number }[] }).metas;
        ctx.currentTime = 10;
        s.decirGrabada('voces/a.mp3');
        // Down at once, at least 11 dB…
        expect(metas[0]).toEqual({ valor: MUSICA_BAJO_LA_VOZ, desde: 10 });
        expect(20 * Math.log10(MUSICA_BAJO_LA_VOZ)).toBeLessThanOrEqual(-11);
        // …and back up when the two seconds of voice are over, not before.
        expect(metas[1].valor).toBe(1);
        expect(metas[1].desde).toBeCloseTo(12.02, 5);
      });

      it('a voice cut short lets the music back up from that moment', async () => {
        const { ctx, s } = conGrabaciones();
        s.precargar(['voces/a.mp3']);
        s.desbloquear();
        await asentar();
        const bus = s.salidaDeMusica()!.salida as GainNode;
        const metas = (bus.gain as unknown as { metas: { valor: number; desde: number }[] }).metas;
        s.decirGrabada('voces/a.mp3');
        ctx.currentTime = 0.5;
        s.callar();
        expect(metas).toEqual([{ valor: 1, desde: 0.5 }]);
      });

      it('con su grabación lista, la línea suena con ella y sin blips', async () => {
        const { ctx, s } = conGrabaciones();
        s.precargar(['voces/a.mp3']);
        s.desbloquear();
        await asentar();
        s.hablar('cap', 'Al fin es hora de volver a casa.', 3000, 'voces/a.mp3');
        expect(ctx.grabaciones.length).toBe(1);
        expect(ctx.osciladores.length).toBe(0);
      });

      it('si todavía no llegó, o no llega nunca, habla con blips', async () => {
        const { ctx, s } = conGrabaciones();
        s.desbloquear();
        s.precargar(['voces/a.mp3', 'voces/rota.mp3']);
        s.hablar('cap', 'ahora', 3000, 'voces/a.mp3');
        await asentar();
        s.hablar('cap', 'ahora', 3000, 'voces/rota.mp3');
        expect(ctx.grabaciones.length).toBe(0);
        expect(ctx.osciladores.length).toBe(6);
      });

      it('una grabación que no entra en la ventana (a otra velocidad) cede a los blips', async () => {
        const { ctx, s } = conGrabaciones();
        s.precargar(['voces/a.mp3']);
        s.desbloquear();
        await asentar();
        s.hablar('cap', 'ahora', 1000, 'voces/a.mp3');
        expect(ctx.grabaciones.length).toBe(0);
        expect(ctx.osciladores.length).toBe(3);
      });

      it('con el sonido apagado no baja nada; al prenderlo, sí', () => {
        const { s, pedidas } = conGrabaciones(almacenEnMemoria({ [CLAVE_SONIDO]: '0' }));
        s.precargar(['voces/a.mp3']);
        expect(pedidas).toEqual([]);
        s.alternar(true);
        expect(pedidas).toEqual(['voces/a.mp3']);
        s.precargar(['voces/a.mp3']);
        expect(pedidas).toEqual(['voces/a.mp3']);
      });

      it('decirGrabada toca solo la grabación, también si llega después de pedirla', async () => {
        const { ctx, s } = conGrabaciones();
        s.desbloquear();
        s.decirGrabada('voces/a.mp3');
        expect(ctx.grabaciones.length).toBe(0);
        await asentar();
        expect(ctx.grabaciones.length).toBe(1);
        s.decirGrabada('voces/a.mp3');
        expect(ctx.grabaciones.length).toBe(2);
        expect(ctx.grabaciones[0].paradas).toBe(1);
        expect(ctx.osciladores.length).toBe(0);
      });

      it('decirGrabada no suena tarde si antes se pidió callar, ni sin grabación', async () => {
        const { ctx, s } = conGrabaciones();
        s.desbloquear();
        s.decirGrabada('voces/a.mp3');
        s.decirGrabada(null);
        s.decirGrabada('voces/rota.mp3');
        await asentar();
        expect(ctx.grabaciones.length).toBe(0);
        expect(ctx.osciladores.length).toBe(0);
      });

      it('callar corta la grabación que está sonando', async () => {
        const { ctx, s } = conGrabaciones();
        s.precargar(['voces/a.mp3']);
        s.desbloquear();
        await asentar();
        s.hablar('mascota', 'El caos es orden.', 3000, 'voces/a.mp3');
        s.callar();
        expect(ctx.grabaciones[0].paradas).toBe(1);
      });
    });

    it('un contexto cerrado por el navegador deja de agendar sin tirar', () => {
      const ctx = new ContextoFalso();
      const s = crearSonido({
        crearContexto: () => ctx as unknown as AudioContext,
        documento: null,
      });
      s.desbloquear();
      ctx.state = 'closed';
      expect(() => s.hablar('mascota', 'El caos es orden', 2000)).not.toThrow();
      expect(ctx.osciladores.length).toBe(0);
    });
  });
});
