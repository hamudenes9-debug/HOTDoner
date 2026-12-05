# design/data değişiklik günlüğü

Kurallar: her denge değişikliği buraya yazılır. `contentVersion` semver'dir;
oynanışı etkileyen değişiklikler **minor** artırır (sunucu/istemci uyumu bozulur).

## [1.0.0] — 2026-12-05
### Eklendi
- 6 anomali (A-01…A-06), gece 1 ve 3 örnekleri, 8 yükseltme.
### Ayar
- A-02 `attackDelayMs`: 6000 → 4500 (cevap penceresi 5 sn'den kısa olmalı: ADALET-3).
