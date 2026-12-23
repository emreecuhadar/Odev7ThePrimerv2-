# The Primer v2

Yazılım ekibindeki ilk gününü anlatan, oyuncunun davranışına göre uyum sağlayan kısa bir hikâye.
Tarayıcıda çalışan küçük bir lojistik regresyon modeli, oyuncunun takılmak üzere olduğunu
tahmin ederse tutor ipucu verir ve süre sayacını kaldırır.

## Kurulum

```
pip install -r requirements.txt && npm install
python train.py && python tests/parite.py
npm start        # http://localhost:8080
```

Testler: `npm test`

## Veri

Şu anki model yalnızca **sentetik** veriyle eğitildi (`data/uret.py`, tohum 42).
Üretim kuralı: `data/SOZLUK.md`. Gerçek oturum eklemek için oyunu "Veri toplama modu" ile
oynatın, CSV'yi indirin, başlık hariç satırlarını `data/oturumlar.csv` sonuna ekleyip
`python train.py && python tests/parite.py --yaz` çalıştırın.
(`data/uret.py` dosyayı baştan yazar; gerçek satırlar eklendikten sonra çalıştırmayın.)

## Yapay zekâ kullanımı

- Claude Code: spec taslağı, sentetik veri üreticisi, eğitim betiği, web uygulaması, testler.
- Elle düzeltilenler: _(teslimden önce kendiniz doldurun)_
