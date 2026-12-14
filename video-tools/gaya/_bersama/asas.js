// Kontrak bersama untuk setiap templat gaya.
//
// Setiap halaman mesti memanggil Gaya.daftar({ tempoh, seek }):
//   tempoh : panjang video dalam saat
//   seek(t): lukis keadaan tepat pada saat t. Mesti bergantung pada t SAHAJA
//            (tiada pemasa, tiada requestAnimationFrame), supaya setiap render sama.
//
// render-gaya.mjs memanggil window.seek(t) untuk setiap bingkai lalu mengambil gambar skrin.
// Jika halaman dibuka terus dalam pelayar (bukan render), ia dimainkan secara langsung.
//
// Gaya.jam: jam maya untuk pustaka yang membaca masa sendiri (contoh Ola membaca `new Date`).
// Jam maya menggantikan Date dan performance.now supaya masa ditetapkan oleh seek(t).
(function () {
  const AsalDate = Date;
  const asalNow = performance.now.bind(performance);
  let maya = null; // ms; null = guna masa sebenar

  function DateMaya(...a) {
    if (!(this instanceof DateMaya)) return new AsalDate(maya ?? AsalDate.now()).toString();
    return a.length ? new AsalDate(...a) : new AsalDate(maya ?? AsalDate.now());
  }
  DateMaya.prototype = AsalDate.prototype;
  DateMaya.now = () => maya ?? AsalDate.now();
  DateMaya.parse = AsalDate.parse;
  DateMaya.UTC = AsalDate.UTC;

  const jam = {
    pasang() { window.Date = DateMaya; performance.now = () => maya ?? asalNow(); },
    tetapkan(ms) { maya = ms; },
    lepas() { maya = null; },
  };

  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  const Gaya = {
    jam,
    clamp,
    // kemajuan 0..1 antara saat `mula` dan `mula + tempoh`
    kemajuan: (t, mula, tempoh) => clamp((t - mula) / tempoh),
    daftar({ tempoh, seek }) {
      // Hanya tunggu Promise sebenar: sesetengah objek pustaka (contoh garis masa anime.js)
      // mempunyai .then() yang hanya selesai bila animasi tamat, jadi jangan `await` terus.
      const jalan = async (t) => { const r = seek(Math.min(t, tempoh)); if (r instanceof Promise) await r; };
      window.DURATION = tempoh;
      window.seek = jalan;
      window.ready = (document.fonts ? document.fonts.ready : Promise.resolve()).then(() => jalan(0));
      // Main langsung bila dibuka dalam pelayar biasa (bukan render).
      if (!window.__RENDER__) {
        const mula = asalNow();
        const putar = () => { jalan(((asalNow() - mula) / 1000) % tempoh); requestAnimationFrame(putar); };
        window.ready.then(() => requestAnimationFrame(putar));
      }
    },
  };
  window.Gaya = Gaya;
})();
