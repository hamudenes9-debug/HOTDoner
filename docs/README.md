# Doküman İndeksi

| Dosya | Ne zaman okunur | Kime |
|---|---|---|
| [01-GDD.md](01-GDD.md) | İlk gün, sonra her sürüm başında | Herkes |
| [02-ANOMALI-KATALOGU.md](02-ANOMALI-KATALOGU.md) | Anomali tasarlarken / eklerken | Tasarımcı, programcı (sim) |
| [03-SISTEM-MIMARISI.md](03-SISTEM-MIMARISI.md) | Kod yazmadan önce | Programcı (sim + net) |
| [04-URETIM-PLANI.md](04-URETIM-PLANI.md) | Planlama, playtest, yayın | Yönetmen, herkes |

## Okuma sırası (yeni ekip üyesi, 60 dakika)
1. `01` §1 (vizyon + sütunlar) — 5 dk
2. `01` §2 (çekirdek döngü) — 10 dk
3. `01` §4 + `02` §2 (roller + anomaliler) — 20 dk
4. `01` §5.3 (tıkırtı kanunu) — 5 dk
5. `03` §1 + §6 (ilkeler + netcode) — 15 dk
6. `04` §4 (definition of done) — 5 dk

## Doküman kuralları
- **Tek doğru kaynak:** sayılar `design/data/*.json`'da; dokümandaki sayılar hedeftir.
- `TBD` / `[ ]` = doldurulacak alan. Rastgele sayı yazmayın, **ölçün**.
- Her karar değişikliği: ilgili dokümanda 1 satır gerekçe + `design/data/CHANGELOG.md` kaydı.
- Anomali eklemek: `02` §6 şablonu + `anomalies.sample.json` + `node tools/datavalidate.mjs` yeşil.
- Doküman dili Türkçe, kimlikler ve kod İngilizce (lokalizasyon borcu olmasın).

## Sürüm geçmişi
| Sürüm | Tarih | Not |
|---|---|---|
| 1.0 | 2026-12-05 | İlk şablon: GDD, anomali kataloğu, mimari, üretim planı, veri + doğrulayıcı |
