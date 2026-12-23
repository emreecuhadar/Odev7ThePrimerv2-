# Model kartı: Primer "takıldı" tahmini v2.0

- **Amaç:** Eğitsel oyunda oyuncunun o sahnede yanlış yapma olasılığını tahmin edip ipucu açmak.
- **Model:** StandardScaler + lojistik regresyon, ONNX.
- **Girdi / çıktı:** `config.json` (özellik sırası bağlayıcıdır).
- **Veri:** 200 sentetik oturum, 1600 karar. Gerçek oturum: 0.
- **Metrikler (oturum bazında ayrılmış %25 test):** ROC AUC 0,793; doğruluk 0,745
  (herkese "takılmaz" demek 0,680). Kabul eşiği: AUC ≥ 0,70.
- **Sınırlar:** Veri gerçek insan davranışı değildir; metrikler üretici kuralının ne kadar geri
  öğrenildiğini gösterir. Gerçek oyuncularda başarımı ölçülmedi.
- **Kullanılmaması gereken durumlar:** Not verme, işe alım, kişi hakkında herhangi bir
  değerlendirme.
