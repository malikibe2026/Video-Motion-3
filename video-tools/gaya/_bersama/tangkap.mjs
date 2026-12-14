// Tangkap bingkai daripada templat gaya: pelayan HTTP kecil + Playwright + seek(t).
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { extname, join, normalize, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
// Akar = folder video-tools (supaya /node_modules/... boleh dicapai oleh halaman).
export const AKAR = resolve(fileURLToPath(new URL('../..', import.meta.url)));

const JENIS = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.mjs': 'text/javascript',
  '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png',
  '.woff2': 'font/woff2' };

function mulaPelayan() {
  const srv = createServer(async (req, res) => {
    const laluan = normalize(decodeURIComponent(new URL(req.url, 'http://x').pathname));
    const fail = join(AKAR, laluan);
    if (!fail.startsWith(AKAR + sep) || !existsSync(fail)) { res.writeHead(404); return res.end(); }
    try {
      res.writeHead(200, { 'content-type': JENIS[extname(fail)] || 'application/octet-stream' });
      res.end(await readFile(fail));
    } catch { res.writeHead(404); res.end(); }
  });
  return new Promise(r => srv.listen(0, '127.0.0.1', () => r(srv)));
}

/**
 * Buka gaya/<nama>/index.html dan panggil onBingkai(png, i, jumlah) untuk setiap bingkai.
 * skala: 1 = 1080x1920, 0.5 = 540x960 (draf).
 */
export async function tangkap(nama, { fps = 30, skala = 1, onBingkai }) {
  if (!existsSync(join(AKAR, 'gaya', nama, 'index.html'))) throw new Error(`Tiada gaya/${nama}/index.html`);
  const { chromium } = require(process.env.PLAYWRIGHT_PATH || 'playwright');
  const srv = await mulaPelayan();
  const browser = await chromium.launch({
    executablePath: process.env.CHROMIUM_PATH || undefined,
    args: ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'],
  });
  try {
    const page = await browser.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: skala });
    page.on('pageerror', e => console.error('Ralat halaman:', e.message));
    page.on('console', m => { if (m.type() === 'error') console.error('Konsol:', m.text()); });
    page.on('response', r => { if (r.status() >= 400) console.error('Gagal muat:', r.status(), r.url()); });
    await page.addInitScript(() => { window.__RENDER__ = true; });
    await page.goto(`http://127.0.0.1:${srv.address().port}/gaya/${nama}/index.html`);
    await page.waitForFunction(() => typeof window.seek === 'function' && !!window.ready);
    await page.evaluate(() => window.ready);
    const tempoh = await page.evaluate(() => window.DURATION);
    const jumlah = Math.round(tempoh * fps);
    for (let i = 0; i < jumlah; i++) {
      await page.evaluate(async t => {
        await window.seek(t);
        await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
      }, i / fps);
      await onBingkai(await page.screenshot({ type: 'png' }), i, jumlah);
    }
    return { tempoh, jumlah, lebar: Math.round(1080 * skala), tinggi: Math.round(1920 * skala) };
  } finally {
    await browser.close();
    srv.close();
  }
}
