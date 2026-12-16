import { test } from 'node:test';
import assert from 'node:assert/strict';
import { filasDeCsv, informe, leerExportacion, recorridos } from './recorridos.mjs';

const CABEZA =
  '2Path,Title,Event,User-Agent,Browser,System,Session,Bot,Referrer,Referrer scheme,Screen size,Location,FirstVisit,Date';
const fila = (path, title, event, session, date, bot = '0') =>
  `${path},${title},${event},,Firefox 140,Linux,${session},${bot},,,,UY,true,${date}`;

const CSV = [
  CABEZA,
  fila('/', 'Angular Signals', 'false', 'a', '2026-12-18T10:00:00Z'),
  fila('pagina-01-1/nada', '<2 min', 'true', 'a', '2026-12-18T10:03:00Z'),
  fila('aviso/nada', '<2 min', 'true', 'a', '2026-12-18T10:01:00Z'),
  fila('resuelto-01-1/nada', '1-2 min', 'true', 'a', '2026-12-18T10:04:30Z'),
  fila('aviso/experto', '<2 min', 'true', 'b', '2026-12-18T09:00:00Z'),
  fila('capitulo-01/experto', '<2 min', 'true', 'b', '2026-12-18T09:01:00Z'),
  fila('aviso/uso', '<2 min', 'true', 'bot', '2026-12-18T09:00:00Z', '1'),
].join('\n');

test('quoted fields keep their commas, quotes and line breaks', () => {
  assert.deepEqual(filasDeCsv('a,"b, ""c""\nd",e\r\nf,g,h\n'), [
    ['a', 'b, "c"\nd', 'e'],
    ['f', 'g', 'h'],
  ]);
});

test('the version glued to the first column is dropped', () => {
  const [primera] = leerExportacion(CSV);
  assert.equal(primera.Path, '/');
  assert.equal(primera.Session, 'a');
});

test('an export without sessions says how to get them', () => {
  assert.throws(() => leerExportacion('2Path,Title,Event,Date\n/,x,false,2026'), /Individual/);
});

test('each session is one visit, in time order, without bots', () => {
  const visitas = recorridos(leerExportacion(CSV));
  assert.deepEqual(
    visitas.map((v) => v.sesion),
    ['b', 'a'],
  );
  const a = visitas[1];
  assert.equal(a.experiencia, 'nada');
  assert.deepEqual(
    a.pasos.map((p) => p.que),
    ['ve /', 'aviso', 'pagina-01-1', 'resuelto-01-1'],
  );
  assert.equal(a.ultimo, 'resuelto-01-1');
  assert.equal(a.duracionMs, 270_000);
});

test('the report says where each group leaves and lists every visit', () => {
  const md = informe(recorridos(leerExportacion(CSV)));
  assert.match(
    md,
    /### nada\n\n\| Último paso \| Visitas \|\n\|---\|---\|\n\| resuelto-01-1 \| 1 \|/,
  );
  assert.match(md, /- `04:30` resuelto-01-1 \(1-2 min\)/);
  assert.doesNotMatch(md, /### uso/);
});
