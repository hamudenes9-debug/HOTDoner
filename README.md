# HOTDoner

Gece vardiyasındaki dönerciyi konu alan psikolojik korku oyunu. Depoda tek dosyalı Three.js oynanabilir dikey dilim ve tasarım/teknik belgeler bulunur.

## Prototipi çalıştırma

`index.html` dosyasını web sunucusunda aç. Three.js modülü jsDelivr CDN üzerinden yüklendiğinden internet bağlantısı gerekir. Açılış ekranında **Bilgisayar** veya **Mobil** seç.

- **PC:** WASD/ok tuşlarıyla hareket; `V` kuş bakışı/perspektif geçişi, `E` kamera/inceleme, `F` sipariş, `R` kepenk; `F1–F3` rol seçimi.
- **Mobil:** Ekran yön tuşları, dokunmatik incele/iş/kepenk kontrolleri ve kuş bakışı görünüm düğmesi.
- Siparişi hazırla ve teslim et. 03:00'te Güvenlik rolüyle Kamera 01'i incele, ardından kepengi indir ve 03:04'e kadar dayan.

Bu, tek oyunculu tamamlanabilir bir prototip dilimidir; çevrimiçi co-op henüz uygulanmış değildir.

## Belgeler

- [Game Design Document (GDD)](docs/GDD.md) — konsept, roller, oynanış döngüsü, anomaliler, MVP ve test yaklaşımı.
- [Sistem Mimarisi Şablonu](docs/SYSTEM_ARCHITECTURE.md) — otorite modeli, ağ protokolü, durum makineleri, modüller, güvenlik, test ve ADR şablonu.

Teknik seçimler kesinleşmediğinde ilgili `TBD` veya karar kayıtlarını doldurun; prototip ve playtest sonuçlarına göre yaşayan belgeleri güncelleyin.
