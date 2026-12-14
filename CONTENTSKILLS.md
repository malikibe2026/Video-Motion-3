# ContentSkills (Blotato) dalam repo ini

Folder `contentskills/` ialah **git submodule** yang menunjuk ke repo asal
[blotato/contentskills](https://github.com/blotato/contentskills), dikunci pada commit
`003a60a` (13 Disember 2026). Kod itu bukan milik repo ini: ia kekal di repo Blotato, dengan
lesen dan hak ciptanya sendiri. Repo ini hanya menyimpan pautan ke commit tersebut.

## Apa isinya

Set skill untuk Claude Code (juga Codex, Cursor, Gemini) yang menyunting video pendek menegak
(1080x1920) di komputer sendiri: potongan, kapsyen ikut masa perkataan, grafik, tema, suara dan
kesan bunyi, diikuti semakan kualiti. Ada juga skill penulisan dan penghantaran hantaran.

| Skill | Kegunaan | Kos |
|---|---|---|
| `make-video`, `quality-check`, `repurpose`, `reverse-engineer` | Sunting dan semak video secara tempatan | Percuma (suara Kokoro dan Whisper tempatan) |
| `post-writer`, `viral-hooks`, `post-grader`, `brand-brief`, `content-coach` | Tulis dan nilai hantaran | Percuma (guna Claude sendiri) |
| `post-scheduler`, `personal-brand-os`, `automate-*` (Facebook, Instagram, LinkedIn, Twitter, YouTube) | Jadualkan dan hantar hantaran | Perlu akaun **Blotato** (perkhidmatan pihak ketiga) |
| `generate` | Jana gambar dan video AI (Seedance) | **Berbayar**: kunci dan kredit **kie.ai** sendiri |
| Suara ElevenLabs (pilihan) | Suara AI yang lebih semula jadi | **Berbayar**: kunci API **ElevenLabs** sendiri |

Laluan asas (topik atau skrip → video dengan suara terbina dalam) tidak memerlukan bayaran.

## Lesen

- Kod ContentSkills: **MIT**, Hak Cipta (c) 2026 Blotato. Teks lesen penuh ada dalam
  `contentskills/LICENSE` selepas submodule dimuat turun.
- Fail pihak ketiga di dalamnya (D3, three.js, GSAP, lottie-web, model YuNet dan PP-HumanSeg,
  fon) kekal dengan lesen masing-masing. Lihat `contentskills/THIRD_PARTY_NOTICES.md`.
- Video contoh dalam `gallery/` dan `examples/` memaparkan pengarang projek. Lesen kod tidak
  memberi hak untuk guna semula wajah atau suara beliau.

**Nota AGPL:** versi awal repo ini (sebelum 3 Disember 2026) berlesen AGPL-3.0-only. Blotato
menukarnya kepada MIT pada commit `31cd549`. Submodule di sini dikunci pada commit selepas
pertukaran itu, jadi syarat AGPL **tidak** terpakai. Jangan tukar submodule ke commit sebelum
`31cd549`. Kalau anda salin atau ubah kod ContentSkills ke dalam folder lain, kekalkan notis
hak cipta dan teks lesen MIT bersamanya.

## Cara guna

Klon repo ini bersama submodule:

```bash
git clone --recurse-submodules https://github.com/malikibe2026/Video-Motion-3.git
```

Kalau sudah klon tanpa submodule:

```bash
git submodule update --init contentskills
```

Kemudian ikut `contentskills/README.md`. Ringkasnya:

```bash
cd contentskills
npm run setup          # pemasangan penuh, kira-kira 2.5 GB
```

Pemasangan "lite" (kira-kira 1 GB) cukup untuk video daripada topik atau skrip dengan suara
terbina dalam. Perlu Node.js 22+, Python dan FFmpeg. Setup memuat turun model suara Kokoro,
model Whisper, Chrome tanpa kepala dan pakej Python ke `.tools/` (tidak masuk git).

Untuk kemas kini ke versi terbaru Blotato:

```bash
git submodule update --remote contentskills
git add contentskills && git commit -m "Kemas kini contentskills"
```

Semak `contentskills/LICENSE` selepas kemas kini, kalau-kalau lesen berubah lagi.

## Perkara yang perlu berhati-hati

- **Kunci API:** kie.ai, ElevenLabs dan Blotato perlu kunci anda sendiri dalam fail `.env`.
  Jangan commit fail `.env`.
- **Cookie pelayar:** arahan `npm run style -- from <URL reel> --cookies chrome` boleh guna
  cookie log masuk pelayar anda untuk memuat turun reel Instagram melalui yt-dlp. Ia hanya
  berlaku jika anda beri pilihan `--cookies` atau tetapkannya dalam `settings/user.json`.
  Elakkan pilihan ini jika tidak perlu.
- **Kos kie.ai:** skill `generate` menyebut harga kredit sebelum setiap video berbayar dan
  menunggu persetujuan. Kredit kie.ai tidak luput.
- Repo Blotato masih baharu dan berubah dengan cepat. Submodule dikunci pada satu commit supaya
  perubahan di sana tidak masuk tanpa anda kemas kini sendiri.
