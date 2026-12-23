# Sizinle uyumlanan vize sınavı

Yazılı için: teslimi değerlendiren hoca.

**Soru:** Bir yazılım testi, sistemin "doğru" çalıştığını kanıtlamak için hangi yöntemi seçersin
ve bu yöntem neden tek başına yetmez? Aşağıdaki senaryo için yanıtla.

**Senaryo:** Bir ekip, sayıları karşılaştıran bir model (ONNX) ile Python'daki orijinal modeli
ayrı ayrı çalıştırıyor. Üç kişi üç farklı sonuç istiyor:
- Ali: "Python ve tarayıcı sonuçları birebir aynı olmalı, `==` ile kontrol edeceğim."
- Ayşe: "Hiçbir test yazmadan, yalnızca bir kez manuel bakarak onaylarım."
- Mehmet: "Ortalama hatayı gösteren tek bir sayı yeter."

**Beklenen kavramlar ve çeldiriciler:**
1. **Diferansiyel test (parite):** Aynı girdiyle iki sistemi karşılaştırmak. Doğru yanıt Python'u oracle olarak kullanmaktır.
   Çeldirici: Ali'nin birebir eşitlik beklemesi. Kayan noktalı sayılarda birebir eşitlik beklenmez.
2. **Hata toleransı:** Kabul edilebilir fark (bu ödevde 1e-4). Ayşe'nin yaklaşımı tolerans tanımlamadığı için kanıt sayılmaz.
   Çeldirici: Tek bir ortalama (Mehmet). Ortalama, büyük sapmaları gizleyebilir. Tepe (max) farkına bakmak gerekir.
3. **Regresyon testi:** Yeni değişikliğin eski davranışı bozmadığını ölçmek. Sınav sorusu bunu sormalı.
4. **Doğrulama ve geçerleme (V&V):** "Doğru ürünü mü yapıyoruz" (geçerleme) ile "ürünü doğru mu yapıyoruz" (doğrulama) ayrımı.
   Çeldirici: yalnızca testin geçmesini doğruluk saymak.

**Sorunun kendisi (öğrenciye):**
> Yukarıdaki üç görüşten hangisi bu sistemi kanıtlar? Her birine bir cümleyle gerekçe yaz.
> Ardından, sistemin yanlış ama tutarlı çalıştığı bir durum tasarla ve onu yakalayacak testi yaz.

**Neden bu soru:** Ezber yerine, tolerans kavramını ve tek sayının neyi gizleyebileceğini
kendi gerekçesiyle savunmayı ölçer.
