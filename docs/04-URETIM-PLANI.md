# HOT DÖNER — Üretim Planı, Test ve Şablonlar v1.0

---

## 1. Ekip Modeli (indie gerçekliği)

### 1.1 Minimum uygulanabilir ekip (5 kişi)

| Rol | Sorumluluk | Yük |
|---|---|---|
| **Tasarımcı / Yönetmen** | GDD sahibi, anomali kataloğu, yönetmen eğrisi, playtest | 1.0 |
| **Programcı (oynanış/sim)** | `core/`, `simulation/`, yönetmen, adalet doğrulayıcı | 1.0 |
| **Programcı (net/backend)** | `net/`, sunucu, kalıcılık, CI/CD, ölçek testi | 1.0 |
| **Sanatçı (piksel)** | Karakter, mekân, UI, animasyon 8–12 fps | 1.0 |
| **Ses + Cila** | Diegetic ses, ritim enstrümanı, post-process, erişilebilirlik | 0.6 → 1.0 |

### 1.2 Tek kişi modu (solo dev) — gerçekçi kapsam
Kesme listesi (GDD §13.2) **baştan** uygulanır: 3 rol, 4 anomali, 3 gece, sokak yok (tek mekân + kamera), no VoIP, no konsol. Süre: **9–12 ay**.

---

## 2. Zaman Çizelgesi (5 kişi, 26 hafta)

```
Hafta   1  2  3  4  5  6  7  8  9 10 11 12 13 14 15 16 17 18 19 20 21 22 23 24 25 26
Tasarım ████████████░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░  (sürekli denge + playtest)
Oynanış      ████████████████░░░░░░░░░░░░░░░░░░░░░░░░░░░░
Net/Backend     ████████████████████░░░░░░░░░░░░░░░░░░░░░░
Sanat     ░░░░████████████████████████████████████████████
Ses       ░░░░░░░░░░░░████████████████████████░░░░░░░░░░░░
Cila      ░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░████████████████
Playtest          ▲     ▲        ▲     ▲        ▲        ▲
Milestone      M1    M2        M3    M4       M5       M6
```

| Milestone | Hafta | Çıktı | Geçiş kriteri |
|---|---|---|---|
| **M1 · Oynanabilir çekirdek** | 4 | Yerel aşçı döngüsü | 3 dakika sıkılmadan oynanabiliyor |
| **M2 · 2 kişi online** | 8 | Netcode dikey dilim | 2 oyuncu, 1 gece, hata yok |
| **M3 · İçerik tamam** | 14 | 3 rol, 6 anomali, 5 gece | Bot simülasyonu stabil |
| **M4 · Özellik dondurma** | 18 | Meta, ekonomi, erişilebilirlik | Yeni mekanik yok |
| **M5 · Alfa (dış oyuncu)** | 22 | Steam demo | "Haksızdı" < %15 |
| **M6 · Yayın** | 26 | v1.0 | KPI'lar (GDD §14) |

---

## 3. Playtest Protokolü

### 3.1 Oturum yapısı (90 dk)
| Süre | Aktivite | Ölçüm |
|---|---|---|
| 0–5 | Brifing (oyun anlatılmaz, sadece "dükkanda çalışıyorsunuz") | — |
| 5–30 | 2 gece oyna (voice chat açık) | video, ses, tug-of-war anları |
| 30–40 | Anket (aşağıdaki 5 soru) | Likert 1–5 |
| 40–60 | 2 gece daha (yeni ekip kombinasyonu: 2 kişi / 4 kişi) | davranış gözlemi |
| 60–75 | Odak grup (3 açık uçlu soru) | notlar |
| 75–90 | Tasarımcı gözlemci notları + anomali anlaşılırlık testi | anomali başına "fark ettin mi?" |

