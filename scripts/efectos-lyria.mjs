// Sound-effect candidates generated with Lyria from scripts/efectos-lyria.json into
// tmp/efectos-lyria/originales/ (outside git), two takes per effect, to be auditioned by ear.
// Lyria is a music model: each prompt asks for one isolated sound repeated with silence between
// repetitions, and the clean one-shot is cut afterwards (see the cutting step of whoever runs this).
//
//   node scripts/efectos-lyria.mjs                lists what is missing and what it would cost (spends nothing)
//   node scripts/efectos-lyria.mjs --go           generates what is missing
//   node scripts/efectos-lyria.mjs --go puerta    only that effect (several ids allowed)
//
// Keys come from the environment or, on Windows, from the user variables. They are never printed or
// written. A key that runs out of quota hands over to the next one.

import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const raiz = join(dirname(fileURLToPath(import.meta.url)), '..');
const plan = JSON.parse(readFileSync(join(raiz, 'scripts/efectos-lyria.json'), 'utf8'));
const args = process.argv.slice(2);
const go = args.includes('--go');
const solo = args.filter((a) => !a.startsWith('--'));
const SALIDA = join(raiz, 'tmp/efectos-lyria/originales');
const INDICE = join(raiz, 'tmp/efectos-lyria/indice.json');
const PARALELO = 3;

mkdirSync(SALIDA, { recursive: true });
const indice = existsSync(INDICE) ? JSON.parse(readFileSync(INDICE, 'utf8')) : {};

function variableDeUsuario(nombre) {
  if (process.env[nombre]) return process.env[nombre];
  if (process.platform !== 'win32') return null;
  try {
    const valor = execFileSync(
      'powershell.exe',
      ['-NoProfile', '-Command', `[Environment]::GetEnvironmentVariable('${nombre}', 'User')`],
      { encoding: 'utf8' },
    ).trim();
    return valor || null;
  } catch {
    return null;
  }
}

const yaHecho = (base) =>
  readdirSync(SALIDA).some((f) => f.startsWith(`${base}.`) && !f.endsWith('.txt'));

const pendientes = plan.efectos
  .filter((e) => !solo.length || solo.includes(e.id))
  .flatMap((e) =>
    Object.entries(e.tomas).map(([toma, texto]) => ({
      efecto: e,
      toma,
      base: `${e.id}-${toma}`,
      prompt: `${e.tonal ? plan.comunTonal : plan.comun} ${texto}`,
      reintento: `${e.tonal ? plan.comunTonal : plan.comun} ${e.reintento}`,
    })),
  )
  .filter(({ base }) => !yaHecho(base));

const costo = (pendientes.length * plan.costoPorCancion).toFixed(2);
console.log(`Missing: ${pendientes.length} (${pendientes.map((p) => p.base).join(', ') || '-'})`);
console.log(`Would cost: ${costo} USD with ${plan.modelo} (${plan.costoPorCancion} per request)`);
if (!go || !pendientes.length) process.exit(0);

// GEMINI_API_KEY_5 belongs to a project without billing, where Lyria is refused.
const claves = plan.claves
  .filter((n) => n !== 'GEMINI_API_KEY_5')
  .map((nombre) => ({ nombre, valor: variableDeUsuario(nombre) }))
  .filter((c) => c.valor);
if (!claves.length) throw new Error(`none of these keys is set: ${plan.claves.join(', ')}`);

let k = 0;
const EXTENSION = {
  'audio/mpeg': 'mp3',
  'audio/mp3': 'mp3',
  'audio/wav': 'wav',
  'audio/x-wav': 'wav',
};

/** One request; returns the audio part and notes, or the reason there was no audio. 429 rotates keys. */
async function pedir(prompt, id) {
  while (k < claves.length) {
    const clave = claves[k];
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${plan.modelo}:generateContent`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-goog-api-key': clave.valor },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: { responseModalities: ['AUDIO', 'TEXT'] },
        }),
        signal: AbortSignal.timeout(240_000),
      },
    );
    if (res.status === 429) {
      if (claves[k] === clave) {
        console.warn(`${clave.nombre} out of quota: next key`);
        k++;
      }
      continue;
    }
    const texto = await res.text();
    if (!res.ok) return { error: `HTTP ${res.status} ${texto.slice(0, 400)}`, clave: clave.nombre };
    const respuesta = JSON.parse(texto);
    const partes = respuesta?.candidates?.[0]?.content?.parts ?? [];
    const audio = partes.find((p) => p.inlineData?.data);
    const notas = partes
      .filter((p) => p.text)
      .map((p) => p.text)
      .join('\n\n');
    if (!audio) {
      return {
        error: `no audio ${JSON.stringify({
          finishReason: respuesta?.candidates?.[0]?.finishReason,
          promptFeedback: respuesta?.promptFeedback,
          texto: notas.slice(0, 300),
        })}`,
        clave: clave.nombre,
      };
    }
    return { audio: audio.inlineData, notas, clave: clave.nombre };
  }
  throw new Error(`${id}: every key ran out of quota`);
}

async function generar(p) {
  console.log(`${p.base}: generating…`);
  let r = await pedir(p.prompt, p.base);
  let reintentado = false;
  if (r.error) {
    console.warn(`${p.base}: ${r.error} — retrying once with the reworded prompt`);
    reintentado = true;
    r = await pedir(p.reintento, p.base);
  }
  if (r.error) {
    console.warn(`${p.base}: failed again: ${r.error}`);
    indice[p.base] = { error: r.error, clave: r.clave, creado: new Date().toISOString() };
    return;
  }
  const ext = EXTENSION[r.audio.mimeType] ?? 'mp3';
  const archivo = `${p.base}.${ext}`;
  writeFileSync(join(SALIDA, archivo), Buffer.from(r.audio.data, 'base64'));
  if (r.notas) writeFileSync(join(SALIDA, `${p.base}.txt`), r.notas, 'utf8');
  indice[p.base] = {
    archivo,
    mime: r.audio.mimeType,
    clave: r.clave,
    reintentado,
    creado: new Date().toISOString(),
  };
  writeFileSync(INDICE, JSON.stringify(indice, null, 2), 'utf8');
  console.log(`${p.base}: saved ${archivo} (${r.clave}${reintentado ? ', reworded' : ''})`);
}

const cola = [...pendientes];
await Promise.all(
  Array.from({ length: PARALELO }, async () => {
    while (cola.length) await generar(cola.shift());
  }),
);
writeFileSync(INDICE, JSON.stringify(indice, null, 2), 'utf8');
const fallidos = pendientes.filter((p) => indice[p.base]?.error).map((p) => p.base);
console.log(`Done. Failed: ${fallidos.length ? fallidos.join(', ') : 'none'}`);
