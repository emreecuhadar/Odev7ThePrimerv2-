# The Primer v2: model gereksinimi

## Amaç
Oyuncu bir sahnede takılmak üzereyse tutor devreye girer: ipucu gösterir ve süre baskısını kaldırır.

## Model
- Girdiler (sırasıyla): `sahne_zorlugu`, `karar_suresi_sn`, `karar_degistirme_sayisi`,
  `onceki_yanlis_sayisi`, `ipucu_sayisi`
- Çıktı: `takildi` olasılığı (0–1). Model: standartlaştırma + lojistik regresyon.
- Oyun eşiği: olasılık ≥ 0,50 ise tutor devreye girer.

## Kabul eşiği (eğitimden önce belirlendi, 23 Aralık 2026)
- Ayrılmış test oturumlarında (%25, oturum bazında ayrım) **ROC AUC ≥ 0,70**.
- ONNX ile scikit-learn olasılık farkı ≤ 1e-4.
- Eşik geçilmezse `train.py` hata verir ve artefakt yazılmaz.

## Kabul örnekleri
| # | Durum (zorluk, süre, değiştirme, yanlış, ipucu) | Beklenen |
|---|---|---|
| K1 | 1, 4 sn, 0, 0, 0 (rahat oyuncu) | p < 0,50, ipucu yok |
| K2 | 3, 40 sn, 3, 2, 0 (kararsız oyuncu) | p ≥ 0,50, ipucu var, süre sayacı kalkar |
| K3 | 2, 5 sn ve 45 sn, diğerleri 0 (aynı sahne) | uzun bekleyenin p değeri daha yüksek |
