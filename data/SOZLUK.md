# Veri sözlüğü: `oturumlar.csv`

Her satır bir karardır.

| Sütun | Anlamı | Birim / değer |
|---|---|---|
| `oturum_id` | Rastgele üretilen oturum kimliği | 8 haneli hex |
| `sahne_no` | Oturumdaki sahne sırası | 1–8 |
| `sahne_zorlugu` | Sahnenin zorluk seviyesi | 1 kolay, 2 orta, 3 zor |
| `karar_suresi_sn` | Sahne açıldıktan karar verilene kadar geçen süre | saniye |
| `karar_degistirme_sayisi` | Onaylamadan önce seçim değiştirme | adet |
| `onceki_yanlis_sayisi` | Oturumda bu sahneden önceki yanlışlar | adet |
| `ipucu_sayisi` | Bu sahneden önce alınan ipuçları | adet |
| `takildi` | **Etiket:** bu sahnede yanlış karar verildi mi | 0 / 1 |
| `kaynak` | Verinin kaynağı | `gercek` / `sentetik` |

## Sentetik üretim kuralı

`python data/uret.py`, tohum `42`, 200 oturum × 8 sahne.
Her oturuma gizli bir beceri değeri atanır. Zorluk yüksek ve beceri düşükse süre ve
seçim değiştirme artar, yanlış yapma olasılığı lojistik bir kuralla hesaplanır.

**Sınır:** Bu veri gerçek insan davranışını göstermez. Modelin başarısı, yalnızca
üreticideki kuralı ne kadar geri öğrendiğini ölçer.
