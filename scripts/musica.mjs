// The game's recorded music: generates Lyria candidates from scripts/musica.json into
// tmp/musica/candidatos/ (outside git) so they can be auditioned before one is chosen.
// Why recorded music and how a chosen take reaches the app: docs/musica.md.
//
//   node scripts/musica.mjs                 lists what is missing and what it would cost (spends nothing)
//   node scripts/musica.mjs --go            generates what is missing
//   node scripts/musica.mjs --go colina-a   only that theme (several ids allowed)
//
// Keys come from the environment or, on Windows, from the user variables. They are never printed or
// written. A key that runs out of quota hands over to the next one.

import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const raiz = join(dirname(fileURLToPath(import.meta.url)), '..');
const plan = JSON.parse(readFileSync(join(raiz, 'scripts/musica.json'), 'utf8'));
const args = process.argv.slice(2);
const go = args.includes('--go');
const solo = args.filter((a) => !a.startsWith('--'));
const SALIDA = join(raiz, 'tmp/musica/candidatos');
const INDICE = join(SALIDA, 'indice.json');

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

/** The hash covers the prompt, so editing a prompt asks for a new take instead of reusing the old one. */
function archivoDe(tema) {
  const prompt = `${plan.comun} ${tema.prompt}`;
  const hash = createHash('sha256')
    .update(JSON.stringify({ modelo: plan.modelo, prompt }))
    .digest('hex')
    .slice(0, 10);
  return { prompt, base: `${tema.id}.${hash}` };
}

const pendientes = plan.temas
  .filter((t) => !solo.length || solo.includes(t.id))
  .map((t) => ({ tema: t, ...archivoDe(t) }))
  .filter(
    ({ base }) => !readdirSync(SALIDA).some((f) => f.startsWith(`${base}.`) && f.endsWith('.mp3')),
  );

const costo = (pendientes.length * plan.costoPorCancion).toFixed(2);
console.log(
  `Missing: ${pendientes.length} (${pendientes.map((p) => p.tema.id).join(', ') || '-'})`,
);
console.log(`Would cost: ${costo} USD with ${plan.modelo}`);
if (!go || !pendientes.length) process.exit(0);

// GEMINI_API_KEY_5 belongs to a project without billing, where Lyria is refused.
const claves = plan.claves
  .filter((n) => n !== 'GEMINI_API_KEY_5')
  .map((nombre) => ({ nombre, valor: variableDeUsuario(nombre) }))
  .filter((c) => c.valor);
if (!claves.length) throw new Error(`none of these keys is set: ${plan.claves.join(', ')}`);

let k = 0;
for (const { tema, prompt, base } of pendientes) {
  let hecho = false;
  while (!hecho && k < claves.length) {
    const clave = claves[k];
    console.log(`${tema.id}: generating with ${clave.nombre}…`);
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
      console.warn(`${clave.nombre} out of quota: next key`);
      k++;
      continue;
    }
    const texto = await res.text();
    if (!res.ok) throw new Error(`${tema.id}: HTTP ${res.status} ${texto.slice(0, 600)}`);
    const respuesta = JSON.parse(texto);
    const partes = respuesta?.candidates?.[0]?.content?.parts ?? [];
    const audio = partes.find((p) => p.inlineData?.data);
    if (!audio) {
      const motivo = {
        finishReason: respuesta?.candidates?.[0]?.finishReason,
        promptFeedback: respuesta?.promptFeedback,
        texto: partes.map((p) => p.text).filter(Boolean),
      };
      throw new Error(`${tema.id}: no audio in the answer ${JSON.stringify(motivo)}`);
    }
    writeFileSync(join(SALIDA, `${base}.mp3`), Buffer.from(audio.inlineData.data, 'base64'));
    const notas = partes
      .filter((p) => p.text)
      .map((p) => p.text)
      .join('\n\n');
    if (notas) writeFileSync(join(SALIDA, `${base}.txt`), notas, 'utf8');
    indice[tema.id] = {
      archivo: `${base}.mp3`,
      clave: clave.nombre,
      creado: new Date().toISOString(),
    };
    writeFileSync(INDICE, JSON.stringify(indice, null, 2), 'utf8');
    console.log(`${tema.id}: saved ${base}.mp3`);
    hecho = true;
  }
  if (!hecho) throw new Error('every key ran out of quota');
}
