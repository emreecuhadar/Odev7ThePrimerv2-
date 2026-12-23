# Sürüm notları

Yazılı için: teslimi değerlendiren hoca ve ekip.

## v2.0: ne değişti

- v1'deki sabit kurallar yerine, oyuncunun karar davranışından öğrenen lojistik regresyon modeli.
- Model `model/model.onnx` olarak tarayıcıda (`onnxruntime-web`) çalışır.
- Tutor: olasılık ≥ 0,50 olunca ipucu verir ve süre baskısını kaldırır.

## Sabitleme ve geri alma

- Tüketiciler modeli `main` dalından değil, commit'e sabit URL'den indirmeli:
  `https://huggingface.co/<kullanici>/<repo>/resolve/<commit>/model.onnx`
- **Durum:** Hugging Face reposu henüz açılmadı. `<commit>` yer tutucusu, yükleme yapılınca gerçek commit hash'iyle değiştirilecek.
- **Geri alma (rollback):** Sorun çıkarsa `web/index.html` içindeki model yolunu bir önceki commit'in URL'sine döndürmek ve yeniden dağıtmak. v1 kuralları da git geçmişinde duruyor.

## Yeni sürümü güvenle devreye alma (planlanan)

Bu ödev tek kullanıcılı ve ücretsiz olduğu için trafik bölme gerçekte uygulanmadı. Planlanan akış:

1. **Shadow (gölge):** Yeni model oyuncuya gösterilmeden her karar için de çalışır, sonuçlar kaydedilir ve eski model ile karşılaştırılır.
2. **Canary (%5):** Oyuncuların %5'inde yeni model ipucunu belirler. Oyun dışı metrik: ipucu oranı ve doğru/yanlış dağılımı eski sürümle karşılaştırılır.
3. **Progressive rollout:** %25 → %50 → %100. Her adımda AUC ve ipucu oranı eşik altına düşerse bir önceki adıma dönülür.

## Mimari karar ve ödünleşim (trade-off)

| Soru | Tarayıcı (`onnxruntime-web`, seçilen) | Cihaz içi mobil (Expo) | Sunucu (Render / Rails) |
|---|---|---|---|
| İnternet zorunlu mu, gecikme? | İlk yüklemede model indirilir (~kısa), sonra çevrimdışı çalışır. Çıkarım yerelde, gecikme düşük. | Çevrimdışı çalışır, gecikme düşük. | Her istekte ağ gecikmesi var. Ücretsiz Render uyku modunda ilk istek yavaş. |
| Veri cihazdan çıkar mı? (KVKK) | Hayır. Oturum verisi tarayıcıda kalır. | Hayır. | Evet, her karar sunucuya gider. |
| Model gizli kalır mı? | Hayır. `model.onnx` herkes tarafından indirilebilir. Bu ödevde model zaten açık bir sınıflandırıcı, gizlilik gerektirmiyor. | Hayır, paketin içinde. | Evet, ama istek-yanıt üzerinden tersine mühendislik riski var. |

**Seçim:** Tarayıcı. Gerekçe: kurulumu en hafif, gizli veri çıkmıyor ve hedef kullanıcılar için model açıklığı bir sorun değil.

## Bilinen sınırlar

- Model yalnızca sentetik veriyle eğitildi (`data/oturumlar.csv`, 200 oturum). Gerçek oyuncularda doğruluk ölçülmedi.
- Cypress testleri yerelde çalıştırıldı, sonuçlar aşağıdaki "Test durumu" bölümünde.

## Test durumu

Yerel çalıştırma (`npm test`): **4 / 4 geçti** (parite, ipucu eşiği, regresyon E2E, veri toplama).
Parite testi tarayıcı çıkarımını `tests/parite.json` ile `1e-4` toleransta karşılaştırır.
Ayrıca `python tests/parite.py` Python tarafında aynı kabul örneklerini doğrular.
