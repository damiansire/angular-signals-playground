#!/usr/bin/env node
/**
 * Each visit's path through the site, from GoatCounter's CSV export (ADR 0035).
 *
 *   node scripts/recorridos.mjs <export.csv> [--experiencia nada] [--salida ruta.md]
 *
 * GoatCounter gives every hit a session id (site, browser and IP, kept 8 hours on its side), and the
 * export has it only with "Individual pageviews" on. Grouping by it puts one visit's pageviews and
 * events in order: what they answered in the notice, each page, how long each challenge took, every
 * hint they opened, and the last thing they did before leaving. The export is real visitors' data:
 * it stays out of the repo, and so does what this writes.
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

/** RFC 4180 rows: quoted fields may hold commas, quotes doubled, and line breaks. */
export function filasDeCsv(texto) {
  const filas = [];
  let fila = [];
  let campo = '';
  let comillas = false;
  for (let i = 0; i < texto.length; i++) {
    const c = texto[i];
    if (comillas) {
      if (c === '"' && texto[i + 1] === '"') {
        campo += '"';
        i++;
      } else if (c === '"') comillas = false;
      else campo += c;
    } else if (c === '"') comillas = true;
    else if (c === ',') {
      fila.push(campo);
      campo = '';
    } else if (c === '\n' || c === '\r') {
      if (c === '\r' && texto[i + 1] === '\n') i++;
      fila.push(campo);
      filas.push(fila);
      fila = [];
      campo = '';
    } else campo += c;
  }
  if (campo || fila.length) {
    fila.push(campo);
    filas.push(fila);
  }
  return filas.filter((f) => f.some((x) => x !== ''));
}

/**
 * The export's rows as objects. Its header starts with the format version glued to the first column
 * (`2Path`): the number is dropped, and a header without the columns this needs fails saying which.
 */
export function leerExportacion(texto) {
  const [cabeza, ...filas] = filasDeCsv(texto);
  if (!cabeza) throw new Error('El CSV está vacío.');
  const nombres = cabeza.map((n, i) => (i === 0 ? n.replace(/^\d+,?/, '') : n).trim());
  const faltan = ['Path', 'Event', 'Session', 'Date'].filter((n) => !nombres.includes(n));
  if (faltan.length) {
    throw new Error(
      `Faltan columnas: ${faltan.join(', ')}. ¿Está prendido "Individual pageviews"? Columnas: ${nombres.join(', ')}`,
    );
  }
  return filas.map((f) => Object.fromEntries(nombres.map((n, i) => [n, f[i] ?? ''])));
}

const esEvento = (fila) => /^(true|1)$/i.test(fila.Event);
const esBot = (fila) => fila.Bot !== undefined && fila.Bot !== '' && fila.Bot !== '0';

/** `capitulo-03/nada` → the milestone and the answer; a pageview is only its route. */
function paso(fila) {
  if (!esEvento(fila)) return { que: `ve ${fila.Path}`, experiencia: null };
  const corte = fila.Path.lastIndexOf('/');
  return corte < 0
    ? { que: fila.Path, experiencia: null }
    : { que: fila.Path.slice(0, corte), experiencia: fila.Path.slice(corte + 1) };
}

/** One visit per session, in time order, with its answer and the last step: where it left. */
export function recorridos(filas) {
  const porSesion = new Map();
  for (const fila of filas) {
    if (!fila.Session || esBot(fila)) continue;
    const lista = porSesion.get(fila.Session) ?? [];
    lista.push(fila);
    porSesion.set(fila.Session, lista);
  }
  return [...porSesion.entries()]
    .map(([sesion, lista]) => {
      const pasos = lista
        .map((fila) => ({ ...paso(fila), fecha: new Date(fila.Date), titulo: fila.Title ?? '' }))
        .sort((a, b) => a.fecha - b.fecha);
      const inicio = pasos[0].fecha;
      const experiencia =
        pasos.find((p) => p.que === 'aviso')?.experiencia ??
        pasos.find((p) => p.experiencia)?.experiencia ??
        'sin-respuesta';
      return {
        sesion,
        experiencia,
        inicio,
        duracionMs: pasos.at(-1).fecha - inicio,
        pasos: pasos.map((p) => ({ ...p, desdeMs: p.fecha - inicio })),
        ultimo: pasos.at(-1).que,
      };
    })
    .sort((a, b) => a.inicio - b.inicio);
}

const reloj = (ms) => {
  const s = Math.round(ms / 1000);
  return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
};

/** Markdown: where each group leaves, most common first, and then every visit step by step. */
export function informe(visitas) {
  const lineas = ['# Recorridos', '', `${visitas.length} visitas.`, '', '## Dónde se van', ''];
  const grupos = new Map();
  for (const v of visitas) {
    const g = grupos.get(v.experiencia) ?? new Map();
    g.set(v.ultimo, (g.get(v.ultimo) ?? 0) + 1);
    grupos.set(v.experiencia, g);
  }
  for (const [experiencia, ultimos] of grupos) {
    lineas.push(`### ${experiencia}`, '', '| Último paso | Visitas |', '|---|---|');
    for (const [ultimo, n] of [...ultimos].sort((a, b) => b[1] - a[1])) {
      lineas.push(`| ${ultimo} | ${n} |`);
    }
    lineas.push('');
  }
  lineas.push('## Cada visita', '');
  for (const v of visitas) {
    lineas.push(
      `### ${v.inicio.toISOString().slice(0, 16).replace('T', ' ')} · ${v.experiencia} · ${reloj(v.duracionMs)}`,
      '',
    );
    for (const p of v.pasos) {
      lineas.push(`- \`${reloj(p.desdeMs)}\` ${p.que}${p.titulo ? ` (${p.titulo})` : ''}`);
    }
    lineas.push('');
  }
  return lineas.join('\n');
}

function main(args) {
  const ruta = args.find((a, i) => !a.startsWith('--') && !args[i - 1]?.startsWith('--'));
  const opcion = (nombre) => {
    const i = args.indexOf(`--${nombre}`);
    return i >= 0 ? args[i + 1] : undefined;
  };
  if (!ruta) {
    console.error(
      'Uso: node scripts/recorridos.mjs <export.csv> [--experiencia nada] [--salida ruta.md]',
    );
    process.exit(1);
  }
  let visitas = recorridos(leerExportacion(readFileSync(ruta, 'utf8')));
  const experiencia = opcion('experiencia');
  if (experiencia) visitas = visitas.filter((v) => v.experiencia === experiencia);
  const md = informe(visitas);
  const salida = opcion('salida');
  if (salida) writeFileSync(salida, md);
  else console.log(md);
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) main(process.argv.slice(2));
