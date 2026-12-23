"""Sentetik oturum uretici. Calistirma: python data/uret.py"""
import csv
import math
import random
from pathlib import Path

TOHUM = 42
OTURUM_SAYISI = 200
SAHNE_SAYISI = 8
SUTUNLAR = ["oturum_id", "sahne_no", "sahne_zorlugu", "karar_suresi_sn",
            "karar_degistirme_sayisi", "onceki_yanlis_sayisi", "ipucu_sayisi",
            "takildi", "kaynak"]


def uret():
    r = random.Random(TOHUM)
    for _ in range(OTURUM_SAYISI):
        oturum = f"{r.getrandbits(32):08x}"
        beceri = r.gauss(0, 1)  # gizli degisken, veriye yazilmaz
        yanlis = ipucu = 0
        for sahne in range(1, SAHNE_SAYISI + 1):
            zorluk = r.choice([1, 2, 3])
            gucluk = 0.8 * (zorluk - 2) - beceri
            sure = round(min(120, math.exp(r.gauss(2.3 + 0.35 * gucluk, 0.4))), 1)
            degisim = min(5, int(r.expovariate(1 / max(0.15, 0.6 + 0.4 * gucluk))))
            z = -0.9 + 1.3 * gucluk + 0.04 * (sure - 12) + 0.35 * degisim - 0.2 * ipucu
            takildi = int(r.random() < 1 / (1 + math.exp(-z)))
            yield [oturum, sahne, zorluk, sure, degisim, yanlis, ipucu, takildi, "sentetik"]
            yanlis += takildi
            if takildi and r.random() < 0.5:
                ipucu += 1


satirlar = list(uret())
with open(Path(__file__).with_name("oturumlar.csv"), "w", newline="", encoding="utf-8") as f:
    w = csv.writer(f, lineterminator="\n")
    w.writerow(SUTUNLAR)
    w.writerows(satirlar)
print(len(satirlar), "satir, takildi orani:", round(sum(s[7] for s in satirlar) / len(satirlar), 3))
