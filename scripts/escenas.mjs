// Captures every scene of the game in one go, to look at them together after a visual change: what
// broke in a screen nobody opened shows up here. It does not judge: whoever runs it looks.
//
//   npm start                                  the dev server, in another terminal
//   npm run escenas                            every scene, desktop and phone
//   npm run escenas -- cine planeta            only the scenes whose id starts with one of these
//   npm run escenas -- --tamano ultra          another size (escritorio, ventana, celular, ultra)
//   npm run escenas -- --base http://localhost:4300/ --salida pruebas/antes
//   npm run escenas -- --lista                 the ids, without opening anything
//
// Leaves one image per scene and size, one sheet per group and an index.html in `pruebas/escenas`,
// which git ignores. It fails if a scene did not open, or if the page threw an error.
//
// The moments come from URLs that only answer in development (`?prologo=`, `?lore=`), so it runs
// against the dev server and not against the published site.
import { mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

export const TAMANOS = {
  escritorio: { width: 1920, height: 1055 },
  // The smallest desktop window the journey has to fit without scrolling.
  ventana: { width: 1663, height: 875 },
  celular: { width: 390, height: 844 },
  ultra: { width: 3396, height: 1355 },
};

/** Pages of each chapter of the journey, from chapter 1. */
export const PAGINAS = [7, 3, 3, 2, 2, 3, 6, 4, 2, 3, 1];

/**
 * The frame of each cinematic where its world object is already on screen; 13 is the revelation,
 * 14 and 15 the epilogue.
 */
const CUADROS = [
  'guardar',
  'red',
  'rastro',
  'balanza',
  'marcador-suspenso',
  'cruce',
  'borde-salida',
  'puente',
  'pintado',
  'calma',
  'zone-se-apaga',
  'regreso',
  'nave4-entra',
  'sol-puerta',
  'ventana-signal',
];

const PARTIDA = {
  v: 4,
  establecidos: [],
  cinematicas: [],
  prologo: false,
  punto: null,
  viaje: null,
};
/** Past the prologue, so `?nivel=` opens its page on the journey. */
const EN_EL_VIAJE = { ...PARTIDA, prologo: true, punto: { lugar: 'viaje' } };
/** Left halfway through the prologue: entering goes straight on, without the hill. */
const EN_EL_PROLOGO = { ...PARTIDA, punto: { lugar: 'prologo', linea: 'anom-manual' } };

/** The choice on Angie's planet does not listen before this, and a synthetic click does not close it. */
const AVISO_MS = 6500;
/** How long to keep waiting for a scene that is not there yet, and for its entrance to end. */
const LLEGA_TARDE_MS = 20000;
const ASIENTA_MS = 1500;

/** Every page of those chapters solved, as the saved game writes it. */
function resueltas(paginas) {
  return paginas.flatMap((cuantas, c) => Array.from({ length: cuantas }, (_, p) => `${c}/${p}`));
}

/** The story already told: entering opens its last frame, and from there the workshop. */
const EN_EL_FIN = {
  ...EN_EL_VIAJE,
  establecidos: resueltas(PAGINAS),
  viaje: { concepto: PAGINAS.length, pagina: 0 },
  compradas: ['estela-arcoiris', 'calco-papas', 'antena-molinete', 'estela-burbujas'],
  equipo: [
    { estela: 'estela-arcoiris', antena: 'antena-molinete' },
    { calco: 'calco-papas' },
    { estela: 'estela-burbujas' },
  ],
};

/**
 * What a hand could have built by chapter 3: a hill, a lake with its bridge, two houses and some
 * plants. As `Construido` in `lo-construido.ts`, three samples per degree.
 */
const loma = (i, centro, ancho) => Math.exp(-(((i - centro) / ancho) ** 2));
const CONSTRUIDO = {
  terreno: Array.from({ length: 1080 }, (_, i) =>
    Math.round(150 * loma(i, 215, 13) - 66 * loma(i, 292, 15)),
  ),
  camino: Array.from({ length: 90 }, (_, k) => 246 + k),
  casas: [
    { c: 252, ancho: 110, pisos: 2, estilo: 'gema' },
    { c: 335, ancho: 130, pisos: 1, estilo: 'hongo' },
  ],
  semillas: [186, 192, 199, 208, 236, 265, 355, 362, 370, 379],
};

const dosCifras = (n) => String(n).padStart(2, '0');
const prologo = (linea, espera, ver = '.prologo') => ({
  id: `prologo-${linea}`,
  url: `?prologo=${linea}`,
  partida: EN_EL_PROLOGO,
  aviso: true,
  espera,
  ver,
});

/**
 * Every scene: `url` from the base, `partida` saved before it opens, `aviso` if the choice on Angie's
 * planet comes first (the adventure is taken), `espera` until it has settled, `toca` a button to press after that,
 * or several in order, `sostiene` a key to hold for so long, and `ver`, what has to be on screen.
 */
export const ESCENAS = [
  { id: 'inicio-aviso', url: '', espera: AVISO_MS, ver: 'app-aviso-auriculares' },
  { id: 'inicio-colina', url: '', aviso: true, espera: 24000, ver: '.ini__angie' },
  ...[3000, 12000, 20000, 28000, 38000].map((ms) => ({
    id: `lore-${dosCifras(ms / 1000)}s`,
    url: `?lore=${ms}&quieto`,
    espera: 3000,
    ver: '.lore',
  })),
  prologo('casa-volver', 2500),
  prologo('anom-rxjs', 2500),
  prologo('anom-dupliquen', 6000),
  prologo('anom-manual', 8000, '.prologo__manual'),
  prologo('dentro-vivos', 2500),
  prologo('reclamo-quien-eres', 3000),
  prologo('orden-malinterpretado', 3000),
  prologo('leccion-arbol', 8000, '.prologo__manual'),
  ...CUADROS.map((beat, i) => ({
    id: `cine-${dosCifras(i + 1)}`,
    url: `cine/${i + 1}?cuadro=${beat}`,
    espera: 2500,
    ver: '.cine',
  })),
  ...PAGINAS.flatMap((cuantas, i) =>
    Array.from({ length: cuantas }, (_, p) => ({
      id: `pagina-${dosCifras(i + 1)}-${p + 1}`,
      url: `?nivel=${i + 1}&sub-nivel=${p + 1}`,
      partida: EN_EL_VIAJE,
      aviso: true,
      espera: 4500,
      ver: '.prologo__manual--viaje app-manipulable-system',
    })),
  ),
  ...[
    'salir',
    'destapar',
    'deshollinar',
    'desayunar',
    'cosechar',
    'plantar',
    'regar',
    'comer',
    'siesta',
    'escuchar',
    'atardecer',
    'mirar',
    'arropar',
    'dormir',
  ].map((accion) => ({
    id: `planeta-${accion}`,
    url: `planeta?desde=${accion}`,
    espera: 3500,
    ver: '.pl__escena',
  })),
  { id: 'planeta-lluvia', url: 'planeta?llueve', espera: 6000, ver: '.pl__escena' },
  { id: 'planeta-nieve', url: 'planeta?nieva&navidad', espera: 9000, ver: '.pl__escena' },
  // The base, when a chapter with a building closes: from its last page, already solved.
  ...[1, 2, 3].map((capitulo) => ({
    id: `base-${capitulo}`,
    url: `?nivel=${capitulo}&sub-nivel=${PAGINAS[capitulo - 1]}`,
    partida: {
      ...EN_EL_VIAJE,
      establecidos: resueltas(PAGINAS.slice(0, capitulo)),
      viajes: [2, 3].slice(0, capitulo - 1),
    },
    aviso: true,
    espera: 4500,
    toca: 'button:has-text("Seguir el viaje")',
    ver: '.base',
  })),
  // The base of chapter 3 with what was built by hand, and where it is built: the one of who has just
  // got the first tools, and the one of who comes back with everything already up.
  ...[
    ['base-construida', '.base', []],
    ['construir-algo', '.construir', ['.base__construir']],
  ].map(([id, ver, despues]) => ({
    id,
    url: `?nivel=3&sub-nivel=${PAGINAS[2]}`,
    partida: {
      ...EN_EL_VIAJE,
      establecidos: resueltas(PAGINAS.slice(0, 3)),
      viajes: [2, 3],
      construido: CONSTRUIDO,
    },
    aviso: true,
    espera: 4500,
    toca: ['button:has-text("Seguir el viaje")', ...despues],
    ver,
  })),
  {
    id: 'construir-vacio',
    url: 'vuelo/2',
    espera: 4000,
    toca: '.base__construir',
    ver: '.construir',
  },
  // The trip that leaves from the base: the ship just handed over, and out in space.
  ...[2, 3, 4].flatMap((capitulo) => [
    { id: `vuelo-${capitulo}-base`, url: `vuelo/${capitulo}`, espera: 6000, ver: '.vuelo' },
    {
      id: `vuelo-${capitulo}-viaje`,
      url: `vuelo/${capitulo}`,
      // The seven parts of the treasury take longer to come down, and the ship is not theirs before.
      espera: capitulo === 2 ? 9000 : 6000,
      sostiene: { tecla: 'ArrowUp', ms: 3000 },
      ver: '.vuelo__saltar',
    },
  ]),
  { id: 'taller-fin', url: '', partida: EN_EL_FIN, aviso: true, espera: 5000, ver: '.cine' },
  {
    id: 'taller-abierto',
    url: '',
    partida: EN_EL_FIN,
    aviso: true,
    espera: 5000,
    toca: '.cine__acciones button:has-text("El taller")',
    ver: '.taller',
  },
  { id: 'practica-carrito', url: 'practica/carrito', espera: 2000, ver: 'app-cart-example' },
];

export const grupoDe = (id) => id.split('-')[0];

/** The scenes whose id starts with one of the filters, or all of them. Throws on a filter that hits nothing. */
export function elegir(filtros, escenas = ESCENAS) {
  for (const f of filtros) {
    if (!escenas.some((e) => e.id.startsWith(f))) {
      throw new Error(`Ninguna escena empieza con «${f}». Con --lista se ven todas.`);
    }
  }
  return filtros.length ? escenas.filter((e) => filtros.some((f) => e.id.startsWith(f))) : escenas;
}

export function leerOpciones(args) {
  const o = {
    base: 'http://localhost:4200/',
    salida: 'pruebas/escenas',
    tamanos: ['escritorio', 'celular'],
    lista: false,
    filtros: [],
  };
  for (let i = 0; i < args.length; i++) {
    const valor = () => {
      const v = args[++i];
      if (!v || v.startsWith('--')) throw new Error(`Falta el valor de ${args[i - 1]}.`);
      return v;
    };
    if (args[i] === '--base') o.base = valor().replace(/\/?$/, '/');
    else if (args[i] === '--salida') o.salida = valor();
    else if (args[i] === '--tamano') o.tamanos = valor().split(',');
    else if (args[i] === '--lista') o.lista = true;
    else if (args[i].startsWith('--')) throw new Error(`No conozco ${args[i]}.`);
    else o.filtros.push(args[i]);
  }
  const raro = o.tamanos.find((t) => !TAMANOS[t]);
  if (raro) throw new Error(`No hay tamaño «${raro}»: ${Object.keys(TAMANOS).join(', ')}.`);
  return o;
}

/** The sheet: every capture of a group side by side with its id, marked if it failed. */
export function paginaDeHoja(titulo, capturas) {
  const celdas = capturas
    .map(
      ({ archivo, id, fallas }) =>
        `<figure class="${fallas.length ? 'mal' : ''}"><a href="${archivo}"><img src="${archivo}" alt=""></a>` +
        `<figcaption>${id}${fallas.length ? ' · FALLÓ' : ''}</figcaption></figure>`,
    )
    .join('\n');
  return `<!doctype html><meta charset="utf-8"><title>${titulo}</title><style>
body{margin:16px;background:#1b1b1f;color:#eee;font:14px system-ui}
main{display:flex;flex-wrap:wrap;gap:12px}figure{margin:0}
img{display:block;height:300px}figcaption{padding:4px 0}
.mal img{outline:4px solid #ff5a4a}.mal figcaption{color:#ff8a7a}
</style><h1>${titulo}</h1><main>\n${celdas}\n</main>\n`;
}

async function capturar(navegador, escena, tamano, o) {
  const id = `${escena.id}-${tamano}`;
  const archivo = `${id}.jpg`;
  const fallas = [];
  const contexto = await navegador.newContext({
    viewport: TAMANOS[tamano],
    hasTouch: tamano === 'celular',
    isMobile: tamano === 'celular',
  });
  try {
    await contexto.addInitScript(
      (partida) => {
        localStorage.setItem('signals-sonido', 'no');
        if (partida) localStorage.setItem('signals-cuaderno', partida);
      },
      escena.partida && JSON.stringify(escena.partida),
    );
    const pagina = await contexto.newPage();
    pagina.on('pageerror', (e) => fallas.push(`error de la página: ${e.message}`));
    await pagina.goto(o.base + escena.url, { waitUntil: 'load' });
    if (escena.aviso) {
      await pagina.waitForTimeout(AVISO_MS);
      await pagina.locator('.aa__item').first().click({ timeout: 5000 });
    }
    await pagina.waitForTimeout(escena.espera);
    for (const boton of [escena.toca ?? []].flat()) {
      await pagina.locator(boton).click({ timeout: 5000 });
      await pagina.waitForTimeout(escena.espera);
    }
    if (escena.sostiene) {
      await pagina.keyboard.down(escena.sostiene.tecla);
      await pagina.waitForTimeout(escena.sostiene.ms);
      await pagina.keyboard.up(escena.sostiene.tecla);
    }
    const visible = pagina.locator(escena.ver).first();
    if (!(await visible.isVisible())) {
      // A busy machine is late, not broken: only what never comes is a failure.
      const llego = await visible.waitFor({ timeout: LLEGA_TARDE_MS }).then(
        () => true,
        () => false,
      );
      if (llego) await pagina.waitForTimeout(ASIENTA_MS);
      else fallas.push(`no se ve ${escena.ver}`);
    }
    await pagina.screenshot({ path: join(o.salida, archivo), type: 'jpeg', quality: 85 });
  } catch (e) {
    fallas.push(e.message.split('\n')[0]);
  } finally {
    await contexto.close();
  }
  return { id, archivo, grupo: grupoDe(escena.id), tamano, fallas };
}

async function principal() {
  const o = leerOpciones(process.argv.slice(2));
  const escenas = elegir(o.filtros);
  if (o.lista) return console.log(escenas.map((e) => e.id).join('\n'));

  const responde = await fetch(o.base).then(
    (r) => r.ok,
    () => false,
  );
  if (!responde) throw new Error(`${o.base} no responde. ¿Está corriendo «npm start»?`);

  const { chromium } = await import('playwright');
  o.salida = resolve(o.salida);
  mkdirSync(o.salida, { recursive: true });
  const pendientes = o.tamanos.flatMap((t) => escenas.map((e) => [e, t]));
  const total = pendientes.length;
  const capturas = [];
  const navegador = await chromium.launch();
  try {
    // More at once and the animations fall behind their waits.
    const obrero = async () => {
      for (let tarea = pendientes.shift(); tarea; tarea = pendientes.shift()) {
        const c = await capturar(navegador, ...tarea, o);
        capturas.push(c);
        console.log(
          `${capturas.length}/${total} ${c.id}${c.fallas.length ? ` · FALLÓ: ${c.fallas.join(' · ')}` : ''}`,
        );
      }
    };
    await Promise.all(Array.from({ length: 4 }, obrero));

    const orden = new Map(escenas.map((e, i) => [e.id, i]));
    capturas.sort(
      (a, b) =>
        orden.get(a.id.slice(0, -a.tamano.length - 1)) -
        orden.get(b.id.slice(0, -b.tamano.length - 1)),
    );
    writeFileSync(join(o.salida, 'index.html'), paginaDeHoja('Escenas', capturas));
    const hoja = await navegador.newPage({ viewport: { width: 1900, height: 200 } });
    for (const clave of new Set(capturas.map((c) => `${c.grupo}-${c.tamano}`))) {
      const suyas = capturas.filter((c) => `${c.grupo}-${c.tamano}` === clave);
      const temporal = join(o.salida, `hoja-${clave}.html`);
      writeFileSync(temporal, paginaDeHoja(clave, suyas));
      await hoja.goto(`file:///${temporal.replaceAll('\\', '/')}`);
      await hoja.screenshot({
        path: join(o.salida, `hoja-${clave}.jpg`),
        type: 'jpeg',
        quality: 85,
        fullPage: true,
      });
      rmSync(temporal);
    }
  } finally {
    await navegador.close();
  }
  const malas = capturas.filter((c) => c.fallas.length);
  console.log(`\n${total - malas.length} de ${total} bien. Mirar: ${join(o.salida, 'index.html')}`);
  if (malas.length) process.exitCode = 1;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === resolve(process.argv[1])) {
  principal().catch((e) => {
    console.error(e.message);
    process.exitCode = 1;
  });
}
