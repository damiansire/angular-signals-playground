// A headless Edge or Chrome at the size of a social card (1200x630), driven by CDP, for the capture
// scripts of this folder. EDGE=<path> if it is not where Windows usually puts it.
import { spawn } from 'node:child_process';
import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

export const dormir = (ms) => new Promise((r) => setTimeout(r, ms));

/** Opens `url` with the visit counter blocked; returns `evaluar`, `capturar` and `cerrar`. */
export async function abrir(url, puerto) {
  const navegador =
    process.env.EDGE ?? 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';
  const proceso = spawn(
    navegador,
    [
      '--headless=new',
      `--remote-debugging-port=${puerto}`,
      `--user-data-dir=${mkdtempSync(join(tmpdir(), 'tarjeta-'))}`,
      '--hide-scrollbars',
      '--force-device-scale-factor=1',
      '--window-size=1200,630',
      '--mute-audio',
      'about:blank',
    ],
    { stdio: 'ignore' },
  );

  let ws;
  for (let i = 0; i < 40 && !ws; i++) {
    await dormir(250);
    try {
      const pestañas = await (await fetch(`http://127.0.0.1:${puerto}/json`)).json();
      const pagina = pestañas.find((p) => p.type === 'page');
      if (pagina) ws = new WebSocket(pagina.webSocketDebuggerUrl);
    } catch {
      // The browser has not opened the port yet.
    }
  }
  if (!ws) {
    proceso.kill();
    throw new Error(`Could not open ${navegador} with remote debugging.`);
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

  // So that the capture does not count as a visit.
  await cdp('Network.enable');
  await cdp('Network.setBlockedURLs', { urls: ['*goatcounter*', '*gc.zgo.at*'] });
  await cdp('Emulation.setDeviceMetricsOverride', {
    width: 1200,
    height: 630,
    deviceScaleFactor: 1,
    mobile: false,
  });
  await cdp('Page.navigate', { url });

  return {
    evaluar: async (expression) =>
      (await cdp('Runtime.evaluate', { expression, returnByValue: true })).result.result.value,
    ocultar: (selectores) =>
      cdp('Runtime.evaluate', {
        expression: `document.head.appendChild(Object.assign(document.createElement('style'), {
          textContent: ${JSON.stringify(`${selectores} { display: none !important }`)},
        }))`,
      }),
    capturar: async (salida) => {
      const { result } = await cdp('Page.captureScreenshot', { format: 'png' });
      writeFileSync(salida, Buffer.from(result.data, 'base64'));
      console.log(`Listo: ${salida}`);
    },
    cerrar: () => {
      ws.close();
      proceso.kill();
    },
  };
}
