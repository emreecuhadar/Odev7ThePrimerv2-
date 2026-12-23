"""Python oracle. `--yaz` ile referanslari uretir, parametresiz calisinca dogrular."""
import json
import sys
from pathlib import Path

import numpy as np
import onnxruntime as ort

KOK = Path(__file__).parent.parent
GIRDILER = [[1, 4, 0, 0, 0], [3, 40, 3, 2, 0], [2, 5, 0, 0, 0],
            [2, 45, 0, 0, 0], [2, 14, 1, 1, 1]]

ayar = json.loads((KOK / "model" / "config.json").read_text(encoding="utf-8"))
oturum = ort.InferenceSession(str(KOK / "model" / "model.onnx"), providers=["CPUExecutionProvider"])
p = oturum.run(None, {ayar["girdi_adi"]: np.array(GIRDILER, dtype=np.float32)})[1][:, 1]
dosya = KOK / "tests" / "parite.json"

if "--yaz" in sys.argv:
    kayit = [{"girdi": g, "p": float(v)} for g, v in zip(GIRDILER, p)]
    dosya.write_text(json.dumps(kayit, indent=2) + "\n", encoding="utf-8")
else:
    for kayit, v in zip(json.loads(dosya.read_text(encoding="utf-8")), p, strict=True):
        assert abs(kayit["p"] - float(v)) < 1e-4, (kayit, float(v))

# spec.md kabul ornekleri
assert p[0] < ayar["esik"], "K1"
assert p[1] >= ayar["esik"], "K2"
assert p[3] > p[2], "K3"
print("parite ve kabul ornekleri tamam:", [round(float(v), 4) for v in p])