### 3.2 Zorunlu 5 anket sorusu
1. "Bir anomaliden şüphelendiğinde, ne kadar emindin?" (1 = hiç, 5 = tam)
2. "Öldüğünde/başarısız olduğunda 'bu haksızdı' dedin mi?" (1 = asla, 5 = sık sık)  ← **kırmızı çizgi: 4–5 cevap oranı %15'i geçemez**
3. "Takım arkadaşlarınla iletişim kurmak zorunlu muydun?" (olması gereken: 4–5)
4. "03:00 öncesi ile sonrası arasındaki ton farkı sende bir şey değiştirdi mi?" (niteliksel)
5. "Ertesi gece tekrar oynamak istedin mi?" (1 = hayır, 5 = kesinlikle)

### 3.3 Anlaşılırlık testi (anomali başına)
Her yeni oyuncuya anomali 1 kez gösterilir, sonra:
- "Bu kişide normal olmayan ne vardı?" → oyuncunun sayabildiği ipucu sayısı.
- **Kabul eşiği: her anomali için oyuncuların ≥ %70'i en az 1 ipucu sayabilmeli, ≥ %40'ı 2 ipucu.**
- Sayamıyorlarsa anomali "haksız"dır → ipucu güçlendir (**kod değil, veri**).

---

## 4. Üretim Kuralları (definition of done)

Bir özellik "bitti" sayılmaz, eğer:
- [ ] Verisi `design/data/*.json` içinde (kodda sabit sayı yok)
- [ ] Şema doğrulaması geçiyor (`tools/datavalidate`)
- [ ] En az 1 birim testi var; determinizm testi etkilenmiyorsa doğrulanmış
- [ ] 4 oyuncuyla 1 kez oynanmış (netcode için)
- [ ] Erişilebilirlik kontrolleri uygulanmış (ekran sarsıntısı, flaş, altyazı)
- [ ] Türkçe + İngilizce metin
- [ ] Gece Defteri'ne lore/isim kaydı gerekiyorsa eklendi

---

## 5. Test Kontrol Listeleri

### 5.1 Her PR
- [ ] JSON şema doğrulaması
- [ ] Adalet matrisi: her anomali ≥2 kanal ≥W2, ≥1 kanal W3
- [ ] gdunit4 unit testleri
- [ ] Determinizm: aynı seed → aynı state hash (300 tick)
- [ ] "Kodda sabit denge sayısı" taraması (lint: `simulation/` içinde `const .*= *\d` uyarı)

### 5.2 Gece build'i (nightly)
- [ ] 4 sanal istemci, %5 paket kaybı, 250 ms RTT, 5 dk
- [ ] Snapshot sızıntı testi: gizli entity id'si istemci paketinde yok
- [ ] 1.000 gece bot simülasyonu → regresyon diff (kazanma oranı ±%5)
- [ ] Sunucu bellek < 150 MB / lobi, CPU < %40

### 5.3 Yayın öncesi
- [ ] 200 eşzamanlı lobi yük testi
- [ ] Yeniden bağlanma (60 sn) senaryosu: kurye düşer, dükkan karar verir
- [ ] Sunucu düşerse ilerleme geri alma (idempotent rapor)
- [ ] Erişilebilirlik: korku yoğunluğu %0'da oyun tamamen oynanabilir
- [ ] Lokalizasyon: taşma/kesme kontrolü (TR metinleri %25 daha uzun)
- [ ] Yaş derecelendirme formu (Steam/IARC) dolduruldu

---

## 6. Şablonlar

### 6.1 Özellik (Feature) şablonu
```md
## F-### · Başlık
**Sütun:** S1 / S2 / S3 / S4 (GDD §1.2) · **Sahip:** · **Durum:** Fikir/Tasarım/Yapımda/Bitti

**Oyuncu deneyimi hedefi:** (tek cümle, duygu odaklı)
**Mekanik:** (girdi → kural → çıktı)
**Veri:** hangi JSON alanları eklenecek?
**Ağ etkisi:** snapshot / olay / yok
**Anti-cheat etkisi:** var mı?
**Erişilebilirlik notu:**
**Kesme planı:** (zaman darsa neye indirgenir)
```

### 6.2 Hata (Bug) şablonu
```md
## BUG-### · Başlık
Ortam: sürüm / gece / rol / oyuncu sayısı / seed
Tekrar adımları:
Beklenen:
Gerçekleşen:
Sıklık: 1/5 · 3/5 · 5/5
Seed / replay yolu:
```

