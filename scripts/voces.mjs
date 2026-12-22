// Las voces de Gemini de la app: genera public/voces/<grupo>/*.mp3 (prólogo, cinemáticas, hojas
// del viaje y pensamientos de la colina) y el índice que lee la app
// (src/app/integrada-vista/voces-grabadas.ts). Cómo se usa y por qué así: docs/voces.md.
//
//   node scripts/voces.mjs              dice qué falta y cuántos pedidos gastaría (no gasta nada)
//   node scripts/voces.mjs --go         genera lo que falta y reescribe el índice
//   node scripts/voces.mjs --muestras   las líneas de "muestras" con cada acento, en pruebas/voces/
//   node scripts/voces.mjs --indice     solo reescribe el índice con los mp3 que ya están
//   --grupo <g>                         con --go, genera y limpia solo ese grupo (p.ej. lore)
//   --idioma en                         the English voices: texts from src/locale/messages.en.json,
//                                       voices and styles from `idiomas.en` in voces.json, takes in
//                                       public-en/voces and the index in voces-grabadas.en.ts
//   --hasta-capitulo <n>                with --go, only generates the lines up to chapter n (the hill,
//                                       the lore, the prologue and the manual come before chapter 1)
//   node scripts/voces.mjs --tempo-muestras lore [--tempos 1.15,1.2,1.25]
//                                       el grupo entero, seguido, a cada tempo, en pruebas/voces/
//                                       (no gasta nada: usa las tomas que ya están)
//
// Necesita las claves de "claves" en voces.json (si no están en el entorno, las lee de las variables
// de usuario de Windows) y FFMPEG con la ruta de un ffmpeg. Las claves nunca se imprimen ni se
// escriben. Cada clave es de un proyecto con su propio cupo: cuando una se queda sin cupo, siguen las
// demás.

