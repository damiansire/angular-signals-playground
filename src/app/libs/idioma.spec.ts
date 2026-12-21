import { enLaOtraVersion, idiomaDe, OTRO_IDIOMA } from './idioma';

describe('the link to the other language', () => {
  const sitio = 'https://damiansire.github.io/angular-signals-playground/';

  it('goes from the Spanish root to the same address under en/', () => {
    expect(enLaOtraVersion(sitio, `${sitio}music?llueve`, 'es')).toBe(`${sitio}en/music?llueve`);
    expect(enLaOtraVersion(sitio, sitio, 'es')).toBe(`${sitio}en/`);
  });

  it('comes back from en/ to the same address at the root', () => {
    const en = `${sitio}en/`;
    expect(enLaOtraVersion(en, `${en}cine/3#arriba`, 'en')).toBe(`${sitio}cine/3#arriba`);
    expect(enLaOtraVersion(en, en, 'en')).toBe(sitio);
  });

  it('works the same on a local server, at the root of the domain', () => {
    expect(enLaOtraVersion('http://localhost:4200/', 'http://localhost:4200/play', 'es')).toBe(
      'http://localhost:4200/en/play',
    );
  });

  it('knows the language of each build by its locale', () => {
    expect(idiomaDe('es')).toBe('es');
    expect(idiomaDe('en-US')).toBe('en');
    expect(OTRO_IDIOMA[idiomaDe('en')].idioma).toBe('es');
  });
});
