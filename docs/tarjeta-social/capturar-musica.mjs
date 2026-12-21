// Regenera public/tarjeta-musica.jpg, la tarjeta social de /music: el planeta de Angie a 1200x630,
// sin los controles, con ella frente a su casa.
//
//   node docs/tarjeta-social/capturar-musica.mjs [url] [salida.png]
//
// Después, pasar el PNG a JPEG (calidad 90) en public/tarjeta-musica.jpg.
// Necesita Edge o Chrome: EDGE=<ruta> si no está en la ruta de siempre de Windows.
import { spawn } from 'node:child_process';
import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const url = process.argv[2] || 'https://damiansire.github.io/angular-signals-playground/music';
const salida = process.argv[3] || 'tarjeta-musica.png';
const navegador =
  process.env.EDGE ?? 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';
const puerto = 9334;

const proceso = spawn(
  navegador,
  [
    '--headless=new',
    `--remote-debugging-port=${puerto}`,
    `--user-data-dir=${mkdtempSync(join(tmpdir(), 'tarjeta-musica-'))}`,
    '--hide-scrollbars',
    '--force-device-scale-factor=1',
    '--window-size=1200,630',
    '--mute-audio',
    'about:blank',
  ],
  { stdio: 'ignore' },
);
const dormir = (ms) => new Promise((r) => setTimeout(r, ms));

let ws;
for (let i = 0; i < 40 && !ws; i++) {
  await dormir(250);
  try {
    const pestañas = await (await fetch(`http://127.0.0.1:${puerto}/json`)).json();
    const pagina = pestañas.find((p) => p.type === 'page');
    if (pagina) ws = new WebSocket(pagina.webSocketDebuggerUrl);
  } catch {
    // El navegador todavía no abrió el puerto.
  }
}
if (!ws) {
  proceso.kill();
  throw new Error(`No se pudo abrir ${navegador} con depuración remota.`);
}
await new Promise((r) => ws.addEventListener('open', r, { once: true }));

let n = 0;
const esperando = new Map();
ws.addEventListener('message', (e) => {
  const m = JSON.parse(e.data);
  esperando.get(m.id)?.(m);
  esperando.delete(m.id);
});
const cdp = (method, params = {}) =>
  new Promise((r) => {
    esperando.set(++n, r);
    ws.send(JSON.stringify({ id: n, method, params }));
  });

try {
  // Que la captura no cuente como una visita.
  await cdp('Network.enable');
  await cdp('Network.setBlockedURLs', { urls: ['*goatcounter*', '*gc.zgo.at*'] });
  await cdp('Emulation.setDeviceMetricsOverride', {
    width: 1200,
    height: 630,
    deviceScaleFactor: 1,
    mobile: false,
  });
  await cdp('Page.navigate', { url });
  // A los pocos segundos Angie está frente a su casa; después sigue caminando y se va detrás del
  // planeta.
  await dormir(3500);
  await cdp('Runtime.evaluate', {
    expression: `document.head.appendChild(Object.assign(document.createElement('style'), {
      textContent: '.pl__volver, .pl__clima, .pl__radio { display: none !important }',
    }))`,
  });
  await dormir(300);
  // Si Angie no está entera a la vista, la tarjeta no la muestra: mejor cortar.
  const visible = await cdp('Runtime.evaluate', {
    expression: `(() => {
      const r = document.querySelector('app-mascota-viva')?.getBoundingClientRect();
      return !!r && r.width > 0 && r.left >= 0 && r.right <= innerWidth && r.top >= 0 && r.bottom <= innerHeight;
    })()`,
    returnByValue: true,
  });
  if (!visible.result.result.value) throw new Error('Angie no está entera a la vista.');
  const { result } = await cdp('Page.captureScreenshot', { format: 'png' });
  writeFileSync(salida, Buffer.from(result.data, 'base64'));
  console.log(`Listo: ${salida}`);
} finally {
  ws.close();
  proceso.kill();
}