### 6.3 Anomali kayıt şablonu
`docs/02-ANOMALI-KATALOGU.md` §6'daki boş formu kullan.

### 6.4 Gece Defteri metin şablonu
```md
### Sayfa ## — [Başlık]
> "Alıntı / kural" (el yazısı hissi, 1–2 cümle, çözüm vermez)
Öğrenilen kural: (1 cümle, mekanik karşılığı)
Tetikleyici: (hangi gecede açılır, hangi olaydan sonra)
İlgili anomali: A-XX
```

### 6.5 Telsiz diyalog şablonu (ses taklidi için kritik)
```md
## R-### — Kanal: 1/2 · Konuşan: Kurye/Güvenlik/Ses(A-05)
Metin: "[...]"
Süre hedefi: ≤ 6 sn
Gece kelimesi içeriyor mu: evet/hayır
Taklit işareti: (ters sarım / gecikme / nefes yok / yanlış kelime)
Yazılı altyazı: "[cızırtı] ... metin ... [cızırtı]"
```

---

## 7. Bütçe ve Kapsam Kontrolü

| Kalem | Tahmini (5 kişi, 26 hafta) |
|---|---|
| Personel | 5 × 26 hafta |
| Sanat dış kaynak (ses, müzik, font) | TBD |
| Sunucu (yayın öncesi 6 ay) | TBD (Istanbul + Frankfurt) |
| Steam / sertifikasyon / hukuk | TBD |
| Pazarlama (demo, festival, yayıncı) | TBD |
| **Toplam** | **TBD** |

**Kapsam koruması:** Her yeni özellik eklenirken kesme listesine (GDD §13.2) bir satır eklenir. Liste boşsa yeni özellik yok.

---

## 8. Yayın Kontrol Listesi (Steam)

- [ ] Mağaza sayfası: 6 GIF (03:00 eşiği, cam tıklatma, kepenk kararı, kurye sokağı, kamera formu değişimi, ekip telsizi)
- [ ] Kısa tanıtım: "Sahte müşteri" / "No real customers after 3 AM"
- [ ] Demo: 1. ve 2. gece, sadece 2 kişi (tam tadı vermez, merak bırakır)
- [ ] Fiyat: indie orta segment
- [ ] İnceleme kopyaları + yayıncı kiti (basın için: seed paylaşılabilir "haksız değil" kanıtı)
- [ ] Topluluk: Discord, hata bildirimi formu (seed + replay)
- [ ] Anti-cheat açıklaması (şeffaflık: sunucu-otoriter, istemci halüsinasyonu kasıtlı)

---

## 9. Yasal ve Kültürel Notlar

- **Marka:** "Döner" jenerik bir yemek adıdır; logotype özgün olmalı, gerçek bir zincirle karıştırılmamalı.
- **Kültürel doğruluk:** ezan, gece hayatı, esnaf dili bir dekor değil; **danışman** ile kontrol edilmeli. Karikatürleştirme riski en büyük itibar riskidir.
- **Korku içeriği:** kan minimal, dini/mezhepsel sembol korku aracı olarak **kullanılmaz** (etik ve pazar riski).
- **Yaş derecelendirme:** şiddet düşük, korku yüksek → gençlik derecelendirmesi beklenir.
- **Veri:** PII minimum, KVKK/GDPR uyumlu gizlilik politikası, çocuk oyuncu yok varsayımı.

---

## 10. Sonraki Adımlar (bu şablonu kullanan ekip için)

1. `design/data/*.sample.json` dosyalarını gerçek değerlerle kopyala (`*.json`).
2. `docs/03` §16 T0 prototipini başlat: **tek oda, tek aşçı, tek anomali**. Hiçbir şey ekleme.
3. İlk playtest M1'de (4. hafta): "sıkıcı mı?" sorusunun cevabı **evet** olmalı. Değilse korku doğmaz.
4. Anomali eklemeden önce adalet doğrulayıcıyı yaz. Sonra ekle. (Ters sıra = teknik borç.)
5. Her gece build'inde bot simülasyonu çalıştır; dengeyi **histogram** ile izle, hisle değil.
