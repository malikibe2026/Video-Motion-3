// Eksport satu templat gaya kepada GIF dengan gifenc (pengekod GIF oleh mattdesl, MIT).
//
//   node gaya/ke-gif.mjs <nama> [--fps 15] [--lebar 360] [--keluar fail.gif]
//
// Bingkai PNG ditukar kepada piksel RGBA oleh ffmpeg, kemudian setiap bingkai
// dikuantumkan kepada 256 warna dan ditulis oleh gifenc.
import { spawn } from 'node:child_process';
import { writeFileSync } from 'node:fs';
import { join } from 'node:path';
import gifenc from 'gifenc';   // pakej CommonJS: ambil eksport lalai
const { GIFEncoder, quantize, applyPalette } = gifenc;
import { tangkap, AKAR } from './_bersama/tangkap.mjs';

const arg = process.argv.slice(2);
const pilih = (k, lalai) => { const i = arg.indexOf(k); return i >= 0 ? arg[i + 1] : lalai; };
const nama = arg[0];
if (!nama) { console.error('Guna: node gaya/ke-gif.mjs <nama> [--fps 15] [--lebar 360] [--keluar fail.gif]'); process.exit(1); }
const fps = Number(pilih('--fps', 15));
const lebar = Number(pilih('--lebar', 360));
const tinggi = Math.round(lebar * 16 / 9 / 2) * 2;
const keluar = pilih('--keluar', join(AKAR, 'gaya', nama, 'out.gif'));

// Satu proses ffmpeg: PNG masuk, RGBA mentah (saiz kecil) keluar.
const ff = spawn('ffmpeg', ['-loglevel', 'error', '-f', 'image2pipe', '-i', '-',
  '-vf', `scale=${lebar}:${tinggi}:flags=lanczos`, '-f', 'rawvideo', '-pix_fmt', 'rgba', '-'],
  { stdio: ['pipe', 'pipe', 'inherit'] });
const saizBingkai = lebar * tinggi * 4;
const gif = GIFEncoder();
let baki = Buffer.alloc(0);
let ditulis = 0;
ff.stdout.on('data', d => {
  baki = Buffer.concat([baki, d]);
  while (baki.length >= saizBingkai) {
    const rgba = new Uint8Array(baki.subarray(0, saizBingkai));
    baki = baki.subarray(saizBingkai);
    const palet = quantize(rgba, 256);
    gif.writeFrame(applyPalette(rgba, palet), lebar, tinggi, { palette: palet, delay: Math.round(1000 / fps) });
    ditulis++;
  }
});
const tamat = new Promise(r => ff.on('close', r));

await tangkap(nama, {
  fps, skala: 0.5,
  onBingkai: async png => { if (!ff.stdin.write(png)) await new Promise(r => ff.stdin.once('drain', r)); },
});
ff.stdin.end();
await tamat;
gif.finish();
writeFileSync(keluar, gif.bytes());
console.log(`Siap: ${keluar} (${ditulis} bingkai, ${lebar}x${tinggi}, ${fps} fps)`);