// The texts are marked for translation with $localize (docs/version-en-ingles.md): Angular's own
// runtime gives back the Spanish source, the same as the app shows.
import '@angular/localize/init';
import { loadTranslations } from '@angular/localize';
import { createHash } from 'node:crypto';
import { execFileSync, spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const raiz = join(dirname(fileURLToPath(import.meta.url)), '..');
const base = JSON.parse(readFileSync(join(raiz, 'scripts/voces.json'), 'utf8'));
const args = process.argv.slice(2);
const IDIOMA = args.includes('--idioma') ? args[args.indexOf('--idioma') + 1] : 'es';
/**
 * Another language changes only what it names in `idiomas.<lang>` (voices and styles, per-group style,
 * pronunciations, where the takes and the index go); the characters, the groups and the keys are
 * the same ones.
 */
const propio = IDIOMA === 'es' ? {} : base.idiomas?.[IDIOMA];
if (!propio) throw new Error(`voces.json no tiene "idiomas.${IDIOMA}"`);
const config = {
  ...base,
  ...propio,
  grupos: Object.fromEntries(
    Object.entries(base.grupos).map(([g, v]) => [g, { ...v, ...(propio.grupos?.[g] ?? {}) }]),
  ),
};
if (IDIOMA !== 'es') {
  // The scripts are read through $localize: with the translations loaded they come out in English.
  const mensajes = join(raiz, `src/locale/messages.${IDIOMA}.json`);
  loadTranslations(JSON.parse(readFileSync(mensajes, 'utf8')).translations);
}
const FFMPEG = process.env.FFMPEG ?? 'ffmpeg';
const VOCES = join(raiz, config.carpeta ?? 'public/voces');
const INDICE = join(raiz, config.indice ?? 'src/app/integrada-vista/voces-grabadas.ts');
const TMP = join(tmpdir(), 'voces-signals');
/** El cupo por minuto del modelo es de 10 pedidos: 7 s entre uno y otro deja margen. */
const ENTRE_PEDIDOS_MS = 7000;

mkdirSync(TMP, { recursive: true });

/** Los guiones viven en TypeScript: se compilan con el esbuild de Angular para no copiarlos a mano. */
async function modulo(ruta, nombre) {
  const { build } = await import('esbuild');
  const salida = join(TMP, `${nombre}.mjs`);
  await build({
    entryPoints: [join(raiz, ruta)],
    bundle: true,
    format: 'esm',
    platform: 'neutral',
    outfile: salida,
    logLevel: 'error',
    // Los guiones leen el índice que este script escribe: para sacar los textos alcanza con uno
    // vacío, y así anda también la primera vez, cuando el índice todavía no existe.
    plugins: [
      {
        name: 'indice-vacio',
        setup(b) {
          b.onResolve({ filter: /voces-grabadas$/ }, (a) => ({ path: a.path, namespace: 'vacio' }));
          b.onLoad({ filter: /.*/, namespace: 'vacio' }, () => ({
            contents: 'export const VOCES_GRABADAS = {};',
            loader: 'js',
          }));
        },
      },
    ],
  });
  return import(`${pathToFileURL(salida).href}?t=${Date.now()}`);
}

const visible = (txt) => txt.replace(/`/g, '').replace(/\n/g, ' ');

/** Las líneas de cada grupo, todas con `id`, `quien` y `txt`. El id es único en toda la app. */
async function lineasPorGrupo() {
  const prologo = await modulo('src/app/integrada-vista/prologo-guion.ts', 'prologo');
  const cine = await modulo('src/app/integrada-vista/cinematicas/cinematicas-datos.ts', 'cine');
  const viaje = await modulo('src/app/integrada-vista/guion-del-viaje.ts', 'viaje');
  const manual = await modulo('src/app/integrada-vista/guion-del-manual.ts', 'manual');
  const colina = await modulo('src/app/integrada-vista/pensamientos-de-la-colina.ts', 'colina');
  const lore = await modulo('src/app/integrada-vista/lore-inicial/lore-guion.ts', 'lore');
  return {
    prologo: prologo.GUION,
    cine: cine.CINEMATICAS.flatMap((c) => c.lineas.map((l) => ({ ...l, capitulo: c.capitulo }))),
    viaje: Object.entries(viaje.GUION_DEL_VIAJE).flatMap(([pagina, momentos]) =>
      Object.entries(momentos).map(([momento, l]) => ({
        ...l,
        id: viaje.idDeLineaDelViaje(pagina, momento),
        capitulo: Number(pagina.split('/')[0]),
      })),
    ),
    manual: Object.entries(manual.GUION_DEL_MANUAL).flatMap(([pagina, momentos]) =>
      Object.entries(momentos).flatMap(([momento, lineas]) =>
        lineas.map((l, i) => ({ ...l, id: manual.idDeLineaDelManual(pagina, momento, i) })),
      ),
    ),
    colina: colina.PENSAMIENTOS_DE_LA_COLINA,
    lore: lore.LORE_INICIAL,
  };
}

function leerClave(nombre) {
  if (process.env[nombre]) return process.env[nombre];
  return execFileSync('powershell', [
    '-NoProfile',
    '-Command',
    `[Environment]::GetEnvironmentVariable('${nombre}','User')`,
  ])
    .toString()
    .trim();
}

function claves() {
  const lista = config.claves
    .map((nombre) => ({ nombre, k: leerClave(nombre) }))
    .filter((c) => c.k);
  if (!lista.length) throw new Error(`falta alguna de estas claves: ${config.claves.join(', ')}`);
  return lista;
}

/** Qué se le pide a Gemini para una línea con un acento. `null` si ese hablante no tiene voz. */
function pedidoDe(linea, grupo, acento) {
  const personaje = config.hablantes[linea.quien];
  if (!personaje) return null;
  const a = config.acentos[acento];
  const texto = config.pronunciar[linea.id] ?? visible(linea.txt);
  const extra = config.grupos[grupo].estilo;
  const estilo = `${config.personajes[personaje]}; ${a.estilo}${extra ? `; ${extra}` : ''}`;
  const voz = a.voces[personaje];
  const hash = createHash('sha1')
    .update([config.modelo, voz, estilo, texto].join('|'))
    .digest('hex')
    .slice(0, 8);
  return {
    id: linea.id,
    grupo,
    capitulo: linea.capitulo ?? 0,
    texto,
    estilo,
    voz,
    archivo: `${linea.id}.${hash}.mp3`,
  };
}

const rutaDe = (p) => join(VOCES, p.grupo, p.archivo);

/**
 * A group can be played faster without regenerating it (docs/voces.md, «Tempo sin regenerar»):
 * `tempo` and `pausaMaxima` (seconds) in its entry of `grupos`. Gemini's take stays as it is, as the
 * source; the app plays a copy made from it, `<take>.t120.mp3`, at that tempo without changing the
 * pitch (`atempo`), and with every inner pause longer than `pausaMaxima` trimmed down to it.
 */
const ajusteDe = (grupo) => {
  const g = config.grupos[grupo] ?? {};
  return g.tempo && g.tempo !== 1 ? { tempo: g.tempo, pausaMaxima: g.pausaMaxima ?? 0.25 } : null;
};
/**
 * The inner pauses longer than `max` seconds, as the stretch to cut from each so that `max` is left
 * (half on each side). The ends were already trimmed when the take was made.
 */
function pausasLargas(ruta, max) {
  const { stderr } = spawnSync(
    FFMPEG,
    [
      '-hide_banner',
      '-nostats',
      '-i',
      ruta,
      '-af',
      `silencedetect=noise=-38dB:d=${max}`,
      '-f',
      'null',
      '-',
    ],
    { encoding: 'utf8' },
  );
  const inicios = [...stderr.matchAll(/silence_start: ([\d.]+)/g)].map((m) => Number(m[1]));
  const fines = [...stderr.matchAll(/silence_end: ([\d.]+)/g)].map((m) => Number(m[1]));
  return inicios
    .map((a, k) => ({ a, b: fines[k] }))
    .filter((p) => p.b !== undefined && p.a > 0.01)
    .map((p) => ({ a: p.a + max / 2, b: p.b - max / 2 }));
}

function filtroDeTempo(ruta, { tempo, pausaMaxima }) {
  const cortes = pausasLargas(ruta, pausaMaxima);
  const sinPausas = cortes.length
    ? `aselect='not(${cortes.map((c) => `between(t,${c.a.toFixed(3)},${c.b.toFixed(3)})`).join('+')})',asetpts=N/SR/TB,`
    : '';
  return `${sinPausas}atempo=${tempo}`;
}
const conSufijo = (ruta, { tempo }) => ruta.replace(/\.mp3$/, `.t${Math.round(tempo * 100)}.mp3`);

/** The file the app plays for a line: the take itself, or its copy at the group's tempo. */
const rutaQueSuena = (p) => {
  const ajuste = ajusteDe(p.grupo);
  return ajuste ? conSufijo(rutaDe(p), ajuste) : rutaDe(p);
};

function aTempo(origen, destino, ajuste) {
  execFileSync(FFMPEG, [
    '-y',
    '-loglevel',
    'error',
    '-i',
    origen,
    '-af',
    filtroDeTempo(origen, ajuste),
    '-ac',
    '1',
    '-ar',
    '24000',
    '-b:a',
    '48k',
    destino,
  ]);
}

async function tts(pedido, wav, k) {
  const body = JSON.stringify({
    model: config.modelo,
    input: [
      {
        type: 'user_input',
        content: [
          {
            type: 'text',
            text: pedido.texto,
            annotations: [{ type: 'speech_metadata', style: pedido.estilo }],
          },
        ],
      },
    ],
    response_format: { type: 'audio' },
    generation_config: { speech_config: [{ voice: pedido.voz }] },
  });
  for (let intento = 0; ; intento++) {
    const r = await fetch('https://generativelanguage.googleapis.com/v1beta/interactions', {
      method: 'POST',
      headers: { 'x-goog-api-key': k, 'Content-Type': 'application/json' },
      body,
    });
    if (r.status === 503 && intento === 0) {
      console.log('  503: reintento en 30 s');
      await esperar(30_000);
      continue;
    }
    if (r.status === 429) {
      const e = new Error(`429, se acabó el cupo: ${(await r.text()).slice(0, 300)}`);
      e.parar = true;
      throw e;
    }
    if (!r.ok) throw new Error(`HTTP ${r.status}: ${(await r.text()).slice(0, 300)}`);
    const j = await r.json();
    const audio = j.steps
      .filter((s) => s.type === 'model_output')
      .flatMap((s) => s.content)
      .filter((c) => c.type === 'audio')
      .pop();
    if (!audio) throw new Error('la respuesta no trae audio');
    writeFileSync(wav, Buffer.from(audio.data, 'base64'));
    return;
  }
}

const esperar = (ms) => new Promise((f) => setTimeout(f, ms));

/** Saca el silencio de las puntas: el reloj del prólogo mide la voz, no el aire de alrededor. */
const RECORTE =
  'silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.04,' +
  'areverse,silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.12,areverse';

function aMp3(wav, mp3) {
  execFileSync(FFMPEG, [
    '-y',
    '-loglevel',
    'error',
    '-i',
    wav,
    '-af',
    RECORTE,
    '-ac',
    '1',
    '-ar',
    '24000',
    '-b:a',
    '48k',
    mp3,
  ]);
}

/** Lo que dura un mp3, en ms: se decodifica a PCM de 16 bits y se cuentan los bytes. */
function duracionMs(mp3) {
  const pcm = execFileSync(
    FFMPEG,
    ['-loglevel', 'error', '-i', mp3, '-f', 's16le', '-ac', '1', '-ar', '24000', '-'],
    {
      maxBuffer: 64 * 1024 * 1024,
    },
  );
  return Math.round((pcm.length / 2 / 24000) * 1000);
}

function escribirIndice(pedidos) {
  const filas = pedidos
    .filter((p) => existsSync(rutaDe(p)))
    .map((p) => {
      const suena = rutaQueSuena(p);
      const ajuste = ajusteDe(p.grupo);
      if (ajuste && !existsSync(suena)) aTempo(rutaDe(p), suena, ajuste);
      const archivo = suena.slice(VOCES.length + 1).replace(/\\/g, '/');
      return `  '${p.id}': { archivo: 'voces/${archivo}', ms: ${duracionMs(suena)} },`;
    });
  const ts = `/**
 * Generado por \`scripts/voces.mjs${IDIOMA === 'es' ? '' : ` --idioma ${IDIOMA}`}\` (docs/voces.md): no se edita a mano.${
   IDIOMA === 'es'
     ? ''
     : `\n * The ${IDIOMA} build reads it instead of voces-grabadas.ts (\`fileReplacements\` in angular.json).`
 }
 *
 * La voz de Gemini de cada línea (del prólogo, de las cinemáticas y de las hojas del viaje), por id,
 * con lo que dura. La duración es del archivo, no del navegador: así cada reloj es el mismo con
 * sonido o sin él.
 */
export interface VozGrabada {
  /** Relativo al \`<base href>\`, para que ande igual en local y en GitHub Pages. */
  readonly archivo: string;
  readonly ms: number;
}

export const VOCES_GRABADAS: Readonly<Record<string, VozGrabada>> = {
${filas.join('\n')}
};
`;
  writeFileSync(INDICE, ts);
  execFileSync(
    process.execPath,
    [fileURLToPath(import.meta.resolve('prettier/bin/prettier.cjs')), '--write', INDICE],
    { stdio: 'ignore' },
  );
  console.log(`índice: ${filas.length} voces en ${INDICE.slice(raiz.length + 1)}`);
}

/** Un trabajador por clave, todos sobre la misma cola: cada proyecto gasta su cupo a su ritmo. */
async function generar(faltan) {
  const cola = [...faltan];
  let hechas = 0;
  const trabajar = async ({ nombre, k }) => {
    let primero = true;
    while (cola.length) {
      const p = cola.shift();
      if (!primero) await esperar(ENTRE_PEDIDOS_MS);
      primero = false;
      const wav = join(TMP, `${p.id}.wav`);
      try {
        await tts(p, wav, k);
        mkdirSync(join(VOCES, p.grupo), { recursive: true });
        aMp3(wav, rutaDe(p));
        hechas++;
        console.log(`${hechas}/${faltan.length}`, nombre, p.id, '·', p.texto);
      } catch (e) {
        console.log('error en', p.id, `(${nombre})`, '·', e.message);
        if (e.parar) {
          cola.unshift(p);
          console.log(`${nombre} sin cupo: siguen las demás claves`);
          return;
        }
      }
    }
  };
  await Promise.all(claves().map(trabajar));
  console.log(`generadas: ${hechas}${cola.length ? ` · quedan ${cola.length} para otro día` : ''}`);
}

const grupos = await lineasPorGrupo();

if (args.includes('--tempo-muestras')) {
  // Every line of the group in order, at each tempo, joined with the breath the app leaves between
  // them, so the speeds are compared by ear on the same takes. Nothing is requested from Gemini.
  const grupo = args[args.indexOf('--tempo-muestras') + 1];
  if (!config.grupos[grupo]) throw new Error(`no existe el grupo "${grupo}"`);
  const iTempos = args.indexOf('--tempos');
  const tempos = (iTempos >= 0 ? args[iTempos + 1] : '1,1.15,1.2,1.25').split(',').map(Number);
  const respiro = Number(args[args.indexOf('--respiro') + 1]) || 0.44;
  const pausaMaxima = config.grupos[grupo].pausaMaxima ?? 0.25;
  const dir = join(raiz, 'pruebas/voces');
  mkdirSync(dir, { recursive: true });
  const tomas = grupos[grupo]
    .map((l) => pedidoDe(l, grupo, config.acento))
    .filter((p) => p && existsSync(rutaDe(p)));
  const silencio = join(TMP, 'respiro.mp3');
  execFileSync(FFMPEG, [
    '-y',
    '-loglevel',
    'error',
    '-f',
    'lavfi',
    '-i',
    'anullsrc=r=24000:cl=mono',
    '-t',
    String(respiro),
    '-b:a',
    '48k',
    silencio,
  ]);
  for (const tempo of tempos) {
    const partes = tomas.map((p) => {
      if (tempo === 1) return rutaDe(p);
      const copia = join(TMP, `${p.id}.t${Math.round(tempo * 100)}.mp3`);
      aTempo(rutaDe(p), copia, { tempo, pausaMaxima });
      return copia;
    });
    const lista = join(TMP, `${grupo}-tempo.txt`);
    writeFileSync(
      lista,
      partes
        .flatMap((f) => [
          `file '${f.replace(/\\/g, '/')}'`,
          `file '${silencio.replace(/\\/g, '/')}'`,
        ])
        .join('\n'),
    );
    const salida = join(dir, `${grupo}-tempo-${tempo.toFixed(2)}.mp3`);
    execFileSync(FFMPEG, [
      '-y',
      '-loglevel',
      'error',
      '-f',
      'concat',
      '-safe',
      '0',
      '-i',
      lista,
      '-ac',
      '1',
      '-ar',
      '24000',
      '-b:a',
      '48k',
      salida,
    ]);
    const voz = partes.reduce((s, f) => s + duracionMs(f), 0);
    console.log(
      `${tempo.toFixed(2)}×: ${(voz / 1000).toFixed(1)} s de voz en ${tomas.length} líneas ·`,
      `pruebas/voces/${grupo}-tempo-${tempo.toFixed(2)}.mp3`,
    );
  }
  process.exit(0);
}

if (args.includes('--muestras')) {
  const { k } = claves()[0];
  const dir = join(raiz, 'pruebas/voces');
  mkdirSync(dir, { recursive: true });
  const lineas = config.muestras.map((id) => grupos.prologo.find((l) => l.id === id));
  let primero = true;
  for (const acento of Object.keys(config.acentos)) {
    const partes = [];
    for (const linea of lineas) {
      const p = pedidoDe(linea, 'prologo', acento);
      const mp3 = join(dir, `${acento}-${linea.id}.mp3`);
      if (!existsSync(mp3)) {
        if (!primero) await esperar(ENTRE_PEDIDOS_MS);
        primero = false;
        const wav = join(TMP, `${acento}-${linea.id}.wav`);
        await tts(p, wav, k);
        aMp3(wav, mp3);
        console.log('muestra', acento, linea.quien, '·', p.texto);
      }
      partes.push(mp3);
    }
    // Las cinco seguidas, con un respiro entre frase y frase, para comparar de una sola escucha.
    const lista = join(TMP, `${acento}.txt`);
    const silencio = join(TMP, 'silencio.mp3');
    execFileSync(FFMPEG, [
      '-y',
      '-loglevel',
      'error',
      '-f',
      'lavfi',
      '-i',
      'anullsrc=r=24000:cl=mono',
      '-t',
      '0.7',
      '-b:a',
      '48k',
      silencio,
    ]);
    writeFileSync(
      lista,
      partes
        .flatMap((f) => [
          `file '${f.replace(/\\/g, '/')}'`,
          `file '${silencio.replace(/\\/g, '/')}'`,
        ])
        .join('\n'),
    );
    execFileSync(FFMPEG, [
      '-y',
      '-loglevel',
      'error',
      '-f',
      'concat',
      '-safe',
      '0',
      '-i',
      lista,
      '-ac',
      '1',
      '-ar',
      '24000',
      '-b:a',
      '48k',
      join(dir, `${acento}.mp3`),
    ]);
    console.log('junto:', `pruebas/voces/${acento}.mp3`);
  }
  process.exit(0);
}

// A generation can be limited to one group: another session may have lines of its own waiting.
const iGrupo = args.indexOf('--grupo');
const soloGrupo = iGrupo >= 0 ? args[iGrupo + 1] : null;
if (soloGrupo && !config.grupos[soloGrupo]) throw new Error(`no existe el grupo "${soloGrupo}"`);
const enElGrupo = (g) => !soloGrupo || g === soloGrupo;

const todas = Object.keys(config.grupos).flatMap((g) => grupos[g].map((l) => ({ l, g })));
const pedidos = todas.map(({ l, g }) => pedidoDe(l, g, config.acento)).filter(Boolean);
const sinVoz = todas.filter(({ l }) => !config.hablantes[l.quien]).map(({ l }) => l.id);
// The index and the clean-up always see every line; the limit only says what to generate now.
const iHasta = args.indexOf('--hasta-capitulo');
const hasta = iHasta >= 0 ? Number(args[iHasta + 1]) : Infinity;
const faltan = pedidos.filter(
  (p) => !existsSync(rutaDe(p)) && enElGrupo(p.grupo) && p.capitulo <= hasta,
);

for (const g of Object.keys(config.grupos)) {
  const del = pedidos.filter((p) => p.grupo === g);
  const sin = faltan.filter((p) => p.grupo === g).length;
  console.log(`${g}: ${del.length} líneas con voz, faltan ${sin}`);
}
console.log(
  `idioma: ${IDIOMA} · acento: ${config.acento}${hasta < Infinity ? ` · hasta el capítulo ${hasta}` : ''}`,
);
if (sinVoz.length) console.log(`sin voz (siguen con blips): ${sinVoz.join(', ')}`);

if (args.includes('--go')) await generar(faltan);

if (args.includes('--go') || args.includes('--indice')) {
  escribirIndice(pedidos);
  // The take stays next to its copy at tempo: it is the source the copy is made from.
  const vigentes = new Set(pedidos.flatMap((p) => [rutaDe(p), rutaQueSuena(p)]));
  for (const g of Object.keys(config.grupos).filter(enElGrupo)) {
    const dir = join(VOCES, g);
    if (!existsSync(dir)) continue;
    for (const f of readdirSync(dir)) {
      if (vigentes.has(join(dir, f))) continue;
      // Un archivo de una versión vieja del texto o la voz: se borra para que no se publique de más.
      rmSync(join(dir, f));
      console.log('borrado (ya no se usa):', `${g}/${f}`);
    }
  }
} else if (faltan.length) {
  console.log(
    `--go gastaría ${faltan.length} pedidos, repartidos entre ${config.claves.length} claves ` +
      '(cada proyecto tiene 100 cada 24 h corridas).',
  );
}
