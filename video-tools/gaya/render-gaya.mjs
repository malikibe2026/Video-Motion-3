// Render satu templat gaya kepada MP4 (H.264, 30 fps, 1080x1920).
//
//   node gaya/render-gaya.mjs <nama> [--draf] [--fps 30] [--keluar fail.mp4]
//   node gaya/render-gaya.mjs semua [--draf]
//
// --draf : 540x960 untuk semakan pantas. Hasil lalai: gaya/<nama>/out.mp4
import { spawn } from 'node:child_process';
import { readdirSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { tangkap, AKAR } from './_bersama/tangkap.mjs';

const arg = process.argv.slice(2);
const pilih = (k, lalai) => { const i = arg.indexOf(k); return i >= 0 ? arg[i + 1] : lalai; };
const nama = arg[0];
if (!nama) { console.error('Guna: node gaya/render-gaya.mjs <nama|semua> [--draf] [--fps 30] [--keluar fail.mp4]'); process.exit(1); }
const fps = Number(pilih('--fps', 30));
const skala = arg.includes('--draf') ? 0.5 : 1;

const senarai = nama === 'semua'
  ? readdirSync(join(AKAR, 'gaya'), { withFileTypes: true })
      .filter(d => d.isDirectory() && !d.name.startsWith('_') && existsSync(join(AKAR, 'gaya', d.name, 'index.html')))
      .map(d => d.name)
  : [nama];

for (const n of senarai) {
  const keluar = (senarai.length === 1 && pilih('--keluar')) || join(AKAR, 'gaya', n, skala < 1 ? 'draf.mp4' : 'out.mp4');
  const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(fps), '-i', '-',
    '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '18', '-movflags', '+faststart', keluar],
    { stdio: ['pipe', 'inherit', 'inherit'] });
  const tamat = new Promise((ok, gagal) => ff.on('close', k => (k === 0 ? ok() : gagal(new Error(`ffmpeg keluar ${k}`)))));
  const info = await tangkap(n, {
    fps, skala,
    onBingkai: async (png, i, jumlah) => {
      if (!ff.stdin.write(png)) await new Promise(r => ff.stdin.once('drain', r));
      if (i % fps === 0) process.stdout.write(`\r${n}: ${i}/${jumlah}`);
    },
  });
  ff.stdin.end();
  await tamat;
  console.log(`\r${n}: siap ${keluar} (${info.tempoh}s, ${fps} fps, ${info.lebar}x${info.tinggi})`);
}
