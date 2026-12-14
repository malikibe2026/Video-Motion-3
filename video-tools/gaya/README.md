# Templat gaya animasi

Lapan templat video menegak (1080x1920, 30 fps), satu bagi setiap pustaka animasi JavaScript.
Setiap templat menunjukkan gaya khas pustaka itu, dan semua elemen bergerak dari awal hingga akhir.

| Folder | Pustaka | Gaya | Lesen |
|---|---|---|---|
| `anime/` | [anime.js](https://github.com/juliangarnier/anime) | Riak grid berperingkat, huruf naik satu demi satu, garis carta dilukis | MIT |
| `motion/` | [Motion](https://github.com/motiondivision/motion) | Kad antara muka dengan fizik pegas, nombor dikira, suis togol | MIT |
| `lottie/` | [lottie-web](https://github.com/airbnb/lottie-web) | Animasi vektor daripada fail JSON (gelang, tanda semak, bar) | MIT |
| `konva/` | [Konva](https://github.com/konvajs/konva) | Rajah aliran pada kanvas: hab, nod dan paket data bergerak | MIT |
| `two/` | [Two.js](https://github.com/jonobr1/two.js) | Geometri kinetik: poligon bertukar sisi mengikut rentak | MIT |
| `shifty/` | [Shifty](https://github.com/jeremyckahn/shifty) | Perlumbaan easing: enam lengkung gerakan dibandingkan | MIT |
| `tweenjs/` | [TweenJS (CreateJS)](https://github.com/CreateJS/TweenJS) | Laluan berantai: penanda bergerak dari hentian ke hentian | MIT |
| `ola/` | [Ola](https://github.com/franciscop/ola) | Pengikut lancar: titik mengejar sasaran yang melompat | MIT |

Alat tambahan: `ke-gif.mjs` mengeksport mana-mana templat kepada GIF dengan [gifenc](https://github.com/mattdesl/gifenc) (MIT).

`pratonton.png` menunjukkan lima bingkai daripada setiap templat.

## Guna

```bash
cd video-tools
npm run gaya -- anime                    # gaya/anime/out.mp4 (1080x1920, 30 fps)
npm run gaya -- anime --draf             # gaya/anime/draf.mp4 (540x960, semakan pantas)
npm run gaya:draf                        # semua templat, draf
npm run gaya:gif -- shifty               # gaya/shifty/out.gif (360x640, 15 fps)
```

Kalau Chromium Playwright tiada, tetapkan pelayar sedia ada:

```bash
CHROMIUM_PATH=/laluan/ke/chrome npm run gaya -- anime
```

Untuk lihat templat bergerak dalam pelayar, jalankan pelayan dari folder `video-tools` (contoh `npx http-server .` atau
`python3 -m http.server`) dan buka `http://localhost:8080/gaya/anime/`. Fail tidak boleh dibuka terus (`file://`)
kerana pustaka dimuat dari `/node_modules`.

## Cara templat berfungsi

Setiap `index.html` memanggil `Gaya.daftar({ tempoh, seek })` daripada `_bersama/asas.js`:

- `tempoh`: panjang video dalam saat.
- `seek(t)`: lukis keadaan tepat pada saat `t`. Hanya bergantung pada `t`: tiada pemasa, tiada `requestAnimationFrame`.

`render-gaya.mjs` memanggil `seek(t)` bagi setiap bingkai, mengambil gambar skrin, dan menghantar ke FFmpeg.
Jadi setiap render menghasilkan bingkai yang sama.

Cara setiap pustaka dikawal oleh masa:

| Pustaka | Cara seek |
|---|---|
| anime.js | `createTimeline({ autoplay: false })` kemudian `tl.seek(ms)` |
| Motion | Penjana `spring()` dibaca terus: `spring(...).next(ms).value` |
| lottie-web | `anim.goToAndStop(bingkai, true)` |
| Konva | `Konva.Tween` dijeda, kemudian `tween.seek(saat)` |
| Two.js | Sifat bentuk dikira daripada `t`, kemudian `two.update()` |
| Shifty | `interpolate(dari, ke, kemajuan, easing)` |
| TweenJS | `Timeline({ paused: true })` kemudian `setPosition(ms)` |
| Ola | Ola membaca jam sendiri, jadi `Gaya.jam` (jam maya) menggantikan `Date`. Keadaan dimainkan semula setiap bingkai |

## Tambah templat baharu

1. Salin satu folder, contoh `cp -r gaya/anime gaya/nama-baharu`.
2. Tukar teks, warna dan masa. Pastikan `seek(t)` tidak membaca masa sebenar.
3. Semak dengan `npm run gaya -- nama-baharu --draf`, kemudian render penuh.

## Perkara yang perlu tahu

- **Teks dan angka dalam templat ialah contoh sahaja.** Gantikan dengan data sebenar sebelum guna.
- **Lottie:** `animasi.json` dijana oleh `buat-animasi.py` (ditulis sendiri). Fail Lottie lain (contoh dari LottieFiles)
  ada lesen masing-masing; semak dahulu.
- **TweenJS:** pustaka CreateJS sudah lama tidak dikemas kini. Ia masih berfungsi, tetapi untuk projek baharu
  anime.js atau Motion lebih sesuai.
- **Pustaka yang tidak dijadikan templat di sini:**
  - **Lume:** masih versi alpha (0.3.0-alpha), dan Three.js dalam `contoh/hyperframes-3d` sudah meliputi adegan 3D.
  - **Motion Canvas:** ada editor dan pemaparnya sendiri (Vite), tidak sesuai dengan render `seek(t)` di sini.
    Gaya garis masanya (`all`, `sequence`, `waitFor`) dipindahkan ke repo Video-motion-2 tanpa pustaka.
  - **Remotion Skills:** set arahan untuk agen AI, bukan gaya video. Contoh Remotion sudah ada dalam `contoh/remotion`.
    Ingat: Remotion memerlukan lesen syarikat bagi organisasi melebihi 3 orang.
  - **Manim:** pustaka Python. Gaya Manim ditambah dalam repo Video-Motion (`video/gaya-manim`).
  - **affectUI:** komponen React. Gayanya (nombor bergolek, teks muncul, kilauan, grid hanyut) dipindahkan ke
    repo Video-motion-2 tanpa pustaka.
