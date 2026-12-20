import { tocarEnLinea, type PistaEnLinea } from './musica-grabada';

const PISTA: PistaEnLinea = { direccion: 'https://afuera/tema.webm', desde: 180, volumen: 0.3 };

/** An `<audio>` that never touches the network, with what was asked of it in plain sight. */
function audioFalso(play: () => Promise<void> = () => Promise.resolve()) {
  const audio = Object.assign(new EventTarget(), {
    src: '',
    crossOrigin: null as string | null,
    loop: false,
    currentTime: 0,
    play: vi.fn(play),
    pause: vi.fn(),
    load: vi.fn(),
    removeAttribute: vi.fn(() => void (audio.src = '')),
  });
  return audio;
}

function contextoFalso() {
  const gain = {
    value: 0,
    setValueAtTime: vi.fn(),
    linearRampToValueAtTime: vi.fn(),
    cancelScheduledValues: vi.fn(),
  };
  const ctx = Object.assign(new EventTarget(), {
    state: 'running',
    currentTime: 0,
    createGain: () => ({ gain, connect: vi.fn(), disconnect: vi.fn() }),
    createMediaElementSource: () => ({ connect: vi.fn() }),
  });
  return { ctx, gain, salida: () => ({ ctx, salida: {} }) as never };
}

describe('tocarEnLinea', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it('empieza en su segundo, pide permiso de origen y entra de a poco cuando suena', () => {
    const { gain, salida } = contextoFalso();
    const audio = audioFalso();
    tocarEnLinea(salida, PISTA, 0.8, vi.fn(), () => audio as never);
    expect(audio).toMatchObject({ src: PISTA.direccion, currentTime: 180, loop: true });
    expect(audio.crossOrigin).toBe('anonymous');
    expect(gain.linearRampToValueAtTime).not.toHaveBeenCalled();
    audio.dispatchEvent(new Event('playing'));
    expect(gain.linearRampToValueAtTime).toHaveBeenCalledWith(0.3, 0.8);
  });

  it('al apagarla baja y después deja de descargar', () => {
    const { salida } = contextoFalso();
    const audio = audioFalso();
    const alFallar = vi.fn();
    const musica = tocarEnLinea(salida, PISTA, 0.8, alFallar, () => audio as never);
    audio.dispatchEvent(new Event('playing'));
    musica.apagar(0.6);
    expect(audio.src).toBe(PISTA.direccion);
    vi.advanceTimersByTime(700);
    expect(audio.src).toBe('');
    expect(audio.load).toHaveBeenCalled();
    vi.advanceTimersByTime(60_000);
    expect(alFallar).not.toHaveBeenCalled();
  });

  it('avisa una sola vez si no llega, si tarda demasiado o si no la dejan sonar', async () => {
    for (const romper of ['error', 'tarda', 'play'] as const) {
      const { salida } = contextoFalso();
      const audio = audioFalso(romper === 'play' ? () => Promise.reject(new Error()) : undefined);
      const alFallar = vi.fn();
      tocarEnLinea(salida, PISTA, 0.8, alFallar, () => audio as never);
      if (romper === 'error') audio.dispatchEvent(new Event('error'));
      await vi.advanceTimersByTimeAsync(romper === 'tarda' ? 12_000 : 0);
      audio.dispatchEvent(new Event('error'));
      await vi.advanceTimersByTimeAsync(20_000);
      expect(alFallar, romper).toHaveBeenCalledTimes(1);
      expect(audio.src, romper).toBe('');
    }
  });

  it('frenarla antes de que empiece no cuenta como que falló', async () => {
    const { salida } = contextoFalso();
    const audio = audioFalso(() => Promise.reject(new DOMException('', 'AbortError')));
    const alFallar = vi.fn();
    tocarEnLinea(salida, PISTA, 0.8, alFallar, () => audio as never);
    await vi.advanceTimersByTimeAsync(100);
    expect(alFallar).not.toHaveBeenCalled();
  });

  it('con la pestaña oculta se frena, y al volver sigue', () => {
    const { ctx, salida } = contextoFalso();
    const audio = audioFalso();
    tocarEnLinea(salida, PISTA, 0.8, vi.fn(), () => audio as never);
    ctx.state = 'suspended';
    ctx.dispatchEvent(new Event('statechange'));
    expect(audio.pause).toHaveBeenCalledTimes(1);
    ctx.state = 'running';
    ctx.dispatchEvent(new Event('statechange'));
    expect(audio.play).toHaveBeenCalledTimes(2);
  });

  it('sin sonido no pide nada, y apagada antes de tiempo no arranca', () => {
    const crear = vi.fn();
    const musica = tocarEnLinea(() => null, PISTA, 0.8, vi.fn(), crear);
    vi.advanceTimersByTime(5000);
    musica.apagar();
    vi.advanceTimersByTime(5000);
    expect(crear).not.toHaveBeenCalled();
  });
});
