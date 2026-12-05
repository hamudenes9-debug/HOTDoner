# HOT DÖNER — Gece Vardiyası

> Saat 03:00'ten sonra dışarıda kimse kalmaz. Gelenler müşteri değildir.
>
> Gece vardiyasındaki bir Türk dönerci dükkanında, 1–4 oyunculu, sunucu-otoriter, retro-piksel 2D psikolojik korku ve hayatta kalma oyunu için **eksiksiz GDD + sistem mimarisi şablonu**.

Bu depo **kod değil, tasarım altyapısı** içerir: dokümanlar, doğrulanabilir tasarım verisi (JSON), şemalar ve CI.

---

## Ne var?

| Yol | İçerik |
|---|---|
| [`docs/01-GDD.md`](docs/01-GDD.md) | Oyun tasarım dokümanı: vizyon, çekirdek döngü, mekân, roller, ekonomi, sanat, ses, UI, kapsam, riskler, KPI |
| [`docs/02-ANOMALI-KATALOGU.md`](docs/02-ANOMALI-KATALOGU.md) | Anomali kompozit modeli, 6 anomali, tıkırtı kanunu, adalet kuralları |
| [`docs/03-SISTEM-MIMARISI.md`](docs/03-SISTEM-MIMARISI.md) | Netcode, ECS, determinizm, snapshot/görünürlük filtresi, sunucu, CI/CD, performans bütçeleri, ADR |
| [`docs/04-URETIM-PLANI.md`](docs/04-URETIM-PLANI.md) | Ekip modeli, 26 haftalık plan, playtest protokolü, test listeleri, şablonlar, yayın kontrolü |
| `design/schema/*.json` | JSON Schema (anomali, gece) |
| `design/data/*.sample.json` | Örnek içerik: 6 anomali, 2 gece, 8 yükseltme |
| `tools/datavalidate.mjs` | Şema + **adalet matrisi** doğrulayıcı (bağımlılıksız, Node 18+) |
| `.github/workflows/ci.yml` | Her PR'da veri doğrulaması |

---

## Hızlı başlangıç

```bash
node tools/datavalidate.mjs     # 0 hata, 0 uyarı beklenir
```

Doğrulayıcı şunları zorunlu kılar (dokümanlardaki "adalet kuralları"nın koda dökülmüş hâli):

- her anomalide en az **2 farklı kanalda** ≥ W2 ipucu
- en az **1 ışıkta okunabilir W3 kanıt** (tamamen karanlıkta çözümsüz anomali yok)
- cevap penceresi ≥ **4 sn** (cevapsız saldırı yok)
- her anomalinin bir **sayacı (counter)** var
- dalga havuzlarındaki anomali id'leri tanımlı, olaylar arası boşluk ≥ `minGap`
- tüm içerik dosyaları aynı `contentVersion` taşır (sunucu/istemci uyumu)
- her yükseltmenin bir **ödünleşimi (tradeoff)** var

---

## Tasarımın üç cümlesi

1. **Sıkıcılık yakıttır.** 23:00–03:00 arası kasıtlı rutindir; korku boşluktan doğar.
2. **Hiçbir rol tek başına emin olamaz.** Aşçı gölgeyi, Güvenlik kamerayı, Kurye sokağı görür; bilgi asimetrisi zorunlu işbirliği üretir.
3. **Adalet garantisi.** Her anomali en az 2 bağımsız kanıtla %100 tespit edilebilir. Korku belirsizlikten gelir, haksızlıktan değil.

---

## Sonraki adım

`docs/04-URETIM-PLANI.md` §10'a bakın: T0 prototipi = **tek oda, tek aşçı, tek anomali**. Hiçbir şey eklemeyin.
