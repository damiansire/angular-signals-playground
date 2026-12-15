import { VIGENCIA_DEL_VUELO_MS, VueloDeLaNave } from './vuelo-de-la-nave';

describe('VueloDeLaNave', () => {
  let vuelo: VueloDeLaNave;

  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date(2026, 10, 11));
    vuelo = new VueloDeLaNave();
  });
  afterEach(() => vi.useRealTimers());

  it('sin despegue, la nave de la página nueva ya está en su lugar', () => {
    expect(vuelo.llegaVolando()).toBe(false);
  });

  it('despega la escena anotada y la página siguiente la recibe una sola vez', async () => {
    const despegue = vi.fn().mockName('despegue').mockResolvedValue(undefined);
    vuelo.alDespegar(despegue);
    await vuelo.despegar();
    expect(despegue).toHaveBeenCalledTimes(1);
    expect(vuelo.llegaVolando()).toBe(true);
    expect(vuelo.llegaVolando()).toBe(false);
  });

  it('avisa que está volando mientras dura el despegue, venga de donde venga', async () => {
    let salir: () => void = () => undefined;
    vuelo.alDespegar(() => new Promise<void>((ok) => (salir = ok)));
    const despegue = vuelo.despegar();
    expect(vuelo.volando()).toBe(true);
    salir();
    await despegue;
    expect(vuelo.volando()).toBe(false);
  });

  it('una página que tarda demasiado en montarse ya no la espera', async () => {
    await vuelo.despegar();
    vi.advanceTimersByTime(VIGENCIA_DEL_VUELO_MS + 1);
    expect(vuelo.llegaVolando()).toBe(false);
  });

  it('una escena que se desmonta suelta su despegue, pero no el de la que llegó después', async () => {
    const vieja = vi.fn().mockName('vieja').mockResolvedValue(undefined);
    const nueva = vi.fn().mockName('nueva').mockResolvedValue(undefined);
    const soltarVieja = vuelo.alDespegar(vieja);
    vuelo.alDespegar(nueva);
    soltarVieja();
    await vuelo.despegar();
    expect(vieja).not.toHaveBeenCalled();
    expect(nueva).toHaveBeenCalledTimes(1);
  });
});
