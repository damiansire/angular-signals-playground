import { enLaOtraVersion } from './idioma';

describe('the link to the other language', () => {
  const sitio = 'https://damiansire.github.io/angular-signals-playground/';

  it('goes from the Spanish root to the same address under en/', () => {
    expect(enLaOtraVersion(sitio, `${sitio}music?llueve`, 'en/')).toBe(`${sitio}en/music?llueve`);
    expect(enLaOtraVersion(sitio, sitio, 'en/')).toBe(`${sitio}en/`);
  });

  it('comes back from en/ to the same address at the root', () => {
    const en = `${sitio}en/`;
    expect(enLaOtraVersion(en, `${en}cine/3#arriba`, '../')).toBe(`${sitio}cine/3#arriba`);
    expect(enLaOtraVersion(en, en, '../')).toBe(sitio);
  });

  it('works the same on a local server, at the root of the domain', () => {
    expect(enLaOtraVersion('http://localhost:4200/', 'http://localhost:4200/play', 'en/')).toBe(
      'http://localhost:4200/en/play',
    );
  });
});
