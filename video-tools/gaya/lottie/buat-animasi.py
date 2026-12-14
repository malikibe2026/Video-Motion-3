"""Jana animasi.json (format Lottie/Bodymovin) untuk templat gaya Lottie.

Animasi ini ditulis sendiri dengan kod (bukan disalin daripada mana-mana fail Lottie pihak ketiga):
gelang dilukis, tanda semak dilukis, denyut membesar, dan tiga bar carta naik.

Jalankan: python3 buat-animasi.py   ->  animasi.json
"""
import json
from pathlib import Path

W, H, FPS, OP = 1080, 1920, 30, 225  # 7.5 saat

BIRU = [0.184, 0.42, 1.0, 1]
HIJAU = [0.357, 0.89, 0.69, 1]
KUNING = [0.95, 0.64, 0.23, 1]
PUTIH = [0.96, 0.97, 0.99, 1]

KELUAR = {"x": [0.33], "y": [0]}   # ease keluar (out)
MASUK = {"x": [0.2], "y": [1]}     # ease masuk (in)


def tetap(v):
    return {"a": 0, "k": v}


def kf(*titik):
    """titik: (bingkai, nilai) ... -> sifat beranimasi dengan ease lembut."""
    k = []
    for i, (t, v) in enumerate(titik):
        v = v if isinstance(v, list) else [v]
        d = {"t": t, "s": v}
        if i < len(titik) - 1:
            d["o"] = KELUAR
            d["i"] = MASUK
        k.append(d)
    return {"a": 1, "k": k}


def transform(p=(0, 0), s=None, r=None, o=None):
    return {"ty": "tr", "p": tetap(list(p)), "a": tetap([0, 0]), "s": s or tetap([100, 100]),
            "r": r or tetap(0), "o": o or tetap(100), "sk": tetap(0), "sa": tetap(0)}


def lapisan(ind, nama, bentuk, p, s=None, r=None, o=None, a=(0, 0)):
    return {"ddd": 0, "ind": ind, "ty": 4, "nm": nama, "sr": 1, "ao": 0, "ip": 0, "op": OP, "st": 0, "bm": 0,
            "ks": {"o": o or tetap(100), "r": r or tetap(0), "p": tetap([p[0], p[1], 0]),
                   "a": tetap([a[0], a[1], 0]), "s": s or tetap([100, 100, 100])},
            "shapes": bentuk}


def garisan(warna, lebar):
    return {"ty": "st", "c": tetap(warna), "o": tetap(100), "w": tetap(lebar), "lc": 2, "lj": 2, "ml": 4}


def isi(warna):
    return {"ty": "fl", "c": tetap(warna), "o": tetap(100), "r": 1}


def potong(mula, tamat):
    return {"ty": "tm", "s": tetap(0), "e": kf((mula, 0), (tamat, 100)), "o": tetap(0), "m": 1}


def laluan(titik):
    n = len(titik)
    return {"ty": "sh", "ks": tetap({"c": False, "v": titik, "i": [[0, 0]] * n, "o": [[0, 0]] * n})}


CX, CY = W / 2, 760
lapisan_semua = []

# 1. Gelang utama dilukis (trim path), kemudian berputar perlahan
lapisan_semua.append(lapisan(1, "gelang", [
    {"ty": "gr", "nm": "g", "it": [
        {"ty": "el", "p": tetap([0, 0]), "s": tetap([520, 520]), "d": 1},
        garisan(BIRU, 34), potong(6, 42), transform()]}],
    (CX, CY), r=kf((6, -90), (OP, 90))))

# 2. Tanda semak dilukis selepas gelang
lapisan_semua.append(lapisan(2, "semak", [
    {"ty": "gr", "nm": "g", "it": [
        laluan([[-120, 0], [-30, 90], [140, -100]]),
        garisan(HIJAU, 40), potong(36, 60), transform()]}],
    (CX, CY), s=kf((36, [80, 80, 100]), (70, [100, 100, 100]), (120, [100, 100, 100]),
                   (135, [118, 118, 100]), (150, [100, 100, 100]))))

# 3. Tiga denyut membesar dan pudar
for i, mula in enumerate([40, 52, 64]):
    lapisan_semua.append(lapisan(3 + i, f"denyut{i}", [
        {"ty": "gr", "nm": "g", "it": [
            {"ty": "el", "p": tetap([0, 0]), "s": tetap([520, 520]), "d": 1},
            garisan(BIRU, 6), transform()]}],
        (CX, CY), s=kf((mula, [100, 100, 100]), (mula + 40, [175, 175, 100])),
        o=kf((0, 0), (mula - 1, 0), (mula, 70), (mula + 40, 0))))

# 4. Tiga bar naik dari garis dasar (sauh di bawah supaya membesar ke atas)
DASAR = 1500
for i, (tinggi, warna, mula) in enumerate([(220, BIRU, 70), (320, HIJAU, 78), (420, KUNING, 86)]):
    x = 300 + i * 240
    lapisan_semua.append(lapisan(6 + i, f"bar{i}", [
        {"ty": "gr", "nm": "g", "it": [
            {"ty": "rc", "p": tetap([0, -tinggi / 2]), "s": tetap([150, tinggi]), "r": tetap(24), "d": 1},
            isi(warna), transform()]}],
        (x, DASAR), s=kf((0, [100, 0, 100]), (mula, [100, 0, 100]), (mula + 24, [100, 108, 100]),
                         (mula + 34, [100, 100, 100]),
                         # bar "bernafas" di tengah video supaya tiada bingkai pegun
                         (130 + i * 6, [100, 82 + i * 8, 100]), (160 + i * 6, [100, 100, 100]))))

# 5. Garis dasar dilukis
lapisan_semua.append(lapisan(9, "dasar", [
    {"ty": "gr", "nm": "g", "it": [laluan([[-400, 0], [400, 0]]), garisan(PUTIH, 8), potong(62, 86), transform()]}],
    (CX, DASAR + 4)))

# 6. Keluar: semua lapisan mengecil serentak di hujung
for l in lapisan_semua:
    l["ks"]["o"] = l["ks"]["o"] if l["ks"]["o"]["a"] else kf((0, 100), (OP - 24, 100), (OP - 6, 0))

animasi = {"v": "5.7.4", "fr": FPS, "ip": 0, "op": OP, "w": W, "h": H, "nm": "gaya-lottie", "ddd": 0,
           "assets": [], "layers": lapisan_semua}
Path(__file__).with_name("animasi.json").write_text(json.dumps(animasi, separators=(",", ":")))
print(f"animasi.json: {len(lapisan_semua)} lapisan, {OP} bingkai, {OP / FPS:.1f}s")
