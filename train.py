"""Egitir, esigi denetler, ONNX'e aktarir. Calistirma: python train.py"""
import csv
import json
import shutil
import sys
from pathlib import Path

import numpy as np
import onnxruntime as ort
from skl2onnx import to_onnx
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import accuracy_score, roc_auc_score
from sklearn.model_selection import GroupShuffleSplit
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler

KOK = Path(__file__).parent
OZELLIKLER = ["sahne_zorlugu", "karar_suresi_sn", "karar_degistirme_sayisi",
              "onceki_yanlis_sayisi", "ipucu_sayisi"]
TOHUM = 42
MIN_AUC = 0.70  # spec.md: egitimden once belirlendi
OYUN_ESIGI = 0.50


def main():
    with open(KOK / "data" / "oturumlar.csv", encoding="utf-8") as f:
        satirlar = list(csv.DictReader(f))
    X = np.array([[float(s[o]) for o in OZELLIKLER] for s in satirlar], dtype=np.float32)
    y = np.array([int(s["takildi"]) for s in satirlar])
    gruplar = [s["oturum_id"] for s in satirlar]

    bolme = GroupShuffleSplit(n_splits=1, test_size=0.25, random_state=TOHUM)
    egitim, test = next(bolme.split(X, y, gruplar))
    model = make_pipeline(StandardScaler(), LogisticRegression(random_state=TOHUM))
    model.fit(X[egitim], y[egitim])

    p = model.predict_proba(X[test])[:, 1]
    auc = float(roc_auc_score(y[test], p))
    dogruluk = float(accuracy_score(y[test], p >= OYUN_ESIGI))
    print(f"test AUC={auc:.4f} dogruluk={dogruluk:.4f}")
    if auc < MIN_AUC:
        sys.exit(f"HATA: AUC {auc:.4f} < {MIN_AUC}. Model yayinlanmadi.")

    onx = to_onnx(model, X[:1], options={"zipmap": False}, target_opset=17)
    bayt = onx.SerializeToString()
    oturum = ort.InferenceSession(bayt, providers=["CPUExecutionProvider"])
    girdi = oturum.get_inputs()[0].name
    p_onnx = oturum.run(None, {girdi: X})[1][:, 1]
    fark = float(np.max(np.abs(p_onnx - model.predict_proba(X)[:, 1])))
    if fark > 1e-4:
        sys.exit(f"HATA: ONNX farki {fark} > 1e-4. Model yayinlanmadi.")

    ayar = {
        "surum": "2.0",
        "ozellikler": OZELLIKLER,
        "siniflar": [0, 1],
        "girdi_adi": girdi,
        "olasilik_ciktisi": oturum.get_outputs()[1].name,
        "esik": OYUN_ESIGI,
        "tohum": TOHUM,
        "veri": {k: sum(s["kaynak"] == k for s in satirlar) for k in ("gercek", "sentetik")},
        "metrikler": {"test_auc": round(auc, 4), "test_dogruluk": round(dogruluk, 4),
                      "min_auc": MIN_AUC, "taban_dogruluk": round(float(1 - y[test].mean()), 4)},
    }
    for klasor in (KOK / "model", KOK / "web" / "model"):
        klasor.mkdir(parents=True, exist_ok=True)
        (klasor / "model.onnx").write_bytes(bayt)
    (KOK / "model" / "config.json").write_text(json.dumps(ayar, indent=2) + "\n", encoding="utf-8")
    shutil.copy(KOK / "model" / "config.json", KOK / "web" / "model" / "config.json")
    print("model/ yazildi, ONNX farki:", fark)


if __name__ == "__main__":
    main()
